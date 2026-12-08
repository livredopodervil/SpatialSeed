import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {semitoneScale,planarTransform,planarPoint,planarBounds,transformStringMatrix} from '../packages/acoustic-runtime/src/GeometricAffine.mjs';
import {trajectoryPlan} from '../packages/acoustic-runtime/src/MusicalTrajectory.mjs';
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const strings=[{id:'string-1',a:{x:0,y:0},b:{x:0,y:100},duration:.55},{id:'string-2',a:{x:50,y:0},b:{x:50,y:80},duration:.55}];
const path={id:'Traj. 1',points:[{x:-25,y:40},{x:75,y:40}],period:.5,mode:'loop',heads:1,phase:0,velocity:100,closed:false,reverse:false,enabled:true};
const points=[...strings.flatMap(s=>[s.a,s.b]),...path.points],bounds=planarBounds(points),center={x:(bounds.min[0]+bounds.max[0])/2,y:(bounds.min[1]+bounds.max[1])/2};
const base=trajectoryPlan(path,strings);
for(const n of [-12,-7,-3,-1,-.01,.01,.5,1,3,7,12]){const scale=semitoneScale(n),m=planarTransform({center,scaleX:scale,scaleY:scale});const ss=transformStringMatrix(strings,m),pp={...path,points:path.points.map(p=>planarPoint(m,p))};const actual=trajectoryPlan(pp,ss);assert.equal(actual.events.length,base.events.length);for(let i=0;i<actual.events.length;i++){eq(actual.events[i].time,base.events[i].time);assert.equal(actual.events[i].stringId,base.events[i].stringId);}for(let i=0;i<ss.length;i++){eq(Math.hypot(ss[i].a.x-ss[i].b.x,ss[i].a.y-ss[i].b.y),scale*Math.hypot(strings[i].a.x-strings[i].b.x,strings[i].a.y-strings[i].b.y));eq(ss[i].duration,strings[i].duration);}eq(actual.period,.5);eq(scale*semitoneScale(-n),1);}
assert.throws(()=>semitoneScale(NaN));assert.throws(()=>semitoneScale(121));
const ui=readFileSync(new URL('../apps/web/player/strings-panel.mjs',import.meta.url),'utf8');assert.ok(ui.includes('applyAffineSource(source,planarTransform({center,scaleX:opts.scale??1,scaleY:opts.scale??1,angle:opts.angle??0}))'));assert.ok(ui.includes('transposeSelected(-Number(interval.value))'));assert.ok(ui.includes('transposeSelected(Number(interval.value))'));console.log('PASS A2b.1: mixed scale, intervals, unchanged crossings, durations, phase.');
