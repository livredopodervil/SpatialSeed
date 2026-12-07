// I5.4 — event-domain musical composition. No DOM, audio device or simulation dependencies.
// Conception: Rogério Duarte; implementation in collaboration with ChatGPT.
const assert=(ok,msg)=>{if(!ok)throw new Error(`Performance: ${msg}`);};
const num=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const id=x=>typeof x==='string'&&x.length>0&&x.length<=128;
const int=(x,min,max)=>Number.isInteger(x)&&num(x,min,max);
const MAX_SECONDS=7200, MAX_NOTES=20000;
function instrument(i){assert(i&&int(i.program,0,127)&&['procedural','sf','local'].includes(i.source),'instrumento inválido');return {source:i.source,program:i.program,...(i.bankId?{bankId:String(i.bankId)}:{})};}
function modulation(m){assert(num(m.cents,-7200,7200)&&num(m.expression,0,1),'modulação inválida');return {cents:m.cents,expression:m.expression};}
export function createPerformanceRecorder({nowSeconds}={}){
 assert(typeof nowSeconds==='function','relógio necessário');let active=null;
 function timestamp(t){const at=t??nowSeconds();assert(num(at,0,1e12)&&at>=active.origin,'tempo inválido');const s=at-active.origin;assert(s<=MAX_SECONDS&&s>=active.last,'tempo não monotônico ou duração excedida');active.last=s;return s;}
 function start(){assert(!active,'gravação já iniciada');const origin=nowSeconds();assert(num(origin,0,1e12),'relógio inválido');active={origin,last:0,notes:[],held:new Map()};}
 function capture(e,t){if(!active||e?.origin!=='live')return false;assert(id(e.voiceId),'identidade de voz inválida');const at=timestamp(t),held=active.held;
  if(e.type==='noteOn'){assert(!held.has(e.voiceId)&&active.notes.length<MAX_NOTES&&int(e.note,0,127)&&int(e.velocity,1,127),'nota inválida ou voz duplicada');const n={id:e.voiceId,stringId:String(e.stringId??''),start:at,duration:null,note:e.note,velocity:e.velocity,instrument:instrument(e.instrument),modulation:[{time:0,...modulation(e)}]};active.notes.push(n);held.set(e.voiceId,n);}
  else if(e.type==='modulation'){const n=held.get(e.voiceId);if(!n)return false;const m={time:at-n.start,...modulation(e)},last=n.modulation.at(-1);if(m.time===last.time)n.modulation[n.modulation.length-1]=m;else if(m.cents!==last.cents||m.expression!==last.expression){assert(n.modulation.length<20000,'limite de automação');n.modulation.push(m);}}
  else if(e.type==='noteOff'){const n=held.get(e.voiceId);if(!n)return false;n.duration=Math.max(.001,at-n.start);held.delete(e.voiceId);}
  else return false;return true;
 }
 function finish(t){assert(active,'nenhuma gravação');const end=timestamp(t);for(const n of active.held.values())n.duration=Math.max(.001,end-n.start);const notes=active.notes;active=null;return {version:'spatialseed.performance-take/1',duration:Math.max(end,...notes.map(n=>n.start+n.duration)),notes:structuredClone(notes)};}
 return Object.freeze({start,capture,finish,cancel(){active=null;},get recording(){return !!active;}});
}
export function makeClip(take,{id:clipId,position=0,repeats=1,period=take?.duration}={}){
 assert(take?.version==='spatialseed.performance-take/1'&&id(clipId)&&num(position,0,MAX_SECONDS)&&int(repeats,1,256)&&num(period,.001,MAX_SECONDS),'clip inválido');assert(period>=take.duration,'período menor que a gravação; aparar explicitamente antes');return {id:clipId,position,repeats,period,take:structuredClone(take)};
}
// Notes remain independent of geometry and clip instances. Monitor playback is not capture input.
export function expandArrangement(project){
 assert(project?.version==='spatialseed.performance-project/1'&&Array.isArray(project.tracks)&&project.tracks.length<=64,'projeto inválido');const out=[],ids=new Set();let duration=0;
 for(const tr of project.tracks){assert(id(tr.id)&&!ids.has(tr.id)&&Array.isArray(tr.clips),'pista inválida');ids.add(tr.id);if(tr.mute)continue;const gain=tr.gain??1,pan=tr.pan??64;assert(num(gain,0,1)&&int(pan,0,127),'mixer inválido');const clips=new Set();for(const raw of tr.clips){const c=makeClip(raw.take,raw);assert(!clips.has(c.id),'clip duplicado');clips.add(c.id);duration=Math.max(duration,c.position+c.period*c.repeats);assert(duration<=MAX_SECONDS,'duração do projeto excedida');assert(Array.isArray(c.take.notes),'notas inválidas');for(let k=0;k<c.repeats;k++)for(const n of c.take.notes){assert(out.length<MAX_NOTES&&id(n.id)&&num(n.start,0,c.take.duration)&&num(n.duration,.001,c.take.duration+.001)&&n.start+n.duration<=c.take.duration+1e-8&&int(n.note,0,127)&&int(n.velocity,1,127),'nota inválida');const inst=instrument(n.instrument);assert(Array.isArray(n.modulation)&&n.modulation.length>0&&n.modulation[0].time===0,'automação inválida');let prev=-1;const mods=n.modulation.map(m=>{assert(num(m.time,0,n.duration)&&m.time>prev,'automação fora de ordem');prev=m.time;return {time:m.time,...modulation(m)};});out.push({...n,instrument:inst,modulation:mods,id:`${tr.id}/${c.id}/${k}/${n.id}`,trackId:tr.id,start:c.position+k*c.period+n.start,gain,pan});}}}
 out.sort((a,b)=>a.start-b.start);return {notes:out,duration};
}
const be=(x,n)=>Array.from({length:n},(_,i)=>Math.floor(x/256**(n-i-1))%256);
const ascii=s=>Array.from(s,c=>c.charCodeAt(0));
function vlq(n){assert(int(n,0,0xfffffff),'delta MIDI excedido');const b=[n&127];while(n>=128){n=Math.floor(n/128);b.unshift((n&127)|128);}return b;}
const chunk=(tag,bytes)=>[...ascii(tag),...be(bytes.length,4),...bytes];
function track(events,end){let prev=0,bytes=[];for(const e of events.sort((a,b)=>a.tick-b.tick||a.order-b.order)){bytes.push(...vlq(e.tick-prev),...e.bytes);prev=e.tick;}bytes.push(...vlq(Math.max(end,prev)-prev),255,47,0);return chunk('MTrk',bytes);}
// SMF 1, fixed tempo. Allocate a channel per overlapping independently bent note.
// A track is not a channel. Channel 10 is reserved for GM percussion.
export function exportPerformanceMidi(project,{bpm=120,ppqn=960}={}){
 assert(num(bpm,20,300)&&int(ppqn,24,9600),'andamento ou resolução inválidos');const {notes,duration}=expandArrangement(project),micros=Math.round(60000000/bpm),tick=s=>Math.round(s*ppqn*1e6/micros),end=tick(duration);
 const tracks=new Map(project.tracks.filter(t=>!t.mute).map(t=>[t.id,[]]));const channels=Array.from({length:16},(_,i)=>i).filter(i=>i!==9).map(i=>({i,end:-1}));let order=0;const warnings=new Set();
 for(const n of notes){const start=tick(n.start),stop=Math.max(start+1,tick(n.start+n.duration)),c=channels.find(c=>c.end<start);assert(c,'MIDI 1.0: mais de 15 vozes independentes ou reutilização simultânea de canais; exportação interrompida');c.end=stop;const range=Math.max(2,Math.ceil(Math.max(...n.modulation.map(m=>Math.abs(m.cents)))/100));const list=tracks.get(n.trackId),emit=(t,...bytes)=>list.push({tick:t,order:++order,bytes}),cc=(t,k,v)=>emit(t,176+c.i,k,v),bend=(t,v)=>{const u=Math.max(0,Math.min(16383,Math.round(8192+8192*v/(100*range))));emit(t,224+c.i,u&127,u>>7);};
  emit(start,192+c.i,n.instrument.program);if(n.instrument.source==='local'||n.instrument.source==='procedural')warnings.add('O MIDI preserva programas General MIDI, não o timbre exato do sintetizador ou do banco local.');
  // RPN 0,0: bend range = per-note, at least two semitones. Set state before note on.
  cc(start,101,0);cc(start,100,0);cc(start,6,range);cc(start,38,0);cc(start,101,127);cc(start,100,127);cc(start,7,Math.round(n.gain*127));cc(start,10,n.pan);const m=n.modulation[0];cc(start,11,Math.round(m.expression*127));bend(start,m.cents);emit(start,144+c.i,n.note,n.velocity);
  for(const m of n.modulation.slice(1)){const t=Math.min(stop-1,tick(n.start+m.time));cc(t,11,Math.round(m.expression*127));bend(t,m.cents);}emit(stop,128+c.i,n.note,0);
 }
 const conductor=track([{tick:0,order:0,bytes:[255,81,3,...be(micros,3)]}],end),parts=[conductor,...[...tracks.values()].map(e=>track(e,end))];const header=chunk('MThd',[0,1,...be(parts.length,2),...be(ppqn,2)]);return {bytes:Uint8Array.from(header.concat(...parts)),warnings:[...warnings]};
}
