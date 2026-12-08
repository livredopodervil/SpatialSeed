import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {analyzeCurrentProject,moduleReferences} from '../apps/web/player/distribution-graph.mjs';
import {sha,safePath,zipFiles} from '../apps/web/player/distribution-export.mjs';
const P='apps/web/player/',W='apps/web/',E=new TextEncoder(),D=new TextDecoder();
const src=new Map(Object.entries({
 [P+'index.html']:await readFile(new URL('../apps/web/player/index.html',import.meta.url),'utf8'),
 [P+'player.mjs']:await readFile(new URL('../apps/web/player/player.mjs',import.meta.url),'utf8'),
 [P+'player.css']:'body{}',[P+'contract.mjs']:'export {};',[P+'session-exit-guard.mjs']:'export {};',[P+'zip-import.mjs']:'export {};',
 [W+'index.html']:`<html><head><script type="importmap">{"imports":{"three":"../../vendor/three.module.js"}}</script></head><body><script>new URL('./player/',u)</script><script src="./boot.js"></script></body></html>`,
 [W+'boot.js']:'if (runtimeProfile && !navigator.serviceWorker?.controller) { import(`./main.js?build=${key}`); }',
 [W+'main.js']:'import "./bootstrap/createWebRuntime.js";',
 [W+'bootstrap/createWebRuntime.js']:'import "../../../packages/core/src/index.js";',
 [W+'build-info.json']:'{"build":"fixture"}',[W+'style.css']:'',[W+'config/ui.default.json']:'{}',[W+'config/application.default.json']:'{}',
 'packages/core/src/index.js':'import "three";', 'vendor/three.module.js':'export {};','vendor/LICENSE':'license',
 'packages/unused/src/index.js':'export {};',[P+'catalog/unused.stage.json']:'{}',[P+'catalog/a.svg']:'<svg/>',[P+'catalog/b.svg']:'<svg/>',
 [P+'catalog.json']:'{"entries":[{"path":"./catalog/unused.stage.json"}]}',
}).map(([k,v])=>[k,E.encode(v)]));
const inventory={schema:'spatialseed.runtime-inventory/1',engine:'fixture',files:Object.fromEntries(await Promise.all([...src].map(async([p,b])=>[p,{bytes:b.length,sha256:await sha(b)}])))};
const read=async p=>{assert(src.has(p),p);return src.get(p);};const opts={inventory,read,sha,safePath};
const stage=(title,resource)=>JSON.stringify({version:'spatialseed.stage/1',title,geometry:'program\nconst path='+JSON.stringify(resource)+';',system:'program\n',entry:[0,0,0]});
const a={title:'Novo A',source:stage('Novo A','./a.svg')},b={title:'Novo B',source:stage('Novo B','./b.svg')};
const ra=await analyzeCurrentProject(a,opts),rb=await analyzeCurrentProject(b,opts);
const map=r=>new Map(r.files.map(f=>[f.path,f.bytes]));const ma=map(ra),mb=map(rb);assert(ma.has(P+'catalog/a.svg'));assert(!ma.has(P+'catalog/b.svg'));assert(mb.has(P+'catalog/b.svg'));assert(!mb.has(P+'catalog/a.svg'));assert(!ma.has(P+'catalog/unused.stage.json'));assert(!ma.has('packages/unused/src/index.js'));assert(!ma.has(P+'distribution-export.mjs'));assert.equal(D.decode(ma.get(P+'catalog/exported-project.stage.json')),a.source);assert.equal(D.decode(mb.get(P+'catalog/exported-project.stage.json')),b.source);assert.equal(JSON.parse(D.decode(ma.get(P+'catalog.json'))).entries.length,1);assert.notEqual(ra.audit.source_sha256,rb.audit.source_sha256);
const edited=await analyzeCurrentProject({...b,path:'./catalog/unused.stage.json'},opts);assert.equal(D.decode(map(edited).get(P+'catalog/unused.stage.json')),b.source);assert(map(edited).has(P+'catalog/b.svg'));
const newProgram={title:'Programa novo',source:'program\nconst img="./a.svg";'};assert.equal(D.decode(map(await analyzeCurrentProject(newProgram,opts)).get(P+'catalog/exported-project.ss')),newProgram.source);
const file=new Blob(['<svg>local</svg>']);const local=await analyzeCurrentProject({title:'Local',source:stage('Local','./assets/local.svg'),assets:[{path:'assets/local.svg',file},{path:'assets/unused.svg',file}]},opts);assert(map(local).has(P+'catalog/assets/local.svg'));assert(!map(local).has(P+'catalog/assets/unused.svg'));assert(local.audit.unused_local_assets.includes(P+'catalog/assets/unused.svg'));
await assert.rejects(()=>analyzeCurrentProject({title:'Missing',source:stage('Missing','./missing.svg')},opts),e=>e.audit?.missing.length>0);
await assert.rejects(()=>analyzeCurrentProject({...a,assets:[{path:'../secret',file}]},opts),/Caminho inválido/);
await assert.rejects(()=>analyzeCurrentProject({...a,assets:[{path:'a.svg',file}]},opts),/conflita/);
await assert.rejects(()=>analyzeCurrentProject(a,{...opts,read:async p=>p===W+'main.js'?E.encode('wrong'):read(p)}),/divergente/);
if(process.argv[2])await writeFile(process.argv[2],new Uint8Array(await (await zipFiles(ra.files)).arrayBuffer()));
console.log('PASS D1.3: projeto novo, edição, programa, seleção de recursos distinta, asset local referenciado, omissão de asset não usado, bloqueio de recurso ausente, caminho inseguro, colisão, hash e ZIP.');

// D1.3a regression: textual "from" immediately before a quote and punctuation.
const tricky = `const labels = ['from', 'to']; // import 'ghost'
const quoted = "import 'fake'"; const reg = /import 'also-fake'/;
const store={import(doc){return doc}}; store.import('not-a-module');
import './real.mjs'; export {x} from './other.mjs';
import( './lazy.mjs' ); import(\`./template.mjs\`); import(variable);`;
assert.deepEqual(moduleReferences(tricky).sort(), ['./lazy.mjs','./other.mjs','./real.mjs','./template.mjs']);
assert.deepEqual(moduleReferences('const values=["from", "to"];'),[]);
assert.deepEqual(moduleReferences('program\nreturn 1;', {program:true}),[]);
async function withEngine(code){const path='packages/core/src/index.js',bytes=E.encode(code);const updated={...inventory,files:{...inventory.files,[path]:{bytes:bytes.length,sha256:await sha(bytes)}}};return {...opts,inventory:updated,read:async p=>p===path?bytes:read(p)};}
const valid=await analyzeCurrentProject(a,await withEngine('import "three"; const labels=["from", "to"]; const obj={import(x){return x}}; obj.import("ghost");'));
assert.equal(valid.audit.missing.length,0);
assert(!map(valid).has(P+'distribution-vendor/acorn.mjs'));
const broken=await withEngine('import "missing-package";');
await assert.rejects(()=>analyzeCurrentProject(a,broken),e=>e.audit?.missing.some(x=>x.includes('missing-package')));
console.log('PASS D1.3a: falsos imports, imports reais, dependências ausentes, exclusão do parser do produto.');

// D1.4.1/2: same engine, different capability/resource closure, no project names or hashes.
const {analyzeCapabilities}=await import('../apps/web/player/distribution-capabilities.mjs');
const {defaultCharacterVisualURL,defaultCharacterResources}=await import('../packages/character-animation-three/src/CharacterResources.mjs');
const provider='packages/character-animation-three/src/CharacterResources.mjs',enemy='apps/asset-lab-s116/models/3/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb',recipe='apps/gamebras-s147/dummy-j28.json',model='apps/asset-lab-s116/models/fixture/body.gltf',texture='apps/asset-lab-s116/models/fixture/body.png';
const canonA='apps/asset-lab-s116/models/fixture/a.glb',canonB='apps/asset-lab-s116/models/fixture/b.glb',sf=W+'assets/audio/soundfonts/TimGM6mb.sf2';
const e2=new Map(src);const put=(p,v)=>e2.set(p,E.encode(v));
put(provider,await readFile(new URL('../'+provider,import.meta.url),'utf8'));
put(W+'bootstrap/createWebRuntime.js',`import '../../../${provider}'; import '../systems/stage-behaviors.mjs'; import '../player/canonical-assets.mjs'; import '../player/bundled-instruments.mjs'; const demo = '../assets/demo/default-game.manifest.json';`);
put(W+'systems/stage-behaviors.mjs',`const e=${JSON.stringify(enemy)},r=${JSON.stringify(recipe)};`);
put(P+'canonical-assets.mjs',`const c='./canonical-assets.json';`);
put(P+'canonical-assets.json',JSON.stringify({version:'spatialseed.canonical-catalog/1',entries:[{id:'fixture.a',src:canonA},{id:'fixture.b',src:canonB}]}));
put(P+'bundled-instruments.mjs',`const sf='../assets/audio/soundfonts/TimGM6mb.sf2';`);
put(defaultCharacterResources.model,'binary fixture');put(defaultCharacterResources.composition,JSON.stringify({model}));put(model,JSON.stringify({images:[{uri:'body.png'}]}));put(texture,'image fixture');put(enemy,'enemy fixture');put(recipe,JSON.stringify({model}));put(canonA,'a');put(canonB,'b');put(sf,'soundfont fixture');put(W+'assets/demo/default-game.manifest.json','{}');
for(const p of [P+'geometric-music.html',W+'assets/audio/soundfonts/COPYRIGHT-DEBIAN.txt',W+'assets/audio/soundfonts/LICENSE-GPL-2.txt',W+'assets/audio/soundfonts/PROVENIENCIA.md'])put(p,p.endsWith('.html')?'<html></html>':'notice');
const inv2={...inventory,files:Object.fromEntries(await Promise.all([...e2].map(async([p,b])=>[p,{bytes:b.length,sha256:await sha(b)}])))};
const opts2={...opts,inventory:inv2,read:async p=>e2.get(p)};
const stage2=(context={},direct=true,geometry=null,distribution=undefined)=>JSON.stringify({version:'spatialseed.stage/1',title:'Novo',entry:[0,0,0],geometry:geometry??`program\nconst o=spatial.create('box',{});return {version:'spatialseed.stage-presentation/1',direct:${direct},player:o};`,system:'program\n',context,distribution});
const analyze2=async source=>analyzeCurrentProject({title:'Projeto arbitrário',source},opts2);
const compact=await analyze2(stage2());const mc=map(compact);for(const p of [defaultCharacterResources.model,defaultCharacterResources.composition,model,texture,enemy,recipe,canonA,canonB,sf,W+'assets/demo/default-game.manifest.json'])assert(!mc.has(p),p);assert(compact.audit.excluded_edges.some(x=>x.to===defaultCharacterResources.model));
const human=map(await analyze2(stage2({},false)));for(const p of [defaultCharacterResources.model,defaultCharacterResources.composition,model,texture])assert(human.has(p),p);assert(!human.has(enemy));
const withEnemy=map(await analyze2(stage2({behaviors:{version:'spatialseed.stage-behaviors/2',world:{enemy:{asset:'gamebras.character.ual2'}}}},false)));assert(withEnemy.has(enemy));assert(withEnemy.has(recipe));
const withCanon=map(await analyze2(stage2({canonicalAssets:{version:'spatialseed.canonical-assets/1',instances:[{asset:'fixture.a',object:'a'}]}})));assert(withCanon.has(canonA));assert(!withCanon.has(canonB));assert.equal(JSON.parse(D.decode(withCanon.get(P+'canonical-assets.json'))).entries.length,1);
await assert.rejects(()=>analyze2(stage2({canonicalAssets:{version:'spatialseed.canonical-assets/1',instances:[{asset:'missing',object:'a'}]}})),/ausente/);
const harp=map(await analyze2(stage2({presentation:{stringInstrument:true}})));assert(harp.has(sf));assert(!harp.has(defaultCharacterResources.model));
const explicit=map(await analyze2(stage2({},true,null,{resources:[defaultCharacterResources.model]})));assert(explicit.has(defaultCharacterResources.model),'independent project edge must survive');
const ambiguous=map(await analyze2(stage2({},true,`program\nconst p={version:'spatialseed.stage-presentation/1',direct:true};return p;`)));assert(ambiguous.has(defaultCharacterResources.model));
const twoReturns=analyzeCapabilities(JSON.parse(stage2({},true,`program\nif(flag)return {direct:false};return {version:'spatialseed.stage-presentation/1',direct:true};`)),'');assert(twoReturns.requirements.defaultCharacter);
const url=defaultCharacterVisualURL(new URL('https://example.test/nested/project/'));assert.equal(url.pathname,'/nested/project/'+defaultCharacterResources.model);assert.equal(url.searchParams.get('characterComposition'),'https://example.test/nested/project/'+defaultCharacterResources.composition);
const oldOrbitalPath=new URL('./fixtures/d14-orbital-i4-original.json',import.meta.url);const orbital=JSON.parse(await readFile(oldOrbitalPath,'utf8'));assert.equal(analyzeCapabilities(orbital,JSON.stringify(orbital)).requirements.defaultCharacter,false);
console.log('PASS D1.4: recursos padrão condicionais, personagem, adversário, catálogo por ID, SoundFont, referência independente, modo ambíguo, URL portátil e fonte histórica Orbital I4.');

// D1.4.2a: use the real surface contract; no filename blacklist, independent references survive.
const {stripAuthoringNavigation}=await import('../apps/web/player/distribution-graph.mjs');
const realShell=await readFile(new URL('../apps/web/index.html',import.meta.url),'utf8');
const block=realShell.match(/<script\b[^>]*\bdata-ss-capability="authoring\.navigation"[^>]*>[\s\S]*?<\/script>/)?.[0];
assert(block,'native shell must declare authoring.navigation');
assert(!stripAuthoringNavigation(realShell).includes('editor-actions.js'));
assert.throws(()=>stripAuthoringNavigation(block+block),/duplicado/);
assert.throws(()=>stripAuthoringNavigation(block.replace('await import','import')),/divergente/);
assert.throws(()=>stripAuthoringNavigation('<script type="module" src="./systems/editor-actions.js"></script>'),/migrado/);
const surface=new Map(src),setSurface=(p,s)=>surface.set(p,E.encode(s));
setSurface(W+'index.html',D.decode(src.get(W+'index.html')).replace('</body>',block+'</body>'));
setSurface(W+'systems/editor-actions.js',`const manual='./agent-handbook.md';const history='../experiments/';`);
setSurface(W+'systems/agent-handbook.md','authoring only');
setSurface(W+'experiments/index.html','<script src="../../../vendor/legacy.js"></script>');
setSurface('vendor/legacy.js','export {};');
const invSurface={...inventory,files:Object.fromEntries(await Promise.all([...surface].map(async([p,b])=>[p,{bytes:b.length,sha256:await sha(b)}])))};
const surfaceOpts={...opts,inventory:invSurface,read:async p=>surface.get(p)};
const compactSurface=await analyzeCurrentProject(a,surfaceOpts);
for(const p of [W+'systems/editor-actions.js',W+'systems/agent-handbook.md',W+'experiments/index.html','vendor/legacy.js'])assert(!map(compactSurface).has(p),p);
assert(compactSurface.audit.excluded_edges.some(e=>e.to===W+'systems/editor-actions.js'));
const reference={title:'Explicit legacy resource',source:stage('Explicit','../../systems/editor-actions.js')};
const explicitSurface=map(await analyzeCurrentProject(reference,surfaceOpts));
assert(explicitSurface.has(W+'systems/editor-actions.js'));
assert(explicitSurface.has(W+'systems/agent-handbook.md'));
assert(explicitSurface.has('vendor/legacy.js'));
console.log('PASS D1.4.2a: contrato da interface real, exclusão transitiva de navegação, preservação de referência independente, bloqueio de contrato divergente.');

// A2a: the recording Worklet is a required dependency of its public provider.
const recorderProvider='packages/acoustic-runtime/src/OutputRecorder.mjs';
const {outputRecorderResources}=await import('../'+recorderProvider);
const workletPath=outputRecorderResources.worklet;
const audioFiles=new Map(src);
// Use correct path from packages/core/src to packages/acoustic-runtime/src.
audioFiles.set('packages/core/src/index.js',E.encode(`import '../../acoustic-runtime/src/OutputRecorder.mjs';`));
for(const p of [recorderProvider,workletPath])audioFiles.set(p,E.encode(await readFile(new URL('../'+p,import.meta.url),'utf8')));
async function recorderFixture(files){return {...opts,inventory:{...inventory,files:Object.fromEntries(await Promise.all([...files].map(async([p,b])=>[p,{bytes:b.length,sha256:await sha(b)}])))},read:async p=>files.get(p)};}
const recorderExport=await analyzeCurrentProject(a,await recorderFixture(audioFiles));assert(map(recorderExport).has(workletPath));assert(recorderExport.audit.files.find(f=>f.path===workletPath).required_by.includes(recorderProvider+' · capability-resource'));
audioFiles.delete(workletPath);const missingWorklet=await recorderFixture(audioFiles);await assert.rejects(()=>analyzeCurrentProject(a,missingWorklet),e=>e.audit?.missing.some(m=>m.includes(workletPath)));console.log('PASS A2a: Worklet de captura incluído e ausência bloqueada.');
