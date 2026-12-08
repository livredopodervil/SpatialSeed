import {compoundBoxesJ32,movableFurnitureJ32} from "./DemoCompoundJ32.mjs";
import * as THREE from "three";
import {simplifyFurnitureTrianglesJ31} from "./DemoCollisionSimplificationJ31.mjs";
import {freezeMeshPart} from "./GameCollisionProjection.js";
const compoundCacheJ32=new WeakMap();
function compoundRecordsJ32(id,root){
 let boxes=compoundCacheJ32.get(root);if(!boxes){const inv=root.matrixWorld.clone().invert(),triangles=[],v=new THREE.Vector3();root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh)return;const part=freezeMeshPart(o.geometry,o.matrixWorld);if(!part)return;const m=inv.clone().multiply(o.matrixWorld);for(let i=0;i<part.triangles.length;i+=3){v.fromArray(part.triangles,i).applyMatrix4(m);triangles.push(v.x,v.y,v.z);}});boxes=compoundBoxesJ32(triangles);compoundCacheJ32.set(root,boxes);console.info('[Gamebras J32] composto',id,{triangles:triangles.length/9,boxes:boxes.length});}
 return boxes.map((b,i)=>{const broad=new THREE.Box3(new THREE.Vector3(...b.min),new THREE.Vector3(...b.max)).applyMatrix4(root.matrixWorld);return {id:`${id}:compound:${i}`,ownerId:id,broadBounds:{min:broad.min.toArray(),max:broad.max.toArray()},collider:{type:'local-box',localBounds:b,worldMatrix:root.matrixWorld.toArray()}};});
}
// Runtime visual pose already includes the exact contain-fit and authoring transform.
export function staticMeshColliderJ27(id,poseRoot,{forceCompound=false}={}){
 poseRoot.updateMatrixWorld(true);if(forceCompound||movableFurnitureJ32(id)){const records=compoundRecordsJ32(id,poseRoot);if(records.length)return records;}const parts=[],broad=new THREE.Box3();let originalTriangles=0,collisionTriangles=0;
 poseRoot.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh)return;const part=freezeMeshPart(o.geometry,o.matrixWorld);if(!part)return;originalTriangles+=part.triangles.length/9;const triangles=simplifyFurnitureTrianglesJ31(part.triangles);collisionTriangles+=triangles.length/9;parts.push(triangles===part.triangles?part:Object.freeze({...part,triangles}));broad.union(new THREE.Box3(new THREE.Vector3(...part.broadBounds.min),new THREE.Vector3(...part.broadBounds.max)));});
 if(!parts.length||broad.isEmpty())return null;
 console.info("[Gamebras J31] Colisor estático",id,{originalTriangles,collisionTriangles});
 return Object.freeze([Object.freeze({id,ownerId:id,broadBounds:Object.freeze({min:Object.freeze(broad.min.toArray()),max:Object.freeze(broad.max.toArray())}),collider:Object.freeze({type:"triangle-mesh",parts:Object.freeze(parts)})})]);
}
