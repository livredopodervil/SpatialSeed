import {Vector3} from 'three';
// Capture the existing skeletal visual, not a second GLB or mixer.
export function captureVisual157(renderer){
 const visuals=new Map(),original=renderer.attachRuntimeVisual;
 if(typeof original!=='function')throw Error('attachRuntimeVisual ausente');
 renderer.attachRuntimeVisual=function(id,visual,options){
  const result=original.call(this,id,visual,options);
  if(options?.layerId==='character-animation')visuals.set(id,visual);
  return result;
 };
 return (id,pivot)=>{
  const root=visuals.get(id);if(!root?.parent||!root.position?.isVector3||!root.scale?.isVector3)throw Error('Visual esquelético não carregado');
  root.parent.updateWorldMatrix(true,false);
  const anchor=root.parent.worldToLocal(new Vector3(...pivot)),p=root.position.clone(),s=root.scale.clone();
  if(![...anchor.toArray(),...p.toArray(),...s.toArray()].every(Number.isFinite))throw Error('Transformação visual inválida');
  return {setScale(f){if(root.parent===null)throw Error('Visual descarregado durante salto');root.position.copy(p).sub(anchor).multiplyScalar(f).add(anchor);root.scale.copy(s).multiplyScalar(f);root.updateMatrix();}};
 };
}
