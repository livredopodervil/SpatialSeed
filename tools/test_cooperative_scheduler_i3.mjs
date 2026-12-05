import assert from 'node:assert/strict';
import {createCooperativeScheduler} from '../apps/web/bootstrap/cooperative-scheduler.mjs';
import {SceneProjectionScheduler} from '../packages/incremental-runtime/src/SceneProjectionScheduler.js';
let t=0;const tasks=[], frames=new Map();let frameId=0;
const host={performance:{now:()=>t},setTimeout:fn=>tasks.push(fn),console:{error(){}}};
const next=()=>{assert.ok(tasks.length);tasks.shift()();};
const scheduler=createCooperativeScheduler({host,agingMs:10,capacity:3});
const order=[];
const cancelOld=scheduler.enqueue('presentation','hud',()=>order.push('old'));
scheduler.enqueue('presentation','hud',()=>order.push('new'));
assert.equal(cancelOld(),false);
scheduler.enqueue('maintenance','save',()=>order.push('save'));
scheduler.enqueue('simulation','physics',()=>order.push('physics'));
assert.throws(()=>scheduler.enqueue('authoring','overflow',()=>{}),/saturada/);
assert.equal(tasks.length,1);next();assert.deepEqual(order,['physics']);
next();assert.deepEqual(order,['physics','new']);
t=31;scheduler.enqueue('simulation','fresh',()=>order.push('fresh'));next();assert.equal(order.at(-1),'save');next();assert.equal(order.at(-1),'fresh');
assert.equal(tasks.length,0);
scheduler.enqueue('presentation','slow',()=>{t+=7;});next();assert.equal(scheduler.status().overBudget,1);
scheduler.enqueue('authoring','bad',()=>{throw Error('teste');});scheduler.enqueue('presentation','good',()=>order.push('good'));next();next();assert.equal(scheduler.status().failed,1);assert.equal(order.at(-1),'good');
const cancel=scheduler.enqueue('presentation','cancel',()=>assert.fail('cancelled'));assert.equal(cancel(),true);next();assert.equal(tasks.length,0);
// Native scheduler failure fallback, asynchronous rejection.
const fallbackTasks=[];const native=createCooperativeScheduler({host:{...host,scheduler:{postTask:()=>Promise.reject(Error('unavailable'))},setTimeout:fn=>fallbackTasks.push(fn)}});
native.enqueue('presentation','native',()=>order.push('fallback'));await Promise.resolve();await Promise.resolve();assert.equal(fallbackTasks.length,1);fallbackTasks.shift()();assert.equal(order.at(-1),'fallback');native.dispose();
// Real existing projection queue: preserve frame pacing, full/incremental ordering and synchronous barriers.
const savedRAF=globalThis.requestAnimationFrame,savedCancel=globalThis.cancelAnimationFrame;
globalThis.requestAnimationFrame=fn=>{frames.set(++frameId,fn);return frameId;};globalThis.cancelAnimationFrame=id=>frames.delete(id);
const frame=()=>{const [id,fn]=frames.entries().next().value;frames.delete(id);fn();};
try{
 const changes=[];const projection=new SceneProjectionScheduler({applyFull:(_,m)=>changes.push(['full',m.revision]),applyIncremental:(_,c,m)=>changes.push([c[0].objectId,m.revision]),defer:fn=>scheduler.enqueue('presentation','projection',fn)});
 projection.applyInitial({}, {revision:1});
 projection.enqueue({}, {mode:'full',revision:2});assert.equal(frames.size,1);frame();assert.equal(changes.length,1);next();assert.deepEqual(changes.at(-1),['full',2]);
 projection.enqueue({}, {mode:'incremental',revision:3,changes:[{type:'object-created',objectId:'a'}]});frame();assert.equal(projection.flushPending(),1);assert.deepEqual(changes.at(-1),['a',3]);next();assert.equal(changes.length,3);
 projection.enqueue({}, {mode:'full',revision:4});frame();projection.dispose();next();assert.equal(changes.length,3);
 const legacy=new SceneProjectionScheduler({applyFull:(_,m)=>changes.push(['legacy',m.revision]),applyIncremental:()=>{}});legacy.enqueue({}, {mode:'full',revision:5});frame();assert.deepEqual(changes.at(-1),['legacy',5]);legacy.dispose();
}finally{globalThis.requestAnimationFrame=savedRAF;globalThis.cancelAnimationFrame=savedCancel;}
scheduler.enqueue('presentation','dispose',()=>assert.fail('disposed'));scheduler.dispose();next();assert.equal(scheduler.status().queued,0);assert.throws(()=>scheduler.enqueue('presentation','x',()=>{}),/encerrado/);
console.log('PASS I3: prioridade, envelhecimento, coalescência, saturação, orçamento, fallback, cancelamento e barreira de projeção.');
