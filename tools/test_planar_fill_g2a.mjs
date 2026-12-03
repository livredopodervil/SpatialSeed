import assert from 'node:assert/strict';
import {createPlanarPrimitive} from '../packages/planar-authoring/src/PlanarSketchController.js';
const frame={origin:[0,0,0],normal:[0,0,1],xAxis:[1,0,0]};
const p=[[0,0,0],[4,0,0],[4,3,0],[2,1,0],[0,3,0]];
const build=(points=p,settings={},preview=false,f=frame)=>createPlanarPrimitive({frame:f,points,settings:{mode:'polyline',closed:true,style:'fill',...settings},preview});
const baseline=process.argv.includes('--baseline');
const vendor=process.argv.includes('--vendor');
const result=build();
if(baseline){assert.equal(result.geometry.type,'tube');console.log('REPRODUZIDO: preenchimento da polilinha fechada produz tube.');}
else{
 assert.equal(result.geometry.type,'shape');assert.equal(result.sketch.closed,true);assert.deepEqual(result.sketch.points,result.geometry.contour);assert.ok(result.sketch.roles.includes('profile'));
 assert.deepEqual(build([...p,p[0]]).geometry,result.geometry);assert.equal(build([...p].reverse()).geometry.type,'shape');
 assert.throws(()=>build(p.slice(0,2)),/três/);assert.equal(build(p.slice(0,2),{},true).geometry.closed,false);
 assert.throws(()=>build([[0,0,0],[3,3,0],[0,3,0],[4,0,0]]),/autointerseção/);
 assert.throws(()=>build([[0,0,0],[2,0,0],[1,0,0],[0,2,0]]),/degenerada|sobreposta/);
 const incl={origin:[7,8,9],normal:[0,1,0],xAxis:[1,0,0]};
 const inclined=build(p.map(([x,y])=>[7+x,8,9-y]),{},false,incl);
 assert.deepEqual(inclined.geometry.contour,result.geometry.contour);
 if(vendor){
  const {createDefaultGeometryRegistry}=await import('../packages/geometry-registry/src/createDefaultGeometryRegistry.js');
  const registry=createDefaultGeometryRegistry();
  for(const plan of [result,build([...p].reverse()),inclined]){
   const g=registry.create(plan.geometry);try{
    const pos=g.getAttribute('position');let area=0;const index=g.index;const n=index?index.count:pos.count;
    for(let i=0;i<n;i+=3){const ids=[0,1,2].map(j=>index?index.getX(i+j):i+j);const [a,b,c]=ids.map(j=>[pos.getX(j),pos.getY(j)]);area+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;}
    assert.ok(Math.abs(area-8)<1e-6,`Área triangulada ${area}, esperado 8`);
   }finally{g.dispose();}
  }
 }
}
assert.equal(build(p,{style:'stroke'}).geometry.type,'tube');
assert.equal(build(p,{closed:false}).geometry.type,'tube');
assert.equal(build([[0,0,0],[4,2,0]],{mode:'rectangle'}).geometry.type,'plane');
assert.equal(build([[0,0,0],[4,2,0]],{mode:'rectangle',style:'stroke'}).geometry.type,'tube');
assert.equal(build([[0,0,0],[4,2,0]],{mode:'polygon'}).geometry.type,'polygon');
// Same input and repetitions, note that the resulting geometry intentionally changes.
const times=[];for(let r=0;r<15;r++){const t=performance.now();for(let i=0;i<120;i++)build();times.push(performance.now()-t);}times.sort((a,b)=>a-b);
console.log(JSON.stringify({baseline, vendor, steps:120, points:5, median_ms:times[7], p95_ms:times[14], scope:'CPU createPlanarPrimitive; geometry descriptor intentionally different; no DOM or WebGL'}));
console.log('PASS G2a: legacy modes'+(baseline?' + baseline reproduction':' + filled free polygon, concavity, reverse, explicit closing point, tilted plane, invalid contour and preview'));
