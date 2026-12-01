import * as T from 'three';
import {placeNear166} from '../../../packages/spatial-frames/src/edit-placement-s166.mjs';
import {extent} from '../../../packages/spatial-frames/src/scene-objects-s163.mjs';
import {cityObjects} from '../../../packages/spatial-frames/src/world-package-s165.mjs';
import {SceneObjects163,MAX_PARTS,pieces,objectColliders,worldObject,normalize} from '../../../packages/spatial-frames/src/scene-objects-s163.mjs';
export function createScene163({window:w,geometry,material,gameRuntime,getSupport,refresh,refreshVisual=refresh}){
 const store=new SceneObjects163(),slots=new WeakMap(),tmp=new T.Object3D();let allocations=0,selection=null,drawNodes=null;
 const outline=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xffff66,wireframe:true,depthTest:true}));outline.name='gb-selection166';outline.visible=false;outline.frustumCulled=false;
 function selected(g){if(!selection||!g||selection.room!==g.id||!w.records.some(r=>r.id===selection.room)||!store.room(selection.room).some(o=>o.id===selection.id))return null;return store.room(selection.room).find(o=>o.id===selection.id);}
 function highlight(nodes=drawNodes){const o=selected(support());const node=o&&nodes?.get(selection.room);if(!node){outline.visible=false;outline.removeFromParent();return;}if(outline.parent!==node)node.add(outline);outline.position.set(o.position[0],o.position[1]+o.size[1]/2,o.position[2]);outline.rotation.set(0,o.yaw*Math.PI/180,0);outline.scale.set(...o.size.map(v=>v*1.025));outline.visible=true;}
 function editable(g,p){if(!g||!p.position)return [];const f=w.relative(g.id);return store.room(g.id).map(o=>{const q=worldObject(o,f),[x,y,z]=extent(q);const d=Math.hypot(Math.max(0,Math.abs(p.position[0]-q.position[0])-x),Math.max(0,Math.abs(p.position[2]-q.position[2])-z),Math.max(0,q.position[1]-p.position[1],p.position[1]-q.position[1]-y));return {id:o.id,kind:o.kind,distance:d};}).filter(o=>o.distance<=3).sort((a,b)=>a.distance-b.distance).map(({id,kind})=>({id,kind}));}
 function readPieces167(room){return store.room(room).flatMap(o=>pieces(o).map((p,i)=>({...p,kind:'prop',target:o.id,piece:i})));}
 function draw(nodes){drawNodes=nodes;for(const [room,node] of nodes){let batch=slots.get(node);if(!batch){batch=new T.InstancedMesh(geometry,material,MAX_PARTS);batch.frustumCulled=false;batch.castShadow=true;batch.receiveShadow=true;node.add(batch);slots.set(node,batch);allocations++;}const objects=store.room(room),signature=room+JSON.stringify(objects);if(batch.userData.sceneSignature163===signature)continue;batch.userData.sceneSignature163=signature;let i=0;for(const o of objects)for(const p of pieces(o)){tmp.position.set(...p.position);tmp.rotation.set(0,p.yaw,0);tmp.scale.set(...p.size);tmp.updateMatrix();batch.setMatrixAt(i,tmp.matrix);batch.setColorAt(i,new T.Color(p.color));i++;}batch.count=i;batch.userData.gbProps167=readPieces167(room);batch.computeBoundingSphere();batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true;}highlight(nodes);}
 function colliders(){return w.records.flatMap(r=>store.room(r.id).flatMap(o=>objectColliders(r.id,o,w.relative(r.id))));}
 function support(){const g=getSupport();if(g)return g;const p=gameRuntime.status();if(!p.grounded)return null;const m=/^scale161\|(ms:[^|]+)\|(?:prop-|tube-)/.exec(p.supportColliderId??'');if(!m||!w.records.some(r=>r.id===m[1]))return null;const f=w.relative(m[1]);return {id:m[1],groundY:f.offset[1],relativeScale:f.scale,onProp:true};}
 function nearby(){const g=support(),p=gameRuntime.status();if(!g||!p.position)return [];return store.room(g.id).filter(o=>{const q=worldObject(o,w.relative(g.id));return Math.hypot(q.position[0]-p.position[0],q.position[2]-p.position[2])<=2.5&&Math.abs(q.position[1]-p.position[1])<=2.5&&Math.max(...q.size)<=2.5&&!o.link;}).map(o=>({id:o.id,kind:o.kind}));}
 function linkedTargets(base){const g=support();if(g?.id!==w.active||g.onProp)return [];return store.room(g.id).flatMap(o=>{const b=base.find(t=>t.direction===o.link?.direction&&t.targetId===o.link.targetId);return b?[{...b,marker:[...o.position],linkId:o.id}]:[];});}
 function linkMarker({linkId,direction,targetId,sourceId}){const g=support(),o=store.room(w.active).find(o=>o.id===linkId);if(g?.id!==w.active||g.onProp||sourceId!==w.active||!o||o.link?.direction!==direction||o.link.targetId!==targetId)throw Error('Vínculo de escala obsoleto');return [...o.position];}
 function status(){const g=support(),p=gameRuntime.status(),o=selected(g);if(selection&&!o&&g){selection=null;highlight();}const canEdit=!!g&&p.state==='running'&&['inativo','transferido','cancelado'].includes(gameRuntime.scaleJumpStatus157().phase);if(!canEdit)outline.visible=false;else if(o)outline.visible=true;return {enabled:true,canEdit,selected:canEdit&&o?{id:o.id,kind:o.kind,room:g.id}:null,editable:canEdit?editable(g,p):[],room:g?.id??w.active,held:store.held?.object.id??null,nearby:nearby(),editedRooms:store.edits.size,propPools:allocations};}
 function command(a={}){const op=a.op??'list',g=support(),room=a.target==='parent'?w.neighbor('out'):a.target==='child'?w.neighbor('in'):a.target==='active'?w.active:g?.id??w.active;if(!room||!w.records.some(r=>r.id===room))throw Error('Ambiente não residente');const p=gameRuntime.status();if(op==='list')return {...status(),room,objects:store.room(room),package:store.packages[room]??null};if(op==='save')return store.snapshot(w.active);if(!['inativo','transferido','cancelado'].includes(gameRuntime.scaleJumpStatus157().phase)||p.state!=='running'||!g)throw Error('Edite com o personagem no chão e fora de transição');
 if(a.room!==undefined&&a.room!==room)throw Error('Seleção pertence a outro ambiente');
 if(op==='select'){if(!editable(g,p).some(o=>o.id===a.id))throw Error('Aproxime-se do objeto');selection={id:a.id,room};refreshVisual();return {result:'Selecionado',...status()};}
 if(op==='deselect'){selection=null;refreshVisual();return {result:'Edição encerrada',...status()};}
 if(a.selected===true&&(!selected(g)||selection.id!==a.id))throw Error('Selecione novamente um objeto próximo');
 const before=store.snapshot(w.active),previousSelection=selection;let result;
 try{switch(op){
 case 'create-near':{const object=placeNear166({kind:a.kind,objects:store.room(room),frame:w.relative(room),player:p.position,body:p.body?.bounds});result=store.create(room,object);selection={id:object.id,room};break;}
 case 'create':result=store.create(room,{id:a.id,kind:a.kind,position:a.position,size:a.size,yaw:a.yaw??0,color:a.color??'#a78965',solid:a.solid??true,link:null});break;
 case 'city':{result=store.commit(room,cityObjects());delete store.packages[room];break;}
 case 'package':{const data=store.snapshot(w.active);for(const [key,value] of Object.entries(a.rooms??{})){if(!w.records.some(r=>r.id===key))throw Error('Pacote fora da janela residente: '+key);data.rooms[key]=value;}for(const [key,value] of Object.entries(a.packages??{})){if(!Object.hasOwn(a.rooms??{},key))throw Error('Metadados sem sala');data.packages[key]=value;}store.load(data,w.active);result='Pacote aplicado';break;}
 case 'move':result=store.change(room,a.id,o=>({...o,position:o.position.map((v,i)=>v+Number(a.delta?.[i]))}));break;
 case 'position':result=store.change(room,a.id,o=>({...o,position:a.position}));break;
 case 'scale':result=store.change(room,a.id,o=>({...o,size:o.size.map((v,i)=>v*Number(a.factors?.[i]))}));break;
 case 'rotate':result=store.change(room,a.id,o=>({...o,yaw:o.yaw+Number(a.degrees)}));break;
 case 'color':result=store.change(room,a.id,o=>({...o,color:a.color}));break;
 case 'solid':result=store.change(room,a.id,o=>({...o,solid:a.solid}));break;
 case 'delete':result=store.change(room,a.id,()=>null);break;
 case 'link':{if(room!==w.active||g.id!==w.active||!['in','out'].includes(a.direction))throw Error('Vínculo requer a sala do referencial ativo');const dest=w.neighbor(a.direction);if(!dest)throw Error('Destino não residente');result=store.change(room,a.id,o=>({...o,link:{direction:a.direction,targetId:dest}}));break;}
 case 'unlink':result=store.change(room,a.id,o=>({...o,link:null}));break;
 case 'take':if(room!==g.id)throw Error('Só é possível pegar na sala de apoio');result=store.take(room,a.id,w.relative(room),p.position);break;
 case 'drop':if(room!==g.id)throw Error('Só é possível soltar na sala de apoio');result=store.drop(room,w.relative(room),p.position,g.groundY);break;
 case 'load':store.load(a.data,w.active);result='Cena restaurada';break;
 default:throw Error('Operação desconhecida: '+op);
 }
 // Do not insert solids into the avatar, even when loading a file.
 const b=p.body?.bounds;if(b){const overlap=c=>[0,1,2].every(i=>c.broadBounds.min[i]<b.max[i]-.025&&c.broadBounds.max[i]>b.min[i]+.025);if(colliders().some(overlap))throw Error('Objeto sólido intersecta o personagem');}
 if(selection&&!store.room(selection.room).some(o=>o.id===selection.id))selection=null;refresh();return {result,...status()};
 }catch(e){selection=previousSelection;store.load(before,w.active);try{refresh();}catch(err){console.error('Falha ao restaurar cena',err);}throw e;}}
 return {draw,colliders,status,linkedTargets,linkMarker,command,readPieces167};
}
