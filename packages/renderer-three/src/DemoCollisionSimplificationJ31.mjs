// Gamebras Estação: collision-only, deterministic vertex clustering.
// Render geometry stays untouched; the last pass is deliberately a soft budget.
const cache=new WeakMap();
export function simplifyFurnitureTrianglesJ31(triangles){
 if(cache.has(triangles))return cache.get(triangles);
 const count=triangles.length/9;
 if(count<=128)return triangles;
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<triangles.length;i++){const a=i%3,v=triangles[i];lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v);}
 const span=hi.map((x,a)=>x-lo[a]),size=Math.max(...span);
 if(!Number.isFinite(size)||size<=0)return triangles;
 let best=triangles;
 // Keep extrema in their own bins. At least eight divisions on a thin axis
 // so that a planar seat is not collapsed into its opposite face.
 for(const division of [96,64,40,24]){
  const steps=span.map(s=>s>0?Math.min(size/division,s/8):1);
  const bins=new Map(),vertices=[],ids=[];
  for(let i=0;i<triangles.length;i+=3){
   const p=[triangles[i],triangles[i+1],triangles[i+2]];
   const key=p.map((v,a)=>span[a]===0?'flat':v===lo[a]?'min':v===hi[a]?'max':Math.floor((v-lo[a])/steps[a])).join('/');
   let b=bins.get(key);if(!b){b={id:vertices.length,sum:[0,0,0],n:0};bins.set(key,b);vertices.push(b);}
   for(let a=0;a<3;a++)b.sum[a]+=p[a];b.n++;ids.push(b.id);
  }
  const points=vertices.map(b=>b.sum.map(x=>x/b.n)),out=[],seen=new Set();
  for(let i=0;i<ids.length;i+=3){const a=ids[i],b=ids[i+1],c=ids[i+2];if(a===b||a===c||b===c)continue;
   const key=[a,b,c].sort((x,y)=>x-y).join('/');if(seen.has(key))continue;
   const p=points[a],q=points[b],r=points[c];const u=q.map((v,j)=>v-p[j]),v=r.map((x,j)=>x-p[j]);
   if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<=size*size*1e-14)continue;
   seen.add(key);out.push(...p,...q,...r);
  }
  // Never remove an entire part or accept a reduction that erases its extrema.
  if(!out.length||out.length>=best.length)continue;
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<out.length;i++){const a=i%3;low[a]=Math.min(low[a],out[i]);high[a]=Math.max(high[a],out[i]);}
  if(span.some((s,a)=>low[a]-lo[a]>Math.max(s/24,size*1e-8)||hi[a]-high[a]>Math.max(s/24,size*1e-8)))continue;
  best=out;if(best.length/9<=256)break;
 }
 // Spatially coherent blocks (CollisionWorld uses blocks of 32 consecutive
 // triangles). Sort only collision furniture; no ordering change elsewhere.
 const records=[];const src=best;
 for(let i=0;i<src.length;i+=9){const c=[0,1,2].map(a=>(src[i+a]+src[i+3+a]+src[i+6+a])/3);records.push({i,c});}
 const sorted=[];
 const split=rs=>{if(rs.length<=32){for(const r of rs)for(let j=0;j<9;j++)sorted.push(src[r.i+j]);return;}
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const r of rs)for(let a=0;a<3;a++){min[a]=Math.min(min[a],r.c[a]);max[a]=Math.max(max[a],r.c[a]);}
  const axis=[0,1,2].reduce((a,b)=>max[b]-min[b]>max[a]-min[a]?b:a,0);rs.sort((a,b)=>a.c[axis]-b.c[axis]||a.i-b.i);
  const mid=Math.max(32,Math.floor(rs.length/64)*32);split(rs.slice(0,mid));split(rs.slice(mid));};
 split(records);const result=Object.freeze(sorted);cache.set(triangles,result);return result;
}
