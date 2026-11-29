// Similarity transport of the actual camera rig, in local coordinates.
const vector = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const around = (p,from,to,r) => p.map((v,i)=>to[i]+(v-from[i])*r);
export function cameraPose162({eye,free,target,pivot,scale=1}) {
  if (![eye,free,target,pivot].every(vector)||!Number.isFinite(scale)||scale<=0) throw Error('Pose de câmera inválida');
  return {eye:[...eye],free:[...free],target:[...target],pivot:[...pivot],scale};
}
export const scaleAround162 = (point,pivot,scale) => around(point,pivot,pivot,scale);
export function rebaseCamera162(state,jump){
  const {target:source,ratio,destinationOffset:offset,transfer158:destination}=jump;
  if(![source,offset,destination].every(vector)||!Number.isFinite(ratio)||ratio<=0)throw Error('Referencial de câmera inválido');
  const dest=destination.map((v,i)=>v+offset[i]);
  const map=p=>around(p,source,dest,1/ratio);
  return {...cameraPose162({eye:map(state.eye),free:map(state.free),target:map(state.target),pivot:map(state.pivot),scale:state.scale/ratio}),pending:true,recovery:0};
}
// During flight, move the saved rig with the avatar, including its own scale.
// Smooth orbit/collision changes in the transported frame instead of mixing
// coordinates expressed in different units. The native yaw and pitch are inputs.
export function followCamera162(state,{pivot,scale,target,desired,alpha,resolve,dt,recover=false}){
  const a=Math.max(0,Math.min(1,alpha));
  const transport=p=>recover?p:around(p,state.pivot,pivot,scale/state.scale);
  let recovery=0,weight=a;
  if(recover){recovery=(state.recovery??0)+dt;const u=Math.min(1,recovery/.45);weight=a+(1-a)*u*u*(3-2*u);}
  const look=mix(transport(state.target),target,weight);
  const free=mix(transport(state.free),desired,a);
  const safe=resolve(look,free);
  const eye=mix(transport(state.eye),safe,weight);
  return {...cameraPose162({eye,free,target:look,pivot,scale}),recovery,finished:recover&&recovery>=.45};
}
export function scaledCameraConfig162(camera,s){
  return {...camera, ...Object.fromEntries(['distance','height','collisionProbeRadius','collisionMinimumDistance','collisionCharacterPadding','minimumBaseClearance'].filter(k=>Number.isFinite(camera[k])).map(k=>[k,camera[k]*s]))};
}
