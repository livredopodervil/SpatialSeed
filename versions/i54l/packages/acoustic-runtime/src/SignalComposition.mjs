// RD Universão / SpatialSeed — autoria do projeto: Rogério Duarte.
// Pure, bounded signal realization; no DOM, clock, randomness, or audio device.
export const SCHEMA='spatialseed.signal-composition/1';
export const RATES=Object.freeze([8000,16000,24000,44100,48000]);
const check=(ok,msg)=>{if(!ok)throw new Error(msg);};
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const fields=(x,keys)=>check(record(x)&&Object.keys(x).every(k=>keys.includes(k)),'Campos inválidos');
const finite=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const id=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,47}$/.test(x);
const TAU=2*Math.PI;
export function validateComposition(doc){
  fields(doc,['version','duration','signals','instances']);
  check(doc.version===SCHEMA&&finite(doc.duration,.1,8),'Versão ou duração inválida');
  check(Array.isArray(doc.signals)&&doc.signals.length>0&&doc.signals.length<=8,'Limite de sinais: 1–8');
  check(Array.isArray(doc.instances)&&doc.instances.length<=16,'Limite de instâncias: 16');
  const defs=new Map(),ids=new Set();
  for(const s of doc.signals){fields(s,['id','frequency','partials']);check(id(s.id)&&!defs.has(s.id)&&finite(s.frequency,20,4000),'Sinal inválido');
    check(Array.isArray(s.partials)&&s.partials.length>0&&s.partials.length<=8,'Limite de componentes: 1–8');
    for(const p of s.partials){fields(p,['ratio','amplitude','phase']);check(finite(p.ratio,.125,16)&&finite(p.amplitude,0,1)&&finite(p.phase??0,-TAU,TAU),'Componente inválida');}
    check(s.partials.reduce((sum,p)=>sum+p.amplitude,0)<=1.000000001,'Soma de amplitudes deve ser ≤ 1');defs.set(s.id,s);}
  let peakBound=0;
  for(const i of doc.instances){fields(i,['id','signal','start','duration','pitch','gain','pan','attack','release']);
    check(id(i.id)&&!ids.has(i.id)&&defs.has(i.signal),'Instância ou referência inválida');ids.add(i.id);
    check(finite(i.start,0,doc.duration)&&finite(i.duration,.01,doc.duration)&&i.start+i.duration<=doc.duration+1e-9,'Intervalo inválido');
    check(finite(i.pitch,.125,4)&&finite(i.gain,0,1)&&finite(i.pan,-1,1),'Transformação inválida');
    check(finite(i.attack,.005,i.duration)&&finite(i.release,.005,i.duration)&&i.attack+i.release<=i.duration+1e-9,'Envelope inválido');peakBound+=i.gain;}
  check(peakBound<=1.000000001,'Orçamento de amplitude excedido: soma dos ganhos ≤ 1');
  return structuredClone(doc);
}
export function renderComposition(doc,sampleRate=24000){
  const d=validateComposition(doc);check(RATES.includes(sampleRate),'Taxa de amostragem inválida');
  const n=Math.ceil(d.duration*sampleRate),left=new Float32Array(n),right=new Float32Array(n),defs=new Map(d.signals.map(s=>[s.id,s]));
  let omitted=0,work=0;const voices=d.instances.map(i=>{const s=defs.get(i.signal);const parts=s.partials.filter(p=>{const keep=s.frequency*i.pitch*p.ratio<sampleRate/2;if(!keep)omitted++;return keep;});work+=Math.ceil(i.duration*sampleRate)*parts.length;return {i,s,parts};});
  check(work<=12000000,'Orçamento de síntese excedido');
  for(const {i,s,parts} of voices){const start=Math.ceil(i.start*sampleRate),end=Math.min(n,Math.ceil((i.start+i.duration)*sampleRate));const l=Math.cos((i.pan+1)*Math.PI/4)*i.gain,r=Math.sin((i.pan+1)*Math.PI/4)*i.gain;
    for(let j=start;j<end;j++){const t=j/sampleRate-i.start,env=Math.max(0,Math.min(1,t/i.attack,(i.duration-t)/i.release));let value=0;for(const p of parts)value+=p.amplitude*Math.sin(TAU*s.frequency*i.pitch*p.ratio*t+(p.phase??0));value*=env;left[j]+=l*value;right[j]+=r*value;}}
  let peak=0;for(let j=0;j<n;j++)peak=Math.max(peak,Math.abs(left[j]),Math.abs(right[j]));
  return {sampleRate,frames:n,channels:[left,right],peak,omitted,work};
}
export function encodeWav(pcm){
  const {sampleRate,frames,channels}=pcm;check(RATES.includes(sampleRate)&&Number.isInteger(frames)&&frames>0&&frames<=8*sampleRate&&channels.length===2&&channels.every(c=>c instanceof Float32Array&&c.length===frames),'PCM inválido');
  const out=new ArrayBuffer(44+frames*4),v=new DataView(out),tag=(off,s)=>{for(let i=0;i<s.length;i++)v.setUint8(off+i,s.charCodeAt(i));};
  tag(0,'RIFF');v.setUint32(4,out.byteLength-8,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,frames*4,true);
  for(let i=0;i<frames;i++)for(let c=0;c<2;c++){const raw=channels[c][i];check(Number.isFinite(raw),'Amostra inválida');const x=Math.max(-1,Math.min(1,raw));v.setInt16(44+4*i+2*c,Math.round(x*(x<0?32768:32767)),true);}return out;
}
export function harmonicDemo(frequency=220,second=.23,third=.12){
  const d={version:SCHEMA,duration:6,signals:[{id:'harmonia',frequency,partials:[{ratio:1,amplitude:1-second-third,phase:0},{ratio:2,amplitude:second,phase:0},{ratio:3,amplitude:third,phase:0}]}],instances:[{id:'base',signal:'harmonia',start:0,duration:5.95,pitch:1,gain:.24,pan:-.55,attack:.35,release:.9},{id:'quinta',signal:'harmonia',start:.65,duration:5.15,pitch:1.5,gain:.19,pan:.55,attack:.6,release:1.2},{id:'oitava',signal:'harmonia',start:1.5,duration:4.2,pitch:2,gain:.12,pan:0,attack:.9,release:1.3}]};return validateComposition(d);
}
