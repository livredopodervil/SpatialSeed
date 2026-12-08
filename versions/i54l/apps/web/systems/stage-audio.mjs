// Host-only realization. Simulation is never driven by audio or wall time.
import {renderComposition,encodeWav} from '../../../packages/acoustic-runtime/src/SignalComposition.mjs';
import {GameAudioRuntime} from '../../../packages/game-runtime/src/GameAudioRuntime.js';
import {createStageMusic} from './stage-music.mjs';
export function createStageAudio(spec,{makeUrl=bytes=>URL.createObjectURL(new Blob([bytes],{type:'audio/wav'})),revokeUrl=url=>URL.revokeObjectURL(url),makeRuntime=()=>new GameAudioRuntime(),now=()=>performance.now(),makeMusic=createStageMusic,makeGeometric=null}={}){
  if(spec.geometric&&makeGeometric)return makeGeometric(spec);
  const urls=new Map(),ownedUrls=new Set(),voices=new Map(),previous=new Map();let disposed=false,error=null,generation=0,started=0;
  const t0=now();let frames=0,work=0,music=null;
  function pause(){music?.pause();generation++;previous.clear();for(const pool of voices.values())for(const v of pool.items)v.stopAll();}
  function dispose(){if(disposed)return;disposed=true;pause();music?.dispose();for(const u of ownedUrls)revokeUrl(u);ownedUrls.clear();urls.clear();voices.clear();}
  try{
    if(spec.music)music=makeMusic(spec.music,spec.mix);
    for(const c of spec.compositions){const pcm=renderComposition(c.composition,spec.sampleRate);frames+=pcm.frames;work+=pcm.work;const url=makeUrl(encodeWav(pcm));urls.set(c.id,url);ownedUrls.add(url);}
    for(const f of spec.files??[])urls.set(f.id,f.src);
    for(const c of spec.cues){const pool={items:[],cursor:0};voices.set(c.id,pool);for(let i=0;i<(c.voices??1);i++)pool.items.push(makeRuntime());}
  }catch(e){dispose();throw e;}
  const synthesisMs=now()-t0;
  function update(read,playing,{musicPlaying=playing}={}){
    if(disposed)return;music?.update(read,musicPlaying);if(!playing){if(previous.size){generation++;previous.clear();for(const pool of voices.values())for(const v of pool.items)v.stopAll();}return;}
    for(const c of spec.cues){
      const current=read(c.trigger)===true,was=previous.get(c.id)??false;previous.set(c.id,current);
      if(!current||was)continue;
      const scale=c.gainRef===undefined?1:read(c.gainRef);
      if(typeof scale!=='number'||!Number.isFinite(scale)){error='Ganho dinâmico não finito';continue;}
      const volume=c.gain*Math.max(0,Math.min(1,scale))*(spec.mix?.master??1)*(spec.mix?.[c.bus??'effects']??1);if(volume===0)continue;
      const pool=voices.get(c.id),voice=pool.items[pool.cursor++%pool.items.length],epoch=generation;
      try{voice.stopEffects();started++;Promise.resolve(voice.playEffect(c.id,{src:urls.get(c.composition),volume})).catch(e=>{if(!disposed&&epoch===generation)error=String(e?.message??e);});}
      catch(e){error=String(e?.message??e);}
    }
  }
  return {update,pause,dispose,setMusicVolume:v=>{if(!music)throw Error("Experiência sem música");return music.setVolume(v);},status:()=>({sampleRate:spec.sampleRate,frames,work,synthesisMs,started,error,...(music?{music:music.status()}: {})})};
}
