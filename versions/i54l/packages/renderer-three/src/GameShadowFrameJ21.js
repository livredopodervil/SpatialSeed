// Gamebras: geometric fit of one directional shadow map, in current render coordinates.
// No physics, world-scale conversion, new lights, or per-frame scene traversal.
export function gameShadowFrame({center,up,eye,scale=1,mapSize=1024}) {
 const valid=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
 if(![center,up,eye].every(valid)||!Number.isFinite(scale)||scale<=0||!Number.isFinite(mapSize)||mapSize<1)return null;
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), norm=a=>{const n=Math.hypot(...a);return n>0?a.map(x=>x/n):null;};
 const u=norm(up);if(!u)return null;
 const ref=Math.abs(u[0])<.9?[1,0,0]:[0,0,1];
 const side=norm(ref.map((v,i)=>v-dot(ref,u)*u[i]));
 const direction=norm(u.map((v,i)=>v+.40*side[i]));
 const distance=Math.hypot(...eye.map((x,i)=>x-center[i]));
 // Cover the local camera neighborhood; map resolution follows the body's scale.
 const extent=Math.max(6*scale,1.6*distance);
 const height=2.5*extent;
 const position=center.map((x,i)=>x+direction[i]*height);
 if(![extent,height,...position].every(Number.isFinite))return null;
 return {target:[...center],position,up:u,extent,near:.05*extent,far:5*extent,texel:2*extent/mapSize};
}
