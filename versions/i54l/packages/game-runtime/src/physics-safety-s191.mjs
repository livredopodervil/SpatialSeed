// Conservative operating envelope, in current simulation units (not an
// absolute scale/depth restriction). No silent clamp or automatic teleport.
export const LIMIT191=Object.freeze({position:1e6,velocity:1e4,noFloorSeconds:2});
const vec=(a,limit)=>Array.isArray(a)&&a.length===3&&a.every(v=>Number.isFinite(v)&&Math.abs(v)<=limit);
export function numericReason191(position,velocity){
 if(!vec(position,LIMIT191.position))return 'Posição fora do envelope numérico local';
 if(!vec(velocity,LIMIT191.velocity))return 'Velocidade fora do envelope numérico local';
 return null;
}
export function hasFloorCandidate191(bounds,colliders){
 if(!bounds?.min?.every(Number.isFinite)||!bounds?.max?.every(Number.isFinite))return false;
 return colliders.some(c=>{const b=c.broadBounds;return b?.max?.[1]<=bounds.min[1]+.02*Math.max(1,bounds.max[1]-bounds.min[1])&&[0,2].every(i=>b.max[i]>bounds.min[i]&&b.min[i]<bounds.max[i]);});
}
export function respawnLimit191(base,colliders){
 let low=base;for(const c of colliders)if(String(c.id).startsWith('scale161|')&&String(c.id).endsWith('|floor')){const y=c.broadBounds?.min?.[1];if(Number.isFinite(y))low=Math.min(low,y-10);}
 return Math.max(-LIMIT191.position,low);
}
export function checkFall191({previous,physics,bounds,colliders,elapsed,dt}){
 const reason=numericReason191(physics.position,physics.velocity);if(reason)return {reason,elapsed};
 if(physics.respawns!==previous.respawns)return {reason:'Queda ultrapassou o limite físico; respawn automático suspenso',elapsed};
 if(physics.grounded||physics.velocity[1]>=0)return {reason:null,elapsed:0};
 const t=elapsed+dt;
 if(t>=LIMIT191.noFloorSeconds&&!hasFloorCandidate191(bounds,colliders))return {reason:'Queda sem candidato a piso residente',elapsed:t};
 return {reason:null,elapsed:t};
}
export function copyPhysics191(p){return Object.fromEntries(Object.entries(p).map(([k,v])=>[k,Array.isArray(v)?[...v]:v]));}
