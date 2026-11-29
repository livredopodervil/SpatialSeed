import {parentOf,childOf,edgeSpec,parse} from './multiscale-model.mjs';
import {ROOM_PARTS,levelColor} from './scale-visual-core.mjs';
export const EXIT=[-2,0,0], RANGE=2.5, OUT_Z=1.6;
const top=o=>o.position[1]+o.scale[1]*(o.geometry?.size?.[1]??1)/2;
const color=(o,c)=>({...o,appearanceBinding:{...o.appearanceBinding,version:'appearance-binding-v1',colorMode:'uniform',uniformColor:c,tint:'#ffffff',opacityMultiplier:1,materialMode:'inherit'},game:{collisionMode:'sensor'}});
export function targets(id,record){
 if(!record)return [];const prefix=`adj-${record.cell.n}-floor-`,g=[...record.objects.values()].find(o=>o.id.startsWith(prefix)&&!/-ms-preview(?:-|$)/.test(o.id));if(!g)return [];
 return [['in','ms-preview',childOf(id,5)],['out','ms-preview-exit',parentOf(id).id]].flatMap(([direction,suffix,targetId])=>{const f=record.objects.get(prefix+suffix);return f?[{direction,sourceId:id,targetId,floorId:f.id,groundId:g.id,marker:[...f.position]}]:[]});
}
export function nearby(t,p){return Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&Math.hypot(p[0]-t.marker[0],p[2]-t.marker[2])<=RANGE;}
export function exitMarker(floor,id){const c=levelColor(parse(parentOf(id).id).level);return color({...structuredClone(floor),id:'floor-ms-preview-exit',name:'Saída para ambiente maior',parentId:null,position:[EXIT[0],.08,EXIT[2]],scale:[.85,.12,.85],rotation:[0,0,0,1]},c);}
// Parent proxy: exact inverse edge transform, only for the active room. Sensors, no assets.
export function horizon(id,record){const g=[...record.objects.values()].find(o=>/-floor-/.test(o.id)&&!/-ms-preview(?:-|$)/.test(o.id)),w=[...record.objects.values()].find(o=>/-wall-/.test(o.id)&&!/-ms-preview(?:-|$)/.test(o.id));if(!g||!w)return [];
 const p=parentOf(id),e=edgeSpec(p.slot),c=levelColor(parse(p.id).level),origin=[record.cell.x*12,top(g),record.cell.z*10];
 return ROOM_PARTS.map(part=>{const o=color({...structuredClone(part.name==='floor'?g:w),id:`adj-${record.cell.n}-wall-ms-preview-horizon-${part.name}`,name:`Horizonte · ${p.id}`,parentId:null,position:part.p.map((v,i)=>origin[i]+(v-e.position[i])/e.scale),scale:part.size.map(v=>v/e.scale),rotation:[0,0,0,1]},c);
 // Near parent walls must not conceal the active room or cut across the camera.
 if(part.name.startsWith('wall')&&((part.name.startsWith('wall-x')&&Math.abs(o.position[0]-origin[0])<8)||(part.name.startsWith('wall-z')&&Math.abs(o.position[2]-origin[2])<8)))o.appearanceBinding.opacityMultiplier=.25;
 return o;});
}
