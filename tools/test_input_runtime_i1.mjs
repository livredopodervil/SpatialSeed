import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInputRuntime} from '../apps/web/bootstrap/input-runtime.mjs';
let time=100;
const clock={now:()=>time,timeOrigin:1760000000000};
class Target {
  listeners=new Map();
  addEventListener(type,fn,opts){assert.equal(opts.capture,true);assert.equal(opts.passive,true);this.listeners.set(type,fn);}
  removeEventListener(type,fn){assert.equal(this.listeners.get(type),fn);this.listeners.delete(type);}
  send(type,fields={}){this.listeners.get(type)?.({type,target:this,timeStamp:time-2,...fields});}
}
const win=new Target(),doc=new Target();
const input=createInputRuntime({clock,edgeCapacity:4,sampleCapacity:5});
input.attach(win,doc); const audio=input.cursor(),physics=input.cursor();
const point=(id,x)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:10,pressure:.5,buttons:1});
win.send('pointerdown',point(1,10));win.send('pointerdown',point(2,20));
win.send('pointermove',{...point(1,13),getCoalescedEvents:()=>[{...point(1,11),timeStamp:96},{...point(1,13),timeStamp:98}]});
assert.deepEqual(input.latest().pointers.map(p=>[p.id,p.x]),[[1,13],[2,20]]);
win.send('pointerup',point(2,20));
assert.equal(input.latest().pointers.length,1);
const a=audio.read(2),b=audio.read(20),c=physics.read(20);
assert.deepEqual([...a.events,...b.events],c.events);
assert.deepEqual(c.events.map(e=>e.type),['pointerdown','pointerdown','pointermove','pointermove','pointerup']);
assert.deepEqual(c.events.map(e=>e.seq),[1,2,3,4,5]);assert.equal(c.events[0].time,98);
assert.equal(c.events[0].received,100);assert.equal(c.lostEdges,0);assert.equal(c.lostSamples,0);
const slow=input.cursor();
for(let i=0;i<20;i++){time++;win.send('pointermove',point(1,20+i));}
win.send('pointerup',point(1,40));win.send('keydown',{code:'Space'});win.send('keyup',{code:'Space'});
const d=slow.read();assert.equal(d.lostEdges,0);assert.equal(d.lostSamples,15);assert.equal(d.events.filter(e=>e.type==='pointerup').length,1);assert.equal(d.events.filter(e=>e.type==='keydown').length,1);
assert.deepEqual(input.latest(),{pointers:[],keys:[]});
const late=input.cursor();for(let i=0;i<3;i++){win.send('keydown',{code:'KeyW'});win.send('keyup',{code:'KeyW'});}
assert.equal(late.read().lostEdges,2);
const before=input.status().sequence;win.send('keydown',{code:'KeyW',target:{isContentEditable:true}});win.send('keydown',{code:'KeyQ'});win.send('pointerdown',{...point(3,0),target:{closest:()=>({})}});assert.equal(input.status().sequence,before);
win.send('pointerdown',point(3,0));win.send('keydown',{code:'KeyW'});win.send('blur',{target:{}});assert.equal(input.latest().keys.length,1);win.send('blur');assert.deepEqual(input.latest(),{pointers:[],keys:[]});assert.equal(input.cursor({from:'oldest'}).read().events.at(-1).type,'input.reset');
win.send('pointerdown',point(4,0));doc.hidden=true;doc.send('visibilitychange');assert.equal(input.latest().pointers.length,0);
const stats=input.status();assert.equal(stats.attached,true);assert(stats.eventLagMaxMs>=2);assert(stats.handlers>0);assert.equal(stats.thread,'main-browser');
input.dispose();assert.equal(win.listeners.size,0);assert.equal(doc.listeners.size,0);assert.equal(input.status().attached,false);
// Integration assertions complement, but do not replace, the real runtime test.
const boot=readFileSync(new URL('../apps/web/bootstrap/createWebRuntime.js',import.meta.url),'utf8');assert.match(boot,/queries\.register\("input\.status"/);assert.match(boot,/runtime\.onDispose\(\(\)=>inputRuntime\.dispose\(\)\)/);
const frame=readFileSync(new URL('../apps/web/player/frame.mjs',import.meta.url),'utf8');assert.match(frame,/tell\(\x27spatialseed\.player\.exit\x27,\{[^\n]*\bcleanupMs:performance\.now\(\)-at\b[^\n]*\binput:web\.inputRuntime\?\.status\(\)\?\?null/);
console.log('PASS I1: independent cursors, multitouch, coalescing, overflow, key edges, focus reset, privacy, lifecycle and integration wiring.');
