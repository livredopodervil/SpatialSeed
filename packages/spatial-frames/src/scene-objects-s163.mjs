// Room-local authoring descriptors; no Three.js or sandbox dependency.
import {mapPoint,inverse} from './scale-window.mjs';
export const MAX_PARTS=18,MAX_ROOMS=128;
export const PRESETS={
 caixa:[[[0,.5,0],[1,1,1]]],
 mesa:[[[0,.91,0],[1,.18,1]],...[-.39,.39].flatMap(x=>[-.39,.39].map(z=>[[x,.44,z],[.12,.88,.12]]))],
 banco:[[[0,.8,0],[1,.25,1]],[[0,.36,0],[.7,.72,.7]]],
 estante:[[[0,.5,0],[1,1,1]]],
 parede:[[[0,.5,0],[1,1,1]]]
};
const copy=structuredClone,vec=x=>Array.isArray(x)&&x.length===3&&x.every(Number.isFinite),idOK=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(x),roomOK=x=>typeof x==='string'&&/^ms:(0|-?[1-9]\d*):(0|-?[1-9]\d*)$/.test(x),positive=x=>vec(x)&&x.every(v=>v>=.02&&v<=12);
export const angle=a=>((a%360)+360)%360;
export function normalize(o){if(!o||!idOK(o.id)||!Object.hasOwn(PRESETS,o.kind)||!vec(o.position)||!positive(o.size)||!Number.isFinite(o.yaw)||!/^#[0-9a-f]{6}$/i.test(o.color)||typeof o.solid!=='boolean')throw Error('Objeto inválido');if(o.position.some(v=>Math.abs(v)>1e5))throw Error('Coordenada fora do limite');return {id:o.id,kind:o.kind,position:[...o.position],size:[...o.size],yaw:angle(o.yaw),color:o.color,solid:o.solid,link:o.link===null||o.link===undefined?null:normalizeLink(o.link)};}
function normalizeLink(l){if(!l||!['in','out'].includes(l.direction)||!roomOK(l.targetId))throw Error('Vínculo inválido');return {direction:l.direction,targetId:l.targetId};}
function validateRoom(objects){if(!Array.isArray(objects)||objects.length>MAX_PARTS)throw Error('Limite de objetos');const os=objects.map(normalize);if(new Set(os.map(o=>o.id)).size!==os.length||os.reduce((n,o)=>n+PRESETS[o.kind].length,0)>MAX_PARTS)throw Error('Limite de peças ou ID duplicado');return os;}
function variant(id){let h=0;for(const c of id)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return h%3;}
export function defaults(room){const v=variant(room);const object=(id,kind,position,size,color)=>normalize({id,kind,position,size,yaw:0,color,solid:true,link:null});return v===0?[object('mesa','mesa',[-3.5,0,-3.3],[1.7,.85,.9],'#98724f'),object('banco','banco',[-1.8,0,-3.4],[.6,.5,.6],'#71879b')]:v===1?[object('estante','estante',[4.4,0,-3.7],[1,2.1,.65],'#a18b6c'),object('mesa','mesa',[2.8,0,-3.6],[1.6,.85,.8],'#87725c')]:[object('banco','banco',[-3.5,0,3.8],[1.7,.55,.65],'#7b9a83'),object('caixa','caixa',[4.4,0,-3.5],[.8,.8,.8],'#a68d6a')];}
export function extent(o){const r=o.yaw*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));return [(o.size[0]*c+o.size[2]*s)/2,o.size[1],(o.size[0]*s+o.size[2]*c)/2];}
function inside(o){const [x,y,z]=extent(o);return Math.abs(o.position[0])+x<=5.75&&Math.abs(o.position[2])+z<=4.75&&o.position[1]>=-.001&&o.position[1]+y<=8;}
export function worldObject(o,f){return {...copy(o),position:mapPoint(f,o.position),size:o.size.map(v=>v*f.scale)};}
export class SceneObjects163{
 constructor(){this.edits=new Map();this.held=null;this.packages={};}
 room(room){if(!roomOK(room))throw Error('Sala inválida');return copy(this.edits.get(room)??defaults(room));}
 commit(room,objects){const os=validateRoom(objects);if(os.some(o=>!inside(o)))throw Error('Objeto ultrapassa os limites locais da sala');if(os.some(o=>o.solid&&Math.abs(o.position[2])-extent(o)[2]<2.8))throw Error('Reserve a faixa central de pouso: objetos sólidos fora de |z| < 2,8');if(!this.edits.has(room)&&this.edits.size>=MAX_ROOMS)throw Error('Limite de salas editadas; exporte a cena');this.edits.set(room,os);return copy(os);}
 change(room,id,fn){const os=this.room(room),i=os.findIndex(o=>o.id===id);if(i<0)throw Error('Objeto inexistente: '+id);const value=fn(os[i]);if(value===null)os.splice(i,1);else os[i]=normalize(value);return this.commit(room,os);}
 create(room,o){return this.commit(room,[...this.room(room),normalize(o)]);}
 take(room,id,f,player){if(this.held)throw Error('Já há objeto carregado');const o=this.room(room).find(o=>o.id===id);if(!o)throw Error('Objeto inexistente');if(o.link)throw Error('Desvincule o objeto antes de carregar');const p=worldObject(o,f);if(Math.hypot(p.position[0]-player[0],p.position[2]-player[2])>2.5||Math.abs(p.position[1]-player[1])>2.5||Math.max(...p.size)>2.5)throw Error('Objeto longe ou grande demais');this.change(room,id,()=>null);this.held={object:{...copy(o),size:p.size},source:room};return copy(this.held);}
 drop(room,f,player,groundY){if(!this.held)throw Error('Nenhum objeto carregado');const obj=this.held.object;const local=mapPoint(inverse(f),[player[0]+1.8,groundY,player[2]]);const o={...copy(obj),position:local,size:obj.size.map(v=>v/f.scale)};if(this.room(room).some(x=>x.id===o.id)){let i=1;while(this.room(room).some(x=>x.id===`${o.id.slice(0,40)}-${i}`))i++;o.id=`${o.id.slice(0,40)}-${i}`;}this.create(room,o);this.held=null;return o;}
 snapshot(active){return {schema:'gamebras-multiscale-objects-v1',active,rooms:Object.fromEntries([...this.edits].map(([k,v])=>[k,copy(v)])),held:copy(this.held),packages:copy(this.packages)};}
 load(data,active){if(!data||data.schema!=='gamebras-multiscale-objects-v1'||!roomOK(data.active)||!data.rooms||typeof data.rooms!=='object'||Array.isArray(data.rooms)||Object.keys(data.rooms).length>MAX_ROOMS)throw Error('Arquivo multiescala inválido');const next=new SceneObjects163();for(const [r,os] of Object.entries(data.rooms))next.commit(r,os);if(data.held){if(data.active!==active||!roomOK(data.held.source))throw Error('Objeto carregado exige o mesmo referencial do arquivo');const o=normalize(data.held.object);if(o.link||Math.max(...o.size)>2.5)throw Error('Carga inválida');next.held={source:data.held.source,object:o};}const packages=data.packages??{};if(!packages||typeof packages!=='object'||Array.isArray(packages)||Object.keys(packages).length>MAX_ROOMS||Object.keys(packages).some(k=>!roomOK(k))||JSON.stringify(packages).length>262144)throw Error('Metadados de ambientes inválidos');this.edits=next.edits;this.held=next.held;this.packages=copy(packages);}
}
// Coordinates of pieces in room frame (rotation about the object's base).
export function pieces(o){const r=o.yaw*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return PRESETS[o.kind].map(([p,d])=>{const a=p.map((v,i)=>v*o.size[i]);return {position:[o.position[0]+c*a[0]+s*a[2],o.position[1]+a[1],o.position[2]-s*a[0]+c*a[2]],size:d.map((v,i)=>v*o.size[i]),yaw:r,color:o.color};});}
// A conservative oriented box enclosing each piece, matching its visual transform.
export function objectColliders(room,o,f){if(!o.solid)return [];return pieces(o).map((p,i)=>{const c=mapPoint(f,p.position),[x,y,z]=p.size.map(v=>v*f.scale),co=Math.cos(p.yaw),si=Math.sin(p.yaw),h=[(Math.abs(co)*x+Math.abs(si)*z)/2,y/2,(Math.abs(si)*x+Math.abs(co)*z)/2],id=`scale161|${room}|prop-${o.id}-${i}`;return {id,ownerId:id,broadBounds:{min:c.map((v,j)=>v-h[j]),max:c.map((v,j)=>v+h[j])},collider:{type:'local-box',localBounds:{min:[-.5,-.5,-.5],max:[.5,.5,.5]},worldMatrix:[co*x,0,-si*x,0,0,y,0,0,si*z,0,co*z,0,...c,1]}};});}
