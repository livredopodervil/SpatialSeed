import {HARP_LIMITS,harpLengthValid} from './HarpaLimits.mjs';
// Rogério Duarte: geometry as a playable string, fixed tension and linear density.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function stringPitch(length,{referenceLength=160,referenceHz=220}={}){
 if(!Number.isFinite(length)||length<=0)throw Error('Comprimento inválido');
 const hz=clamp(referenceHz*referenceLength/length,HARP_LIMITS.minHz,HARP_LIMITS.maxHz),midi=69+12*Math.log2(hz/440),note=Math.round(midi);
 return {hz,note,cents:(midi-note)*100};
}
// Equal temperament: the frequency coordinate is logarithmic; geometry is linear.
export function semitoneScale(n){if(!Number.isFinite(n)||Math.abs(n)>120)throw Error('Intervalo inválido.');return Math.pow(2,-n/12);}
// Independent axial dilation about each string's own midpoint. Validate the
// entire selection before the caller mutates the authorial model. No path edit.
export function transposeStringLengths(items,semitones){
 const factor=semitoneScale(semitones);
 return items.map(s=>{
  const {a,b}=s,dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
  if(!harpLengthValid(length))throw Error(`Comprimento inválido: ${s.id}.`);
  if(semitones===0)return {...s,a:{...a},b:{...b}};
  const cx=a.x+dx/2,cy=a.y+dy/2,hx=dx*factor/2,hy=dy*factor/2;
  const nextA={x:cx-hx,y:cy-hy},nextB={x:cx+hx,y:cy+hy};
  if(![nextA.x,nextA.y,nextB.x,nextB.y].every(x=>Number.isFinite(x)&&Math.abs(x)<=1e6))throw Error(`Corda ${s.id}: coordenada fora dos limites.`);
  const nextLength=Math.hypot(nextB.x-nextA.x,nextB.y-nextA.y);
  if(!harpLengthValid(nextLength))throw Error(`Corda ${s.id}: comprimento mínimo atingido.`);
  const actual=12*Math.log2(stringPitch(nextLength).hz/stringPitch(length).hz);
  if(Math.abs(actual-semitones)>1e-7)throw Error(`Corda ${s.id}: intervalo tonal fora da faixa realizável (${HARP_LIMITS.minHz}–${HARP_LIMITS.maxHz} Hz).`);
  return {...s,a:nextA,b:nextB};
 });
}
export const bendForCents=cents=>Math.round(clamp(cents/200*8192,-8192,8191));
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function distance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);}
export function crossesString(a,b,c,d,tolerance=9){
 if(Math.max(a.x,b.x)+tolerance<Math.min(c.x,d.x)||Math.max(c.x,d.x)+tolerance<Math.min(a.x,b.x)||Math.max(a.y,b.y)+tolerance<Math.min(c.y,d.y)||Math.max(c.y,d.y)+tolerance<Math.min(a.y,b.y))return false;
 if(cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0)return true;
 return Math.min(distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b))<=tolerance;
}
export const tiltGain=degrees=>clamp(.65+degrees/60,.15,1);
export const motionCents=acc=>clamp(acc*5,-35,35);
