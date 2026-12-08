// Host-only digital tap. Float32 PCM retains all samples delivered by Web Audio.
export const outputRecorderResources=Object.freeze({worklet:"packages/acoustic-runtime/src/OutputRecorderProcessor.mjs"});
export function waveHeader(frames,sampleRate,channels=2){
 if(!Number.isInteger(frames)||frames<0||!Number.isInteger(sampleRate)||sampleRate<=0||!Number.isInteger(channels)||channels<1||channels>2||frames*channels*4>0xffffffff-48)throw Error('WAV excede os limites.');
 const bytes=frames*channels*4,buf=new ArrayBuffer(56),v=new DataView(buf),tag=(at,s)=>{for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i));};
 tag(0,'RIFF');v.setUint32(4,48+bytes,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,3,true);v.setUint16(22,channels,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*channels*4,true);v.setUint16(32,channels*4,true);v.setUint16(34,32,true);tag(36,'fact');v.setUint32(40,4,true);v.setUint32(44,frames,true);tag(48,'data');v.setUint32(52,bytes,true);return buf;
}
const littleEndian=new Uint8Array(new Uint16Array([1]).buffer)[0]===1;
function pcmBytes(data){if(littleEndian)return data;const b=new ArrayBuffer(data.length*4),v=new DataView(b);for(let i=0;i<data.length;i++)v.setFloat32(i*4,data[i],true);return b;}
const workletLoads=new WeakMap();
export function createOutputRecorder({context,output,host=globalThis,maxBytes=64*1024*1024}={}){
 if(!context||!output||!Number.isSafeInteger(maxBytes)||maxBytes<1024)throw Error('Gravador inválido.');
 let active=null,disposed=false;
 const formats=()=>({wav:!!(context.audioWorklet&&host.AudioWorkletNode),compressed:!!(host.MediaRecorder&&context.createMediaStreamDestination)});
 function detach(s){try{output.disconnect(s.node);}catch{}try{s.node.disconnect();}catch{}try{s.node.port?.close();}catch{}if(s.stream)for(const t of s.stream.getTracks())t.stop();}
 function complete(s,result,error){if(active!==s)return;active=null;detach(s);if(error)s.reject(error);else s.resolve(result);}
 function session(format){let resolve,reject;const done=new Promise((a,b)=>{resolve=a;reject=b;});done.catch(()=>{});return {format,done,resolve,reject,node:null,frames:0,chunks:[],bytes:0};}
 async function start(format='wav'){
  if(disposed||active||context.state!=='running')throw Error('Ative o áudio e conclua a gravação anterior.');
  if(!['wav','compressed'].includes(format)||!formats()[format])throw Error('Formato de gravação indisponível neste navegador.');
  const s=session(format);active=s;
  try{
   if(format==='wav'){
    if(!workletLoads.has(context))workletLoads.set(context,context.audioWorklet.addModule(new URL('../../../'+outputRecorderResources.worklet,import.meta.url)).catch(e=>{workletLoads.delete(context);throw e;}));await workletLoads.get(context);if(active!==s||disposed)throw Error('Gravação cancelada.');
    const maxFrames=Math.floor(maxBytes/8);s.node=new host.AudioWorkletNode(context,'spatialseed-output-recorder',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit',channelInterpretation:'speakers',processorOptions:{maxFrames}});
    const ready=new Promise((resolve,reject)=>{s.node.port.onmessage=e=>{const m=e.data;if(m.type==='started'){resolve();return;}if(m.type==='pcm'){if(!(m.data instanceof Float32Array)||m.data.length%2){complete(s,null,Error('Bloco PCM inválido.'));return;}s.frames+=m.data.length/2;s.chunks.push(pcmBytes(m.data));s.bytes+=m.data.byteLength;}if(m.type==='stopped'){if(m.frames!==s.frames||s.bytes>maxBytes){complete(s,null,Error('Captura PCM incompleta.'));return;}complete(s,{blob:new host.Blob([waveHeader(s.frames,context.sampleRate),...s.chunks],{type:'audio/wav'}),extension:'wav',frames:s.frames,sampleRate:context.sampleRate,reason:m.reason});}};s.node.onprocessorerror=()=>{const err=Error('Processador de gravação falhou.');reject(err);complete(s,null,err);};});
    output.connect(s.node);s.node.connect(context.destination);s.node.port.postMessage('start');await Promise.race([ready,s.done.then(()=>{throw Error('Gravação finalizada antes de iniciar.');})]);
   }else{
    s.node=context.createMediaStreamDestination();s.stream=s.node.stream;
    const types=['audio/mpeg','audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'];const mime=types.find(t=>host.MediaRecorder.isTypeSupported?.(t));
    s.media=new host.MediaRecorder(s.stream,mime?{mimeType:mime,audioBitsPerSecond:160000}:{audioBitsPerSecond:160000});
    s.media.ondataavailable=e=>{if(e.data.size){s.chunks.push(e.data);s.bytes+=e.data.size;if(s.bytes>=maxBytes&&s.media.state!=='inactive'){s.reason='limit';s.media.stop();}}};
    s.media.onerror=e=>complete(s,null,e.error??Error('Falha na codificação.'));
    s.media.onstop=()=>{const type=s.media.mimeType||s.chunks[0]?.type||'';const extension=type.includes('mpeg')?'mp3':type.includes('ogg')?'ogg':type.includes('mp4')?'m4a':type.includes('webm')?'webm':null;if(!extension){complete(s,null,Error('Codec não identificado: '+type));return;}complete(s,{blob:new host.Blob(s.chunks,{type}),extension,reason:s.reason??'user'});};
    output.connect(s.node);s.media.start(1000);
   }
   return Object.freeze({format,done:s.done});
  }catch(e){complete(s,null,e);throw e;}
 }
 function stop(){const s=active;if(!s)throw Error('Nenhuma gravação ativa.');if(s.format==='wav'){if(!s.node)throw Error('Gravador inicializando.');s.node.port.postMessage('stop');}else if(s.media?.state!=='inactive')s.media.stop();return s.done;}
 function dispose(){disposed=true;const s=active;if(s){if(s.media&&s.media.state!=='inactive')try{s.media.stop();}catch{}complete(s,null,Error('Gravação cancelada pelo encerramento do áudio.'));}}
 return Object.freeze({start,stop,dispose,formats,status:()=>({active:!!active,format:active?.format??null,bytes:active?.bytes??0,frames:active?.frames??0,maxBytes})});
}
