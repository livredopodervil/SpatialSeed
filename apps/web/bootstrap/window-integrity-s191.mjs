// Spatial residency is a separate concern from the active view. Never evict
// a physically relevant room merely to center a fixed-size rendering window.
import {ancestorColliders} from '../../../packages/spatial-frames/src/scale-support-s161.mjs?v=172';
const roomOf=id=>/^scale161\|(ms:[^|]+)\|/.exec(String(id??''))?.[1]??null;
const cloneWindow=w=>Object.assign(Object.create(Object.getPrototypeOf(w)),w);
export function collisionRoomIds191(w){return new Set(w.records.slice(0,w.index+2).map(r=>r.id));}
export function requiredRooms191(w,parts,p){
 const required=new Set(),b=p?.body?.bounds;
 const support=roomOf(p?.supportColliderId);if(support)required.add(support);
 if(!b?.min?.every(Number.isFinite)||!b?.max?.every(Number.isFinite))return required;
 // Closest procedural floor under any portion of the body footprint.
 // A future swept volume must use the full trajectory, not only this sample.
 let closest=null;
 for(const c of ancestorColliders(w,parts,{includeActive:true,includeChild:true})){
  if(!String(c.id).endsWith('|floor'))continue;
  const {min,max}=c.broadBounds,foot=b.min[1];
  if(max[1]>foot+Math.max(.005,.02*(b.max[1]-foot)))continue;
  if([0,2].some(i=>max[i]<=b.min[i]||min[i]>=b.max[i]))continue;
  if(!closest||max[1]>closest.broadBounds.max[1])closest=c;
 }
 if(closest)required.add(roomOf(closest.id));return required;
}
export function previewWindow191(w,target,required=new Set()){
 const next=cloneWindow(w);if(target!==null)next.activate(target);
 const keeps=x=>[...required].every(id=>collisionRoomIds191(x).has(id));
 if(!keeps(next))throw Error('Transferência protegida: colisor de apoio ou queda ficaria fora da janela.');
 let deferred=false;
 if(next.needsRefill()){
  const centered=cloneWindow(next);centered.refill();
  if(keeps(centered))return {next:centered,deferred};
  deferred=true;
 }
 return {next,deferred};
}
export function windowSnapshot191(w){return {active:w.active,anchor:w.anchor,records:w.records,refills:w.refills,transfers:w.transfers};}
export function installWindow191(w,next){Object.assign(w,windowSnapshot191(next));}
