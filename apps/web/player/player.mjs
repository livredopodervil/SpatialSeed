import {createCloseGuard,createPageExitGuard} from './session-exit-guard.mjs';
import {parseSource,importEntries,readPart,writePart,MAX_FILE,MAX_ENTRIES} from './contract.mjs';
const $=id=>document.getElementById(id),entries=[];let selected=null,source='',part='package',frame=null,payload=null,launchId=0,timeout=null,audit=null,marks=[],catalogReadyMs=null,launchAt=0,loading=false,selectionGeneration=0,frameToken=0,ready=false,closing=false,bootAt=0,bootMs=null,warmAtLaunch=false,sent=false,bootTimer=null,launchHistory=[];
const say=s=>{$('status').textContent=String(s??'');$('recovery').hidden=true;};
function bootFailure(d){
 const mismatch=d.code==='PWA_BUILD_MISMATCH'||String(d.stage).includes('necessária');
 const message=mismatch?'Versões PWA incompatíveis. O ambiente foi interrompido para evitar misturar arquivos.':`Falha ao iniciar o ambiente: ${d.error??d.stage}`;
 const failure={code:mismatch?'PWA_BUILD_MISMATCH':(d.code??'BOOT_FAILED'),stage:d.stage,publishedBuild:d.publishedBuild??null,controllerBuild:d.controllerBuild??null,activeBuild:d.activeBuild??null,waitingBuild:d.waitingBuild??null,installingBuild:d.installingBuild??null,error:d.error??null,controller:d.controller??null};
 audit={schema:'spatialseed.player-audit/2',time:new Date().toISOString(),catalogReadyMs,runtimeBootMs:performance.now()-bootAt,online:navigator.onLine,marks:[...marks],runs:[...launchHistory],failure};
 $('audit').hidden=false;
 discard(message+(mismatch?`\nPublicada: ${failure.publishedBuild??'não informada'}\nCache controlador: ${failure.controllerBuild??'não informado'}${failure.error?'\nDetalhe: '+failure.error:''}\nAbra o Estúdio e use Atualizar agora. Se o problema persistir, baixe a auditoria.`:'\nBaixe a auditoria para identificar a etapa da falha.'));
 $('recovery').hidden=!mismatch;
 $('status').scrollIntoView?.({block:'nearest'});
}
function draw(){ $('entries').replaceChildren(...entries.map((e,i)=>{const b=document.createElement('button'),t=document.createElement('span'),s=document.createElement('small');b.type='button';b.setAttribute('aria-pressed',String(selected===i));t.textContent=e.title;s.textContent=e.description??'';b.append(t,s);b.onclick=()=>void select(i);return b;})); }
function sync(){source=writePart(source,part,$('source').value);return source;}
function setSource(text){source=text;part='package';$('part').value=part;$('source').value=text;}
async function select(i){const gen=++selectionGeneration,e=entries[i];selected=i;draw();$('selected').textContent=e.title;$('description').textContent=e.description??'';$('start').disabled=true;try{if(!e.source){const res=await fetch(new URL(e.path,import.meta.url));if(!res.ok)throw Error('Arquivo indisponível: '+res.status);e.source=await res.text();}if(gen!==selectionGeneration)return;parseSource(e.source);setSource(e.source);$('start').disabled=false;say('');}catch(err){if(gen===selectionGeneration)say(err.message);}}
$('part').onchange=()=>{const next=$('part').value;try{sync();const value=readPart(source,next);part=next;$('source').value=value;}catch(e){$('part').value=part;say(e.message);}};
$('new').onclick=()=>{++selectionGeneration;selected=null;draw();setSource('program\nconst shape = spatial.create("box", {name:"Exemplo",position:[0,1,0],size:[2,2,2],color:"#63b9a9"});\n');$('selected').textContent='Programa novo';$('description').textContent='Código executado pelo Worker SES, em uma cena temporária.';$('editor').open=true;$('start').disabled=false;$('source').focus();};
$('import').onclick=()=>$('file').click();$('file').onchange=async()=>{try{const files=[...$('file').files];if(files.length>MAX_ENTRIES)throw Error('Selecione até 32 arquivos.');const added=[];for(const f of files){if(f.size>MAX_FILE)throw Error(f.name+': arquivo acima de 2 MB.');if(/\.zip$/i.test(f.name)||f.type==='application/zip'){const {importZip}=await import('./zip-import.mjs');added.push(...await importZip(await f.arrayBuffer()));}else added.push(...importEntries(await f.text(),f.name));}if(added.length>MAX_ENTRIES)throw Error('Até 32 entradas por importação.');if(added.length){const i=entries.length;entries.push(...added);await select(i);}}catch(e){say(e.message);}finally{$('file').value='';}};
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('save').onclick=()=>{try{const text=sync(),p=parseSource(text);download(text,p.kind==='stage'?'experiencia.stage.json':'experiencia.ss',p.kind==='stage'?'application/json':'text/plain');}catch(e){say(e.message);}};
// D1.2:BEGIN
$('exportProject').onclick=async()=>{try{if($('start').disabled)throw Error('Aguarde a seleção do projeto.');const text=sync();parseSource(text);const entry=entries[selected];const {openDistribution}=await import('./distribution-export.mjs?build=d1.3');await openDistribution({title:entry?.title??'Projeto SpatialSeed',path:entry?.path??null,source:text});}catch(e){say(e.message);}};
// D1.2:END
// A resident frame owns one ephemeral runtime. Each launch has its own run ID.
const navigationGuard=createPageExitGuard({host:window,doc:document});
const closeGuard=createCloseGuard({host:window,onExit:()=>{
 if(closing)return;
 if(loading){discard('Execução cancelada.');return;}
 if(frame&&sent&&!$('experience').hidden)frame.contentWindow.postMessage({type:'spatialseed.player.requestExit',token:String(frameToken),runId:String(launchId)},location.origin);
}});
function showLibrary(message=''){closeGuard.disarm();navigationGuard.disarm();if(timeout)clearTimeout(timeout);timeout=null;loading=false;closing=false;sent=false;payload=null;$('experience').hidden=true;$('library').hidden=false;$('loading').hidden=false;$('start').disabled=false;say(message);$('start').focus({preventScroll:true});}
function discard(message=''){if(bootTimer)clearTimeout(bootTimer);bootTimer=null;const old=frame;frame=null;ready=false;if(old){try{old.contentWindow.__SPATIAL_SEED__?.dispose();}catch{}old.remove();}showLibrary(message);}
function warm(){if(frame)return;ready=false;marks=[];bootMs=null;bootAt=performance.now();const token=String(++frameToken);frame=document.createElement('iframe');frame.title='Experiência SpatialSeed';frame.allow="autoplay; fullscreen; accelerometer 'self'; gyroscope 'self'";const url=new URL('../',location.href);url.searchParams.set('playerFrame','1');if(new URLSearchParams(location.search).get('geometricAudio')==='0')url.searchParams.set('geometricAudio','0');url.searchParams.set('profile','runtime');url.searchParams.set('project','new');url.searchParams.set('viewer','authority');url.searchParams.set('launchToken',token);frame.src=url.href;$('frameHost').replaceChildren(frame);bootTimer=setTimeout(()=>discard('Tempo limite de inicialização do runtime.'),90000);}
function sendLaunch(){if(!ready||!loading||sent||!payload)return;sent=true;frame.contentWindow.postMessage({type:'spatialseed.player.launch',token:String(frameToken),runId:String(launchId),payload},location.origin);}
$('cancel').onclick=()=>discard('Execução cancelada.');
$('start').onclick=()=>{if(loading||closing||!$('experience').hidden)return;try{payload=parseSource(sync());loading=true;sent=false;launchAt=performance.now();++launchId;warmAtLaunch=ready;warm();$('library').hidden=true;$('experience').hidden=false;navigationGuard.arm();closeGuard.arm();$('loading').hidden=false;$('loadingText').textContent=ready?'Preparando experiência…':'Carregando ambiente…';timeout=setTimeout(()=>discard('Tempo limite de preparação. A sessão foi descartada.'),90000);sendLaunch();}catch(e){discard(e.message);}};
window.addEventListener('message',e=>{if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow)return;const d=e.data;if(d?.type==='spatialseed.boot'){if(marks.length<64)marks.push({stage:d.stage,ms:d.ms,elapsedMs:performance.now()-bootAt});if(loading)$('loadingText').textContent=String(d.stage);if(d.code==='PWA_BUILD_MISMATCH'||d.percent===0||String(d.stage).includes('necessária'))bootFailure(d);return;}if(d?.token!==String(frameToken))return;
 if(d.type==='spatialseed.player.ready'){if(bootTimer)clearTimeout(bootTimer);bootTimer=null;ready=true;bootMs=performance.now()-bootAt;sendLaunch();return;}
 if(d.runId!==String(launchId)||!sent)return;
 if(d.type==='spatialseed.player.running'){if(timeout)clearTimeout(timeout);timeout=null;loading=false;$('loading').hidden=true;const run={runId:launchId,mode:warmAtLaunch?'warm':'cold',launchToPreparedMs:performance.now()-launchAt,frame:d.audit};launchHistory.push(run);if(launchHistory.length>20)launchHistory.shift();audit={schema:'spatialseed.player-audit/2',time:new Date().toISOString(),catalogReadyMs,runtimeBootMs:bootMs,online:navigator.onLine,marks:[...marks],runs:[...launchHistory]};$('audit').hidden=false;}
 if(d.type==='spatialseed.player.closing'){closing=true;$('loading').hidden=false;$('loadingText').textContent='Encerrando experiência…';timeout=setTimeout(()=>discard('Limite de tempo na limpeza; runtime descartado.'),15000);}
 if(d.type==='spatialseed.player.exit'){if(audit&&launchHistory.length){launchHistory.at(-1).cleanupMs=d.cleanupMs;launchHistory.at(-1).inputAtExit=d.input??null;launchHistory.at(-1).realtimeAudioAtExit=d.realtimeAudio??null;launchHistory.at(-1).schedulerAtExit=d.scheduler??null;launchHistory.at(-1).stageTimingAtExit=d.stageTiming??null;}showLibrary(d.message??'');}
 if(d.type==='spatialseed.player.error'){
  const failure={code:'EXPERIENCE_FAILED',runId:launchId,stage:d.phase??'unknown',experience:d.experienceTitle??entries[selected]?.title??null,error:String(d.message),errorName:d.errorName??null,elapsedMs:d.elapsedMs??null};
  audit={schema:'spatialseed.player-audit/2',time:new Date().toISOString(),catalogReadyMs,runtimeBootMs:bootMs,online:navigator.onLine,marks:[...marks],runs:[...launchHistory],failure};$('audit').hidden=false;discard('Falha na experiência ('+failure.stage+'): '+failure.error+' — baixe a auditoria.');
 }
});
$('audit').onclick=()=>{if(audit)download(JSON.stringify(audit,null,2),'spatialseed-player-audit-'+Date.now()+'.json','application/json');};
try{const response=await fetch(new URL('./catalog.json',import.meta.url));if(!response.ok)throw Error('Catálogo indisponível');const c=await response.json();if(c.version!=='spatialseed.player-index/1'||!Array.isArray(c.entries))throw Error('Catálogo inválido');entries.push(...c.entries);draw();catalogReadyMs=performance.now();if(entries.length)await select(0);}catch(e){say(e.message+' — importe um arquivo ou escreva código.');}

// Warm only after the catalog has been rendered; never block its initial display.
setTimeout(()=>{if(!frame&&!loading)warm();},300);
