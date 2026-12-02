import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {executeProgramRequest} from '../packages/script-runtime/src/ProgramWorkerKernel.js';
import {DynamicSystem,createDynamicSystemFromPlan} from '../packages/temporal-runtime/src/index.js';
import {GameSessionState} from '../packages/game-runtime/src/index.js';
import {SimulationSessionState} from '../packages/core/src/index.js';
const ses=process.argv.includes('--ses');
let evaluate;
if(ses){await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});evaluate=(src,endowments)=>new globalThis.Compartment(globalThis.harden(endowments)).evaluate(src);}else{
  // ONLY trusted fixture scripts in this test; never use this evaluator for user input.
  const {runInNewContext}=await import('node:vm');evaluate=(src,endowments)=>runInNewContext(src,{...endowments},{timeout:5000});
}
const req=(source,snapshot=null,allowedCommands=['system.define'])=>({runId:'p4c-test',baseVersion:0,seed:0,source,mode:'program',allowedCommands,geometryTypes:[],maxCommands:1,snapshot});
const load=(file,context=null)=>{const src=readFileSync(new URL('../examples/systems/'+file,import.meta.url),'utf8').replace(/^program\s*/,''),r=executeProgramRequest(req(src,context),{evaluate});assert.equal(r.type,'program.completed',JSON.stringify(r.error));return r.plan;};
assert.equal(GameSessionState,SimulationSessionState);
const state=new GameSessionState();state.start({items:[{id:'a',value:{x:1}},{id:'b',value:{x:2}}]});const before=state.snapshot();assert.throws(()=>state.replaceMany([{id:'a',value:{x:3}},{id:'bad',value:0}]));assert.deepEqual(state.snapshot(),before);
assert.equal(executeProgramRequest(req('return typeof system',null,[]),{evaluate}).plan.result.value,'undefined');
assert.equal(executeProgramRequest(req('system.define({});system.define({});'),{evaluate}).type,'program.failed');
if(ses){const a=executeProgramRequest(req('return [typeof fetch,typeof WebSocket,typeof spatial,typeof process,typeof document]'),{evaluate});assert.deepEqual(a.plan.result.value,Array(5).fill('undefined'));}
const plan=load('population.ss');assert.throws(()=>createDynamicSystemFromPlan(plan,{baseVersion:1}));const p=createDynamicSystemFromPlan(plan);let expected=10;for(let i=0;i<50;i++)expected+=.05*expected*(1-expected/100);await p.advance(50);assert.ok(Math.abs(p.get('population.n')-expected)<1e-12);assert.equal(p.get('population.fraction'),p.get('population.n')/100);assert.deepEqual(p.status().characters,[]);await p.emit('population.reset');assert.equal(p.get('population.n'),10);assert.equal(p.get('population.fraction'),.1);p.dispose();await assert.rejects(p.advance(1));
const q=createDynamicSystemFromPlan(load('queue.ss'));await q.emit('worker.pause');for(let i=0;i<3;i++)await q.emit('queue.arrive');await q.advance(4);assert.equal(q.get('queue.waiting'),3);await q.emit('worker.resume');await q.advance(5);assert.equal(q.get('queue.waiting'),0);assert.equal(q.get('queue.served'),3);assert.deepEqual(q.status().characters,['worker']);await assert.rejects(q.emit('not.exists'));const busy=q.advance(1);await assert.rejects(q.advance(1));await busy;q.dispose();
const base={version:'spatialseed.system/1',id:'test',timeUnit:'step',entities:[{id:'x',state:{n:1}}]};
assert.throws(()=>new DynamicSystem({...base,operators:[{id:'a',entity:'x',set:{n:['get','bad']}}]}),/Referência/);
assert.throws(()=>new DynamicSystem({...base,operators:[{id:'a',entity:'x',set:{n:1}},{id:'b',entity:'x',set:{n:2}}]}),/concorrentes/);
assert.throws(()=>new DynamicSystem({...base,events:[{id:'bad',entity:'x',rules:[{set:{n:['eval','1']}}]}]}),/Operador/);
const bad=new DynamicSystem({...base,events:[{id:'bad',entity:'x',rules:[{set:{n:['div',1,0]}}]}]});await assert.rejects(bad.emit('bad'));assert.equal(bad.get('x.n'),1);bad.dispose();
console.log('PASS general state alias, transactional batch, permissions, stale plan, population, derived, queue, explicit character, rejection and concurrent stepping');
const oracle=JSON.parse(readFileSync(new URL('../examples/systems/diabetes-oracle.json',import.meta.url),'utf8'));
let count=0;for(const scenario of oracle.scenarios){const sys=createDynamicSystemFromPlan(load('diabetes-pbl.ss',{caseId:scenario.id}));for(const t of scenario.trace){await sys.emit('patient.'+t.action.toLowerCase().replaceAll('_','-'));assert.equal(sys.get('patient.actionMinutes'),t.minutes);await sys.advance(t.minutes);const v=sys.snapshot().state.items[0].value;for(const [key,expected] of Object.entries(t.state))assert.deepEqual(v[key],expected,`${scenario.id}/${t.action}/${key}`);for(const key of ['elapsed','score','finished','feedback','classification'])assert.deepEqual(v[key],t[key],`${scenario.id}/${t.action}/${key}`);assert.equal(v.outcome,t.outcome??'');for(const [key,fields] of Object.entries(t.observed)){assert.equal(v[`obs-${key}-present`],true);for(const [sub,val] of Object.entries(fields))assert.deepEqual(v[`obs-${key}-${sub}`],val,`${scenario.id}/${t.action}/${key}.${sub}`);}count++;}sys.dispose();console.log('PASS clinical trace',scenario.id,scenario.trace.length);}
console.log(`PASS ${oracle.scenarios.length} clinical routes / ${count} action-state comparisons; evaluator ${ses?'real SES':'trusted fixture (not SES)'}`);
