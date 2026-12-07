// RD Universão / SpatialSeed — autoria do projeto: Rogério Duarte.
// Portable descriptor validation. No audio host or side effects.
import {validateComposition,RATES} from '../../../packages/acoustic-runtime/src/SignalComposition.mjs';
import {geometricMusicCatalog} from '../../../packages/acoustic-runtime/src/GeometricMusicLibrary.mjs';
import {validateMusicScore} from '../../../packages/acoustic-runtime/src/MusicScore.mjs';
const req=(ok,msg)=>{if(!ok)throw Error('Áudio: '+msg);};
const fields=(o,keys)=>req(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k)),'campos inválidos');
const id=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,47}$/.test(x);
const gain=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1;
// One policy for the stage runtime and its UI: explicit legacy opt-out only.
export const preferGeometricAudio=(spec,search='')=>!!spec?.geometric&&new URLSearchParams(search).get('geometricAudio')!=='0';
export const autoplayClassical=({spec,search='',strings=false,classical,keyboard=false})=>!!classical&&!strings&&!keyboard&&!preferGeometricAudio(spec,search);
export function validateStageAudio(audio,ref){
  if(audio?.version==='spatialseed.stage-audio/3'){fields(audio,['version','sampleRate','compositions','files','mix','cues','music','geometric']);const {music,geometric,...base}=audio;const normalized=validateStageAudio({...base,version:'spatialseed.stage-audio/2'},ref);const score=validateMusicScore(music,ref);const cues=normalized.cues.reduce((sum,c)=>sum+c.gain*c.voices*normalized.mix[c.bus],0);const musicGain=score.tracks.reduce((sum,t)=>sum+t.gain,0)*normalized.mix.music;req((cues+musicGain)*normalized.mix.master<=1.000000001,'orçamento combinado de música e efeitos excedido');let native;if(geometric!==undefined){fields(geometric,['music','effects']);req(geometricMusicCatalog.some(x=>x.id===geometric.music&&x.kind==='music'),'música geométrica desconhecida');req(geometric.effects&&typeof geometric.effects==='object'&&!Array.isArray(geometric.effects)&&Object.keys(geometric.effects).length===normalized.cues.length,'mapa de efeitos geométricos inválido');for(const cue of normalized.cues)req(geometricMusicCatalog.some(x=>x.id===geometric.effects[cue.id]&&x.kind==='effect'),'efeito geométrico desconhecido: '+cue.id);native={music:geometric.music,effects:Object.fromEntries(normalized.cues.map(c=>[c.id,geometric.effects[c.id]]))};}return {...normalized,version:audio.version,music:score,...(native?{geometric:native}:{})};}
  const v2=audio?.version==='spatialseed.stage-audio/2';
  fields(audio,v2?['version','sampleRate','compositions','files','mix','cues']:['version','sampleRate','compositions','cues']);
  req(v2||audio.version==='spatialseed.stage-audio/1','versão inválida');
  const sampleRate=audio.sampleRate??24000;
  req(RATES.includes(sampleRate),'amostragem inválida');
  req(Array.isArray(audio.compositions)&&audio.compositions.length>=(v2?0:1)&&audio.compositions.length<=4,'limite de composições');
  const bank=new Set();let frames=0,work=0;
  const compositions=audio.compositions.map(c=>{
    fields(c,['id','composition']);req(id(c.id)&&!bank.has(c.id),'identificador duplicado ou inválido');bank.add(c.id);
    const composition=validateComposition(c.composition);frames+=Math.ceil(composition.duration*sampleRate);
    const defs=new Map(composition.signals.map(s=>[s.id,s]));
    for(const i of composition.instances)work+=Math.ceil(i.duration*sampleRate)*defs.get(i.signal).partials.length;
    return {id:c.id,composition};
  });
  req(frames<=480000&&work<=4000000,'orçamento agregado de síntese excedido');
  const files=v2?(audio.files??[]):[];
  req(Array.isArray(files)&&files.length<=8,'limite de arquivos');
  const normalizedFiles=files.map(f=>{fields(f,['id','src']);req(id(f.id)&&!bank.has(f.id),'arquivo duplicado ou inválido');bank.add(f.id);req(typeof f.src==='string'&&/^assets\/audio\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.(wav|ogg|mp3|m4a|webm)$/i.test(f.src)&&f.src.length<=180,'URL de áudio local inválida');return {id:f.id,src:f.src};});
  const mix=v2?(audio.mix??{}):{};fields(mix,['master','effects','music']);const normalizedMix={master:mix.master??1,effects:mix.effects??1,music:mix.music??1};req(Object.values(normalizedMix).every(gain),'ganho de mixagem inválido');
  req(bank.size>0,'banco vazio');
  req(Array.isArray(audio.cues)&&audio.cues.length>=1&&audio.cues.length<=8,'1–8 eventos sonoros');
  const ids=new Set();let total=0;
  const cues=audio.cues.map(c=>{
    fields(c,v2?['id','composition','trigger','gain','gainRef','voices','bus']:['id','composition','trigger','gain','gainRef']);
    req(id(c.id)&&!ids.has(c.id)&&bank.has(c.composition),'evento ou composição inválida');ids.add(c.id);
    ref(c.trigger,'boolean');const g=c.gain??.1;req(gain(g),'ganho inválido');const voices=v2?(c.voices??1):1,bus=v2?(c.bus??'effects'):'effects';req(Number.isInteger(voices)&&voices>=1&&voices<=4&&['effects','music'].includes(bus),'voz ou barramento inválido');total+=g*voices*(v2?normalizedMix.master*normalizedMix[bus]:1);
    if(c.gainRef!==undefined)ref(c.gainRef,'number');
    return {id:c.id,composition:c.composition,trigger:c.trigger,gain:g,...(v2?{voices,bus}:{}),...(c.gainRef!==undefined?{gainRef:c.gainRef}:{})};
  });
  req(total<=1.000000001,'soma dos ganhos dos eventos deve ser ≤ 1');
  return {version:audio.version,sampleRate,compositions,cues,...(v2?{files:normalizedFiles,mix:normalizedMix}:{})};
}
