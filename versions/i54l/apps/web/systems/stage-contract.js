import {validateStageAudio} from './stage-audio-contract.mjs';
// Portable presentation contract: no DOM, Three.js, or domain-specific equations.
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const req=(ok,msg)=>{if(!ok)throw Error(msg);};
const fields=(x,allowed,label)=>req(record(x)&&Object.keys(x).every(k=>allowed.includes(k)),`Campos inválidos: ${label}`);
const token=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const num=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=10000;
const vec=x=>Array.isArray(x)&&x.length===3&&[0,1,2].every(i=>num(x[i]));
const color=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const list=(x,max,label)=>{req(Array.isArray(x)&&x.length<=max,`Limite: ${label}`);return x;};
const str=(x,max)=>typeof x==='string'&&x.length>0&&x.length<=max;
export function validateStagePackage(x){
  fields(x,['version','title','geometry','system','context','entry'],'Pacote');
  req(x.version==='spatialseed.stage/1'&&str(x.title,100)&&str(x.geometry,100000)&&str(x.system,100000),'Pacote de autoria inválido');
  req(/^program\s/.test(x.geometry)&&/^program\s/.test(x.system),'Fontes exigem prefixo program');
  req(x.context==null||record(x.context),'Contexto inválido');req(vec(x.entry),'Entrada inválida');
  req(JSON.stringify(x).length<=250000,'Pacote grande demais');return structuredClone(x);
}
export function validateStagePresentation(result,geometryPlan,system){
  fields(result,['version','player','controls','tracks','indicators','meters','intervalMs','direct','bindings','camera','inputs','svgPreview','actionLabels','stopWhen','audio'],'Apresentação');
  req(result.version==='spatialseed.stage-presentation/1','Versão de apresentação inválida');
  const intents=new Map(geometryPlan.commands.map(i=>[i.args?.handle?.id,i]));
  const handle=h=>{fields(h,['id','kind'],'Handle');const i=intents.get(h.id);req(h.kind==='object'&&i&&i.command==='object.create.geometry'&&i.args.nodeKind!=='group'&&!i.args.parent,'Use handle de geometria raiz criada no plano');return h.id;};
  const ref=(r,kind)=>{if(r==='$playing'){req(kind==='boolean'||kind==='scalar','playing não é numérico');return;}req(typeof r==='string'&&r.includes('.'),'Referência inválida');const v=system.get(r);req(kind==='scalar'?['number','boolean','string'].includes(typeof v):typeof v===kind&& (kind!=='number'||num(v)),`Tipo inválido: ${r}`);};
  const events=new Set(system.snapshot().model.events?.map(x=>x.id)??[]),player=handle(result.player),seen=new Set(),targets=new Set();
  const intervalMs=result.intervalMs??40;req(Number.isInteger(intervalMs)&&intervalMs>=25&&intervalMs<=2000,'intervalMs deve estar entre 25 e 2000');
  const direct=result.direct??false;req(typeof direct==='boolean','direct inválido');
  const controls=list(result.controls??[],32,'controles').map(c=>{fields(c,['id','label','target','action','event','range'],'Controle');const target=c.target===undefined&&direct?null:handle(c.target);req(token(c.id)&&!seen.has(c.id)&&str(c.label,80)&&(target===null||!targets.has(target)&&target!==player),'Controle duplicado ou inválido');seen.add(c.id);if(target!==null)targets.add(target);req(['play','pause','toggle','reset','event'].includes(c.action),'Ação inválida');req(c.action==='event'?events.has(c.event):c.event===undefined,'Evento inválido');const range=c.range??5;req(num(range)&&range>=.5&&range<=20,'Alcance inválido');return {...c,target,range};});
  const tracks=list(result.tracks??[],32,'rastros').map(t=>{fields(t,['anchor','xyz','color','maxPoints'],'Rastro');req(Array.isArray(t.xyz)&&t.xyz.length===3,'xyz inválido');for(const v of t.xyz){if(typeof v==='string')ref(v,'number');else req(num(v),'Coordenada inválida');}req(color(t.color),'Cor inválida');const maxPoints=t.maxPoints??300;req(Number.isInteger(maxPoints)&&maxPoints>=2&&maxPoints<=300,'Limite do rastro inválido');return {...t,anchor:handle(t.anchor),maxPoints};});
  const indicators=list(result.indicators??[],32,'indicadores').map(i=>{fields(i,['anchor','kind','ref','offset','size','color','scale'],'Indicador');req(['lamp','needle'].includes(i.kind)&&vec(i.offset)&&num(i.size)&&i.size>0&&i.size<=2&&color(i.color),'Indicador inválido');ref(i.ref,i.kind==='lamp'?'boolean':'number');const scale=i.scale??1;req(num(scale)&&Math.abs(scale)<=10,'Escala inválida');return {...i,anchor:handle(i.anchor),scale};});
  const meters=list(result.meters??[],16,'medidores').map(m=>{fields(m,['label','ref','graph'],'Medidor');req(str(m.label,80)&&(m.graph===undefined||typeof m.graph==='boolean'),'Medidor inválido');ref(m.ref,m.graph?'number':'scalar');return {...m};});
  const bindingIds=new Set();
  const readVec=(a,label)=>{req(Array.isArray(a)&&a.length===3,label);for(const v of a){if(typeof v==='string')ref(v,'number');else req(num(v),label);}return a;};
  const bindings=list(result.bindings??[],128,'vínculos').map(b=>{fields(b,['target','translate','rotate','scale','visible'],'Vínculo');const target=handle(b.target);req(!bindingIds.has(target),'Vínculo duplicado');bindingIds.add(target);req(intents.get(target).args.collisionMode==='none','Vínculo visual exige collisionMode none');req(direct||target!==player,'Personagem físico não pode receber vínculo direto');req(b.translate!==undefined||b.rotate!==undefined||b.scale!==undefined||b.visible!==undefined,'Vínculo vazio');
    const translate=readVec(b.translate??[0,0,0],'translate inválido'),rotate=readVec(b.rotate??[0,0,0],'rotate inválido'),scale=readVec(b.scale??[1,1,1],'scale inválido');req(scale.every(v=>{const x=typeof v==='string'?system.get(v):v;return x>=.001&&x<=100;}),'Escala inicial inválida');if(b.visible!==undefined){if(typeof b.visible==='string')ref(b.visible,'boolean');else req(typeof b.visible==='boolean','visible inválido');}return {target,translate,rotate,scale,visible:b.visible??true};});
  const declared=new Map((system.snapshot().model.inputs??[]).map(i=>[i.ref,i.kind])), inputRefs=new Set();
  const inputs=list(result.inputs??[],32,'entradas').map(i=>{fields(i,['channel','ref'],'Entrada');const kind=['forward','strafe'].includes(i.channel)?'axis':['jump','sprint','jumpPressed','sprintPressed'].includes(i.channel)?'button':null;req(direct&&kind&&declared.get(i.ref)===kind&&!inputRefs.has(i.ref),'Canal/entrada inválido ou duplicado');inputRefs.add(i.ref);return {...i};});
  req(inputs.length===declared.size,'Mapeie todas as entradas declaradas');
  let camera=null;if(direct){req(bindingIds.has(player),'Modo direto exige vínculo do jogador');fields(result.camera,['eye','look','follow','fov','yawRef'],'Câmera');const {eye,look,follow=[true,true,true],fov=45}=result.camera;req(vec(eye)&&vec(look)&&Math.hypot(eye[0]-look[0],eye[2]-look[2])>=.1&&Array.isArray(follow)&&follow.length===3&&follow.every(v=>typeof v==='boolean')&&num(fov)&&fov>=20&&fov<=90,'Câmera inválida');const yawRef=result.camera.yawRef;if(yawRef!==undefined)ref(yawRef,'number');camera={eye,look,follow,fov,...(yawRef!==undefined?{yawRef}:{})};}
  else req(result.camera===undefined,'Câmera declarativa exige modo direto');
  const svgPreview=result.svgPreview??false;req(typeof svgPreview==='boolean','svgPreview inválido');
  const actionLabels=result.actionLabels??{};fields(actionLabels,['jump','sprint'],'Rótulos de ações');req(Object.values(actionLabels).every(v=>str(v,40))&&(direct||!Object.keys(actionLabels).length),'Rótulo inválido');
  const stopWhen=result.stopWhen??null;if(stopWhen!==null){req(typeof stopWhen==='string'&&stopWhen!=='$playing','Condição terminal inválida');ref(stopWhen,'boolean');}
  const audio=result.audio===undefined?null:validateStageAudio(result.audio,ref);
  return {version:result.version,...(audio?{audio}:{}),player,controls,tracks,indicators,meters,intervalMs,direct,bindings,camera,inputs,svgPreview,actionLabels,stopWhen};
}
export function stagePoint(track,read){return track.xyz.map(v=>typeof v==='string'?read(v):v);}
