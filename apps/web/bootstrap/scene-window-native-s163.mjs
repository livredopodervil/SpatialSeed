import * as T from 'three';
import {SceneObjects163,MAX_PARTS,pieces,objectColliders,worldObject,normalize} from '../../../packages/spatial-frames/src/scene-objects-s163.mjs';
export function createScene163({window:w,geometry,material,gameRuntime,getSupport,refresh}){
 const store=new SceneObjects163(),slots=new WeakMap(),tmp=new T.Object3D();let allocations=0;
 function draw(nodes){for(const [room,node] of nodes){let batch=slots.get(node);if(!batch){batch=new T.InstancedMesh(geometry,material,MAX_PARTS);batch.frustumCulled=false;node.add(batch);slots.set(node,batch);allocations++;}const objects=store.room(room),signature=room+JSON.stringify(objects);if(batch.userData.sceneSignature163===signature)continue;batch.userData.sceneSignature163=signature;let i=0;for(const o of objects)for(const p of pieces(o)){tmp.position.set(...p.position);tmp.rotation.set(0,p.yaw,0);tmp.scale.set(...p.size);tmp.updateMatrix();batch.setMatrixAt(i,tmp.matrix);batch.setColorAt(i,new T.Color(p.color));i++;}batch.count=i;batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true;}}
 function colliders(){return w.records.slice(0,w.index+1).flatMap(r=>store.room(r.id).flatMap(o=>objectColliders(r.id,o,w.relative(r.id))));}
 function support(){const g=getSupport();if(g)return g;const p=gameRuntime.status();if(!p.grounded)return null;const m=/^scale161\|(ms:[^|]+)\|prop-/.exec(p.supportColliderId??'');if(!m||!w.records.some(r=>r.id===m[1]))return null;const f=w.relative(m[1]);return {id:m[1],groundY:f.offset[1],relativeScale:f.scale,onProp:true};}
 function nearby(){const g=support(),p=gameRuntime.status();if(!g||!p.position)return [];return store.room(g.id).filter(o=>{const q=worldObject(o,w.relative(g.id));return Math.hypot(q.position[0]-p.position[0],q.position[2]-p.position[2])<=2.5&&Math.abs(q.position[1]-p.position[1])<=2.5&&Math.max(...q.size)<=2.5&&!o.link;}).map(o=>({id:o.id,kind:o.kind}));}
 function linkedTargets(base){const g=support();if(g?.id!==w.active||g.onProp)return [];return store.room(g.id).flatMap(o=>{const b=base.find(t=>t.direction===o.link?.direction&&t.targetId===o.link.targetId);return b?[{...b,marker:[...o.position],linkId:o.id}]:[];});}
 function linkMarker({linkId,direction,targetId,sourceId}){const g=support(),o=store.room(w.active).find(o=>o.id===linkId);if(g?.id!==w.active||g.onProp||sourceId!==w.active||!o||o.link?.direction!==direction||o.link.targetId!==targetId)throw Error('Vínculo de escala obsoleto');return [...o.position];}
 function status(){const g=support();return {enabled:true,room:g?.id??w.active,held:store.held?.object.id??null,nearby:nearby(),editedRooms:store.edits.size,propPools:allocations};}
 function command(a={}){const op=a.op??'list',g=support(),room=g?.id??w.active;const p=gameRuntime.status();if(op==='list')return {room,objects:store.room(room),...status()};if(op==='save')return store.snapshot(w.active);if(!['inativo','transferido','cancelado'].includes(gameRuntime.scaleJumpStatus157().phase)||p.state!=='running'||!g)throw Error('Edite com o personagem no chão e fora de transição');
 const before=store.snapshot(w.active);let result;
 try{switch(op){
 case 'create':result=store.create(room,{id:a.id,kind:a.kind,position:a.position,size:a.size,yaw:a.yaw??0,color:a.color??'#a78965',solid:a.solid??false,link:null});break;
 case 'move':result=store.change(room,a.id,o=>({...o,position:o.position.map((v,i)=>v+Number(a.delta?.[i]))}));break;
 case 'position':result=store.change(room,a.id,o=>({...o,position:a.position}));break;
 case 'scale':result=store.change(room,a.id,o=>({...o,size:o.size.map((v,i)=>v*Number(a.factors?.[i]))}));break;
 case 'rotate':result=store.change(room,a.id,o=>({...o,yaw:o.yaw+Number(a.degrees)}));break;
 case 'color':result=store.change(room,a.id,o=>({...o,color:a.color}));break;
 case 'solid':result=store.change(room,a.id,o=>({...o,solid:a.solid}));break;
 case 'delete':result=store.change(room,a.id,()=>null);break;
 case 'link':{if(room!==w.active||!['in','out'].includes(a.direction))throw Error('Vínculo requer a sala do referencial ativo');const dest=w.neighbor(a.direction);if(!dest)throw Error('Destino não residente');result=store.change(room,a.id,o=>({...o,link:{direction:a.direction,targetId:dest}}));break;}
 case 'unlink':result=store.change(room,a.id,o=>({...o,link:null}));break;
 case 'take':result=store.take(room,a.id,w.relative(room),p.position);break;
 case 'drop':result=store.drop(room,w.relative(room),p.position,g.groundY);break;
 case 'load':store.load(a.data,w.active);result='Cena restaurada';break;
 default:throw Error('Operação desconhecida: '+op);
 }
 // Do not insert solids into the avatar, even when loading a file.
 const b=p.body?.bounds;if(b){const overlap=c=>[0,1,2].every(i=>c.broadBounds.min[i]<b.max[i]-.025&&c.broadBounds.max[i]>b.min[i]+.025);if(colliders().some(overlap))throw Error('Objeto sólido intersecta o personagem');}
 refresh();return {result,...status()};
 }catch(e){store.load(before,w.active);try{refresh();}catch(err){console.error('Falha ao restaurar cena',err);}throw e;}}
 return {draw,colliders,status,linkedTargets,linkMarker,command};
}
