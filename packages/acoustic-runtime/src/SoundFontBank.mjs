// Bounded SF2 PCM16 reader: preset/instrument zones, first matching sample layer.
// SF3/Ogg, SF2 modulators, stereo-linked zones and full generator semantics are not implemented.
const text=(d,o,n)=>String.fromCharCode(...new Uint8Array(d.buffer,d.byteOffset+o,n)).split('\0')[0];
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
export function readSoundFont(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<12||buffer.byteLength>64*1024*1024)throw Error('SF2: tamanho inválido (máximo 64 MiB).');
 const d=new DataView(buffer),u16=o=>d.getUint16(o,true),i16=o=>d.getInt16(o,true),u32=o=>d.getUint32(o,true);const bad=()=>{throw Error('SF2: estrutura inválida ou não suportada.');};
 if(text(d,0,4)!=='RIFF'||text(d,8,4)!=='sfbk'||u32(4)+8!==d.byteLength)bad();
 let chunkCount=0;const chunks=(start,end,depth=0)=>{if(depth>4)bad();const map=new Map();for(let o=start;o<end;){if(o+8>end||++chunkCount>4096)bad();const id=text(d,o,4),size=u32(o+4),a=o+8,b=a+size;if(b>end||b+(size&1)>end)bad();if(id==='LIST'){if(size<4)bad();map.set(text(d,a,4),chunks(a+4,b,depth+1));}else map.set(id,[a,size]);o=b+(size&1);}return map;};
 const top=chunks(12,d.byteLength),version=top.get("INFO")?.get("ifil");if(version&&u16(version[0])!==2)throw Error("Use SoundFont SF2 PCM16; SF3 não suportado.");const pd=top.get('pdta'),sd=top.get('sdta'),smpl=sd?.get('smpl');if(!pd||!smpl||smpl[1]%2)bad();
 if(text(d,smpl[0],4)==='OggS')throw Error('SF3 comprimido não suportado; use SF2 PCM16.');
 const rows=(name,size,fn)=>{const q=pd.get(name);if(!q||q[1]%size||q[1]/size>100000)bad();return Array.from({length:q[1]/size},(_,i)=>fn(q[0]+i*size));};
 const presets=rows('phdr',38,o=>({name:text(d,o,20),program:u16(o+20),bank:u16(o+22),bag:u16(o+24)})),inst=rows('inst',22,o=>({bag:u16(o+20)})),pbag=rows('pbag',4,o=>u16(o)),ibag=rows('ibag',4,o=>u16(o)),pgen=rows('pgen',4,o=>[u16(o),i16(o+2),u16(o+2)]),igen=rows('igen',4,o=>[u16(o),i16(o+2),u16(o+2)]),samples=rows('shdr',46,o=>({name:text(d,o,20),start:u32(o+20),end:u32(o+24),loopStart:u32(o+28),loopEnd:u32(o+32),rate:u32(o+36),root:d.getUint8(o+40),correction:d.getInt8(o+41),type:u16(o+44)}));
 if(presets.length<2||inst.length<2||samples.length<2)bad();
 const range=(gens,id)=>{const g=gens.find(x=>x[0]===id);return g?[g[2]&255,g[2]>>8]:[0,127];};const contains=(gs,n,v)=>{const k=range(gs,43),r=range(gs,44);return n>=k[0]&&n<=k[1]&&v>=r[0]&&v<=r[1];};
 const zones=(items,bags,gens,index)=>{if(index<0||index+1>=items.length)bad();const a=items[index].bag,b=items[index+1].bag;if(a>b||b>=bags.length)bad();const z=[];for(let i=a;i<b;i++){if(bags[i]>bags[i+1]||bags[i+1]>gens.length)bad();z.push(gens.slice(bags[i],bags[i+1]));}return z;};
 const combine=(global,local)=>{const m=new Map(global.map(x=>[x[0],x]));for(const x of local)m.set(x[0],x);return [...m.values()];};
 const pick=(zones,id,n,v)=>{let global=[];const result=[];for(const z of zones){if(!z.some(g=>g[0]===id)){global=z;continue;}if(contains(global,n,v)&&contains(z,n,v))result.push(combine(global,z));}return result;};
 const cache=new WeakMap(),zoneCache=new Map();
 function findZone(program,note,velocity,drum=false){const idx=presets.findIndex((p,i)=>i<presets.length-1&&p.program===(drum?0:program)&&p.bank===(drum?128:0));if(idx<0)return null;
  for(const p of pick(zones(presets,pbag,pgen,idx),41,note,velocity))for(const i of pick(zones(inst,ibag,igen,p.find(g=>g[0]===41)[2]),53,note,velocity)){
   const sid=i.find(g=>g[0]===53)[2],s=samples[sid];if(!s||sid>=samples.length-1||s.type&0x8000||s.rate<4000||s.rate>96000)continue;
   const ig=(id,def=0)=>i.find(g=>g[0]===id)?.[1]??def,pg=id=>p.find(g=>g[0]===id)?.[1]??0,g=id=>ig(id)+pg(id);
   const start=s.start+g(0)+32768*g(4),end=s.end+g(1)+32768*g(12),ls=s.loopStart+g(2)+32768*g(45),le=s.loopEnd+g(3)+32768*g(50);if(start<0||end<=start||end>smpl[1]/2||end-start>s.rate*30)continue;
   const root=ig(58,s.root<=127?s.root:60);if(root<0||root>127)continue;
   const seconds=(id,def)=>limit(2**((ig(id,def)+pg(id))/1200),.002,8);
   return {sid,start,end,rate:s.rate,loopStart:ls,loopEnd:le,loop:((ig(54)&3)===1||(ig(54)&3)===3)&&ls>=start&&le<=end&&le-ls>2,root,cents:g(51)*100+g(52)+s.correction,attenuation:10**(-limit(g(48),0,960)/200),attack:seconds(34,-12000),decay:seconds(36,-12000),sustain:10**(-limit(g(37),0,1440)/200),release:limit(seconds(38,-4800),.03,2)};
  }return null;
 }
 function find(program,note,velocity,drum=false){const key=`${program}:${note}:${velocity}:${drum}`;if(zoneCache.has(key))return zoneCache.get(key);const z=findZone(program,note,velocity,drum);if(zoneCache.size>=4096)zoneCache.delete(zoneCache.keys().next().value);zoneCache.set(key,z);return z;}
 function audioBuffer(ctx,zone){let c=cache.get(ctx);if(!c){c=new Map();cache.set(ctx,c);}const key=`${zone.sid}:${zone.start}:${zone.end}`;if(c.has(key)){const b=c.get(key);c.delete(key);c.set(key,b);return b;}const n=zone.end-zone.start,b=ctx.createBuffer(1,n,zone.rate),out=b.getChannelData(0);for(let j=0;j<n;j++)out[j]=i16(smpl[0]+(zone.start+j)*2)/32768;c.set(key,b);let bytes=[...c.values()].reduce((sum,x)=>sum+x.length*4,0);while(bytes>16*1024*1024&&c.size>1){const first=c.keys().next().value;bytes-=c.get(first).length*4;c.delete(first);}return b;}
 return Object.freeze({programCount:presets.filter((p,i)=>i<presets.length-1&&p.bank===0).length,find,audioBuffer});
}
