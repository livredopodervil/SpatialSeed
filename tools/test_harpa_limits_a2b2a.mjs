import assert from 'node:assert/strict';
import fs from 'node:fs';
import {HARP_LIMITS as L,harpLengthValid,harpDurationValid,harpPeriodValid} from '../packages/acoustic-runtime/src/HarpaLimits.mjs';
import {stringPitch} from '../packages/acoustic-runtime/src/StringPitch.mjs';
import {trajectoryPlan,trajectoryDefaults} from '../packages/acoustic-runtime/src/MusicalTrajectory.mjs';
assert.equal(L.strings,128);assert.equal(L.trajectories,32);
assert.equal(stringPitch(160).hz,220);assert.equal(stringPitch(1).hz,12000);assert.equal(stringPitch(2000).hz,20);assert.equal(stringPitch(L.minLength).hz,12000);
assert.ok(harpLengthValid(L.minLength));assert.ok(!harpLengthValid(L.minLength/2));
for(const d of [L.minDuration,4,L.maxDuration])assert.ok(harpDurationValid(d));
assert.ok(!harpDurationValid(.004));assert.ok(!harpDurationValid(61));
const path={...trajectoryDefaults,id:'Traj. 1',points:[{x:0,y:10},{x:200,y:10}]};
const s={id:'string-1',a:{x:100,y:0},b:{x:100,y:20},duration:.55,instrument:{source:'procedural',program:24},group:null,intensity:1};
for(const period of [L.minPeriod,L.maxPeriod]){assert.ok(harpPeriodValid(period));assert.equal(trajectoryPlan({...path,period},[s]).events.length,1);}
assert.throws(()=>trajectoryPlan({...path,period:.049},[s]));assert.throws(()=>trajectoryPlan({...path,period:601},[s]));
const realFixture=process.argv.slice(2).find(x=>!x.startsWith('--'));
if(realFixture){const p=JSON.parse(fs.readFileSync(realFixture,'utf8'));const crossings=p.trajectories.reduce((n,t)=>n+trajectoryPlan(t,p.strings).events.length,0);console.log(JSON.stringify({strings:p.strings.length,trajectories:p.trajectories.length,crossings}));for(const st of p.strings){const len=Math.hypot(st.a.x-st.b.x,st.a.y-st.b.y);const old=Math.max(55,Math.min(1760,35200/len));assert.ok(Math.abs(stringPitch(len).hz-old)<1e-9,'Existing fixture pitch changed');}}
console.log('PASS: pitch, note duration, trajectory period and crossing boundaries');
if(process.argv.includes('--core-only'))process.exit(0);
const {validateGeometricMusic,parseGeometricMusic}=await import('../packages/acoustic-runtime/src/GeometricMusicProject.mjs');
const {transformStrings,durationWidth,durationFromWidth}=await import('../packages/acoustic-runtime/src/PerformanceEditing.mjs');
for(const d of [.005,.55,4,10,60])assert.ok(Math.abs(durationFromWidth(durationWidth(d))-d)<1e-9);
assert.equal(transformStrings([s],{durationScale:10})[0].duration,5.5);
const fixture=process.argv.slice(2).find(x=>!x.startsWith('--'));
const raw=fixture?JSON.parse(fs.readFileSync(fixture,'utf8')):{version:'spatialseed.geometric-music/1',strings:[s],trajectories:[path]};
const project=validateGeometricMusic(raw);assert.deepEqual(parseGeometricMusic(JSON.stringify(project)),project);
const ids=new Set(project.strings.map(v=>v.id));let serial=10000;while(project.strings.length<L.strings){const id=`string-${++serial}`;assert.ok(!ids.has(id));project.strings.push({...s,id});}
assert.equal(validateGeometricMusic(project).strings.length,128);assert.throws(()=>validateGeometricMusic({...project,strings:[...project.strings,{...s,id:'string-999999'}]}));
const pp={...path,id:'Traj. 9999',period:L.minPeriod};const extended={...project,trajectories:[pp],strings:project.strings.map((v,i)=>i===0?{...v,duration:L.maxDuration}:v)};assert.deepEqual(parseGeometricMusic(JSON.stringify(extended)),validateGeometricMusic(extended));
console.log('PASS: saved project, 128 strings, JSON roundtrip, duration transformations');
