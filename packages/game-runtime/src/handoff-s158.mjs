// Pure coordinate/steering math. All coordinates are local to the active parent.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function steer(j,pose,dt,input={}){
 const x=Number(input.x)||0,z=Number(input.z)||0,n=Math.max(1,Math.hypot(x,z));
 const a=j.steer??=[0,0], old=[...a], ratio=j.ratio??.1,speed=(ratio===10?.6:3.2)*ratio; // parent units/s = 3.2 child units/s
 a[0]=clamp(a[0]+x/n*speed*dt,-(ratio===10?.6:2.8)*ratio,(ratio===10?.6:2.8)*ratio);a[1]=clamp(a[1]+z/n*speed*dt,-(ratio===10?.6:2.3)*ratio,(ratio===10?.6:2.3)*ratio);
 // Smoothly introduce control after the apex; never steer outside the miniature floor.
 const q=pose.q,w=q*q*(3-2*q),prev=j.steerApplied??=[0,0], applied=a.map(v=>v*w);
 pose.position[0]+=applied[0];pose.position[2]+=applied[1];pose.feet[0]+=applied[0];pose.feet[2]+=applied[1];
 pose.velocity[0]+=(applied[0]-prev[0])/dt;pose.velocity[2]+=(applied[1]-prev[1])/dt;
 j.steerApplied=applied;j.steerVelocity=a.map((v,i)=>(v-old[i])/dt);return pose;
}
export function transferPose(j,destination){
 if(!destination?.every?.(Number.isFinite)||destination.length!==3||!Number.isFinite(j.pivotHeight)||!Array.isArray(j.target)||j.target.length!==3)throw Error('Referencial inválido');
 const offset=j.steerApplied??[0,0],v=j.steerVelocity??[0,0];
 const ratio=j.ratio??.1, d=j.destinationOffset??[0,0,0];
 return {position:[destination[0]+d[0]+offset[0]/ratio,destination[1]+d[1]+j.pivotHeight,destination[2]+d[2]+offset[1]/ratio],velocity:[v[0]/ratio,0,v[1]/ratio]};
}
export function finishTransfer(j,physics,setCamera){
 if(j.phase!=='pronto'||!j.transfer158)return false;
 const pose=transferPose(j,j.transfer158);j.visual.setScale(1);setCamera(j.camera);
 if(j.rebase160)j.rebase160();
 physics.position=pose.position;physics.velocity=pose.velocity;physics.grounded=true;
 j.scale=1;j.phase='transferido';j.elapsed=0;return true;
}
