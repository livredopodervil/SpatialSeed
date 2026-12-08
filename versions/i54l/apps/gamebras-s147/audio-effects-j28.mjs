import {recordedDefaultsJ32} from "./audio-defaults-j32.mjs";
// RD Studio recorder retained; R8 adds non-destructive per-effect timing.
const bank=Object.freeze({jump:['Salto',.50],land:['Aterrissagem',.42],punch:['Soco',.55],hit:['Impacto',.65],scale:['Escala',.35],pickup:['Pegar / largar',.40]});
const key='gb.demo.audio.j28';
export const requestedTimingJ30=Object.freeze({offset:.43,start:.51,end:1.6});
const defaultSrc=name=>`assets/audio/j27-${name}.wav`;
const validSrc=s=>typeof s==='string'&&s.length<=640000&&/^data:audio\/(webm|ogg|wav|x-wav|mp4|mpeg|aac|m4a|x-m4a)(?:;[^,;]+)*;base64,[A-Za-z0-9+/]+={0,2}$/i.test(s);
function number(v,lo,hi,name){if(typeof v!=='number'||!Number.isFinite(v)||v<lo||v>hi)throw Error('Valor inválido: '+name);return v;}
export function validateEffectsJ28(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Banco de áudio inválido');
 const out={};for(const [name,value] of Object.entries(data)){
  if(!Object.hasOwn(bank,name))throw Error('Efeito desconhecido: '+name);
  const entry=typeof value==='string'?{src:value}:value;
  if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).some(k=>!['src','offset','start','end'].includes(k)))throw Error('Efeito inválido: '+name);
  const src=entry.src??null;if(src!==null&&!validSrc(src))throw Error('Gravação inválida ou maior que 480 kB: '+name);
  const offset=number(entry.offset??0,-2,2,'deslocamento');const start=number(entry.start??0,0,8,'início');const end=entry.end==null?null:number(entry.end,0,8,'fim');
  if(end!==null&&end<=start+Math.max(0,-offset))throw Error('O fim precisa ser posterior ao ponto de início efetivo: '+name);
  out[name]={src,offset,start,end};
 }return out;
}
export function effectConfigJ28(data={}){const valid=validateEffectsJ28(data);return {effects:Object.fromEntries(Object.entries(bank).map(([name,[,volume]])=>{const v=valid[name]??recordedDefaultsJ32[name]??{};return [name,{src:v.src??defaultSrc(name),volume,offsetSeconds:v.offset??0,startSeconds:v.start??0,endSeconds:v.end??null}];}))};}
export async function installAudioEffectsJ28(doc,api){
 if(doc.getElementById('gb-audio-j28'))return;
 const w=doc.defaultView,make=(tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;return n;};
 let data={};try{data=validateEffectsJ28(JSON.parse(w.localStorage.getItem(key)||'{}'));}catch(e){console.warn('Banco de áudio não recuperado',e);}
 const set=async next=>{next=validateEffectsJ28(next);await api.execute('game.audio.configure',effectConfigJ28(next));data=next;try{w.localStorage.setItem(key,JSON.stringify(data));return 'Salvo neste navegador.';}catch(e){return 'Ativo nesta sessão; exporte o banco para guardar. '+e.message;}};
 if(Object.keys(data).length||Object.keys(recordedDefaultsJ32).length){try{await api.execute('game.audio.configure',effectConfigJ28(data));}catch(e){console.warn('Restaurar áudio',e);}}
 const trigger=make('button','♫');trigger.id='gb-audio-j28';trigger.type='button';trigger.title='Efeitos sonoros';trigger.setAttribute('aria-label','Efeitos sonoros');
 const dialog=make('dialog');dialog.id='gb-audio-panel-j28';const head=make('header'),close=make('button','Fechar ×');head.append(make('strong','Efeitos sonoros'),close);dialog.append(head);
 const select=make('select');select.setAttribute('aria-label','Efeito');for(const [name,[label]] of Object.entries(bank)){const o=make('option',label);o.value=name;select.append(o);}dialog.append(select);
 const status=make('p');status.setAttribute('role','status');let probe=null,revision=0,duration=8,durationKnown=false;
 const row=(text,min,max,step)=>{const label=make('label'),caption=make('span',text),out=make('output'),input=make('input');input.type='range';input.min=min;input.max=max;input.step=step;input.setAttribute('aria-label',text);label.append(caption,out,input);dialog.append(label);return {input,out};};
 const offset=row('Sincronia com evento (s)',-2,2,.01),start=row('Início do recorte (s)',0,8,.005),end=row('Fim do recorte (s)',0,8,.005);
 const endOn=make('input');endOn.type='checkbox';const endLabel=make('label');endLabel.append(endOn,doc.createTextNode(' Limitar fim do efeito'));dialog.append(endLabel);
 const timeline=make('p');dialog.append(timeline,make('small','0 = evento. Valor positivo atrasa. Valor negativo avança o cursor da gravação (não prevê colisões). O recorte é não destrutivo.'));
 const form=()=>({src:data[select.value]?.src??recordedDefaultsJ32[select.value]?.src??null,offset:Number(offset.input.value),start:Number(start.input.value),end:endOn.checked?Number(end.input.value):null});
 const display=()=>{const v=form();offset.out.textContent=(v.offset>0?'+':'')+v.offset.toFixed(2);start.out.textContent=v.start.toFixed(3);end.out.textContent=endOn.checked?v.end.toFixed(3):'natural';end.input.disabled=!endOn.checked;const t=v.start+Math.max(0,-v.offset);timeline.textContent=`Início efetivo no áudio: ${t.toFixed(3)} s · início no jogo: +${Math.max(0,v.offset).toFixed(2)} s`;};
 for(const x of [offset,start,end])x.input.oninput=display;endOn.onchange=display;
 const stopProbe=()=>{if(probe){probe.pause();probe.removeAttribute('src');probe.load();probe=null;}};
 const refresh=()=>{const current=++revision;stopProbe();const v=data[select.value]??recordedDefaultsJ32[select.value]??{};duration=8;durationKnown=false;start.input.max=end.input.max='8';offset.input.value=v.offset??0;start.input.value=v.start??0;end.input.value=v.end??8;endOn.checked=v.end!=null;status.textContent=data[select.value]?.src?'Gravação personalizada.':v.src?'Gravação do autor · distribuição.':'Som original.';display();
  probe=new w.Audio();probe.preload='metadata';probe.onloadedmetadata=()=>{if(current!==revision)return;const actual=probe.duration;if(Number.isFinite(actual)&&actual>0){duration=Math.min(8,actual);durationKnown=true;start.input.max=end.input.max=String(duration);start.input.value=Math.min(v.start??0,duration);end.input.value=Math.min(v.end??duration,duration);display();}};
  probe.onerror=()=>{if(current===revision)status.textContent='Duração indisponível; ajuste os tempos manualmente.';};probe.src=v.src??new URL('../web/'+defaultSrc(select.value),import.meta.url).href;
 };select.onchange=refresh;
 const action=(label,fn)=>{const b=make('button',label);b.type='button';b.onclick=async()=>{try{await fn();}catch(e){status.textContent=e.message??String(e);}};dialog.append(b);return b;};
 action('▶ Ouvir com ajustes',async()=>{const clip=effectConfigJ28({[select.value]:form()}).effects[select.value];await api.execute('game.audio.effect.play',{name:select.value,clip});});
 action('Salvar ajustes',async()=>{status.textContent=await set({...data,[select.value]:form()});});
 const fileData=file=>new Promise((resolve,reject)=>{if(!file||file.size>480000)return reject(Error('Use um efeito com até 480 kB.'));const reader=new w.FileReader();reader.onerror=()=>reject(Error('Falha na leitura do áudio'));reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file);});
 action('● Gravar',async()=>{const name=select.value;await import('./studio-recorder-j28.js');w.StudioRecorder.open('audio',async file=>{await set({...data,[name]:{src:await fileData(file),offset:0,start:0,end:null}});if(select.value===name)refresh();status.textContent='Gravação substituída.';},{script:''});});
 action('Usar tempos indicados (+0,43 / 0,51 / 1,60 s)',async()=>{
  if(!durationKnown)throw Error('Aguarde a leitura da duração do efeito.');
  if(duration<requestedTimingJ30.end)throw Error('O efeito selecionado é curto demais. Escolha uma gravação de pelo menos 1,60 s.');
  offset.input.value=requestedTimingJ30.offset;start.input.value=requestedTimingJ30.start;end.input.value=requestedTimingJ30.end;endOn.checked=true;display();
  status.textContent=await set({...data,[select.value]:form()});
 });
 action('Zerar tempos',()=>{offset.input.value=0;start.input.value=0;end.input.value=duration;endOn.checked=false;display();});
 action('Restaurar original',async()=>{const next={...data};delete next[select.value];await set(next);refresh();});
 const download=(blob,name)=>{const url=w.URL.createObjectURL(blob),a=make('a');a.href=url;a.download=name;a.click();w.setTimeout(()=>w.URL.revokeObjectURL(url),1000);};
 action('Exportar banco',()=>download(new Blob([JSON.stringify({schema:'gamebras-audio-effects-v2',effects:{...recordedDefaultsJ32,...data}},null,2)],{type:'application/json'}),'gamebras-efeitos.json'));
 action('Importar banco',()=>file.click());const file=make('input');file.type='file';file.accept='.json,application/json';file.hidden=true;file.onchange=async()=>{try{const f=file.files?.[0];if(!f)return;if(f.size>4_000_000)throw Error('Banco muito grande');const imported=JSON.parse(await f.text());if(!['gamebras-audio-effects-v1','gamebras-audio-effects-v2'].includes(imported.schema))throw Error('Formato incompatível');await set(imported.effects);refresh();status.textContent='Banco importado.';}catch(e){status.textContent=e.message;}finally{file.value='';}};dialog.append(file,status);
 close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{revision++;stopProbe();});trigger.onclick=()=>{refresh();dialog.showModal();};
 const css=make('style');css.textContent=`#gb-audio-j28{position:fixed;left:52px;top:max(8px,env(safe-area-inset-top));z-index:2147481999;pointer-events:auto;margin:0;min-height:40px;padding:7px 12px;background:#233744e8;color:#fff;border:1px solid #8aa8b8;border-radius:7px;font:16px system-ui}#gb-audio-panel-j28{box-sizing:border-box;width:min(420px,94vw);max-height:88dvh;overflow:auto;overscroll-behavior:contain;background:#18232c;color:#fff;border:1px solid #8aa8b8;border-radius:9px;padding:12px;font:14px system-ui}#gb-audio-panel-j28 header{display:flex!important;position:sticky!important;top:0;z-index:1;align-items:center;justify-content:space-between;background:#18232c;padding:0;height:auto!important;gap:8px}#gb-audio-panel-j28 select{display:block;width:100%;padding:9px;margin-bottom:8px;color:#fff;background:#263b48}#gb-audio-panel-j28 label{display:block;margin:9px 0}#gb-audio-panel-j28 output{float:right;font-variant-numeric:tabular-nums}#gb-audio-panel-j28 input[type=range]{display:block;width:100%;touch-action:pan-y;margin:7px 0;min-height:24px}#gb-audio-panel-j28 button{min-height:38px;margin:2px}#gb-audio-panel-j28::backdrop{background:#0008}`;doc.head.append(css);doc.body.append(trigger,dialog);
}
