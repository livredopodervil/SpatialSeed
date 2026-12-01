import {pose} from '../scale-visual-core.mjs';
export const clamp=t=>Math.max(0,Math.min(1,t));
export function jumpPose(t,from,to){
 t=clamp(t);const flight=clamp((t-.22)/.56),p=pose(flight,from,to);
 // A separate world-space arc, with zero displacement and velocity at the ends.
 const lift=1.55*Math.max(from.scale,to.scale)*Math.sin(Math.PI*flight)**2;
 p.feet[1]+=lift;p.camera[1]+=lift*.65;p.target[1]+=lift*.8;
 return {...p,lift,phase:t<.22?'Impulso':t<.78?'Voo':'Aterrissagem'};
}
// Three real clips; short crossfades around their phase boundaries.
export function clipWeights(t){
 t=clamp(t);const s=x=>{x=clamp(x);return x*x*(3-2*x)};
 const a=s((t-.17)/.10),b=s((t-.73)/.10),idleIn=1-s(t/.065),idleOut=s((t-.94)/.06);
 const idle=idleIn+idleOut,live=1-idle;
 return {idle,weights:[(1-a)*live,a*(1-b)*live,b*live],times:[clamp(t/.22),clamp((t-.22)/.56),clamp((t-.78)/.22)]};
}
