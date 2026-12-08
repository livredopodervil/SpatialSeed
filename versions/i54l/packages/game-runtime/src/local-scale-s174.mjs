// Local change of size: a coordinate change, never a destination or a guided fall.
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
export function pointIn174(frame,point){if(!vec(frame?.offset)||!vec(point)||!Number.isFinite(frame?.scale)||frame.scale<=0)throw Error('Referencial inválido');return point.map((v,i)=>(v-frame.offset[i])/frame.scale);}
export function localPose174(frame,position,footY){if(!vec(position)||!Number.isFinite(footY))throw Error('Ponto de apoio inválido');const p=pointIn174(frame,[position[0],footY,position[2]]);p[1]+=position[1]-footY;return p;}
// Preserve the vertical projection of the original pivot and the height of its feet.
export function grownBody174(body,position,footY,ratio){if(!vec(body?.center)||!vec(body?.halfExtents)||!vec(position)||!Number.isFinite(footY)||!Number.isFinite(ratio)||ratio<=0)throw Error('Corpo inválido');const anchor=[position[0],footY,position[2]];return {shape:body.shape,center:body.center.map((v,i)=>anchor[i]+(v-anchor[i])*ratio),halfExtents:body.halfExtents.map(v=>v*ratio),axes:body.axes};}
export function launchSpeed174(gravity,headHeight,remainingRise){if(!Number.isFinite(gravity)||gravity===0||!Number.isFinite(headHeight)||headHeight<=0||!Number.isFinite(remainingRise))return null;return Math.sqrt(2*Math.abs(gravity)*Math.max(.01,headHeight-remainingRise));}
export function apex174(previous,physics){if(!vec(previous?.position)||!vec(previous?.velocity)||!vec(physics?.position)||!vec(physics?.velocity))throw Error('Ápice inválido');const k=Math.max(0,Math.min(1,previous.velocity[1]/(previous.velocity[1]-physics.velocity[1]||1)));return [physics.position[0],previous.position[1]+(physics.position[1]-previous.position[1])*k,physics.position[2]];}
export function stepLocal174(j,p,dt,gravity){if(!j||!['impulso','subida'].includes(j.phase))return null;j.elapsed+=dt;
 if(j.phase==='impulso'){
  if(!p.grounded&&p.velocity[1]>0){const v=launchSpeed174(gravity,j.height,p.position[1]-j.start[1]);if(v!==null)p.velocity[1]=v;j.phase='subida';j.elapsed=0;j.previous={position:[...p.position],velocity:[...p.velocity]};return null;}
  if(j.elapsed>1.2)throw Error('Impulso vertical não detectado');return null;
 }
 if(p.grounded)throw Error('Salto interrompido antes do ápice');
 if(p.velocity[1]>0){j.previous={position:[...p.position],velocity:[...p.velocity]};if(j.elapsed>8)throw Error('Ápice não detectado');return null;}
 return apex174(j.previous,p);
}
