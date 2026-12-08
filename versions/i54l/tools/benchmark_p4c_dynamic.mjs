import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {executeProgramRequest} from '../packages/script-runtime/src/ProgramWorkerKernel.js';
import {createDynamicSystemFromPlan} from '../packages/temporal-runtime/src/index.js';
import assert from 'node:assert/strict';
const fixture=process.argv.includes('--trusted-fixture');
let evaluate;
if(fixture){const {runInNewContext}=await import('node:vm');evaluate=(src,endowments)=>runInNewContext(src,{...endowments},{timeout:5000});}
else{await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});evaluate=(src,endowments)=>new globalThis.Compartment(globalThis.harden(endowments)).evaluate(src);}
const source=readFileSync(new URL('../examples/systems/diabetes-pbl.ss',import.meta.url),'utf8').replace(/^program\s*/,''),oracle=JSON.parse(readFileSync(new URL('../examples/systems/diabetes-oracle.json',import.meta.url),'utf8'));
const compile=caseId=>{const r=executeProgramRequest({runId:'benchmark',baseVersion:0,source,mode:'program',snapshot:{caseId},allowedCommands:['system.define'],maxCommands:1},{evaluate});assert.equal(r.type,'program.completed',JSON.stringify(r.error));return r.plan;};
const plans=oracle.scenarios.map(s=>compile(s.id));const cases=oracle.scenarios;
async function measure(fn){const times=[];await fn();for(let i=0;i<15;i++){const start=performance.now();await fn();times.push(performance.now()-start);}times.sort((a,b)=>a-b);return {median_ms:times[7],p95_ms:times[Math.ceil(.95*times.length)-1],samples:times.length};}
const preparation=await measure(()=>{for(const c of cases)compile(c.id);});
const execution=await measure(async()=>{for(let i=0;i<cases.length;i++){const sys=createDynamicSystemFromPlan(plans[i]);for(const t of cases[i].trace){await sys.emit('patient.'+t.action.toLowerCase().replaceAll('_','-'));await sys.advance(t.minutes);}assert.equal(sys.get('patient.score'),cases[i].trace.at(-1).score);sys.dispose();}});
console.log(JSON.stringify({schema:1,node:process.version,platform:process.platform,arch:process.arch,evaluator:fixture?'trusted fixture, not SES':'real SES',workload:{routes:cases.length,actions:cases.reduce((n,c)=>n+c.trace.length,0),requested_steps:cases.reduce((n,c)=>n+c.trace.reduce((a,t)=>a+t.minutes,0),0)},preparation,execution,process_memory_end_bytes:process.memoryUsage(),note:'New baseline only. Preparation excludes subprocess startup; execution includes session construction and event/time processing. Memory is process snapshot, not peak.'},null,2));
