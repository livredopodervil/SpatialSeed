export const CROUCH_RATIO=.76;
export function postureJ22(p,ratio){const h=p.halfExtents[1];return {...p,halfExtents:p.halfExtents.map((v,i)=>i===1?v*ratio:v),centerOffset:p.centerOffset.map((v,i)=>i===1?v+h*(ratio-1):v)};}
export function seatPoseJ22(p,a,bounds){
 const s=postureJ22(p,.70),b=bounds(s),center=b.min.map((v,i)=>(v+b.max[i])/2);
 const floor=a.position[1]-a.size[1]/2;
 const turn=a.yawOffset??0,yaw=(a.front===1?-Math.PI/2:Math.PI/2)+turn;
 s.yaw=yaw;s.facingYaw=yaw;
 // Sit clip uses a lowered pelvis; floor stays at the feet. Approximate seat anchor, visually calibratable later.
 const offset=a.front*a.size[2]*.12,z=a.position[2]+Math.cos(turn)*offset;
 const at=[a.position[0]+Math.sin(turn)*offset,floor+(b.max[1]-b.min[1])/2+.001+Math.max(0,a.seatHeight-.45),z];
 const rotated=bounds(s),c=rotated.min.map((v,i)=>(v+rotated.max[i])/2);
 s.position=s.position.map((v,i)=>v+at[i]-c[i]);s.velocity=[0,0,0];s.contacts=[];s.grounded=true;s.supportColliderId=a.id;s.animationState='idle';return s;
}
