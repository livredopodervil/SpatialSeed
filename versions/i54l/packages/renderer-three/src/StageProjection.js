import * as T from 'three';
import {renderStageSvg} from './StageSvgProjection.js';
const stagePoint=(track,read)=>track.xyz.map(v=>typeof v==='string'?read(v):v);
// Existing renderer owns the scene. Each projection has fixed buffers and lifetime.
export function createStageVisual(renderer,presentation){
  const handles=[],resources=[],tracks=[],indicators=[];let disposed=false;let poseTargets=null,lastFrames=null;const visibility=new Map();
  const attach=(id,root,layerId)=>{const h=renderer.attachRuntimeVisual(id,root,{layerId,replaceBase:false,active:true});handles.push(h);};
  function dispose(){if(disposed)return;disposed=true;if(poseTargets){for(const id of visibility.keys())renderer.setStageProjectionVisible(id,true);renderer.restoreAnimationTargets(poseTargets);poseTargets=null;}for(const h of handles)renderer.detachRuntimeVisual(h);for(const r of resources)r.dispose();renderer.invalidateRender('stage-disposed');}
  try{
    if(presentation.bindings?.length){poseTargets=renderer.captureAnimationTargets(presentation.bindings.map(b=>b.target),{targetMode:'objects',overlayId:'stage-poses'});const expected=new Set(presentation.bindings.map(b=>b.target)),actual=new Set(poseTargets.units.map(u=>u.unitId));const missing=[...expected].filter(id=>!actual.has(id)),extra=[...actual].filter(id=>!expected.has(id));if(missing.length||extra.length||poseTargets.units.length!==expected.size)throw Error(`Alvo visual indisponível: ${actual.size}/${expected.size}; ausentes: ${missing.join(', ')||'nenhum'}; extras: ${extra.join(', ')||'nenhum'}`);}
    for(const [i,t] of presentation.tracks.entries()){
      const root=new T.Group(),g=new T.BufferGeometry(),array=new Float32Array(t.maxPoints*3),attr=new T.BufferAttribute(array,3);attr.setUsage(T.DynamicDrawUsage);g.setAttribute('position',attr);g.setDrawRange(0,0);const mat=new T.LineBasicMaterial({color:t.color});const line=new T.Line(g,mat);line.frustumCulled=false;root.add(line);const dotGeo=new T.SphereGeometry(.035,10,8),dotMat=new T.MeshBasicMaterial({color:t.color}),dot=new T.Mesh(dotGeo,dotMat);root.add(dot);resources.push(g,mat,dotGeo,dotMat);tracks.push({t,g,array,attr,dot,root,count:0,last:null});attach(t.anchor,root,`stage-track-${i}`);
    }
    for(const [i,d] of presentation.indicators.entries()){
      const root=new T.Group();root.position.fromArray(d.offset);const g=d.kind==='lamp'?new T.SphereGeometry(d.size,12,8):new T.BoxGeometry(d.size,.04,.04);const mat=new T.MeshBasicMaterial({color:d.color});const mesh=new T.Mesh(g,mat);if(d.kind==='needle')mesh.position.x=d.size/2;root.add(mesh);resources.push(g,mat);indicators.push({d,root,mat,last:undefined});attach(d.anchor,root,`stage-indicator-${i}`);
    }
  }catch(e){dispose();throw e;}
  function update(read,sample,poses=[]){let dirty=false;
    if(poseTargets){const byId=new Map(poses.map(p=>[p.target,p])),frames=poseTargets.units.map(u=>{const p=byId.get(u.unitId);if(!p)throw Error('Pose ausente');return {unitId:u.unitId,matrix:p.matrix,color:null};});
      if(!lastFrames||frames.some((f,i)=>f.matrix.some((v,j)=>v!==lastFrames[i].matrix[j]))){renderer.applyAnimationFrame(poseTargets,frames);lastFrames=frames;dirty=true;}
      for(const p of poses)if(visibility.get(p.target)!==p.visible){renderer.setStageProjectionVisible(p.target,p.visible);visibility.set(p.target,p.visible);dirty=true;}}
    for(const q of tracks){const p=stagePoint(q.t,read);if(!p.every(v=>Number.isFinite(v)&&Math.abs(v)<=10000))throw Error('Projeção fora dos limites');if(!q.last||p.some((v,i)=>v!==q.last[i])){q.dot.position.fromArray(p);dirty=true;if(sample||!q.last){if(q.count>=q.t.maxPoints){q.array.copyWithin(0,3);q.count--;}q.array.set(p,q.count++*3);q.attr.needsUpdate=true;q.g.setDrawRange(0,q.count);}q.last=p;}}
    for(const q of indicators){const v=read(q.d.ref);if(Object.is(v,q.last))continue;if(q.d.kind==='lamp'){q.mat.color.set(v?q.d.color:'#343a40');}else{if(!Number.isFinite(v))throw Error('Indicador não numérico');q.root.rotation.y=v*q.d.scale;}q.last=v;dirty=true;}if(dirty)renderer.invalidateRender('stage-state');}
  function reset(){for(const q of tracks){q.count=0;q.last=null;q.g.setDrawRange(0,0);}for(const q of indicators)q.last=undefined;renderer.invalidateRender('stage-reset');}
  function svg({ids,meters,camera,title}){
    const data=renderer.readStageSvgMeshes(ids),trace=[];
    for(const q of tracks){q.root.updateWorldMatrix(true,true);const points=[];for(let i=0;i<q.count;i++)points.push(new T.Vector3().fromArray(q.array,3*i).applyMatrix4(q.root.matrixWorld).toArray());trace.push({points,color:q.t.color});}
    for(const q of indicators){q.root.updateWorldMatrix(true,true);q.root.traverse(o=>{if(o.isMesh)data.meshes.push({geometry:o.geometry,matrix:o.matrixWorld,color:'#'+o.material.color.getHexString()});});}
    return renderStageSvg({...data,tracks:trace,meters,camera,title});
  }
  return {update,reset,dispose,svg};
}
