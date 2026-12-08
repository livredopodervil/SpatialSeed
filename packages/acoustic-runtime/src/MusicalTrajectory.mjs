import {harpPeriodValid} from './HarpaLimits.mjs';
// I5.4g — geometry-driven musical events, independent of display frames.
// Conception: Rogério Duarte. Coordinates are world units; times are seconds.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const EPS=1e-8;
export function trajectoryGeometry(points,closed=false){
 if(!Array.isArray(points)||points.length<2||points.length>512)throw Error('Trajetória: 2–512 pontos.');
 const p=[];for(const x of points){if(!Number.isFinite(x.x)||!Number.isFinite(x.y)||Math.abs(x.x)>1e7||Math.abs(x.y)>1e7)throw Error('Coordenada inválida.');if(!p.length||dist(p.at(-1),x)>EPS)p.push({x:x.x,y:x.y});}
 if(closed&&p.length>1&&dist(p[0],p.at(-1))<EPS)p.pop();
 if(p.length<(closed?3:2))throw Error('Percurso muito curto.');
 if(closed)p.push({...p[0]});const lengths=[0];for(let i=1;i<p.length;i++)lengths.push(lengths.at(-1)+dist(p[i-1],p[i]));
 const length=lengths.at(-1);if(length<2)throw Error('Percurso muito curto.');return {points:p,lengths,length,closed};
}
export function trajectoryPoint(g,f){const d=clamp(f,0,1)*g.length;let lo=1,hi=g.points.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(g.lengths[mid]<d)lo=mid+1;else hi=mid;}const a=g.points[lo-1],b=g.points[lo],u=(d-g.lengths[lo-1])/(g.lengths[lo]-g.lengths[lo-1]);return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};}
// Strict side changes across the finite center segment. A vertex crossing is emitted
// once, tangencies, collinear runs and mere contact at an open endpoint are silent.
// The same finite contact kernel is used by cold compilation and cached support.
// A support cache records indices, not rounded coordinates or fractions.
function computeCrossings(g,strings,internal=null){
 const n=g.points.length-(g.closed?1:0),hits=[];
 for(const s of strings){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,l2=dx*dx+dy*dy;if(l2<EPS)continue;const l=Math.sqrt(l2),side=p=>(dx*(p.y-s.a.y)-dy*(p.x-s.a.x))/l;
  const add=(p,d)=>{const u=((p.x-s.a.x)*dx+(p.y-s.a.y)*dy)/l2;if(u>=-EPS&&u<=1+EPS){if(hits.length>=4096)throw Error('Trajetória: excesso de cruzamentos.');hits.push({stringId:s.id,fraction:((g.closed&&d>=g.length-EPS)?0:d)/g.length});}};
  if(internal?.reuse){for(const k of internal.reuse){if(k<0){const i=-k-1;add(g.points[i],g.lengths[i]);}else{const i=k-1,a=g.points[i],b=g.points[i+1],da=side(a),db=side(b),t=da/(da-db);add({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},g.lengths[i]+(g.lengths[i+1]-g.lengths[i])*t);}}continue;}
  const ds=g.points.map(side),sg=ds.map(d=>Math.abs(d)<EPS?0:Math.sign(d));
  if(internal?.capture)internal.capture.safe=ds.every(d=>Number.isFinite(d)&&(Math.abs(d)<EPS/2||Math.abs(d)>2*EPS));
  for(let i=0;i<g.points.length-1;i++)if(sg[i]*sg[i+1]<0){if(internal?.capture)internal.capture.indices.push(i+1);const t=ds[i]/(ds[i]-ds[i+1]),a=g.points[i],b=g.points[i+1];add({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},g.lengths[i]+(g.lengths[i+1]-g.lengths[i])*t);}
  for(let i=0;i<n;i++)if(sg[i]===0&&(g.closed||i>0&&i<n-1)){const prev=sg[(i+n-1)%n],next=sg[(i+1)%n];if(prev*next<0){if(internal?.capture)internal.capture.indices.push(-i-1);add(g.points[i],g.lengths[i]);}}
 }
 return sortContacts(hits);
}
export function trajectoryCrossings(g,strings){return computeCrossings(g,strings);}
function appendContacts(hits,local){if(hits.length+local.length>4096)throw Error('Trajetória: excesso de cruzamentos.');for(const e of local)hits.push(e);}
const sortContacts=hits=>hits.sort((a,b)=>a.fraction-b.fraction||String(a.stringId).localeCompare(String(b.stringId)));
const coordinates=s=>[s.id,s.a.x,s.a.y,s.b.x,s.b.y];
const sameTuple=(a,b)=>a?.length===b.length&&b.every((v,i)=>v===a[i]);
const samePoints=(a,b)=>a?.length===b.length&&b.every((p,i)=>p.x===a[i].x&&p.y===a[i].y);
// Exact axis-aligned support identity. Oblique or numerically marginal lines
// deliberately fall back to the existing kernel; no tolerance-based hashing.
function axisSupport(s){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,l2=dx*dx+dy*dy;if(l2<EPS||!Number.isFinite(l2)||Math.max(Math.abs(s.a.x),Math.abs(s.a.y),Math.abs(s.b.x),Math.abs(s.b.y))>1e7)return null;
 return dx===0?['x',s.a.x]:dy===0?['y',s.a.y]:null;
}
// Derived, bounded L1/L2 representation for one path. No DOM, audio or authoring state.
export function createTrajectoryProjection(){let geometry=null,raw=null,closed=null,contacts=[],previous=new Map(),lastCoords=new Map();const stats={geometryBuilds:0,pairScans:0,pairReuses:0,supportReuses:0,contactBuilds:0,directBuilds:0};
 function update(path,strings,stringsChanged=true){const changed=closed!==path.closed||!samePoints(raw,path.points);
  if(changed){geometry=trajectoryGeometry(path.points,path.closed);raw=path.points.map(p=>({x:p.x,y:p.y}));closed=path.closed;previous.clear();stats.geometryBuilds++;}
  if(changed||stringsChanged){const next=new Map(),hits=[];let budget=8192;stats.contactBuilds++;
   // Large moving scenes prefer the cold kernel: do not build a transient
   // cache for pairs whose support is changing wholesale on every pump.
   const coordsMap=new Map(strings.map(s=>[s.id,coordinates(s)]));
   let moving=0;
   if(!changed&&lastCoords.size){for(const s of strings){const old=lastCoords.get(s.id),now=coordsMap.get(s.id);if(!sameTuple(old,now)&&!(old&&(old[1]===old[3]&&now[1]===now[3]&&old[1]===now[1]||old[2]===old[4]&&now[2]===now[4]&&old[2]===now[2])))moving++;}}
   const bulk=lastCoords.size>0&&strings.length>8&&(changed||moving>strings.length/2);lastCoords=coordsMap;
   if(bulk){contacts=trajectoryCrossings(geometry,strings);previous.clear();stats.directBuilds++;stats.pairScans+=strings.length;return {geometry,contacts,changed:true};}
   for(const s of strings){const coords=coordsMap.get(s.id),old=previous.get(s.id);let entry;
    if(old&&sameTuple(old.coords,coords)){entry=old;stats.pairReuses++;}
    else {const support=axisSupport(s);let candidate=null,local;
     if(support&&old?.candidate&&sameTuple(old.support,support)){candidate=old.candidate;stats.supportReuses++;local=computeCrossings(geometry,[s],{reuse:candidate.indices});}
     else {candidate=support?{indices:[],safe:false}:null;local=computeCrossings(geometry,[s],{capture:candidate});stats.pairScans++;}
     entry={coords,support,candidate:candidate?.safe?candidate:null,local};
    }
    appendContacts(hits,entry.local);
    const cost=entry.local.length+(entry.candidate?.indices.length??0)+1;
    if(cost<=budget){next.set(s.id,entry);budget-=cost;}
   }
   previous=next;contacts=sortContacts(hits);
  }return {geometry,contacts,changed:changed||stringsChanged};
 }
 return {update,stats:()=>({...stats,cachedPairs:previous.size})};
}
export const trajectoryDefaults=Object.freeze({period:4,mode:'loop',closed:false,reverse:false,phase:0,heads:1,velocity:100,enabled:true});
function compilePlan(path,resolve){const {period,mode,phase,heads,reverse,velocity}=path;if(!harpPeriodValid(period)||!['loop','once','pingpong'].includes(mode)||!Number.isFinite(phase)||phase<0||phase>=1||!Number.isInteger(heads)||heads<1||heads>4||!Number.isInteger(velocity)||velocity<1||velocity>127)throw Error('Parâmetros de trajetória inválidos.');
 const {geometry,contacts}=resolve(),cycle=period*(mode==='pingpong'?2:1),events=[];
 for(const e of contacts){const t=(reverse?1-e.fraction:e.fraction)*period;events.push({...e,time:mode==='loop'&&t>=cycle-EPS?0:t});if(mode==='pingpong'&&t>EPS&&t<period-EPS)events.push({...e,time:2*period-t});}
 events.sort((a,b)=>a.time-b.time);return {id:path.id,geometry,period,mode,phase,heads,reverse,velocity,cycle,events};
}
export function trajectoryPlan(path,strings){return compilePlan(path,()=>{const geometry=trajectoryGeometry(path.points,path.closed);return {geometry,contacts:trajectoryCrossings(geometry,strings)};});}
function phaseOf(p,h){return (p.phase+h/p.heads)%1*p.cycle;}
export function trajectoryHead(p,h,elapsed){let t=Math.max(0,elapsed)+phaseOf(p,h);if(p.mode==='once')t=Math.min(t,p.cycle);else t%=p.cycle;let f=t/p.period;if(p.mode==='pingpong'&&f>1)f=2-f;if(p.reverse)f=1-f;return trajectoryPoint(p.geometry,f);}
// Cursors retain exact event times across pumps, including multiple crossings per pump.
// Poll with the shared audio clock. Never replay a burst after long suspension.
export function trajectoryRunner(plans,start,{maxGap=.5,maxEvents=1024}={}){
 if(!Number.isFinite(start))throw Error('Relógio inválido.');let last=start;const cursors=[];
 for(const p of plans)for(let h=0;h<p.heads;h++){const phase=phaseOf(p,h);const events=p.events.map(e=>({...e,time:e.time-phase})).filter(e=>p.mode!=='once'||e.time>=-EPS).map(e=>({...e,time:p.mode==='once'?Math.max(0,e.time):(e.time+p.cycle)%p.cycle})).sort((a,b)=>a.time-b.time);if(events.length)cursors.push({p,h,events,index:0,cycle:0});}
 return {poll(now){if(!Number.isFinite(now)||now<last-EPS||now-last>maxGap)throw Error('Relógio de trajetórias interrompido; reinicie.');last=now;const result=[];for(const c of cursors){while(c.index<c.events.length){const e=c.events[c.index],at=start+c.cycle*c.p.cycle+e.time;if(at>now+EPS)break;if(result.length>=maxEvents)throw Error('Densidade de trajetórias excedida.');result.push({...e,pathId:c.p.id,head:c.h,velocity:c.p.velocity,at});c.index++;if(c.index===c.events.length&&c.p.mode!=='once'){c.index=0;c.cycle++;}}}return result.sort((a,b)=>a.at-b.at);},get elapsed(){return last-start;},get finished(){return plans.every(p=>p.mode==='once'&&last-start>=p.cycle);}};
}

// I5.4h: persistent transport; edits replace a plan without resetting its clock.
// Intervals are half-open (previous, current]; an explicit phase change is a seek.
export function liveTrajectoryRunner(start,{maxGap=.5,maxEvents=1024}={}){
 if(!Number.isFinite(start))throw Error('Relógio inválido.');let last=start,first=true;const states=new Map();
 let stringSnapshot=[];const planKeys=['period','mode','phase','heads','reverse','velocity'];
 return {poll(now,paths,strings){if(!Number.isFinite(now)||now<last-EPS)throw Error('Relógio inválido.');const dt=Math.max(0,now-last),result=[],enabled=paths.filter(p=>p.enabled),ids=new Set(paths.map(p=>p.id));
  const changed=stringSnapshot.length!==strings.length||strings.some((s,i)=>!sameTuple(stringSnapshot[i],coordinates(s)));if(changed)stringSnapshot=strings.map(coordinates);
  for(const id of states.keys())if(!ids.has(id))states.delete(id);
  for(const path of enabled){let s=states.get(path.id),fresh=!s,seek=false;
   if(!s){const projection=createTrajectoryProjection(),plan=compilePlan(path,()=>projection.update(path,strings));s={plan,projection,elapsed:0,enabled:true};states.set(path.id,s);}
   else {const projection=s.projection.update(path,strings,changed||!s.enabled),old=s.plan;
    if(projection.changed||planKeys.some(k=>path[k]!==old[k])){const next=compilePlan(path,()=>projection);s.elapsed=s.elapsed/old.cycle*next.cycle;seek=old.phase!==next.phase||old.reverse!==next.reverse||old.mode!==next.mode;s.plan=next;}
   }
   const p=s.plan,from=s.elapsed,to=from+(fresh&&!first||!s.enabled?0:dt),includeStart=fresh,skip=dt>maxGap||seek||!s.enabled;
   s.enabled=true;s.elapsed=to;
   if(skip)continue;
   for(let h=0;h<p.heads;h++){const offset=phaseOf(p,h),lo=from+offset,hi=to+offset;
    // Binary search within each traversed cycle, rather than scanning every crossing each frame.
    const k0=p.mode==='once'?0:Math.max(0,Math.floor((lo-EPS)/p.cycle)),k1=p.mode==='once'?0:Math.floor((hi+EPS)/p.cycle);
    for(let k=k0;k<=k1;k++){const base=k*p.cycle;let a=0,b=p.events.length;while(a<b){const m=(a+b)>>1;if(includeStart?p.events[m].time+base<lo-EPS:p.events[m].time+base<=lo+EPS)a=m+1;else b=m;}for(let i=a;i<p.events.length;i++){const e=p.events[i],at=e.time+base;if(at>hi+EPS)break;if(result.length>=maxEvents)throw Error('Densidade de trajetórias excedida.');result.push({...e,pathId:p.id,head:h,velocity:p.velocity,at:now-(hi-at)});}}

   }
  }
  for(const [id,s] of states)if(!enabled.some(p=>p.id===id))s.enabled=false;
  last=now;first=false;return result.sort((a,b)=>a.at-b.at);
 },projectionStats(){return [...states].map(([id,s])=>({id,...s.projection.stats()}));},head(id,h,at=last){const s=states.get(id);return s?trajectoryHead(s.plan,h,Math.max(0,s.elapsed-Math.max(0,last-at))):null;},get finished(){const a=[...states.values()].filter(s=>s.enabled);return a.length>0&&a.every(s=>s.plan.mode==='once'&&s.elapsed>=s.plan.cycle);},get elapsed(){return last-start;}};
}

// A2a: consume the authoritative audio scheduling window. The geometry runner
// is the single source for crossing times and visual projections of phase.
// A late event is counted, never collapsed into an immediate burst.
export function createScheduledTrajectoryPlayback({scheduler,getPaths,getStrings,onEvent,onMiss=()=>{},onFinish=()=>{},onError=()=>{}}={}){
 if(!scheduler||typeof getPaths!=='function'||typeof getStrings!=='function'||typeof onEvent!=='function')throw Error('Transporte geométrico inválido.');
 const origin=scheduler.now()+Math.min(.15,scheduler.lookahead*.75),runner=liveTrajectoryRunner(origin);let last=origin,finishAt=null,unsubscribe=null,active=false,started=false,misses=0,scheduled=0,minLead=Infinity;
 function stop(){active=false;unsubscribe?.();unsubscribe=null;}
 function fail(e){stop();onError(e);}
 function fill({now,until}){if(!active||until<origin)return;if(until-last>.5){fail(Error('Agendamento interrompido por suspensão; reinicie.'));return;}last=until;const strings=getStrings(),byId=new Map(strings.map(s=>[s.id,s]));for(const e of runner.poll(until,getPaths(),strings)){const s=byId.get(e.stringId);if(!s)continue;const lead=e.at-scheduler.now();if(lead<0){misses++;onMiss(misses);continue;}onEvent(s,e);scheduled++;minLead=Math.min(minLead,lead);}
  if(runner.finished){finishAt??=until;if(now>=finishAt){stop();onFinish();}}else finishAt=null;
 }
 return Object.freeze({start(){if(started)throw Error('Crie um novo transporte para reiniciar.');started=true;active=true;unsubscribe=scheduler.subscribe(fill,fail);scheduler.pump();},stop,head:(id,h,at=scheduler.now())=>runner.head(id,h,at),status:()=>({origin,active,misses,scheduled,minLeadMs:Number.isFinite(minLead)?minLead*1000:null})});
}
