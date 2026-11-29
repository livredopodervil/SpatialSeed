// S1.53: identity and topology, no renderer or global floating-point coordinates.
export const ROOT='ms:0:0', RATIO=10n, WIDTH=12, DEPTH=10, REBASE_RADIUS=6;
export function parse(id){
 const m=/^ms:(0|-?[1-9]\d*):(0|-?[1-9]\d*)$/.exec(id);
 if(!m)throw Error('Identificador multiescala inválido: '+id);
 return {level:BigInt(m[1]),index:BigInt(m[2])};
}
export function id(level,index){return `ms:${level}:${index}`;}
export const isScale=x=>typeof x==='string'&&x.startsWith('ms:');
export function parentOf(roomId){const {level,index}=parse(roomId),slot=(index%RATIO+RATIO)%RATIO;return {id:id(level-1n,(index-slot)/RATIO),slot:Number(slot)};}
export function childOf(roomId,slot=5){if(!Number.isInteger(slot)||slot<0||slot>=Number(RATIO))throw Error('Subespaço inválido');const {level,index}=parse(roomId);return id(level+1n,index*RATIO+BigInt(slot));}
export function edgeSpec(slot){if(!Number.isInteger(slot)||slot<0||slot>=10)throw Error('Subespaço inválido');return {position:[-WIDTH/2+(slot+.5)*WIDTH/10,.85,0],scale:.1};}
export function roomDefinition(roomId){const {level,index}=parse(roomId);return {id:roomId,title:`Escala ${level} · sala ${index}`,source:'Espaço procedural multiescala',width:WIDTH,depth:DEPTH,desks:0,files:[],links:[{label:'Sala anterior',to:id(level,index-1n)},{label:'Sala seguinte',to:id(level,index+1n)}],multiscale:{schema:'gamebras-space-v1',level:String(level),index:String(index),parent:parentOf(roomId),child:childOf(roomId),scaleToParent:.1}};}
export function relativeSpawn(p){if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))throw Error('Posição local inválida');return [Math.max(-5.4,Math.min(5.4,p[0])),Math.max(-4.4,Math.min(4.4,p[1]))];}
export function readSpawn(params,roomId){if(!isScale(roomId)||params.get('room')!==roomId||!params.has('msSpawn'))return null;const s=params.get('msSpawn');if(!/^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(s))return null;return relativeSpawn(s.split(',').map(Number));}
export function roomHref(href,roomId,spawn=null){if(isScale(roomId))parse(roomId);const u=new URL(href);u.searchParams.set('room',roomId);u.searchParams.delete('msSpawn');if(spawn)u.searchParams.set('msSpawn',relativeSpawn(spawn).map(v=>v.toFixed(4)).join(','));u.searchParams.set('layout','draft');if(isScale(roomId))u.searchParams.set('resident','4');return u.href;}
export function rebaseTarget(href,roomId,cell,position){if(!isScale(roomId)||Math.max(Math.abs(cell.x),Math.abs(cell.z))<REBASE_RADIUS)return null;return roomHref(href,roomId,[position[0]-cell.x*WIDTH,position[2]-cell.z*DEPTH]);}
