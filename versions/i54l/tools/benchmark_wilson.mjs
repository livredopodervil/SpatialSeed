import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {executeProgramRequest} from '../packages/script-runtime/src/ProgramWorkerKernel.js';
import {createDynamicSystemFromPlan} from '../packages/temporal-runtime/src/index.js';
import {projectHistory} from '../apps/web/systems/projection.js';
const fixture=process.argv.includes('--trusted-fixture');let evaluate;
if(fixture){const {runInNewContext}=await import('node:vm');evaluate=(src,endowments)=>runInNewContext(src,{...endowments},{timeout:5000});}else{await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});evaluate=(src,endowments)=>new globalThis.Compartment(globalThis.harden(endowments)).evaluate(src);}
const source=readFileSync(new URL('../examples/systems/wilson.ss',import.meta.url),'utf8').replace(/^program\s*/,'');
const prepare=()=>{const r=executeProgramRequest({runId:'wilson-bench',baseVersion:0,source,mode:'program',snapshot:null,allowedCommands:['system.define'],maxCommands:1},{evaluate});assert.equal(r.type,'program.completed',JSON.stringify(r.error));return r.plan;};
const plan=prepare();let history;
async function measure(fn){const times=[];await fn();for(let i=0;i<15;i++){const t=performance.now();await fn();times.push(performance.now()-t);}times.sort((a,b)=>a-b);return {median_ms:times[7],p95_ms:times[14],samples:15};}
const preparation=await measure(prepare);
const execution=await measure(async()=>{const s=createDynamicSystemFromPlan(plan);history=[];for(let t=0;t<=120;t++){if(t)await s.advance(1);const fields={};for(const e of s.snapshot().state.items)for(const [k,v] of Object.entries(e.value))if(typeof v==='number')fields[`${e.id}.${k}`]=v;history.push({time:t,fields});}assert.equal(s.status().time,120);s.dispose();});
const projection=await measure(()=>{for(let i=0;i<100;i++)assert.equal(projectHistory(history,'x','z',{extent:1.35}).paths.length,3);});projection.median_ms/=100;projection.p95_ms/=100;projection.batch=100;
console.log(JSON.stringify({schema:1,node:process.version,arch:process.arch,platform:process.platform,evaluator:fixture?'trusted fixture, not SES':'real SES',workload:{particles:3,steps:120,samples:121},preparation,execution,projection,process_memory_end_bytes:process.memoryUsage(),note:'New baseline, execution includes snapshot collection; projection excludes DOM and paint.'},null,2));
