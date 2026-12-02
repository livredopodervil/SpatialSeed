import {Box3,Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export async function attachStaticVisual(renderer,{objectId,src,size,base=0,fit="contain"}){
 if(!Array.isArray(size)||size.length!==3||size.some(x=>!Number.isFinite(x)||x<=0)||!Number.isFinite(base))throw Error('Dimensões inválidas');
 const url=new URL(src,location.href);if(url.origin!==location.origin)throw Error('Asset deve estar na mesma origem');
 const {scene}=await new GLTFLoader().loadAsync(url.href);if(!scene)throw Error('GLB sem cena');
 const group=new Group();group.add(scene);group.updateMatrixWorld(true);
 const bounds=new Box3().setFromObject(group),dim=bounds.getSize(new Vector3());if(bounds.isEmpty()||Math.min(dim.x,dim.y,dim.z)<=0)throw Error('Malha sem volume');
 const scale=fit==="height"?size[1]/dim.y:Math.min(...size.map((x,i)=>x/dim.getComponent(i)));group.scale.setScalar(scale);group.updateMatrixWorld(true);
 const b=new Box3().setFromObject(group),c=b.getCenter(new Vector3());group.position.set(-c.x,base-b.min.y,-c.z);
 scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 renderer.attachRuntimeVisual(objectId,group,{layerId:'static-asset',replaceBase:true,active:true});
 return {objectId,scale,dimensions:dim.toArray()};
}
