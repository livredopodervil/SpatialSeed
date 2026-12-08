// Original procedural material; conception Rogério Duarte, generated with ChatGPT.
import {GEOMETRIC_MUSIC_VERSION,validateGeometricMusic} from './GeometricMusicProject.mjs';
import {geometricRock} from './GeometricRock.mjs';
import {trajectoryDefaults} from './MusicalTrajectory.mjs';
const themes=[['tri-120','Órbita triangular',120,[46,24,6],[1,1.25,.8]],['tri-124','Estradas oblíquas',124,[24,0,46],[1.2,.9,1]],['tri-128','Pulso pitagórico',128,[6,46,24],[.85,1.15,1]],['tri-132','Estação angular',132,[0,24,46],[1.3,.95,.85]],['tri-136','Vértices em trânsito',136,[46,6,0],[.9,1.3,1.1]],['tri-140','Corrida de triângulos',140,[6,24,46],[1,.8,1.15]]];
const effects=[['jump','Salto',128,46,.75],['land','Aterrissagem',120,24,1.4],['punch','Soco',140,6,.82],['hit','Impacto',136,0,1.25],['scale','Escala',132,40,1.05],['pickup','Coleta',124,46,.9]];
function build(title,bpm,programs,scales,once=false){const strings=[],trajectories=[];for(let i=0;i<programs.length;i++){
 const u=32*scales[i],x=50+i*280,y=65+(i%2)*45,a={x,y},b={x:x+4*u,y},c={x,y:y+3*u};const vertices=[a,b,c],center={x:x+u,y:y+u},points=[];
 // Each perpendicular excursion crosses an edge twice; no grazing or collinear hits.
 for(let k=0;k<3;k++){const v=vertices[k],w=vertices[(k+1)%3],dx=w.x-v.x,dy=w.y-v.y,t=((center.x-v.x)*dx+(center.y-v.y)*dy)/(dx*dx+dy*dy),foot={x:v.x+t*dx,y:v.y+t*dy};points.push({...center},{x:2*foot.x-center.x,y:2*foot.y-center.y});strings.push({id:`string-${strings.length+1}`,a:v,b:w,duration:once ? .10+.025*k : .13+.035*k,instrument:{source:'procedural',program:programs[i]},group:i+1});}
 trajectories.push({...trajectoryDefaults,id:`Traj. ${i+1}`,points,closed:true,period:(i===1?3:4)*60/bpm,mode:once?'once':'loop',phase:once ? .08 : i/12,velocity:once?95:82-i*8,reverse:i===2});
 }return validateGeometricMusic({version:GEOMETRIC_MUSIC_VERSION,title,bpm,strings,trajectories,composition:{version:'spatialseed.performance-project/1',tracks:[]}});}
export const geometricMusicCatalog=Object.freeze([...themes.map(([id,title,bpm])=>({id,title,bpm,kind:'music'})),...effects.map(([id,title,bpm])=>({id,title,bpm,kind:'effect'})),{id:'rock-e-132',title:'Estrada em E — rock and roll',bpm:132,kind:'music'}]);
export function geometricMusicExample(id){if(id==='rock-e-132')return geometricRock();const m=themes.find(x=>x[0]===id);if(m)return build(m[1],m[2],m[3],m[4]);const e=effects.find(x=>x[0]===id);if(e)return build(e[1],e[2],[e[3]],[e[4]],true);throw Error('Composição desconhecida: '+id);}
