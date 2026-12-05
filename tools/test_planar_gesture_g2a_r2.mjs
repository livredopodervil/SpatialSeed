import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PlanarSketchController} from '../packages/planar-authoring/src/PlanarSketchController.js';
const baseline=process.argv.includes('--baseline');
const vendor=process.argv.includes('--vendor');
const frame={origin:[0,0,0],normal:[0,0,1],xAxis:[1,0,0]};
const registry=vendor
  ? (await import('../packages/geometry-registry/src/createDefaultGeometryRegistry.js')).createDefaultGeometryRegistry()
  : {normalize: d=>d, create:()=>new THREE.BufferGeometry()};
const Nav=vendor ? (await import('../packages/renderer-three/src/ToolGestureNavigation.js')).ToolGestureNavigation : null;
class Canvas {
  listeners=new Map(); captured=new Set();
  addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn);}
  removeEventListener(type,fn){this.listeners.get(type)?.delete(fn);}
  setPointerCapture(id){this.captured.add(id);}
  hasPointerCapture(id){return this.captured.has(id);}
  releasePointerCapture(id){this.captured.delete(id);}
  getBoundingClientRect(){return {width:600,height:400,left:0,top:0};}
  event(type,id,x,y,pointerType='touch',extra={}){
    let stop=false;
    const e={pointerType,pointerId:id,clientX:x,clientY:y,button:0,buttons:0,detail:0,
      preventDefault(){},stopImmediatePropagation(){stop=true;},...extra};
    for(const fn of this.listeners.get(type)??[]){fn(e);if(stop)break;}
  }
}
function harness(mode='stroke'){
  const canvas=new Canvas(),scene=new THREE.Scene(),commits=[],completions=[];
  const activeTouches=new Set(),navigationTouches=new Set();
  let nav=null,navMode='tool',previewCreations=0,invalidations=0;
  const orbit=vendor?{target:new THREE.Vector3(),touches:{ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN},enabled:true,update(){}}:{enabled:true};
  const camera=vendor?new THREE.PerspectiveCamera():null;
  if(camera)camera.position.set(0,0,10);
  if(Nav)nav=new Nav({canvas,orbit,camera});
  const renderer={canvas,scene,orbit,
    resolvePointerPlacement:({clientX,clientY})=>({point:[clientX,clientY,0]}),
    setTransformMode(){},getTransformConfig:()=>({}),
    readViewerReferenceFrame:()=>frame,
    acquireToolGestureNavigation:()=>nav?nav.acquire('test'):({}),
    releaseToolGestureNavigation:t=>nav?.release(t),
    isToolNavigationGesture:e=>nav?nav.isNavigationGesture(e):e.pointerType==='touch'&&(activeTouches.size>=2||navigationTouches.has(e.pointerId)),
    invalidateRender(){invalidations++;}
  };
  const tool=new PlanarSketchController({renderer,geometryRegistry:{normalize:d=>registry.normalize(d),create:d=>{previewCreations++;return registry.create(d);}},createObject:args=>{commits.push(args);return {changed:true,createdIds:['test']};},onCompleted:c=>completions.push(c)});
  tool.begin({mode:'polyline',frame,style:mode,closed:mode==='fill',autoFuse:false});
  function ev(type,id,x,y,p='touch',extra={}){
    if(!Nav && p==='touch' && type==='pointerdown'){
      activeTouches.add(id);if(activeTouches.size>=2)for(const t of activeTouches)navigationTouches.add(t);
    }
    if(!Nav&&p==='touch'&&['pointerup','pointercancel'].includes(type))activeTouches.delete(id);
    canvas.event(type,id,x,y,p,extra);
    if(!Nav&&p==='touch'&&['pointerup','pointercancel'].includes(type))navigationTouches.delete(id);
  }
  function tap(id,x,y,p='touch'){ev('pointerdown',id,x,y,p);ev('pointerup',id,x,y,p);}
  function close(){tool.dispose();nav?.dispose();}
  return {tool,scene,canvas,ev,tap,commits,completions,close,nav,camera,stats:()=>({previewCreations,invalidations})};
}
function draft(h){return h.scene.children.find(x=>x.name==='planar-polyline-draft');}
function coordinates(h){return Array.from(draft(h).children[0].geometry.getAttribute('position').array);}
if(baseline){
  const h=harness();try{
    h.ev('pointerdown',1,0,0);assert.equal(h.tool.status().pointCount,1);h.ev('pointerup',1,0,0);
    h.tap(2,8,0);assert.equal(h.tool.status().pointCount,2);
    h.ev('pointerdown',3,5,5);h.ev('pointerdown',4,6,6);assert.equal(h.tool.status().pointCount,0);
    console.log('REPRODUZIDO: confirmação no pointerdown, navegação apaga o rascunho, e preview chama o provider de geometria.');
  }finally{h.close();}
}else{
  const h=harness('fill');try{
    const seen=[];h.tool.subscribe(s=>seen.push(s.pointCount));
    h.ev('pointerdown',1,0,0);assert.equal(h.tool.status().pointCount,0);h.ev('pointerup',1,0,0);
    assert.equal(h.tool.status().pointCount,1);assert.equal(draft(h).children[1].visible,true);
    h.tap(2,12,0);assert.equal(h.tool.status().canFinish,false);const first=coordinates(h);
    h.tap(3,12,7);assert.equal(h.tool.status().canFinish,true);assert.deepEqual(coordinates(h).slice(0,first.length),first);
    const fixed=coordinates(h);assert.deepEqual(fixed,[0,0,0,12,0,0,12,7,0]);
    const fixedBuffer=draft(h).children[0].geometry.getAttribute('position');
    h.ev('pointermove',100,5,5,'mouse');assert.deepEqual(coordinates(h),fixed);assert.equal(draft(h).children[0].geometry.getAttribute('position'),fixedBuffer);assert.equal(draft(h).children[2].visible,true);
    // A two/three finger gesture must preserve all previously accepted vertices.
    h.ev('pointerdown',4,10,10);h.ev('pointerdown',5,20,20);
    if(h.nav)assert.equal(h.nav.status().mode,'pan-zoom');
    h.ev('pointerdown',6,30,30);if(h.nav){assert.equal(h.nav.status().mode,'orbit');const prev=h.camera.position.toArray();h.ev('pointermove',6,45,40);assert.notDeepEqual(h.camera.position.toArray(),prev);}
    h.ev('pointermove',4,15,20);h.ev('pointerup',6,45,40);h.ev('pointerup',5,20,20);h.ev('pointerup',4,15,20);
    assert.equal(h.tool.status().pointCount,3);assert.deepEqual(coordinates(h),fixed);assert.equal(draft(h).children[2].visible,false);
    h.ev('pointerdown',7,1,1);h.ev('pointermove',7,30,1);h.ev('pointerup',7,1,1);assert.equal(h.tool.status().pointCount,3);
    h.ev('pointerdown',8,2,2);h.ev('pointercancel',8,2,2);assert.equal(h.tool.status().pointCount,3);
    h.tap(9,0,7);assert.equal(h.tool.status().pointCount,4);h.tool.removeLastPoint();assert.deepEqual(coordinates(h),fixed);
    h.tap(10,0,7);h.tool.finish();assert.equal(h.commits.length,1);assert.equal(h.commits[0].geometry.type,'shape');assert.deepEqual(h.completions[0].points,[[0,0,0],[12,0,0],[12,7,0],[0,7,0]]);assert.equal(h.tool.active,false);assert.equal(draft(h).visible,false);assert.ok(seen.includes(4));assert.equal(h.stats().previewCreations,0);
    h.tool.begin({mode:'polyline',frame,style:'stroke',closed:false});h.tap(11,1,1,'mouse');h.tap(12,2,3,'mouse');h.tool.cancel();assert.equal(h.scene.children.length,0);
  }finally{h.close();}
  const h2=harness();try{h2.tap(1,0,0);h2.tap(2,9,0);h2.tool.finish();assert.equal(h2.commits.length,1);assert.equal(h2.commits[0].geometry.type,'tube');}finally{h2.close();}
  console.log('PASS G2a R2: tap on release, immutable vertices, separate hover, 2/3 fingers preserve draft, cancelled/dragged taps ignored, undo, finish once, cleanup, legacy stroke/fill.');
}
// Same sequence before/after; synchronous previews, CPU only; no actual DOM/WebGL.
const samples=[];let previewCreations=0;
for(let j=0;j<15;j++){
  const h=harness();try{
    const t=performance.now();for(let i=0;i<32;i++)h.tap(100+i,i*1.25,Math.sin(i)*7,'mouse');
    samples.push(performance.now()-t);previewCreations=h.stats().previewCreations;
  }finally{h.close();}
}
samples.sort((a,b)=>a-b);console.log(JSON.stringify({baseline,vendor,points:32,samples:samples.length,median_ms:samples[7],p95_ms:samples[14],previewCreations,scope:'synchronous controller preview CPU; synthetic canvas; no browser, GPU or FPS'}));
