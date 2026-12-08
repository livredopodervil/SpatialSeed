import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
class El {
 constructor(){this.hidden=true;this.textContent='';this.value='';this.children=[];this.contentWindow={};}
 replaceChildren(...x){this.children=x;} setAttribute(){} focus(){} remove(){this.removed=true;} scrollIntoView(){} click(){this.clicked=true;}
}
const elements=new Map();const get=id=>{if(!elements.has(id))elements.set(id,new El());return elements.get(id);};
let message, timers=[], download, beforeUnload;
globalThis.document={getElementById:get,createElement:()=>new El()};
globalThis.window={addEventListener:(type,fn)=>{if(type==='message')message=fn;if(type==='beforeunload')beforeUnload=fn;},removeEventListener:(type,fn)=>{if(type==='beforeunload'&&beforeUnload===fn)beforeUnload=undefined;}};
Object.defineProperty(globalThis,'navigator',{value:{onLine:true},configurable:true});
globalThis.location={href:'http://fixture.test/apps/web/player/',origin:'http://fixture.test'};
globalThis.fetch=async()=>({ok:true,json:async()=>({version:'spatialseed.player-index/1',entries:[]})});
globalThis.setTimeout=(fn,ms)=>{timers.push({fn,ms});return timers.length;};globalThis.clearTimeout=()=>{};
URL.createObjectURL=blob=>{download=blob;return 'blob:fixture';};
await import('../apps/web/player/player.mjs');
timers.find(x=>x.ms===300).fn();
let frame=get('frameHost').children[0];
const send=d=>message({origin:location.origin,source:frame.contentWindow,data:{type:'spatialseed.boot',...d}});
// Messages from another origin cannot trigger recovery.
message({origin:'https://foreign.test',source:frame.contentWindow,data:{type:'spatialseed.boot',code:'PWA_BUILD_MISMATCH'}});assert.equal(frame.removed,undefined);
send({stage:'Atualização PWA necessária',percent:20,code:'PWA_BUILD_MISMATCH',publishedBuild:'new-build',controllerBuild:'old-build',waitingBuild:'new-build',error:'falha de teste'});
assert.equal(frame.removed,true);assert.equal(get('recovery').hidden,false);assert.equal(get('audit').hidden,false);assert.match(get('status').textContent,/new-build/);assert.match(get('status').textContent,/old-build/);assert.match(get('status').textContent,/falha de teste/);
get('audit').onclick();const audit=JSON.parse(await download.text());assert.equal(audit.failure.code,'PWA_BUILD_MISMATCH');assert.equal(audit.failure.waitingBuild,'new-build');assert.equal(audit.failure.controllerBuild,'old-build');
// Retry through the original launch path. A generic boot failure must not offer PWA recovery.
get('source').value='program\nconst x=1;';get('start').onclick();assert.equal(typeof beforeUnload,'function');frame=get('frameHost').children[0];send({stage:'Erro: configuração',percent:0,code:'BOOT_FAILED',error:'configuração indisponível'});
assert.equal(beforeUnload,undefined);assert.equal(get('recovery').hidden,true);assert.match(get('status').textContent,/configuração indisponível/);get('audit').onclick();assert.equal(JSON.parse(await download.text()).failure.code,'BOOT_FAILED');
// A valid frame can report a stage failure; persist the diagnostic before discard.
get('source').value='program\nconst x=1;';get('start').onclick();frame=get('frameHost').children[0];frame.contentWindow.postMessage=()=>{};
const token=new URL(frame.src).searchParams.get('launchToken');message({origin:location.origin,source:frame.contentWindow,data:{type:'spatialseed.player.ready',token}});
message({origin:location.origin,source:frame.contentWindow,data:{type:'spatialseed.player.error',token,runId:'2',phase:'stage.prepare',experienceTitle:'Sinuoso',message:'fixture failure',errorName:'Error'}});
assert.equal(frame.removed,true);get('audit').onclick();const f=JSON.parse(await download.text()).failure;assert.equal(f.code,'EXPERIENCE_FAILED');assert.equal(f.stage,'stage.prepare');assert.equal(f.experience,'Sinuoso');assert.equal(f.error,'fixture failure');
const boot=readFileSync(new URL('../apps/web/boot.js',import.meta.url),'utf8');assert.match(boot,/code: "PWA_BUILD_MISMATCH"/);assert.match(boot,/controllerBuild: state.controllerBuild/);assert.match(boot,/\.\.\.diagnostic/);assert.match(boot,/if \(requiresPwaHandoff\(buildInfo, pwaState\)\)/);
console.log('PASS R9a.1: actual Player module; structured and generic boot failures, audit download before runtime, foreign origin rejected; mocked DOM, no real service worker.');
