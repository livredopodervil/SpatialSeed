// Short original encodings of public-domain musical material, not third-party MIDI files.
// Bach: WTC I, BWV 846, opening four measures. Mozart K.265: traditional theme excerpt.
// Beethoven: Symphony 9, Op.125, Ode to Joy opening theme (simplified monophonic arrangement).
import {parseMidiFile} from './MidiFile.mjs';
function vlq(n){const a=[n&127];while(n>>=7)a.unshift((n&127)|128);return a;}
function smf(program,bpm,notes){const track=[0,255,81,3,...[16,8,0].map(s=>(Math.round(60000000/bpm)>>s)&255),0,192,program];let gap=0;for(const [note,ticks] of notes){track.push(...vlq(gap),144,note,85,...vlq(Math.round(ticks*.9)),128,note,0);gap=ticks-Math.round(ticks*.9);}track.push(...vlq(gap),255,47,0);return Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,0,96,77,84,114,107,...[24,16,8,0].map(s=>(track.length>>>s)&255),...track]);}
const bach=[[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76]].flatMap(([a,b,c,d,e])=>[a,b,c,d,e,c,d,e,a,b,c,d,e,c,d,e].map(n=>[n,24]));
const mozart=[60,60,67,67,69,69,67,65,65,64,64,62,62,60].map((n,i)=>[n,i===6||i===13?192:96]);
const beethoven=[64,64,65,67,67,65,64,62,60,60,62,64,64,62,62,64,64,65,67,67,65,64,62,60,60,62,64,62,60,60].map((n,i)=>[n,[14,29].includes(i)?144:[12,27].includes(i)?144:[13,28].includes(i)?48:96]);
export const classicalCatalog=Object.freeze([{id:'bach',title:'Bach · BWV 846 (4 compassos)',composer:'Johann Sebastian Bach (1685–1750)',program:6,bpm:90,notes:bach},{id:'mozart',title:'Mozart · K.265 (tema tradicional, trecho)',composer:'Wolfgang Amadeus Mozart (1756–1791)',program:0,bpm:112,notes:mozart},{id:'beethoven',title:'Beethoven · Ode à Alegria (trecho)',composer:'Ludwig van Beethoven (1770–1827)',program:40,bpm:120,notes:beethoven}].map(({notes,...entry})=>Object.freeze({...entry,license:'Obra em domínio público; codificação original simplificada',bytes:()=>smf(entry.program,entry.bpm,notes)})));
export function classicalMidi(id){const item=classicalCatalog.find(x=>x.id===id);if(!item)throw Error('Repertório desconhecido');return parseMidiFile(item.bytes().buffer);}
