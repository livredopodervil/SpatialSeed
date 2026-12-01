import { bonesOf, restOf, restoreRest, auditRig, mapClip, headAccessory } from './CharacterRig.js';
// Explicit opt-in: never affects the ordinary GLB load path.
export function compositionURL(src){
 if(!src)return null;let u;try{u=new URL(src);}catch{return null;}
 const v=u.searchParams.get('characterComposition');if(!v)return null;
 const r=new URL(v,u);if(!['http:','https:'].includes(r.protocol)||r.origin!==u.origin||r.username||r.password)throw Error('Receita de personagem deve ser da mesma origem HTTP.');return r;
}
export async function loadComposition(T,recipeURL,{load,normalize=(c)=>c,read=async u=>{const r=await fetch(u);if(!r.ok)throw Error(`Receita HTTP ${r.status}`);return r.json();}}){
 const recipe=await read(recipeURL);
 if(recipe.schema!=='gamebras-character-composition-v1'||recipe.keepRoot!==false)throw Error('Receita inválida ou root motion habilitado.');
 const base=new URL(recipe.assetBase??'./',recipeURL);
 const url=p=>{if(typeof p!=='string'||!p||p.split('/').some(s=>s==='..'||s==='.'||!s))throw Error('Caminho inválido na receita: '+p);const u=new URL(p.split('/').map(encodeURIComponent).join('/'),base);if(u.origin!==recipeURL.origin||!u.pathname.startsWith(base.pathname))throw Error('Asset fora da origem da receita.');return u.href;};
 if(base.origin!==recipeURL.origin)throw Error('Base de assets externa.');
 const body=await load(url(recipe.avatar));const root=body.scene;root.updateMatrixWorld(true);
 const target=bonesOf(root),tr=restOf(target);if(!target.get('Head')?.length)throw Error('Corpo sem osso Head.');
 const result=[],names=new Set(),audits=[];
 const fallbackMode=recipeURL.searchParams.get('fallbackTransfer')??recipe.fallbackTransferMode??'direct';
 if(!['direct','delta'].includes(fallbackMode))throw Error('Modo KinemIQ inválido.');
 for(const [path,mode,expected] of [[recipe.fallbackAnimationSource,fallbackMode,recipe.expectedClips?.fallback],[recipe.animationSource,recipe.transferMode??'direct',recipe.expectedClips?.primary]]){
  if(!['direct','delta'].includes(mode))throw Error('Modo de transferência inválido.');
  const src=await load(url(path));src.scene.updateMatrixWorld(true);const sb=bonesOf(src.scene),sr=restOf(sb),audit=auditRig(sb,target,sr,tr);
  if(audit.parent.length)throw Error('Hierarquia divergente: '+audit.parent.join(', '));
  const sourceClips=src.animations??[];if(!sourceClips.length)throw Error('Biblioteca vazia: '+path);
  if(expected&&(sourceClips.length!==expected.length||expected.some(n=>!sourceClips.some(c=>c.name===n))))throw Error('Biblioteca divergente: '+path);
  // Match the lab for UAL2. Normalize only physical locomotion source.
  const clips=path===recipe.fallbackAnimationSource?normalize(sourceClips,src.scene):sourceClips;
  for(const c of clips){
   if(names.has(c.name))throw Error('Nome de clipe duplicado: '+c.name);
   const m=mapClip(T,c,sb,target,sr,tr,{mode,keepRoot:false});
   // Do not allow incomplete rotational bindings on bones shared by both rigs.
   const required=c.tracks.filter(t=>{try{const p=T.PropertyBinding.parseTrackName(t.name);return p.propertyName==='quaternion'&&target.has(p.objectName==='bones'?p.objectIndex:p.nodeName);}catch{return false;}}).length;
   const mapped=m.clip.tracks.filter(t=>t.name.endsWith('.quaternion')).length;
   if(!mapped||mapped<required)throw Error(`Clipe incompatível: ${c.name} (${mapped}/${required} rotações)`);
   m.clip.rdStrideSpeed=Number(c.rdStrideSpeed)||0;result.push(m.clip);names.add(c.name);
  }
  audits.push({path,mode,matched:audit.matched,missing:audit.missing,axes:audit.axes.length,length:audit.length.length,clips:clips.length});
 }
 for(const n of ['Idle','Walk','Run','Jump','Fall','Land'])if(!names.has(n))throw Error('Estado obrigatório ausente: '+n);
 const head=target.get('Head')[0];
 for(const [slot,spec] of Object.entries(recipe.accessories??{})){
  if(spec.anchor!=='Head')throw Error('Âncora não suportada: '+slot);
  const g=await load(url(spec.path));const accessory=headAccessory(T,g.scene,{rigged:true});const a=spec.adjust??{};
  const vals=['x','y','z','rx','ry','rz'].map(k=>Number(a[k]??0)),scale=Number(a.s??1);if(vals.some(v=>!Number.isFinite(v))||!Number.isFinite(scale)||scale<=0)throw Error('Ajuste inválido: '+slot);
  accessory.name='Accessory:'+slot;accessory.position.set(...vals.slice(0,3));accessory.rotation.set(...vals.slice(3).map(v=>v*Math.PI/180));accessory.scale.setScalar(scale);head.add(accessory);
 }
 root.updateMatrixWorld(true);console.info('Gamebras composition',audits,'accessories',Object.keys(recipe.accessories??{}));return {...body,scene:root,animations:result,compositionRest:tr,compositionAudit:audits};
}

// Lab-equivalent playback for composed avatars; do not blend incompatible rest poses.
export function playCompositionAction(entry, action, {reset=true,loop=true,loopRepeat,loopOnce,speed=1}={}){
 const switching=entry.activeAction!==action;
 if(switching||reset){entry.mixer.stopAllAction();restoreRest(entry.compositionRest);action.reset();}
 action.enabled=true;action.paused=false;action.clampWhenFinished=!loop;
 action.setLoop(loop?loopRepeat:loopOnce,loop?Infinity:1);
 action.setEffectiveWeight(1);action.setEffectiveTimeScale(Number(speed)||1);action.play();
 entry.activeAction=action;entry.activeClip=action.getClip().name;entry.mixer.update(0);
}
