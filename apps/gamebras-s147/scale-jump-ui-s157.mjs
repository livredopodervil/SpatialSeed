// Same iframe, same native session; never navigate the page on a scale jump.
const frame=document.querySelector('#view');
const natural161=new URLSearchParams(location.search).get('scaleWindow')==='1'&&new URLSearchParams(location.search).get('scaleExit')==='1';
import {updateActions163,layoutControls163} from './author-ui-s163.mjs?v=164';
const buttons={};let active=false,polling=false,available=[];
const msg=document.createElement('small');msg.style.cssText='display:block;white-space:normal;color:#e8c385';document.querySelector('#gb-actions163')?.append(msg);
const status=s=>{msg.textContent=s;};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function launch(direction,linkId=null){
 if(active)return;active=true;const api=window.gbS1?.api;let target,stage=null,committed=false,armed=false;
 try{
  target=window.gbScaleTargets159?.().find(t=>t.direction===direction&&(t.linkId??null)===linkId);if(!target||!api)throw Error('Aguarde a sala multiescala');
  window.gbScaleJumpBusy157=true;
  const native=await api.query("game.status");if(!native?.position||Math.hypot(native.position[0]-target.marker[0],native.position[2]-target.marker[2])>2.5)throw Error("Aproxime-se do objeto de escala");
  for(const b of Object.values(buttons))b.disabled=true;frame?.focus();
  if(target.window160){
   await api.execute('game.scale.window.jump.s160',target);armed=true;status('Impulso · destino residente');
   const deadline=performance.now()+15000;
   while(performance.now()<deadline){const s=await api.query('game.scale.jump.status.s157');status(`${s.phase} · ${s.scale.toFixed(3)}× · residente`);if(s.phase==='cancelado'||s.phase==='inativo')throw Error(s.reason||'Salto cancelado');if(s.phase==='transferido'){committed=true;await window.gbSyncScale160?.();status(`Nível ativo · ${target.targetId}`);return;}await sleep(60);}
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
 }finally{active=false;window.gbScaleJumpBusy157=false;for(const b of Object.values(buttons))b.disabled=false;}
};
setInterval(async()=>{if(polling)return;polling=true;try{
 layoutControls163();
 if(!active){const api=window.gbS1?.api,ts=window.gbScaleTargets159?.()??[];const state=ts.length&&api?await api.query('game.status'):null;available=state?.state==='running'&&Array.isArray(state.position)?ts.filter(t=>Math.hypot(state.position[0]-t.marker[0],state.position[2]-t.marker[2])<=2.5):[];}
 updateActions163(available,active,window.gbStreamStats?.()?.scene163,launch);
 }catch(e){if(!active){available=[];updateActions163([],false,null,launch);}}finally{polling=false;}},250);
