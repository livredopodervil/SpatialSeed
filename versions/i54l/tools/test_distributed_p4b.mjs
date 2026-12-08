import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {Region} from '../packages/core/src/Region.js';
import {Sandbox} from '../packages/core/src/Sandbox.js';
import {boxRegionReducer} from '../packages/region-box/src/reducer.js';
import {Selection} from '../packages/editor-core/src/Selection.js';
import {AppearanceRuntime} from '../packages/appearance-runtime/src/index.js';
import {createDefaultGeometryRegistry} from '../packages/geometry-registry/src/index.js';
const geometryRegistry=createDefaultGeometryRegistry();
import {executeProgramRequest} from '../packages/script-runtime/src/ProgramWorkerKernel.js';
import {SpatialPlanCommitService} from '../packages/script-runtime/src/SpatialPlanCommitService.js';
import {TransformHierarchyKernel} from '../packages/transform-hierarchy/src/index.js';
import {ProjectSerializer} from '../packages/project-files/src/ProjectSerializer.js';
import {projectInstanceGraphScene} from '../packages/instance-graph/src/index.js';
import '../vendor/ses/ses.umd.min.js';
import {ProjectValidator} from '../packages/project-files/src/ProjectValidator.js';
import {PEER_PRESENCE_VERSION as V,decodePresence,poseFromGame,worldFingerprint} from '../packages/game-runtime/src/PeerPresence.mjs';
globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});
const evaluate=(src,endowments)=>new globalThis.Compartment(globalThis.harden(endowments)).evaluate(src);
const region=new Region({id:'test-p4b',name:'P4B',type:'box-region'},{schemaVersion:1,objects:[]});
const sandbox=new Sandbox(region,boxRegionReducer),appearanceRuntime=new AppearanceRuntime(),editor={selection:new Selection(),snapshot:()=>({})};
let serial=0;const service=new SpatialPlanCommitService({sandbox,editor,regionId:region.descriptor.id,geometryRegistry,appearanceRuntime,createId:()=>`p4b-${++serial}`});
function plan(source){const r=executeProgramRequest({runId:'p4b-test',baseVersion:sandbox.revision,seed:0,source,mode:'program',geometryTypes:['box'],allowedCommands:['object.create.geometry'],maxCommands:50,maxOutput:10},{evaluate});assert.equal(r.type,'program.completed',JSON.stringify(r.error));return r.plan;}
const p=plan('const a=spatial.group({name:"Consultório",position:[10,0,0]});const b=spatial.group({parent:a,position:[0,2,0]});spatial.create("box",{parent:b,size:[1,1,1],position:[1,0,3],collisionMode:"sensor"});');
const revision=sandbox.revision,r=service.commit(p);assert.equal(sandbox.revision,revision+1);assert.equal(r.createdIds.length,3);const [a,b,c]=r.createdIds;
const objects=sandbox.getSnapshot().objects;assert.equal(sandbox.getObject(a).kind,'group');assert.equal(sandbox.getObject(b).parentId,a);assert.equal(sandbox.getObject(c).parentId,b);assert.equal(sandbox.getObject(c).game.collisionMode,'sensor');assert.deepEqual(new TransformHierarchyKernel(objects).worldPointOf(c),[11,2,3]);
assert.throws(()=>service.commit(p),/obsoleto/);
const before=JSON.stringify(sandbox.getSnapshot());const beforeAssets=JSON.stringify(appearanceRuntime.exportAssets());const invalid=plan('const a=spatial.group(); spatial.create("box",{parent:"ausente"});');assert.throws(()=>service.commit(invalid),/Pai/);assert.equal(JSON.stringify(sandbox.getSnapshot()),before);assert.equal(JSON.stringify(appearanceRuntime.exportAssets()),beforeAssets);
const q=plan(`spatial.create("box",{parent:${JSON.stringify(a)},collisionMode:"none"});`);const newId=service.commit(q).createdIds[0];assert.equal(sandbox.getObject(newId).parentId,a);
const serializer=new ProjectSerializer({sandbox,editor,region,appearanceRuntime,renderer:{getTransformConfig:()=>({})}});const document=serializer.serialize();const raw=JSON.parse(JSON.stringify(document));const validated=new ProjectValidator().validate(raw);const projected=projectInstanceGraphScene(validated.scene);assert.ok(projected.objects.some(o=>o.id===a&&o.kind==='group'));const sensor=projected.objects.find(o=>o.game?.collisionMode==='sensor');assert.ok(sensor,'sensor preserved');assert.deepEqual(new TransformHierarchyKernel(projected.objects).worldPointOf(sensor.id),[11,2,3]); // validates canonical persisted project
const peer='a'.repeat(32),own='b'.repeat(32),session='c'.repeat(32),world='d'.repeat(64),ctx={world,session,own,peer,last:1};const pose=poseFromGame({state:'running',characterId:'medico',position:[1,1,2],body:{bounds:{min:[.8,0,1.8],max:[1.2,2,2.2]}},yaw:0,animationState:'walk'});assert.deepEqual(pose.position,[1,0,2]);
const envelope={v:V,world,session,from:peer,to:own,seq:2,type:'pose',payload:pose};const read=m=>decodePresence(JSON.stringify(m),ctx);assert.deepEqual(read(envelope).payload,pose);for(const bad of [{...envelope,seq:1},{...envelope,world:'e'.repeat(64)},{...envelope,from:own},{...envelope,type:'execute'},{...envelope,payload:{...pose,position:[100,0,0]}},{...envelope,session:own}])assert.throws(()=>read(bad));
const sample={scene:{objects:[{id:'medico',position:[1,0,0]},{id:'wall',position:[0,0,0]}]}};const alternate=structuredClone(sample);alternate.scene.objects[0].position=[-1,0,0];assert.equal(await worldFingerprint(sample,webcrypto.subtle),await worldFingerprint(alternate,webcrypto.subtle));alternate.scene.objects[1].position=[1,0,0];assert.notEqual(await worldFingerprint(sample,webcrypto.subtle),await worldFingerprint(alternate,webcrypto.subtle));
console.log('PASS P4B: atomic hierarchy, local/world transforms, collision metadata, stale/missing parent rejection, project validation, peer pose and identity, scene fingerprint');

// P4B2: run the compound room constructor under actual SES, reducer and project serializer.
const roomPlan=plan('const room=spatial.room({name:"Consultório",position:[20,0,0],size:[6,3,5],door:{width:1,height:2}});spatial.create("box",{parent:room,name:"Mesa",size:[1,.75,.6],position:[1,.375,0],semantic:{role:"table",tags:["clinical"]}});');
const roomResult=service.commit(roomPlan);assert.equal(roomResult.createdIds.length,9);
const roomTable=sandbox.getObject(roomResult.createdIds.at(-1));assert.deepEqual(roomTable.semantic,{role:'table',tags:['clinical']});
const roomDocument=new ProjectValidator().validate(JSON.parse(JSON.stringify(serializer.serialize())));
const roomObjects=projectInstanceGraphScene(roomDocument.scene).objects;
const persistedTable=roomObjects.find(o=>o.semantic?.role==='table');assert.ok(persistedTable);assert.deepEqual(persistedTable.semantic,roomTable.semantic);assert.deepEqual(new TransformHierarchyKernel(roomObjects).worldPointOf(persistedTable.id),[21,.375,0]);
assert.equal(roomObjects.filter(o=>o.semantic?.role==='wall').length,6);
console.log('PASS P4B2: real SES, atomic commit, project validation and semantic room roundtrip');

// P4B3: validate the actual authoring example and reload the compact document.
const {readFileSync}=await import('node:fs');
const {SceneContextQuery}=await import('../packages/runtime-api/src/SceneContextQuery.mjs');
const authorSource=readFileSync(new URL('../examples/procedures/ubs-p4b3.ss',import.meta.url),'utf8').replace(/^program\s+/,'');
const authored=service.commit(plan(authorSource));
const ubs=authored.createdIds.map(id=>sandbox.getObject(id)).find(o=>o.name==='UBS');
assert.deepEqual(ubs.domain,{min:[-10,0,-8],max:[10,4,8]});
const consult=authored.createdIds.map(id=>sandbox.getObject(id)).find(o=>o.parentId===ubs.id&&o.name==='Consultório');
const authoredTable=authored.createdIds.map(id=>sandbox.getObject(id)).find(o=>o.parentId===consult.id&&o.name==='Mesa');
const query3=new SceneContextQuery({sandbox,selection:()=>({members:[]})});
assert.equal(query3.contains({domainId:consult.id,entityId:authoredTable.id}).inside,true);
const document3=new ProjectValidator().validate(JSON.parse(JSON.stringify(serializer.serialize())));
const restored=new Sandbox(new Region({id:'reloaded',name:'Reloaded',type:'box-region'},document3.scene),boxRegionReducer);
const projected3=projectInstanceGraphScene(document3.scene).objects;
const consult3=projected3.find(o=>o.instanceRootId===ubs.id&&o.name==='Consultório');
const table3=projected3.find(o=>o.parentId===consult3.id&&o.name==='Mesa');
const restoredQuery=new SceneContextQuery({sandbox:restored,selection:()=>({members:[]})});
assert.deepEqual(restored.getObject(ubs.id).domain,ubs.domain);
assert.deepEqual(restoredQuery.inspect({scope:'ids',ids:[consult3.id],fields:['domain']}).items[0].domain,consult.domain);
assert.equal(restoredQuery.contains({domainId:consult3.id,entityId:table3.id}).inside,true);
const invalid3=JSON.parse(JSON.stringify(document3));Object.values(invalid3.scene.instanceGraph.definitions).find(d=>d.domain).domain.min=[10,10,10];assert.throws(()=>new ProjectValidator().validate(invalid3),/Domínio/);
console.log('PASS P4B3: actual authoring example in SES, canonical transaction, validated compact project and reopened Sandbox containment.');
