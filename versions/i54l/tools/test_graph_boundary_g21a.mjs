import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { GeometryRegistry } from '../packages/geometry-registry/src/GeometryRegistry.js';
import { BufferGeometryProvider } from '../packages/geometry-registry/src/providers/BufferGeometryProvider.js';
import { SpatialReferenceResolver } from '../packages/spatial-references/src/SpatialReferenceResolver.js';
import { MeshEditController } from '../packages/mesh-editor-core/src/MeshEditController.js';
import { topologyOf } from '../packages/mesh-editor-core/src/MeshTopologyOperations.js';
const baseline=process.argv.includes('--baseline');
const registry=new GeometryRegistry().register(BufferGeometryProvider);
const geometryCreate=registry.create.bind(registry);
let creates=0;
registry.create=d=>{creates++;return geometryCreate(d)};
const make=(positions,edges=[],indices=[])=>registry.normalize({type:'buffer',positions,edges,indices});
const coords=[[0,0,0],[2.0000000001,0,0],[2,2,0],[0,2,0]];
const path=make(coords,[[0,1],[1,2],[2,3]]);
const closed=make(coords,[[0,1],[1,2],[2,3],[3,0]]);
const point=make([[0,0,0]]);
const triangle=make([[0,0,0],[2,0,0],[0,2,0]],[],[0,1,2]);
const branch=make(coords,[[0,1],[0,2],[0,3]]);
const disconnected=make(coords,[[0,1],[2,3]]);
const object=(id,geometry)=>({id,kind:'geometry',name:id,geometry,position:[3,5,7],rotation:[0,0,0,1],scale:[1,1,1]});
const objects=[object('path',path),object('closed',closed),object('point',point),object('triangle',triangle),object('branch',branch),object('disconnected',disconnected),object('edit',make([...coords,[0,0,0]],[[0,1],[1,2],[2,3]]))];
let selected='edit';
const state={objects};
const sandbox={revision:1,getSnapshot:()=>state,getObject:id=>objects.find(o=>o.id===id),dispatch(){throw Error('read only fixture')},subscribe:()=>()=>{}};
const editor={selection:{snapshot:()=>({members:[{objectId:selected}],activeMember:{objectId:selected}})}};
const resolver=new SpatialReferenceResolver({sandbox,editor,geometryRegistry:registry});
let passes=0,regressions=0;
function test(name,fn,{regression=false}={}) {
 if(baseline&&regression){let error;try{fn()}catch(e){error=e;} assert.ok(error,`Baseline no longer reproduces ${name}`);regressions++;console.log('REPRODUZIDO',name,':',error.message.split('\n')[0]);return;}
 fn();passes++;console.log('PASS',name);
}
test('face-free descriptor creates explicit empty index',()=>{for(const d of [point,path,closed]){const g=registry.create(d);try{assert.ok(g.index);assert.equal(g.index.count,0);assert.equal(g.getAttribute('position').count,d.positions.length);}finally{g.dispose();}}},{regression:true});
test('surface retains triangle indices',()=>{const g=registry.create(triangle);try{assert.deepEqual(Array.from(g.index.array),[0,1,2]);}finally{g.dispose();}});
test('topology distinguishes graph from surface',()=>{assert.equal(topologyOf(path).faceCount,0);assert.equal(topologyOf(path).edgeCount,3);assert.equal(topologyOf(triangle).faceCount,1);});
test('open path exact coordinates with world transform, no projection',()=>{creates=0;const r=resolver.resolvePath({objectId:'path'});assert.equal(r.extraction,'loose-edges');assert.equal(r.closed,false);assert.deepEqual(r.points,coords.map(([x,y,z])=>[x+3,y+5,z+7]));assert.equal(creates,0);},{regression:true});
test('closed path and profile from same graph',()=>{creates=0;const r=resolver.resolvePath({objectId:'closed'});assert.equal(r.closed,true);assert.equal(r.points.length,4);const p=resolver.resolveProfile({objectId:'closed'});assert.equal(p.extraction,'loose-edges');assert.equal(p.points.length,4);assert.ok(p.maxDeviation<1e-10);assert.equal(creates,0);},{regression:true});
test('reject open profile, branch and disconnected paths',()=>{assert.throws(()=>resolver.resolveProfile({objectId:'path'}));for(const id of ['branch','disconnected','point'])assert.throws(()=>resolver.resolvePath({objectId:id}));});
test('metadata describes chain not every surface',()=>{const byId=Object.fromEntries(resolver.listObjects().map(x=>[x.id,x]));assert.deepEqual(byId.path.pathExtractions,['auto','loose-edges']);assert.deepEqual(byId.path.profileExtractions,[]);assert.deepEqual(byId.closed.profileExtractions,['auto','loose-edges']);assert.deepEqual(byId.point.pathExtractions,[]);assert.deepEqual(byId.branch.pathExtractions,[]);},{regression:true});
test('mesh editor enters existing graph without dropping edges or precision',()=>{let captured;const renderer={beginMeshEdit:p=>{captured=p},endMeshEdit(){},setTransformMode(){},updateMeshEditComponentSelection(){}};const c=new MeshEditController({sandbox,editor,renderer,geometryRegistry:registry});creates=0;const status=c.enter();assert.equal(creates,0);assert.equal(status.faceCount,0);assert.equal(status.edgeCount,3);assert.equal(status.vertexCount,5);assert.equal(status.selectedCount,1);assert.equal(status.weldCoincident,false);assert.equal(status.topologyOptions.removeUnused,false);assert.deepEqual(captured.geometry.positions,objects.at(-1).geometry.positions);assert.deepEqual(captured.geometry.edges,objects.at(-1).geometry.edges);},{regression:true});
// Benchmark same successful reference extraction, same triangle and same boundary.
const expected=resolver.resolvePath({objectId:'triangle',extraction:'boundary'}).points;
const samples=[];let calls=0;for(let i=0;i<16;i++){creates=0;const t=performance.now();for(let j=0;j<60;j++){assert.deepEqual(resolver.resolvePath({objectId:'triangle',extraction:'boundary'}).points,expected);}const dt=performance.now()-t;if(i>0)samples.push(dt);calls=creates;}
samples.sort((a,b)=>a-b);assert.equal(calls,baseline?60:0);
console.log(JSON.stringify({baseline,samples:15,operationsPerSample:60,median_ms:samples[7],p95_ms:samples[14],providerCreations:calls,scope:'CPU same triangular boundary extraction; no DOM/WebGL'}));
console.log(`${passes} tests passed; ${regressions} baseline regressions reproduced`);
