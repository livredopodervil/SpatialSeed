import {profileFor,periodicWave} from './InstrumentProfiles.mjs';
// I5 — shared MIDI event semantics for SMF playback and live inputs.
// AudioContext time is authoritative; no simulation clock or network dependency.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const channelState=()=>({program:0,volume:100,expression:127,pan:64,bend:0,sustain:false,notes:new Map(),held:new Set()});
export function decodeMidiMessage(bytes){
 const s=bytes?.[0],a=bytes?.[1],b=bytes?.[2];if(!Number.isInteger(s)||s<128||s>=240||!Number.isInteger(a)||a<0||a>127)return null;
 const channel=s&15,code=s>>4;if(code!==12&&code!==13&&(!Number.isInteger(b)||b<0||b>127))return null;
 switch(code){case 8:case 9:return {type:code===8||b===0?'noteOff':'noteOn',channel,note:a,velocity:b};case 11:return {type:'controlChange',channel,controller:a,value:b};case 12:return {type:'programChange',channel,program:a};case 14:return {type:'pitchBend',channel,value:a+b*128-8192};default:return null;}
}
export function createMidiTransport({context:ctx,output,getSoundFont=()=>null,maxVoices=32,setTimer=setTimeout,clearTimer=clearTimeout}={}){
 if(!ctx||!output||!Number.isInteger(maxVoices)||maxVoices<1||maxVoices>128)throw Error('MIDI: contexto ou polifonia inválida');
 const master=ctx.createGain();master.gain.value=.65;const limiter=ctx.createDynamicsCompressor?.();if(limiter){limiter.threshold.value=-12;limiter.knee.value=6;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.1;master.connect(limiter);limiter.connect(output);}else master.connect(output);
 const groups=new Map(),voices=new Set();let timer=null,sequence=null,index=0,origin=0,disposed=false,volume=.65,started=0,stolen=0,error=null;
 const group=id=>{if(!groups.has(id))groups.set(id,Array.from({length:16},channelState));return groups.get(id);};
 function remove(v,hard=false){if(!voices.delete(v))return;v.channel.held.delete(v);for(const [note,arr] of v.channel.notes){const at=arr.indexOf(v);if(at>=0){arr.splice(at,1);if(!arr.length)v.channel.notes.delete(note);break;}}if(hard){try{v.osc.stop();}catch{}try{v.osc.disconnect();v.gain.disconnect();v.controlGain.disconnect();v.pan?.disconnect();}catch{}}else{v.osc.disconnect();v.gain.disconnect();v.controlGain.disconnect();v.pan?.disconnect();}}
 function release(v,when){if(!voices.has(v)||v.released)return;v.released=true;v.channel.held.delete(v);const t=Math.max(v.start,when,ctx.currentTime);const p=v.gain.gain;try{if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{p.cancelScheduledValues(t);p.setValueAtTime(v.level,t);}const tail=v.profile?.release??.14;p.setTargetAtTime(0,t,tail/5.6);v.osc.stop(t+tail);}catch{remove(v,true);}}
 function stopGroup(id){for(const v of [...voices])if(v.group===id)remove(v,true);groups.delete(id);}
 function gainLevel(v){return (v.zone? v.zone.attenuation*.32 : .12)*v.velocity/127;}
 function expressionLevel(c){return c.volume/127*c.expression/127;}
 function frequency(v,c){return 440*2**((v.note-69+c.bend/8192*2)/12);}
 function update(c,when,kind){for(const v of voices){if(v.channel!==c||v.released)continue;const t=Math.max(v.start,when,ctx.currentTime);if(kind==='gain'){v.controlGain.gain.setTargetAtTime(expressionLevel(c),t,.012);}else if(kind==='bend'&&!v.drum){if(v.zone)v.osc.playbackRate.setValueAtTime(sampleRate(v,c),t);else v.osc.frequency.setValueAtTime(frequency(v,c),t);}else if(kind==='pan'&&v.pan)v.pan.pan.setValueAtTime(clamp((c.pan-64)/63,-1,1),t);}}
 function sampleRate(v,c){return 2**((v.note-v.zone.root+v.zone.cents/100+c.bend/8192*2)/12);}
 function noteOn(id,c,e,t){
  if(voices.size>=maxVoices){remove([...voices].find(v=>v.released)??voices.values().next().value,true);stolen++;}
  const drum=e.channel===9,bank=getSoundFont(),zone=bank?.find(c.program,e.note,e.velocity,drum)??null;const osc=zone?ctx.createBufferSource():ctx.createOscillator(),gain=ctx.createGain(),controlGain=ctx.createGain(),pan=ctx.createStereoPanner?.();
  const v={group:id,channel:c,note:e.note,velocity:e.velocity,osc,gain,controlGain,pan,start:t,drum,zone,released:false};v.level=gainLevel(v);controlGain.gain.value=expressionLevel(c);
  const profile=zone??(!drum&&ctx.createPeriodicWave?profileFor(c.program):null);v.profile=profile;
  // Deliberately small bank of procedural timbres, not a General MIDI soundfont.
  if(zone){osc.buffer=bank.audioBuffer(ctx,zone);osc.loop=zone.loop;if(zone.loop){osc.loopStart=(zone.loopStart-zone.start)/zone.rate;osc.loopEnd=(zone.loopEnd-zone.start)/zone.rate;}osc.playbackRate.setValueAtTime(sampleRate(v,c),t);}else{osc.type=drum?'triangle':['triangle','sine','square','sawtooth'][Math.floor(c.program/32)];osc.frequency.setValueAtTime(drum?(e.note<=36?85:e.note<=40?180:680):frequency(v,c),t);}
  if(!zone&&profile&&osc.setPeriodicWave){const wave=periodicWave(ctx,profile,frequency(v,c));if(wave)osc.setPeriodicWave(wave);}
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(v.level,t+(profile?.attack??.008));if(profile)gain.gain.setTargetAtTime(v.level*profile.sustain,t+profile.attack,profile.decay/3);osc.connect(gain);gain.connect(controlGain);if(pan){pan.pan.value=clamp((c.pan-64)/63,-1,1);controlGain.connect(pan);pan.connect(master);}else controlGain.connect(master);
  voices.add(v);const arr=c.notes.get(e.note)??[];arr.push(v);c.notes.set(e.note,arr);osc.onended=()=>remove(v);try{osc.start(t);started++;if(drum&&!zone)release(v,t+.09);}catch(e){remove(v,true);throw e;}
 }
 function dispatch(id,e,when=ctx.currentTime){
  if(disposed||!e||!Number.isInteger(e.channel)||e.channel<0||e.channel>15)return false;
  const c=group(id)[e.channel],t=Math.max(ctx.currentTime,Number.isFinite(when)?when:ctx.currentTime);
  if(e.type==='noteOn'||e.type==='noteOff'){
   if(!Number.isInteger(e.note)||e.note<0||e.note>127)return false;
   if(e.type==='noteOn'&&e.velocity>0){noteOn(id,c,e,t);return true;}
   const arr=c.notes.get(e.note),v=arr?.shift();if(arr&&!arr.length)c.notes.delete(e.note);if(v){if(c.sustain&&!v.drum&&!v.released)c.held.add(v);else release(v,t);}return true;
  }
  if(e.type==='programChange')c.program=clamp(e.program,0,127);
  else if(e.type==='pitchBend'){c.bend=clamp(e.value,-8192,8191);update(c,t,'bend');}
  else if(e.type==='controlChange')switch(e.controller){
   case 7:c.volume=e.value;update(c,t,'gain');break;case 10:c.pan=e.value;update(c,t,'pan');break;case 11:c.expression=e.value;update(c,t,'gain');break;
   case 64:c.sustain=e.value>=64;if(!c.sustain)for(const v of [...c.held])release(v,t);break;
   case 120:case 123:for(const v of [...voices])if(v.channel===c)release(v,t);c.notes.clear();c.held.clear();break;
   case 121:c.volume=100;c.expression=127;c.pan=64;c.bend=0;c.sustain=false;for(const v of [...c.held])release(v,t);for(const k of ['gain','pan','bend'])update(c,t,k);break;
   default:return false;
  }else return false;return true;
 }
 function stopFile(){if(timer!==null)clearTimer(timer);timer=null;sequence=null;index=0;stopGroup('file');}
 function pump(){timer=null;if(!sequence||disposed)return;try{
  const now=ctx.currentTime;if(ctx.state==='closed'){stopFile();return;}
  if(ctx.state==='running'){
   const end=origin+sequence.durationSeconds;
   // Do not produce a burst of overdue note-ons after a backgrounded tab.
   if(index<sequence.events.length&&origin+sequence.events[index].seconds<now-.25){error='Agendamento MIDI interrompido por atraso; reinicie a faixa.';stopFile();return;}
   let budget=2048;while(index<sequence.events.length&&origin+sequence.events[index].seconds<=now+.10){if(--budget<0)throw Error('MIDI: densidade de eventos excede o orçamento de agendamento.');const e=sequence.events[index++];dispatch('file',e,origin+e.seconds);}
   if(index===sequence.events.length&&now>=end){for(const v of [...voices])if(v.group==='file')release(v,now);groups.delete('file');sequence=null;return;}
  }timer=setTimer(pump,25);
 }catch(e){error=String(e?.message??e);stopFile();}}
 function playFile(file){if(disposed||ctx.state!=='running')throw Error('Ative o áudio antes de reproduzir MIDI.');if(file?.version!=='spatialseed.midi-file/1')throw Error('MIDI não interpretado.');stopFile();error=null;sequence=file;origin=ctx.currentTime+.045;index=0;pump();}
 function setVolume(value){if(!Number.isFinite(value)||value<0||value>1)throw Error('Volume MIDI inválido');volume=value;master.gain.setTargetAtTime(value,ctx.currentTime,.02);}
 function stop(){stopFile();for(const id of [...groups.keys()])stopGroup(id);for(const v of [...voices])remove(v,true);}
 function dispose(){if(disposed)return;stop();disposed=true;master.disconnect();limiter?.disconnect();}
 return Object.freeze({playFile,stopFile,dispatch,stopGroup,stop,dispose,setVolume,status:()=>({playing:!!sequence,position:sequence?clamp(ctx.currentTime-origin,0,sequence.durationSeconds):0,duration:sequence?.durationSeconds??0,activeVoices:voices.size,volume,started,stolen,error})});
}
