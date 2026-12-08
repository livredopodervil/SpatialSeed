import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {readStagePoses} from '../apps/web/systems/stage-presentation.js';
const stats=xs=>{xs.sort((a,b)=>a-b);return {median_ms:xs[Math.floor(xs.length/2)],p95_ms:xs[Math.ceil(xs.length*.95)-1],samples:xs.length};};
const results=[];const steps=120;
for(const n of [9,69,128])for(const active of [0,Math.max(1,Math.ceil(n*.05)),n]){
 const bindings=Array.from({length:n},(_,i)=>({target:String(i),translate:[`x${i}`,0,0],rotate:[0,0,`r${i}`],scale:[1,1,1],visible:true}));const origins=new Map(bindings.map((b,i)=>[b.target,[i%9,2,-i]]));
 const inputs=new Map();const read=k=>inputs.get(k);
 function run(cached){const cache=cached?new Map():null;inputs.clear();for(let i=0;i<n;i++){inputs.set(`x${i}`,0);inputs.set(`r${i}`,0);}let last=null,reused=0;const t=performance.now();for(let j=0;j<steps;j++){for(let i=0;i<active;i++){inputs.set(`x${i}`,j*.1);inputs.set(`r${i}`,j%360);}const p=readStagePoses(bindings,origins,read,cache);if(last)for(let i=0;i<n;i++)if(last[i].matrix===p[i].matrix)reused++;last=p;}return {ms:performance.now()-t,last,reused};}
 const a=[],b=[];let reused;for(let i=0;i<16;i++){let x,y;if(i%2){y=run(true);x=run(false);}else{x=run(false);y=run(true);}assert.deepEqual(x.last,y.last);assert.equal(y.reused,(n-active)*(steps-1));if(i){a.push(x.ms);b.push(y.ms);}reused=y.reused;}
 results.push({bindings:n,active,steps,matrices_reused:reused,uncached:stats(a),cached:stats(b)});
}
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,scope:'readStagePoses + identical input updates and identity counts; no renderer, GPU or DOM',results},null,2));
