import assert from 'node:assert/strict';
import {readStagePoses} from '../apps/web/systems/stage-presentation.js';
const bindings=[{target:'a',translate:['x','y',0],rotate:[0,0,'r'],scale:['s',1,1],visible:'v'},{target:'b',translate:[0,0,0],rotate:[0,0,0],scale:[1,1,1],visible:true}];
const origins=new Map([['a',[1,2,3]],['b',[4,5,6]]]);
const values={x:0,y:0,r:0,s:1,v:true};const read=k=>values[k],cache=new Map();
function sample(){const result=readStagePoses(bindings,origins,read,cache);assert.deepEqual(result,readStagePoses(bindings,origins,read));return result;}
let p=sample(),q=sample();assert.strictEqual(p[0],q[0]);assert.strictEqual(p[1],q[1]);
values.v=false;q=sample();assert.notStrictEqual(p[0],q[0]);assert.strictEqual(p[0].matrix,q[0].matrix);assert.strictEqual(p[0].position,q[0].position);assert.strictEqual(p[1],q[1]);p=q;
for(const [k,v] of [['x',2],['y',-2],['r',179],['s',2]]){values[k]=v;q=sample();assert.notStrictEqual(p[0].matrix,q[0].matrix);assert.strictEqual(p[1],q[1]);p=q;}
origins.get('a')[0]+=1;q=sample();assert.notStrictEqual(p[0].matrix,q[0].matrix);assert.strictEqual(p[1],q[1]);p=q;
for(const [k,v] of [['x',NaN],['r',Infinity],['s',0],['s',101],['v',0]]){const old=values[k];values[k]=v;assert.throws(()=>readStagePoses(bindings,origins,read,cache));values[k]=old;assert.deepEqual(sample(),p);}
origins.delete('a');assert.throws(()=>readStagePoses(bindings,origins,read,cache));origins.set('a',[2,2,3]);cache.clear();q=sample();assert.deepEqual(p,q);assert.notStrictEqual(p[0].matrix,q[0].matrix);
for(let j=0;j<300;j++){values.x=Math.sin(j*.03);values.r=j%360;values.v=j%3!==0;sample();}
console.log('PASS O2: equal poses, visibility-only, translation/rotation/scale/origin, invalid values, reset and 300-step equivalence.');
