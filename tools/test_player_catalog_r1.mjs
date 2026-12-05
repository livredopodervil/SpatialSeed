// Full checkout gate: existing SES compiler, actual geometry registry and stage contract.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {executeProgramRequest} from '../packages/script-runtime/src/index.js';
import {SpatialPlanCommitService} from '../packages/script-runtime/src/SpatialPlanCommitService.js';
import {createDefaultGeometryRegistry} from '../packages/geometry-registry/src/index.js';
import {createDynamicSystemFromPlan} from '../packages/temporal-runtime/src/index.js';
import {validateStagePackage,validateStagePresentation} from '../apps/web/systems/stage-contract.js';
import {readStagePoses} from '../apps/web/systems/stage-presentation.js';
await import('../vendor/ses/ses.umd.min.js');globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});
const evaluate=(src,e)=>new globalThis.Compartment(globalThis.harden(e)).evaluate(src),root=new URL('../apps/web/player/',import.meta.url),read=f=>readFileSync(new URL(f,root),'utf8'),registry=createDefaultGeometryRegistry();
let n=0;
const request=(source,allowedCommands,snapshot=null)=>executeProgramRequest({runId:`player-${++n}`,baseVersion:0,source,mode:'program',snapshot,geometryTypes:registry.list(),allowedCommands,maxCommands:1000},{evaluate});
const plan=(source,allowedCommands,snapshot=null)=>{const r=request(source,allowedCommands,snapshot);assert.equal(r.type,'program.completed',JSON.stringify(r.error));return r.plan;};
// stage.prepare uses program.plan.prepare, which already enables MATERIAL_MAP_COMMAND.
// The stage itself accepts only creation intents; maps embedded in new geometry are valid.
const geometryCommands=['object.create.geometry','appearance.maps.m2.set'];
const assertStageGeometry=g=>{assert.ok(g.commands.length>0&&g.commands.length<=1000,'Limite de geometrias do stage');assert.ok(g.commands.every(i=>i.command==='object.create.geometry'&&typeof i.args?.parent!=='string'),'Plano de geometria não autorizado');return g;};
const mapSource='return spatial.create("box",{size:[1,1,1],materialMaps:[]});';
const denied=request(mapSource,['object.create.geometry']);
assert.equal(denied.type,'program.failed');assert.match(denied.error.message,/Mapas não autorizados/);
const allowed=assertStageGeometry(plan(mapSource,geometryCommands));
assert.deepEqual(allowed.commands[0].args.materialMaps,[]);
const mapOnly=plan('spatial.map({targetIds:["existing"],slot:"base",descriptor:null});',geometryCommands);
assert.throws(()=>assertStageGeometry(mapOnly),/Plano de geometria não autorizado/);
console.log('PASS: autorização de mapas na criação; alteração de objetos existentes rejeitada pelo contrato de stage.');
const service=new SpatialPlanCommitService({sandbox:{revision:0,getSnapshot:()=>({objects:[]}),getObject:()=>null,dispatch:()=>{throw Error('Sem mutação em gate');}},editor:{selection:{replaceMany(){}}},regionId:'test',geometryRegistry:registry,appearanceRuntime:{internLegacyMaterial(){}},createId:()=>`object-${++n}`});
let failed=0;for(const e of JSON.parse(read('catalog.json')).entries){try{const p=validateStagePackage(JSON.parse(read(e.path))),g=assertStageGeometry(plan(`const entry=${JSON.stringify(p.entry)};\n${p.geometry.replace(/^program\s*/,'')}`,geometryCommands)),v=service.validate(g),m=plan(p.system.replace(/^program\s*/,''),['system.define'],p.context??null),sys=createDynamicSystemFromPlan(m);try{const pres=validateStagePresentation(g.result.value,g,sys);const byId=new Map(v.objects.map(o=>[o.id,o.position]));const origins=new Map(Object.entries(v.handles).map(([h,id])=>[h,byId.get(id)]));const poses=readStagePoses(pres.bindings,origins,r=>r==='$playing'?false:sys.get(r));if(e.path.includes('EF9-')||e.path.includes('wilson-observacao')){assert.equal(pres.direct,true);assert.equal(pres.inputs.length,0);assert.ok(pres.camera.follow.every(v=>v===false));assert.equal(poses.find(p=>p.target===pres.player)?.visible,false);assert.ok(pres.controls.length&&pres.meters.length);const origin=origins.get(pres.player);for(const c of pres.controls){if(c.target!==null){const q=origins.get(c.target);assert.ok(Math.hypot(...q.map((v,i)=>v-origin[i]))<=c.range,'Controle fora do alcance de observação');}}}if(e.path.includes('laboratorio-sonoro-r9a')){assert.equal(pres.audio.version,'spatialseed.stage-audio/2');assert.equal(pres.audio.files.length,2);for(const event of ['tone','swing','impact']){await sys.emit(event);assert.equal(sys.get('cube.'+event),true);await sys.advance(1);assert.equal(sys.get('cube.'+event),false);}}if(e.path.includes('laboratorio-musical-r9b1')){assert.equal(pres.audio.version,'spatialseed.stage-audio/3');assert.equal(pres.audio.music.tracks.length,3);await sys.emit('bass');assert.equal(sys.get('mix.bass'),0);await sys.emit('chord');assert.equal(sys.get('mix.chord'),0);await sys.emit('lead');await sys.advance(1);assert.equal(sys.get('mix.lead'),0);await sys.emit('lead');await sys.advance(1);assert.ok(sys.get('mix.lead')>0);}await sys.advance(1);console.log('PASS',e.title,g.commands.length,'geometrias');}finally{sys.dispose();}}catch(err){failed++;console.error('FAIL',e.title,err.message);}}
if(failed)process.exitCode=1;
