import {createScene163} from "./scene-window-native-s163.mjs";
import {ancestorColliders,floorSupport,safeGrowLocal,residentEdgeSpec} from '../../../packages/spatial-frames/src/scale-support-s161.mjs';
import * as T from 'three';
import {ScaleWindow,mapPoint} from '../../../packages/spatial-frames/src/scale-window.mjs';
import {parse,parentOf,childOf,edgeSpec} from '../../gamebras-s147/multiscale-model.mjs';
import {ROOM_PARTS,levelColor} from '../../gamebras-s147/scale-visual-core.mjs';
const PARTS=[...ROOM_PARTS,{name:'exit',p:[-2,.025,0],size:[.85,.05,.85]}];
const oid=p=>`adj-0-${p.name==='floor'?'floor':p.name}-s160`;
const LAYER='scale-window-s160';
export function createWindowNative({renderer,sandbox,gameRuntime,visualFactory}){
 let state=null;
 const n=()=>{if(!state)throw Error('Janela não inicializada');return state;};
 const rootPose=()=>{const s=n(),f=s.window.rootFrame();if(!s.mount.parent)throw Error('Âncora visual perdida');s.mount.parent.updateWorldMatrix(true,false);const m=s.mount.parent.matrixWorld;if(Math.abs(m.determinant())<1e-12)throw Error('Âncora singular');s.mount.matrix.copy(m).invert();s.root.position.set(...f.offset);s.root.scale.setScalar(f.scale);s.root.updateMatrix();s.mount.updateMatrixWorld(true);};
 function fill(){const s=n(),ids=new Set(s.window.records.map(r=>r.id));for(const [id,node] of s.nodes)if(!ids.has(id)){s.nodes.delete(id);s.free.push(node);}
  for(const r of s.window.records){let node=s.nodes.get(r.id);if(!node){node=s.free.pop();if(!node)throw Error('Pool esgotado');s.nodes.set(r.id,node);const color=new T.Color(levelColor(parse(r.id).level));for(let i=0;i<PARTS.length;i++){const c=i===PARTS.length-1?new T.Color(levelColor(parse(parentOf(r.id).id).level)):color.clone().multiplyScalar(i===0?.65:1);node.setColorAt(i,c);}node.instanceColor.needsUpdate=true;}
   node.position.set(...r.frame.offset);node.scale.setScalar(r.frame.scale);node.updateMatrix();}
  if(s.author)s.author.draw(s.nodes);
  rootPose();
 }
 function syncColliders(rebase=false){const s=n();if(s.naturalExit)gameRuntime.setScaleWindowColliders161([...ancestorColliders(s.window,ROOM_PARTS),...(s.author?.colliders()??[])],{rebase});}
 function support(){const s=n();return s.naturalExit?floorSupport(s.window,gameRuntime.status()):null;}
 function status(){if(!state)return {ready:false};const s=n(),w=s.window,g=support();if(g)s.lastSupport=g.id;
 const targets=['in','out'].flatMap(direction=>{const id=w.neighbor(direction);if(!id)return [];
  const onParent=s.naturalExit&&direction==='out'&&g?.id===id;
  if(s.naturalExit&&g?.id!==w.active&&!onParent)return [];
  const f=w.relative(id),marker=onParent?gameRuntime.status().position:direction==='in'?f.offset:[-2,.05,0];return [{window160:true,direction,sourceId:w.active,targetId:id,marker,onParent}];});if(s.author)targets.push(...s.author.linkedTargets(targets));return {scene163:s.author?.status()??null,ready:true,active:w.active,anchor:w.anchor,naturalExit:s.naturalExit,characterFrame:w.active,supportRoom:g?.id??null,lastSupportRoom:s.lastSupport??w.active,supportRelativeScale:g?.relativeScale??null,ancestorColliderCount:s.naturalExit?w.index*ROOM_PARTS.length:0,levels:w.records.map(r=>({id:r.id,scale:w.relative(r.id).scale})),targets,refills:w.refills,transfers:w.transfers,poolSize:s.nodes.size,boxes:s.nodes.size*PARTS.length,windowPoolAllocations:s.poolAllocations,windowRootUpdates:w.transfers,anchorAttached:!!s.mount.parent,lastRebaseMs:s.lastRebaseMs??null,lastRefillMs:s.lastRefillMs??null,needsRefill:w.needsRefill()};}
 function init({active,radius=4,naturalExit=false,authoring=false}={}){parse(active);if(state)throw Error('Janela já inicializada');if(authoring&&!naturalExit)throw Error('Autoria requer saída natural S1.61');if(naturalExit&&typeof gameRuntime.setScaleWindowColliders161!=='function')throw Error('Colisões multiescala não disponíveis');if(gameRuntime.status().state!=='running')throw Error('Jogo não iniciado');if(typeof renderer.attachRuntimeVisual!=='function'||typeof renderer.detachRuntimeVisual!=='function')throw Error('Camada visual nativa indisponível');
  // Only this canonical procedural prototype is supported; all levels share its immutable colliders.
  for(const p of ROOM_PARTS){const o=sandbox.getObject(oid(p));if(!o||o.geometry?.type!=='box'||o.game?.collisionMode!=='solid'||!o.position?.every((v,i)=>Math.abs(v-p.p[i])<1e-6)||!o.scale?.every((v,i)=>Math.abs(v*(o.geometry.size?.[i]??1)-p.size[i])<1e-6))throw Error('Colisor canônico divergente: '+oid(p));}
  const window=new ScaleWindow({active,parent:parentOf,child:id=>childOf(id,5),edge:naturalExit?residentEdgeSpec:edgeSpec,radius,threshold:Math.min(3,radius-1)}),mount=new T.Group(),root=new T.Group(),geometry=new T.BoxGeometry(1,1,1),material=new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),nodes=new Map(),free=[];mount.add(root);
  const tmp=new T.Object3D();for(let j=0;j<window.records.length;j++){const batch=new T.InstancedMesh(geometry,material,PARTS.length);batch.frustumCulled=false;batch.matrixAutoUpdate=false;for(let i=0;i<PARTS.length;i++){tmp.position.set(...PARTS[i].p);tmp.scale.set(...PARTS[i].size);tmp.updateMatrix();batch.setMatrixAt(i,tmp.matrix);}batch.instanceMatrix.needsUpdate=true;root.add(batch);free.push(batch);}
  const attached=[];try{for(const p of ROOM_PARTS){const id=oid(p),visual=p.name==='floor'?mount:new T.Group();renderer.attachRuntimeVisual(id,visual,{layerId:LAYER,replaceBase:true,active:true});attached.push(id);}
   if(!mount.parent)throw Error('Âncora visual não materializada');mount.parent.updateWorldMatrix(true,false);const m=mount.parent.matrixWorld;if(Math.abs(m.determinant())<1e-12)throw Error('Âncora singular');mount.matrixAutoUpdate=false;mount.matrix.copy(m).invert();mount.updateMatrixWorld(true);
   state={window,mount,root,geometry,material,nodes,free,poolAllocations:window.records.length,naturalExit:!!naturalExit,lastSupport:active};if(authoring)state.author=createScene163({window,geometry,material,gameRuntime,getSupport:support,refresh:()=>{state.author.draw(nodes);syncColliders();}});fill();syncColliders();return status();
  }catch(e){if(naturalExit)try{gameRuntime.setScaleWindowColliders161([]);}catch{}for(const id of attached)try{renderer.detachRuntimeVisual(id,LAYER);}catch{}geometry.dispose();material.dispose();state=null;throw e;}
 }
 function jump({direction,sourceId,targetId,linkId}={}){const s=n(),w=s.window;if(!s.mount.parent)throw Error('Âncora visual perdida');if(sourceId!==w.active||w.neighbor(direction)!==targetId)throw Error('Destino obsoleto ou não residente');const f=w.relative(targetId),out=direction==='out',g=support();const onParent=s.naturalExit&&out&&g?.id===targetId;
  if(s.naturalExit&&g?.id!==w.active&&!onParent)throw Error('Ação indisponível neste piso');
  const slot=out?parentOf(w.active).slot:null,p=gameRuntime.status().position;
  const local=onParent?safeGrowLocal(f,p,w.edge(slot).position[0]):out?[w.edge(slot).position[0],0,1.6]:[0,0,0];
  const target=mapPoint(f,local),marker=linkId?s.author?.linkMarker({linkId,direction,targetId,sourceId}):onParent?p:out?[-2,.05,0]:f.offset,groundY=onParent?g.groundY:0;if(!marker||Math.hypot(p[0]-marker[0],p[2]-marker[2])>2.5)throw Error('Aproxime-se do vínculo de escala');
  return gameRuntime.armScaleWindow160({target,marker,ratio:out?10:.1,destinationOffset:local,groundY,targetId,visualFactory},()=>{const t=performance.now();const old=w.active;w.activate(targetId);try{rootPose();syncColliders(true);s.lastSupport=targetId;}catch(e){w.active=old;w.transfers--;try{rootPose();syncColliders(true);}catch{}throw e;}s.lastRebaseMs=performance.now()-t;});
 }
 function maintain(){const s=n(),j=gameRuntime.scaleJumpStatus157();if(!['inativo','transferido','cancelado'].includes(j.phase))return status();if(s.window.needsRefill()){const t=performance.now();s.window.refill();fill();syncColliders();s.lastRefillMs=performance.now()-t;}return status();}
 function sceneCommand(args){const s=n();if(!s.author)throw Error('Ative scene163=1');return s.author.command(args);}
 return {init,jump,maintain,status,sceneCommand};
}
