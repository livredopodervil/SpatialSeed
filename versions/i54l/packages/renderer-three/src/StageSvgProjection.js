const LIMIT=6000,WIDTH=640,HEIGHT=400;
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const n=Math.hypot(...a);return n>1e-9?a.map(x=>x/n):[0,0,1];};
const fmt=x=>Number(x.toFixed(2));
const esc=x=>String(x).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[s]));
const hex=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x)?x:'#7896a6';
function shade(c,k){return '#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');}
function transform(m,x,y,z){return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];}
/** Read-only painter projection. Actual geometry buffers and projected world matrices
 * are borrowed synchronously from the native renderer; nothing is retained. */
export function renderStageSvg({meshes=[],tracks=[],meters=[],camera=null,omitted=0,title='SpatialSeed'}={}){
  const front=unit(camera?sub(camera.eye,camera.look):[9,10,13]),right=unit(cross([0,1,0],front)),up=unit(cross(front,right));
  const projection=p=>[dot(p,right),-dot(p,up),dot(p,front)];
  const light=unit([.35,.8,.65]);
  let triangles=0;const faces=[],paths=[];let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  const include=p=>{minX=Math.min(minX,p[0]);minY=Math.min(minY,p[1]);maxX=Math.max(maxX,p[0]);maxY=Math.max(maxY,p[1]);};
  for(const mesh of meshes){const a=mesh.geometry?.attributes?.position,idx=mesh.geometry?.index,m=mesh.matrix?.elements??mesh.matrix;
    const count=Math.floor((idx?.count??a?.count??0)/3);
    if(!a||!m||!count||triangles+count>LIMIT){omitted++;continue;}
    triangles+=count;const c=hex(mesh.color),cache=new Map();
    const point=i=>{if(cache.has(i))return cache.get(i);const w=transform(m,a.getX(i),a.getY(i),a.getZ(i)),p=projection(w);cache.set(i,{w,p});return {w,p};};
    for(let j=0;j<count*3;j+=3){const v=[j,j+1,j+2].map(i=>point(idx?idx.getX(i):i));if(v.some(q=>!q.p.every(Number.isFinite)))continue;
      const n=unit(cross(sub(v[1].w,v[0].w),sub(v[2].w,v[0].w))),facing=dot(n,front);if(facing<=1e-8&&!mesh.doubleSide)continue;
      const p=v.map(q=>q.p);p.forEach(include);faces.push({p,z:p.reduce((s,q)=>s+q[2],0)/3,c:shade(c,.60+.40*Math.abs(dot(n,light)))});}
  }
  for(const t of tracks){const p=t.points.map(projection).filter(v=>v.every(Number.isFinite));if(p.length){p.forEach(include);paths.push({p,c:hex(t.color)});}}
  // Fixed-size follow window for direct control; fit-to-content for laboratory preview.
  if(camera){const center=projection(camera.look),span=Math.max(2,Math.hypot(...sub(camera.eye,camera.look))*.85);minX=center[0]-span/2;maxX=center[0]+span/2;minY=center[1]-span*HEIGHT/WIDTH/2;maxY=center[1]+span*HEIGHT/WIDTH/2;}
  if(!Number.isFinite(minX)){minX=-1;maxX=1;minY=-1;maxY=1;}
  const s=Math.min((WIDTH-36)/Math.max(.1,maxX-minX),(HEIGHT-64)/Math.max(.1,maxY-minY)),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  const screen=p=>[fmt(WIDTH/2+(p[0]-cx)*s),fmt(HEIGHT/2+16+(p[1]-cy)*s)];
  const points=p=>p.map(q=>screen(q).join(',')).join(' ');
  faces.sort((a,b)=>a.z-b.z); // Far-to-near. Not a depth buffer; intersecting meshes are approximate.
  const surface=faces.map(f=>`<polygon points="${points(f.p)}" fill="${f.c}" stroke="${f.c}" stroke-width=".35"/>`).join('');
  const trace=paths.map(t=>{const end=screen(t.p.at(-1));return `<polyline points="${points(t.p)}" fill="none" stroke="${t.c}" stroke-width="1.8" stroke-linecap="round"/><circle cx="${end[0]}" cy="${end[1]}" r="2.8" fill="${t.c}"/>`;}).join('');
  const hud=meters.slice(0,6).map((m,i)=>{const value=typeof m.value==='number'?fmt(m.value):m.value;return `<text x="${16+(i%3)*208}" y="${46+Math.floor(i/3)*15}" fill="#deedf4" font-size="11">${esc(String(m.label).slice(0,24))}: ${esc(String(value).slice(0,24))}</text>`;}).join('');
  return {triangles,omitted,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${esc(title)}"><rect width="640" height="400" rx="10" fill="#10212d"/><defs><clipPath id="scene"><rect x="0" y="0" width="640" height="400" rx="10"/></clipPath></defs><g clip-path="url(#scene)">${surface}${trace}</g><rect x="0" y="0" width="640" height="66" fill="#081620" opacity=".92"/><g font-family="system-ui,sans-serif"><text x="16" y="22" fill="#f0f6f8" font-weight="600" font-size="15">${esc(title)}</text>${hud}<text x="16" y="390" fill="#b8c9d3" font-size="10">Projeção vetorial · ${triangles} triângulos${omitted?' · '+omitted+' recursos omitidos':''}</text></g></svg>`};
}
