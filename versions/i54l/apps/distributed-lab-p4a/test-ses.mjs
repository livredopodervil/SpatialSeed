// Runs against the actual vendored SES and SpatialSeed kernel in the checkout.
import assert from 'node:assert/strict';
import '../../vendor/ses/ses.umd.min.js';
import {executeProgramRequest} from '../../packages/script-runtime/src/ProgramWorkerKernel.js';
import {DEFAULT_SOURCE,makeRequest,reviewPlan} from './AgentPolicy.mjs';
globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});
const now={session:'c'.repeat(32),own:'a'.repeat(32),peer:'b'.repeat(32),local:{x:3,y:5,tick:0},remote:{x:11,y:5,tick:0}};
const run=source=>{const req=makeRequest(now,source,'d'.repeat(32));return {req,result:executeProgramRequest(req,{evaluate:(src,endowments)=>new globalThis.Compartment(globalThis.harden(endowments)).evaluate(src)})};};
const {req,result}=run(DEFAULT_SOURCE);
assert.equal(result.type,'program.completed',JSON.stringify(result));
assert.equal(reviewPlan(result.plan,req).dx,1);
const invalid=run('return {dx:2,dy:0};');
assert.throws(()=>reviewPlan(invalid.result.plan,invalid.req));
const test=run('return {dx:typeof fetch === "undefined" && typeof WebSocket === "undefined" && typeof spatial === "undefined" ? 0 : 2,dy:0};');
assert.equal(reviewPlan(test.result.plan,test.req).dx,0);
console.log('PASS: kernel real + SES, proposta validada e ausência de capabilities de rede/criação');
