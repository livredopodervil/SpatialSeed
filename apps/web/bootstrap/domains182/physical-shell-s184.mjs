// Single projection source for the exterior shell; no new document records.
import {project} from './domain-game-s182.mjs';
import {anchorFrame183} from './avatar-domain-s183.mjs';
export function exteriorShell184(r,matrix){
 const a=anchorFrame183(matrix);
 return project(r).filter(x=>/^root\/[AB]:wall:[0-4]$/.test(x.id)).map(x=>{
  if(Math.abs(x.angle)>1e-8)throw Error('Casco rotacionado ainda não suportado');
  const center=x.position.map((v,i)=>a.p[i]+v*a.s),half=x.scale.map(v=>v*a.s/2);
  return {id:'domain184|'+x.id,ownerId:'domain184|'+x.id,broadBounds:{min:center.map((v,i)=>v-half[i]),max:center.map((v,i)=>v+half[i])}};
 });
}
export function activateResident184(r){for(const d of r.world.domains.values())if(d.parent&&r.world.loaded.has(d.id))d.mode='active';}
export function entryDimensions184(avatar,velocity){const f=avatar.pose().roomScale;avatar.factor=avatar.height/(2*f);avatar.velocity=velocity.map(v=>v/f/avatar.readRoom().domain.rate);avatar.fit();return avatar.pose();}
