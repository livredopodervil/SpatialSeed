import {parse,childOf,parentOf,edgeSpec} from './multiscale-model.mjs';
// Stable absolute level colour: modulo BigInt works for negative levels as well.
export const PALETTE=['#42a5f5','#f5a623','#35c98a','#bc82f5','#f0627d','#41c7d5','#d6cf48'];
export function levelColor(level){const n=BigInt(PALETTE.length);return PALETTE[Number((BigInt(level)%n+n)%n)];}
export const MAX_DEPTH=3;
export const SLOT=5;
// Open-top room, low near wall for sightlines; unit-box prototypes shared by both renderers.
export const ROOM_PARTS=[
 {name:'floor',p:[0,-.12,0],size:[12,.24,10]},
 {name:'wall-x-1',p:[-5.9,1.4,0],size:[.2,2.8,10]},
 {name:'wall-x1',p:[5.9,1.4,0],size:[.2,2.8,10]},
 {name:'wall-z-1',p:[0,1.4,-4.9],size:[12,2.8,.2]},
 {name:'wall-z1',p:[0,.25,4.9],size:[12,.5,.2]}
];
export function depthFrames(roomId,depth=MAX_DEPTH,slot=SLOT){
 if(!Number.isInteger(depth)||depth<0||depth>MAX_DEPTH)throw Error('Profundidade inválida');
 const result=[{id:roomId,depth:0,offset:[0,0,0],scale:1,color:levelColor(parse(roomId).level)}];
 for(let i=1;i<=depth;i++){const p=result[i-1],e=edgeSpec(slot),id=childOf(p.id,slot);result.push({id,depth:i,offset:p.offset.map((v,j)=>v+p.scale*e.position[j]),scale:p.scale*e.scale,color:levelColor(parse(id).level)});}
 return result;
}
export const project=(f,p)=>p.map((v,i)=>f.offset[i]+f.scale*v);
export const unproject=(f,p)=>p.map((v,i)=>(v-f.offset[i])/f.scale);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const smooth=t=>t*t*(3-2*t);
// Inputs and outputs in the same frame (the larger room). No world-scale floating point powers.
export function pose(t,from,to){const u=smooth(Math.max(0,Math.min(1,t)));const scale=Math.exp(Math.log(from.scale)+(Math.log(to.scale)-Math.log(from.scale))*u);const feet=mix(from.feet,to.feet,u);const eyeOffset=mix(from.eyeOffset,to.eyeOffset,u);const targetOffset=mix(from.targetOffset,to.targetOffset,u);return {feet,scale,camera:feet.map((v,i)=>v+scale*eyeOffset[i]),target:feet.map((v,i)=>v+scale*targetOffset[i])};}
export function canonical(frame,eyeOffset=[5,5,9],targetOffset=[0,.8,0]){return {feet:frame.offset,scale:frame.scale,eyeOffset,targetOffset};}
export function largerFrame(id){const p=parentOf(id),e=edgeSpec(p.slot);return {id:p.id,scale:1/e.scale,offset:e.position.map(v=>-v/e.scale),color:levelColor(parse(p.id).level),depth:-1};}
