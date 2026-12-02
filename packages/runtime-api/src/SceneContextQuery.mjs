// Bounded read-only projections of the authoritative document; no renderer or network access.
import { invertAffineMatrix } from "../../math-affine/src/index.js";
const FIELDS = ['identity','transform','geometry','appearance','hierarchy','semantic','domain'];
const MAX_BYTES=65536, MAX_VISITS=10000;
const encoder=new TextEncoder();
const bytes=x=>encoder.encode(JSON.stringify(x)).length;
const bounded=(x,d,min,max)=>{const v=x??d;if(!Number.isInteger(v)||v<min||v>max)throw Error('Limite de consulta inválido.');return v;};
const clean=(v,depth=0)=>{
  if(typeof v==='string')return v.startsWith('data:')?'[dados embutidos omitidos]':v.slice(0,512);
  if(v==null||typeof v==='number'||typeof v==='boolean')return v;
  if(depth>=5)return '[estrutura omitida]';
  if(Array.isArray(v)||ArrayBuffer.isView(v))return v.length<=32?Array.from(v,x=>clean(x,depth+1)):{count:v.length,omitted:true};
  if(typeof v==='object')return Object.fromEntries(Object.entries(v).slice(0,32).map(([k,x])=>[k,clean(x,depth+1)]));
  return null;
};
export class SceneContextQuery {
  constructor({sandbox,selection,appearanceRuntime}){Object.assign(this,{sandbox,selection,appearanceRuntime});}
  inspect({scope='roots',ids=[],expandDescendants=false,fields=['identity','transform','hierarchy'],kind=null,name=null,offset=0,limit=50,expectedRevision}={}) {
    const revision=this.sandbox.revision;
    if(expectedRevision!==undefined&&expectedRevision!==revision)throw Error('Cena mudou; reinicie a consulta.');
    if(!['roots','selection','ids'].includes(scope)||typeof expandDescendants!=='boolean')throw Error('Escopo inválido.');
    if(!Array.isArray(fields)||fields.some(f=>!FIELDS.includes(f)))throw Error('Campos permitidos: '+FIELDS.join(', '));
    if(!Array.isArray(ids)||ids.length>1000||ids.some(x=>typeof x!=='string'||!x||x.length>2048))throw Error('IDs inválidos.');
    if(kind!==null&&(typeof kind!=='string'||kind.length>256)||name!==null&&(typeof name!=='string'||name.length>256))throw Error('Filtro inválido.');
    offset=bounded(offset,0,0,MAX_VISITS);limit=bounded(limit,50,1,200);
    const roots=scope==='ids'?ids:scope==='selection'?this.selection().members.map(m=>m.objectId):null;
    const missing=[],items=[],seen=new Set();let matched=0,visited=0,more=false,stopped=false,itemsBytes=2;
    const selector={scope,ids:scope==='ids'?[...ids]:[],expandDescendants,fields:[...new Set(fields)],kind,name,offset,limit};
    if(bytes(selector)>8192)throw Error('Seletor excede 8 KiB; subdivida os IDs.');
    function* children(sandbox,parent){let start=0;while(true){const p=sandbox.listObjectChildren(parent,{offset:start,limit:128});yield* p.items;if(p.nextOffset==null)break;start=p.nextOffset;}}
    const walk=function*(sandbox,source){for(const id of source){if(seen.has(id))continue;seen.add(id);if(++visited>MAX_VISITS){stopped=true;return;}const o=sandbox.getObject(id);if(!o){missing.push(id);continue;}yield o;if(expandDescendants&&(o.kind==='group'||o.instanceKind==='assembly'))yield* walk(sandbox,children(sandbox,id));if(stopped)return;}};
    for(const o of walk(this.sandbox,roots??children(this.sandbox,null))){
      if(kind&&o.kind!==kind||name&&!String(o.name??'').toLowerCase().includes(name.toLowerCase()))continue;
      if(matched++<offset)continue;
      if(items.length>=limit){more=true;break;}
      const item={id:o.id};
      if(fields.includes('identity'))Object.assign(item,{name:o.name??null,kind:o.kind,definitionId:o.definitionId??null});
      if(fields.includes('transform'))item.transform=clean({position:o.position,rotation:o.rotation,scale:o.scale});
      if(fields.includes('hierarchy'))Object.assign(item,{parentId:o.parentId??null,childCount:this.sandbox.listObjectChildren(o.id,{offset:0,limit:0}).total});
      if(fields.includes('domain'))item.domain=clean(o.domain??null);
      if(fields.includes('semantic'))item.semantic=clean(o.semantic??null);
      if(fields.includes('geometry'))item.geometry=clean(o.geometry??{type:o.kind});
      if(fields.includes('appearance')){const mat=o.appearanceId||o.material?this.appearanceRuntime.projectObject(o).material:null;item.appearance=clean({id:o.appearanceId??null,material:mat,binding:o.appearanceBinding??null});}
      const itemBytes=bytes(item);
      if(itemBytes>16000)throw Error('Projeção individual excede orçamento; selecione menos campos.');
      // Preserve the original admission rule; account for commas in the next iteration.
      if(itemsBytes+itemBytes>MAX_BYTES-8192){more=true;break;}
      itemsBytes+=itemBytes+(items.length?1:0);
      items.push(item);
    }
    const result={version:1,revision,selector,items,missing,visited:Math.min(visited,MAX_VISITS),nextOffset:more?offset+items.length:null,truncated:more||stopped,scanLimitReached:stopped};
    if(bytes(result)>MAX_BYTES)throw Error('Projeção excede 64 KiB; subdivida a consulta.');return result;
  }
  contains({domainId,point,entityId,expectedRevision}={}) {
    const revision=this.sandbox.revision;
    if(expectedRevision!==undefined&&expectedRevision!==revision)throw Error('Cena mudou; reinicie a consulta.');
    const validId=x=>typeof x==='string'&&x.length>0&&x.length<=2048;
    if(!validId(domainId)||((point===undefined)===(entityId===undefined)))throw Error('Informe domainId e exatamente um point ou entityId.');
    const domain=this.sandbox.getObject(domainId)?.domain;
    if(!domain)throw Error('Domínio inexistente.');
    const {min,max}=domain;
    const vector=v=>Array.isArray(v)&&v.length===3&&Array.from(v).every(x=>typeof x==='number'&&Number.isFinite(x));
    if(!vector(min)||!vector(max)||min.some((x,i)=>x>=max[i]))throw Error('Limites de domínio inválidos.');
    if(entityId!==undefined){
      if(!validId(entityId)||!this.sandbox.getObject(entityId))throw Error('Entidade inexistente.');
      const m=this.sandbox.getObjectWorldMatrix(entityId);if(!m)throw Error('Transformação de entidade inexistente.');
      point=[m[12],m[13],m[14]];
    }
    if(!vector(point))throw Error('Ponto mundial inválido.');
    const matrix=this.sandbox.getObjectWorldMatrix(domainId);if(!matrix)throw Error('Transformação de domínio inexistente.');
    const m=invertAffineMatrix(matrix),[x,y,z]=point;
    const local=[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
    if(!vector(local))throw Error('Transformação de ponto inválida.');
    const inside=local.every((v,i)=>v>=min[i]-1e-9&&v<=max[i]+1e-9);
    return {version:1,revision,domainId,entityId:entityId??null,point:[...point],local,inside,mode:'point-origin'};
  }
  diff({before}={}) {
    if(!before||before.version!==1||!Array.isArray(before.items)||before.items.length>200||bytes(before)>MAX_BYTES||!before.selector)throw Error('Forneça a projeção anterior válida (scene.context.inspect).');
    const ids=before.items.map(o=>o.id);
    if(ids.some(x=>typeof x!=='string'||!x)||new Set(ids).size!==ids.length)throw Error('IDs da projeção inválidos.');
    // Diff of exactly the observed objects, independent of current selection or page shifts.
    const after=this.inspect({scope:'ids',ids,fields:before.selector.fields,limit:Math.max(1,ids.length)});
    if(after.truncated)throw Error('Diff excede orçamento; divida a projeção.');
    const current=new Map(after.items.map(o=>[o.id,o]));
    const changes=before.items.flatMap(old=>{const now=current.get(old.id);if(!now)return [{id:old.id,status:'missing'}];const fields=[...new Set([...Object.keys(old),...Object.keys(now)])].filter(k=>k!=='id'&&JSON.stringify(old[k])!==JSON.stringify(now[k]));return fields.length?[{id:old.id,status:'changed',fields,after:Object.fromEntries(fields.map(k=>[k,now[k]??null]))}]:[];});
    const result={fromRevision:before.revision,toRevision:after.revision,observed:ids.length,changes};
    if(bytes(result)>MAX_BYTES)throw Error('Diff excede orçamento; divida a projeção.');return result;
  }
}
