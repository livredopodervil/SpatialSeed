import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {randomUUID} from 'node:crypto';

// Execute the actual trusted bootstrap fragment, not a duplicated implementation.
const source = readFileSync(new URL('../apps/web/bootstrap/createWebRuntime.js', import.meta.url), 'utf8');
const start = source.indexOf('  const locationParameters = new URLSearchParams(');
const end = source.indexOf('  let projectService = new ProjectService(', start);
assert.ok(start >= 0 && end > start);
assert.match(source, /identity:\s*sandboxIdentity,/);
const fragment = source.slice(start, end);
const authoringStorage = new Map();
const storage = { getItem: k => authoringStorage.get(k) ?? null, setItem: (k,v) => authoringStorage.set(k,String(v)), removeItem: k => authoringStorage.delete(k) };
Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
let BrowserSandboxIdentity, createSandboxId;
const fixture = process.argv.includes('--fixture');
if (fixture) {
  // Only for the partial development snapshot; full installer never passes --fixture.
  createSandboxId = () => 'sandbox-'+randomUUID();
  BrowserSandboxIdentity = class {
    constructor({requestedId,storage:store=storage}) { this.store=store; this.requestedId=requestedId; }
    current() { const id=this.requestedId ?? this.store.getItem('identity') ?? createSandboxId(); this.store.setItem('identity',id); this.requestedId=id; return id; }
    rotate() { this.requestedId=createSandboxId(); return this.current(); }
  };
} else {
  ({BrowserSandboxIdentity,createSandboxId} = await import('../packages/project-recovery/src/index.js'));
}
function boot(search, embedded) {
  const context={ URLSearchParams, BrowserSandboxIdentity, createSandboxId, location:{search} };
  // Set parent identity inside VM: top-level globalThis proxy equality must be evaluated there.
  return runInNewContext(`globalThis.parent = ${embedded?'{}':'globalThis'};\n${fragment}\n({sandboxId, sandboxIdentity, ephemeralPlayer})`,context);
}
const editor = boot('?editor=1',false);
assert.equal(editor.ephemeralPlayer,false);
assert.equal(editor.sandboxIdentity.current(),editor.sandboxId);
const before = [...authoringStorage.entries()];
const a = boot('?playerFrame=1&profile=runtime&project=new',true);
const b = boot('?playerFrame=1&profile=runtime&project=new&sandbox='+encodeURIComponent(editor.sandboxId),true);
assert.equal(a.ephemeralPlayer,true);assert.equal(b.ephemeralPlayer,true);
assert.equal(a.sandboxIdentity.current(),a.sandboxId);assert.equal(b.sandboxIdentity.current(),b.sandboxId);
assert.notEqual(a.sandboxId,b.sandboxId);assert.notEqual(a.sandboxId,editor.sandboxId);assert.notEqual(b.sandboxId,editor.sandboxId);
assert.deepEqual([...authoringStorage.entries()],before);
assert.equal(boot('?editor=1',false).sandboxId,editor.sandboxId);
assert.equal(boot('?playerFrame=1',false).ephemeralPlayer,false);
console.log('PASS Player R2 identity: editor, 2 independent embedded sessions, no authoring storage changes; '+(fixture?'fixture class only':'real BrowserSandboxIdentity')+'. No DOM/WebGL.');
