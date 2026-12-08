// Native +X forward body convention. Local physics axes: +Y up, XZ tangent.
export function movementBasis187(reference,yaw){
 return reference === "camera" ? {forward:[Math.sin(yaw),0,-Math.cos(yaw)],right:[Math.cos(yaw),0,Math.sin(yaw)]} : {forward:[1,0,0],right:[0,0,1]};
}
export function movement187(reference,yaw,input){
 const {forward,right}=movementBasis187(reference,yaw);
 return {worldX:forward[0]*input.forward+right[0]*input.strafe,worldZ:forward[2]*input.forward+right[2]*input.strafe};
}
export function rotateZ187(v,a){const c=Math.cos(a),s=Math.sin(a);return [c*v[0]-s*v[1],s*v[0]+c*v[1],v[2]];}
export function angleToward187(a,b,alpha){const delta=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+delta*alpha;}
export function yawInFrame187(eye,target,angle){const v=rotateZ187(target.map((x,i)=>x-eye[i]),-angle);return Math.hypot(v[0],v[2])>1e-9?Math.atan2(v[0],-v[2]):0;}
export function orbit187(center,yaw,pitch,distance,angle){const h=distance*Math.cos(pitch),off=rotateZ187([-Math.sin(yaw)*h,Math.sin(pitch)*distance,Math.cos(yaw)*h],angle);return {target:[...center],position:center.map((v,i)=>v+off[i])};}
export function follow187(previous,center,yaw,pitch,distance,angle,lag,dt){
 const alpha=1-Math.exp(-lag*Math.max(0,dt));
 const delta=Math.atan2(Math.sin(angle-previous.angle),Math.cos(angle-previous.angle));
 const turn=Math.min(Math.abs(delta)*alpha,Math.PI/2*Math.max(0,dt));
 const a=previous.angle+Math.sign(delta)*turn,want=orbit187(center,yaw,pitch,distance,a);
 const lerp=(v,w)=>v.map((x,i)=>x+(w[i]-x)*alpha);
 return {angle:a,target:lerp(previous.target,want.target),position:lerp(previous.position,want.position),up:rotateZ187([0,1,0],a)};
}

// J1.3c: follow the current body, not an absolute world-space lagged target.
// A collision callback returns the existing kernel's first segment hit.
export function followBodyJ13c(previous,center,yaw,pitch,distance,angle,lag,dt,{cast=null,padding=0}={}){
 const a=follow187(previous,center,yaw,pitch,distance,angle,lag,dt).angle;
 const up=rotateZ187([0,1,0],a);
 function candidate(heading){
  const want=orbit187(center,heading,pitch,distance,a).position;
  const delta=want.map((v,i)=>v-center[i]),length=Math.hypot(...delta);
  const hit=cast&&length>0?cast(center,want):null;
  const safe=hit?Math.max(0,Math.min(length,hit.distance-padding)):length;
  const eye=length>0?center.map((v,i)=>v+delta[i]*safe/length):[...center];
  return {position:eye,target:[...center],angle:a,up,requestedDistance:length,resolvedDistance:safe,colliderId:hit?.colliderId??null,heading};
 }
 let result=candidate(yaw);
 // If the target is nearly against a wall, try a usable alternate ray rather
 // than place the camera through it or publish a degenerate look-at.
 if(cast&&result.resolvedDistance<=Math.max(1e-9,distance*1e-5)){
  for(const h of [yaw+Math.PI/2,yaw-Math.PI/2,yaw+Math.PI]){const alt=candidate(h);if(alt.resolvedDistance>result.resolvedDistance)result=alt;}
 }
 return {...result,blocked:result.resolvedDistance<=Math.max(1e-9,distance*1e-5)};
}
