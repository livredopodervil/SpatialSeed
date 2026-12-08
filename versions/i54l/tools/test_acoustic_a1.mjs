import assert from 'node:assert/strict';
import {harmonicDemo,renderComposition,encodeWav,validateComposition} from '../packages/acoustic-runtime/src/SignalComposition.mjs';
const doc=harmonicDemo(),a=renderComposition(doc,8000),b=renderComposition(doc,8000),c=renderComposition(doc,48000);
assert.equal(a.frames,48000);assert.equal(c.frames,288000);assert.deepEqual(a.channels,b.channels);assert.ok(a.peak>0&&a.peak<=.55);assert.equal(a.channels[0][0],0);assert.equal(a.channels[1].at(-1),0);assert.notDeepEqual(a.channels[0],a.channels[1]);
const wav=encodeWav(a),v=new DataView(wav);assert.equal(wav.byteLength,44+a.frames*4);assert.equal(v.getUint32(24,true),8000);assert.equal(v.getUint16(22,true),2);assert.equal(v.getUint32(40,true),a.frames*4);
const bad=structuredClone(doc);bad.instances[0].signal='missing';assert.throws(()=>validateComposition(bad));assert.throws(()=>renderComposition(doc,123));const alias=harmonicDemo(4000);assert.equal(renderComposition(alias,8000).peak,0);assert.ok(renderComposition(alias,8000).omitted>0);
const overlap=structuredClone(doc);overlap.instances[0].gain=1;assert.throws(()=>validateComposition(overlap));const invalid=structuredClone(doc);invalid.signals[0].partials[0].amplitude=NaN;assert.throws(()=>validateComposition(invalid));
const t=performance.now();for(let i=0;i<3;i++)renderComposition(doc,48000);console.log('PASS A1: determinismo local, resolução, instâncias, estéreo, orçamento, Nyquist, WAV; média 48 kHz '+((performance.now()-t)/3).toFixed(1)+' ms (host, não Android)');
