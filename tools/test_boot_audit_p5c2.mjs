import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../apps/web/index.html',import.meta.url),'utf8');
const code=html.match(/<script id="ss-boot-audit">([\s\S]*?)<\/script>/)[1];
function fixture(enabled){let body=[],saved=null,buffer=0;const window={},document={body:{append:e=>body.push(e)},documentElement:{dataset:{build:'fixture'}},visibilityState:'visible',createElement:()=>({style:{},setAttribute(){},click(){},remove(){}})};
 const performance={now:()=>125,getEntriesByType:k=>k==='resource'?[{name:'https://example.test/a.js?private=secret',initiatorType:'script',startTime:10,duration:20,transferSize:100,encodedBodySize:80,decodedBodySize:150,workerStart:0,responseEnd:30}]:[],setResourceTimingBufferSize:n=>buffer=n};
 class MockURL extends URL{static createObjectURL(b){saved=b;return 'blob:fixture';}static revokeObjectURL(){}}
 runInNewContext(code,{window,document,performance,location:{href:'https://example.test/apps/web/'+(enabled?'?bootAudit=1&scenario=local':'') ,origin:'https://example.test'},navigator:{onLine:true},matchMedia:()=>({matches:false}),URL:MockURL,Blob,Date,console,setTimeout:()=>0});return {window,body,get saved(){return saved;},get buffer(){return buffer;}};}
const off=fixture(false);assert.equal(off.buffer,0);assert.equal(off.body.length,0);assert.equal(off.window.__SS_BOOT_AUDIT__,undefined);
const on=fixture(true);assert.equal(on.buffer,2048);on.window.__SS_BOOT_AUDIT__.mark({stage:'start',percent:10,ms:50});on.window.__SS_BOOT_AUDIT__.mark({stage:'done',percent:100,ms:120});on.window.__SS_BOOT_AUDIT__.finish('ready');on.body[0].onclick();const r=JSON.parse(await on.saved.text());assert.equal(r.state,'ready');assert.equal(r.marks[1].sincePreviousMs,70);assert.equal(r.transferBytesReported,100);assert.equal(r.resources[0].path,'/a.js');assert.equal(r.scenario,'local');assert.ok(!JSON.stringify(r).includes('secret'));
console.log('PASS boot audit opt-in, no default buffer/DOM changes, phase delta, resource export, query stripping (host fixture)');
