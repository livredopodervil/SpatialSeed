// Stage-owned generated IDs. Legacy behavior/1 remains valid.
const allowed=Object.freeze({attack:'Soco',crouch:'Agachar / levantar',seat:'Sentar / levantar',drag:'Arrastar / soltar',shrink:'Diminuir',grow:'Aumentar'});
const profiles=new Set(['demo-chair-a','demo-chair-b','demo-chair-c','demo-bench','demo-desk-a','demo-table','demo-coffee','demo-sofa']);
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const fields=(v,keys)=>record(v)&&Object.keys(v).every(k=>keys.includes(k));
const fail=m=>{throw Error('Comportamentos: '+m);};
const vec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
const name=v=>typeof v==='string'&&v.trim()&&v.length<=100;
export function normalizeStageBehaviors(value,{direct=false,controls=[]}={}){
 if(value===undefined)return null;
 if(direct)fail('ações de personagem não são admitidas no modo direto');
 const v2=value?.version==='spatialseed.stage-behaviors/2';
 if(!fields(value,v2?['version','actions','seats','world']:['version','actions','seats'])||(!v2&&value.version!=='spatialseed.stage-behaviors/1')||!Array.isArray(value.actions)||!value.actions.length||value.actions.length>(v2?6:3)||new Set(value.actions).size!==value.actions.length||value.actions.some(op=>typeof op!=='string'||!Object.hasOwn(allowed,op)||(!v2&&!['attack','crouch','seat'].includes(op))))fail('contrato inválido');
 if(controls.some(c=>value.actions.some(op=>c.id==='behavior.'+op)))fail('identificador reservado de controle');
 const seats=value.seats??[];
 if(!Array.isArray(seats)||seats.length>12||(!value.actions.includes('seat')&&seats.length)||value.actions.includes('seat')&&!seats.length)fail('assentos incompatíveis com ações');
 const seen=new Set();const specs=seats.map(s=>{if(!fields(s,['object','height','front'])||!name(s.object)||seen.has(s.object)||!Number.isFinite(s.height)||s.height<.25||s.height>2||![1,-1].includes(s.front))fail('assento inválido');seen.add(s.object);return {object:s.object,height:s.height,front:s.front};});
 if(!v2)return {actions:[...value.actions],seats:specs};
 const world=value.world;if(!fields(world,['floor','stairs','furniture','enemy'])||!name(world.floor)||!Array.isArray(world.stairs)||world.stairs.length>16||!world.stairs.every(name)||!Array.isArray(world.furniture)||world.furniture.length>24)fail('mundo inválido');
 const used=new Set([world.floor]);for(const n of world.stairs){if(used.has(n))fail('papel duplicado');used.add(n);}
 const furniture=world.furniture.map(f=>{if(!fields(f,['object','profile'])||!name(f.object)||used.has(f.object)||!profiles.has(f.profile))fail('perfil de móvel inválido');used.add(f.object);return {...f};});
 if(value.actions.includes('drag')&&!furniture.length)fail('arrastar exige móveis');
 const e=world.enemy;let enemy=null;if(e!==undefined){if(!fields(e,['object','asset','route','seat'])||!name(e.object)||used.has(e.object)||e.asset!=='gamebras.character.ual2'||!Array.isArray(e.route)||e.route.length<2||e.route.length>16||!e.route.every(p=>vec(p,2)&&p.every(v=>Math.abs(v)<=100))||(e.seat!==undefined&&!seen.has(e.seat)))fail('adversário inválido');enemy=structuredClone(e);}
 return {actions:[...value.actions],seats:specs,world:{floor:world.floor,stairs:[...world.stairs],furniture,enemy}};
}
function boxAnchor(object,solid=true){
 if(!object||object.parentId!=null||object.kind!=='box'||object.geometry?.type!=='box'||object.game?.collisionMode!==(solid?'solid':'none')||!vec(object.position,3)||!vec(object.geometry.size,3)||!vec(object.scale,3)||!vec(object.rotation,4))fail('alvo deve ser caixa '+(solid?'sólida':'não sólida')+' raiz: '+object?.name);
 const size=object.geometry.size.map((v,i)=>v*object.scale[i]);if(size.some(v=>!Number.isFinite(v)||v<=0||v>100))fail('dimensões incompatíveis: '+object.name);
 return {id:object.id,position:[...object.position],size};
}
function seatAnchor(object,s){const a=boxAnchor(object);if(object.rotation.slice(0,3).some(v=>Math.abs(v)>1e-6)||Math.abs(Math.abs(object.rotation[3])-1)>1e-6||s.height>a.size[1])fail('assento deve ser caixa sólida raiz sem rotação: '+s.object);return {...a,front:s.front,seatHeight:s.height};}
const ENEMY='apps/asset-lab-s116/models/3/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb';
const COMPOSITION='apps/gamebras-s147/dummy-j28.json';
export async function loadStageEnemy(enemy,{execute,gameRuntime,base=new URL('../../../',import.meta.url),seats=[]}){
 const src=new URL(ENEMY,base),withComposition=new URL(src);withComposition.searchParams.set('characterComposition',new URL(COMPOSITION,base).href);
 const opts={characterId:enemy.id,filename:'UAL2 Standard – adversário',bindings:{idle:'Idle_No_Loop'},visual:{fit:'height',anchor:'feet'},rootMotion:'in-place-horizontal'};
 try{
  let loaded;try{loaded=await execute('character.animation.asset.load',{...opts,src:withComposition.href});if(!loaded?.loaded)throw Error('Rig incompleto');}catch{loaded=await execute('character.animation.asset.load',{...opts,src:src.href});}
  if(!loaded?.loaded)throw Error('Rig indisponível');
  gameRuntime.setupDemoEnemyJ27({id:enemy.id,bounds:enemy.bounds,autonomous:true,seats});return {loaded:true,id:enemy.id};
 }catch(e){try{await execute('character.animation.unload',{characterId:enemy.id});}catch{}return {loaded:false,id:enemy.id,error:String(e?.message??e).slice(0,300)};}
}
export function bindStageBehaviors(spec,{objects,player,readObject,gameRuntime}){
 if(!spec)return null;
 if(!Array.isArray(objects)||!objects.some(o=>o.id===player))fail('personagem não pertence ao estágio');
 const resolve=n=>{const matches=objects.filter(o=>o.name===n&&o.id!==player);if(matches.length!==1)fail('alvo novo não é único: '+n);return matches[0];};
 const seats=spec.seats.map(s=>{const o=resolve(s.object);seatAnchor(o,s);return {id:o.id,spec:s};});
 const seatAnchors=()=>seats.map(s=>seatAnchor(readObject(s.id),s.spec));
 const actions=new Set(spec.actions);const controls=spec.actions.map(op=>({id:'behavior.'+op,label:allowed[op],action:'native'}));
 let roles=null,enemy=null,dragIds=[];
 if(spec.world){const {floor,stairs,furniture,enemy:e}=spec.world;
  const floorObject=resolve(floor),fa=boxAnchor(floorObject);if(floorObject.rotation.slice(0,3).some(v=>Math.abs(v)>1e-6))fail('piso deve ser horizontal e sem rotação');
  roles={floor:fa.id,stairs:stairs.map(n=>boxAnchor(resolve(n)).id),furniture:furniture.map(f=>({id:boxAnchor(resolve(f.object)).id,profile:f.profile}))};dragIds=roles.furniture.map(f=>f.id);
  if(e){const o=resolve(e.object),a=boxAnchor(o,false);if(Math.abs(Math.abs(o.rotation[1])-1)>1e-6||Math.abs(o.rotation[0])+Math.abs(o.rotation[2])+Math.abs(o.rotation[3])>1e-6)fail('adversário requer orientação inicial de 180 graus em Y');
   for(const p of e.route)if([0,1].some(i=>Math.abs(p[i]-fa.position[i?2:0])>fa.size[i?2:0]/2-.3))fail('rota fora do piso');
   enemy={id:o.id,bounds:{min:a.position.map((v,i)=>v-a.size[i]/2),max:a.position.map((v,i)=>v+a.size[i]/2)},route:e.route,seat:e.seat?resolve(e.seat).id:null};roles.enemy={id:enemy.id,route:enemy.route,seat:enemy.seat};}
 }
 return {controls,roles,enemy,async initialize(execute){if(!roles)return null;gameRuntime.configureStageRolesR8b2(roles);return enemy?await loadStageEnemy(enemy,{execute,gameRuntime,seats:seatAnchors()}):null;},invoke(op){if(!actions.has(op))fail('ação não declarada');const current=gameRuntime.status();if(current.state!=='running'||current.characterId!==player||current.controlMode==='direct')fail('sessão de personagem indisponível');if(op==='grow'||op==='shrink')return gameRuntime.resizeDemoJ21({direction:op==='grow'?'out':'in'});const anchors=op==='seat'?seatAnchors():op==='drag'?dragIds.map(id=>boxAnchor(readObject(id))):[];return gameRuntime.demoActionJ22({op,anchors});}};
}
