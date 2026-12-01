// Root boxes, orthogonal frame, positive uniform scale. All lengths are local.
import {DEPTH183,wallInset188} from './avatar-domain-s183.mjs?v=188';
const finite3=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
export const centerOf=b=>b.min.map((v,i)=>(v+b.max[i])/2);
export const toLocal=(p,f)=>p.map((v,i)=>(v-f.p[i])/f.s);
export const frameFor=(r,id,a)=>{const f=r.world.frame(id);if(Math.abs(f.a)>1e-8)throw Error('Abertura rotacionada não suportada');return {p:[a.p[0]+f.p[0]*a.s,a.p[1]+f.p[1]*a.s,a.p[2]],s:a.s*f.s};};
export function entry185({previous,current,bounds,frame,domain,onReject=()=>{}}){
 if(!finite3(previous)||!finite3(current)||!bounds||!(frame.s>0))return null;
 const a=toLocal(previous,frame),b=toLocal(current,frame),size=bounds.max.map((v,i)=>v-bounds.min[i]);
 const factor=size[1]/(2*frame.s),lateral=Math.max(.12,Math.hypot(size[0],size[2])/size[1])*factor;
 const half=domain.index%2?[factor,lateral,lateral]:[lateral,factor,lateral];
 const limits=[...domain.bounds,DEPTH183].map((v,i)=>v-half[i]-wallInset188(factor));
 if(limits.some(v=>!(v>0))){if(a[2]>DEPTH183&&b[2]<=DEPTH183)onReject("Corpo maior que a abertura");return null;}
 // Whole body must cross the open front. Check the swept crossing and final pose.
 const z=limits[2];if(!(a[2]>z&&b[2]<=z&&b[2]>=-z))return null;
 const t=(a[2]-z)/(a[2]-b[2]);const hit=a.map((v,i)=>v+(b[i]-v)*t);
 if([0,1].some(i=>Math.abs(hit[i])>limits[i]+.012||Math.abs(b[i])>limits[i]+.012)){onReject("Trajetória fora da abertura: corpo ou salto intercepta a borda");return null;}
 return {position:b,factor};
}
export function exitReady185(a){return a.openFront185&&!a.resizing&&a.position[2]>=DEPTH183+a.half()[2]+.055;}
