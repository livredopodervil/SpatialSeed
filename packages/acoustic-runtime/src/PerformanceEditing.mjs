import {HARP_LIMITS,harpLengthValid,harpDurationValid} from './HarpaLimits.mjs';
// I5.4d: experimental geometric editing, independent of rendering and MIDI serialization.
// Conception: Rogério Duarte. All times are seconds; geometric dimensions are world units.
import {planarTransform,planarPoint} from './GeometricAffine.mjs';
import {expandArrangement} from './PerformanceArrangement.mjs';
const clone=structuredClone;
// Preserve the original linear visual scale through 4 s; compress longer notes.
export const durationWidth=seconds=>seconds<=4?12*seconds:48+12*Math.log2(seconds/4);
export const durationFromWidth=width=>width<=48?width/12:4*2**((width-48)/12);
export function transformStrings(items,{dx=0,dy=0,scale=1,scaleX=scale,scaleY=scale,angle=0,durationScale=1}={}){
 if(!items.length)return [];if(![dx,dy,scale,scaleX,scaleY,angle,durationScale].every(Number.isFinite)||scale<=0||scaleX<=0||scaleY<=0||durationScale<=0)throw Error('Transformação inválida.');
 const pts=items.flatMap(s=>[s.a,s.b]),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
 const m=planarTransform({center:{x:cx,y:cy},dx,dy,scaleX,scaleY,angle}),point=p=>planarPoint(m,p);
 return items.map(s=>{const a=point(s.a),b=point(s.b),duration=s.duration*durationScale;if(!harpLengthValid(Math.hypot(b.x-a.x,b.y-a.y))||!harpDurationValid(duration))throw Error(`Limite: comprimento ≥ ${HARP_LIMITS.minLength.toFixed(3)} u; duração ${HARP_LIMITS.minDuration}–${HARP_LIMITS.maxDuration} s.`);return {...s,a,b,duration};});
}
// Shared world-axis scaling for strings and paths; near-pivot drags use a stable exponential mapping.
export function dragScaleFactors(mode,start,q,center,viewScale){
 if(!['scale','scale-x','scale-y'].includes(mode)||!Number.isFinite(viewScale)||viewScale<=0)throw Error('Escala inválida.');
 const x=start.x-center.x,y=start.y-center.y,dx=q.x-start.x,dy=q.y-start.y,dist=Math.hypot(x,y),near=8/viewScale;
 const limit=v=>Math.max(.05,Math.min(32,v)),fallback=d=>Math.exp(Math.max(-3,Math.min(3,d*viewScale/100)));
 if(mode==='scale-x')return {scaleX:limit(Math.abs(x)<near?fallback(dx):1+dx/x),scaleY:1};
 if(mode==='scale-y')return {scaleX:1,scaleY:limit(Math.abs(y)<near?fallback(-dy):1+dy/y)};
 const scale=limit(dist<near?fallback(dx):Math.hypot(q.x-center.x,q.y-center.y)/dist);return {scaleX:scale,scaleY:scale};
}
export const clipKey=(t,c)=>JSON.stringify([t.id,c.id]);
export const noteKey=(t,c,n)=>JSON.stringify([t.id,c.id,n.id]);
export function targets(project,keys){const set=new Set(keys),out=[];for(const t of project.tracks)for(const c of t.clips){if(set.has(clipKey(t,c)))out.push({t,c});else for(const n of c.take.notes)if(set.has(noteKey(t,c,n)))out.push({t,c,n});}return out;}
function finishClip(c){c.take.duration=Math.max(.001,c.take.duration,...c.take.notes.map(n=>n.start+n.duration));c.period=Math.max(c.period,c.take.duration);}
function stretchNote(n,f){n.duration*=f;n.modulation=n.modulation.map(m=>({...m,time:m.time*f}));}
export function validateEdited(p){const all=clone(p);for(const t of all.tracks)t.mute=false;expandArrangement(all);return p;}
export function editPerformance(project,keys,{shift=0,transpose=0,scale=1,durationScale=1,velocityScale=1,remove=false}={}){
 if(![shift,transpose,scale,durationScale,velocityScale].every(Number.isFinite)||!Number.isInteger(transpose)||scale<=0||durationScale<=0||velocityScale<=0)throw Error('Transformação temporal inválida.');
 const p=clone(project),items=targets(p,keys),anchor=Math.min(...items.map(({c,n})=>c.position+(n?.start??0)));
 if(!items.length)return p;
 const touched=new Set();for(const {t,c,n} of items){if(remove){if(n)c.take.notes=c.take.notes.filter(x=>x!==n);else t.clips=t.clips.filter(x=>x!==c);continue;}
  if(n){n.start=anchor+(c.position+n.start-anchor)*scale+shift-c.position;if(n.start<0&&n.start> -1e-8)n.start=0;n.note+=transpose;n.velocity=Math.min(127,Math.max(1,Math.round(n.velocity*velocityScale)));stretchNote(n,scale*durationScale);touched.add(c);}
  else {c.position=anchor+(c.position-anchor)*scale+shift;c.period*=scale*durationScale;c.take.duration*=scale*durationScale;for(const m of c.take.notes){m.start*=scale*durationScale;m.note+=transpose;m.velocity=Math.min(127,Math.max(1,Math.round(m.velocity*velocityScale)));stretchNote(m,scale*durationScale);}touched.add(c);}}
 for(const c of touched)finishClip(c);return validateEdited(p);
}
export function copyPerformance(project,keys){const a=targets(project,keys);return {anchor:Math.min(...a.map(({c,n})=>c.position+(n?.start??0))),items:a.map(({t,c,n})=>({track:t.id,clip:c.id,position:c.position,...(n?{note:clone(n)}:{data:clone(c)})}))};}
export function pastePerformance(project,clipboard,at,makeId){const p=clone(project),keys=[];if(!clipboard?.items.length)return {project:p,keys};if(!Number.isFinite(at)||at<0)throw Error('Cursor inválido.');for(const x of clipboard.items){const t=p.tracks.find(t=>t.id===x.track);if(!t)throw Error('Pista original não existe.');if(x.note){const c=t.clips.find(c=>c.id===x.clip);if(!c)throw Error('Clip original não existe.');const n=clone(x.note);n.id=makeId();n.start=at+x.position+n.start-clipboard.anchor-c.position;c.take.notes.push(n);finishClip(c);keys.push(noteKey(t,c,n));}else{const c=clone(x.data);c.id=makeId();c.position=at+x.position-clipboard.anchor;t.clips.push(c);keys.push(clipKey(t,c));}}return {project:validateEdited(p),keys};}
