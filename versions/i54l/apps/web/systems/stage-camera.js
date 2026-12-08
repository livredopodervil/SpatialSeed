// Pure projection: offsets in the heading frame, translation mask in world axes.
// yaw is degrees about +Y (positive rotates +X toward -Z), same as binding.rotate.
export function readStageCamera(camera,position,origin,read){
  const anchor=position.map((v,i)=>camera.follow[i]?v:origin[i]);
  let yaw=0;
  if(camera.yawRef!==undefined){
    const value=read(camera.yawRef);
    if(typeof value!=='number'||!Number.isFinite(value)||Math.abs(value)>10000)throw Error('Yaw da câmera fora dos limites');
    yaw=((value%360)+360)%360;
  }
  const angle=yaw*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  const offset=v=>yaw===0?v:[c*v[0]+s*v[2],v[1],-s*v[0]+c*v[2]];
  const world=v=>offset(v).map((n,i)=>anchor[i]+n);
  return {eye:world(camera.eye),look:world(camera.look),fov:camera.fov};
}
export function sameStageCamera(a,b){
  return !!a&&a.fov===b.fov&&a.eye.every((v,i)=>v===b.eye[i])&&a.look.every((v,i)=>v===b.look[i]);
}
