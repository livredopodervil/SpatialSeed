// DOM/Worker contract harness. No visual layout claim; optional SES uses real evaluator.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {executeProgramRequest} from '../packages/script-runtime/src/index.js';
const root=new URL('../apps/web/systems/',import.meta.url);
const examples=JSON.parse(readFileSync(new URL('examples.json',root),'utf8'));
const optional=JSON.parse(readFileSync(new URL('../examples/catalogs/systems-optional.json',import.meta.url),'utf8'));
assert.deepEqual(Object.keys(examples),['wilson']);
const html=readFileSync(new URL('index.html',root),'utf8');
class Element{
  constructor(tag='div'){this.tag=tag;this.children=[];this.dataset={};this.value='';this.disabled=false;this.textContent='';this.attrs={};}
  append(...nodes){this.children.push(...nodes);if(this.tag==='select'&&!this.value)this.value=nodes[0]?.value??'';}
  replaceChildren(...nodes){this.children=[...nodes];if(this.tag==='select')this.value=nodes[0]?.value??'';}
  setAttribute(k,v){this.attrs[k]=v;}
  get options(){return this.children;}
  click(){this.onclick?.();}
}
const ids=new Map([...html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"/g)].map(([,tag,id])=>[id,new Element(tag)]));
const $=id=>{assert.ok(ids.has(id),`missing DOM id ${id}`);return ids.get(id);};
$('example').value='wilson';$('case').value='hypo';$('steps').value='1';
let downloads=[];globalThis.document={getElementById:$,createElement:t=>{const e=new Element(t);if(t==='a')e.click=()=>downloads.push(e.download);return e;},createElementNS:(_,t)=>new Element(t)};
globalThis.fetch=async()=>({ok:true,json:async()=>structuredClone(examples)});
let evaluate;if(process.argv.includes('--ses')){await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});evaluate=(src,endowments)=>new globalThis.Compartment(globalThis.harden(endowments)).evaluate(src);}else{const {runInNewContext}=await import('node:vm');evaluate=(src,endowments)=>runInNewContext(src,{...endowments},{timeout:5000});}
// In-process harness only, never the production Worker or evaluation of untrusted files.
globalThis.Worker=class{listeners=new Map();addEventListener(k,f){this.listeners.set(k,f);}removeEventListener(k){this.listeners.delete(k);}terminate(){this.listeners.clear();}postMessage(m){queueMicrotask(()=>{const f=this.listeners.get('message');if(f)f({data:executeProgramRequest(m.request,{evaluate})});});}};
await import('../apps/web/systems/lab.js');
const click=async id=>{await $(id).onclick();};
async function prepare(){await click('prepare');assert.equal($('start').disabled,false,$('status').textContent);await click('start');assert.equal($('run').disabled,false,$('status').textContent);}
$('systems-catalog-file').files=[{size:100,text:async()=>JSON.stringify(optional)}];await $('systems-catalog-file').onchange();assert.equal($('example').value,'population');await prepare();await click('run');assert.match($('status').textContent,/tempo 50 step/);assert.ok($('chart').children.some(e=>e.tag==='polyline'));
$('source').value='program system.define({});';$('source').oninput();assert.equal($('start').disabled,true);await click('prepare');assert.equal($('start').disabled,true);assert.equal($('status').dataset.error,'true');
$('example').value='queue';$('example').onchange();await prepare();await click('run');assert.match($('status').textContent,/tempo 3 minute/);assert.ok($('state').children.some(e=>e.children[0].textContent.includes('personagem abstrato')));
$('example').value='diabetes';$('example').onchange();await prepare();await click('run');assert.match($('status').textContent,/tempo 26 minute/);assert.equal($('series').value,'patient.g');await click('save-state');await click('save-plan');assert.deepEqual(downloads,['spatialseed-system-snapshot.json','spatialseed-system-plan.json']);
$('example').value='wilson';$('example').onchange();await prepare();assert.equal($('axis-x').value,'x');assert.equal($('axis-y').value,'z');assert.equal($('extent').value,'1.35');await click('run');assert.match($('status').textContent,/tempo 120 step/);assert.match($('projection-note').textContent,/electron/);assert.ok($('projection').children.some(e=>e.tag==='g'&&e.children.some(c=>c.tag==='polyline')));$('event').value='field.reverse';await click('emit');assert.match($('status').textContent,/tempo 120 step/);const running=$('play').onclick();assert.equal($('pause').disabled,false);await new Promise(r=>setTimeout(r,70));await click('pause');await running;assert.equal($('play').disabled,false);assert.equal($('pause').disabled,true);
const doc=readFileSync(new URL('agent-handbook.md',root),'utf8');for(const token of ['system.define','spatial.room','8f2d6354cecf46cebb0ef035e23d80ea616d5dcd','diabetes-pbl.ss','wilson.ss','1878f40a80b6101bee0f5489fa8ca7a5bb23805d','AGENTS.md','DISTRIBUTED_WORLDS_HANDOFF.md'])assert.ok(doc.includes(token),token);
console.log('PASS visual lab wiring: population, invalid plan, retry, queue, clinical replay, Wilson projection and play/pause, chart, exports; '+(process.argv.includes('--ses')?'real SES evaluator in harness':'trusted fixture evaluator')+'; no real DOM/layout/Worker test');
