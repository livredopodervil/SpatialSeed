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
  fields(result,['version','player','controls','tracks','indicators','meters','intervalMs'],'Apresentação');
  req(result.version==='spatialseed.stage-presentation/1','Versão de apresentação inválida');
  const intents=new Map(geometryPlan.commands.map(i=>[i.args?.handle?.id,i]));
  const handle=h=>{fields(h,['id','kind'],'Handle');const i=intents.get(h.id);req(h.kind==='object'&&i&&i.command==='object.create.geometry'&&i.args.nodeKind!=='group'&&!i.args.parent,'Use handle de geometria raiz criada no plano');return h.id;};
  const ref=(r,kind)=>{if(r==='$playing'){req(kind==='boolean'||kind==='scalar','playing não é numérico');return;}req(typeof r==='string'&&r.includes('.'),'Referência inválida');const v=system.get(r);req(kind==='scalar'?['number','boolean','string'].includes(typeof v):typeof v===kind&& (kind!=='number'||num(v)),`Tipo inválido: ${r}`);};
  const events=new Set(system.snapshot().model.events?.map(x=>x.id)??[]),player=handle(result.player),seen=new Set(),targets=new Set();
  const intervalMs=result.intervalMs??40;req(Number.isInteger(intervalMs)&&intervalMs>=25&&intervalMs<=2000,'intervalMs deve estar entre 25 e 2000');
  const controls=list(result.controls??[],32,'controles').map(c=>{fields(c,['id','label','target','action','event','range'],'Controle');const target=handle(c.target);req(token(c.id)&&!seen.has(c.id)&&str(c.label,80)&&!targets.has(target)&&target!==player,'Controle duplicado ou inválido');seen.add(c.id);targets.add(target);req(['play','pause','toggle','reset','event'].includes(c.action),'Ação inválida');req(c.action==='event'?events.has(c.event):c.event===undefined,'Evento inválido');const range=c.range??5;req(num(range)&&range>=.5&&range<=20,'Alcance inválido');return {...c,target,range};});
  const tracks=list(result.tracks??[],32,'rastros').map(t=>{fields(t,['anchor','xyz','color','maxPoints'],'Rastro');req(Array.isArray(t.xyz)&&t.xyz.length===3,'xyz inválido');for(const v of t.xyz){if(typeof v==='string')ref(v,'number');else req(num(v),'Coordenada inválida');}req(color(t.color),'Cor inválida');const maxPoints=t.maxPoints??300;req(Number.isInteger(maxPoints)&&maxPoints>=2&&maxPoints<=300,'Limite do rastro inválido');return {...t,anchor:handle(t.anchor),maxPoints};});
  const indicators=list(result.indicators??[],32,'indicadores').map(i=>{fields(i,['anchor','kind','ref','offset','size','color','scale'],'Indicador');req(['lamp','needle'].includes(i.kind)&&vec(i.offset)&&num(i.size)&&i.size>0&&i.size<=2&&color(i.color),'Indicador inválido');ref(i.ref,i.kind==='lamp'?'boolean':'number');const scale=i.scale??1;req(num(scale)&&Math.abs(scale)<=10,'Escala inválida');return {...i,anchor:handle(i.anchor),scale};});
  const meters=list(result.meters??[],16,'medidores').map(m=>{fields(m,['label','ref','graph'],'Medidor');req(str(m.label,80)&&(m.graph===undefined||typeof m.graph==='boolean'),'Medidor inválido');ref(m.ref,m.graph?'number':'scalar');return {...m};});
  return {version:result.version,player,controls,tracks,indicators,meters,intervalMs};
}
export function stagePoint(track,read){return track.xyz.map(v=>typeof v==='string'?read(v):v);}
