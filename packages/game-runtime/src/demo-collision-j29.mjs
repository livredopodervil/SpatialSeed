// Pose-driven solids, independent of the visual renderer. Overlapping spheres
// approximate each skeletal segment; IDs are stable for a fixed skeleton.
const vec = v => Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
export function poseSolidsJ29(owner,parts){
 const out=[];
 for(const [i,p] of (parts??[]).entries()){
  if(!vec(p.a)||!vec(p.b)||!Number.isFinite(p.radius)||p.radius<=0)continue;
  const r=p.radius,dist=Math.hypot(...p.a.map((v,j)=>p.b[j]-v));
  const count=Math.min(16,Math.max(1,Math.ceil(dist/r)));
  for(let j=0;j<=count;j++){
   if(!dist&&j)break;
   const center=p.a.map((v,k)=>v+(p.b[k]-v)*j/count);
   out.push({id:`${owner}|pose-j29|${i}|${j}`,ownerId:owner,broadBounds:{min:center.map(v=>v-r),max:center.map(v=>v+r)},collider:{type:'sphere',center,radius:r}});
  }
 }
 return out;
}
export function playerSolidsJ29(body){
 const r=Math.min(...body.halfExtents),h=Math.max(0,body.halfExtents[1]-r),axis=body.axes[1],c=body.center;
 return poseSolidsJ29('demo-player-j29',[{a:c.map((v,i)=>v-axis[i]*h),b:c.map((v,i)=>v+axis[i]*h),radius:r}]);
}
