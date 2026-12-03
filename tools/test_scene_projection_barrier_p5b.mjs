import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SceneProjectionScheduler} from '../packages/incremental-runtime/src/SceneProjectionScheduler.js';
const savedRaf=globalThis.requestAnimationFrame,savedCancel=globalThis.cancelAnimationFrame;
const scheduled=new Map();let serial=0;
globalThis.requestAnimationFrame=cb=>{scheduled.set(++serial,cb);return serial;};
globalThis.cancelAnimationFrame=id=>scheduled.delete(id);
const projected=new Map(),applied=[];
const scheduler=new SceneProjectionScheduler({applyIncremental:(state,changes,{revision})=>{for(const c of changes){if(c.type==='object-deleted')projected.delete(c.objectId);else projected.set(c.objectId,c.object);}applied.push(revision);},applyFull:(state,{revision})=>{projected.clear();for(const o of state.objects)projected.set(o.id,o);applied.push(revision);},interactionActive:()=>true});
try {
  scheduler.applyInitial({objects:[]},{revision:1});
  const ship={id:'ship'},wing={id:'wing'};
  scheduler.enqueue({objects:[ship]}, {mode:'incremental',changes:[{type:'object-created',objectId:'ship',object:ship}],revision:2});
  scheduler.enqueue({objects:[ship,wing]}, {mode:'incremental',changes:[{type:'object-created',objectId:'wing',object:wing}],revision:3});
  // Reproduce the lifecycle race without executing a browser frame.
  assert.equal(projected.size,0);assert.equal(scheduled.size,1);
  assert.equal(scheduler.flushPending(),1);assert.deepEqual([...projected.keys()],['ship','wing']);assert.equal(scheduled.size,0);assert.equal(scheduler.status().lastAppliedRevision,3);
  assert.equal(scheduler.flushPending(),0);assert.deepEqual(applied,[1,3]);
  scheduler.enqueue({objects:[wing]},{mode:'full',revision:4});
  assert.equal(scheduler.flushPending(),1);assert.deepEqual([...projected.keys()],['wing']);
  scheduler.enqueue({objects:[]},{mode:'incremental',changes:[{type:'object-deleted',objectId:'wing',previousObject:wing}],revision:5});
  assert.equal(scheduled.size,1);const [id,cb]=scheduled.entries().next().value;scheduled.delete(id);cb();assert.equal(projected.size,0);assert.equal(scheduler.status().lastAppliedRevision,5);assert.equal(scheduler.flushPending(),0);
  scheduler.dispose();assert.equal(scheduler.flushPending(),0);assert.equal(scheduler.enqueue({objects:[]},{mode:'full'}),false);
  const host=readFileSync(new URL('../apps/web/bootstrap/createWebRuntime.js',import.meta.url),'utf8');
  const start=host.indexOf('sceneProjection.flushPending();');assert.ok(start>=0&&start<host.indexOf('await retainOnlyCharacterVisual(selectedId);',start));
  assert.match(host,/createVisual: presentation=>\{[\s\S]*?sceneProjection\.flushPending\(\);\s*return createStageVisual/);
  console.log('PASS projection barrier: deferred creation, merged updates, exact revision, full replacement, normal scheduling, cancellation, dispose; host source wiring; not WebGL.');
} finally {scheduler.dispose();if(savedRaf===undefined)delete globalThis.requestAnimationFrame;else globalThis.requestAnimationFrame=savedRaf;if(savedCancel===undefined)delete globalThis.cancelAnimationFrame;else globalThis.cancelAnimationFrame=savedCancel;}
