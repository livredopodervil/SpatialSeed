// D1.4.1: adapters to existing stage contracts, not a second runtime registry.
import {parse} from './distribution-vendor/acorn.mjs';
import {outputRecorderResources} from '../../../packages/acoustic-runtime/src/OutputRecorder.mjs';
import {defaultCharacterResources} from '../../../packages/character-animation-three/src/CharacterResources.mjs';
const W='apps/web/',P=W+'player/';
const provider='packages/character-animation-three/src/CharacterResources.mjs';
const defaultPaths=new Set(Object.values(defaultCharacterResources));
const enemyPaths=new Set(['apps/gamebras-s147/dummy-j28.json','apps/asset-lab-s116/models/3/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb']);
// Only prove direct mode for an explicit final object return, with no competing outer return.
// No execution of project programs; ambiguous programs keep the default provider.
function directLiteral(source){
 try{
  const ast=parse(source.replace(/^\s*program\b/,''),{ecmaVersion:'latest',allowReturnOutsideFunction:true,sourceType:'script'});
  const last=ast.body.at(-1),returns=[];const stack=[ast];
  while(stack.length){const n=stack.pop();if(!n||typeof n.type!=='string')continue;
   if(/Function(?:Declaration|Expression)$/.test(n.type)||n.type==='ArrowFunctionExpression')continue;
   if(n.type==='ReturnStatement')returns.push(n);
   for(const v of Object.values(n))if(Array.isArray(v))stack.push(...v);else if(v&&typeof v.type==='string')stack.push(v);
  }
  if(returns.length!==1||returns[0]!==last||last.argument?.type!=='ObjectExpression')return false;
  const props=last.argument.properties;if(props.some(p=>p.type!=='Property'||p.computed||p.kind!=='init'))return false;
  const key=p=>p.key.name??p.key.value;
  const direct=props.filter(p=>key(p)==='direct'),version=props.filter(p=>key(p)==='version');
  return direct.length===1&&direct[0].value.type==='Literal'&&direct[0].value.value===true&&version.length===1&&version[0].value.value==='spatialseed.stage-presentation/1';
 }catch{return false;}
}
export function analyzeCapabilities(stage,source){
 const context=stage?.context??{},presentation=context.presentation??{},behaviors=context.behaviors;
 // Explicit native character commands or metadata prevent the direct-mode optimization.
 const explicitCharacter=/character[.\-_]animation|characterAnimation|characterComposition|game\.start/i.test(source);
 const direct=!!stage&&directLiteral(stage.geometry)&&!behaviors&&!explicitCharacter;
 const enemy=!!(!stage||behaviors?.world?.enemy||(behaviors&& !['spatialseed.stage-behaviors/1','spatialseed.stage-behaviors/2'].includes(behaviors.version)));
 const canonical=context.canonicalAssets;
 const canonicalIds=canonical===undefined?[]:canonical?.version==='spatialseed.canonical-assets/1'&&Array.isArray(canonical.instances)&&canonical.instances.length>0&&canonical.instances.every(x=>typeof x?.asset==='string')?[...new Set(canonical.instances.map(x=>x.asset))]:null;
 // Non-stage programs have no proven media contract; keep resources conservatively.
 const instruments=!stage||presentation.stringInstrument===true||presentation.realtimeKeyboard===true||!!presentation.classicalTrack||/soundfont|\.sf[23]\b|geometric-music\.html/i.test(source);
 const requirements={defaultCharacter:!direct,enemy,canonical:!stage||/canonical-assets\.json|prepareCanonicalAssets/i.test(source)?null:canonicalIds,instruments};
 const decisions={defaultCharacter:direct?'stage-presentation/1: retorno direto literal, sem comportamentos ou comandos de personagem':'modo não direto ou indeterminado; preservar provedor',enemy:enemy?'adversário declarado ou programa indeterminado':'context.behaviors.world.enemy ausente',canonical:canonicalIds===null?'contrato indeterminado':'context.canonicalAssets.instances',instruments:instruments?'instrumentos declarados ou programa indeterminado':'painéis de instrumentos não solicitados'};
 function optionalEdge(from,to,reason){
  if(!['literal','json-resource'].includes(reason))return null;
  if(from===provider&&defaultPaths.has(to)&&!requirements.defaultCharacter)return 'character.default: '+decisions.defaultCharacter;
  if(from===W+'systems/stage-behaviors.mjs'&&enemyPaths.has(to)&&!enemy)return 'character.enemy: '+decisions.enemy;
  if(from===W+'bootstrap/createWebRuntime.js'&&to===W+'assets/demo/default-game.manifest.json')return 'Player inicia com project=new';
  if(from===P+'strings-panel.mjs'&&to===P+'geometric-music.html'&&!instruments)return 'audio.instrument: '+decisions.instruments;
  if(from===P+'bundled-instruments.mjs'&&to===W+'assets/audio/soundfonts/TimGM6mb.sf2'&&!instruments)return 'audio.instrument: '+decisions.instruments;
  return null;
 }
 return {requirements,decisions,optionalEdge,requiredResources(from){if(from==='packages/acoustic-runtime/src/OutputRecorder.mjs')return [outputRecorderResources.worklet];if(from===provider&&requirements.defaultCharacter)return [...defaultPaths];if(from===W+'systems/stage-behaviors.mjs'&&requirements.enemy)return [...enemyPaths];return [];}};
}
export function selectCanonicalCatalog(raw,ids){
 if(ids===null)return raw;
 const data=JSON.parse(raw);if(data.version!=='spatialseed.canonical-catalog/1'||!Array.isArray(data.entries))throw Error('Catálogo canônico incompatível');
 const entries=data.entries.filter(x=>ids.includes(x.id));
 if(ids.some(id=>entries.filter(x=>x.id===id).length!==1))throw Error('Identificador canônico ausente ou duplicado: '+ids.filter(id=>entries.filter(x=>x.id===id).length!==1).join(', '));
 return JSON.stringify({...data,entries});
}
