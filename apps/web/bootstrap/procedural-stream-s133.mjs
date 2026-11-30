import {plan} from './rooms.mjs';
export function streamRooms(sandbox,gameRuntime,{seed='gamebras'}={}){
 const s=gameRuntime.status();if(s.state!=='running')throw Error('Jogo não iniciado');
 const p=s.position;if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw Error('Posição inválida');
 const loaded=new Map();for(const o of sandbox.getSnapshot().objects){const m=/^proc:([^:]+):/.exec(o.id);if(m){if(!loaded.has(m[1]))loaded.set(m[1],[]);loaded.get(m[1]).push(o.id);}}
 const delta=plan(String(seed),p,loaded);let added=0,removed=0;
 for(const r of delta.add)for(const o of r.objects){if(!sandbox.dispatch(o))throw Error('Falha ao criar '+o.id);added++;}
 const ids=delta.remove.flatMap(id=>loaded.get(id));if(ids.length){if(!sandbox.dispatch({type:'selection.delete',ids}))throw Error('Falha ao descarregar');removed=ids.length;}
 return {room:delta.current,rooms:loaded.size+delta.add.length-delta.remove.length,added,removed};
}
