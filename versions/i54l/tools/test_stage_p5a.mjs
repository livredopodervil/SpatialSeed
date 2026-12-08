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
const stage=createStageRuntime({commands,sandbox,gameRuntime,prepareSystem:(s,c)=>plan(s,['system.define'],c),validateGeometry:p=>service.validate(p),createVisual:p=>{vis={p,records:[],resets:0,disposed:false,update(read,sample){this.records.push({point:p.tracks[1].xyz.map(v=>typeof v==='string'?read(v):v),playing:read('$playing'),B:read('field.B'),sample});},reset(){this.resets++;this.records=[];},dispose(){this.disposed=true;}};return vis;}});
assert.throws(()=>validateStagePackage({...pkg,entry:[1,2]}));
let prepared=await stage.prepare({...pkg,entry:[0,.9,2.9]});assert.equal(commits,0);assert.equal(prepared.presentation.controls.length,6);assert.equal(prepared.presentation.tracks.length,3);
const probe=createDynamicSystemFromPlan(prepared.model);assert.throws(()=>validateStagePresentation({...prepared.geometry.result.value,controls:[{id:'bad',label:'bad',target:prepared.geometry.result.value.controls[0].target,action:'event',event:'bad'}]},prepared.geometry,probe));probe.dispose();
rev++;await assert.rejects(stage.start(),/obsoleto/);assert.equal(commits,0);
prepared=await stage.prepare({...pkg,entry:[0,.9,2.9]});const started=await stage.start();assert.equal(commits,1);assert.equal(started.player,player);assert.deepEqual(objects.get(player).position,[0,.9,2.9]);assert.equal(stage.status().playing,false);assert.equal(stage.status().time,0);
const p0=vis.records.at(-1).point;await stage.advance(20);assert.equal(stage.status().time,20);assert.notDeepEqual(vis.records.at(-1).point,p0);await stage.control('reverse');assert.equal(vis.records.at(-1).B,-2);await stage.control('more');assert.equal(vis.records.at(-1).B,-1.5);
position=[90,1,90];await assert.rejects(stage.control('more'),/Aproxime/);assert.equal(vis.records.at(-1).B,-1.5);position=[0,.9,2.9];await stage.control('power');assert.equal(stage.status().playing,true);assert.equal(vis.records.at(-1).playing,true);await new Promise(r=>setTimeout(r,100));await stage.control('power');assert.equal(stage.status().playing,false);assert.ok(stage.status().time>20);await stage.control('reset');assert.equal(stage.status().time,0);assert.equal(vis.records.at(-1).B,2);assert.equal(vis.resets,1);assert.deepEqual(vis.records.at(-1).point,p0);
gameStop();assert.equal(stage.status().active,false);assert.equal(vis.disposed,true);assert.equal(objects.size,prepared.geometryCount);stage.dispose();
console.log('PASS P5A: review, stale plan, explicit spawn, native game dispatch harness, event/proximity, temporal stepping, play/pause/reset, cleanup; '+(ses?'SES':'trusted fixture')+(vendor?' + actual geometry registry':' + geometry registry fixture')+'; no browser/WebGL');
