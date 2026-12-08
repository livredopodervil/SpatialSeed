// Operations on actual Three.js objects, independent of the game/DOM.
export function bonesOf(root){
 const map=new Map(), seen=new Set();
 root.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones){if(seen.has(b))continue;seen.add(b);const a=map.get(b.name)??[];a.push(b);map.set(b.name,a);}});
 return map;
}
export function restOf(map){const rest=new Map();for(const a of map.values())for(const b of a)rest.set(b,{p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()});return rest;}
export function restoreRest(rest){for(const [b,r] of rest){b.position.copy(r.p);b.quaternion.copy(r.q);b.scale.copy(r.s);}}
export function auditRig(source,target,sRest,tRest){
 const missing=[],parent=[],axes=[],length=[],duplicates=[];let matched=0;
 for(const [name,bs] of source){const ts=target.get(name);if(!ts?.length){missing.push(name);continue;}matched++;if(bs.length>1)duplicates.push(name);
  const s=bs[0],sr=sRest.get(s);for(const t of ts){const tr=tRest.get(t);if((s.parent?.isBone?s.parent.name:null)!==(t.parent?.isBone?t.parent.name:null))parent.push(name);
   if(Math.abs(sr.q.dot(tr.q))<.9999)axes.push(name);const a=sr.p.length(),b=tr.p.length();if(Math.abs(a-b)>Math.max(1e-5,.02*Math.max(a,b)))length.push(name);}}
 return {source:source.size,target:target.size,matched,missing,parent:[...new Set(parent)],axes:[...new Set(axes)],length:[...new Set(length)],duplicates};
}
// Only known bone tracks are remapped; UUID targets avoid ambiguous duplicate mesh/skin names.
// 'delta' preserves destination rest offsets and scales; it is a local pose-delta experiment, not general retargeting.
export function mapClip(THREE,clip,source,target,sRest,tRest,{mode='direct',keepRoot=false}={}){
 const tracks=[],skipped=[];let mapped=0;
 for(const track of clip.tracks){let binding;try{binding=THREE.PropertyBinding.parseTrackName(track.name);}catch{skipped.push(track.name);continue;}
  const name=binding.objectName==='bones'?binding.objectIndex:binding.nodeName,prop=binding.propertyName,src=source.get(name),dest=target.get(name);
  if(!src?.length||!dest?.length||!['position','quaternion','scale'].includes(prop)||binding.propertyIndex!==undefined){skipped.push(track.name);continue;}
  if(!keepRoot&&name==='root'&&prop==='position'){skipped.push(track.name+' (root motion desativado)');continue;}
  if(mode==='delta'&&prop==='scale'){skipped.push(track.name+' (escala de repouso preservada)');continue;}
  const sr=sRest.get(src[0]);
  for(const b of dest){const tr=tRest.get(b);const out=track.clone();out.name=b.uuid+'.'+prop;
   if(mode==='delta'){
    // Cubic spline keyframes include tangents: cannot blindly treat as values.
    if(track.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline){skipped.push(track.name+' (CUBICSPLINE)');continue;}
    const n=prop==='quaternion'?4:3;if(out.values.length!==out.times.length*n){skipped.push(track.name+' (formato não suportado)');continue;}
    if(prop==='quaternion'){const inv=sr.q.clone().invert(),v=new THREE.Quaternion();for(let i=0;i<out.values.length;i+=4){v.fromArray(out.values,i);v.premultiply(inv).premultiply(tr.q).normalize().toArray(out.values,i);}}
    else {const k=sr.p.length()>1e-6?tr.p.length()/sr.p.length():1;for(let i=0;i<out.values.length;i+=3){out.values[i]=tr.p.x+(out.values[i]-sr.p.x)*k;out.values[i+1]=tr.p.y+(out.values[i+1]-sr.p.y)*k;out.values[i+2]=tr.p.z+(out.values[i+2]-sr.p.z)*k;}}
   }
   tracks.push(out);mapped++;
  }
 }
 if(!tracks.length)throw Error('Nenhum canal de osso compatível.');return {clip:new THREE.AnimationClip(clip.name,clip.duration,tracks),mapped,skipped};
}
// Hair/eyebrows from the rigged pack: bake the source bind/rest pose into Head-local space.
// Reject other influences instead of silently treating arbitrary clothing as rigid head attachments.
export function headAccessory(THREE,sourceRoot,{rigged=true}={}){
 sourceRoot.updateMatrixWorld(true);const head=bonesOf(sourceRoot).get('Head')?.[0];if(rigged&&!head)throw Error('Acessório sem osso Head.');
 const inv=rigged?head.matrixWorld.clone().invert():new THREE.Matrix4();const out=new THREE.Group();let count=0;
 try{sourceRoot.traverse(o=>{if(!o.isMesh)return;let matrix=inv.clone().multiply(o.matrixWorld);
  if(rigged){if(!o.isSkinnedMesh)throw Error('Malha não esquelética na variante rigged.');const ids=o.geometry.getAttribute('skinIndex'),weights=o.geometry.getAttribute('skinWeight');if(!ids||!weights)throw Error('Pesos ausentes.');let boneIndex=-1;
   for(let i=0;i<ids.count;i++)for(let j=0;j<4;j++){const w=weights.getComponent?weights.getComponent(i,j):[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)][j];if(w<=1e-5)continue;const idx=ids.getComponent?ids.getComponent(i,j):[ids.getX(i),ids.getY(i),ids.getZ(i),ids.getW(i)][j];if(o.skeleton.bones[idx]?.name!=='Head'||(boneIndex>=0&&boneIndex!==idx))throw Error('Acessório não rigidamente vinculado a Head; requer skinning.');boneIndex=idx;}
   if(boneIndex<0)throw Error('Sem influência válida.');const b=o.skeleton.bones[boneIndex];matrix.multiply(o.bindMatrixInverse).multiply(b.matrixWorld).multiply(o.skeleton.boneInverses[boneIndex]).multiply(o.bindMatrix);
  }
  const geom=o.geometry.clone();geom.applyMatrix4(matrix);geom.deleteAttribute('skinIndex');geom.deleteAttribute('skinWeight');const mat=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();out.add(new THREE.Mesh(geom,mat));count++;
 });if(!count)throw Error('Acessório sem malha.');return out;}catch(e){out.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])m.dispose();});throw e;}
}
