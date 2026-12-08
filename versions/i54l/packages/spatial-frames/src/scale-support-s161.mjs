// Physics geometry for resident ancestors, in the unchanged character frame.
// No renderer/sandbox allocation, and no global absolute coordinates.
export const PREFIX161='scale161|';
// The natural-exit window renders ONE branch, not all ten siblings.
// Parent interior half-width = 5.8; child half-width = .6.
// Keep .2 units of parent-space clearance to its inner wall.
// Preserve original interior slots; only pull in the two extremes.
export function residentEdgeSpec(slot){
 if(!Number.isInteger(slot)||slot<0||slot>=10)throw Error('Subespaço inválido');
 const x=Math.max(-5,Math.min(5,-6+(slot+.5)*1.2));
 return {position:[x,.85,0],scale:.1};
}
export function ancestorColliders(window,parts,{includeChild=false,includeActive=false,includeDescendants=false}={}){
 const result=[];
 for(const r of window.records.filter((_,i)=>includeDescendants||i<window.index||(includeActive&&i===window.index)||(includeChild&&i===window.index+1))){
  const f=window.relative(r.id);
  for(const p of parts){
   const c=p.p.map((x,i)=>f.offset[i]+f.scale*x),h=p.size.map(x=>f.scale*x/2);
   const id=PREFIX161+r.id+'|'+p.name;
   result.push({id,ownerId:id,broadBounds:{min:c.map((x,i)=>x-h[i]),max:c.map((x,i)=>x+h[i])},collider:{type:'local-box',localBounds:{min:[-.5,-.5,-.5],max:[.5,.5,.5]},worldMatrix:[2*h[0],0,0,0,0,2*h[1],0,0,0,0,2*h[2],0,...c,1]}});
  }
 }
 return result;
}
export function floorSupport(window,physics){
 if(!physics?.grounded)return null;
 const b=physics.body?.bounds, foot=b?.min?.[1],p=physics.position;
 if(!Number.isFinite(foot)||!Array.isArray(p))return null;
 // Grounded is authoritative; never classify a falling character as landed.
 for(const r of window.records.slice(0,window.index+1).reverse()){
  const f=window.relative(r.id),x=(p[0]-f.offset[0])/f.scale,z=(p[2]-f.offset[2])/f.scale;
  if(Math.abs(foot-f.offset[1])<=.18&&Math.abs(x)<=6.1&&Math.abs(z)<=5.1)return {id:r.id,groundY:f.offset[1],relativeScale:f.scale};
 }
 return null;
}
export function safeGrowLocal(f,p,childX){
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
 const x=clamp((p[0]-f.offset[0])/f.scale,-4.5,4.5),z=clamp((p[2]-f.offset[2])/f.scale,-3.5,3.5);
 return [x,0,Math.abs(x-childX)<1.2&&Math.abs(z)<1.6?(z<0?-1.6:1.6):z];
}
