import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {executeProgramRequest} from '../packages/script-runtime/src/index.js';
import {SpatialPlanCommitService} from '../packages/script-runtime/src/SpatialPlanCommitService.js';
import {createStageRuntime} from '../apps/web/systems/stage-runtime.js';
import {validateStagePackage,validateStagePresentation} from '../apps/web/systems/stage-contract.js';
import {createDynamicSystemFromPlan} from '../packages/temporal-runtime/src/index.js';
const ses=process.argv.includes('--ses'),vendor=process.argv.includes('--vendor');
let registry={list:()=>['box','cylinder','torus'],normalize:g=>g,label:t=>t};
if(vendor){const {createDefaultGeometryRegistry}=await import('../packages/geometry-registry/src/index.js');registry=createDefaultGeometryRegistry();}
let evaluate;if(ses){await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});evaluate=(src,e)=>new globalThis.Compartment(globalThis.harden(e)).evaluate(src);}else{const {runInNewContext}=await import('node:vm');evaluate=(src,e)=>runInNewContext(src,{...e},{timeout:5000});}
const pkg=JSON.parse(readFileSync(new URL('../apps/web/systems/wilson.stage.json',import.meta.url),'utf8'));
assert.equal(pkg.geometry,readFileSync(new URL('../examples/stages/wilson-geometry.ss',import.meta.url),'utf8'));
assert.equal(pkg.system,readFileSync(new URL('../examples/systems/wilson.ss',import.meta.url),'utf8'));
let serial=0,objects=new Map(),rev=0,commits=0,vis=null;
const sandbox={get revision(){return rev;},getSnapshot:()=>({objects:[...objects.values()]}),getObject:id=>objects.get(id),getObjectWorldMatrix:id=>{const o=objects.get(id);return o?[1,0,0,0,0,1,0,0,0,0,1,0,...o.position,1]:null;},dispatch:()=>{throw Error('No real commit in host harness');}};
const service=new SpatialPlanCommitService({sandbox,editor:{selection:{replaceMany(){}}},regionId:'test',geometryRegistry:registry,appearanceRuntime:{internLegacyMaterial(){}},createId:()=>`object-${++serial}`});
const listeners=new Set();let position=[0,.85,3.1];const gameRuntime={state:'idle',status:()=>({position}),subscribe(fn){listeners.add(fn);fn({state:this.state},{type:'initial'});return()=>listeners.delete(fn);}};
let player=null;const gameStop=()=>{gameRuntime.state='idle';for(const fn of listeners)fn({state:'idle'},{type:'stopped'});};
const plan=(source,allowedCommands,snapshot=null,baseVersion=0)=>{const r=executeProgramRequest({runId:`run-${++serial}`,baseVersion,source,mode:'program',snapshot,geometryTypes:registry.list(),allowedCommands,maxCommands:1000},{evaluate});assert.equal(r.type,'program.completed',JSON.stringify(r.error));return r.plan;};
const commands={async execute(id,args){switch(id){case 'program.plan.prepare':return plan(args.source,['object.create.geometry'],null,rev);case 'program.plan.commit':{const p=service.validate(args.plan);for(const o of p.objects)objects.set(o.id,o);rev++;commits++;return {handles:p.handles,createdIds:p.objects.map(o=>o.id)};}case 'game.start':player=args.characterId;assert.ok(objects.has(player));position=objects.get(player).position;gameRuntime.state='running';return {};case 'game.stop':gameStop();return {};case 'character.animation.clips':return [{name:'Confirmed fixture clip'}];default:throw Error(id);}}};
// Match native synchronous clip query.
const execute=commands.execute;commands.execute=(id,args)=>id==='character.animation.clips'?[{name:'Confirmed fixture clip'}]:execute(id,args);
// Deterministic host clock for lifecycle and deadline tests. Real timers for paired benchmark.
const bench=process.argv.includes('--benchmark');
let t=0,serialTimer=0,workMs=8,waiter=null;
const scheduled=new Map();
const clock={now:()=>t,setTimer(fn,delay){const id=++serialTimer;scheduled.set(id,{fn,due:t+delay});return id;},clearTimer(id){scheduled.delete(id);}};
const next=()=>{assert.equal(scheduled.size,1);return [...scheduled.entries()][0];};
const fire=async(at)=>{const [id,item]=next();scheduled.delete(id);t=at??Math.max(t,item.due);await item.fn();};
const stage=createStageRuntime({commands,sandbox,gameRuntime,prepareSystem:(s,c)=>plan(s,['system.define'],c),validateGeometry:p=>service.validate(p),...(bench?{}:{clock}),onChange(s){if(waiter&&s.time>=20&&!s.busy){const done=waiter;waiter=null;done();}},createVisual:()=>({update(read,sample){if(sample&&read('$playing')){if(bench){const until=performance.now()+workMs;while(performance.now()<until){}}else t+=workMs;}},reset(){},dispose(){}})});
const prepared=await stage.prepare(pkg);await stage.start();position=objects.get(player).position;const h=prepared.presentation.intervalMs;assert.equal(h,40);
if(bench){
 const samples=[];
 for(let i=0;i<4;i++){
  await stage.control('reset');const done=new Promise(resolve=>{waiter=resolve;});const start=performance.now();await stage.control('power');
  let timeout;try{await Promise.race([done,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Benchmark timeout')),10000);})]);}finally{clearTimeout(timeout);}
  const elapsed=performance.now()-start;await stage.control('power');assert.equal(stage.status().time,20);if(i)samples.push(elapsed);
 }
 stage.dispose();samples.sort((a,b)=>a-b);console.log(JSON.stringify({steps:20,interval_ms:h,visual_work_ms:workMs,samples_ms:samples,median_ms:samples[1],ideal_ms:20*h,scope:'Wilson stage; real host timers; synthetic 8 ms visual callback; no WebGL or DOM'}));
}else{
 assert.equal(scheduled.size,0);await stage.advance(2);assert.equal(stage.status().time,2);assert.equal(scheduled.size,0);await stage.control('reset');
 await stage.control('power');assert.equal(next()[1].due,40);await fire(39);assert.equal(stage.status().time,0);assert.equal(next()[1].due,40);
 const running=fire(40);assert.equal(stage.status().busy,true);await assert.rejects(stage.advance(1),/ocupada/);await running;assert.equal(stage.status().time,1);assert.equal(t,48);assert.equal(next()[1].due,80);
 await fire(90);assert.equal(stage.status().time,2);assert.equal(next()[1].due,120);
 await fire(205);assert.equal(stage.status().time,3);assert.equal(next()[1].due,213);await fire();assert.equal(stage.status().time,4);await fire();assert.equal(stage.status().time,5);assert.equal(next()[1].due,240);
 // Large suspension: drop wall-clock debt; do not jump model time.
 await fire(10000);assert.equal(stage.status().time,6);assert.equal(next()[1].due,10040);
 // Continuous overload: after four consecutive overdue callbacks, reanchor.
 workMs=65;for(let i=0;i<4;i++)await fire();assert.ok(next()[1].due>t);assert.equal(next()[1].due,t+h);workMs=8;
 const stale=next()[1].fn;await stage.control('power');assert.equal(scheduled.size,0);const paused=stage.status().time;t+=5000;await stale();assert.equal(stage.status().time,paused);
 await stage.control('power');const resumeDue=next()[1].due;assert.equal(resumeDue,t+32);await stale();assert.equal(next()[1].due,resumeDue);await fire();assert.equal(stage.status().time,paused+1);
 await stage.control('reset');assert.equal(stage.status().time,0);assert.equal(scheduled.size,0);await stage.control('power');const stopped=next()[1].fn;gameStop();assert.equal(scheduled.size,0);assert.equal(stage.status().active,false);await stopped();assert.equal(scheduled.size,0);stage.dispose();
 console.log('PASS O4: manual steps, no concurrent step, absolute deadlines, early wake, drift, bounded catch-up, suspension, pause/resume, stale callback, reset, external stop; '+(ses?'real SES':'trusted fixture')+'; no browser/WebGL');
}
