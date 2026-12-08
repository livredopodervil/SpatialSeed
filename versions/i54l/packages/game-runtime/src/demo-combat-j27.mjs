export function nominalTargetJ27(scale,direction){
 if(!Number.isFinite(scale)||scale<=0||!['in','out'].includes(direction))throw Error('Escala inválida');
 const log=Math.log2(scale),nearest=Math.round(log),n=Math.abs(log-nearest)<1e-10?nearest:log;
 const level=Math.max(-10,Math.min(8,direction==='out'?Math.floor(n)+1:Math.ceil(n)-1));
 return {level,factor:2**level};
}
// Slab test of the swept hand centre against a body proxy expanded by fist radius.
export function sweptHandJ27(a,b,bounds,radius){
 if(!a||!b||![...a,...b,radius,...bounds.min,...bounds.max].every(Number.isFinite)||radius<0)return false;
 let lo=0,hi=1;
 for(let i=0;i<3;i++){const d=b[i]-a[i],min=bounds.min[i]-radius,max=bounds.max[i]+radius;
  if(Math.abs(d)<1e-12){if(a[i]<min||a[i]>max)return false;continue;}
  let t=(min-a[i])/d,u=(max-a[i])/d;if(t>u)[t,u]=[u,t];lo=Math.max(lo,t);hi=Math.min(hi,u);if(lo>hi)return false;}
 return true;
}

// Closest points of two finite segments; handles point capsules and zero-length sweeps.
export function sweptCapsuleJ27(a,b,c,d,radius){
 if(![a,b,c,d].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||!Number.isFinite(radius)||radius<0)return false;
 const sub=(x,y)=>x.map((v,i)=>v-y[i]),dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0),clamp=x=>Math.max(0,Math.min(1,x));
 const u=sub(b,a),v=sub(d,c),w=sub(a,c),uu=dot(u,u),vv=dot(v,v),uv=dot(u,v),uw=dot(u,w),vw=dot(v,w);let sc=0,tc=0;
 if(uu<=1e-24&&vv<=1e-24)return dot(w,w)<=radius*radius;
 if(uu<=1e-24)tc=clamp(vw/vv);
 else if(vv<=1e-24)sc=clamp(-uw/uu);
 else {const det=uu*vv-uv*uv;sc=det>1e-12*uu*vv?clamp((uv*vw-uw*vv)/det):0;tc=(uv*sc+vw)/vv;if(tc<0){tc=0;sc=clamp(-uw/uu);}else if(tc>1){tc=1;sc=clamp((uv-uw)/uu);}}
 const gap=w.map((x,i)=>x+sc*u[i]-tc*v[i]);return dot(gap,gap)<=radius*radius;
}
