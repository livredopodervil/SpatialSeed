// Original 24-bar rock-and-roll instrumental. Conception Rogério Duarte; arrangement generated with ChatGPT.
// Native note events and geometry; no audio file, external composition or MIDI dependency.
import {trajectoryDefaults} from './MusicalTrajectory.mjs';
import {validateGeometricMusic,GEOMETRIC_MUSIC_VERSION} from './GeometricMusicProject.mjs';
import {makeClip} from './PerformanceArrangement.mjs';
export function geometricRock(){
 const bpm=132,beat=60/bpm,bars=24,total=bars*4*beat,tracks=[];
 const roots=[40,40,40,40,45,45,40,40,47,45,40,47];
 const make=(id,program,gain,pan)=>{const notes=[];const t={id,gain,pan,mute:false,region:{mode:'loop',from:0,to:total},clips:[]};tracks.push(t);return {note(start,len,note,velocity){notes.push({id:`${id}-${notes.length+1}`,stringId:'',start:start*beat,duration:len*beat,note,velocity,instrument:{source:'sf',program},modulation:[{time:0,cents:0,expression:.85}]});},finish(){t.clips.push(makeClip({version:'spatialseed.performance-take/1',duration:total,notes},{id:`clip-${id}`,period:total}));}};};
 const bass=make('Baixo',33,.86,64),guitar=make('Guitarra-base',29,.53,40),piano=make('Piano-boogie',0,.63,88),lead=make('Guitarra-solo',27,.84,65);
 const riffs=[[0,3,4,7,4,3],[7,6,5,3,0],[0,3,4,7,9,7],[10,7,4,3],[0,3,4,7,9,7],[10,9,7,4],[0,3,4,7],[7,4,3,0],[0,4,7,10,7],[0,3,4,7],[0,3,4,7,12],[10,7,6,5,3]];
 for(let b=0;b<bars;b++){const r=roots[b%12],at=b*4,chorus=b>=12;
  // Swung walking bass, shuffle power chords and alternating piano voicings.
  for(let j=0;j<8;j++){const k=Math.floor(j/2)+(j%2?2/3:0);const intervals=b%12===11?[0,4,7,10,0,7,6,5]:[0,7,9,7,10,7,9,7];bass.note(at+k,.29,r+intervals[j],j%2?78:100);}
  for(let j=0;j<4;j++){const sixth=j%2?9:7;for(const n of [r+12,r+12+sixth])guitar.note(at+j,.50,n,j%2?98:86);if(chorus&&j%2)guitar.note(at+j+2/3,.24,r+19,77);}
  for(const j of [1,3])for(const n of [r+24,r+28,r+34])piano.note(at+j,.39,n,j===3?83:76);
  if(b<4||chorus||b%4===3){const notes=riffs[b%12];const timing=[0,2/3,1,2,2+2/3,3];for(let j=0;j<notes.length;j++)lead.note(at+timing[j],j===notes.length-1?.53:.28,r+24+notes[j]+(chorus&&b%4===0?12:0),j===0?105:88+j%3*4);}
 }
 for(const t of [bass,guitar,piano,lead])t.finish();
 // A rectangle crosses its own vertical percussion string at arc fractions 1/8 and 5/8.
 // Phase shifts give beats 1/3 and 2/4. A faster vehicle plays swung-like subdivisions (straight eighths here).
 const strings=[],trajectories=[];for(const [i,program,period,phase,velocity,intensity] of [[0,116,4,.125,110,.9],[1,115,4,.875,105,.76],[2,112,1,.125,68,.42]]){const x=80+i*280,y=110;strings.push({id:`string-${i+1}`,a:{x:x+50,y:y-20},b:{x:x+50,y:y+120},duration:.15,instrument:{source:'sf',program},group:i+1,intensity});trajectories.push({...trajectoryDefaults,id:`Traj. ${i+1}`,group:i+1,points:[{x,y},{x:x+100,y},{x:x+100,y:y+100},{x,y:y+100}],closed:true,period:period*beat,phase,velocity});}
 return validateGeometricMusic({version:GEOMETRIC_MUSIC_VERSION,title:'Estrada em E — rock and roll',bpm,strings,trajectories,composition:{version:'spatialseed.performance-project/1',tracks},modulation:{gainSource:'off',pitchSource:'off'}});
}
