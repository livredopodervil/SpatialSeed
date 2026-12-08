import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stringPitch,semitoneScale,transposeStringLengths} from '../packages/acoustic-runtime/src/StringPitch.mjs';
import {trajectoryDefaults,trajectoryPlan,liveTrajectoryRunner} from '../packages/acoustic-runtime/src/MusicalTrajectory.mjs';
import {HARP_LIMITS} from '../packages/acoustic-runtime/src/HarpaLimits.mjs';
const len=s=>Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y),mid=s=>({x:(s.a.x+s.b.x)/2,y:(s.a.y+s.b.y)/2});
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const ss=[{id:'a',a:{x:0,y:-60},b:{x:0,y:60},duration:.55,instrument:{source:'sf',program:86},intensity:.7,group:1},{id:'b',a:{x:50,y:-40},b:{x:50,y:40},duration:.2,group:null},{id:'c',a:{x:120,y:-30},b:{x:160,y:50},duration:.8}];
const p={...trajectoryDefaults,id:'p',points:[{x:-25,y:0},{x:200,y:0}],period:.5},p2={...p,id:'p2',points:[{x:-25,y:35},{x:75,y:35}]};
const original=JSON.stringify({ss,p,p2});const base=trajectoryPlan(p,ss),edge=trajectoryPlan(p2,ss);assert.equal(base.events.length,3);assert.equal(edge.events.length,2);
for(const n of [-12,-7,-3,-1,-.01,.01,.5,1,3,7,12]){
 const next=transposeStringLengths(ss,n);for(let i=0;i<ss.length;i++){
 const a=ss[i],b=next[i];eq(mid(a).x,mid(b).x);eq(mid(a).y,mid(b).y);eq(len(b),len(a)*semitoneScale(n));eq(stringPitch(len(b)).hz/stringPitch(len(a)).hz,2**(n/12));
 const dx=a.b.x-a.a.x,dy=a.b.y-a.a.y;eq((b.b.x-b.a.x)/len(b),dx/len(a));eq((b.b.y-b.a.y)/len(b),dy/len(a));const {a:pa,b:pb,...rest}=a,{a:qa,b:qb,...other}=b;assert.deepEqual(rest,other);
 }
 const plan=trajectoryPlan(p,next);assert.equal(plan.events.length,base.events.length);for(let i=0;i<plan.events.length;i++){eq(plan.events[i].time,base.events[i].time);assert.equal(plan.events[i].stringId,base.events[i].stringId);}assert.equal(plan.period,p.period);
 const back=transposeStringLengths(next,-n);for(let i=0;i<ss.length;i++){eq(back[i].a.x,ss[i].a.x);eq(back[i].a.y,ss[i].a.y);eq(back[i].b.x,ss[i].b.x);eq(back[i].b.y,ss[i].b.y);}
}
assert.equal(JSON.stringify({ss,p,p2}),original);assert.equal(trajectoryPlan(p2,transposeStringLengths(ss,12)).events.length,0);assert.equal(trajectoryPlan(p2,transposeStringLengths(ss,-12)).events.length,2);
const tooShort={id:'limit',a:{x:0,y:0},b:{x:0,y:HARP_LIMITS.minLength},duration:1};const all=[...ss,tooShort],before=JSON.stringify(all);assert.throws(()=>transposeStringLengths(all,1));assert.equal(JSON.stringify(all),before);
const tooLong={id:'bass',a:{x:0,y:0},b:{x:0,y:35200/HARP_LIMITS.minHz},duration:1};assert.throws(()=>transposeStringLengths([tooLong],-1));assert.throws(()=>transposeStringLengths(ss,NaN));
const a=liveTrajectoryRunner(0),b=liveTrajectoryRunner(0);let aa=[],bb=[];for(let i=0;i<100;i++){const t=i*.025;aa.push(...a.poll(t,[p],ss));bb.push(...b.poll(t,[p],i<21?ss:transposeStringLengths(ss,7)));}assert.equal(aa.length,bb.length);for(let i=0;i<aa.length;i++){eq(aa[i].at,bb[i].at);assert.equal(aa[i].stringId,bb[i].stringId);}
let fixture=null;if(process.argv[2]){const obj=JSON.parse(readFileSync(process.argv[2],'utf8')),shift=transposeStringLengths(obj.strings,1);let before=0,after=0;for(const path of obj.trajectories){const a=trajectoryPlan(path,obj.strings),b=trajectoryPlan(path,shift);before+=a.events.length;after+=b.events.length;for(const e of b.events)assert.ok(a.events.some(f=>e.stringId===f.stringId&&Math.abs(e.time-f.time)<1e-7));}fixture={strings:obj.strings.length,paths:obj.trajectories.length,before,after};}
const ui=readFileSync(new URL('../apps/web/player/strings-panel.mjs',import.meta.url),'utf8');assert.ok(ui.includes('applyGeometry(items);for(const s of chosen)prepareString(s);remember(before)'));assert.ok(ui.includes('transposeSelected(-Number(interval.value))'));assert.ok(ui.includes('transposeSelected(Number(interval.value))'));assert.ok(ui.includes('applyAffineSource(source,planarTransform({center,scaleX:opts.scale??1,scaleY:opts.scale??1,angle:opts.angle??0}))'));
console.log(JSON.stringify({status:'PASS',intervals:11,stableEvents:aa.length,fixture,finiteContacts:'may disappear',atomicValidation:true}));
