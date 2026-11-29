import * as THREE from '../../vendor/three.module.js';
import {ROOT,isScale,parse,parentOf,roomHref} from './multiscale-model.mjs';
import {depthFrames,largerFrame,canonical,pose,ROOM_PARTS,project,unproject} from './scale-visual-core.mjs';
const $=id=>document.getElementById(id),view=$('viewport'),error=$('err');
window.addEventListener('error',e=>error.textContent=e.message);window.addEventListener('unhandledrejection',e=>error.textContent=String(e.reason));
try{
 const requested=new URL(location.href).searchParams.get('room');let active=isScale(requested)?requested:ROOT;parse(active);
 let slot=5,animation=null,frames=[];
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));view.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#18232e');const camera=new THREE.PerspectiveCamera(55,1,.01,200);
 scene.add(new THREE.HemisphereLight(0xffffff,0x526176,2.1));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(4,10,7);scene.add(sun);
 const geometry=new THREE.BoxGeometry(1,1,1),material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8});
 const batch=new THREE.InstancedMesh(geometry,material,25);batch.frustumCulled=false;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(batch);
 const avatar=new THREE.Group();scene.add(avatar);const skin=new THREE.MeshStandardMaterial({color:0xe3bd95}),shirt=new THREE.MeshStandardMaterial({color:0xeaf3f5}),pants=new THREE.MeshStandardMaterial({color:0x35455d});
 function limb(p,s,m){const o=new THREE.Mesh(geometry,m);o.position.set(...p);o.scale.set(...s);avatar.add(o)}
 limb([0,1.55,0],[.32,.34,.28],skin);limb([0,1.02,0],[.55,.7,.3],shirt);for(const side of [-1,1]){limb([side*.17,.35,0],[.22,.7,.25],pants);limb([side*.38,1.02,0],[.18,.6,.2],shirt)}
 const dummy=new THREE.Object3D(),col=new THREE.Color();
 // Keep one ancestor and three descendant frames. The first child is the chosen branch.
 function rebuild(){const first=depthFrames(active,1,slot);const child=first[1];const rest=depthFrames(child.id,2,5).slice(1).map(f=>({...f,depth:f.depth+1,offset:project(child,f.offset),scale:f.scale*child.scale}));frames=[largerFrame(active),...first,...rest];let i=0;
  for(const f of frames)for(const part of ROOM_PARTS){dummy.position.set(...project(f,part.p));dummy.scale.set(...part.size.map(v=>v*f.scale));dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);col.set(f.color);if(part.name==='floor')col.multiplyScalar(.64);batch.setColorAt(i,col);i++}
  batch.count=i;batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true;
  $('legend').replaceChildren(...frames.map(f=>{const el=document.createElement('span'),sw=document.createElement('i');el.className='chip';sw.style.background=f.color;el.append(sw,document.createTextNode(`N${parse(f.id).level}${f.depth===0?' • ativo':''}`));return el}));
 }
 function show(p,progress=0){avatar.position.set(...p.feet);avatar.scale.setScalar(p.scale);camera.position.set(...p.camera);camera.lookAt(...p.target);camera.near=.01*p.scale;camera.far=200*p.scale;camera.updateProjectionMatrix();renderer.render(scene,camera);$('info').textContent=`N${parse(active).level} · escala ${p.scale.toPrecision(3)} · ${Math.round(progress*100)}% · ${batch.count} caixas em 1 lote · ${renderer.info.render.calls} draw calls`;}
 function currentPose(){return pose(0,canonical(frames[1]),canonical(frames[1]));}
 function resize(){const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(!animation)show(currentPose())}
 function start(direction){if(animation)return;const to=direction==='in'?frames[2]:frames[0],from=canonical(frames[1]),end=canonical(to),duration=Number($('duration').value);animation={direction,to,from,end,duration,start:performance.now()};$('in').disabled=$('out').disabled=true;requestAnimationFrame(tick)}
 function tick(now){if(!animation)return;const a=animation,t=Math.min(1,Math.max(0,(now-a.start)/a.duration));show(pose(t,a.from,a.end),t);if(t<1){requestAnimationFrame(tick);return;}
  // At the boundary, re-express the endpoint in target-local coordinates; projected pose unchanged.
  const last=pose(1,a.from,a.end);const next={feet:unproject(a.to,last.feet),scale:last.scale/a.to.scale,camera:unproject(a.to,last.camera),target:unproject(a.to,last.target)};
  slot=a.direction==='out'?parentOf(active).slot:5;active=a.to.id;rebuild();animation=null;show(next,1);$('in').disabled=$('out').disabled=false;}
 $('back').href=roomHref(new URL('index.html',location.href).href,active);$('in').onclick=()=>start('in');$('out').onclick=()=>start('out');$('duration').oninput=()=>{$('durationText').textContent=(Number($('duration').value)/1000).toLocaleString('pt-BR')+' s'};rebuild();resize();new ResizeObserver(resize).observe(view);
}catch(e){error.textContent=String(e);console.error(e);$('in').disabled=$('out').disabled=true;}
