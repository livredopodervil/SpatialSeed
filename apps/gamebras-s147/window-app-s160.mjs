import {isScale,roomDefinition} from './multiscale-model.mjs';
import {ROOM_PARTS} from './scale-visual-core.mjs';
const params=new URLSearchParams(location.search);
export const windowMode=params.get('scaleWindow')==='1'&&isScale(params.get('room'));
let startId=null,stats={ready:false},initialError=null,refreshTask=null;
export function expandWindow(project,room){startId=room.id;const os=project.scene.objects,player=os.find(o=>o.id==='medico'),floor=os.find(o=>o.id.startsWith('floor-')&&!o.id.includes('ms-preview')),wall=os.find(o=>o.id.startsWith('wall-')&&!o.id.includes('ms-preview'));if(!player||!floor||!wall)throw Error('Protótipos ausentes');
 project.scene.objects=[player,...ROOM_PARTS.map(p=>{const src=p.name==='floor'?floor:wall;return {...structuredClone(src),id:`adj-0-${p.name==='floor'?'floor':p.name}-s160`,name:`Colisor local ${p.name}`,parentId:null,geometry:{type:'box',size:[1,1,1],segments:[1,1,1]},position:[...p.p],scale:[...p.size],rotation:[0,0,0,1],game:{collisionMode:'solid'}};})];return project;}
export function windowStats(){return {mode:params.get('scaleExit')==='1'?'S1.61 saída natural':'S1.60 janela residente',...stats,initialError};}
export function watchWindow(api,onRoom,log){let announced=startId,reportedSupport=null;
 const update=(maintain=false)=>{if(refreshTask)return refreshTask;refreshTask=(async()=>{try{stats=await api.execute(maintain?'game.scale.window.maintain.s160':'game.scale.window.status.s160',{});if(stats.active&&stats.active!==announced){announced=stats.active;const u=new URL(location.href);u.searchParams.set('room',announced);u.searchParams.delete('msSpawn');history.replaceState(history.state,'',u);onRoom({...roomDefinition(announced),source:'SpatialSeed · níveis residentes',links:[]});}if(stats.naturalExit&&stats.supportRoom&&reportedSupport!==stats.supportRoom){reportedSupport=stats.supportRoom;log('S1.61',`Apoio: ${reportedSupport}; referencial do personagem: ${stats.characterFrame}; ambiente ${stats.supportRelativeScale}×`);}
 return stats;}catch(e){initialError=String(e);log('S1.60',initialError);}finally{refreshTask=null;}})();return refreshTask;};
 globalThis.gbStreamStats=windowStats;globalThis.gbScaleTargets159=()=>stats.targets??[];globalThis.gbScaleTarget157=()=>stats.targets?.find(t=>t.direction==='in')??null;globalThis.gbSyncScale160=async()=>{if(refreshTask)await refreshTask;return update(false);};
 (async()=>{try{stats=await api.execute('game.scale.window.init.s160',{active:startId,radius:4,naturalExit:params.get('scaleExit')==='1',authoring:params.get('scene163')==='1'});await api.execute('game.stream.guard.s147',{enabled:false,loading:false});log('S1.60','Nove níveis residentes; colisores locais fixos');}catch(e){initialError=String(e);log('S1.60 falhou',initialError);}})();
 return setInterval(()=>{if(stats.ready&&!globalThis.gbScaleJumpBusy157)update(stats.needsRefill);},350);
}
