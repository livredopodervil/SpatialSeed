export function spatialDelta(sandbox,gameRuntime,{add=[],remove=[]}={}){
 if(gameRuntime.status().state!=='running')throw Error('Jogo não iniciado');
 const valid=id=>typeof id==='string'&&/^adj-\d+-[\w:-]+$/.test(id);
 if(!Array.isArray(add)||!Array.isArray(remove)||add.length>300||remove.length>300||!remove.every(valid)||!add.every(o=>valid(o.id)&&o.appearanceId&&o.position?.length===3&&o.position.every(Number.isFinite)&&o.scale?.length===3&&o.scale.every(v=>Number.isFinite(v)&&v>0)))throw Error('Delta inválido');
 const existing=new Set(sandbox.getSnapshot().objects.map(o=>o.id));
 const ids=remove.filter(id=>existing.has(id));if(ids.length){if(!sandbox.dispatch({type:'selection.delete',ids}))throw Error('Remoção falhou');for(const id of ids)existing.delete(id)}
 for(const o of add){if(existing.has(o.id))continue;if(!sandbox.dispatch({...o,type:'object.create'}))throw Error('Criação falhou: '+o.id);existing.add(o.id)}
 gameRuntime.refreshCollisionWorld();return {added:add.length,removed:ids.length};
}
