import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {trajectoryGeometry,trajectoryCrossings,trajectoryDefaults,trajectoryPlan,createTrajectoryProjection,liveTrajectoryRunner} from '../packages/acoustic-runtime/src/MusicalTrajectory.mjs';
const p=(x,y)=>({x,y}),s=(id,x,y1=-10,y2=10)=>({id,a:p(x,y1),b:p(x,y2)});
const path={...trajectoryDefaults,id:'p',points:[p(0,0),p(10,0)],period:2};
const proj=createTrajectoryProjection();let strings=[s('a',2),s('b',8,2,5),s('c',5)];
function compare(q=path,ss=strings){const r=proj.update(q,ss);assert.deepEqual(r.contacts,trajectoryCrossings(trajectoryGeometry(q.points,q.closed),ss));return r.contacts;}
assert.equal(compare().length,2);assert.equal(proj.stats().pairScans,3);
strings[1]=s('b',8,-5,5);assert.equal(compare().length,3);assert.equal(proj.stats().supportReuses,1);assert.equal(proj.stats().pairScans,3);
strings[0]=s('a',2,5,-5);assert.equal(compare().length,3);assert.equal(proj.stats().supportReuses,2);
strings[2]=s('c',6);compare();assert.equal(proj.stats().pairScans,4);
const oblique={id:'c',a:p(3,-5),b:p(8,5)};strings[2]=oblique;compare();assert.equal(proj.stats().pairScans,5);
strings[2].a.x+=.1;compare();assert.equal(proj.stats().pairScans,6); // in-place mutation
const near={...path,points:[p(0,0),p(2+1e-8,0),p(10,0)]};compare(near);const initial=proj.stats().pairScans;strings[0]=s('a',2,-1,1);compare(near);assert.equal(proj.stats().pairScans,initial+1); // guard near EPS
// Repeated randomized cases: exact equality to cold kernel, including orientation reversal,
// axis extension, outside-to-inside, oblique movement, closed loops, vertex contacts.
let seed=17;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
for(let trial=0;trial<300;trial++){
 const q={...path,closed:trial%2===0,points:Array.from({length:20},(_,i)=>p(i%5===0?2:rand()*20-10,rand()*20-10))};
 const c=createTrajectoryProjection();let ss=[s('a',2,0,1),{id:'b',a:p(-9,2),b:p(9,2)},{id:'c',a:p(-8,-4),b:p(8,9)}];
 for(let j=0;j<8;j++){const r=c.update(q,ss);assert.deepEqual(r.contacts,trajectoryCrossings(trajectoryGeometry(q.points,q.closed),ss));ss=[s('a',2,(rand()-.5)*30,(rand()-.5)*30),{id:'b',a:p(rand()*20-10,2),b:p(rand()*20-10,2)},{...ss[2],b:p(rand()*20-10,9)}];}
}
const runner=liveTrajectoryRunner(0);let q=structuredClone(path);strings=[s('a',2),s('b',8)];runner.poll(0,[q],strings);const start=runner.projectionStats()[0];
q.period=4;runner.poll(.1,[q],strings);assert.equal(runner.projectionStats()[0].contactBuilds,start.contactBuilds);q.velocity=99;strings[0].duration=1;runner.poll(.2,[q],strings);assert.equal(runner.projectionStats()[0].pairScans,start.pairScans);
q.enabled=false;runner.poll(.3,[q],strings);strings[0]=s('a',4);runner.poll(.4,[q],strings);q.enabled=true;runner.poll(.5,[q],strings);assert.equal(runner.projectionStats()[0].pairScans,start.pairScans+1); // disabled path catches up
q.points[1].y=3;runner.poll(.6,[q],strings);assert.equal(runner.projectionStats()[0].geometryBuilds,2);
runner.poll(.7,[],strings);assert.deepEqual(runner.projectionStats(),[]);
// Existing project: compare exact contact lists and time parameters across length edits.
if(process.argv[2]){const doc=JSON.parse(readFileSync(process.argv[2],'utf8'));for(const q of doc.trajectories){const c=createTrajectoryProjection();for(const f of [1,.95,1.1,.5,2,1]){const ss=doc.strings.map(s=>{const x=(s.a.x+s.b.x)/2,y=(s.a.y+s.b.y)/2;return {...s,a:p(x+(s.a.x-x)*f,y+(s.a.y-y)*f),b:p(x+(s.b.x-x)*f,y+(s.b.y-y)*f)};});assert.deepEqual(c.update(q,ss).contacts,trajectoryCrossings(trajectoryGeometry(q.points,q.closed),ss));}}}
console.log('PASS A2b.3a: 2400 random projections; exact contacts; axis extension, reversal, EPS fallback, selective edits, phase and cache lifecycle.');
