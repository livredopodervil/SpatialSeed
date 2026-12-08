// R8a: only catalog-owned, same-origin static GLB assets. No arbitrary URLs or evaluation.
let cached;
const fail=m=>{throw Error('Objetos canônicos: '+m);};
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
export function resolveCanonicalAssets(spec,manifest){
 if(!exact(spec,['version','instances'])||spec.version!=='spatialseed.canonical-assets/1'||!Array.isArray(spec.instances)||spec.instances.length<1||spec.instances.length>24)fail('contrato inválido');
 if(manifest?.version!=='spatialseed.canonical-catalog/1'||!Array.isArray(manifest.entries))fail('catálogo inválido');
 const byId=new Map(manifest.entries.map(x=>[x.id,x])),names=new Set();
 return spec.instances.map(x=>{if(!exact(x,['asset','object'])||typeof x.object!=='string'||!x.object.trim()||x.object.length>100||names.has(x.object))fail('alvo inválido ou duplicado');names.add(x.object);
 const a=byId.get(x.asset);if(!a||typeof a.src!=='string'||!/^apps\/asset-lab-s116\/models\/4\/Models\/GLTF format\/[A-Za-z0-9_-]+\.glb$/.test(a.src)||!Array.isArray(a.size)||a.size.length!==3||!a.size.every(v=>Number.isFinite(v)&&v>0&&v<=20))fail('asset desconhecido: '+String(x.asset));return {object:x.object,asset:a.id,src:a.src,size:[...a.size]};});
}
export async function prepareCanonicalAssets(spec){
 cached??=fetch(new URL('./canonical-assets.json',import.meta.url)).then(r=>{if(!r.ok)fail('catálogo indisponível');return r.json();}).catch(e=>{cached=null;throw e;});
 return resolveCanonicalAssets(spec,await cached);
}
export async function attachCanonicalAssets(plan,{createdIds,objects,execute,baseUrl=new URL('../../../',import.meta.url)}){
 if(!Array.isArray(createdIds)||!Array.isArray(objects))fail('runtime não informou os objetos criados');
 const allowed=new Set(createdIds),results=[];
 // Resolve all targets before mutating any visual. No attaching to objects from another stage.
 const targets=plan.map(a=>{const matches=objects.filter(o=>allowed.has(o.id)&&o.name===a.object);if(matches.length!==1)fail('alvo novo não é único: '+a.object);return [a,matches[0]];});
 for(const [a,o] of targets){try{const src=new URL(a.src,baseUrl);const result=await execute('asset.visual.attach',{objectId:o.id,src:src.href,size:a.size,base:-a.size[1]/2,fit:'contain'});if(result?.objectId!==o.id)throw Error('serviço não confirmou o objeto');results.push({asset:a.asset,object:a.object,loaded:true});}catch(e){results.push({asset:a.asset,object:a.object,loaded:false,error:String(e?.message??e).slice(0,300)});}}
 return results;
}
