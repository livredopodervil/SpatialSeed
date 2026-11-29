import {exitMarker} from './scale-spatial-s159.mjs';
// Original S1.53 coordinate bridge + bounded, native structural previews.
import {edge,enter,leave} from '../../packages/spatial-frames/src/frames.mjs';
import {edgeSpec,parentOf,childOf,isScale,readSpawn} from './multiscale-model.mjs';
import {depthFrames,levelColor,ROOM_PARTS} from './scale-visual-core.mjs';
import {parse} from './multiscale-model.mjs';
export function transition(roomId,direction,slot=5){
 if(direction==='in'){const spec=edgeSpec(slot),p=enter(edge(spec),spec.position);return {id:childOf(roomId,slot),spawn:[p[0],p[2]]};}
 if(direction==='out'){const parent=parentOf(roomId),p=leave(edge(edgeSpec(parent.slot)),[0,0,0]);return {id:parent.id,spawn:[p[0],p[2]]};}
 throw Error('Direção inválida');
}
const isPreview=o=>/-ms-preview(?:-|$)/.test(o.id);
function colorize(o,color){o.appearanceBinding={...o.appearanceBinding,version:'appearance-binding-v1',colorMode:'uniform',uniformColor:color,tint:'#ffffff',opacityMultiplier:1,materialMode:'inherit'};return o;}
export function decorateScale(project,room,params,draft){
 if(!isScale(room.id))return project;
 const objects=project.scene.objects;
 if(draft){const spawn=readSpawn(params,room.id),player=objects.find(o=>o.id==='medico');if(spawn&&player)player.position=[spawn[0],player.position[1],spawn[1]];}
 const floor=objects.find(o=>o.id.startsWith('floor-')&&!isPreview(o)),wall=objects.find(o=>o.id.startsWith('wall-')&&!isPreview(o));
 if(!floor||!wall)throw Error('Protótipos de sala ausentes');
 // No new asset IDs, no per-frame creation. Remove legacy preview from stored drafts.
 for(let i=objects.length-1;i>=0;i--)if(isPreview(objects[i]))objects.splice(i,1);
 objects.push(exitMarker(floor,room.id));
 const color=levelColor(parse(room.id).level);
 for(const o of objects)if(o.id.startsWith('wall-'))colorize(o,color);
 for(const f of depthFrames(room.id).slice(1)){
  const suffix=f.depth===1?'':`-d${f.depth}`;
  for(const part of ROOM_PARTS){
   const source=part.name==='floor'?floor:wall;
   const id=part.name.replace(/^(floor|wall)/,'$1-ms-preview')+suffix;
   objects.push(colorize({...structuredClone(source),id,name:`${id} · ${f.id}`,parentId:null,position:part.p.map((v,i)=>f.offset[i]+v*f.scale),scale:part.size.map(v=>v*f.scale),rotation:[0,0,0,1],game:{collisionMode:'sensor'}},f.color));
  }
 }
 return project;
}
