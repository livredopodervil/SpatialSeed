import {HARP_LIMITS,harpLengthValid,harpDurationValid} from './HarpaLimits.mjs';
// Native data contract: Rogério Duarte / SpatialSeed. No DOM or audio dependency.
import {trajectoryPlan} from './MusicalTrajectory.mjs';
import {stringPitch} from './StringPitch.mjs';
import {validateEdited} from './PerformanceEditing.mjs';
import {checkedRegion,regionPlans} from './TrackRegions.mjs';
import {defaultStringModulation} from './StringModulation.mjs';
const check=(ok,msg)=>{if(!ok)throw Error('Harpa: '+msg);};
const num=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
const bool=x=>typeof x==='boolean';
const pt=p=>p&&num(p.x,-1e6,1e6)&&num(p.y,-1e6,1e6);
const unique=(items,re)=>items.every(x=>x&&typeof x.id==='string'&&re.test(x.id))&&new Set(items.map(x=>x.id)).size===items.length;
const empty=()=>({version:'spatialseed.performance-project/1',tracks:[]});
export const GEOMETRIC_MUSIC_VERSION='spatialseed.geometric-music/1';
export function validateGeometricMusic(raw){
 check(raw?.version===GEOMETRIC_MUSIC_VERSION,'versão incompatível');
 const {title='',bpm=120,strings,trajectories,composition=empty(),modulation=defaultStringModulation,continuous=false}=raw;
 check(typeof title==='string'&&title.length<=120&&num(bpm,20,300),'título ou BPM inválido');
 check(Array.isArray(strings)&&strings.length<=HARP_LIMITS.strings&&unique(strings,/^string-[1-9]\d{0,8}$/),'cordas ou identidades inválidas');
 const ss=strings.map(s=>{check(pt(s.a)&&pt(s.b)&&harpLengthValid(Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y))&&harpDurationValid(s.duration),'segmento ou duração inválida');check(num(s.intensity??1,0,1),'intensidade inválida');const i=s.instrument;check(i&&['procedural','sf','local'].includes(i.source)&&Number.isInteger(i.program)&&num(i.program,0,127),'instrumento inválido');check(s.group==null||Number.isInteger(s.group)&&num(s.group,1,1e9),'grupo inválido');return {id:s.id,a:{x:s.a.x,y:s.a.y},b:{x:s.b.x,y:s.b.y},duration:s.duration,instrument:{source:i.source,program:i.program},group:s.group??null,intensity:s.intensity??1};});
 check(Array.isArray(trajectories)&&trajectories.length<=HARP_LIMITS.trajectories&&unique(trajectories,/^Traj\. [1-9]\d{0,8}$/),'percursos ou identidades inválidas');
 const paths=trajectories.map(p=>{check([p.closed,p.reverse,p.enabled].every(bool)&&Array.isArray(p.points)&&p.points.every(pt),'percurso inválido');check(p.group==null||Number.isInteger(p.group)&&num(p.group,1,1e9),'grupo de percurso inválido');const q={group:p.group??null,id:p.id,points:p.points.map(x=>({x:x.x,y:x.y})),period:p.period,mode:p.mode,phase:p.phase,heads:p.heads,velocity:p.velocity,closed:p.closed,reverse:p.reverse,enabled:p.enabled};trajectoryPlan(q,ss);return q;});
 check(composition?.version==='spatialseed.performance-project/1'&&Array.isArray(composition.tracks),'composição inválida');
 // Limit the raw document before expansion, including muted tracks and automation.
 let notes=0,mods=0,clips=0;for(const t of composition.tracks){check(Array.isArray(t.clips)&&typeof t.id==='string','pista inválida');if(t.region){check(['full','once','loop'].includes(t.region.mode),'modo regional inválido');if(t.region.mode!=='full')checkedRegion(t.region.from,t.region.to);}for(const c of t.clips){check(++clips<=256&&Array.isArray(c.take?.notes),'limite de clipes');for(const n of c.take.notes){check(++notes<=20000&&Array.isArray(n.modulation),'limite de notas');mods+=n.modulation.length;check(mods<=100000,'limite de automação');}}}validateEdited(composition);
 const m={...defaultStringModulation,...modulation};for(const k of ['gainSource','pitchSource'])check(['off','tilt','accel','both'].includes(m[k]),'fonte inválida');for(const k of ['gainTiltAxes','gainAccelAxes','pitchTiltAxes','pitchAccelAxes'])check(['x','y','z','xy','xz','yz','xyz'].includes(m[k]),'eixos inválidos');for(const [k,a,b] of [['gainDepth',0,1],['pitchDepth',0,1200],['accelReference',.5,14],['tiltReference',5,90]])check(num(m[k],a,b),'modulação inválida');check(bool(continuous),'modo de afinação inválido');
 return {version:GEOMETRIC_MUSIC_VERSION,title,bpm,strings:ss,trajectories:paths,composition:structuredClone(composition),modulation:Object.fromEntries(Object.keys(defaultStringModulation).map(k=>[k,m[k]])),continuous};
}
export function parseGeometricMusic(text){check(typeof text==='string'&&text.length<=8_000_000,'arquivo excede 8 MB de texto');return validateGeometricMusic(JSON.parse(text));}
// Each path has an independent period. Geometric pitch is not rounded to MIDI semitones.
export function geometricMusicPlans(raw,{loop=true,includeTracks=true}={}){const p=validateGeometricMusic(raw),byId=new Map(p.strings.map(s=>[s.id,s])),plans=[];
 for(const path of p.trajectories.filter(x=>x.enabled)){const plan=trajectoryPlan(path,p.strings),events=[];let id=0;for(let h=0;h<plan.heads;h++)for(const hit of plan.events){const phase=(plan.phase+h/plan.heads)%1*plan.cycle;let t=hit.time-phase;if(plan.mode==='once'&&t<0)continue;if(plan.mode!=='once')t=(t+plan.cycle)%plan.cycle;const s=byId.get(hit.stringId),pitch=stringPitch(Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y)),n={instrument:s.instrument,note:pitch.note,velocity:plan.velocity,gain:1,pan:64,duration:s.duration},m={cents:pitch.cents,expression:.65*s.intensity};events.push({time:t,kind:'on',id:++id,n,m});}if(events.length)plans.push({trackId:path.id,period:plan.cycle,loop:loop&&plan.mode!=='once',events:events.sort((a,b)=>a.time-b.time),geometry:true});}
 if(includeTracks)plans.push(...regionPlans(p.composition).map(t=>({...t,loop:loop&&t.loop})));return plans;
}
