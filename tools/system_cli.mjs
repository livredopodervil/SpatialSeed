import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createDynamicSystemFromPlan} from '../packages/temporal-runtime/src/index.js';
const read=(p,max=1000000)=>{if(!p||statSync(p).size>max)throw Error('Arquivo ausente ou grande demais');return readFileSync(p,'utf8');};
const [mode,...args]=process.argv.slice(2);
try {
 if(mode==='--worker'){
  await import('../vendor/ses/ses.umd.min.js');
  const {executeProgramRequest}=await import('../packages/script-runtime/src/ProgramWorkerKernel.js');
  globalThis.lockdown({errorTaming:'safe',consoleTaming:'safe',overrideTaming:'severe'});
  const raw=readFileSync(0,'utf8');if(raw.length>600000)throw Error('Pedido SES grande demais');const req=JSON.parse(raw);
  const out=executeProgramRequest(req,{evaluate:(src,endowments)=>new globalThis.Compartment(globalThis.harden(endowments)).evaluate(src)});
  process.stdout.write(JSON.stringify(out));
 }else if(mode==='prepare'){
  const [sourcePath,planPath,contextPath]=args;
  const source=read(sourcePath,400000);if(!/^program\s/.test(source))throw Error('Arquivo .ss exige prefixo program');
  const req={source:source.replace(/^program\s*/,''),mode:'program',runId:'system-authoring',baseVersion:0,allowedCommands:['system.define'],geometryTypes:[],maxCommands:1,maxOutput:20,snapshot:contextPath?JSON.parse(read(contextPath,65536)):null};
  const child=spawnSync(process.execPath,['--max-old-space-size=128',fileURLToPath(import.meta.url),'--worker'],{input:JSON.stringify(req),encoding:'utf8',timeout:10000,maxBuffer:2000000});
  if(child.error||child.status!==0)throw Error(child.error?.message||child.stderr||'SES falhou');
  const result=JSON.parse(child.stdout);if(result.type!=='program.completed')throw Error(JSON.stringify(result.error));
  const system=createDynamicSystemFromPlan(result.plan);system.dispose();
  writeFileSync(planPath,JSON.stringify(result.plan,null,2)+'\n',{flag:'wx'});console.log('Plano validado e gravado (não executado): '+planPath);
 }else if(mode==='run'){
  const [planPath,scenarioPath]=args;const plan=JSON.parse(read(planPath,2000000));const schedule=JSON.parse(read(scenarioPath,100000));
  if(!Array.isArray(schedule)||schedule.length>1000)throw Error('Roteiro inválido');
  const system=createDynamicSystemFromPlan(plan);let budget=0;
  for(const step of schedule){
   if(typeof step!=='object'||step===null||Array.isArray(step)||Object.keys(step).length!==1)throw Error('Passo inválido');
   if(Object.hasOwn(step,'event'))await system.emit(step.event);
   else if(Object.hasOwn(step,'steps')){const n=step.steps;if(!Number.isSafeInteger(n)||n<0||(budget+=n)>10000)throw Error('Orçamento de passos excedido');await system.advance(n);}
   else throw Error('Passo exige event ou steps');
  }
  console.log(JSON.stringify(system.snapshot(),null,2));system.dispose();
 }else throw Error('Uso: node tools/system_cli.mjs prepare cena.ss plano.json [contexto.json] | run plano.json roteiro.json');
}catch(e){console.error(String(e?.message??e));process.exitCode=1;}
