import assert from 'node:assert/strict';
import {executeProgramRequest} from '../packages/script-runtime/src/ProgramWorkerKernel.js';
import {createDynamicSystemFromPlan, DynamicSystem} from '../packages/temporal-runtime/src/index.js';
const ses=process.argv.includes('--ses');
let evaluate;
if(ses){await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});evaluate=(src,endowments)=>new globalThis.Compartment(globalThis.harden(endowments)).evaluate(src);}
else {const {runInNewContext}=await import('node:vm');evaluate=(src,endowments)=>runInNewContext(src,{...endowments},{timeout:5000});}
const model={version:'spatialseed.system/1',id:'math-test',timeUnit:'step',entities:[{id:'signal',state:{phase:0,out:0,guard:7}},{id:'view',state:{offset:1}}],derived:[{entity:'signal',field:'wave',expr:['add',['sin',['get','phase']],['mul',0.5,['cos',['get','phase']]],0.25]},{entity:'view',field:'sum',expr:['add',['get','signal.wave'],['get','offset']]}],operators:[{id:'tick',entity:'signal',set:{phase:['add',['get','phase'],Math.PI/2],out:['get','wave']}}],events:[{id:'signal.invalid',entity:'signal',rules:[{set:{guard:99,out:['sqrt',-1]}}]}]};
const result=executeProgramRequest({runId:'p5c1',baseVersion:0,source:'system.define('+JSON.stringify(model)+')',mode:'program',allowedCommands:['system.define'],maxCommands:1},{evaluate});
assert.equal(result.type,'program.completed',JSON.stringify(result.error));
const system=createDynamicSystemFromPlan(result.plan);
const near=(a,b,tol=1e-12)=>assert.ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
near(system.get('signal.wave'),.75);near(system.get('view.sum'),1.75);
await system.advance(1);near(system.get('signal.out'),.75);near(system.get('view.sum'),2.25);
await system.advance(1);near(system.get('signal.out'),1.25);near(system.get('view.sum'),.75);
await assert.rejects(async()=>system.emit('signal.invalid'));assert.equal(system.get('signal.guard'),7);near(system.get('signal.out'),1.25);system.dispose();
const exprModel=expr=>({version:'spatialseed.system/1',id:'expression',timeUnit:'step',entities:[{id:'e',state:{x:0}}],derived:[{entity:'e',field:'result',expr:['if',['eq',['get','x'],0],expr,0]}]});
const read=expr=>{const d=new DynamicSystem(exprModel(expr));try{return d.get('e.result');}finally{d.dispose();}};
const checks=[[['sin',Math.PI/2],1],[['cos',Math.PI],-1],[['atan2',1,0],Math.PI/2],[['sqrt',9],3],[['hypot',3,4],5],[['abs',-2],2],[['floor',-1.2],-2],[['ceil',-1.2],-1],[['clamp',9,0,2],2],[['mod',-1,5],4],[['mod',-10,5],0],[['lerp',10,20,0.25],12.5],[['lerp',10,20,2],30],[['add',1,2,3,4],10],[['mul',2,3,4],24],[['min',4,2,3],2],[['max',4,2,3],4],[['if',true,1,['sqrt',-1]],1],[['and',false,['sqrt',-1]],false],[['or',true,['sqrt',-1]],true]];
for(const [expr,expected] of checks){const got=read(expr);if(typeof expected==='number')near(got,expected);else assert.equal(got,expected);}
assert.ok(Object.is(read(['mod',-10,5]),0));
const hash=read(['hash1d',42,17]);assert.ok(hash>=0&&hash<1);assert.equal(hash,read(['hash1d',42,17]));assert.notEqual(hash,read(['hash1d',42,18]));
for(const expr of [['sqrt',-1],['mod',1,0],['mod',1,-2],['clamp',0,2,1],['lerp',1,2,'0'],['sin',true],['hash1d',-1,0],['hash1d',0,4294967296],['hash1d',1.1,0],['mul',1e308,1e308,2],['sin',0,1],['clamp',0,1],['unknown',1],['add',1],['add',...Array(33).fill(1)]])assert.throws(()=>read(expr),JSON.stringify(expr));
console.log('PASS P5C-1: new math, bounded composition, cross-entity derived graph, temporal updates, invalid event atomic rejection; '+(ses?'real SES':'trusted VM fixture'));
