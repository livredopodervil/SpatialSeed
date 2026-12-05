import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import * as THREE from 'three';
import {MeshEditController} from '../packages/mesh-editor-core/src/MeshEditController.js';
import {GeometryRegistry} from '../packages/geometry-registry/src/GeometryRegistry.js';
import {BufferGeometryProvider} from '../packages/geometry-registry/src/providers/BufferGeometryProvider.js';
import {TubeGeometryProvider} from '../packages/geometry-registry/src/providers/TubeGeometryProvider.js';
const baseline=process.argv.includes('--baseline');
const registry=new GeometryRegistry().register(BufferGeometryProvider).register(TubeGeometryProvider);
const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
let count=0, regressions=0;
function test(name,fn,{regression=false}={}){
 if(baseline&&regression){assert.throws(fn);regressions++;console.log('REPRODUZIDO',name);return;}
 fn();count++;console.log('PASS',name);
}
function fixture({curveType='polyline',closed=false,points=[[0,0,0],[2,0,0],[2,2,0]],selectAll=false}={}){
 const object={id:'tube',kind:'mesh',name:'Tube',position:[0,0,0],rotation:[0,0,0,1],scale:[1,1,1],geometry:registry.normalize({type:'tube',points,curveType,closed,radius:.2,tubularSegments:24,radialSegments:8})};
 const initial=structuredClone(object.geometry);let dispatches=0;let start=null;
 const sandbox={revision:0,dispatch(command){assert.equal(command.type,'object.geometry.replace');object.geometry=command.geometry;dispatches++;return true},subscribe(){return ()=>{}},getSnapshot(){return {objects:[object]}},getObject(){return object},getObjectWorldMatrix(){return identity}};
 const editor={selection:{snapshot(){return {members:[{objectId:object.id}]}}},snapshot(){return {tool:{transformMode:'translate'}}}};
 const renderer={canBeginMeshEdit(){return {ok:true}},beginMeshEdit(args){start=args},endMeshEdit(){},setTransformMode(){},updateMeshEditComponentSelection(){},updateMeshEditGeometry(){},getMeshEditStatus(){return {}}};
 const ctrl=new MeshEditController({sandbox,editor,renderer,geometryRegistry:registry});
 ctrl.enter({selectAll});return {ctrl,object,initial,sandbox,get args(){return start},get dispatches(){return dispatches}};
}
// Exercise the real controller, registry normalizers, and topology operators.
test('tube starts from controls, not triangulated surface',()=>{let f=fixture();assert.equal(f.ctrl.status().vertexCount,3);assert.equal(f.ctrl.status().edgeCount,2);assert.equal(f.ctrl.status().faceCount,0);f.ctrl.cancel();assert.equal(f.dispatches,0)});
test('affine drag callback preserves source and generator parameters',()=>{let f=fixture();let moved=[[0,0,0],[3,1,0],[2,2,0]];f.args.onTransformStart();f.args.onTransformCommit(moved);assert.deepEqual(f.ctrl.geometryAuditSnapshot().commitPreview.descriptor.points,moved);assert.deepEqual(f.object.geometry,f.initial);f.ctrl.commit();assert.equal(f.object.geometry.type,'tube');assert.equal(f.object.geometry.radius,.2);assert.equal(f.object.geometry.tubularSegments,24);assert.deepEqual(f.object.geometry.points,moved);assert.equal(f.dispatches,1)});
test('control projection shares same descriptor as commit, not mesh vertices',()=>{let f=fixture();let graph=f.ctrl.geometryAuditSnapshot().descriptor;assert.equal(typeof f.args.projectGeometry,'function');assert.deepEqual(f.args.projectGeometry(graph),f.initial);let moved={...graph,positions:[[0,0,0],[3,2,0],[2,2,0]]};f.args.onTransformCommit(moved.positions);assert.deepEqual(f.args.projectGeometry(moved),f.ctrl.geometryAuditSnapshot().commitPreview.descriptor);f.ctrl.cancel()}, {regression:true});
test('independent coincident points, proportional influence opt-in',()=>{let f=fixture();assert.equal(f.ctrl.status().weldCoincident,false);assert.equal(f.ctrl.status().deformation.enabled,false);f.ctrl.cancel()}, {regression:true});
test('face mode rejected, vertex/edge still available',()=>{let f=fixture();f.ctrl.setComponentMode('edge');assert.throws(()=>f.ctrl.setComponentMode('face'),/faces/);assert.equal(f.ctrl.status().componentMode,'edge');f.ctrl.setComponentMode('vertex');f.ctrl.cancel()}, {regression:true});
function split(f){f.ctrl.setComponentMode('edge');f.ctrl.applyComponentSelection({mode:'edge',index:0});f.ctrl.applyTopology({operation:'split',options:{parameter:.5}})}
test('split reuses mesh operator and commits along edge connectivity, not appended index',()=>{let f=fixture();split(f);assert.deepEqual(f.ctrl.geometryAuditSnapshot().commitPreview.descriptor.points,[[0,0,0],[1,0,0],[2,0,0],[2,2,0]]);f.ctrl.commit();assert.deepEqual(f.object.geometry.points,[[0,0,0],[1,0,0],[2,0,0],[2,2,0]])}, {regression:true});
test('split undo/redo preserves graph and cancel leaves source intact',()=>{let f=fixture();split(f);assert.equal(f.ctrl.status().vertexCount,4);f.ctrl.undo();assert.equal(f.ctrl.status().vertexCount,3);f.ctrl.redo();assert.equal(f.ctrl.status().vertexCount,4);f.ctrl.cancel();assert.deepEqual(f.object.geometry,f.initial);assert.equal(f.dispatches,0)});
test('incompatible topology blocked atomically',()=>{let f=fixture();const before=f.ctrl.geometryAuditSnapshot().descriptor;assert.throws(()=>f.ctrl.applyTopology({operation:'create-vertex',options:{position:[8,0,0]}}),/caminho gerador/);assert.deepEqual(f.ctrl.geometryAuditSnapshot().descriptor,before);assert.throws(()=>f.ctrl.previewTopology({operation:'create-vertex',options:{position:[8,0,0]}}),/caminho gerador/);assert.equal(f.ctrl.status().topologyPreview,false);f.ctrl.cancel()}, {regression:true});
test('Bezier anchors and controls remain ordered; topology split not offered',()=>{let f=fixture({curveType:'bezier',points:[[0,0,0],[1,2,0],[2,2,0],[3,0,0]]});f.ctrl.setComponentMode('edge');f.ctrl.selectAll();const splitTool=f.ctrl.availableTools({kind:'topology'}).find(x=>x.operation==='split');assert.equal(splitTool.available.ok,false);assert.throws(()=>f.ctrl.applyTopology({operation:'split'}),/caminho gerador/);f.ctrl.cancel()}, {regression:true});
test('closed control path order retained',()=>{let f=fixture({closed:true});let pts=[[0,0,0],[2,0,0],[3,3,0]];f.args.onTransformCommit(pts);f.ctrl.commit();assert.equal(f.object.geometry.closed,true);assert.deepEqual(f.object.geometry.points,pts)});
// Execute the actual renderer method bodies in a narrow fixture. No DOM or WebGL.
const rendererSource=readFileSync(new URL('../packages/renderer-three/src/ThreeRegionRenderer.js',import.meta.url),'utf8');
const canStart=rendererSource.indexOf('  canBeginMeshEdit(objectId) {');
const helperStart=rendererSource.indexOf('  #meshEditBatchSource(id) {');
const start=helperStart>=0?helperStart:canStart;
const end=rendererSource.indexOf('  beginMeshEdit({',canStart);
assert.ok(start>=0&&end>start);
const RendererGate=new Function(`return class { #meshes;#batchManager;#heterogeneousBatchManager;#meshEdit=null;#session=null;#animationTargetIds=new Set();#sharedTransformObjectIds=new Set();constructor(p,s,h){this.#meshes=p;this.#batchManager=s;this.#heterogeneousBatchManager=h;} ${rendererSource.slice(start,end)} }`)();
const p=new Map([['std',{userData:{}}],['tube',{userData:{heterogeneousBatch:true}}],['bundle',{userData:{heterogeneousBatch:true,strokeBundleVisual:true}}],['logic',{userData:{logicalOnly:true}}]]);
const std={locationOf:id=>id==='std'?{batchKey:'s'}:null,getBatch:()=>({})};const hetero={locationOf:id=>({batchKey:'h',instanceId:0}),getBatch:()=>({}),resourcesForOwner:id=>id==='tube'?['tube']:id==='bundle'?['a','b']:[]};
const gate=new RendererGate(p,std,hetero);
test('standard render batch remains eligible',()=>assert.equal(gate.canBeginMeshEdit('std').ok,true));
test('single heterogeneous tube eligible; bundle remains excluded',()=>{assert.equal(gate.canBeginMeshEdit('tube').ok,true);assert.equal(gate.canBeginMeshEdit('bundle').ok,false);assert.equal(gate.canBeginMeshEdit('logic').ok,false)}, {regression:true});
// Same number of sessions, same path inputs, CPU controller only. Renderer fixture.
const times=[];for(let i=0;i<17;i++){let t=performance.now();for(let j=0;j<30;j++){let f=fixture();f.ctrl.cancel()}if(i>1)times.push(performance.now()-t)}times.sort((a,b)=>a-b);console.log(JSON.stringify({baseline,samples:times.length,sessions:30,median_ms:times[7],p95_ms:times[14],scope:'controller enter/cancel, fixture renderer, no DOM/WebGL'}));
console.log(`G21B ${count} passed; ${regressions} baseline regressions.`);
