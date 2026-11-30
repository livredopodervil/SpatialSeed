// Structural objects first; keep old support until additions are committed.
export function spatialDelta145(sandbox,gameRuntime,{add=[],remove=[]}={}){
 if(gameRuntime.status().state!=='running')throw Error('Jogo não iniciado');
 const valid=id=>typeof id==='string'&&/^adj-\d+-[\w:-]+$/.test(id);
 if(!Array.isArray(add)||!Array.isArray(remove)||add.length>300||remove.length>300||!remove.every(valid)||!add.every(o=>valid(o.id)&&o.appearanceId&&o.position?.length===3&&o.position.every(Number.isFinite)&&o.scale?.length===3&&o.scale.every(v=>Number.isFinite(v)&&v>0)))throw Error('Delta inválido');
 const existing=new Set(sandbox.getSnapshot().objects.map(o=>o.id));
 const floor=id=>/-floor-/.test(id),rank=o=>floor(o.id)?0:/-wall-/.test(o.id)?1:2;
 const incoming=[...add].sort((a,b)=>rank(a)-rank(b));
 const replace=new Set(remove.filter(id=>incoming.some(o=>o.id===id)));
 if([...replace].some(floor))throw Error('Substituição de piso residente não permitida');
 let created=0,deleted=0;
 const erase=ids=>{if(!ids.length)return;if(!sandbox.dispatch({type:'selection.delete',ids}))throw Error('Remoção falhou');for(const id of ids)existing.delete(id);deleted+=ids.length};
 const create=o=>{if(existing.has(o.id))return;if(!sandbox.dispatch({...o,type:'object.create'}))throw Error('Criação falhou: '+o.id);existing.add(o.id);created++};
 try{
  for(const o of incoming)if(!replace.has(o.id))create(o);
  for(const o of incoming)if(replace.has(o.id)){erase([o.id]);create(o)}
  gameRuntime.refreshCollisionWorld();
  erase(remove.filter(id=>existing.has(id)&&!replace.has(id)));
 }finally{gameRuntime.refreshCollisionWorld()}
 return {added:created,removed:deleted};
}
