import {requiredRooms191,previewWindow191,windowSnapshot191,installWindow191,collisionRoomIds191} from "./window-integrity-s191.mjs";
import {freeScaleMarker180} from './scale-action-s180.mjs';
import {planRebase173,landing173} from "./anchor-native-s173.mjs";
import {scaleAccess170,freeScaleMarker170} from "../../../packages/spatial-frames/src/scale-policy-s170.mjs";
import {createResidentTubes167} from "./face-tube-native-s167.mjs?v=172";
import {makeGrainTexture,hideGrid} from './world-visual-s165.mjs';
import {createScene163} from "./scene-window-native-s163.mjs?v=172";
import {ancestorColliders,floorSupport,safeGrowLocal,residentEdgeSpec} from '../../../packages/spatial-frames/src/scale-support-s161.mjs?v=172';
import * as T from 'three';
import {ScaleWindow,mapPoint} from '../../../packages/spatial-frames/src/index.js';
import {parse,parentOf,childOf,edgeSpec} from '../../gamebras-s147/multiscale-model.mjs';
import {ROOM_PARTS,levelColor} from '../../gamebras-s147/scale-visual-core.mjs';
const PARTS=[...ROOM_PARTS,{name:'exit',p:[-2,.025,0],size:[.85,.05,.85]}];
const oid=p=>`adj-0-${p.name==='floor'?'floor':p.name}-s160`;
const LAYER='scale-window-s160';
export function createWindowNative({renderer,sandbox,gameRuntime,visualFactory,pathTools,geometryRegistry,createScaleWindow=options=>new ScaleWindow(options)}){
 let state=null;
 const objects=()=>sandbox.getSnapshot().objects;
 const n=()=>{if(!state)throw Error('Janela não inicializada');return state;};
 const rootPose=()=>{const s=n(),f=s.window.rootFrame();if(!s.mount.parent)throw Error('Âncora visual perdida');s.mount.parent.updateWorldMatrix(true,false);const m=s.mount.parent.matrixWorld;if(Math.abs(m.determinant())<1e-12)throw Error('Âncora singular');s.mount.matrix.copy(m).invert();s.root.position.set(...f.offset);s.root.scale.setScalar(f.scale);s.root.updateMatrix();s.mount.updateMatrixWorld(true);};
 function fill(){const s=n(),ids=new Set(s.window.records.map(r=>r.id));for(const [id,node] of s.nodes)if(!ids.has(id)){s.nodes.delete(id);s.free.push(node);}
  for(const r of s.window.records){let node=s.nodes.get(r.id);if(!node){node=s.free.pop();if(!node)throw Error('Pool esgotado');s.nodes.set(r.id,node);const color=new T.Color(levelColor(parse(r.id).level));for(let i=0;i<PARTS.length;i++){const c=i===PARTS.length-1?new T.Color(levelColor(parse(parentOf(r.id).id).level)):color.clone().multiplyScalar(i===0?.65:1);node.setColorAt(i,c);}node.instanceColor.needsUpdate=true;}
   node.position.set(...r.frame.offset);node.scale.setScalar(r.frame.scale);node.updateMatrix();}
  if(s.author)s.author.draw(s.nodes);
  if(s.tubes167)s.tubes167.bind(s.nodes,s.author.readPieces167);
  rootPose();
 }
 function syncColliders(rebase=false){const s=n();if(!s.naturalExit)return;
  const structural=ancestorColliders(s.window,ROOM_PARTS,{includeDescendants:true}),props=s.author?.colliders()??[],tubes=s.tubes167?.colliders()??[];
  const all=[...structural,...props,...tubes];
  gameRuntime.setScaleWindowColliders161(all,{rebase,replaceOwners:ROOM_PARTS.map(oid)});
  // Cache inventory at the existing synchronization boundary; no mesh scan per frame.
  const byRoom=Object.fromEntries([...collisionRoomIds191(s.window)].map(id=>[id,{structural:0,props:0,tubes:0}]));
  for(const [kind,entries] of [['structural',structural],['props',props],['tubes',tubes]])for(const c of entries){const id=String(c.id).split('|')[1];if(byRoom[id])byRoom[id][kind]++;}
  s.colliderAuditJ13d={total:all.length,structural:structural.length,props:props.length,tubes:tubes.length,byRoom};
 }
 function support(){const s=n();if(!s.naturalExit)return null;const p=gameRuntime.status(),g=floorSupport(s.window,p);if(g)return g;const child=s.window.neighbor('in');if(child&&p.grounded&&String(p.supportColliderId??'').startsWith(`scale161|${child}|`)&&Number.isFinite(p.body?.bounds?.min?.[1]))return {id:s.window.active,groundY:p.body.bounds.min[1],relativeScale:1,onChild:true};return null;}
 function status(){if(!state)return {ready:false};const s=n(),w=s.window,g=support(),physics=gameRuntime.status(),guided=freeScaleMarker170(physics);if(g)s.lastSupport=g.id;
 const targets=['in','out'].flatMap(direction=>{const id=w.neighbor(direction),free=freeScaleMarker180(physics);if(!id||!scaleAccess170(direction)||(!free&&s.naturalExit))return [];
  const onParent=s.naturalExit&&direction==='out'&&g?.id===id;

  const f=w.relative(id),marker=onParent?gameRuntime.status().position:direction==='in'?f.offset:[-2,.05,0];return [{window160:true,direction,sourceId:w.active,targetId:id,marker:free?.marker??marker,onParent,free170:!!free,guided180:!!guided}];});if(s.author&&guided)targets.push(...s.author.linkedTargets(targets).map(t=>({...t,free170:false})));if(s.target173&&!sandbox.getObject(s.target173))s.target173=null;if(s.target173&&guided){for(const t of targets.filter(t=>!t.linkId&&t.free170))targets.push({...t,linkId:'native173:'+s.target173});}return {scene163:s.author?.status()??null,ready:true,active:w.active,anchor:w.anchor,naturalExit:s.naturalExit,characterFrame:w.active,supportRoom:g?.id??null,lastSupportRoom:s.lastSupport??w.active,supportRelativeScale:g?.relativeScale??null,ancestorColliderCount:s.colliderAuditJ13d?.structural??0,colliderAuditJ13d:s.colliderAuditJ13d??null,physicalSupportRoomJ13d:(/^scale161\|(ms:[^|]+)\|/.exec(physics.supportColliderId??'')?.[1]??null),levels:w.records.map(r=>({id:r.id,scale:w.relative(r.id).scale})),targets,refills:w.refills,transfers:w.transfers,poolSize:s.nodes.size,boxes:s.nodes.size*PARTS.length,windowPoolAllocations:s.poolAllocations,windowRootUpdates:w.transfers,anchorAttached:!!s.mount.parent,lastRebaseMs:s.lastRebaseMs??null,lastRefillMs:s.lastRefillMs??null,needsRefill:w.needsRefill(),integrity191:s.integrity191??null};}
 function init({active,radius=4,naturalExit=false,authoring=false}={}){parse(active);if(state)throw Error('Janela já inicializada');if(authoring&&!naturalExit)throw Error('Autoria requer saída natural S1.61');if(naturalExit&&typeof gameRuntime.setScaleWindowColliders161!=='function')throw Error('Colisões multiescala não disponíveis');if(gameRuntime.status().state!=='running')throw Error('Jogo não iniciado');if(typeof renderer.attachRuntimeVisual!=='function'||typeof renderer.detachRuntimeVisual!=='function')throw Error('Camada visual nativa indisponível');
  // Only this canonical procedural prototype is supported; all levels share its immutable colliders.
  for(const p of ROOM_PARTS){const o=sandbox.getObject(oid(p));if(!o||o.geometry?.type!=='box'||o.game?.collisionMode!=='solid'||!o.position?.every((v,i)=>Math.abs(v-p.p[i])<1e-6)||!o.scale?.every((v,i)=>Math.abs(v*(o.geometry.size?.[i]??1)-p.size[i])<1e-6))throw Error('Colisor canônico divergente: '+oid(p));}
  const window=createScaleWindow({active,parent:parentOf,child:id=>childOf(id,5),edge:naturalExit?residentEdgeSpec:edgeSpec,radius,threshold:Math.min(3,radius-1)}),mount=new T.Group(),root=new T.Group(),geometry=new T.BoxGeometry(1,1,1),material=new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),nodes=new Map(),free=[];mount.add(root);
  const tmp=new T.Object3D();for(let j=0;j<window.records.length;j++){const batch=new T.InstancedMesh(geometry,material,PARTS.length);batch.frustumCulled=false;batch.castShadow=true;batch.receiveShadow=true;batch.matrixAutoUpdate=false;for(let i=0;i<PARTS.length;i++){tmp.position.set(...PARTS[i].p);tmp.scale.set(...PARTS[i].size);tmp.updateMatrix();batch.setMatrixAt(i,tmp.matrix);}batch.instanceMatrix.needsUpdate=true;root.add(batch);free.push(batch);}
  const attached=[];try{for(const p of ROOM_PARTS){const id=oid(p),visual=p.name==='floor'?mount:new T.Group();renderer.attachRuntimeVisual(id,visual,{layerId:LAYER,replaceBase:true,active:true});attached.push(id);}
   if(!mount.parent)throw Error('Âncora visual não materializada');mount.parent.updateWorldMatrix(true,false);const m=mount.parent.matrixWorld;if(Math.abs(m.determinant())<1e-12)throw Error('Âncora singular');mount.matrixAutoUpdate=false;mount.matrix.copy(m).invert();mount.updateMatrixWorld(true);
   if(authoring){material.map=makeGrainTexture(T);material.needsUpdate=true;}if(authoring)hideGrid(mount);
   state={protected173:new Set([String(gameRuntime.status().characterId),...ROOM_PARTS.map(oid)]),target173:null,window,mount,root,geometry,material,nodes,free,poolAllocations:window.records.length,naturalExit:!!naturalExit,lastSupport:active};if(authoring)state.author=createScene163({window,geometry,material,gameRuntime,getSupport:support,refreshVisual:()=>{state.author.draw(nodes);renderer.invalidateRender?.("scale-object-selection");},refresh:()=>{state.author.draw(nodes);state.tubes167?.bind(nodes,state.author.readPieces167);syncColliders();renderer.invalidateRender?.("scale-world-edit");}});if(authoring)state.tubes167=createResidentTubes167({window,parts:PARTS,pathTools,geometryRegistry,renderer,onCollisionChange:()=>syncColliders()});fill();syncColliders();return status();
  }catch(e){if(naturalExit)try{gameRuntime.setScaleWindowColliders161([]);}catch{}for(const id of attached)try{renderer.detachRuntimeVisual(id,LAYER);}catch{}geometry.dispose();material.map?.dispose();material.dispose();state=null;if(naturalExit)try{gameRuntime.refreshCollisionWorld();}catch(err){console.error("Falha ao restaurar colisões",err);}throw e;}
 }
 function assertEditable173(ids){const s=n(),all=objects(),byId=new Map(all.map(o=>[String(o.id),o]));for(const id of ids){const key=String(id);if(s.protected173.has(key))throw Error('Objeto estrutural do jogo protegido');for(const protectedId of s.protected173){let o=byId.get(protectedId),visited=new Set();while(o?.parentId!=null&&o.parentId!==''&&!visited.has(o.id)){visited.add(o.id);if(String(o.parentId)===key)throw Error('O grupo contém uma âncora do jogo');o=byId.get(String(o.parentId));}}}return true;}
 function target173(id){const s=n();if(id===null){s.target173=null;return {id:null};}assertEditable173([id]);const o=sandbox.getObject(id);if(!o)throw Error('Objeto nativo não localizado');s.target173=String(id);return {id:s.target173,name:o.name??id};}
 function jump({direction,sourceId,targetId,linkId,motion174,acceleration175}={}){const s=n(),w=s.window;if(!s.mount.parent)throw Error('Âncora visual perdida');if(sourceId!==w.active||w.neighbor(direction)!==targetId)throw Error(s.integrity191?.deferred?'Limite da janela: piso ancestral ainda necessário. Cresça ou encontre apoio próximo.':'Destino obsoleto ou não residente');if(!scaleAccess170(direction))throw Error('Mudança de escala não autorizada neste ambiente');const f=w.relative(targetId),out=direction==='out',g=support(),free=freeScaleMarker170(gameRuntime.status());const onParent=s.naturalExit&&out&&g?.id===targetId;
  // Prevalidate the exact native coordinate change before arming a physical jump.
  const freeLocal191=motion174==="local"&&!linkId;
  const preview=(contact={})=>previewWindow191(w,targetId,freeLocal191?requiredRooms191(w,ROOM_PARTS,{...gameRuntime.status(),...contact}):new Set());
  try{planRebase173(objects(),s.protected173,f);preview();}catch(e){s.integrity191={reason:String(e.message||e),deferred:false};throw e;}
  const rebase=(contact={})=>{const t=performance.now(),old=windowSnapshot191(w);let staged,transforms;
   try{transforms=planRebase173(objects(),s.protected173,f);staged=preview(contact);}catch(e){s.integrity191={reason:String(e.message||e),deferred:false};throw e;}
   installWindow191(w,staged.next);
   try{if(w.records!==old.records)fill();else rootPose();syncColliders(true);if(transforms.length&&!sandbox.dispatch({type:'selection.transform',transforms}))throw Error('Rebase dos objetos nativos não confirmado');if(!freeLocal191)s.lastSupport=targetId;}
   catch(e){installWindow191(w,old);try{fill();syncColliders(true);}catch(err){gameRuntime.haltScale191?.('Falha ao restaurar janela: '+String(err.message||err));console.error(err);}s.integrity191={reason:String(e.message||e),deferred:false};throw e;}
   s.integrity191={deferred:staged.deferred,reason:staged.deferred?'Reabastecimento adiado: piso ancestral preservado':null};s.lastRebaseMs=performance.now()-t;};
  if(motion174==="local"&&!linkId){
   if(!freeScaleMarker180(gameRuntime.status()))throw Error('Personagem ou referencial indisponível');
   return gameRuntime.armLocalScale174({direction,frame:f,targetId,visualFactory,acceleration175},rebase);
  }
  if(!free)throw Error('Aguarde o personagem estar apoiado');
  const slot=out?parentOf(w.active).slot:null,p=gameRuntime.status().position;
  let local=onParent?safeGrowLocal(f,p,w.edge(slot).position[0]):out?[w.edge(slot).position[0],0,1.6]:[0,0,0];
  const targeted=String(linkId??'').startsWith('native173:');
  if(targeted){const id=String(linkId).slice('native173:'.length),o=sandbox.getObject(id),g=gameRuntime.status();if(id!==s.target173||!o||['sensor','none'].includes(String(o.game?.collisionMode??'solid').toLowerCase()))throw Error('Alvo inválido ou não sólido');const point=landing173(renderer.readGameCollisionWorld(g.characterId).colliders,id,g.body?.bounds,out?10:.1);local=point.map((x,i)=>(x-f.offset[i])/f.scale);}
  const target=mapPoint(f,local),marker=linkId&&!targeted?s.author?.linkMarker({linkId,direction,targetId,sourceId}):free.marker,groundY=free.groundY;if(!marker||Math.hypot(p[0]-marker[0],p[2]-marker[2])>2.5)throw Error('Aproxime-se do vínculo de escala');
  return gameRuntime.armScaleWindow160({target,marker,ratio:out?10:.1,destinationOffset:local,groundY,targetId,visualFactory,lockSteer173:targeted},rebase);
 }
 function maintain(){const s=n(),j=gameRuntime.scaleJumpStatus157();if(!['inativo','transferido','cancelado'].includes(j.phase))return status();if(s.window.needsRefill()){
  const t=performance.now(),w=s.window,old=windowSnapshot191(w);let staged;
  try{staged=previewWindow191(w,null,requiredRooms191(w,ROOM_PARTS,gameRuntime.status()));}catch(e){s.integrity191={deferred:true,reason:String(e.message||e)};return status();}
  if(staged.deferred){s.integrity191={deferred:true,reason:'Reabastecimento adiado: piso ancestral preservado'};return status();}
  installWindow191(w,staged.next);try{fill();syncColliders();}catch(e){installWindow191(w,old);try{fill();syncColliders();}catch(err){gameRuntime.haltScale191?.('Falha ao restaurar janela: '+String(err.message||err));console.error(err);}s.integrity191={deferred:true,reason:String(e.message||e)};throw e;}
  s.integrity191={deferred:false,reason:null};s.lastRefillMs=performance.now()-t;
 }return status();}
 function sceneCommand(args={}){const s=n();if(!s.author)throw Error('Ative scene163=1');const tubes=s.tubes167;if(args.op==='take'){const info=s.author.command({op:'list',target:args.target});if(tubes.snapshot().some(x=>x.room===info.room&&x.kind==='prop'&&x.target===args.id))throw Error('Transporte de objeto com desenho ainda não suportado');}if(args.op==='save')return {...s.author.command(args),strokes167:tubes.snapshot()};if(args.op==='load'){const next=tubes.validate(args.data?.strokes167??[]),before=s.author.command({op:'save'}),old=tubes.snapshot();try{const result=s.author.command(args);tubes.replace(next);return result;}catch(e){try{s.author.command({op:'load',data:before});tubes.replace(old);}catch(err){console.error('Falha ao restaurar traços',err);}throw e;}}return s.author.command(args);}
 function faceAdapter167(){return n().tubes167;}
 function frame179(id){if(!state||!state.window.records.some(r=>r.id===id))return null;return state.window.relative(id);}
 return {init,jump,maintain,status,sceneCommand,faceAdapter167,target173,assertEditable173,frame179};
}
