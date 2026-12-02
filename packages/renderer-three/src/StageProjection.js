import * as T from 'three';
const stagePoint=(track,read)=>track.xyz.map(v=>typeof v==='string'?read(v):v);
// Existing renderer owns the scene. Each projection has fixed buffers and lifetime.
export function createStageVisual(renderer,presentation){
  const handles=[],resources=[],tracks=[],indicators=[];let disposed=false;
  const attach=(id,root,layerId)=>{const h=renderer.attachRuntimeVisual(id,root,{layerId,replaceBase:false,active:true});handles.push(h);};
  function dispose(){if(disposed)return;disposed=true;for(const h of handles)renderer.detachRuntimeVisual(h);for(const r of resources)r.dispose();renderer.invalidateRender('stage-disposed');}
  try{
    for(const [i,t] of presentation.tracks.entries()){
      const root=new T.Group(),g=new T.BufferGeometry(),array=new Float32Array(t.maxPoints*3),attr=new T.BufferAttribute(array,3);attr.setUsage(T.DynamicDrawUsage);g.setAttribute('position',attr);g.setDrawRange(0,0);const mat=new T.LineBasicMaterial({color:t.color});const line=new T.Line(g,mat);line.frustumCulled=false;root.add(line);const dotGeo=new T.SphereGeometry(.035,10,8),dotMat=new T.MeshBasicMaterial({color:t.color}),dot=new T.Mesh(dotGeo,dotMat);root.add(dot);resources.push(g,mat,dotGeo,dotMat);tracks.push({t,g,array,attr,dot,count:0,last:null});attach(t.anchor,root,`stage-track-${i}`);
    }
    for(const [i,d] of presentation.indicators.entries()){
      const root=new T.Group();root.position.fromArray(d.offset);const g=d.kind==='lamp'?new T.SphereGeometry(d.size,12,8):new T.BoxGeometry(d.size,.04,.04);const mat=new T.MeshBasicMaterial({color:d.color});const mesh=new T.Mesh(g,mat);if(d.kind==='needle')mesh.position.x=d.size/2;root.add(mesh);resources.push(g,mat);indicators.push({d,root,mat,last:undefined});attach(d.anchor,root,`stage-indicator-${i}`);
    }
  }catch(e){dispose();throw e;}
  function update(read,sample){let dirty=false;for(const q of tracks){const p=stagePoint(q.t,read);if(!p.every(v=>Number.isFinite(v)&&Math.abs(v)<=10000))throw Error('Projeção fora dos limites');if(!q.last||p.some((v,i)=>v!==q.last[i])){q.dot.position.fromArray(p);dirty=true;if(sample||!q.last){if(q.count>=q.t.maxPoints){q.array.copyWithin(0,3);q.count--;}q.array.set(p,q.count++*3);q.attr.needsUpdate=true;q.g.setDrawRange(0,q.count);}q.last=p;}}
    for(const q of indicators){const v=read(q.d.ref);if(Object.is(v,q.last))continue;if(q.d.kind==='lamp'){q.mat.color.set(v?q.d.color:'#343a40');}else{if(!Number.isFinite(v))throw Error('Indicador não numérico');q.root.rotation.y=v*q.d.scale;}q.last=v;dirty=true;}if(dirty)renderer.invalidateRender('stage-state');}
  function reset(){for(const q of tracks){q.count=0;q.last=null;q.g.setDrawRange(0,0);}for(const q of indicators)q.last=undefined;renderer.invalidateRender('stage-reset');}
  return {update,reset,dispose};
}
