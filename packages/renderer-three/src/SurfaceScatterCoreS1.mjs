// Surface distribution: deterministic area-weighted samples, independent of Three.js.
export const LIMIT=20000;
export const DEFAULTS=Object.freeze({mode:'strands',density:80,seed:1,limit:4000,cell:4,near:12,far:40,sourceId:'',sourceIds:'',sourceMode:'mix',tintModels:false,topOnly:false,expressions:Object.freeze({mask:'1',model:'1+floor(r*sourceCount)',length:'0.18 + 0.12*r',width:'0.025',bend:'0.08',moveX:'0',moveY:'0',moveZ:'0',rotateX:'0',rotateY:'360*r',rotateZ:'0',scaleX:'1',scaleY:'1',scaleZ:'1',red:'0.16+0.12*r',green:'0.35+0.22*r',blue:'0.07'})});
export const SURFACE_VARS=Object.freeze(['i','index','u','count','x','y','z','nx','ny','nz','tx','ty','tz','bx','by','bz','su','sv','r','oi','ocount','j','jcount','area','t','mi','sourceCount']);
const finite=(n,label)=>{if(typeof n!=='number'||!Number.isFinite(n))throw Error(label+' deve ser finito');return n;};
const ranged=(n,l,h,k)=>{finite(n,k);if(n<l||n>h)throw Error(`${k}: intervalo ${l}–${h}`);return n;};
export function normalizeRule(input={}){const q={...DEFAULTS,...input};if(!['strands','cards','mesh'].includes(q.mode))throw Error('Modo inválido');const expressions={};for(const [k,v] of Object.entries(DEFAULTS.expressions)){const s=String(input.expressions?.[k]??v).trim();if(!s||s.length>256)throw Error('Expressão inválida: '+k);expressions[k]=s;}for(const k of ['mask','model'])if(hasTime(expressions[k]))throw Error(k+' deve ser estático: t é permitido nas transformações, dimensões, flexão e cores.');const sources=[...new Set(String(q.sourceIds||q.sourceId||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean))];if(sources.length>16)throw Error('Até 16 modelos por regra');if(q.mode==='mesh'&&!sources.length)throw Error('Informe os IDs dos objetos modelo');if(!['mix','set'].includes(q.sourceMode))throw Error('Modo de conjunto inválido');return {mode:q.mode,density:ranged(q.density,0,100000,'densidade'),seed:Math.trunc(ranged(q.seed,0,4294967295,'semente')),limit:Math.trunc(ranged(q.limit,1,LIMIT,'limite')),cell:ranged(q.cell,.1,10000,'setor'),near:ranged(q.near,.1,100000,'LOD próximo'),far:ranged(q.far,q.near+.01,1000000,'LOD distante'),sourceId:sources[0]??'',sourceIds:sources.join(','),sourceMode:q.sourceMode,tintModels:input.tintModels??(!input.sourceIds&&!!input.sourceId),topOnly:!!q.topOnly,expressions};}
export const hasTime=s=>/\bt\b/.test(s);
export const sourceIds=r=>r.sourceIds?r.sourceIds.split(','):[];
export const DYNAMIC_LIMIT=2000;
// Explicit targets are independent of the editor selection; preserve caller order.
export function resolveScatterTargetIds(targetIds,readSelection){
 if(targetIds===undefined)return readSelection();
 if(!Array.isArray(targetIds)||!targetIds.length||targetIds.some(id=>typeof id!=="string"||!id.trim()||id!==id.trim()))throw new TypeError("targetIds deve ser uma lista não vazia de IDs de objetos.");
 return [...new Set(targetIds)];
}
// Stage every rule before publishing the single authoritative DataObject.
export function prepareScatterBatch({current,operations,readSelection,describe,hasObject}) {
  if (!Array.isArray(operations) || !operations.length || operations.length > 1000) throw Error("Lista de distribuição inválida.");
  const map = new Map(current.map(e => [e.id,e.rule]));
  const targets = new Set();
  for (const op of operations) {
    if (!op || typeof op !== "object" || Array.isArray(op)) throw Error("Operação de distribuição inválida.");
    const {rule,remove=false,targetIds} = op;
    if (typeof remove !== "boolean") throw Error("remove deve ser booleano.");
    const ids = resolveScatterTargetIds(targetIds,readSelection);
    if (!ids.length) throw Error("Selecione ao menos uma superfície");
    const r = remove ? null : normalizeRule(rule);
    for (const id of ids) {
      targets.add(id);
      if (targets.size > 10000) throw Error("Limite de alvos excedido.");
      if (remove) {
        if (targetIds !== undefined && !hasObject(id) && !map.has(id)) throw Error("Objeto inexistente: "+id);
        map.delete(id);
      } else {
        describe(id);
        if (r.mode === "mesh") {
          if (sourceIds(r).includes(id)) throw Error("Modelo não pode ser a própria superfície");
          for (const src of sourceIds(r)) describe(src);
        }
        map.set(id,r);
      }
    }
  }
  return {next:[...map].map(([id,rule])=>({id,rule})),targetIds:[...targets]};
}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>{const h=Math.hypot(...a);return h>1e-14?a.map(v=>v/h):null;};
const blend=(a,b,c,w)=>a.map((v,i)=>w[0]*v+w[1]*b[i]+w[2]*c[i]);
export function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
export function surfaceTable({positions,indices,normals,uv},topOnly=false){if(!positions||positions.length%3)throw Error('Posições inválidas');const n=positions.length/3;const total=indices?.length??n;if(total%3||total>1500000)throw Error('Triangulação inválida ou superior a 500 mil faces');const tris=[];let area=0;const get=(a,i,k)=>Array.from(a.slice(i*k,i*k+k));for(let i=0;i<total;i+=3){const ids=[0,1,2].map(j=>indices?indices[i+j]:i+j);if(ids.some(v=>!Number.isInteger(v)||v<0||v>=n))throw Error('Índice inválido');const p=ids.map(j=>get(positions,j,3));if(p.flat().some(v=>!Number.isFinite(v)))throw Error('Coordenada inválida');const e=sub(p[1],p[0]),cr=cross(e,sub(p[2],p[0])),a=Math.hypot(...cr)/2;if(a<1e-14)continue;const normal=unit(cr);if(topOnly&&normal[1]<.5)continue;area+=a;tris.push({p,normal,ns:normals?ids.map(j=>get(normals,j,3)):null,uv:uv?ids.map(j=>get(uv,j,2)):null,end:area});}if(!tris.length)throw Error('Superfície sem triângulos elegíveis');return {area,tris};}
export function sampleSurface(table,count,seed){const rand=rng(seed),out=[];for(let i=0;i<count;i++){const v=rand()*table.area;let l=0,h=table.tris.length-1;while(l<h){const m=(l+h)>>1;if(v<table.tris[m].end)h=m;else l=m+1;}const tri=table.tris[l],a=Math.sqrt(rand()),b=rand(),w=[1-a,a*(1-b),a*b],p=blend(...tri.p,w);const n=tri.ns?unit(blend(...tri.ns,w))??tri.normal:tri.normal;const ref=Math.abs(n[1])<.9?[0,1,0]:[1,0,0];const tangent=unit(cross(ref,n)),binormal=unit(cross(n,tangent));const uv=tri.uv?blend(...tri.uv,w):[0,0];out.push({p,n,tangent,binormal,uv,r:rand(),accept:rand()});}return out;}
const ranges={length:[.00001,1000],width:[.00001,1000],bend:[-4,4],moveX:[-10000,10000],moveY:[-10000,10000],moveZ:[-10000,10000],rotateX:[-360000,360000],rotateY:[-360000,360000],rotateZ:[-360000,360000],scaleX:[.00001,1000],scaleY:[.00001,1000],scaleZ:[.00001,1000],red:[0,1],green:[0,1],blue:[0,1]};
function pack(s,values){return {...s,length:values.length,width:values.width,bend:values.bend,move:[values.moveX,values.moveY,values.moveZ],rotate:[values.rotateX,values.rotateY,values.rotateZ],scale:[values.scaleX,values.scaleY,values.scaleZ],color:[values.red,values.green,values.blue]};}
export function updatePlanTime(plan,t){finite(t,'tempo');if(!plan.dynamic.length)return false;if(t===plan.time)return false;const next=plan.points.map(p=>{const values={...p.values},ctx={...p.ctx,t};for(const k of plan.dynamic)values[k]=ranged(plan.evaluate(plan.compiled[k],ctx),...ranges[k],k);return {values,packed:pack({},values)};});for(let i=0;i<next.length;i++){Object.assign(plan.points[i],next[i].packed);plan.points[i].values=next[i].values;}plan.time=t;return true;}
export function buildPlans(entries,compile,evaluate,contextFactory,readTime=()=>0){const tables=entries.map(e=>{const rule=normalizeRule(e.rule);const table=surfaceTable(e.surface,rule.topOnly);const count=Math.min(rule.limit,Math.floor(table.area*rule.density));return {...e,rule,table,count};});const total=tables.reduce((a,e)=>a+e.count,0);if(total>LIMIT)throw Error('Orçamento global excedido: '+total+' / '+LIMIT);let cursor=0,dynamicTotal=0;return tables.map((e,oi)=>{const keys=Object.keys(ranges),dynamic=keys.filter(k=>hasTime(e.rule.expressions[k]));if(dynamic.length){dynamicTotal+=e.count;if(dynamicTotal>DYNAMIC_LIMIT)throw Error('Orçamento temporal de '+DYNAMIC_LIMIT+' candidatos excedido; reduza a densidade.');}const sourceCount=sourceIds(e.rule).length;const ex=Object.fromEntries([...keys,'mask',...(e.rule.mode==='mesh'&&e.rule.sourceMode==='mix'?['model']:[])].map(k=>[k,compile(e.rule.expressions[k])]));const samples=sampleSurface(e.table,e.count,(e.rule.seed+Math.imul(oi,2654435761))>>>0);const points=[],t=dynamic.length?finite(readTime(e.id),'tempo'):0;for(let j=0;j<samples.length;j++){const s=samples[j],i=++cursor;const [x,y,z]=s.p,[nx,ny,nz]=s.n,[tx,ty,tz]=s.tangent,[bx,by,bz]=s.binormal,[su,sv]=s.uv;const variables={nx,ny,nz,tx,ty,tz,bx,by,bz,su,sv,r:s.r,oi:oi+1,ocount:tables.length,j:j+1,jcount:e.count,area:e.table.area,t,mi:1,sourceCount};const ctx={...contextFactory({index:i,count:total,transform:{position:s.p,rotation:[0,0,0,1],scale:[1,1,1]},normalizedProgress:total===1?0:(i-1)/(total-1),variables}),...variables,i,index:i,count:total,u:total===1?0:(i-1)/(total-1),x,y,z};const v=k=>finite(evaluate(ex[k],ctx),k);if(ranged(v('mask'),0,1,'mask')<=s.accept)continue;let model=1;if(ex.model){model=v('model');if(!Number.isInteger(model)||model<1||model>sourceCount)throw Error('model deve ser inteiro de 1 a '+sourceCount);}ctx.mi=model;const values=Object.fromEntries(keys.map(k=>[k,ranged(v(k),...ranges[k],k)]));points.push({...pack(s,values),...(dynamic.length?{ctx,values}:{}),model});}return {id:e.id,rule:e.rule,points,area:e.table.area,candidates:e.count,dynamic,compiled:ex,evaluate,time:t};});}

// Read seconds from the native domain API; its exact field is verified by the installer.
export function readScatterTimeS2(domains,id){const snapshot=domains.snapshot(domains.domainForTarget(id));if(!Number.isFinite(snapshot.localTime))throw Error('Domínio temporal sem localTime numérico: '+JSON.stringify(Object.keys(snapshot)));return snapshot.localTime;}
