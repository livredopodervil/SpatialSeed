// Shared bootstrap readiness contract and compact local controls for the independent demo.
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export function avatarReadyJ21(s){
 const a=s?.skeletalAnimation,v=s?.visualScale187;
 return s?.state==='running'&&s.characterId==='medico'&&s.grounded===true&&a?.loaded===true&&a.active===true&&a.backend?.loaded===true&&a.backend.active===true&&a.activeState==='idle'&&String(a.activeClip).toLowerCase()==='idle'&&v?.attached===true&&v.active===true;
}
export async function waitAvatarJ21(api,{attempts=150,pause=sleep}={}){
 let consecutive=0;
 for(let i=0;i<attempts;i++){
  const s=await api.query('game.status');
  if(avatarReadyJ21(s)){if(++consecutive>=2)return s;}else consecutive=0;
  await pause(100);
 }
 throw Error('Rig, apoio ou pose Idle não confirmados. Controles continuam bloqueados.');
}
export function installDemoControlsJ21(doc,api){
 if(doc.getElementById('gb-demo-local-j21'))return;
 const el=doc.createElement('div');el.id='gb-demo-local-j21';el.style.cssText='position:fixed;right:8px;top:52px;z-index:30;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;max-width:min(310px,80vw);pointer-events:auto;background:#18232ce0;border-radius:7px;padding:4px;color:white;font:12px system-ui';
 const style=doc.createElement('style');style.textContent='body.ss-game-mode > #gb-demo-local-j21{display:flex!important}#gb-demo-local-j21 button{min-height:36px;padding:5px 8px;touch-action:manipulation}';doc.head.append(style);
 const msg=doc.createElement('small');msg.style.cssText='flex:0 0 100%;text-align:right;max-width:100%;overflow-wrap:anywhere';msg.textContent='Escala corporal 1×';
 let busy=false;const buttons=[];
 const add=(label,fn)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;buttons.push(b);b.onclick=async()=>{if(busy)return;busy=true;buttons.forEach(x=>x.disabled=true);try{msg.textContent=await fn();}catch(e){msg.textContent=e.message||String(e);}finally{busy=false;buttons.forEach(x=>x.disabled=false);}};el.append(b);};
 for(const [direction,label] of [['in','− Encolher'],['out','+ Crescer']])add(label,async()=>{const r=await api.execute('game.demo.resize.j21',{direction});return 'Escala corporal '+r.bodyScale+'×';});
 add('Sit · prévia',async()=>{await api.execute('character.animation.play',{characterId:'medico',clip:'Sit',previewAtRest:true,loop:false});return 'Pose visual; sem vínculo a móvel. Ande para cancelar.';});
 add('Idle',async()=>{await api.execute('character.animation.play',{characterId:'medico',cancelPreview:true});return 'Animação automática';});
 el.append(msg);doc.body.append(el);
}
