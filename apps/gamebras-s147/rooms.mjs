import {isScale,roomDefinition} from './multiscale-model.mjs';
import {decorateScale} from './multiscale-frames.mjs';
import {fileRoom,fileObjects} from './files.mjs';
import {DEMO_ID,demoRoom,demoRecipe,buildDemo} from './demo-estacao-j21.mjs';
const params=new URLSearchParams(location.search);
// J1.3c: read live URL (the resident window updates it after a rebase).
export function roomURL(page,id){const q=new URLSearchParams(location.search);q.set('room',id);q.set('layout','draft');q.delete('msSpawn');return page+'?'+q}
export async function loadRoom(id=params.get('room')||'fs:.:0'){if(id===DEMO_ID)return demoRoom();if(isScale(id))return roomDefinition(id);if(id.startsWith('fs:'))return fileRoom(id);if(/^building:\d+$/.test(id)){const n=BigInt(id.slice(9));return {id,title:'Corredor '+n,source:'Edifício procedural',width:4,depth:16,links:[{label:'Voltar',to:n===0n?'entrada':'building:'+(n-1n)},{label:'Sala lateral',to:'wing:'+n},{label:'Continuar',to:'building:'+(n+1n)}]}}if(/^wing:\d+$/.test(id)){const n=BigInt(id.slice(5));return {id,title:'Sala '+n,source:'Edifício procedural',width:8+Number(n%5n),depth:8,desks:2,links:[{label:'Corredor',to:'building:'+n}]}}if(/^proc:\d+$/.test(id)){const n=BigInt(id.slice(5));return {id,title:'Galeria '+n,source:'Procedural',links:[{label:'Retornar',to:n===0n?'galeria':'proc:'+(n-1n)},{label:'Prosseguir',to:'proc:'+(n+1n)}]}}if(id==='db:atelier')return new Promise((resolve,reject)=>{const q=indexedDB.open('gamebras-s147',1);q.onupgradeneeded=()=>q.result.createObjectStore('rooms',{keyPath:'id'}).put({id,title:'Ateliê',source:'IndexedDB',links:[{label:'Retornar',to:'entrada'}]});q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('rooms'),g=t.objectStore('rooms').get(id);g.onsuccess=()=>{db.close();g.result?resolve(g.result):reject(Error('Sala ausente'))};g.onerror=()=>{db.close();reject(g.error)}}});const f=await fetch('rooms.json');if(!f.ok)throw Error('rooms.json '+f.status);const rooms=await f.json();if(!Object.hasOwn(rooms,id))throw Error('Sala desconhecida');const room=rooms[id];if(id==='entrada')room.links.push({label:'Edifício infinito',to:'building:0'});return room}
let templatePromise;
async function baseProject154(){return structuredClone(await (templatePromise??=fetch('ubs.spatialseed').then(r=>{if(!r.ok)throw Error('Projeto ausente');return r.json()}).catch(e=>{templatePromise=null;throw e})));}
export async function loadProject(room,draft=true,entryMap=undefined){
 const key='gamebras-s147-layout:'+(params.get('room')||'fs:.:0');if(draft){const s=localStorage.getItem(key);if(s)return decorateScale(JSON.parse(s),room,params,true)}
 const p=await baseProject154();if(room.id===DEMO_ID)return buildDemo(p,await demoRecipe());const os=p.scene.objects;
 const player=os.find(o=>o.id==='medico'),floor=os.find(o=>o.id==='floor-'+room.floor)||os.find(o=>o.id.startsWith('floor-')),wall=os.find(o=>o.id.startsWith('wall-'));
 if(!player||!floor||!wall)throw Error('Templates ausentes');
 const n=room.id.startsWith('proc:')?Number(BigInt(room.id.slice(5))%5n):0,w=room.width||8+n,d=room.depth||8+n;
 const box=(o,id,pos,scale)=>({...structuredClone(o),id,name:id,position:pos,scale,rotation:[0,0,0,1]});
 player.position=[0,player.scale[1]/2,0];
 const h=wall.scale[1],t=.2;const result=[player,box(floor,floor.id,[0,-.12,0],[w,.24,d])];
 const sides=[{axis:0,s:-1,len:d},{axis:0,s:1,len:d},{axis:2,s:-1,len:w},{axis:2,s:1,len:w}];
 sides.forEach(({axis,s,len},i)=>{const link=room.links[i],other=axis===0?2:0;const make=(id,c,y,l,hh)=>{const pos=[0,y,0],size=[t,hh,t];pos[axis]=s*((axis===0?w:d)-t)/2;pos[other]=c;size[other]=l;return box(wall,id,pos,size)};if(!link){result.push(make('wall-'+i,0,h/2,len,h));return}const gap=1.4,seg=(len-gap)/2;result.push(make('wall-'+i+'a',-(gap+seg)/2,h/2,seg,h),make('wall-'+i+'b',(gap+seg)/2,h/2,seg,h));if(h>2)result.push(make('wall-'+i+'top',0,(h+2)/2,gap,h-2));const door=make('door-'+i,0,.025,gap,.05);door.game={...door.game,collisionMode:'sensor'};door.name=link.label;result.push(door)});
 const desks=os.filter(o=>o.id.startsWith('desk-'));for(let i=0;i<Math.min(room.desks||0,desks.length);i++){const o=desks[i];result.push(box(o,o.id,[(i%2?1:-1)*(w/2-1.3),o.scale[1]/2,(i<2?-1:1)*(d/2-1.3)],o.scale))}
 p.scene.objects=result;return decorateScale(fileObjects(p,room,entryMap),room,params,draft);
}
export function remember(room){let h=[];try{h=JSON.parse(localStorage.getItem('gamebras-s147-history')||'[]')}catch{}h=[...h.filter(x=>x.id!==room.id),{id:room.id,title:room.title}].slice(-12);localStorage.setItem('gamebras-s147-history',JSON.stringify(h));return h}
