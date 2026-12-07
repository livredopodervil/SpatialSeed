import {expandArrangement,makeClip} from './PerformanceArrangement.mjs';
const limit=7200;
export function checkedRegion(from,to){if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to>limit||to-from<.01)throw Error('Intervalo deve ter pelo menos 0,01 s e estar entre 0 e 7200 s.');return {from,to};}
export function trackNotes(project,id){const track=project.tracks.find(t=>t.id===id);if(!track)throw Error('Pista inexistente.');return expandArrangement({...project,tracks:[{...track,mute:false} ]});}
function slice(n,lo,hi){const a=Math.max(n.start,lo),b=Math.min(n.start+n.duration,hi);if(b-a<.001)return null;const offset=a-n.start,first=n.modulation.filter(m=>m.time<=offset).at(-1)??n.modulation[0];return {...n,start:a,duration:b-a,modulation:[{...first,time:0},...n.modulation.filter(m=>m.time>offset&&m.time<b-n.start).map(m=>({...m,time:m.time-offset}))]};}
// Edit only the chosen track. Repeated clips are materialized to make range cuts unambiguous.
export function editTrackRegion(project,id,region,{operation,shift=0,transpose=0}={}){
 const {from,to}=checkedRegion(region.from,region.to),p=structuredClone(project),tr=p.tracks.find(t=>t.id===id),flat=trackNotes(project,id);if(!['trimBefore','trimAfter','delete','move','transpose'].includes(operation))throw Error('Operação de intervalo inválida.');if(!Number.isFinite(shift)||!Number.isInteger(transpose)||operation==='move'&&(from+shift<0||to+shift>limit))throw Error('Transformação inválida.');
 let notes=[];const add=(n,a,b,delta=0,tone=0)=>{const v=slice(n,a,b);if(v){v.start+=delta;v.note+=tone;notes.push(v);}};
 for(const n of flat.notes){if(operation==='trimBefore'){add(n,from,limit,-from);continue;}if(operation==='trimAfter'){add(n,0,to);continue;}add(n,0,from);add(n,to,limit);if(operation!=='delete')add(n,from,to,operation==='move'?shift:0,operation==='transpose'?transpose:0);}
 const duration=Math.max(.001,operation==='trimBefore'?Math.max(0,flat.duration-from):operation==='trimAfter'?Math.min(flat.duration,to):flat.duration,...notes.map(n=>n.start+n.duration));
 notes=notes.map(({trackId,gain,pan,...n},i)=>({...n,id:`region-note-${i+1}`}));tr.clips=[makeClip({version:'spatialseed.performance-take/1',duration,notes},{id:'region-edit',position:0})];
 if(operation==='trimBefore'){delete tr.region;}else if(operation==='trimAfter'){delete tr.region;}else if(operation==='move'){tr.region={...region,from:from+shift,to:to+shift};}
 expandArrangement({...p,tracks:p.tracks.map(t=>({...t,mute:false}))});return p;
}
// A single clock origin, distinct periods. A non-looping range is played once.
export function regionPlans(project,{loop=false,from=0,to=4}={}){
 const flat=expandArrangement(project),plans=[];for(const t of project.tracks){if(t.mute)continue;const own=t.region&&['once','loop'].includes(t.region.mode)?t.region:null,lo=own?.from??(loop?from:0),hi=own?.to??(loop?to:flat.duration);if(hi<=lo)continue;if(own||loop)checkedRegion(lo,hi);const events=[];let seq=0;for(const n of flat.notes){if(n.trackId!==t.id)continue;const clipped=slice(n,lo,hi);if(!clipped)continue;const id=++seq,start=clipped.start-lo;events.push({time:start,kind:'on',id,n,m:clipped.modulation[0]});for(const m of clipped.modulation.slice(1))events.push({time:start+m.time,kind:'mod',id,n,m});events.push({time:start+clipped.duration,kind:'off',id,n});}if(events.length)plans.push({trackId:t.id,lo,period:hi-lo,loop:own?own.mode==='loop':loop,events:events.sort((a,b)=>a.time-b.time||(a.kind==='off'?-1:b.kind==='off'?1:0))});}return plans;
}
