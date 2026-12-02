export const DEMO_ID='demo:estacao';
export const demoRoom=()=>({id:DEMO_ID,title:'Estação · Demo 0.1',source:'Gamebras · cenário independente',width:18,depth:12,links:[]});
let recipePromise;
export function demoRecipe(){return recipePromise??=fetch(new URL('./demo-estacao-j21.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Receita da demo: '+r.status);return r.json()});}
export function buildDemo(project,recipe){
 const p=structuredClone(project),os=p.scene.objects,avatar=os.find(o=>o.id==='medico');
 if(!avatar||!Number.isFinite(avatar.scale?.[1])||avatar.scale[1]<=0)throw Error('Personagem canônico ausente');
 avatar.position=[0,avatar.scale[1]/2,3.8];avatar.parentId=null;
 // Clone the same canonical prototypes used by rooms.mjs and window-app-s160.mjs.
 const floor=os.find(o=>o.id.startsWith('floor-')&&!o.id.includes('ms-preview'));
 const wall=os.find(o=>o.id.startsWith('wall-')&&!o.id.includes('ms-preview'));
 for(const o of [floor,wall])if(!o||o.kind!=='box'||!o.appearanceId)throw Error('Protótipo canônico de piso/parede sem aparência');
 const box=(id,name,position,size,color,angle=0)=>{
  const source=id==='floor-demo'?floor:wall;
  return {...structuredClone(source),id,name,parentId:null,geometry:{type:'box',size:[1,1,1],segments:[1,1,1]},position,scale:size,rotation:[0,Math.sin(angle/2),0,Math.cos(angle/2)],appearanceBinding:{...source.appearanceBinding,version:'appearance-binding-v1',colorMode:'uniform',uniformColor:color,tint:'#ffffff',opacityMultiplier:1,materialMode:'inherit'},game:{collisionMode:'solid'}};
 };
 const parts=[avatar,box('floor-demo','Piso', [0,-.12,0],[18,.24,12],'#b9c2c6'),
 box('wall-demo-back','Parede norte',[0,1.5,-5.9],[18,3,.2],'#8da6b0'),
 box('wall-demo-west','Parede oeste',[-8.9,1.5,0],[.2,3,12],'#afbcc1'),
 box('wall-demo-east','Parede leste',[8.9,1.5,0],[.2,3,12],'#afbcc1'),
 box('wall-demo-front','Limite sul',[0,1.4,5.9],[18,2.8,.2],'#8398a1'),
 // Low central obstacle course, separate from the two furnished zones.
 box('demo-step1','Degrau 1',[0,.15,-.2],[1.5,.3,1.2],'#557d89'),
 box('demo-step2','Degrau 2',[0,.3,-1.5],[1.5,.6,1.2],'#557d89'),
 box('demo-platform','Plataforma',[0,.45,-3.1],[2.6,.9,1.8],'#42636e')];
 for(const a of recipe){const o=box(a.id,a.name,[a.position[0],a.position[1]+a.size[1]/2,a.position[2]],a.size,a.pickable?'#b96248':'#b9ad94',a.yaw);if(a.pickable)o.game={collisionMode:'none'};parts.push(o);}
 const enemy=box("demo-enemy","Adversário",[2,.9,1.8],[.52,1.8,.48],"#9b5550",Math.PI);enemy.game={collisionMode:"none"};parts.push(enemy);
 if(new Set(parts.map(o=>o.id)).size!==parts.length)throw Error('ID duplicado na demo');p.scene.objects=parts;if(p.scene.defaultCameraId&&!parts.some(o=>o.id===p.scene.defaultCameraId&&o.kind==='camera'))delete p.scene.defaultCameraId;return p;
}
export async function attachDemoAssets(api,log,project,{noEnemy=false}={}){
 const recipe=await demoRecipe(),objects=new Map(project.scene.objects.map(o=>[o.id,o]));let success=0,failed=0;
 for(const a of recipe){const o=objects.get(a.id);if(!o)continue;try{const size=o.scale;await api.execute('asset.visual.attach',{objectId:a.id,src:new URL('../../'+a.src,import.meta.url).href,size,base:-size[1]/2,fit:'contain'});success++;}catch(e){failed++;log('Asset demo '+a.name,String(e));}}
 log('Demo · mobiliário',`${success} modelos · ${failed} falhas (proxies preservados)`);
 await api.execute('game.demo.refresh.j27',{});
 if(noEnemy)return;
 const dummy='apps/asset-lab-s116/models/3/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb';
 const url=new URL('../../'+dummy,import.meta.url);url.searchParams.set('characterComposition',new URL('./dummy-j28.json',import.meta.url).href);
 const opts={characterId:'demo-enemy',filename:'UAL2 Standard – adversário',bindings:{idle:'Idle_No_Loop'},visual:{fit:'height',anchor:'feet'},rootMotion:'in-place-horizontal'};
 let npc;try{npc=await api.execute('character.animation.asset.load',{...opts,src:url.href});if(!npc?.loaded)throw Error('Rig incompleto');}catch(e){log('Dummy · fallback UAL2',String(e));npc=await api.execute('character.animation.asset.load',{...opts,src:new URL('../../'+dummy,import.meta.url).href});}
 if(!npc?.loaded)throw Error('Rig do adversário indisponível');
 await api.execute('game.demo.enemy.j27',{autonomous:true,seats:recipe.filter(x=>x.seat).map(x=>({id:x.id,...x.seat}))});log('Demo · adversário','3 pontos de energia · patrulha · recuperação');
}
