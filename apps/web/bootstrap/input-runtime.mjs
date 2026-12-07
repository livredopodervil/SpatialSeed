// I1: nonblocking acquisition. No DOM writes, simulation, audio or consumer callbacks here.
const KEYS = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyE','KeyF','Escape']);
const number = value => typeof value === 'number' && Number.isFinite(value) ? value : null;
function ring(capacity) {
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 65536) throw new RangeError('Capacidade de entrada inválida.');
  const data = new Array(capacity); let end = 0;
  return {push(value) {data[end++ % capacity] = value;}, at(index) {return data[index % capacity];},
    get end() {return end;}, get first() {return Math.max(0, end-capacity);}, capacity};
}
export function createInputRuntime({clock=globalThis.performance,edgeCapacity=512,sampleCapacity=4096}={}) {
  const edges=ring(edgeCapacity), samples=ring(sampleCapacity), pointers=new Map(), keys=new Set();
  let seq=0, handlers=0, durationSum=0, durationMax=0, lagSum=0, lagMax=0, lagCount=0, coalescedDropped=0, rejectedPointers=0, detach=null;
  const now=()=>clock.now();
  let sensorHost=null,sensorDetach=null,sensorEpoch=0,sensorState='off',orientation=null,acceleration=null,neutral=null;
  const axis=x=>Math.max(-1,Math.min(1,x));
  const wrap=x=>((x+180)%360+360)%360-180;
  function disableSensors(){sensorEpoch++;sensorDetach?.();sensorDetach=null;sensorState='off';orientation=acceleration=neutral=null;}
  function calibrateSensors(){neutral=orientation?{alpha:orientation.alpha,beta:orientation.beta,gamma:orientation.gamma,angle:orientation.angle}:null;}
  function sensorStatus(){return {state:sensorState,orientationAgeMs:orientation?Math.max(0,now()-orientation.received):null,hasOrientation:!!orientation,hasMotion:!!acceleration};}
  function motionAxes(){if(sensorState!=='enabled'||!orientation||!neutral||now()-orientation.received>350||orientation.angle!==neutral.angle)return null;
    const x=wrap(orientation.gamma-neutral.gamma),y=wrap(orientation.beta-neutral.beta),a=orientation.angle*Math.PI/180;
    const dead=v=>Math.abs(v)<2?0:axis((v-Math.sign(v)*2)/23);
    return {strafe:dead(x*Math.cos(a)+y*Math.sin(a)),forward:dead(y*Math.cos(a)-x*Math.sin(a))};}
  function musicalMotionAxes(reference=25){if(sensorState!=='enabled'||!orientation||!neutral||now()-orientation.received>350||orientation.angle!==neutral.angle)return null;
    const x=wrap(orientation.gamma-neutral.gamma),y=wrap(orientation.beta-neutral.beta),a=orientation.angle*Math.PI/180,z=orientation.alpha===null||neutral.alpha===null?0:wrap(orientation.alpha-neutral.alpha),r=Math.max(3,Number(reference)||25);
    const dead=v=>Math.abs(v)<2?0:axis((v-Math.sign(v)*2)/(r-2));return {x:dead(x*Math.cos(a)+y*Math.sin(a)),y:dead(y*Math.cos(a)-x*Math.sin(a)),z:dead(z)};}
  async function enableSensors(){
    if(!sensorHost)return 'unavailable';disableSensors();const owner=sensorEpoch,host=sensorHost;
    const orientationAPI=host.DeviceOrientationEvent,motionAPI=host.DeviceMotionEvent;
    if(!orientationAPI&&!motionAPI){sensorState='unavailable';return sensorState;}
    sensorState='requesting';
    const permission=api=>{if(!api)return Promise.resolve(false);try{return Promise.resolve(typeof api.requestPermission==='function'?api.requestPermission():'granted').then(v=>v==='granted',()=>false);}catch{return Promise.resolve(false);}};
    const [o,m]=await Promise.all([permission(orientationAPI),permission(motionAPI)]);
    if(owner!==sensorEpoch||sensorHost!==host)return sensorState;
    if(!o&&!m){sensorState='denied';return sensorState;}
    const opts={capture:true,passive:true};
    const receive=e=>handle(e);
    if(o)host.addEventListener('deviceorientation',receive,opts);
    if(m)host.addEventListener('devicemotion',receive,opts);
    sensorDetach=()=>{if(o)host.removeEventListener('deviceorientation',receive,opts);if(m)host.removeEventListener('devicemotion',receive,opts);};
    sensorState='enabled';return sensorState;
  }
  function timestamp(value,received) {
    let t=number(value); if(t===null) return null;
    if(t>1e12 && Number.isFinite(clock.timeOrigin)) t-=clock.timeOrigin;
    return t>=0 && t<=received+1 ? t : null;
  }
  function record(type, fields, isSample, received, sourceTime) {
    const time=timestamp(sourceTime,received);
    if(time!==null){const lag=Math.max(0,received-time);lagCount++;lagSum+=lag;lagMax=Math.max(lagMax,lag);}
    const event=Object.freeze({seq:++seq,type,time,received,...fields});
    (isSample?samples:edges).push(event); return event;
  }
  const editable=e=>{const t=e.target;return !!(t?.isContentEditable || t?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'));};
  function handle(e) {
    const at=now();
    try {
      const type=e.type;
      if(type==='deviceorientation'&&sensorState==='enabled'){
        const beta=number(e.beta),gamma=number(e.gamma);if(beta===null||gamma===null)return;
        const angle=number(sensorHost?.screen?.orientation?.angle)??number(sensorHost?.orientation)??0;
        orientation=record('sensor.orientation',{alpha:number(e.alpha),beta,gamma,angle,absolute:!!e.absolute},true,at,e.timeStamp);
        if(!neutral||neutral.angle!==angle)calibrateSensors();return;
      }
      if(type==='devicemotion'&&sensorState==='enabled'){
        const vector=v=>({x:number(v?.x),y:number(v?.y),z:number(v?.z)});
        const rotation=e.rotationRate;
        acceleration=record('sensor.motion',{acceleration:vector(e.acceleration),gravity:vector(e.accelerationIncludingGravity),rotation:{alpha:number(rotation?.alpha),beta:number(rotation?.beta),gamma:number(rotation?.gamma)},interval:number(e.interval)},true,at,e.timeStamp);return;
      }
      if(type==='blur'||type==='visibilitychange'||type==='pagehide') {
        if(type==='visibilitychange'&&!e.target?.hidden) return;
        orientation=acceleration=neutral=null;
        if(pointers.size||keys.size){pointers.clear();keys.clear();record('input.reset',{reason:type},false,at,e.timeStamp);} return;
      }
      if(type==='keydown'||type==='keyup') {
        if(!KEYS.has(e.code))return;
        if(type==='keydown') {if(editable(e)||e.metaKey||e.altKey||e.ctrlKey&&!e.code.startsWith('Control'))return;keys.add(e.code);}
        else {if(!keys.delete(e.code))return;}
        record(type,{code:e.code,repeat:!!e.repeat},false,at,e.timeStamp);return;
      }
      if(type==='wheel') {if(!editable(e))record(type,{dx:number(e.deltaX),dy:number(e.deltaY),mode:number(e.deltaMode)},true,at,e.timeStamp);return;}
      const id=e.pointerId;
      if(!Number.isInteger(id))return;
      if(type==='pointerdown') {
        if(editable(e))return;
        if(!pointers.has(id)&&pointers.size>=32){rejectedPointers++;return;}
      } else if(!pointers.has(id))return; // Only active gestures; no global hover history.
      const sample=(p,kind,isSample)=>{
        const fields={id,pointerType:e.pointerType??'',x:number(p.clientX),y:number(p.clientY),pressure:number(p.pressure),buttons:number(p.buttons),tiltX:number(p.tiltX),tiltY:number(p.tiltY)};
        const event=record(kind,fields,isSample,at,p.timeStamp);
        if(kind==='pointerdown'||kind==='pointermove')pointers.set(id,event);else pointers.delete(id);
      };
      if(type==='pointermove') {
        let list;try{list=e.getCoalescedEvents?.();}catch{}
        if(list?.length){const start=Math.max(0,list.length-31);coalescedDropped+=start;
          for(let i=start;i<list.length;i++)sample(list[i],type,true);
          const last=list[list.length-1];if(last.timeStamp===e.timeStamp&&last.clientX===e.clientX&&last.clientY===e.clientY&&last.pressure===e.pressure)return;
        }
        sample(e,type,true);
      } else if(['pointerdown','pointerup','pointercancel','lostpointercapture'].includes(type))sample(e,type,false);
    } finally {const elapsed=Math.max(0,now()-at);handlers++;durationSum+=elapsed;durationMax=Math.max(durationMax,elapsed);}
  }
  function cursor({from='latest'}={}) {
    if(from!=='latest'&&from!=='oldest')throw Error('Origem do cursor inválida.');
    let a=from==='latest'?edges.end:edges.first,b=from==='latest'?samples.end:samples.first;
    return Object.freeze({read(limit=128){if(!Number.isInteger(limit)||limit<1||limit>1024)throw RangeError('Limite de leitura inválido.');
      const lostEdges=Math.max(0,edges.first-a),lostSamples=Math.max(0,samples.first-b);a=Math.max(a,edges.first);b=Math.max(b,samples.first);
      const events=[];while(events.length<limit&&(a<edges.end||b<samples.end)){
        const x=a<edges.end?edges.at(a):null,y=b<samples.end?samples.at(b):null;
        if(x&&(!y||x.seq<y.seq)){events.push(x);a++;}else{events.push(y);b++;}}
      return {events,lostEdges,lostSamples,pendingEdges:edges.end-a,pendingSamples:samples.end-b};}});
  }
  function status(){return {version:'spatialseed.input/1',thread:'main-browser',sequence:seq,edges:{total:edges.end,capacity:edges.capacity,overwritten:edges.first},samples:{total:samples.end,capacity:samples.capacity,overwritten:samples.first},activePointers:pointers.size,activeKeys:keys.size,rejectedPointers,coalescedDropped,handlers,handlerMeanMs:handlers?durationSum/handlers:0,handlerMaxMs:durationMax,eventLagMeanMs:lagCount?lagSum/lagCount:null,eventLagMaxMs:lagCount?lagMax:null,attached:!!detach,sensors:sensorStatus()};}
  function attach(target,doc=target?.document) {
    if(detach)throw Error('Aquisição já conectada.');if(!target?.addEventListener)return ()=>{};
    sensorHost=target;
    const opts={capture:true,passive:true},types=['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','keydown','keyup','wheel','blur','pagehide'];
    // Window blur only: focus changes within the document must not reset other fingers.
    const receive=e=>{if(e.type==='blur'&&e.target!==target)return;handle(e);};
    for(const type of types)target.addEventListener(type,receive,opts);
    doc?.addEventListener?.('visibilitychange',receive,opts);
    detach=()=>{disableSensors();sensorHost=null;for(const type of types)target.removeEventListener(type,receive,opts);doc?.removeEventListener?.('visibilitychange',receive,opts);pointers.clear();keys.clear();detach=null;};
    return ()=>detach?.();
  }
  return Object.freeze({attach,dispose:()=>detach?.(),cursor,status,enableSensors,disableSensors,calibrateSensors,motionAxes,musicalMotionAxes,sensorStatus,latest:()=>({pointers:[...pointers.values()],keys:[...keys]})});
}
