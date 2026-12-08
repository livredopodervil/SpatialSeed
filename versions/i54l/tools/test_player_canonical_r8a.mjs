import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {resolveCanonicalAssets,attachCanonicalAssets} from '../apps/web/player/canonical-assets.mjs';
import {normalizeGuide} from '../apps/web/player/guidance.mjs';
import {speechSegments,createNarrator} from '../apps/web/player/narration.mjs';
const root=new URL('../apps/web/player/',import.meta.url),read=f=>JSON.parse(readFileSync(new URL(f,root),'utf8'));
const catalog=read('canonical-assets.json'),station=read('catalog/estacao-port-r1.stage.json');assert.equal(catalog.entries.length,10);
const plan=resolveCanonicalAssets(station.context.canonicalAssets,catalog);assert.equal(plan.length,11);
const objects=[],calls=[];runInNewContext(`(function(){${station.geometry.replace(/^program\s*/,'')}})()`,{entry:station.entry,spatial:{create:(kind,options)=>{const id='o'+objects.length;objects.push({id,name:options.name});return {id,kind:'object'};}}});
const ids=objects.map(o=>o.id);assert.equal(objects.length,21);const options={createdIds:ids,objects:[...objects,{id:'old',name:plan[0].object}],baseUrl:new URL('https://fixture.invalid/'),execute:async(id,args)=>{assert.equal(id,'asset.visual.attach');assert.ok(ids.includes(args.objectId));assert.ok(new URL(args.src).pathname.startsWith('/apps/asset-lab-s116/models/4/'));assert.equal(args.base,-args.size[1]/2);calls.push(args);if(calls.length===2)throw Error('Modelo ausente');return {objectId:args.objectId};}};
const results=await attachCanonicalAssets(plan,options);assert.equal(results.filter(x=>x.loaded).length,10);assert.match(results[1].error,/Modelo ausente/);assert.equal(calls.length,11);assert.equal(calls[8].src,calls[9].src);
await assert.rejects(attachCanonicalAssets(plan,{...options,createdIds:ids.filter(id=>id!==calls[0].objectId)}),/não é único/);assert.equal(calls.length,11);
await assert.rejects(attachCanonicalAssets(plan,{...options,createdIds:[...ids,'duplicate'],objects:[...objects,{id:'duplicate',name:plan[0].object}]}),/não é único/);
for(const spec of [{version:'spatialseed.canonical-assets/1',instances:[{asset:'https://outside.invalid/model.glb',object:'x'}]},{version:'spatialseed.canonical-assets/1',instances:[{asset:plan[0].asset,object:'x',src:'https://outside.invalid'}]},{version:'spatialseed.canonical-assets/1',instances:[{asset:plan[0].asset,object:'x'},{asset:plan[0].asset,object:'x'}]}])assert.throws(()=>resolveCanonicalAssets(spec,catalog));
assert.throws(()=>resolveCanonicalAssets(station.context.canonicalAssets,{...catalog,entries:catalog.entries.map((x,i)=>i===0?{...x,src:'../../private.glb'}:x)}),/desconhecido/);
const wilson=read('catalog/EF9-02-ciencias-camara-wilson.stage.json'),guide=normalizeGuide(wilson.context.presentation.guide);assert.equal(guide.pages.length,5);const index=read('catalog.json');assert.equal(index.entries.filter(e=>/Wilson/.test(e.title)).length,1);
for(const page of guide.pages){assert.ok(page.narration.length>=page.text.length*.85);let spoken=[],last;const events=[];const voice=createNarrator({SpeechSynthesisUtterance:class{constructor(t){this.text=t;}},speechSynthesis:{getVoices:()=>[],cancel(){},speak:u=>{last=u;spoken.push(u.text);}}},()=>{},e=>events.push(e));assert.ok(voice.speak(page.narration));const expected=speechSegments(page.narration).map(([a,b])=>page.narration.slice(a,b));for(let i=0;i<expected.length;i++)last.onend();assert.deepEqual(spoken,expected);assert.equal(events.at(-1).state,'ended');}
console.log('PASS R8a: canonical 10 assets/11 instances, unique targets, allowlist, local fallback, full Wilson narration (simulated native speech). No real GLB/WebGL.');
