import {validateTree} from './action-tree-s164.mjs?v=167';
const leaf173=(id,label,command,disabled=false)=>({id,label,command,disabled});
const branch173=(id,label,children)=>({id,label,children});
export function buildMenu169(context={}){
 if(context.active)return [{id:'busy',label:'Salto em curso…',disabled:true}];
 const n=(id,label,op,mode)=>leaf173(id,label,{type:'native169',op,mode});
 const jump=(id,label,direction,linkId=null,disabled=false,motion174='guided')=>leaf173(id,label,{type:'jump',direction,linkId,motion174},disabled);
 const scales=[],guided=[];for(const [direction,label,guidedLabel] of [['in','Diminuir','Saltar para dentro'],['out','Crescer','Saltar para fora']]){
  const ts=(context.targets??[]).filter(t=>t.direction===direction),free=ts.find(t=>!t.linkId);
  scales.push(jump(direction,label,direction,null,!free,'local'));
  if(free?.guided180!==false&&free)guided.push(jump(direction+'guided',guidedLabel,direction));
  for(const t of ts.filter(t=>t.linkId))guided.push(jump(direction+'target'+guided.length,label+' · '+t.linkId,direction,t.linkId));
 }
 if(guided.length)scales.push(branch173('guided180','Saltos dirigidos',guided));
 const nav=branch173('nav169','Navegar',[n('follow','Personagem','camera','personagem'),n('native','Navegação SpatialSeed','camera','nativo'),n('orbit','Órbita','camera','orbita'),n('pan','Pan','camera','pan'),n('zoom','Zoom','camera','zoom')]);
 const create=branch173('create169','Criar objeto',[n('geometry','Geometrias SpatialSeed','panel','geometry-create')]);
 const edit=branch173('edit169','Editar',[n('select','Selecionar objeto','tool','select'),branch173('selection170','Seleção múltipla',[n('area','Área','hud','area'),n('brush','Pincel','hud','brush'),n('lasso','Laço','hud','lasso')]),n('move','Mover','tool','translate'),n('rotate','Girar','tool','rotate'),n('scale','Escala','tool','scale'),n('delete','Apagar objeto','delete','selection'),n('target173','Tornar alvo de escala','target','set'),n('untarget173','Retirar alvo','target','clear')]);
 const plane=branch173('plane172','Superfície / helper',[n('surface172','Superfície selecionada','drawing','surface-selection'),n('facePlane','Face selecionada','drawing','face'),n('viewPlane','Plano da vista','drawing','viewer'),n('xyPlane','Plano XY','drawing','world-xy'),n('xzPlane','Plano XZ','drawing','world-xz'),n('yzPlane','Plano YZ','drawing','world-yz'),n('helperToggle','Mostrar / ocultar helper','drawing','toggle'),n('helperMove','Mover helper','drawing','translate'),n('helperRotate','Girar helper','drawing','rotate'),n('helperDone','Concluir edição do helper','drawing','done')]);
 const distribute=branch173('distribute173','Distribuir',[n('along173','Distribuir seleção no caminho selecionado','array','selected'),n('array','Desenhar caminho com objetos selecionados','hud','array'),branch173('catalog173','Criar objetos ao longo do caminho selecionado',[n('box173','Caixas','arrayCatalog','box'),n('sphere173','Esferas','arrayCatalog','sphere'),n('cylinder173','Cilindros','arrayCatalog','cylinder')])]);
 const draw=branch173('draw169','Desenhar',[leaf173('tube167','Tubo na face',{type:'tube167'}),branch173('spatialseedDrawingJ13','SpatialSeed · desenho nativo',[n('nativeTube','Tubo nativo','hud','nativeTube'),distribute,plane])]);
 const animation=branch173('animation173','Animação',[n('animationPanel173','Painel nativo de animação','panel','animation'),n('spin173','Girar','animate','spin'),n('float173','Flutuar','animate','float'),n('pulse173','Pulsar','animate','pulse'),n('rainbow173','Cores','animate','rainbow'),n('stop173','Parar animação','animate','stop')]);
 return validateTree([...scales,nav,create,edit,draw,animation]);
}
