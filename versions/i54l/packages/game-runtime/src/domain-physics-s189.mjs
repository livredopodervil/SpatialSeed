// Regional adapter: use the actual CharacterPhysics kernel in a gravity-aligned,
// body-normalized coordinate frame. No renderer writes, no duplicate avatar.
import {stepCharacterPhysics,normalizeCharacterGameConfig} from './CharacterPhysics.js?build=20260818-0054my';
import {characterBodyWorldObb} from './CharacterBodyFrame.js?build=20260818-0054my';
import {normalizeCollisionWorld,queryCharacterBodyOverlaps} from './CollisionWorld.js?build=20260818-0054my';
import {scaleSample175} from './scale-curve-s175.mjs?gb180r2=1';
const axes=[[[1,0,0],[0,1,0]],[[0,1,0],[-1,0,0]],[[-1,0,0],[0,-1,0]],[[0,-1,0],[1,0,0]]];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mul=(a,s)=>a.map(v=>v*s),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
const overlap=(a,b)=>a.min.every((v,i)=>v<=b.max[i]&&a.max[i]>=b.min[i]);
const box=(id,p,h)=>({id,ownerId:id,broadBounds:{min:sub(p,h),max:add(p,h)}});
const cache=new WeakMap();
export function frame189(index,unit,origin=[0,0,0]){
 if(!Number.isInteger(index)||index<0||index>3||!(unit>0)||!Number.isFinite(unit))throw Error('Referencial físico regional inválido');
 const [right,up]=axes[index];
 const vector=v=>[dot(v,right)/unit,dot(v,up)/unit,v[2]/unit];
 const inverseVector=v=>mul(add(add(mul(right,v[0]),mul(up,v[1])),[0,0,v[2]]),unit);
 const point=v=>vector(sub(v,origin));
 const inversePoint=v=>add(origin,inverseVector(v));
 const bounds=b=>{const a=point(b.min),z=point(b.max);return {min:a.map((v,i)=>Math.min(v,z[i])),max:a.map((v,i)=>Math.max(v,z[i]))};};
 const matrix=m=>[...vector(Array.from(m).slice(0,3)),0,...vector(Array.from(m).slice(4,7)),0,...vector(Array.from(m).slice(8,11)),0,...point(Array.from(m).slice(12,15)),1];
 return {vector,inverseVector,point,inversePoint,bounds,matrix};
}
export function collider189(c,f){
 const broadBounds=f.bounds(c.broadBounds),base={id:c.id,ownerId:c.ownerId,broadBounds},g=c.collider;
 if(!g)return base;
 switch(g.type){
 case 'local-box': return {...base,collider:{type:g.type,localBounds:g.localBounds,worldMatrix:f.matrix(g.worldMatrix)}};
 case 'sphere': return {...base,collider:{type:g.type,center:f.point(g.center),radius:Math.hypot(...f.vector([g.radius,0,0]))}};
 case 'triangle-mesh': return {...base,collider:{type:g.type,parts:g.parts.map(p=>({triangles:p.triangles,worldMatrix:f.matrix(p.matrix??p.worldMatrix),broadBounds:f.bounds(p.broadBounds)}))}};
 default: throw Error('Colisor regional não suportado: '+g.type);
 }
}
export function walls189(domain,open){
 const [x,y]=domain.bounds,t=.045,z=3,pre='domain189|'+domain.id+'|';
 const a=[box(pre+'bottom',[0,-y,0],[x,t,z]),box(pre+'top',[0,y,0],[x,t,z]),box(pre+'left',[-x,0,0],[t,y,z]),box(pre+'right',[x,0,0],[t,y,z]),box(pre+'back',[0,0,-z],[x,y,t])];
 // The provisional same-size exit guard is an actual boundary in this domain.
 if(!open)a.push(box(pre+'exit-guard',[0,0,z],[x,y,t]));return a;
}
function regionWorld(c,colliders,domain,factor){
 const pose=c.pose(),a=c.readAnchor(),f=c.readRoom().r.world.frame(domain.id),origin=add(a.p,mul([...f.p,0],a.s)),unit=pose.roomScale*factor;
 const open=!!c.openFront185;
 const local=frame189(domain.index,factor),global=frame189(domain.index,unit,origin);
 const key=[domain.id,domain.index,...domain.bounds,factor,pose.roomScale,...origin,open].join('|');
 let hit=cache.get(c);if(hit?.source===colliders&&hit.key===key)return {world:hit.world,local};
 const [x,y]=domain.bounds,room={min:add(origin,mul([-x-1,-y-1,-4],pose.roomScale)),max:add(origin,mul([x+1,y+1,4],pose.roomScale))};
 const own='domain184|'+domain.id+':wall:';
 const extra=colliders.filter(a=>!String(a.id).startsWith(own)&&overlap(a.broadBounds,room)).map(a=>collider189(a,global));
 const world=normalizeCollisionWorld([...walls189(domain,open).map(a=>collider189(a,local)),...extra]);
 cache.set(c,{source:colliders,key,world});return {world,local};
}
function config189(config,c,domain){
 // The avatar uses the same body-relative gameplay law as the exterior.
 // Regional gravity strength is a dimensionless multiplier of the reference 9.8.
 const n=2/c.height,ratio=domain.gravity/9.8,gravity=Math.max(1e-12,config.gravity*n*ratio);
 return normalizeCharacterGameConfig({...config,gravity,walkSpeed:config.walkSpeed*n,groundAcceleration:config.groundAcceleration*n,airAcceleration:config.airAcceleration*n,groundFriction:config.groundFriction*n,jumpSpeed:config.jumpSpeed*n*(ratio>0?Math.sqrt(ratio):1),collisionSkin:config.collisionSkin*n,groundProbe:config.groundProbe*n,stepHeight:config.stepHeight*n,groundSnapDistance:config.groundSnapDistance*n,respawnBelow:-1e15});
}
function state189(c,domain,local){
 let s=c.nativeState189;
 if(!s||s.domain!==domain.id||s.index!==domain.index){s={domain:domain.id,index:domain.index,baseYaw:c.nativeBody189?.baseYaw??0,yaw:c.yaw,facingYaw:c.yaw,contacts:[],supportColliderId:null,coyoteRemaining:0,distanceTravelled:0,respawns:0,grounded:false};c.nativeState189=s;}
 Object.assign(s,{position:local.point(c.position),velocity:local.vector(c.velocity),centerOffset:[0,0,0],halfExtents:[...(c.nativeBody189?.halfExtents??c.base)],grounded:c.grounded,spawnPosition:local.point(c.position)});return s;
}
export function stepDomain189(c,colliders,config,dt,input,jump){
 const {domain}=c.readRoom();const time=dt*domain.rate;if(!(time>0))return c.pose();
 c.contact186=null;
 // Scale the physical body and its support offset before using the same solver.
 if(c.resizing){const r=c.resizing,old=c.factor,oldPos=[...c.position];r.elapsed+=time;const sample=scaleSample175(r.ratio,r.elapsed,r.duration);c.factor=r.from*sample.scale;
  if(c.grounded)c.position=add(c.position,mul(axes[domain.index][1],c.factor-old));
  if(sample.done)c.resizing=null;
  if(c.factor>old){const {world,local}=regionWorld(c,colliders,domain,c.factor);const probe={position:local.point(c.position),centerOffset:[0,0,0],halfExtents:c.nativeBody189?.halfExtents??c.base,yaw:c.yaw};
   if(queryCharacterBodyOverlaps(characterBodyWorldObb(probe),world,0).length){c.factor=old;c.position=oldPos;c.resizing=null;c.contact186='Crescimento obstruído pelo colisor nativo';}}
 }
 const {world,local}=regionWorld(c,colliders,domain,c.factor),s=state189(c,domain,local),cfg=config189(config,c,domain);
 const steps=Math.max(1,Math.ceil(time/.025)),delta=time/steps;
 for(let i=0;i<steps;i++)stepCharacterPhysics(s,{worldX:input.worldX,worldZ:input.worldZ,sprint:input.sprint,jump:!!jump&&i===0},world,cfg,delta);
 c.position=local.inversePoint(s.position);c.velocity=local.inverseVector(s.velocity);c.grounded=s.grounded;c.yaw=s.yaw;
 if(!c.contact186&&s.contacts.length)c.contact186=s.contacts.map(x=>x.kind+': '+x.colliderId).join('; ');
 return c.pose();
}
