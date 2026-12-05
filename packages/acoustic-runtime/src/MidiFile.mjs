// SpatialSeed I5 — MIDI file decoding, independent of DOM, audio and simulation clocks.
// SMF format 0/1, PPQN; no external resources. All times use seconds from file start.
const fail=m=>{throw new Error(`MIDI: ${m}`);};
const check=(b,m)=>{if(!b)fail(m);};
export function parseMidiFile(input,{maxBytes=8*1024*1024,maxEvents=200000,maxTracks=128,maxSeconds=7200}={}){
 const bytes=input instanceof Uint8Array?input:input instanceof ArrayBuffer?new Uint8Array(input):null;
 check(bytes&&bytes.length<=maxBytes,'arquivo inválido ou excede limite');
 let pos=0,end=bytes.length;
 const read=()=>{check(pos<end,'arquivo truncado');return bytes[pos++];};
 const uint=n=>{let a=0;while(n--)a=a*256+read();return a;};
 const tag=()=>String.fromCharCode(read(),read(),read(),read());
 const vlq=()=>{let a=0;for(let i=0;i<4;i++){const b=read();a=a*128+(b&127);if(!(b&128))return a;}fail('VLQ excede quatro bytes');};
 const payload=n=>{check(n<=end-pos,'evento truncado');const p=pos;pos+=n;return bytes.subarray(p,pos);};
 check(tag()==='MThd','cabeçalho MThd ausente');const size=uint(4);check(size>=6&&size<=end-pos,'cabeçalho inválido');const headerEnd=pos+size;
 const format=uint(2),trackCount=uint(2),ppqn=uint(2);
 check((format===0||format===1)&&trackCount>=1&&trackCount<=maxTracks&&(format!==0||trackCount===1),'formato ou número de pistas não suportado');
 check(ppqn>0&&ppqn<32768,'divisão SMPTE ou PPQN inválido não suportado');pos=headerEnd;
 const events=[];let count=0,lastTick=0;
 for(let track=0;track<trackCount;track++){
  check(tag()==='MTrk','pista MTrk ausente');const len=uint(4);check(len<=end-pos,'pista truncada');const fileEnd=end;end=pos+len;
  let tick=0,running=0,finished=false;
  while(pos<end){
   check(++count<=maxEvents,'orçamento de eventos excedido');tick+=vlq();check(Number.isSafeInteger(tick),'tick inválido');
   let status=read(),first=null;if(status<128){check(running>=128&&running<240,'running status inválido');first=status;status=running;}
   const emit=x=>events.push({tick,track,order:count,...x});
   if(status===255){running=0;const type=read(),n=vlq(),p=payload(n);
    if(type===47){check(n===0&&pos===end,'fim de pista inválido');finished=true;break;}
    if(type===81){check(n===3,'tempo inválido');const micros=p[0]*65536+p[1]*256+p[2];check(micros>0,'tempo nulo');emit({type:'tempo',microsecondsPerQuarter:micros});}
    continue;
   }
   if(status===240||status===247){running=0;payload(vlq());continue;}
   check(status>=128&&status<240,'status não suportado');running=status;const code=status>>4,channel=status&15;
   const a=first??read();const b=code===12||code===13?null:read();check(a<128&&(b===null||b<128),'dados de canal inválidos');
   switch(code){
    case 8:case 9:emit({type:code===8||b===0?'noteOff':'noteOn',channel,note:a,velocity:b});break;
    case 10:emit({type:'polyPressure',channel,note:a,pressure:b});break;
    case 11:emit({type:'controlChange',channel,controller:a,value:b});break;
    case 12:emit({type:'programChange',channel,program:a});break;
    case 13:emit({type:'channelPressure',channel,pressure:a});break;
    case 14:emit({type:'pitchBend',channel,value:(a+b*128)-8192});break;
    default:fail('evento inválido');
   }
  }
  check(finished,'fim de pista ausente');lastTick=Math.max(lastTick,tick);end=fileEnd;
 }
 check(pos===end,'dados após última pista');
 events.sort((a,b)=>a.tick-b.tick||a.track-b.track||a.order-b.order);
 let prev=0,seconds=0,tempo=500000;const output=[];
 for(const e of events){seconds+=(e.tick-prev)*tempo/(ppqn*1e6);check(seconds<=maxSeconds,'duração excede limite');prev=e.tick;output.push({...e,seconds});if(e.type==='tempo')tempo=e.microsecondsPerQuarter;}
 const durationSeconds=seconds+(lastTick-prev)*tempo/(ppqn*1e6);check(durationSeconds<=maxSeconds,'duração excede limite');
 return {version:'spatialseed.midi-file/1',format,ppqn,trackCount,durationSeconds,events:output};
}
