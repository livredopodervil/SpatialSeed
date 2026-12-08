import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=mkdtempSync(join(tmpdir(),'spatialseed-system-test-'));
const root=fileURLToPath(new URL('../',import.meta.url));
const cli=(...args)=>spawnSync(process.execPath,['tools/system_cli.mjs',...args],{cwd:root,encoding:'utf8',timeout:30000,maxBuffer:3000000});
try{
 const p=join(dir,'plan.json');const a=cli('prepare','examples/systems/diabetes-pbl.ss',p,'examples/systems/diabetes-hypo-context.json');assert.equal(a.status,0,a.stderr);const result=cli('run',p,'examples/systems/diabetes-hypo-scenario.json');assert.equal(result.status,0,result.stderr);const s=JSON.parse(result.stdout);assert.equal(s.state.items[0].value.outcome,'appropriate');assert.deepEqual(s.status.characters,['patient']);assert.notEqual(cli('prepare','examples/systems/diabetes-pbl.ss',p).status,0);console.log('PASS CLI real SES prepare/review/run, snapshot and exclusive output');
}finally{rmSync(dir,{recursive:true,force:true});}
