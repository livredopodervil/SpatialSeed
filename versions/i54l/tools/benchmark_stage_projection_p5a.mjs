import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import * as T from 'three';
import {executeProgramRequest} from '../packages/script-runtime/src/index.js';
import {createDynamicSystemFromPlan} from '../packages/temporal-runtime/src/index.js';
import {validateStagePresentation} from '../apps/web/systems/stage-contract.js';
import {createStageVisual} from '../packages/renderer-three/src/StageProjection.js';
await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});
const evaluate=(src,e)=>new globalThis.Compartment(globalThis.harden(e)).evaluate(src);
const pkg=JSON.parse(readFileSync(new URL('../apps/web/systems/wilson.stage.json',import.meta.url),'utf8'));
const plan=(source,allowedCommands,snapshot=null)=>{const r=executeProgramRequest({runId:'stage-bench',baseVersion:0,source,mode:'program',snapshot,geometryTypes:['box','cylinder','torus'],allowedCommands,maxCommands:1000},{evaluate});assert.equal(r.type,'program.completed',JSON.stringify(r.error));return r.plan;};
const geometry=plan(`const entry=${JSON.stringify(pkg.entry)};\n${pkg.geometry.replace(/^program\s*/,'')}`,['object.create.geometry']);const model=plan(pkg.system.replace(/^program\s*/,''),['system.define'],pkg.context);
let frames=0;const measure=[];for(let i=0;i<16;i++){const system=createDynamicSystemFromPlan(model),p=validateStagePresentation(geometry.result.value,geometry,system),scene=new T.Group();const renderer={attachRuntimeVisual(id,root){scene.add(root);return root;},detachRuntimeVisual(root){root.removeFromParent();},invalidateRender(){frames++;}};const visual=createStageVisual(renderer,p);const read=ref=>ref==='$playing'?true:system.get(ref);const t=performance.now();visual.update(read,true);for(let j=0;j<120;j++){await system.advance(1);visual.update(read,true);}const elapsed=performance.now()-t;visual.dispose();system.dispose();assert.equal(scene.children.length,0);if(i)measure.push(elapsed);}
measure.sort((a,b)=>a-b);console.log(JSON.stringify({schema:1,platform:process.platform,arch:process.arch,node:process.version,evaluator:'real SES + Three objects',workload:{steps:120,tracks:3,indicators:2},median_ms:measure[7],p95_ms:measure[14],samples:15,render_invalidations:frames,note:'Baseline: DynamicSystem and Three CPU buffer updates only; no native GameRuntime, WebGL, picking, DOM or FPS.'},null,2));
