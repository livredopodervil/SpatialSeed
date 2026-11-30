// Same iframe, same native session; never navigate the page on a scale jump.
const frame=document.querySelector('#view');
const natural161=new URLSearchParams(location.search).get('scaleWindow')==='1'&&new URLSearchParams(location.search).get('scaleExit')==='1';
import {updateActions163,layoutControls163} from './author-ui-s163.mjs?v=180';
const buttons={};let active=false,polling=false,available=[];
const rates175=[.25,.5,1,2];let acceleration175=.5;
try{const saved=Number(localStorage.getItem('gb.scale.acceleration175'));if(rates175.includes(saved))acceleration175=saved;}catch{}
const speed175=document.createElement('select');speed175.id='gb-scale-acceleration175';speed175.setAttribute('aria-label','Aceleração da mudança de escala');speed175.title='Aceleração de encolher e crescer no lugar';speed175.style.cssText='max-width:120px;min-height:32px;background:#263b48;color:inherit;border:1px solid #7894a4;border-radius:5px;font:inherit';
for(const rate of rates175){const o=document.createElement('option');o.value=String(rate);o.textContent='Escala '+String(rate).replace('.',',')+'×';speed175.append(o);}speed175.value=String(acceleration175);speed175.addEventListener('change',()=>{if(active){speed175.value=String(acceleration175);return;}acceleration175=Number(speed175.value);try{localStorage.setItem('gb.scale.acceleration175',speed175.value);}catch{}});
(document.querySelector('header')??document.body).append(speed175);
const msg=document.createElement('small');msg.style.cssText='display:block;white-space:normal;color:#e8c385';document.querySelector('#gb-actions163')?.append(msg);
let hideStatus;const toast=document.createElement('div');toast.id='gb-scale-status174';toast.setAttribute('role','status');toast.style.cssText='position:fixed;top:52px;left:50%;transform:translateX(-50%);z-index:2147483000;max-width:85vw;padding:7px 12px;border:1px solid #9bb4c5;border-radius:5px;background:rgba(20,30,39,.83);color:#e7eff4;font:12px system-ui;pointer-events:none;text-align:center';toast.hidden=true;toast.style.display="none";document.body.append(toast);const status=s=>{msg.textContent=s;if(toast.textContent!==s||toast.hidden){toast.textContent=s;toast.hidden=false;}clearTimeout(hideStatus);hideStatus=setTimeout(()=>{toast.hidden=true;},active?9000:3500);};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function launch(direction,linkId=null,motion174=linkId?"guided":"local"){
 if(active)return;active=true;speed175.disabled=true;const api=window.gbS1?.api;let target,stage=null,committed=false,armed=false;
 try{
  if(!api)throw Error('Aguarde a sala multiescala');
  const domainState=await api.query('game.status');
  if(domainState.domain183){if(motion174!=='local'||linkId)throw Error('Use os portais do painel Gravidades');await api.execute('game.domains.s182',{op:'resize',direction,acceleration:acceleration175});status(direction==='in'?'Encolhendo dentro da caixa':'Crescendo dentro da caixa');return;}
  window.gbScaleJumpBusy157=true;const fresh=natural161?await api.execute('game.scale.window.status.s160',{}):null;target=(fresh?.targets??window.gbScaleTargets159?.()??[]).find(t=>t.direction===direction&&(t.linkId??null)===linkId);if(!target)throw Error('Referencial de escala indisponível');
  const native=await api.query("game.status");if(!native?.position||(!target.free170&&Math.hypot(native.position[0]-target.marker[0],native.position[2]-target.marker[2])>2.5))throw Error("Aproxime-se do objeto de escala");
  for(const b of Object.values(buttons))b.disabled=true;if(motion174!=="local")frame?.focus();
  if(target.window160){
   if(natural161&&motion174!=='local')await api.execute('game.authoring.s169',{op:'camera',mode:'personagem'});
   await api.execute('game.scale.window.jump.s160',{...target,motion174,acceleration175});armed=true;status(motion174==='local'?(direction==='in'?'Encolhendo · movimento livre':'Crescendo · movimento livre'):'Impulso · destino residente');
   const deadline=performance.now()+15000;
   while(performance.now()<deadline){const s=await api.query('game.scale.jump.status.s157');status(motion174==='local'?(s.phase==='transferido'?(direction==='in'?'Encolheu · movimento livre':'Cresceu · movimento livre'):s.phase==='escala'?`${direction==='in'?'Encolhendo':'Crescendo'} · ${s.scale.toFixed(2)}×`:(s.reason??s.phase)):`${s.phase} · ${s.scale.toFixed(3)}× · residente`);if(s.phase==='cancelado'||s.phase==='inativo')throw Error(s.reason||'Salto cancelado');if(s.phase==='transferido'){committed=true;globalThis.gbScaleLastContact180=s.contact180??null;if(s.contact180?.wasGrounded&&s.contact180.oldSupport&&!s.contact180.supportRetained)console.warn("Escala S1.80: apoio não encontrado após rebase",s.contact180);await window.gbSyncScale160?.();status(s.local174?(direction==='in'?'Encolheu · movimento livre':'Cresceu · movimento livre')+(s.reason?' · '+s.reason:''):`Nível ativo · ${target.targetId}`);return;}await sleep(60);}
   throw Error('Tempo limite do salto residente');
  }
  await api.execute('game.scale.jump.s157',target);armed=true;status('Impulso · preparando destino…');
  // Attach catch immediately; polling and native staging proceed concurrently.
  let stageError=null;const staging=window.gbStageScale158(target).then(s=>{stage=s;},e=>{stageError=e;});
  let sent=false,deadline=performance.now()+15000;
  try{
   while(performance.now()<deadline){
    if(stageError)throw stageError;
    const s=await api.query('game.scale.jump.status.s157');status(`${s.phase} · ${s.scale.toFixed(3)}×${stage?'':' · destino em preparação'}`);
    if(s.phase==='cancelado'||s.phase==='inativo')throw Error(s.reason||'Salto cancelado');
    if(['impulso','subida','descida','aterrissagem','pronto'].includes(s.phase)&&stage&&!sent){sent=true;await api.execute('game.scale.transfer.s158',{targetId:target.targetId,groundId:stage.groundId});}
    if(s.phase==='transferido'){committed=true;await window.gbCommitScale158(stage);status(`${direction==='in'?'Dentro':'Fora'} · ${target.targetId} · sessão preservada`);return;}
    await sleep(40);
   }
   throw Error('Tempo limite de transferência');
  }finally{await staging;}
 }catch(e){
  // A transfer may have completed while a query failed. Reconcile before deleting destination.
  if(armed&&!committed){try{const s=await api.query('game.scale.jump.status.s157');const final=s.phase==='transferido'?s:await api.execute('game.scale.cancel.s158',{});if(final.phase==='transferido'&&target?.window160){committed=true;await window.gbSyncScale160?.();}else if(final.phase==='transferido'&&stage){committed=true;await window.gbCommitScale158(stage);}else if(final.phase!=='cancelado'&&final.phase!=='inativo')throw Error('Cancelamento não confirmado');}catch(err){window.gbMarkScaleUncertain158?.(String(err));status('Estado incerto: '+err.message);if(stage)stage=null;}}
  if(stage&&!committed)try{await window.gbDiscardScale158(stage);}catch(err){console.error('Limpeza do destino',err);}
  globalThis.gbScaleLastError159={direction,sourceId:target?.sourceId,targetId:target?.targetId,message:String(e.message||e)};
  console.warn("Salto S1.59",globalThis.gbScaleLastError159);status(String(e.message||e));
 }finally{active=false;speed175.disabled=false;window.gbScaleJumpBusy157=false;for(const b of Object.values(buttons))b.disabled=false;}
};
setInterval(async()=>{if(polling)return;polling=true;try{
 layoutControls163();
 if(!active){const api=window.gbS1?.api,ts=window.gbScaleTargets159?.()??[];const state=api?await api.query('game.status'):null;available=state?.domain183?['in','out'].map(direction=>({direction,sourceId:state.domain183,targetId:state.domain183,free170:true})):state?.state==='running'&&Array.isArray(state.position)?ts.filter(t=>t.free170||Math.hypot(state.position[0]-t.marker[0],state.position[2]-t.marker[2])<=2.5):[];}
 updateActions163(available,active,window.gbStreamStats?.()?.scene163,launch);
 }catch(e){if(!active){available=[];updateActions163([],false,null,launch);}}finally{polling=false;}},250);

import "./regional-pilot-ui-s179.mjs";

import "./domain-ui-s186.mjs?v=191";
