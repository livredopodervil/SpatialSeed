import assert from 'node:assert/strict';
import { DependencyIndex, TemporalRuntime, AnalyticTimeDomains, EvolutionResult, IncrementalPropertyGraph, TemporalExecutionController } from '../packages/temporal-runtime/src/index.js';
import { WorldSnapshot, WorldDelta } from '../packages/world-model/src/index.js';
import { SceneContextQuery } from '../packages/runtime-api/src/SceneContextQuery.mjs';

const index = new DependencyIndex();
index.add('x','a'); index.add('x','a'); index.add('x','b'); index.add('y','a');
assert.deepEqual([...index.consumers('x')],['a','b']);
assert.equal(index.remove('x','a'),true); assert.equal(index.remove('x','a'),false);
assert.deepEqual([...index.consumers('x')],['b']);
assert.deepEqual([...index.consumers('y')],['a']);
assert.equal(index.remove('x','b'),true); assert.deepEqual([...index.consumers('x')],[]);
const r = new TemporalRuntime({domains:new AnalyticTimeDomains({nowSeconds:()=>0})});
for(const [id,deps] of [['a',['x','y']],['b',['x']],['c',['z']]]) r.register({id,dependencyIds:deps,idempotent:true,evaluate:()=>EvolutionResult.identity()});
assert.equal(r.evaluate({globalTime:0}).evaluated,3); assert.equal(r.evaluate({globalTime:1}).evaluated,0);
assert.equal(r.bumpDependencies(['x','y','x']).wakeCount,2); assert.equal(r.evaluate({globalTime:2}).evaluated,2);
assert.equal(r.unregister('b'),true); assert.equal(r.unregister('b'),false);
assert.equal(r.wakeByDependency('x'),1); assert.equal(r.evaluate({globalTime:3}).evaluated,1);
r.register({id:'b',dependencyIds:['z'],idempotent:true,evaluate:()=>EvolutionResult.identity()});
assert.equal(r.evaluate({globalTime:4}).evaluated,1);
assert.equal(r.wakeByDependency('x'),1); assert.equal(r.evaluate({globalTime:5}).evaluated,1);
assert.equal(r.wakeByDependency('z'),2); assert.equal(r.evaluate({globalTime:6}).evaluated,2);
// External version mutations still observed by readiness/plan.
r.dependencies.bump('x'); assert.equal(r.evaluate({globalTime:7}).evaluated,1);
const g = new IncrementalPropertyGraph(); g.defineSource('x',1); g.defineSource('y',2); g.defineDerived('a',['x','y'],v=>v.x+v.y); g.defineDerived('b',['a'],v=>v.a*2);
assert.equal(g.get('b'),6); assert.equal(g.set('x',3).invalidated,2); assert.equal(g.get('b'),10);
console.log('PASS shared dependency index: duplicates, batch, removal/re-registration, external versions, graph propagation');

const snapshot = new WorldSnapshot({prototypes:{p:{id:'p',values:[1]}},instances:{a:{id:'a',prototypeId:'p',transform:{position:[0,0,0]}},b:{id:'b',prototypeId:'p',transform:{position:[2,0,0]}}},metadata:{values:[4]}});
const delta = new WorldDelta({regionId:snapshot.regionId,fromVersion:0,toVersion:1,changes:[{type:'prototype.set',prototype:{id:'q',values:[2]}},{type:'instance.transform',instanceId:'a',transform:{position:[1,2,3]}},{type:'instance.prototype',instanceId:'a',prototypeId:'q'},{type:'instance.set',instance:{id:'c',prototypeId:'q'}},{type:'instance.delete',instanceId:'b'},{type:'prototype.delete',prototypeId:'p'}]});
const before=snapshot.toJSON(); const next=delta.apply(snapshot);
assert.deepEqual(snapshot.toJSON(),before); assert.equal(next.version,1); assert.equal(next.getInstance('a').prototypeId,'q'); assert.deepEqual(next.getInstance('a').transform.position,[1,2,3]); assert.equal(next.getPrototype('p'),null); assert.equal(next.getInstance('b'),null); assert.equal(next.getInstance('c').prototypeId,'q');
assert.notEqual(next.metadata,snapshot.metadata); assert.ok(Object.isFrozen(next.getInstance('a').transform.position)); assert.throws(()=>next.getInstance('a').transform.position[0]=9,TypeError);
assert.throws(()=>delta.apply(next),/Versão incompatível/);
const bad=new WorldDelta({regionId:snapshot.regionId,fromVersion:0,toVersion:1,changes:[{type:'instance.delete',instanceId:'a'},{type:'instance.transform',instanceId:'a',transform:{position:[0,0,0]}}]}); assert.throws(()=>bad.apply(snapshot),/Instância inexistente/); assert.deepEqual(snapshot.toJSON(),before);
console.log('PASS WorldDelta: all change types, previous snapshot immutable, failure atomic, version checked');

const objs=new Map(Array.from({length:200},(_,i)=>[`i${i}`,{id:`i${i}`,name:`ação 🧪 ${i} ${'é'.repeat(i%3===0?300:20)}`,kind:'box',semantic:{role:'móvel',tags:['á','界','🧪']},position:[i,0,0],rotation:[0,0,0],scale:[1,1,1]}]));
const q=new SceneContextQuery({sandbox:{revision:1,getObject:id=>objs.get(id)}});
const ids=[...objs.keys()]; const fields=['identity','semantic','transform'];
const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
const expected=[];
for(const id of ids){const item=q.inspect({scope:'ids',ids:[id],fields}).items[0];if(bytes(expected)+bytes(item)>65536-8192)break;expected.push(item);}
const page=q.inspect({scope:'ids',ids,fields,limit:200}); assert.deepEqual(page.items,expected); assert.equal(page.nextOffset,expected.length);assert.ok(page.truncated);assert.ok(bytes(page)<=65536);assert.ok(expected.length<200);
const small=q.inspect({scope:'ids',ids:ids.slice(0,10),fields}); assert.equal(small.items.length,10); assert.equal(small.truncated,false);
const later=q.inspect({scope:'ids',ids,fields,offset:page.nextOffset,limit:200}); assert.equal(later.items[0].id,ids[page.nextOffset]); assert.ok(bytes(later)<=65536);
console.log('PASS context: UTF-8 exact legacy admission, page boundary, pagination, final byte budget');

// Trusted abstract system, no scene, no avatar, no DOM, no rendering surface.
const runtime=new TemporalRuntime({domains:new AnalyticTimeDomains({nowSeconds:()=>0})}); let state={n:0}; const events=[];
runtime.register({id:'count',evaluate:({snapshot,t})=>EvolutionResult.changed([{n:snapshot.n+1}],{events:[{t}]})});
const controller=new TemporalExecutionController({runtime,snapshot:()=>{assert.throws(()=>controller.step(9),/andamento/);return {...state};},apply:cycle=>{for(const patch of cycle.changes)state={...state,...patch};return {changed:cycle.changes.length>0,applied:cycle.changes.length};},publishEvents:out=>events.push(...out)&&out.length,setTimer:()=>{throw Error('unexpected timer');}});
const first=controller.step(1); assert.throws(()=>controller.step(2),/andamento/); await first;
await controller.step(2); assert.equal(state.n,2);assert.deepEqual(events,[{t:1},{t:2}]);assert.equal(controller.status(2).statistics.renderInvalidations,0);assert.equal(controller.status(2).statistics.evaluationsCompleted,2);
assert.throws(()=>controller.step(NaN),/inválido/); controller.dispose();assert.throws(()=>controller.step(3),/encerrado/);
console.log('PASS headless explicit step: same temporal pipeline, events, no frames/timers, concurrent step rejected');

const sleepRuntime=new TemporalRuntime({domains:new AnalyticTimeDomains({nowSeconds:()=>0})});
let count=0;
sleepRuntime.register({id:'sleep',evaluate:({t})=>{count++;return t<5?EvolutionResult.sleepUntil(5):EvolutionResult.fixedPoint();}});
const sleepController=new TemporalExecutionController({runtime:sleepRuntime,setTimer:()=>{throw Error('unexpected timer');}});
await sleepController.step(0);assert.equal(count,1);await sleepController.step(4);assert.equal(count,1);await sleepController.step(5);assert.equal(count,2);await sleepController.step(6);assert.equal(count,2);sleepController.dispose();
console.log('PASS headless sleep and fixed points driven by explicit simulation clock');
