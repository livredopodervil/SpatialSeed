import {Vector3,Quaternion} from 'three';
import {bonesOf} from './CharacterRig.js';
const pos=o=>o.getWorldPosition(new Vector3());
function orient(b,current,wanted){
 const p=b.parent.getWorldQuaternion(new Quaternion()),q=b.getWorldQuaternion(new Quaternion());
 if(current.lengthSq()<1e-12||wanted.lengthSq()<1e-12)return;
 const delta=new Quaternion().setFromUnitVectors(current.normalize(),wanted.normalize());
 b.quaternion.copy(p.invert().multiply(delta.multiply(q))).normalize();b.updateWorldMatrix(false,true);
}
export function makeCrouchJ22(root){
 const map=bonesOf(root),keys=['pelvis','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r'];
 if(keys.some(k=>!map.get(k)?.length))throw Error('Rig sem articulações de agachamento');
 const rigs=[];for(const pelvis of map.get('pelvis')){
  const byName=new Map();pelvis.traverse(o=>{if(o.isBone&&!byName.has(o.name))byName.set(o.name,o);});
  if(keys.slice(1).some(k=>!byName.has(k)))continue;
  rigs.push({pelvis,legs:['l','r'].map(s=>({thigh:byName.get('thigh_'+s),calf:byName.get('calf_'+s),foot:byName.get('foot_'+s)}))});
 }if(!rigs.length)throw Error('Hierarquia das pernas incompatível');return {root,rigs,saved:new Map()};
}
export function restoreCrouchJ22(c){if(!c)return;for(const [o,s] of c.saved){o.position.copy(s.p);o.quaternion.copy(s.q);}c.saved.clear();c.root.updateWorldMatrix(true,true);}
export function applyCrouchJ22(c){
 if(!c)return;const {root,rigs,saved}=c;root.updateWorldMatrix(true,true);
 const up=new Vector3(0,1,0); // Demo is non-regional and has ordinary vertical gravity.
 for(const rig of rigs){
  const {pelvis,legs}=rig;const remember=o=>saved.set(o,{p:o.position.clone(),q:o.quaternion.clone()});remember(pelvis);
  const samples=legs.map(({thigh,calf,foot})=>{[thigh,calf,foot].forEach(remember);return {thigh,calf,foot,h:pos(thigh),k:pos(calf),f:pos(foot),fq:foot.getWorldQuaternion(new Quaternion())};});
  const length=Math.min(...samples.map(l=>l.h.distanceTo(l.k)+l.k.distanceTo(l.f)));
  if(!(length>1e-6))continue;
  const world=pos(pelvis).addScaledVector(up,-.34*length);pelvis.position.copy(pelvis.parent.worldToLocal(world));pelvis.updateWorldMatrix(false,true);
  for(const l of samples){const h=pos(l.thigh),k=pos(l.calf),f=pos(l.foot),a=h.distanceTo(k),b=k.distanceTo(f),dir=l.f.clone().sub(h);if(a<1e-7||b<1e-7||dir.length()<1e-7)continue;
   const dist=Math.max(Math.abs(a-b)+1e-7,Math.min(a+b-1e-7,dir.length()));dir.normalize();const along=(a*a-b*b+dist*dist)/(2*dist),side=Math.sqrt(Math.max(0,a*a-along*along));
   let bend=l.k.clone().sub(l.h);bend.addScaledVector(dir,-bend.dot(dir));
   if(bend.lengthSq()<1e-10){bend=new Vector3(0,0,1).applyQuaternion(root.getWorldQuaternion(new Quaternion()));bend.addScaledVector(dir,-bend.dot(dir));}
   if(bend.lengthSq()<1e-10)continue;bend.normalize();const knee=h.clone().addScaledVector(dir,along).addScaledVector(bend,side);
   orient(l.thigh,k.clone().sub(h),knee.clone().sub(h));const nk=pos(l.calf),nf=pos(l.foot);orient(l.calf,nf.sub(nk),l.f.clone().sub(nk));l.foot.quaternion.copy(l.foot.parent.getWorldQuaternion(new Quaternion()).invert().multiply(l.fq));l.foot.updateWorldMatrix(false,true);
  }
 }
}

// Local stair contact correction, presentation only. The physical capsule is unchanged.
// Restore the authored clip pose before the next mixer evaluation.
export function applyStairFeetJ26(c,{baseY,scale,probe}){
 if(!c||!Number.isFinite(baseY)||!(scale>0)||typeof probe!=="function")return 0;
 const {root,rigs,saved}=c;root.updateWorldMatrix(true,true);let applied=0;
 for(const {legs} of rigs)for(const {thigh,calf,foot} of legs){
  const h=pos(thigh),k=pos(calf),f=pos(foot),a=h.distanceTo(k),b=k.distanceTo(f),length=a+b;
  if(!(a>1e-7*scale&&b>1e-7*scale))continue;
  // Do not pin a swinging foot. Preserve its animated lift and only correct near-contact poses.
  const lift=(f.y-baseY)/length,weight=1-Math.max(0,Math.min(1,(lift-.18)/.22));
  if(weight<=0)continue;
  const ground=probe(f.x,f.z);if(!Number.isFinite(ground))continue;
  const dy=Math.max(-.38*length,Math.min(.38*length,(ground-baseY)*weight));
  if(Math.abs(dy)<.008*scale)continue;
  const target=f.clone();target.y+=dy;
  const dir=target.clone().sub(h);if(dir.length()<1e-7*scale)continue;
  const eps=Math.max(1e-9,1e-6*length),dist=Math.max(Math.abs(a-b)+eps,Math.min(length-eps,dir.length()));dir.normalize();
  let bend=k.clone().sub(h);bend.addScaledVector(dir,-bend.dot(dir));
  if(bend.lengthSq()<eps*eps){bend=new Vector3(0,0,1).applyQuaternion(root.getWorldQuaternion(new Quaternion()));bend.addScaledVector(dir,-bend.dot(dir));}
  if(bend.lengthSq()<eps*eps)continue;
  bend.normalize();const along=(a*a-b*b+dist*dist)/(2*dist),side=Math.sqrt(Math.max(0,a*a-along*along)),knee=h.clone().addScaledVector(dir,along).addScaledVector(bend,side),reachable=h.clone().addScaledVector(dir,dist);
  for(const o of [thigh,calf,foot])saved.set(o,{p:o.position.clone(),q:o.quaternion.clone()});
  const fq=foot.getWorldQuaternion(new Quaternion());orient(thigh,k.clone().sub(h),knee.clone().sub(h));
  const nk=pos(calf),nf=pos(foot);orient(calf,nf.sub(nk),reachable.sub(nk));
  foot.quaternion.copy(foot.parent.getWorldQuaternion(new Quaternion()).invert().multiply(fq));foot.updateWorldMatrix(false,true);applied++;
 }
 return applied;
}
