// Pose-local collision proxies. Clip triangles to grid cells, merge adjacent occupied cells.
export const movableFurnitureJ32=id=>['demo-chair-a','demo-chair-b','demo-chair-c','demo-bench','demo-desk-a','demo-table','demo-coffee','demo-sofa'].includes(id);
function clip(poly,axis,cut,sign){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=sign*(a[axis]-cut),db=sign*(b[axis]-cut);if(da>=-1e-10)out.push(a);if((da<0)!==(db<0)){const t=da/(da-db);out.push(a.map((v,j)=>v+(b[j]-v)*t));}}return out;}
export function compoundBoxesJ32(triangles,grid=[5,8,5]){
 if(!triangles.length||triangles.length%9||!triangles.every(Number.isFinite))return [];
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<triangles.length;i++){const j=i%3;min[j]=Math.min(min[j],triangles[i]);max[j]=Math.max(max[j],triangles[i]);}
 const span=max.map((v,i)=>Math.max(1e-6,v-min[i])),step=span.map((v,i)=>v/grid[i]),index=(x,y,z)=>(y*grid[2]+z)*grid[0]+x, cells=new Map();
 const cell=(p,i)=>Math.max(0,Math.min(grid[i]-1,Math.floor((p-min[i])/step[i])));
 for(let i=0;i<triangles.length;i+=9){const poly=[triangles.slice(i,i+3),triangles.slice(i+3,i+6),triangles.slice(i+6,i+9)];const lo=min.map((_,j)=>cell(Math.min(...poly.map(p=>p[j])),j)),hi=min.map((_,j)=>cell(Math.max(...poly.map(p=>p[j])),j));for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)for(let x=lo[0];x<=hi[0];x++){const a=[x,y,z];let p=poly;for(let j=0;j<3&&p.length;j++){p=clip(p,j,min[j]+a[j]*step[j],1);if(p.length)p=clip(p,j,min[j]+(a[j]+1)*step[j],-1);}if(!p.length)continue;const k=index(x,y,z),b=cells.get(k)??{min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};for(const v of p)for(let j=0;j<3;j++){b.min[j]=Math.min(b.min[j],v[j]);b.max[j]=Math.max(b.max[j],v[j]);}cells.set(k,b);}}
 // Fill only enclosed voxels (outside flood-fill). Preserve open gaps under furniture.
 const outside=new Set(),queue=[];const push=(x,y,z)=>{if(x<0||y<0||z<0||x>=grid[0]||y>=grid[1]||z>=grid[2])return;const k=index(x,y,z);if(cells.has(k)||outside.has(k))return;outside.add(k);queue.push([x,y,z]);};for(let y=0;y<grid[1];y++)for(let z=0;z<grid[2];z++)for(let x=0;x<grid[0];x++)if(!x||!y||!z||x===grid[0]-1||y===grid[1]-1||z===grid[2]-1)push(x,y,z);for(let i=0;i<queue.length;i++){const p=queue[i];for(let j=0;j<3;j++)for(const d of [-1,1]){const q=[...p];q[j]+=d;push(...q);}}
 for(let y=0;y<grid[1];y++)for(let z=0;z<grid[2];z++)for(let x=0;x<grid[0];x++){const k=index(x,y,z);if(!cells.has(k)&&!outside.has(k)){const a=[x,y,z];cells.set(k,{min:a.map((v,j)=>min[j]+v*step[j]),max:a.map((v,j)=>min[j]+(v+1)*step[j])});}}
 // Merge only boxes whose union is itself rectangular. Occupied neighboring
 // cells alone do not guarantee this: seat and back can have different heights.
 const boxes=[...cells.values()];const eps=1e-9*Math.max(...span,1);let changed=true;
 while(changed){changed=false;for(let axis=0;axis<3;axis++){
   const rest=[0,1,2].filter(j=>j!==axis);
   for(let i=0;i<boxes.length;i++)for(let k=i+1;k<boxes.length;){const a=boxes[i],b=boxes[k];
     if(rest.every(j=>Math.abs(a.min[j]-b.min[j])<=eps&&Math.abs(a.max[j]-b.max[j])<=eps)&&a.max[axis]+eps>=b.min[axis]&&b.max[axis]+eps>=a.min[axis]){
       a.min[axis]=Math.min(a.min[axis],b.min[axis]);a.max[axis]=Math.max(a.max[axis],b.max[axis]);boxes.splice(k,1);changed=true;
     }else k++;
   }
 }}
 for(const b of boxes)for(let j=0;j<3;j++)if(b.max[j]-b.min[j]<1e-5){const mid=(b.max[j]+b.min[j])/2;b.min[j]=mid-5e-6;b.max[j]=mid+5e-6;}
 return boxes;
}
