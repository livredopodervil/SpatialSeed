import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {ROOT,isScale,parse,parentOf,roomHref} from '../multiscale-model.mjs';
import {depthFrames,largerFrame,canonical,ROOM_PARTS,project,unproject} from '../scale-visual-core.mjs';
import {jumpPose,clipWeights,TAKEOFF,TOUCHDOWN} from './jump-pose.mjs';
const $=id=>document.getElementById(id),view=$('viewport'),error=$('err');
const fail=e=>{error.textContent=String(e?.message||e);$('in').disabled=$('out').disabled=true;console.error(e)};
window.addEventListener('error',e=>fail(e.message));window.addEventListener('unhandledrejection',e=>fail(e.reason));
try{
 const requested=new URL(location.href).searchParams.get('room');let active=isScale(requested)?requested:ROOT;parse(active);
 let slot=5,animation=null,frames=[],rest=null;
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));view.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#18232e');const camera=new THREE.PerspectiveCamera(55,1,.01,200);
 scene.add(new THREE.HemisphereLight(0xffffff,0x526176,2.1));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(4,10,7);scene.add(sun);
 const geometry=new THREE.BoxGeometry(1,1,1),material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8});
 const batch=new THREE.InstancedMesh(geometry,material,25);batch.frustumCulled=false;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(batch);
 const pathGeo=new THREE.BufferGeometry();const pathPositions=new Float32Array(65*3);pathGeo.setAttribute('position',new THREE.BufferAttribute(pathPositions,3));const trajectory=new THREE.Line(pathGeo,new THREE.LineBasicMaterial({color:0xffdb83,transparent:true,opacity:.8,depthTest:false}));trajectory.frustumCulled=false;trajectory.visible=false;scene.add(trajectory);
 const avatar=new THREE.Group(),rig=new THREE.Group();avatar.add(rig);scene.add(avatar);
 $('info').textContent='Carregando modelo e três clipes KinemIQ…';
 const loader=new GLTFLoader(),names=['KinemIQ_Mannequin','Jump_take_off','Jump_in_the_air','Jump_landing'];
 const gltfs=await Promise.all(names.map(n=>loader.loadAsync(new URL('assets/'+n+'.glb',location.href).href)));
 const model=gltfs[0].scene;rig.add(model);model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false});
 model.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(model);const height=bounds.max.y-bounds.min.y;
 if(!Number.isFinite(height)||height<=0)throw Error('Dimensões do humanoide inválidas');
 const k=1.75/height;rig.scale.setScalar(k);rig.position.set(-(bounds.min.x+bounds.max.x)*k/2,-bounds.min.y*k,-(bounds.min.z+bounds.max.z)*k/2);
 // All clips in the original package share the same named 66-bone skeleton.
 const mixer=new THREE.AnimationMixer(model);const clips=gltfs.map((g,i)=>{if(!g.animations.length)throw Error('Clipe ausente: '+names[i]);return g.animations[0]});
 const tracks=clips.map(c=>c.tracks.filter(t=>/\.quaternion$/.test(t.name)).map(t=>t.name));
 for(const names of tracks.slice(1))if(names.length!==tracks[0].length||names.some(n=>!tracks[0].includes(n)))throw Error('Esqueletos dos clipes incompatíveis');
 const actions=clips.map(c=>{const a=mixer.clipAction(c);a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.play();a.paused=true;return a;});
 function skeletal(t){const p=clipWeights(t);actions[0].setEffectiveWeight(p.idle);actions[0].time=0;for(let i=0;i<3;i++){const a=actions[i+1];a.setEffectiveWeight(p.weights[i]);a.time=p.times[i]*Math.max(0,clips[i+1].duration-.0001)}mixer.update(0);}
 const dummy=new THREE.Object3D(),col=new THREE.Color();
 function rebuild(){const first=depthFrames(active,1,slot);const child=first[1];const descendants=depthFrames(child.id,2,5).slice(1).map(f=>({...f,depth:f.depth+1,offset:project(child,f.offset),scale:f.scale*child.scale}));frames=[largerFrame(active),...first,...descendants];let i=0;
  for(const f of frames)for(const part of ROOM_PARTS){dummy.position.set(...project(f,part.p));dummy.scale.set(...part.size.map(v=>v*f.scale));dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);col.set(f.color);if(part.name==='floor')col.multiplyScalar(.64);batch.setColorAt(i,col);i++}
  batch.count=i;batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true;
  $('legend').replaceChildren(...frames.map(f=>{const el=document.createElement('span'),sw=document.createElement('i');el.className='chip';sw.style.background=f.color;el.append(sw,document.createTextNode(`N${parse(f.id).level}${f.depth===0?' • ativo':''}`));return el}));
  $('back').href=roomHref(new URL('../index.html',location.href).href,active);
 }
 const stance=f=>({...canonical(f,[5,4.8,8.6],[0,.95,0]),feet:project(f,[0,0,2.4])});
 function show(p,t=0){avatar.position.set(...p.feet);avatar.scale.setScalar(p.scale);camera.position.set(...p.camera);camera.lookAt(...p.target);camera.near=.01*p.scale;camera.far=200*p.scale;camera.updateProjectionMatrix();renderer.render(scene,camera);$('info').textContent=`N${parse(active).level} · ${p.phase||'Pronto'} · escala ${p.scale.toPrecision(3)} · ${Math.round(t*100)}% · avanço ${Math.round((p.q??0)*100)}% · ${renderer.info.render.calls} draw calls`;}
 function resize(){renderer.setSize(Math.max(1,view.clientWidth),Math.max(1,view.clientHeight),false);camera.aspect=Math.max(1,view.clientWidth)/Math.max(1,view.clientHeight);camera.updateProjectionMatrix();if(!animation&&rest)show(rest)}
 function start(direction){if(animation)return;const to=direction==='in'?frames[2]:frames[0],from=stance(frames[1]),end=stance(to);const dx=end.feet[0]-from.feet[0],dz=end.feet[2]-from.feet[2];avatar.rotation.y=Math.atan2(dx,dz);const params={acceleration:Number($('acceleration').value),height:Number($('height').value)};
  for(let i=0;i<=64;i++)pathPositions.set(jumpPose(TAKEOFF+(TOUCHDOWN-TAKEOFF)*i/64,from,end,params).feet,3*i);pathGeo.attributes.position.needsUpdate=true;trajectory.visible=$('trace').checked;
  animation={direction,to,from,end,params,duration:Number($('duration').value),start:performance.now()};$('in').disabled=$('out').disabled=true;requestAnimationFrame(tick)}
 function tick(now){if(!animation)return;const a=animation,t=Math.min(1,Math.max(0,(now-a.start)/a.duration));skeletal(t);show(jumpPose(t,a.from,a.end,a.params),t);if(t<1){requestAnimationFrame(tick);return}
  const last=jumpPose(1,a.from,a.end,a.params);rest={feet:unproject(a.to,last.feet),scale:last.scale/a.to.scale,camera:unproject(a.to,last.camera),target:unproject(a.to,last.target)};
  slot=a.direction==='out'?parentOf(active).slot:5;active=a.to.id;rebuild();animation=null;trajectory.visible=false;show(rest,1);$('in').disabled=$('out').disabled=false;}
 $('in').onclick=()=>start('in');$('out').onclick=()=>start('out');$('duration').oninput=()=>{$('durationText').textContent=(Number($('duration').value)/1000).toLocaleString('pt-BR')+' s'};
 for(const id of ['acceleration','height']){$(id).oninput=()=>{$(id+'Text').textContent=Number($(id).value).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}}$('trace').onchange=()=>{trajectory.visible=!!animation&&$('trace').checked};
 rebuild();skeletal(0);const base=stance(frames[1]);rest=jumpPose(0,base,base);resize();new ResizeObserver(resize).observe(view);$('in').disabled=$('out').disabled=false;
}catch(e){fail(e)}
