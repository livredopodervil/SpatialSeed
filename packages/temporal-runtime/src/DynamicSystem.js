import { SimulationSessionState, portableInteractionValue, normalizeInteractionEventId } from '../../core/src/index.js';
import { InteractionRuntime } from '../../interaction-runtime/src/index.js';
import { TemporalRuntime } from './TemporalRuntime.js?build=20260806-0050a1';
import { TemporalExecutionController } from './TemporalExecutionController.js?build=20260806-0050b';
import { AnalyticTimeDomains } from './AnalyticTimeDomains.js?build=20260806-0050a1';
import { EvolutionResult } from './EvolutionResult.js?build=20260806-0050a1';
import { IncrementalPropertyGraph } from './IncrementalPropertyGraph.js?build=20260806-0050a1';

export const DYNAMIC_SYSTEM_VERSION = 'spatialseed.system/1';
const safe = x => typeof x === 'string' && /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(x) && !['constructor','prototype','__proto__'].includes(x);
const require = (ok,message) => { if (!ok) throw new TypeError(message); };
const scalar = x => x === null || ['string','boolean'].includes(typeof x) || typeof x === 'number' && Number.isFinite(x);
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const sameType = (a,b) => a === null ? b === null : b !== null && typeof a === typeof b;
const ops = {add:2,sub:2,mul:2,div:2,min:2,max:2,round:1,eq:2,ne:2,lt:2,lte:2,gt:2,gte:2,not:1,and:-1,or:-1,if:3,concat:-1};
// Pure numeric extensions. The host owns evaluation, never author callbacks.
const mathOps = Object.freeze({
  sin: [1, Math.sin], cos: [1, Math.cos], atan2: [2, Math.atan2],
  sqrt: [1, Math.sqrt], hypot: [2, Math.hypot], abs: [1, Math.abs],
  floor: [1, Math.floor], ceil: [1, Math.ceil],
  clamp: [3, (x,lo,hi)=>{require(lo<=hi,'clamp: limites invertidos');return Math.min(hi,Math.max(lo,x));}],
  mod: [2, (x,m)=>{require(m>0,'mod: período deve ser positivo');const r=x%m;const v=r<0?r+m:r;return v===0||v===m?0:v;}],
  lerp: [3, (a,b,t)=>a*(1-t)+b*t],
  // Stateless integer hash; exact unsigned 32-bit seed/index, no ambient RNG.
  hash1d: [2, (seed,index)=>{
    require([seed,index].every(n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff),'hash1d: seed/index uint32');
    let x=(Math.imul(seed,0x9e3779b1)+index)>>>0;
    x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);
    return ((x^(x>>>15))>>>0)/4294967296;
  }]
});
const associative = new Set(['add','mul','min','max']);
// A bounded portable expression contract, compatible with the elementary Gamebras clinical AST.
// No eval, source strings, callbacks, external commands, or ambient capabilities.
function compile(x, resolve, depth=0, counter={n:0}) {
  require(depth<=24 && ++counter.n<=4096,'Expressão excede orçamento');
  if(scalar(x)) return {deps:[],read:()=>x};
  require(Array.isArray(x) && typeof x[0]==='string','Expressão inválida');
  const [op,...args]=x;
  if(op==='get') {require(args.length===1 && typeof args[0]==='string','get exige referência');const id=resolve(args[0]);return {deps:[id],read:get=>get(id)};}
  const numeric=Object.hasOwn(mathOps,op)?mathOps[op]:null;
  const arity=associative.has(op)?args.length>=2&&args.length<=32:numeric?args.length===numeric[0]:Object.hasOwn(ops,op)&&(ops[op]===-1?args.length>=1&&args.length<=32:args.length===ops[op]);
  require(arity,`Operador/aridade inválida: ${op}`);
  const children=args.map(a=>compile(a,resolve,depth+1,counter));
  const deps=[...new Set(children.flatMap(c=>c.deps))];
  const read=get=>{
    const a=i=>children[i].read(get);
    if(op==='and')return children.every(c=>Boolean(c.read(get)));
    if(op==='or')return children.some(c=>Boolean(c.read(get)));
    if(op==='if')return a(0)?a(1):a(2);
    if(op==='not')return !a(0);
    if(op==='concat')return children.map(c=>c.read(get)).join('');
    if(numeric || (associative.has(op)&&children.length>2)){
      const values=children.map(c=>c.read(get));
      require(values.every(v=>typeof v==='number'&&Number.isFinite(v)),'Operação exige números finitos');
      let out;
      if(numeric)out=numeric[1](...values);
      else if(op==='add')out=values.reduce((a,b)=>a+b);
      else if(op==='mul')out=values.reduce((a,b)=>a*b);
      else out=op==='min'?Math.min(...values):Math.max(...values);
      require(typeof out==='number'&&Number.isFinite(out),'Resultado não finito');return out;
    }
    const v=a(0),w=children.length>1?a(1):undefined;
    if(op==='eq')return v===w;if(op==='ne')return v!==w;
    if(['lt','lte','gt','gte'].includes(op) && (typeof v!=='number'||typeof w!=='number'))return false;
    require(typeof v==='number' && (children.length===1 || typeof w==='number'),'Operação exige números');
    let out; switch(op){case 'add':out=v+w;break;case 'sub':out=v-w;break;case 'mul':out=v*w;break;case 'div':out=v/w;break;case 'min':out=Math.min(v,w);break;case 'max':out=Math.max(v,w);break;case 'round':out=Math.round(v);break;case 'lt':return v<w;case 'lte':return v<=w;case 'gt':return v>w;case 'gte':return v>=w;default:throw Error('Operador não suportado');}
    require(scalar(out),'Resultado não finito');return out;
  };
  return {deps,read};
}
function bounded(x, depth=0, count={n:0}) {
  require(depth<=32 && ++count.n<=50000,'Modelo excede orçamento');
  if(scalar(x)){if(typeof x==='string')require(x.length<=16384,'Texto excede orçamento');return;}
  require(Array.isArray(x)||record(x),'Valor não portátil');
  for(const [k,v] of Object.entries(x)){require(!['__proto__','constructor','prototype'].includes(k),'Chave proibida');bounded(v,depth+1,count);}
}
function keys(x,allowed,label){require(record(x)&&Object.keys(x).every(k=>allowed.includes(k)),`${label}: campos inválidos`);}
function list(x,max,label){require(Array.isArray(x)&&x.length<=max,`${label}: lista inválida`);return x;}
function checkedPlan(plan, revision){
  require(plan?.planVersion==='spatial-seed-program-plan-v1' && Number.isInteger(plan.baseVersion) && plan.baseVersion===revision && typeof plan.runId==='string' && plan.runId.length>0,'Plano inválido ou obsoleto');
  require(Array.isArray(plan.commands)&&plan.commands.length===1&&plan.commands[0].sequence===0&&plan.commands[0].command==='system.define','Plano deve conter somente system.define');
  keys(plan.commands[0].args,['model'],'Argumentos do plano');return plan.commands[0].args.model;
}
export function createDynamicSystemFromPlan(plan,{baseVersion=0}={}) {return new DynamicSystem(checkedPlan(plan,baseVersion));}

export class DynamicSystem {
  #state = new SimulationSessionState(); #graph = new IncrementalPropertyGraph(); #runtime; #controller; #interactions;
  #time=0; #busy=false; #closed=false; #fault=null; #types=new Map(); #derived=new Set(); #entities=new Map(); #model; #eventIds=new Set(); #inputs=new Map();
  constructor(input){
    bounded(input); const m=portableInteractionValue(input,'modelo');
    keys(m,['version','id','timeUnit','entities','derived','operators','events','relations','inputs'],'Modelo');
    require(m.version===DYNAMIC_SYSTEM_VERSION && safe(m.id),'Versão/id de sistema inválido');require(['second','minute','step'].includes(m.timeUnit),'Unidade de tempo inválida');this.#model=m;
    const items=[];
    for(const e of list(m.entities,256,'entities')){
      keys(e,['id','name','kind','state'],'Entidade');require(safe(e.id)&&!this.#entities.has(e.id)&&['entity','character'].includes(e.kind??'entity')&&(e.name===undefined||typeof e.name==='string'),'Entidade inválida/duplicada');require(record(e.state)&&Object.keys(e.state).length<=256,'Estado inválido');
      this.#entities.set(e.id,e);items.push({id:e.id,name:e.name??e.id,dataType:e.kind??'entity',value:e.state});
      for(const [k,v] of Object.entries(e.state)){require(safe(k)&&scalar(v),'Campo de estado inválido');const ref=`${e.id}.${k}`;this.#types.set(ref,v);this.#graph.defineSource(ref,v);}
    }
    require(items.length>0,'Sistema sem entidades');this.#state.start({items});
    // Explicit host-owned input slots; ordinary state cannot be overwritten by a controller.
    for(const input of list(m.inputs??[],32,'inputs')){
      keys(input,['ref','kind'],'Entrada');const {ref,kind}=input;
      require(this.#types.has(ref)&&!this.#inputs.has(ref)&&['axis','button'].includes(kind),'Entrada inválida ou duplicada');
      require(this.#types.get(ref)===(kind==='axis'?0:false),'Entrada deve começar neutra (0/false)');this.#inputs.set(ref,kind);
    }
    const resolve=(id,ref)=>{const key=ref.includes('.')?ref:`${id}.${ref}`;require(this.#types.has(key)||this.#derived.has(key),`Referência inexistente: ${key}`);return key;};
    const getter=ref=>this.#graph.get(ref);
    for(const d of list(m.derived??[],512,'derived')){
      keys(d,['entity','field','expr'],'Derivada');const ref=`${d.entity}.${d.field}`;require(this.#entities.has(d.entity)&&safe(d.field)&&!this.#types.has(ref)&&!this.#derived.has(ref),'Derivada inválida ou duplicada');
      const c=compile(d.expr,x=>resolve(d.entity,x));require(c.deps.length>0,'Derivada exige dependência');this.#graph.defineDerived(ref,c.deps,values=>c.read(id=>values[id]));this.#derived.add(ref);
    }
    for(const r of list(m.relations??[],4096,'relations')){keys(r,['from','to','type'],'Relação');require(this.#entities.has(r.from)&&this.#entities.has(r.to)&&safe(r.type),'Relação inválida');}
    const compileRule=(r,entity)=>{
      keys(r,['when','set'],'Regra');require(this.#entities.has(entity)&&record(r.set)&&Object.keys(r.set).length>0,'Regra sem estado');
      const condition=compile(r.when??true,x=>resolve(entity,x));
      const setters=Object.entries(r.set).map(([k,v])=>{const ref=`${entity}.${k}`;require(safe(k)&&this.#types.has(ref)&&!this.#inputs.has(ref),`Campo não gravável: ${ref}`);return [ref,compile(v,x=>resolve(entity,x))];});
      return {fields:setters.map(([ref])=>ref),evaluate:()=>{if(!condition.read(getter))return null;return setters.map(([ref,c])=>{const value=c.read(getter);require(scalar(value)&&sameType(this.#types.get(ref),value),`Tipo incompatível: ${ref}`);return {ref,value};});}};
    };
    this.#runtime=new TemporalRuntime({domains:new AnalyticTimeDomains({nowSeconds:()=>0})});
    const writers=new Set();
    for(const o of list(m.operators??[],512,'operators')){
      keys(o,['id','entity','when','set'],'Operador');require(safe(o.id),'ID de operador inválido');const rule=compileRule({when:o.when??true,set:o.set},o.entity);
      for(const ref of rule.fields){require(!writers.has(ref),`Escritores temporais concorrentes: ${ref}`);writers.add(ref);}
      this.#runtime.register({id:o.id,evaluate:()=>{const changes=rule.evaluate();return changes?EvolutionResult.changed(changes.filter(c=>!Object.is(getter(c.ref),c.value))):EvolutionResult.identity();}});
    }
    const handlers=new Map();const bindings=[];
    for(const ev of list(m.events??[],512,'events')){
      keys(ev,['id','entity','rules'],'Evento');const id=normalizeInteractionEventId(ev.id);require(id===ev.id&&!handlers.has(id),'Evento duplicado ou inválido');
      const rules=list(ev.rules,100,'rules').map(r=>compileRule(r,ev.entity));require(rules.length>0,'Evento sem regras');handlers.set(id,rules);this.#eventIds.add(id);
      bindings.push({id,event:id,actions:[{type:'system-rule',id}]});
    }
    this.#interactions=new InteractionRuntime({executeAction:action=>{const rules=handlers.get(action.id);for(const r of rules){const changes=r.evaluate();if(changes!==null)return this.#apply(changes);}return {changed:false,applied:0};}});
    this.#interactions.configure({bindings});
    this.#controller=new TemporalExecutionController({runtime:this.#runtime,snapshot:()=>null,apply:cycle=>this.#apply(cycle.changes)});
  }
  #apply(changes){
    const pending=new Map(),dirty=[];
    for(const {ref,value} of changes){require(this.#types.has(ref)&&scalar(value)&&sameType(this.#types.get(ref),value),'Mudança inválida');if(Object.is(this.#graph.get(ref),value))continue;const [id,key]=ref.split('.');if(!pending.has(id))pending.set(id,{...this.#state.get(id)});pending.get(id)[key]=value;dirty.push({ref,value});}
    this.#state.replaceMany([...pending].map(([id,value])=>({id,value})));
    for(const {ref,value} of dirty)this.#graph.set(ref,value);
    return {changed:dirty.length>0,applied:dirty.length};
  }
  #enter(){if(this.#closed||this.#busy||this.#fault)throw Error('Sessão encerrada, ocupada ou em falha');this.#busy=true;}
  async advance(steps=1){require(Number.isSafeInteger(steps)&&steps>=0&&steps<=10000,'Passos fora do limite');this.#enter();try{for(let i=0;i<steps;i++){const result=await this.#controller.step(this.#time+1);if(result.error)throw result.error;this.#time++;}return this.status();}catch(e){this.#fault=String(e.message??e);throw e;}finally{this.#busy=false;}}
  async emit(id){require(this.#eventIds.has(id),'Evento desconhecido');this.#enter();try{return await this.#interactions.emit(id);}finally{this.#busy=false;}}
  sampleInputs(values){
    this.#enter();try{require(record(values),'Amostra de entrada inválida');const entries=Object.entries(values);require(entries.length===this.#inputs.size,'Amostra deve conter todas as entradas declaradas');
      for(const [ref,value] of entries){const kind=this.#inputs.get(ref);require(kind==='axis'?typeof value==='number'&&Number.isFinite(value)&&Math.abs(value)<=1:kind==='button'&&typeof value==='boolean',`Entrada incompatível: ${ref}`);}
      return this.#apply(entries.map(([ref,value])=>({ref,value})));}finally{this.#busy=false;}
  }
  get(ref){require(!this.#closed,'Sessão encerrada');require(this.#types.has(ref)||this.#derived.has(ref),'Propriedade desconhecida');return this.#graph.get(ref);}
  status(){return {id:this.#model.id,time:this.#time,timeUnit:this.#model.timeUnit,characters:[...this.#entities.values()].filter(e=>e.kind==='character').map(e=>e.id),fault:this.#fault,closed:this.#closed,state:this.#state.status()};}
  snapshot(){if(this.#closed||this.#busy)throw Error('Sessão encerrada ou ocupada');return {model:this.#model,status:this.status(),state:this.#state.snapshot(),derived:Object.fromEntries([...this.#derived].map(ref=>[ref,this.get(ref)]))};}
  dispose(){if(this.#busy)throw Error('Sessão ocupada');if(this.#closed)return false;this.#controller.dispose();this.#state.stop();this.#closed=true;return true;}
}
