// Mission logic: all distances in the anchor/room frame, not camera pixels.
export const RETURN=[0,-1.44,2.55];
export const GOALS=Object.freeze([
 Object.freeze({id:'root/A',p:Object.freeze([0,-2.77,1.55]),size:.23,maxScale:.16}),
 Object.freeze({id:'root/B',p:Object.freeze([3.55,0,1.15]),size:.28,maxScale:Infinity})
]);
const overlap=(a,h,b,r)=>a.every((v,i)=>Math.abs(v-b[i])<=h[i]+r);
export function placement186(center,foot,scale,available){
 // Root pair occupies x ±5.045, y ±1.523, z ±1.523 anchor units.
 const xs=[0,-.75,.75,-1.5,1.5],zs=[-2.6,2.6,-1.8,1.8,-3.2,3.2];
 for(const z of zs)for(const x of xs){const p=[center[0]+x*scale,foot+1.4775*scale,center[2]+z*scale];
  const min=[p[0]-5.06*scale,foot+.012*scale,p[2]-1.53*scale],max=[p[0]+5.06*scale,p[1]+1.53*scale,p[2]+1.53*scale];
  const pad={min:[p[0]-.67*scale,foot+.012*scale,p[2]+(RETURN[2]-.67)*scale],max:[p[0]+.67*scale,foot+2.5*scale,p[2]+(RETURN[2]+.67)*scale]};
  if(available({min,max},foot,scale)&&available(pad,foot,scale))return p;
 }
 return null;
}
export class Mission186{
 constructor(){this.done=new Set();this.won=false;this.visited=new Set();this.minScale=1;this.last='Recupere os dois núcleos';}
 update({avatar,exterior,anchor,frame}){
  if(this.won)return;
  if(avatar){const p=avatar.pose();this.visited.add(p.domain);this.minScale=Math.min(this.minScale,p.scale);const g=GOALS.find(g=>g.id===p.domain);if(g&&!this.done.has(g.id)&&p.scale<=g.maxScale&&!p.resizing&&overlap(avatar.position,avatar.half(),g.p,g.size/2+.24)){this.done.add(g.id);this.last='Núcleo '+g.id.slice(-1)+' recuperado';}}
  else if(this.done.size===2&&exterior?.state==='running'&&exterior.body?.bounds&&anchor){const b=exterior.body.bounds,p=b.min.map((x,i)=>(x+b.max[i])/2),q=p.map((x,i)=>(x-anchor.p[i])/anchor.s);if(Math.hypot(q[0]-RETURN[0],q[2]-RETURN[2])<.8&&Math.abs((b.min[1]-anchor.p[1])/anchor.s-RETURN[1])<.65){this.won=true;this.last='Estação reativada';}}
 }
 status(){return {done:[...this.done],visited:[...this.visited],minScale:this.minScale,won:this.won,last:this.last};}
 records(r){const out=[];for(const g of GOALS){if(this.done.has(g.id))continue;const f=r.world.frame(g.id);out.push({id:'mission186:'+g.id,position:[f.p[0]+g.p[0]*f.s,f.p[1]+g.p[1]*f.s,g.p[2]*f.s],scale:[g.size*f.s,g.size*f.s,g.size*f.s],angle:0,color:g.id.endsWith('A')?'#ffdc38':'#61f8ec'});}
 // A reference ruler in A, stationary in the room, for comparison with avatar size.
 const f=r.world.frame('root/A');for(let i=0;i<9;i++)out.push({id:'ruler186:'+i,position:[f.p[0]-3.8*f.s,f.p[1]+(-2.7+i*.5)*f.s,1.8*f.s],scale:[.12*f.s,.11*f.s,.24*f.s],angle:0,color:i%2?'#ffffff':'#ffc342'});
 out.push({id:'mission186:return',position:RETURN,scale:[1.25,.045,1.25],angle:0,color:this.won?'#55ff88':'#ffb341'});return out;}
}
