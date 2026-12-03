import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../apps/web/service-worker.js',import.meta.url),'utf8');
const prefix='https://example.invalid/spatialseed-p5b/';
const app=prefix+'apps/web/';
const build='20261203-g21c-drawn-controls-r1';
const info=app+'build-info.json', manifest=app+'pwa/precache-manifest.json';
const shell=app+'index.html', sys=app+'systems/index.html', mod=app+'main.js';
const avatar='apps/asset-lab-s116/models/Test[Standard]/body.gltf';
const avatarUrl=prefix+avatar.split('/').map(encodeURIComponent).join('/');
const routes=new Map([[shell,'shell-OLD'],[sys,'systems-OLD'],[mod,'module-OLD'],[avatarUrl,'avatar-OLD']]);
const manifestData={schemaVersion:1,build,files:['apps/web/index.html','apps/web/systems/index.html','apps/web/main.js','apps/web/build-info.json',avatar]};
routes.set(info,JSON.stringify({build}));routes.set(manifest,JSON.stringify(manifestData));
let online=true,fetches=0;const listeners={},stores=new Map();
const key=r=>typeof r==='string'?r:r.url;
async function fetch(r){fetches++;if(!online)throw Error('offline');return routes.has(key(r))?new Response(routes.get(key(r)),{status:200}):new Response('404',{status:404});}
const caches={async open(n){if(!stores.has(n))stores.set(n,new Map());const store=stores.get(n);return {
 async addAll(rs){const entries=[];for(const r of rs){const res=await fetch(r);if(!res.ok)throw Error('missing');entries.push([key(r),res]);}for(const [k,v]of entries)store.set(k,v.clone());},
 async put(r,res){store.set(key(r),res.clone());},async match(r,options={}){const k=key(r);const normalize=x=>x.split('?')[0];const match=options.ignoreSearch?[...store].find(([x])=>normalize(x)===normalize(k))?.[1]:store.get(k);return match?.clone();}
 };},async keys(){return [...stores.keys()];},async delete(n){return stores.delete(n);}};
function worker(requested=build){const self={registration:{scope:app},location:{href:app+'service-worker.js?build='+requested,origin:new URL(app).origin},clients:{async claim(){}},skipWaiting:async()=>{},addEventListener:(k,fn)=>listeners[k]=fn};return vm.runInNewContext(source+'\n;({installApplication,activateApplication,cacheFirst,networkFirst,isApplicationRequest})',{self,URL,Request,Response,caches,fetch,console});}
let w=worker();await w.installApplication();const installed=await caches.keys();assert.equal(installed.length,1);assert.equal(await (await w.cacheFirst({url:mod+'?build='+build})).text(),'module-OLD');
// Metadata may advertise an update, but module and fallback remain pinned.
routes.set(info,JSON.stringify({build:'next'}));routes.set(mod,'module-NEW');routes.set(shell,'shell-NEW');assert.equal((await (await w.networkFirst(info)).json()).build,'next');const before=fetches;assert.equal(await (await w.cacheFirst({url:mod+'?build='+build})).text(),'module-OLD');assert.equal(fetches,before);
online=false;w=worker();assert.equal((await (await w.networkFirst(info)).json()).build,build);assert.equal(await (await w.cacheFirst({url:app+'?project=new',mode:'navigate'})).text(),'shell-OLD');assert.equal(await (await w.cacheFirst({url:app+'systems/',mode:'navigate'})).text(),'systems-OLD');assert.equal(await (await w.cacheFirst(avatarUrl)).text(),'avatar-OLD');assert.equal((await w.cacheFirst({url:app+'unknown.js'})).status,503);assert.ok(w.isApplicationRequest(new URL(avatarUrl)));assert.ok(!w.isApplicationRequest(new URL(prefix+'other-app/main.js')));
online=true;await assert.rejects(()=>worker('next').installApplication(),/Manifestos de versões diferentes/);assert.deepEqual(await caches.keys(),installed);
const foreign='spatialseed-scope-static-foreign-previous';stores.set(foreign,new Map());await w.activateApplication();assert.ok(stores.has(foreign));console.log('PASS P5B-R2 SW fixture: pinned modules, metadata fallback, restart offline, directory navigation, encoded avatar, missing module rejection, mismatched install and scope isolation. No real browser.');
