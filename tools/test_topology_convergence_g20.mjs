import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { applyMeshTopologyOperation, topologyOf, meshSelectionOperation } from '../packages/mesh-editor-core/src/MeshTopologyOperations.js';
const baseline=process.argv.includes('--baseline');
const descriptor=(positions,edges=[],indices=[],uvs=[])=>({type:'buffer',positions,edges,indices,uvs,normals:[]});
const op=(d,operation,selectedIndices=[],componentMode='vertex',options={},activeIndex=null)=>applyMeshTopologyOperation({descriptor:d,operation,selectedIndices,componentMode,options,activeIndex});
const keep={removeUnused:false};
const cases=[];
function test(name,fn){fn();cases.push(name);console.log('PASS',name);}
function regression(name,fn){if(baseline){assert.throws(fn,assert.AssertionError);console.log('REPRODUZIDO',name);}else test(name,fn);}
const d=descriptor([[9,9,0],[0,0,0],[2,0,0],[0,2,0]],[[1,2]]);
test('pontos isolados, sem faces; entrada imutável',()=>{const original=JSON.stringify(d);const r=op(d,'create-edge',[1,3],'vertex',keep);assert.equal(r.topology.vertexCount,4);assert.equal(r.topology.faceCount,0);assert.deepEqual(r.topology.vertexNeighbors[1],[2,3]);assert.equal(JSON.stringify(d),original);});
test('divisão preserva pontos isolados e posição exata',()=>{const r=op(d,'split',[0],'edge',{...keep,parameter:0.25});assert.deepEqual(r.descriptor.positions.at(-1),[0.5,0,0]);assert.deepEqual(r.descriptor.edges,[[1,4],[2,4]]);assert.equal(r.topology.faceCount,0);assert.deepEqual(r.selection.indices,[0,1]);});
test('pontos coincidentes não se conectam automaticamente',()=>{const g=topologyOf(descriptor([[0,0,0],[0,0,0],[1,0,0]],[[1,2]]));assert.deepEqual(g.vertexNeighbors,[[],[2],[1]]);assert.deepEqual(meshSelectionOperation({topology:g,mode:'vertex',operation:'linked',selectedIndices:[1],activeIndex:1}).indices,[1,2]);});
regression('exclusão explícita preserva os demais pontos',()=>{const r=op(d,'delete',[1],'vertex',keep);assert.deepEqual(r.descriptor.positions,[[9,9,0],[2,0,0],[0,2,0]]);assert.deepEqual(r.descriptor.edges,[]);});
for(const options of [{},keep]){
 regression('soldagem elimina absorvidos '+JSON.stringify(options),()=>{const r=op(d,'weld',[1,2],'vertex',options);assert.deepEqual(r.descriptor.positions,[[9,9,0],[1,0,0],[0,2,0]]);assert.deepEqual(r.descriptor.edges,[]);assert.deepEqual(r.selection.indices,[1]);});
 regression('colapso elimina absorvidos '+JSON.stringify(options),()=>{const r=op(d,'collapse',[0],'edge',options);assert.deepEqual(r.descriptor.positions,[[9,9,0],[1,0,0],[0,2,0]]);assert.deepEqual(r.selection.indices,[1]);});
}
regression('soldagem seleciona identidade, não vizinho coincidente',()=>{const r=op(descriptor([[2,0,0],[0,0,0],[2,0,0],[3,0,0]],[[2,3]]),'weld',[1,2],'vertex',{...keep,target:'active'},2);assert.deepEqual(r.descriptor.positions,[[2,0,0],[2,0,0],[3,0,0]]);assert.deepEqual(r.descriptor.edges,[[1,2]]);assert.deepEqual(r.selection.indices,[1]);});
regression('colapso de grupos independentes',()=>{const r=op(descriptor([[0,0,0],[2,0,0],[4,0,0],[6,0,0],[8,0,0],[10,0,0]],[[0,1],[2,3],[4,5]]),'collapse',[0,2],'edge',keep);assert.deepEqual(r.descriptor.positions,[[1,0,0],[4,0,0],[6,0,0],[9,0,0]]);assert.deepEqual(r.descriptor.edges,[[1,2]]);assert.deepEqual(r.selection.indices,[0,3]);});
regression('soldagem mantém face não degenerada, UVs e remapeia índices',()=>{const r=op(descriptor([[0,0,0],[0,0,0],[1,0,0],[0,1,0]],[],[1,2,3],[[0,0],[0,0],[1,0],[0,1]]),'weld',[0,1],'vertex',keep);assert.deepEqual(r.descriptor.indices,[0,1,2]);assert.equal(r.topology.faceCount,1);assert.deepEqual(r.descriptor.uvs,[[0,0],[1,0],[0,1]]);});
test('malha: divisão de aresta de triângulo',()=>{const r=op(descriptor([[0,0,0],[2,0,0],[0,2,0]],[],[0,1,2]),'split',[0],'edge',keep);assert.equal(r.topology.faceCount,2);assert.equal(r.topology.vertexCount,4);assert.equal(r.topology.faces.reduce((s,f)=>s+f.area,0),2);});
test('política de limpeza existente mantida',()=>{const r=op(d,'cleanup');assert.equal(r.topology.vertexCount,2);assert.equal(r.topology.edgeCount,1);});
const big=descriptor(Array.from({length:128},(_,i)=>[i,i%3,0]),Array.from({length:126},(_,i)=>[i,i+1]));
function bench(operation,selected,mode){const fn=()=>op(big,operation,selected,mode,keep);for(let j=0;j<20;j++)fn();const times=[];for(let j=0;j<15;j++){const t=performance.now();for(let k=0;k<30;k++)fn();times.push(performance.now()-t);}times.sort((a,b)=>a-b);return {median_ms:times[7],p95_ms:times[14],vertices:fn().topology.vertexCount};}
console.log(JSON.stringify({baseline,samples:15,operationsPerSample:30,inputVertices:128,connect:bench('create-edge',[126,127],'vertex'),weld:bench('weld',[30,31],'vertex'),scope:'CPU pure topology, same input; weld output intentionally corrected'}));
console.log(`${cases.length} common/fixed tests passed.`);
