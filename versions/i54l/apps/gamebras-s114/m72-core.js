const GBModuleRuntime=(()=>{
 const own=(o,k)=>Object.hasOwn(o,k), safe=k=>typeof k==='string'&&/^[A-Za-z][\w.-]{0,99}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
 const ops={lt:(a,b)=>a<b,lte:(a,b)=>a<=b,gt:(a,b)=>a>b,gte:(a,b)=>a>=b,eq:(a,b)=>a===b,ne:(a,b)=>a!==b};
 function run(flow,state,actions,limit=500){
  if(!Array.isArray(flow.nodes)||flow.nodes.length>500||!Number.isInteger(limit)||limit<1||limit>500)throw Error('Fluxo inválido');
  const nodes=new Map(), next=structuredClone(state), trace=[];
  for(const n of flow.nodes){if(!safe(n.id)||nodes.has(n.id))throw Error('ID inválido');nodes.set(n.id,n);}
  for(const n of nodes.values()){
   if(n.type==='action'){if(!safe(n.action)||!own(actions,n.action)||!nodes.has(n.next))throw Error('Ação inválida');}
   else if(n.type==='condition'){if(!safe(n.field)||!own(next,n.field)||!own(ops,n.op)||!nodes.has(n.yes)||!nodes.has(n.no))throw Error('Condição inválida');}
   else if(n.type!=='end')throw Error('Tipo inválido');
  }
  let id=flow.start;
  for(let i=0;i<limit;i++){const n=nodes.get(id);if(!n)throw Error('Nó inexistente');trace.push(id);
   if(n.type==='end')return {state:next,trace};
   if(n.type==='condition'){id=ops[n.op](next[n.field],n.value)?n.yes:n.no;continue;}
   for(const effect of actions[n.action]){const k=effect.field;if(!safe(k)||!own(next,k))throw Error('Campo inválido');if(effect.op==='set')next[k]=effect.value;else if(effect.op==='add'&&Number.isFinite(next[k])&&Number.isFinite(effect.value)){next[k]+=effect.value;if(!Number.isFinite(next[k]))throw Error('Overflow');}else throw Error('Efeito inválido');}id=n.next;
  }throw Error('Limite de transições');
 }return {run};
})();

// GB-M72-PEDAGOGY-BEGIN
const GBPedagogy=(()=>{
 class Ledger {
  constructor(){this.score=0;this.awarded={};this.errors=[];}
  assess(id,r){let points=r.points||0;if(!Number.isFinite(points))throw Error('Pontuação inválida');const classification=r.classification||'neutral';if(points>0&&Object.hasOwn(this.awarded,id))points=0;if(points>0)this.awarded[id]=true;return {points,classification};}
  record(record,before){this.score+=record.points;if(record.classification==='error'){this.errors.push({...record,state:before});if(this.errors.length>2000)this.errors.shift();}}
 }
 return {Ledger};
})();
// GB-M72-PEDAGOGY-END
    // GBClinical M2 — generic declarative clinical engine (M6.4)
    const GBClinical=(()=>{
      const own=(o,k)=>o!=null&&Object.hasOwn(o,k),copy=x=>JSON.parse(JSON.stringify(x));
      const safe=k=>typeof k==='string'&&/^[A-Za-z][\w-]*$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
      function get(s,path){let v=s;for(const k of path.split('.')){if(!safe(k)||!own(v,k))return null;v=v[k];}return v;}
      function expr(x,s,depth=0){if(depth>24)throw Error('Expressão profunda');if(x===null||['string','number','boolean'].includes(typeof x))return x;if(!Array.isArray(x))throw Error('Expressão inválida');const [op,...args]=x;if(op==='get')return get(s,args[0]);const a=()=>expr(args[0],s,depth+1),b=()=>expr(args[1],s,depth+1);switch(op){case 'and':return args.every(t=>expr(t,s,depth+1));case 'or':return args.some(t=>expr(t,s,depth+1));case 'not':return !a();case 'eq':return a()===b();case 'ne':return a()!==b();case 'lt':return typeof a()==='number'&&typeof b()==='number'&&a()<b();case 'gte':return typeof a()==='number'&&typeof b()==='number'&&a()>=b();case 'lte':return typeof a()==='number'&&typeof b()==='number'&&a()<=b();case 'add':return a()+b();case 'sub':return a()-b();case 'mul':return a()*b();case 'min':return Math.min(a(),b());case 'max':return Math.max(a(),b());case 'round':return Math.round(a());case 'concat':return args.map(t=>expr(t,s,depth+1)).join('');default:throw Error('Operador não permitido: '+op);}}
      // Every decision/behavior rule is a bounded graph, interpreted by the shared M6.3 executor.
      function select(group,s){if(!group||!Array.isArray(group.rules)||group.rules.length<1||group.rules.length>100)throw Error('Grupo de regras inválido');const input={selected:-1};const actions={};group.rules.forEach((r,i)=>{input['match'+i]=!!expr(r.when,s);actions['choose'+i]=[{field:'selected',op:'set',value:i}];});const result=GBModuleRuntime.run(group.flow,input,actions);const r=group.rules[result.state.selected];if(!r)throw Error('Nenhuma regra aplicável');return {rule:r,trace:result.trace};}
      function setFields(state,fields,source){for(const [k,x] of Object.entries(fields||{})){if(!safe(k)||!own(state,k))throw Error('Campo não declarado: '+k);const v=expr(x,source);if(typeof v==='number'&&!Number.isFinite(v)||typeof v!==typeof state[k])throw Error('Tipo de estado inválido: '+k);state[k]=v;}}
      function validate(m){if(!m||m.schema!=='gamebras.clinical/1'||!safe(m.id)||!Array.isArray(m.cases)||!m.cases.length||m.cases.length>100||!m.actions||!m.patients)throw Error('Módulo clínico inválido');const ids=new Set();for(const c of m.cases){if(!safe(c.id)||ids.has(c.id)||!c.state)throw Error('Caso inválido');ids.add(c.id);if(c.actions&&(!Array.isArray(c.actions)||new Set(c.actions).size!==c.actions.length||c.actions.some(id=>!own(m.actions,id))))throw Error('Ações de caso inválidas: '+c.id);for(const [k,v] of Object.entries(c.state))if(!safe(k)||!['number','string','boolean'].includes(typeof v)||typeof v==='number'&&!Number.isFinite(v))throw Error('Variável inválida: '+k);}for(const id of Object.values(m.patients))if(!ids.has(id))throw Error('Paciente sem caso');for(const [id,a] of Object.entries(m.actions)){if(!safe(id)||!Number.isSafeInteger(a.minutes)||a.minutes<0||a.minutes>1440||!Array.isArray(a.rules))throw Error('Ação inválida: '+id);}return m;}
      function actionsFor(p){
        const actions=p.module.actions;
        return p.definition.actions?p.definition.actions.map(id=>[id,actions[id]]):Object.entries(actions);
      }
      let active=null;
      function use(m){active=m?validate(m):null;return active;}
      class Patient{
        constructor(id,m=active){validate(m);const c=m.cases.find(x=>x.id===id);if(!c)throw Error('Caso desconhecido');Object.defineProperties(this,{module:{value:m},definition:{value:c},evaluations:{value:new Map()}});this.id=id;this.name=c.name;this.story=c.story;this.state=copy(c.state);this.elapsed=0;this.log=[];this.observed={};this.pedagogy=new GBPedagogy.Ledger();this.finished=false;this.outcome=null;this.feedback=m.initialFeedback||'Avalie antes de intervir.';}
        get score(){return this.pedagogy.score;}
        get errors(){return this.pedagogy.errors;}
        get awarded(){return this.pedagogy.awarded;}
        context(){return {...this.state,elapsed:this.elapsed,observed:this.observed,finished:this.finished,outcome:this.outcome,story:this.story};}
        advance(n){if(!Number.isSafeInteger(n)||n<0||n>10000000)throw Error('Tempo inválido');if(!n||(this.finished&&this.outcome!=='unsafe'))return;this.evaluations.clear();for(let i=0;i<n;i++){this.elapsed++;const before=this.context();setFields(this.state,this.module.evolution,before);}}
        act(id){if(this.finished)throw Error('Caso encerrado');if(!own(this.module.actions,id)||(this.definition.actions&&!this.definition.actions.includes(id)))throw Error('Ação inválida para este caso');const a=this.module.actions[id],before=this.context(),{rule:r,trace}=select(a,before);const state=copy(this.state),observed=copy(this.observed);setFields(state,r.set,before);for(const [key,fields] of Object.entries(r.observe||{})){if(!safe(key))throw Error('Observação inválida');observed[key]=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,expr(v,before)]));}const {points,classification}=this.pedagogy.assess(id,r);const feedback=String(expr(r.message,before));this.state=state;this.observed=observed;this.feedback=feedback;if(r.outcome){this.finished=true;this.outcome=r.outcome;}const record={minute:this.elapsed,action:id,feedback,points,classification,trace,outcome:this.outcome};if(r.observe)record.observed=Object.fromEntries(Object.keys(r.observe).map(key=>[key,observed[key]]));this.evaluations.clear();this.log.push(record);if(this.log.length>2000)this.log.shift();this.pedagogy.record(record,before);return a.minutes;}
        presentation(group){
          if(!this.evaluations.has(group))this.evaluations.set(group,select(this.module[group],this.context()).rule.value);
          return this.evaluations.get(group);
        }
        get behavior(){return this.presentation('behavior');}
        get triage(){return this.presentation('triage');}
        get guidance(){return this.presentation('guidance');}
        get exam(){return this.presentation('exam');}
      }
      function observations(p){return (p.module.observations||[]).map(o=>{const v=p.observed[o.id];return o.label+': '+(v?o.fields.map(f=>String(v[f.key])+(f.unit?' '+f.unit:'')).join(' · ')+' (min '+v.at+')':'não registrado');}).join('\n');}
      function sync(s){if(s.clinical){s.clinical.advance(s.minute-(s.clinicalAt??s.minute));s.clinicalAt=s.minute;}}
      return {Patient,validate,use,get active(){return active;},get actions(){return active?.actions||{};},expr,select,actionsFor,observations,sync};
    })();