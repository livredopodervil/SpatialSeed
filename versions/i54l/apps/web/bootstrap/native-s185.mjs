import * as T from 'three';
import {Sandbox} from '../../../packages/core/src/Sandbox.js';
import {Region} from '../../../packages/core/src/Region.js';
import {boxRegionReducer} from '../../../packages/region-box/src/reducer.js';
import {makeNativeAdapter} from './domains182/adapter.mjs';
import {ANCHOR,anchorRecord,project,GameDomains182} from './domains182/domain-game-s182.mjs';
import {RoomAvatar183,anchorFrame183} from './domains182/avatar-domain-s183.mjs';
import {exteriorShell184,activateResident184,entryDimensions184} from './domains182/physical-shell-s184.mjs';
import {centerOf,frameFor,entry185,exitReady185} from "./domains182/boundary-s185.mjs";
const make=makeNativeAdapter(Sandbox,Region,boxRegionReducer),LAYER='gamebras-domains-s182';
export function installDomains182({renderer,sandbox,reader,gameRuntime,readWindow,readFrame,authority}){
 let session=null,avatar=null,handle=null,mesh=null,mount=null,geo=null,mat=null,origin=null,error=null,visible=false;const temp=new T.Object3D(),m=new T.Matrix4(),inverse=new T.Matrix4(),color=new T.Color();
 function release(){if(handle)renderer.detachRuntimeVisual(handle);handle=null;mesh?.removeFromParent();mount=null;mesh?.dispose?.();mesh=null;geo?.dispose();geo=null;mat?.dispose();mat=null;visible=false;}
 function attach(){if(handle)return;geo=new T.BoxGeometry(1,1,1);mat=new T.MeshBasicMaterial({color:0xffffff});mesh=new T.InstancedMesh(geo,mat,512);mesh.count=0;mesh.frustumCulled=false;mount=new T.Group();mount.matrixAutoUpdate=false;mount.add(mesh);try{handle=renderer.attachRuntimeVisual(ANCHOR,mount,{layerId:LAYER,replaceBase:true,active:true});visible=true;}catch(e){release();throw e;}}
 function draw(){const a=reader.getObjectWorldMatrix(ANCHOR);if(!a||!mount?.parent)throw Error('Âncora visual indisponível');mount.parent.updateWorldMatrix(true,false);inverse.copy(mount.parent.matrixWorld).invert();mount.matrix.multiplyMatrices(inverse,m.fromArray(a));mount.updateMatrixWorld(true);const records=project(session.r);if(records.length>512)throw Error('Capacidade de projeção excedida');for(let i=0;i<records.length;i++){const r=records[i];temp.position.set(...r.position);temp.rotation.set(0,0,r.angle);temp.scale.set(...r.scale);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,color.set(r.color));}mesh.count=records.length;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;renderer.invalidateRender?.('domains-s182');}
 const readAnchor=()=>anchorFrame183(reader.getObjectWorldMatrix(ANCHOR));
 function leave(){const previous=avatar;avatar=null;if(previous&&gameRuntime.domainAvatar183===previous)gameRuntime.leaveDomain183();}
 let demand=null,shellKey=null,shell=null,shellError=null;
 function shellProvider(){if(!session||!reader.getObject(ANCHOR))return null;const matrix=reader.getObjectWorldMatrix(ANCHOR);if(!matrix)return null;const key=Array.from(matrix).join(",");if(key!==shellKey){try{shell=exteriorShell184(session.r,matrix);shellError=null;}catch(e){shell=null;shellError=String(e.message||e);}shellKey=key;}return shell;}
 gameRuntime.setDomainShell184(shellProvider);
 function startDemand(){if(demand===null)demand=renderer.acquireFrameDemand("domains184");}
 function stopDemand(){if(demand!==null)renderer.releaseFrameDemand(demand);demand=null;shellKey=null;shell=null;}
 let pending=0,previous185=null,passage185='Caminhe pela frente aberta',cooldown185=0;
 function makeAvatar185(p,id,entry){const r=session.r,old=r.current,b=p.body.bounds;const next=new RoomAvatar183({id:p.characterId,height:b.max[1]-b.min[1],width:b.max[0]-b.min[0],depth:b.max[2]-b.min[2],readRoom:()=>({r,domain:r.world.domain(r.current)}),readAnchor});
  r.current=id;try{entryDimensions184(next,p.velocity);if(entry){next.position=[...entry.position];next.fit();next.openFront185=true;}gameRuntime.enterDomain183(next);avatar=next;r.world.focus=id;r.transfers++;passage185='Entrada natural em '+id;}catch(e){r.current=old;throw e;}}
 function passageStep185(dt){cooldown185=Math.max(0,cooldown185-Math.max(0,dt));if(gameRuntime.state!=='running'){previous185=null;return;}
  if(avatar){previous185=null;if(exitReady185(avatar)){try{gameRuntime.exitDomain185();avatar=null;session.r.transfers++;passage185='Saída natural ao exterior';cooldown185=.35;}catch(e){avatar.position[2]=avatar.limits()[2];avatar.velocity[2]=0;passage185=String(e.message||e);cooldown185=.35;}}else if(avatar.openFront185&&avatar.position[2]>=avatar.limits()[2]-.03&&Math.abs(avatar.pose().scale-1)>1e-7)passage185='Saída: volte ao tamanho de entrada (rebase exterior pendente)';return;}
  const p=gameRuntime.status(),w=readWindow(),b=p.body?.bounds;if(!b||!w.ready||!['inativo','transferido','cancelado'].includes(gameRuntime.scaleJumpStatus157().phase)){previous185=null;return;}
  const center=centerOf(b),matrix=reader.getObjectWorldMatrix(ANCHOR),key=w.active+'|'+Array.from(matrix??[]).join(',');const prev=previous185;previous185={center,key};if(!prev||prev.key!==key||cooldown185>0)return;
  const a=readAnchor(),r=session.r;for(const id of r.pairs.get('root')){const hit=entry185({previous:prev.center,current:center,bounds:b,frame:frameFor(r,id,a),domain:r.world.domain(id)});if(hit){try{makeAvatar185(p,id,hit);previous185=null;}catch(e){passage185=String(e.message||e);cooldown185=.35;}break;}}
 }
 function frame({deltaSeconds=0}={}){if(!session||error)return;try{if(avatar&&gameRuntime.domainAvatar183!==avatar)avatar=null;if(!reader.getObject(ANCHOR)){leave();release();stopDemand();session=null;origin=null;error='Âncora removida; experimento encerrado.';return;}const running=gameRuntime.state==='running';
 // Visibility follows the native anchor, NOT the streaming window or scale phase.
 authority();if(!handle){try{attach();pending=0;}catch(e){if(++pending>120)throw e;return;}}if(!mount?.parent?.parent){release();attach();}activateResident184(session.r);session.step(deltaSeconds,true);passageStep185(deltaSeconds);draw();
 }catch(e){leave();error=String(e.message||e);session.paused=true;release();stopDemand();console.error('S183',e);}}
 const unsub=renderer.subscribeFrame(frame);
 function status(){let physicalScale185=null;try{physicalScale185=avatar?.pose().scale??null;}catch{}return {exists:!!session,anchorExists:!!reader.getObject(ANCHOR),origin,observer:readWindow().active??null,visible,error,shellColliders:shellProvider()?.length??0,shellError,...(session?.status()??{}),avatar:avatar?.id??null,avatarDomain:avatar?session.r.current:null,avatarScale:avatar?.factor??null,physicalScale185,passage185,simulators185:session?[...session.r.world.domains.values()].filter(d=>d.parent).map(d=>({id:d.id,mode:d.mode,clock:d.clock,index:d.index,gravity:d.gravity,rate:d.rate})):[],agentCount:avatar?1:0};}
 function run(args={}){authority();const {op}=args;if(op==='create'){if(session||reader.getObject(ANCHOR))throw Error('Já existe uma âncora S182. Remova a anterior antes de criar.');const w=readWindow(),p=gameRuntime.status();if(!w.ready||p.state!=='running'||!['inativo','transferido','cancelado'].includes(gameRuntime.scaleJumpStatus157().phase))throw Error('Inicie o jogo e aguarde o fim da transição');const c=centerOf(p.body.bounds),pos=[c[0]+3,p.body.bounds.min[1]+1.4775,c[2]-5];const next=new GameDomains182(make,{externalAvatar:true});if(!sandbox.dispatch({type:'selection.duplicate',objects:[anchorRecord(pos)],source:'domains-s182'}))throw Error('Criação da âncora recusada');session=next;startDemand();origin=w.active;error=null;pending=0;previous185=null;passage185="Caminhe pela frente aberta";renderer.invalidateRender?.('domains-create-s182');return status();}
 if(op==='remove'){if(avatar)throw Error('Saia da caixa antes de remover');leave();const o=reader.getObject(ANCHOR);if(o){const ids=reader.getObjectDescendantIds([ANCHOR],{includeRoots:true});if(ids.some(id=>id!==ANCHOR))throw Error('A âncora contém filhos do usuário; remova manualmente');if(!sandbox.dispatch({type:'selection.delete',ids:[ANCHOR],source:'domains-s182'}))throw Error('Remoção recusada');}release();stopDemand();session=null;origin=null;error=null;previous185=null;return status();}
 if(!session)throw Error('Crie as caixas primeiro');if(error)throw Error(error);
 if(op==='enter'){if(avatar)throw Error('Personagem já está dentro');const p=gameRuntime.status(),b=p.body?.bounds;if(!b||p.state!=='running')throw Error('Inicie o personagem');readAnchor();const next=new RoomAvatar183({id:p.characterId,height:b.max[1]-b.min[1],width:b.max[0]-b.min[0],depth:b.max[2]-b.min[2],readRoom:()=>({r:session.r,domain:session.r.world.domain(session.r.current)}),readAnchor});entryDimensions184(next,p.velocity);gameRuntime.enterDomain183(next);avatar=next;}
 else if(op==='exit'){if(avatar?.openFront185)throw Error('Saia caminhando pela abertura');leave();}
 else if(op==='resize'){if(!avatar)throw Error('Personagem fora das caixas');avatar.resize(args.direction,args.acceleration);}
 else if(['peer','descend','ascend'].includes(op)){if(!avatar)throw Error('Entre com o personagem primeiro');if(avatar.openFront185)throw Error('Portal experimental desativado durante travessia natural');session.command(args);avatar.portal();}
 else {session.command(args);if(op==='rotate'&&avatar){avatar.grounded=false;avatar.fit();}}
 renderer.invalidateRender?.('domains-command-s183');return status();}
 return {run,status,dispose(){unsub();leave();release();stopDemand();session=null;gameRuntime.setDomainShell184(null);}};
}
