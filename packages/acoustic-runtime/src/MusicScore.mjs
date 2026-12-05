// RD Universão / SpatialSeed — Rogério Duarte. Deterministic score realization.
// Score in beats; no browser dependencies, no external code or network.
const req=(x,m)=>{if(!x)throw Error('Música: '+m);};
const obj=(x,keys)=>req(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k)),'campos inválidos');
const num=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
const id=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,47}$/.test(x);
export function validateMusicScore(s,ref=()=>{}){
 obj(s,['version','bpm','beats','tracks']);req(s.version==='spatialseed.music-score/1'&&num(s.bpm,60,180)&&Number.isInteger(s.beats)&&s.beats>=2&&s.beats<=16&&s.beats*60/s.bpm<=16,'tempo ou duração inválidos');
 req(Array.isArray(s.tracks)&&s.tracks.length>=1&&s.tracks.length<=4,'1–4 pistas');let total=0,work=0;const ids=new Set();
 for(const t of s.tracks){obj(t,['id','gain','gainRef','pan','instrument','notes']);req(id(t.id)&&!ids.has(t.id)&&num(t.gain,0,1)&&num(t.pan??0,-1,1),'pista inválida');ids.add(t.id);total+=t.gain;if(t.gainRef!==undefined)ref(t.gainRef,'number');
 const v=t.instrument;obj(v,['harmonics','attack','decay','sustain','release','vibratoHz','vibratoCents','cutoff']);req(Array.isArray(v.harmonics)&&v.harmonics.length>=1&&v.harmonics.length<=8&&v.harmonics.every(x=>num(x,0,1))&&v.harmonics.reduce((a,b)=>a+b,0)<=1.00000001,'harmônicos inválidos');
 req(num(v.attack,.005,.5)&&num(v.decay,.005,.8)&&num(v.sustain,0,1)&&num(v.release,.005,.8)&&num(v.vibratoHz??0,0,12)&&num(v.vibratoCents??0,0,50)&&num(v.cutoff??4000,100,10000),'envelope/filtro/modulação inválidos');
 req(Array.isArray(t.notes)&&t.notes.length>=1&&t.notes.length<=48,'1–48 notas por pista');for(const n of t.notes){obj(n,['beat','length','note','velocity']);req(num(n.beat,0,s.beats)&&num(n.length,.125,s.beats)&&n.beat+n.length<=s.beats+1e-9&&Number.isInteger(n.note)&&num(n.note,36,84)&&num(n.velocity,0,1),'nota inválida');work+=Math.ceil(n.length*60/s.bpm*24000)*v.harmonics.length;}
 }
 req(total<=1.00000001&&work<=12000000,'orçamento de ganho ou síntese excedido');return structuredClone(s);
}
export function renderMusicScore(raw,rate=24000){
 const s=validateMusicScore(raw);req(rate===24000,'taxa musical deve ser 24000 Hz');const seconds=60/s.bpm,frames=Math.round(s.beats*seconds*rate),tau=2*Math.PI;
 return {rate,frames,duration:frames/rate,tracks:s.tracks.map(t=>{const pcm=new Float32Array(frames),v=t.instrument;for(const n of t.notes){const f=440*2**((n.note-69)/12),start=Math.round(n.beat*seconds*rate),end=Math.min(frames,Math.round((n.beat+n.length)*seconds*rate)),length=(end-start)/rate,a=Math.min(v.attack,length*.25),r=Math.min(v.release,length*.4),dec=Math.min(v.decay,Math.max(.001,length-a-r));let phase=0;for(let i=start;i<end;i++){const x=(i-start)/rate,env=Math.max(0,Math.min(x/a,1,(length-x)/r))*(1-(1-v.sustain)*Math.min(1,Math.max(0,(x-a)/dec)));const freq=f*2**((v.vibratoCents??0)*Math.sin(tau*(v.vibratoHz??0)*x)/1200);phase+=tau*freq/rate;let z=0;for(let h=0;h<v.harmonics.length;h++)if(freq*(h+1)<rate/2)z+=v.harmonics[h]*Math.sin(phase*(h+1));pcm[i]+=z*env*n.velocity;}}let peak=0;for(const x of pcm)peak=Math.max(peak,Math.abs(x));if(peak>1)for(let i=0;i<pcm.length;i++)pcm[i]/=peak;return {...t,pcm};})};
}
