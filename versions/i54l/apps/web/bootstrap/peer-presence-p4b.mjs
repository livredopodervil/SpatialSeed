import * as T from 'three';
import {validatePresence} from '../../../packages/game-runtime/src/PeerPresence.mjs';
export function createPeerProjection({renderer,gameRuntime,sandbox}) {
  let handle=null,root=null,parts=[],resources=[],limbs=[];
  function clear(){if(handle)renderer.detachRuntimeVisual(handle);handle=null;root=null;for(const r of resources)r.dispose();resources=[];parts=[];limbs=[];return {visible:false};}
  function update(p){
    const pose=validatePresence(p);
    if(gameRuntime.status().state!=='running'||!sandbox.getObject('floor-demo')){clear();throw Error('Presença disponível apenas na Estação em execução');}
    if(!root){
      try{
        root=new T.Group();const geometry=new T.BoxGeometry(1,1,1),head=new T.SphereGeometry(.5,12,8);
        const blue=new T.MeshStandardMaterial({color:0x32aaff}),dark=new T.MeshStandardMaterial({color:0x203d57}),skin=new T.MeshStandardMaterial({color:0xe1bd95});resources=[geometry,head,blue,dark,skin];
        const mesh=(g,m,size,pos,parent=root)=>{const o=new T.Mesh(g,m);o.scale.set(...size);o.position.set(...pos);parent.add(o);parts.push(o);return o;};
        mesh(geometry,blue,[.26,.34,.16],[0,.63,0]);mesh(head,skin,[.22,.22,.22],[0,.9,0]);
        for(const side of [-1,1]){const arm=new T.Group(),leg=new T.Group();arm.position.set(side*.18,.76,0);leg.position.set(side*.075,.46,0);root.add(arm,leg);mesh(geometry,blue,[.085,.31,.095],[0,-.155,0],arm);mesh(geometry,dark,[.11,.43,.13],[0,-.215,0],leg);limbs.push({arm,leg,side});}
        handle=renderer.attachRuntimeVisual('floor-demo',root,{layerId:'peer-presence-p4b',replaceBase:false,active:true});
      }catch(e){clear();throw e;}
    }
    // The renderer's floor anchor strips scale, but may retain rotation/translation.
    if(!root.parent){clear();throw Error('Âncora remota perdida');}
    root.parent.updateWorldMatrix(true,false);
    const matrix=new T.Matrix4().compose(new T.Vector3(...pose.position),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),pose.yaw),new T.Vector3().setScalar(pose.height));
    matrix.premultiply(new T.Matrix4().copy(root.parent.matrixWorld).invert());
    matrix.decompose(root.position,root.quaternion,root.scale);
    const moving=['walk','run'].includes(pose.animation),a=moving?Math.sin(performance.now()*(pose.animation==='run'?.014:.009))*.45:0;
    for(const {arm,leg,side} of limbs){arm.rotation.x=a*side;leg.rotation.x=-a*side;}
    root.updateMatrixWorld(true);renderer.invalidateRender('peer-presence-p4b');return {visible:true};
  }
  return {update,clear};
}
