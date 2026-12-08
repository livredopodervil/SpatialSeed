import {windowMode,expandWindow,watchWindow,windowStats} from "./window-app-s160.mjs?v=163";
import {targets as targets159,horizon as horizon159} from './scale-spatial-s159.mjs';
import {loadRoom,loadProject,remember} from './rooms.mjs';
import {entries} from './files.mjs';
import {installVisuals} from './visuals.js';
import {isScale,rebaseTarget,childOf} from './multiscale-model.mjs';
import {Layout,LRU,place,delta,keepRooms,Metrics} from './stream-core.mjs';
export {Layout,directions,place,delta} from './stream-core.mjs';
const params=new URLSearchParams(location.search);
const limit=isScale(params.get('room'))?4:Math.max(4,Math.min(64,Math.floor(Number(params.get('resident'))||16)));
const prefetchLimit=Math.max(0,Math.min(2,Math.floor(Number(params.get('prefetch')??2)||0)));
const definitions=new LRU(32,4*1024*1024),geometry=new LRU(64,8*1024*1024),metrics=new Metrics();
let layout=new Layout(),recent=new Map(),resident=new Map(),roomRecords=new Map(),current=null,revision=0,busy=false,failed=false;
const pendingDefs=new Map(),pendingGeometry=new Map(),prepared=new Map(),definitionKeys=new WeakMap();let definitionSerial=0;let prefetchTask=null;
const jobs=new Map();let visualWorker=null;
const structural=o=>/-floor-|-wall-/.test(o.id),preview=o=>/-ms-preview(?:-|$)/.test(o.id);
const now=()=>performance.now();const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
async function cached(cache,pending,key,load){const old=cache.get(key);if(old!==undefined)return old;if(pending.has(key))return pending.get(key);const task=Promise.resolve().then(load).then(value=>cache.set(key,value,JSON.stringify(value,(_,v)=>v instanceof Map?[...v]:v).length*2)).finally(()=>pending.delete(key));pending.set(key,task);return task}
const definition=id=>cached(definitions,pendingDefs,id,()=>loadRoom(id));
function rememberRecent(id){const r=new Map(recent);r.delete(id);r.set(id,true);while(r.size>limit)r.delete(r.keys().next().value);return r}
async function sourceFor(r,links){if(!definitionKeys.has(r))definitionKeys.set(r,++definitionSerial);const key=JSON.stringify([r.id,definitionKeys.get(r),links.map(l=>l?.to??null)]);return cached(geometry,pendingGeometry,key,async()=>{const localEntries=new Map();const p=await loadProject({...r,links},false,localEntries);return {key,objects:p.scene.objects,entries:localEntries}})}
async function plan(room,{speculative=false,baseRevision=revision,baseLayout=layout,baseRecent=null,baseRecords=roomRecords}={}){
 const local=baseLayout.clone(),rec=baseRecent===null?rememberRecent(room.id):new Map(baseRecent),prior=baseRecords;rec.set(room.id,true);local.allocate(room);
 const next=new Map(),allEntries=new Map(),records=new Map();
 for(const id of keepRooms(local,room.id,rec,limit)){
  if(speculative&&baseRevision!==revision)return null;
  const r=id===room.id?room:await definition(id),c=local.cells.get(id),links=local.links(id),source=await sourceFor(r,links);
  let record=prior.get(id);
  if(!record||record.source!==source||record.cell!==c){const objects=new Map(),files=new Map();for(const original of source.objects){if(original.id==='medico'||original.id.startsWith('door-'))continue;const o=place(original,c);o.id=`adj-${c.n}-${original.id}`;const old=prior.get(id)?.objects.get(o.id);objects.set(o.id,old&&JSON.stringify(old)===JSON.stringify(o)?old:o);if(source.entries.has(original.id))files.set(o.id,source.entries.get(original.id))}record={source,cell:c,objects,files};}
  records.set(id,record);for(const [k,v] of record.objects)next.set(k,v);for(const [k,v] of record.files)allEntries.set(k,v);
  if(speculative)await yieldUI();
 }
 if(speculative&&baseRevision!==revision)return null;
 if(isScale(room.id))for(const o of horizon159(room.id,records.get(room.id)))next.set(o.id,o);
 return {layout:local,recent:rec,resident:next,entries:allEntries,records,room,revision:baseRevision};
}
function commit(p){layout=p.layout;recent=p.recent;resident=p.resident;roomRecords=p.records;current=p.room;entries.clear();for(const [k,v] of p.entries)entries.set(k,v);revision++;prepared.clear();for(const [id,o] of jobs)if(resident.get(id)!==o)jobs.delete(id)}
export async function expand(project,room){if(windowMode)return expandWindow(project,room);if(!room.files)return project;definitions.set(room.id,room,JSON.stringify(room).length*2);commit(await plan(room));project.scene.objects=[...project.scene.objects.filter(o=>o.id==='medico'),...resident.values()];return project}
// At most one background plan builder; staged plans never touch live entries or topology.
function prefetch(){if(!current||failed||busy||globalThis.gbScaleJumpBusy157||!prefetchLimit||prefetchTask)return;const rev=revision;const targets=layout.wanted(current.id).filter(id=>id!==current.id&&!prepared.has(id)).slice(0,Math.max(0,prefetchLimit-prepared.size));if(!targets.length)return;
 prefetchTask=(async()=>{for(const id of targets){await yieldUI();if(revision!==rev||busy||failed)return;try{const room=await definition(id),p=await plan(room,{speculative:true,baseRevision:rev});if(p&&revision===rev&&!busy)prepared.set(id,p)}catch(e){console.warn('Pré-carregamento',id,e)}}})().finally(()=>{prefetchTask=null});}
export function queueVisuals(api,log,objects){if(windowMode)return Promise.resolve();if(!current)return installVisuals(api,log,{scene:{objects}});for(const o of objects){if(preview(o))continue;if(resident.get(o.id)===o||o.id==='medico')jobs.set(o.id,o)}if(!visualWorker)visualWorker=(async()=>{while(jobs.size&&!failed){if(busy||globalThis.gbScaleJumpBusy157){await new Promise(r=>setTimeout(r,50));continue}const [id,o]=jobs.entries().next().value;jobs.delete(id);if(id!=='medico'&&resident.get(id)!==o)continue;try{const checkedApi={execute:(...args)=>{if(id!=='medico'&&resident.get(id)!==o)throw Error('Visual obsoleto');return api.execute(...args)}};await installVisuals(checkedApi,log,{scene:{objects:[o]}});metrics.visualDone++}catch(e){metrics.visualErrors++;log('Visual',String(e))}await yieldUI()}})().finally(()=>{visualWorker=null;if(jobs.size&&!failed)queueVisuals(api,log,[])});return Promise.resolve()}
export function streamStats(){if(windowMode)return windowStats();return {...metrics.summary(),mode:'S1.59',lastScaleError:globalThis.gbScaleLastError159??null,lastScale:lastScale158,stagedObjects:stage158?.ids.length??0,prefetchLimit,residentRooms:roomRecords.size,residentObjects:resident.size,layoutCells:layout.cells.size,definitions:definitions.stats(),geometry:geometry.stats(),prepared:prepared.size,visualPending:jobs.size,visualActive:!!visualWorker,busy,failed,configuredLimit:limit}}
function scaleTargets159(){
 if(!current||!isScale(current.id)||failed||busy)return [];
 return targets159(current.id,roomRecords.get(current.id));
}
function scaleTarget157(){return scaleTargets159().find(t=>t.direction==='in')??null;}
export function watch(api,onRoom,log){if(windowMode)return watchWindow(api,onRoom,log);if(!current)return;globalThis.gbScaleTarget157=scaleTarget157;globalThis.gbScaleTargets159=scaleTargets159;bindScale158(api,onRoom,log);globalThis.gbStreamStats=streamStats;Promise.resolve().then(()=>api.execute('game.stream.guard.s147',{enabled:true,loading:false})).catch(e=>log('Proteção',String(e)));prefetch();
 const timer=setInterval(async()=>{if(busy||failed||globalThis.gbScaleJumpBusy157)return;busy=true;let guarded=false;try{
  const s=await api.query('game.status');if(s.state!=='running'||!Array.isArray(s.position))return;const p=s.position;
  const target=layout.wanted(current.id).map(id=>layout.cells.get(id)).find(c=>Math.abs(p[0]-c.x*12)<5.5&&Math.abs(p[2]-c.z*10)<4.5);if(!target||target.id===current.id)return;
  const started=now(),warm=prepared.get(target.id)?.revision===revision;let next=warm?prepared.get(target.id):null;
  // Cold build retains prior protection; warm plan minimizes time spent in slow-motion guard.
  if(!warm){guarded=true;await api.execute('game.stream.guard.s147',{enabled:true,loading:true});next=await plan(await definition(target.id))}
  const buildMs=now()-started,d=delta(resident,next.resident),nativeStart=now();
  if(!guarded){guarded=true;await api.execute('game.stream.guard.s147',{enabled:true,loading:true})}
  if(d.add.length||d.remove.length)await api.execute('game.spatial.delta.s145',d);
  const nativeMs=now()-nativeStart;commit(next);remember(current);onRoom(current);
  metrics.record({room:current.id,warm,buildMs,nativeMs,totalMs:now()-started,added:d.add.length,removed:d.remove.length});
  const rebased=rebaseTarget(location.href,current.id,{...target,x:target.x-bankX158},[p[0]-bankX158*12,p[1],p[2]]);if(rebased){clearInterval(timer);location.replace(rebased);return;}
  queueVisuals(api,log,d.add.filter(o=>(!structural(o)||entries.has(o.id))&&!preview(o)));
  log('Streaming S1.54',`${warm?'quente':'frio'} · ${Math.round(buildMs)} ms preparar · ${Math.round(nativeMs)} ms delta · ${d.add.length} + / ${d.remove.length} −`);
 }catch(e){metrics.failures++;failed=true;clearInterval(timer);prepared.clear();jobs.clear();log('Streaming interrompido; recarregue a página',String(e));}finally{try{if(guarded)await api.execute('game.stream.guard.s147',{enabled:true,loading:false})}catch(e){log('Proteção',String(e))}busy=false;prefetch()}},150);return timer}

// Injected into the existing stream module: use its cache, plan and commit, never a second runtime.
let lastScale158=null,bankX158=0,scalePlan158=new Map(),scaleTask158=null,stage158=null;
async function prepareScale158(target=scaleTarget157()){if(!target||target.sourceId!==current?.id)return null;
 const rev=revision;
 const cached=scalePlan158.get(target.targetId);if(cached?.revision===rev)return cached;
 if(scaleTask158){await scaleTask158;return prepareScale158(target);}
 scaleTask158=(async()=>{
  const r=await definition(target.targetId),local=new Layout(),bank=bankX158===0?24:0;
  local.serial=layout.serial;local.put(r.id,bank,0);
  const p=await plan(r,{speculative:true,baseRevision:rev,baseLayout:local,baseRecent:new Map(),baseRecords:new Map()});
  if(!p||revision!==rev)return null;p.bank=bank;scalePlan158.set(target.targetId,p);while(scalePlan158.size>2)scalePlan158.delete(scalePlan158.keys().next().value);return p;
 })().finally(()=>{scaleTask158=null});return scaleTask158;
}
function bindScale158(api,onRoom,log){
 globalThis.gbMarkScaleUncertain158=reason=>{failed=true;log('Streaming suspenso: estado nativo incerto',reason);};
 globalThis.gbStageScale158=async target=>{
  if(!globalThis.gbScaleJumpBusy157||stage158||failed||busy||target.sourceId!==current?.id)throw Error('Streaming indisponível para salto');
  const started=now(),p=await prepareScale158(target);
  if(!p||p.room.id!==target.targetId||p.revision!==revision)throw Error('Plano de destino obsoleto');
  const rec=p.records.get(p.room.id),floor=[...rec.objects.values()].find(o=>/-floor-/.test(o.id)&&!preview(o)&&o.game?.collisionMode!=='sensor');
  if(!floor)throw Error('Piso sólido do destino ausente');
  const add=[...p.resident.values()];if(add.length>300||resident.size>300||add.some(o=>resident.has(o.id)))throw Error('Orçamento/identidade de destino inválidos');
  const stage={p,groundId:floor.id,ids:add.map(o=>o.id),started,oldIds:[...resident.keys()]};
  stage158=stage;
  try{await api.execute('game.spatial.delta.s145',{add,remove:[]});return stage;}
  catch(e){try{await api.execute('game.spatial.delta.s145',{add:[],remove:stage.ids});}catch(clean){failed=true;log('Falha ao limpar pré-carga',String(clean));}stage158=null;throw e;}
 };
 globalThis.gbDiscardScale158=async stage=>{if(stage158!==stage)return;try{await api.execute('game.spatial.delta.s145',{add:[],remove:stage.ids});}catch(e){failed=true;throw e;}finally{stage158=null;}};
 globalThis.gbCommitScale158=async stage=>{
  if(stage158!==stage||!stage||stage.p.revision!==revision)throw Error('Transferência sem plano correspondente');
  // Native game has already moved to the new supported floor. Publish topology before visual jobs.
  bankX158=stage.p.bank;commit(stage.p);stage158=null;scalePlan158.clear();
  try{remember(current);onRoom(current);const u=new URL(location.href);u.searchParams.set('room',current.id);u.searchParams.delete('msSpawn');history.replaceState(history.state,'',u);}catch(e){log('Interface do destino',String(e));}
  try{await api.execute('game.spatial.delta.s145',{add:[],remove:stage.oldIds});}catch(e){failed=true;log('Destino ativo, limpeza antiga falhou',String(e));throw e;}
  queueVisuals(api,log,[...resident.values()].filter(o=>(!structural(o)||entries.has(o.id))&&!preview(o)));
  lastScale158={room:current.id,totalMs:now()-stage.started,stagedObjects:stage.ids.length,removed:stage.oldIds.length};
 };
 const warm=()=>{if(!busy&&!failed&&!globalThis.gbScaleJumpBusy157)(async()=>{for(const t of scaleTargets159()){if(busy||failed||globalThis.gbScaleJumpBusy157)break;await prepareScale158(t);}})().catch(e=>log('Pré-plano escala',String(e)));};
 warm();setInterval(warm,500);
}
