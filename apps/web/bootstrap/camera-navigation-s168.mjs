import {zoom190} from "../../../packages/game-runtime/src/avatar-policy-s190.mjs";
import * as T from 'three';
export function createGameCameraNavigation168({renderer,gameRuntime,cameraController,doc=document}){
 let mode='personagem',last=null;const touches=new Map(),win=doc.defaultView,canvas=renderer.renderer?.domElement??doc.getElementById('world');
 function clear(){touches.clear();last=null;}
 function set({mode:next}={}){
  if(next==='status')return {mode};if(!['personagem','orbita','pan','zoom','nativo'].includes(next))throw Error('Modo de câmera desconhecido');
  if(gameRuntime.status().state!=='running'||!canvas)throw Error('Jogo/canvas indisponível');if(doc.getElementById('gb-tube167'))throw Error('Conclua o desenho antes de mudar a câmera');
  if(!['inativo','transferido','cancelado'].includes(gameRuntime.scaleJumpStatus157().phase))throw Error('Aguarde o fim do salto');
  const previous=mode;gameRuntime.setFreeCamera168(next!=='personagem');try{if(next==='nativo'&&previous!=='nativo')renderer.setRuntimePresentationMode('authoring');else if(previous==='nativo'&&next!=='nativo')renderer.setRuntimePresentationMode('game');}catch(e){gameRuntime.setFreeCamera168(previous!=='personagem');throw e;}mode=next;clear();doc.body.dataset.gbCamera168=mode;doc.dispatchEvent(new win.Event('gb-reset-input172'));renderer.invalidateRender?.('game-camera168');return {mode};
 }
 function active(){if(gameRuntime.status().state!=='running'){if(mode!=='personagem'){mode='personagem';clear();delete doc.body.dataset.gbCamera168;}return false;}return mode!=='nativo'&&!doc.getElementById('gb-tube167');}
 function stop(e){e.preventDefault();e.stopImmediatePropagation();}
 function pose(){const s=cameraController.snapshot();return {eye:new T.Vector3(...s.position),target:new T.Vector3(...s.target)};}
 function publish(eye,target){cameraController.execute('viewer.camera.look-at',{position:eye.toArray(),target:target.toArray()});renderer.invalidateRender?.('game-camera168');}
 function apply(dx,dy,factor=1){if(mode==='personagem'){if(factor!==1){const distance=gameRuntime.status().camera.distance;gameRuntime.configure({camera:{distance:zoom190(distance,factor)}});}else gameRuntime.setInput({lookYawDelta:-dx*.004,lookPitchDelta:dy*.004});return;}const {eye,target}=pose();const delta=eye.clone().sub(target),d=delta.length();if(!(d>1e-7))return;if(factor!==1||mode==='zoom'){delta.multiplyScalar(Math.max(.02,Math.min(100, factor!==1?factor:Math.exp(dy*.009))));eye.copy(target).add(delta);}else if(mode==='orbita'){const sph=new T.Spherical().setFromVector3(delta);sph.theta-=dx*.006;sph.phi=Math.max(.03,Math.min(Math.PI-.03,sph.phi-dy*.006));eye.copy(target).add(new T.Vector3().setFromSpherical(sph));}else if(mode==='pan'){const q=renderer.camera.quaternion,px=d*.0025;const v=new T.Vector3(-dx*px,dy*px,0).applyQuaternion(q);eye.add(v);target.add(v);}publish(eye,target);}
 function point(e){return {x:e.clientX,y:e.clientY};}
 function measure(){const a=[...touches.values()];return a.length===1?{...a[0],d:0}:a.length===2?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}:null;}
 function down(e){if(!active()||e.target!==canvas||e.button!==0)return;stop(e);touches.set(e.pointerId,point(e));last=measure();try{canvas.setPointerCapture(e.pointerId);}catch{}}
 function move(e){if(!touches.has(e.pointerId))return;stop(e);if(!active()){clear();return;}touches.set(e.pointerId,point(e));const p=measure();if(last&&p)try{if(p.d>0&&last.d>0)apply(0,0,last.d/p.d);else if(!p.d&&!last.d)apply(p.x-last.x,p.y-last.y);}catch(err){console.error('Câmera S1.68',err);clear();}last=p;}
 function end(e){if(!touches.has(e.pointerId))return;stop(e);touches.delete(e.pointerId);last=measure();}
 function wheel(e){if(!active()||e.target!==canvas)return;stop(e);try{apply(0,0,Math.exp(Math.max(-100,Math.min(100,e.deltaY))*.004));}catch(err){console.error('Zoom S1.68',err);}}
 win.addEventListener('pointerdown',down,true);win.addEventListener('pointermove',move,true);win.addEventListener('pointerup',end,true);win.addEventListener('pointercancel',end,true);win.addEventListener('wheel',wheel,{capture:true,passive:false});win.addEventListener('blur',clear);
 return {set,dispose(){clear();win.removeEventListener('pointerdown',down,true);win.removeEventListener('pointermove',move,true);win.removeEventListener('pointerup',end,true);win.removeEventListener('pointercancel',end,true);win.removeEventListener('wheel',wheel,true);win.removeEventListener('blur',clear);}};
}
