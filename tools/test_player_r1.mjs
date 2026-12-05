import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseSource,importEntries,readPart,writePart} from '../apps/web/player/contract.mjs';
import {validateStagePackage} from '../apps/web/systems/stage-contract.js';
const root=new URL('../apps/web/player/',import.meta.url),read=f=>readFileSync(new URL(f,root),'utf8');
const c=JSON.parse(read('catalog.json'));assert.equal(c.version,'spatialseed.player-index/1');assert.equal(c.entries.length,15);
for(const e of c.entries){const text=read(e.path),p=parseSource(text);assert.equal(p.kind,'stage');validateStagePackage(p.package);assert.equal(readPart(text,'system'),p.package.system);assert.equal(parseSource(writePart(text,'geometry',p.package.geometry+'\n')).package.geometry,p.package.geometry+'\n');}
assert.equal(c.entries.filter(e=>/Wilson/i.test(e.title)).length,1);validateStagePackage(parseSource(read('./catalog/wilson-observacao.stage.json')).package);
const source='program\nspatial.create("box", {});';assert.equal(parseSource(source).kind,'program');assert.equal(importEntries(source,'x.ss')[0].title,'x.ss');assert.throws(()=>parseSource('alert(1)'));assert.throws(()=>parseSource('program\n'+'x'.repeat(250001)));assert.throws(()=>importEntries('{"version":"spatialseed.player-catalog/1","entries":[]}'));assert.throws(()=>readPart(source,'geometry'));const bundle={version:'spatialseed.player-catalog/1',entries:[{title:'Teste',source}]};assert.equal(importEntries(JSON.stringify(bundle))[0].source,source);
assert.match(read('../index.html'),/ss-player-route/);assert.match(read('../main.js'),/bindPlayerFrame/);assert.match(read('../bootstrap/createWebRuntime.js'),/const sandboxIdentity = new BrowserSandboxIdentity/);assert.match(read('../bootstrap/createWebRuntime.js'),/const sandboxId = sandboxIdentity\.current\(\)/);assert.doesNotMatch(read('frame.mjs'),/\beval\s*\(|new Function/);assert.match(read('player.mjs'),/e\.origin!==location\.origin/);assert.match(read('frame.mjs'),/event\.source!==parent/);
console.log('PASS Player: 15 packages, source editing, imports, limits, route, ephemeral identity and message checks. No actual DOM or SES in this test.');
