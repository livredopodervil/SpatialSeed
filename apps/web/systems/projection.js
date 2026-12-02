// Generic orthogonal projection of a bounded state history. No simulation rules.
export function projectionFields(history) {
  const counts=new Map();
  for(const ref of Object.keys(history.at(-1)?.fields??{})){
    const i=ref.indexOf('.'); if(i<1)continue;
    const id=ref.slice(0,i),field=ref.slice(i+1);
    if(!counts.has(id))counts.set(id,new Set());counts.get(id).add(field);
  }
  return [...new Set([...counts.values()].filter(s=>s.size>=2).flatMap(s=>[...s]))].sort();
}
export function projectHistory(history,xField,yField,{extent=0,tail=300}={}) {
  if(!xField||!yField||xField===yField)return null;
  const newest=history.at(-1)?.fields??{};
  const ids=Object.keys(newest).filter(ref=>ref.slice(ref.indexOf('.')+1)===xField && ref.includes('.')).map(ref=>ref.slice(0,ref.indexOf('.'))).filter(id=>Number.isFinite(newest[`${id}.${xField}`])&&Number.isFinite(newest[`${id}.${yField}`]));
  const paths=new Map(ids.slice(0,32).map(id=>[id,[]]));
  const samples=history.slice(-Math.max(1,Math.min(300,tail)));
  for(const [id,points] of paths){
    for(const sample of samples){const x=sample.fields[`${id}.${xField}`],y=sample.fields[`${id}.${yField}`];if(!Number.isFinite(x)||!Number.isFinite(y))continue;const last=points.at(-1);if(!last||last.x!==x||last.y!==y)points.push({x,y});}
  }
  if(!paths.size)return null;
  let loX=Infinity,hiX=-Infinity,loY=Infinity,hiY=-Infinity;
  for(const points of paths.values())for(const p of points){loX=Math.min(loX,p.x);hiX=Math.max(hiX,p.x);loY=Math.min(loY,p.y);hiY=Math.max(hiY,p.y);}
  const cx=extent>0?0:loX/2+hiX/2,cy=extent>0?0:loY/2+hiY/2;
  const r=extent>0?extent:Math.max((hiX-loX)/2,(hiY-loY)/2,1e-9)*1.1;
  if(![cx,cy,r].every(Number.isFinite)||r<=0)return null;
  return {cx,cy,r,eligible:ids.length,paths:[...paths].map(([id,points])=>({id,points}))};
}
