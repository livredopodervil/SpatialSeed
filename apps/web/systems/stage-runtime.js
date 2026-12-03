import {ProgramRunController,createBrowserProgramWorker} from '../../../packages/script-runtime/src/index.js';
import {createDynamicSystemFromPlan} from '../../../packages/temporal-runtime/src/index.js';
import {validateStagePackage,validateStagePresentation} from './stage-contract.js';
import {readStagePoses} from './stage-presentation.js';

// Adapter only: wall-clock deadlines drive explicit DynamicSystem steps, never model time directly.
export function createStageRuntime({commands,sandbox,gameRuntime,createVisual,presentCamera=()=>{},prepareSystem=null,validateGeometry=()=>{},onChange=()=>{},clock={now:()=>performance.now(),setTimer:(fn,ms)=>setTimeout(fn,ms),clearTimer:id=>clearTimeout(id)}}){
  let pending=null,session=null,visual=null,playing=false,busy=false,timer=null,error=null,seq=0,disposed=false;
  let deadline=null,epoch=0,catchUps=0;
  const MAX_CATCH_UP=4;
  const controller=prepareSystem?null:new ProgramRunController({workerFactory:()=>createBrowserProgramWorker(),timeoutMs:10000});
  const status=()=>({prepared:!!pending,active:!!session,playing,busy,error,title:session?.title??pending?.pkg.title??null,controls:session?.presentation.controls??pending?.presentation.controls??[],time:session?.system.status().time??0,meters:session?.meters??[],player:session?.player??null,clips:session?.clips??[],direct:session?.presentation.direct??false,svgPreview:session?.presentation.svgPreview??false,actionLabels:session?.presentation.actionLabels??{},inputChannels:session?.presentation.inputs.map(b=>b.channel)??[]});
  const notify=()=>{if(!disposed)try{onChange(status());}catch(e){console.error("Falha na observação do ambiente",e);}};
  function read(ref){return ref==='$playing'?playing:session.system.get(ref);}
  function refresh(sample=false){if(!session)return;
    const poses=readStagePoses(session.presentation.bindings,session.origins,read,session.poseCache);session.poses=poses;
    visual?.update(read,sample,poses);
    if(session.presentation.direct){const p=poses.find(p=>p.target===session.player).position;gameRuntime.setDirectPosition(p);const c=session.presentation.camera,base=session.origins.get(session.player),anchor=p.map((v,i)=>c.follow[i]?v:base[i]);if(!session.cameraPosition||anchor.some((v,i)=>v!==session.cameraPosition[i])){presentCamera(anchor.map((v,i)=>v+c.eye[i]),anchor.map((v,i)=>v+c.look[i]),c.fov);session.cameraPosition=anchor;}}
    session.meters=session.presentation.meters.map((m,i)=>{const value=read(m.ref),h=session.histories[i];if(sample&&m.graph&&typeof value==='number'&&Number.isFinite(value)){h.push(value);if(h.length>300)h.shift();}return {...m,value,history:m.graph?[...h]:[]};});notify();}
  function halt(){playing=false;epoch++;deadline=null;catchUps=0;if(timer!==null)clock.clearTimer(timer);timer=null;}
  function cleanup(){halt();visual?.dispose();visual=null;if(session){session.system.dispose();session=null;}notify();}
  const unsub=gameRuntime.subscribe((s,e)=>{if(e?.type==='stopped'&&session){halt();if(!busy)cleanup();}});
  async function exclusive(fn){if(disposed||busy)throw Error('Bancada 3D ocupada ou encerrada');busy=true;error=null;notify();try{return await fn();}catch(e){error=String(e?.message??e);halt();throw e;}finally{busy=false;if(session&&(disposed||gameRuntime.state!=='running'))cleanup();notify();}}
  // One logical step per callback; yield to the browser between overdue steps.
  // Skip wall-clock debt, not model steps, after a long suspension or sustained overload.
  function schedule(minDelay=0){
    if(!playing||timer!==null||!session||disposed||deadline===null)return;
    const generation=epoch,activeSession=session,interval=session.presentation.intervalMs;
    const current=()=>generation===epoch&&playing&&!disposed&&session===activeSession;
    timer=clock.setTimer(async()=>{
      if(!current())return;
      timer=null;
      if(busy){schedule(interval);return;}
      const now=clock.now();
      if(now<deadline){schedule();return;}
      if(now-deadline>=MAX_CATCH_UP*interval){deadline=now;catchUps=0;}
      deadline+=interval;
      try{await advance(1);}catch(e){if(current()){error=String(e?.message??e);halt();notify();}return;}
      if(!current())return;
      if(clock.now()>=deadline){
        if(++catchUps>=MAX_CATCH_UP){deadline=clock.now()+interval;catchUps=0;}
      }else catchUps=0;
      schedule();
    },Math.max(minDelay,Math.ceil(deadline-clock.now()),0));
  }
  function preparePlan(source,snapshot){if(prepareSystem)return prepareSystem(source,snapshot);return new Promise((resolve,reject)=>{const off=controller.subscribe((s,e)=>{if(e.type==='initial')return;if(s.state==='ready'){off();resolve(controller.takePlan());}else if(['failed','cancelled','timeout','timed-out'].includes(s.state)){off();reject(Error(s.lastError??s.state));}});try{controller.start({runId:`stage-${++seq}`,baseVersion:0,source,mode:'program',snapshot,allowedCommands:['system.define'],maxCommands:1,maxOutput:20});}catch(e){off();reject(e);}});}
  async function prepare(pkg){return exclusive(async()=>{if(session||gameRuntime.state==='running')throw Error('Saia do modo jogo antes de preparar');pending=null;const p=validateStagePackage(pkg);const revision=sandbox.revision;
    const geometry=await commands.execute('program.plan.prepare',{source:`const entry=${JSON.stringify(p.entry)};\n${p.geometry.replace(/^program\s*/,'')}`});
    if(geometry.baseVersion!==revision||sandbox.revision!==revision)throw Error('Cena alterada durante preparação');
    if(!geometry.commands.length||geometry.commands.length>1000||geometry.commands.some(i=>i.command!=='object.create.geometry'||typeof i.args?.parent==='string'))throw Error('Plano de geometria não autorizado (limite 1000)');
    const validated=validateGeometry(geometry);
    const model=await preparePlan(p.system.replace(/^program\s*/,''),p.context??null);const probe=createDynamicSystemFromPlan(model);let presentation;
    try{presentation=validateStagePresentation(geometry.result.value,geometry,probe);
      if(validated?.objects&&validated?.handles){const byId=new Map(validated.objects.map(o=>[o.id,o.position]));const origins=new Map(Object.entries(validated.handles).map(([h,id])=>[h,byId.get(id)]));readStagePoses(presentation.bindings,origins,r=>r==='$playing'?false:probe.get(r));}
    }finally{probe.dispose();}
    if(sandbox.revision!==revision)throw Error('Cena alterada durante preparação');pending={pkg:p,geometry,model,presentation,revision};return {title:p.title,revision,geometryCount:geometry.commands.length,presentation,geometry,model};});}
  async function start(){return exclusive(async()=>{if(!pending||session||gameRuntime.state==='running')throw Error('Prepare e revise um plano antes de iniciar');const p=pending;if(sandbox.revision!==p.revision)throw Error('Plano espacial obsoleto; prepare novamente');pending=null;
    const system=createDynamicSystemFromPlan(p.model);let committed;try{committed=await commands.execute('program.plan.commit',{plan:p.geometry});const player=committed.handles[p.presentation.player];if(!player||!sandbox.getObject(player))throw Error('Personagem não encontrado após commit');const handle=id=>{const resolved=committed.handles[id];if(!resolved||!sandbox.getObject(resolved))throw Error('Âncora não encontrada: '+id);return resolved;};const presentation={...p.presentation,controls:p.presentation.controls.map(c=>({...c,target:c.target===null?null:handle(c.target)})),tracks:p.presentation.tracks.map(t=>({...t,anchor:handle(t.anchor)})),indicators:p.presentation.indicators.map(i=>({...i,anchor:handle(i.anchor)})),bindings:p.presentation.bindings.map(b=>({...b,target:handle(b.target)}))};
      const originals=committed.createdIds.map(id=>sandbox.getObject(id));const origins=new Map(originals.map(o=>[o.id,o.position]));
      await commands.execute('game.start',{characterId:player,...(presentation.direct?{direct:true}:{})});
      session={system,title:p.pkg.title,model:p.model,presentation,player,origins,originals,poses:[],poseCache:new Map(),cameraPosition:null,histories:presentation.meters.map(()=>[]),meters:[],clips:[]};
      try{if(!presentation.direct)session.clips=commands.execute('character.animation.clips',{characterId:player})??[];}catch{/* default proxy fallback remains valid */}
      visual=createVisual(presentation);refresh(true);return {player,createdIds:committed.createdIds,status:status()};
    }catch(e){visual?.dispose();visual=null;session=null;system.dispose();if(gameRuntime.state==='running')await commands.execute('game.stop',{reason:'stage-start-failed'});throw Error(`${e.message??e}${committed?' (geometria confirmada permanece no documento)':''}`);}});}
  function ensureActive(){if(!session||gameRuntime.state!=='running')throw Error('Inicie o ambiente primeiro');}
  async function advance(n=1){return exclusive(async()=>{ensureActive();if(!Number.isInteger(n)||n<1||n>100||session.system.status().time+n>10000)throw Error('Limite de passos atingido; reinicie');for(let i=0;i<n;i++){if(session.presentation.inputs.length){const input=gameRuntime.takeDirectInput();session.system.sampleInputs(Object.fromEntries(session.presentation.inputs.map(b=>[b.ref,input[b.channel]])));}await session.system.advance(1);if(session.presentation.stopWhen&&read(session.presentation.stopWhen))halt();refresh(true);if(session.presentation.stopWhen&&read(session.presentation.stopWhen))break;}if(session.system.status().time>=10000){halt();refresh();}return status();});}
  async function control(id){return exclusive(async()=>{ensureActive();const c=session.presentation.controls.find(x=>x.id===id);if(!c)throw Error('Controle inexistente');if(c.target!==null){const pos=gameRuntime.status().position,m=sandbox.getObjectWorldMatrix(c.target);if(!pos||!m||Math.hypot(pos[0]-m[12],pos[1]-m[13],pos[2]-m[14])>c.range)throw Error('Aproxime-se do controle');}
    if(c.action==='event')await session.system.emit(c.event);
    else if(c.action==='reset'){halt();if(session.presentation.direct)gameRuntime.resetInput172();const next=createDynamicSystemFromPlan(session.model);session.system.dispose();session.system=next;session.poseCache.clear();session.histories=session.presentation.meters.map(()=>[]);visual.reset();}
    else if(c.action==='pause'||(c.action==='toggle'&&playing)){halt();if(session.presentation.direct)gameRuntime.resetInput172();}else if(c.action==='play'||c.action==='toggle'){if(session.system.status().time>=10000||session.presentation.stopWhen&&read(session.presentation.stopWhen))throw Error('Reinicie a sessão');if(!playing){playing=true;deadline=clock.now()+session.presentation.intervalMs;catchUps=0;schedule();}}
    refresh(true);return status();});}
  async function stop(){return exclusive(async()=>{halt();if(gameRuntime.state==='running'&&session)await commands.execute('game.stop',{reason:'stage-stop'});cleanup();pending=null;return status();});}
  function dispose(){disposed=true;halt();unsub();controller?.dispose();if(!busy)cleanup();}
  function svg(){ensureActive();if(!session.presentation.svgPreview)throw Error("Prévia SVG não habilitada");const p=session.cameraPosition,c=session.presentation.camera;
    return visual.svg({ids:session.originals.map(o=>o.id),meters:session.meters,title:session.title,camera:p&&c?{eye:p.map((v,i)=>v+c.eye[i]),look:p.map((v,i)=>v+c.look[i])}:null});}
  return {prepare,start,advance,control,stop,status,dispose,svg};
}
