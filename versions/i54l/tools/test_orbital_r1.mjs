// Run against the actual SES plan compiler and DynamicSystem in the real checkout.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {executeProgramRequest} from '../packages/script-runtime/src/index.js';
import {createDynamicSystemFromPlan} from '../packages/temporal-runtime/src/index.js';
import {createDefaultGeometryRegistry} from '../packages/geometry-registry/src/index.js';
import {readStageCamera} from '../apps/web/systems/stage-camera.js';
import {normalizeGuide} from '../apps/web/player/guidance.mjs';
import {prepareGil} from '../apps/web/player/gil-provider.mjs';
import {runOrbitalScenarios,assertCamera} from './orbital-r1-scenarios.mjs';
const pkg=JSON.parse(readFileSync(new URL('../apps/web/player/catalog/corredor-orbital-neon-r1.stage.json',import.meta.url),'utf8'));
await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});
const evaluate=(src,e)=>new globalThis.Compartment(globalThis.harden(e)).evaluate(src);const geometryTypes=createDefaultGeometryRegistry().list();
const req=(source,allowedCommands)=>{const r=executeProgramRequest({runId:'orbital',baseVersion:0,source,mode:'program',snapshot:pkg.context,geometryTypes,allowedCommands,maxCommands:1000},{evaluate});assert.equal(r.type,'program.completed',JSON.stringify(r.error));return r.plan;};
const model=req(pkg.system.replace(/^program\s*/,''),['system.define']);const plan=req(`const entry=${JSON.stringify(pkg.entry)};\n${pkg.geometry.replace(/^program\s*/,'')}`,['object.create.geometry','appearance.maps.m2.set']);
await runOrbitalScenarios(()=>createDynamicSystemFromPlan(model));assertCamera(plan.result.value.camera,readStageCamera);
const g=normalizeGuide(pkg.context.presentation.guide);const gil=await prepareGil(g.pages[0].overlay.gil);assert.notEqual(gil.frame(0),gil.frame(1));assert.equal(gil.frame(0),gil.frame(gil.duration));assert.ok(g.pages[0].overlay.telemetry);console.log('PASS Orbital R1: SES, simulation, camera and GIL.');
