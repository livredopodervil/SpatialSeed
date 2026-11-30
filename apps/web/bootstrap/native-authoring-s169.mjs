import {HUD170} from "./native-icons-s170.mjs";
// Use the SpatialSeed runtime's own presentation, tools, commands and history.
// This is a session adapter, not a second editor. Resident instances stay separate.
export function createNativeAuthoring169({renderer,gameRuntime,commands,cameraNavigation,meshEditor,pathSketch,planarSketch,objectPlacement,measurement,drawingTarget,toolLifecycle,readSelection=()=>({members:[]}),pathTools,scaleWindow,doc=document}){
 const allowed=new Map([
  ['navigate','navigate'],['select','select'],['translate','translate'],['rotate','rotate'],['scale','scale']]);
 let busy=false;
 const readMode=()=>cameraNavigation.set({mode:'status'}).mode;
 const assertRunning=(grounded=true)=>{const s=gameRuntime.status();if(s.state!=='running'||(grounded&&!s.grounded))throw Error('Aguarde o personagem ficar apoiado');if(doc.getElementById('gb-tube167'))throw Error('Conclua o desenho tubular antes de trocar a ferramenta');};
 function resetTools(){
  if(meshEditor.active)throw Error('Conclua ou cancele a edição de malha no SpatialSeed');
  if(pathSketch.status?.()?.drawing)throw Error('Conclua o traço em andamento antes de trocar de modo');
  for(const c of [pathSketch,planarSketch,objectPlacement,measurement]){
   const active=c?.active??c?.status?.()?.active;if(active){if(typeof c.cancel!=='function')throw Error('Conclua a ferramenta nativa ativa');c.cancel();}
  }
  toolLifecycle.cancelAction();drawingTarget.clear();commands.execute('tool.set',{mode:'navigate'});for(const id of ['close-geometry-create','close-mesh-edit','close-animation-panel'])doc.getElementById(id)?.click();doc.body.classList.remove('gb-native-tools169');
 }
 function enter(){assertRunning();if(readMode()!=='nativo')cameraNavigation.set({mode:'nativo'});}
 async function run({op,mode}={}){
  if(op==='status')return {mode:readMode()};if(busy)throw Error('Aguarde a ferramenta anterior');busy=true;
  try{
   assertRunning(op!=='camera'||mode!=='personagem');
   if(op!=='camera'&&doc.defaultView?.Event)doc.dispatchEvent(new doc.defaultView.Event('gb-reset-input172'));
   if(op==='camera'){
    if(!['personagem','orbita','pan','zoom','nativo'].includes(mode))throw Error('Câmera inválida');
    if(readMode()==='nativo'&&mode!=='nativo')resetTools();
    if(mode==='nativo'&&readMode()!=='nativo'){enter();commands.execute('tool.set',{mode:'navigate'});}else cameraNavigation.set({mode});
    return {mode:readMode()};
   }
   if(op==='tool'){
    if(!allowed.has(mode))throw Error('Ferramenta inválida');enter();
    const result=await commands.execute('tool.set',{mode:allowed.get(mode)});if(result?.reason&&result.changed===false)throw Error(result.reason);
    return {mode:'nativo',tool:mode};
   }
   const selectionIds=()=>[...new Set((readSelection()?.members??[]).map(m=>String(m.objectId)))];
   const requireSelection=()=>{const ids=selectionIds();if(!ids.length)throw Error('Selecione um objeto nativo primeiro');return ids;};
   if(op==='delete'){
    enter();if(meshEditor.active)throw Error('Conclua a edição de malha');const ids=requireSelection();scaleWindow.assertEditable173(ids);if(!doc.defaultView.confirm('Apagar '+ids.length+' objeto(s) selecionado(s)?'))return {mode:'nativo',tool:'Exclusão cancelada'};
    return {mode:'nativo',tool:'Apagar seleção',result:await commands.execute('selection.delete',{})};
   }
   if(op==='target'){
    if(mode==='clear'){scaleWindow.target173(null);return {mode:readMode(),tool:'Alvo removido'};}
    if(mode!=='set')throw Error('Operação de alvo inválida');enter();const ids=requireSelection();if(ids.length!==1)throw Error('Selecione exatamente um objeto');const result=scaleWindow.target173(ids[0]);return {mode:'nativo',tool:'Alvo · '+result.name};
   }
   if(op==='array'){
    enter();requireSelection();const b=doc.getElementById('edit-hud-array-along-path');if(!b||b.disabled)throw Error('Selecione o caminho e os objetos que serão distribuídos');b.click();return {mode:'nativo',tool:'Distribuir seleção no caminho · verifique o status nativo'};
   }
   if(op==='arrayCatalog'){
    enter();if(!['box','sphere','cylinder'].includes(mode))throw Error('Geometria inválida');const ids=requireSelection();if(ids.length!==1)throw Error('Selecione exatamente um objeto-caminho');if(!pathTools)throw Error('Serviço nativo de caminhos indisponível');const path=pathTools.inspect({kind:'path',reference:{source:'object',objectId:ids[0],extraction:'auto'}});if(!Array.isArray(path.points)||path.points.length<2)throw Error('O objeto não contém um caminho válido');const result=await commands.execute('path.array.points.create',{points:path.points,closed:!!path.closed,count:null,sourceMode:'catalog',sourceIds:[],sourceGeometry:null,geometryType:mode,spacingMode:'auto',align:true});return {mode:'nativo',tool:'Criar geometrias ao longo do caminho',result};
   }
   if(op==='animate'){
    enter();if(mode==='stop')return {mode:'nativo',tool:'Parar animação',result:await commands.execute('animation.stop',{})};if(!['spin','float','pulse','rainbow'].includes(mode))throw Error('Preset inválido');const ids=requireSelection();scaleWindow.assertEditable173(ids);return {mode:'nativo',tool:'Animação · '+mode,result:await commands.execute('animation.preset',{id:mode,targetIds:ids,targetMode:'objects',parameters:{}})};
   }
   if(op==='drawing'){
    enter();const s=()=>drawingTarget.status();const current=s();
    if(['surface-selection','face','viewer','world-xy','world-xz','world-yz'].includes(mode)){
     if(current.editing)await commands.execute('drawing.target.edit.set',{enabled:false});
     if(pathSketch.active)pathSketch.cancel();if(planarSketch.active)planarSketch.cancel();toolLifecycle.cancelAction();
     await commands.execute('drawing.target.set',{source:mode,helperVisible:true,helperGrid:true});
     if(!s().active)throw Error('Selecione o objeto ou face nativa antes de definir a superfície');
    }else if(mode==='toggle'){
     if(!current.active)throw Error('Defina primeiro a superfície ou plano de desenho');
     await commands.execute('drawing.target.helper.set',{visible:current.helperVisible===false});
    }else if(['translate','rotate','offset+','offset-'].includes(mode)){
     if(!current.active||current.type==='surface')throw Error('Escolha um plano editável: vista, XY, XZ, YZ ou face. A superfície segue o objeto.');
     if(mode.startsWith('offset')){await commands.execute('drawing.target.offset.set',{offset:Number(current.offset??0)+(mode==='offset+'?.1:-.1)});}
     else {await commands.execute('drawing.target.helper.set',{visible:true});await commands.execute('drawing.target.edit.set',{enabled:true});await commands.execute('drawing.target.gizmo.set',{mode});if(!s().editing)throw Error('O helper não entrou em edição');}
    }else if(mode==='done'){await commands.execute('drawing.target.edit.set',{enabled:false});}
    else if(mode==='clear'){if(current.editing)await commands.execute('drawing.target.edit.set',{enabled:false});await commands.execute('drawing.target.clear',{});}
    else throw Error('Operação de helper desconhecida');
    return {mode:'nativo',tool:'Helper · '+mode,drawing:s()};
   }
   if(op==='hud'){
    if(drawingTarget.status?.()?.editing)await commands.execute('drawing.target.edit.set',{enabled:false});
    if(!['area','brush','lasso','array','nativeTube','sweep','extrude','revolve'].includes(mode))throw Error('Ferramenta HUD desconhecida');
    enter();if(mode==='array'){requireSelection();await commands.execute('edit.tool.parameters.set',{toolId:'path.sketch',patch:{sourceMode:'selection'}});}const control=doc.querySelector(HUD170[mode]);if(!control||control.disabled)throw Error('Controle nativo indisponível: '+HUD170[mode]);
    control.click();await Promise.resolve();
    const active=control.getAttribute('data-active')==='true'||control.getAttribute('aria-pressed')==='true';
    const sketch=pathSketch.status?.();const expected={array:'array',nativeTube:'tube',sweep:'sweep',extrude:'extrude',revolve:'revolve'}[mode];
    if(!active&&!(expected&&sketch?.active===true&&[sketch.mode,sketch.operation,sketch.settings?.operation].includes(expected)))throw Error('HUD não confirmou ativação: '+mode+'; '+(sketch?.message??sketch?.status??''));
    return {mode:'nativo',tool:mode};
   }
   if(op==='panel'){
    if(!['geometry-create','mesh-editor','animation'].includes(mode))throw Error('Painel desconhecido');
    const control=doc.getElementById(mode);if(!control||control.disabled)throw Error('Painel nativo indisponível: '+mode);
    enter();commands.execute('tool.set',{mode:'select'});const id=mode==='geometry-create'?'geometry-create-panel':mode==='animation'?'animation-panel':'mesh-edit-panel';
    const panel=doc.getElementById(id);if(!panel)throw Error('Painel nativo ausente: '+id);
    doc.body.classList.add('gb-native-tools169');if(panel.hidden)control.click();
    if(panel.hidden)throw Error('O painel nativo não confirmou a abertura');return {mode:'nativo',panel:id};
   }
   if(op==='history'){
    if(!['undo','redo'].includes(mode))throw Error('Histórico inválido');enter();return {mode:'nativo',result:await commands.execute('history.'+mode,{})};
   }
   if(op==='frame'){
    enter();return {mode:'nativo',result:await commands.execute('viewer.camera.frame-selection',{})};
   }
   throw Error('Operação nativa desconhecida: '+op);
  }finally{busy=false;}
 }
 return {run};
}
