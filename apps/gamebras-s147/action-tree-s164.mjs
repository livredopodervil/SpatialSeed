// Pure, recursive action descriptors. No eval; execution is delegated to the host.
const leaf=(id,label,command)=>({id,label,command});
const branch=(id,label,children)=>({id,label,children});
export function buildActionTree({targets=[],active=false,scene=null,author=false,extensions=[]}={}){
 if(active)return [ {id:'busy',label:'Salto em curso…',disabled:true} ];
 const scale=[];
 for(const [direction,label] of [['in','Diminuir'],['out','Crescer']]){
  const list=targets.filter(t=>t.direction===direction).map((t,i)=>leaf(`target-${t.linkId??t.targetId??i}`,t.linkId?String(t.linkId):label,{type:'jump',direction,linkId:t.linkId??null}));
  if(list.length===1)scale.push({...list[0],id:direction,label:label+(list[0].command.linkId?' · '+list[0].command.linkId:'')});
  else if(list.length)scale.push(branch(direction,label,list));
 }
 const tree=[...scale];
 if(author&&scene?.enabled&&scene.canEdit){
  const edit=(id,label,args)=>leaf(id,label,{type:'edit166',args:{room:scene.room,...args}});
  tree.push(branch('create166','Criar objeto',[['caixa','Caixa'],['mesa','Mesa'],['banco','Banco'],['estante','Estante'],['parede','Parede']].map(([kind,label])=>edit(kind,label,{op:'create-near',kind}))));
  tree.push(leaf('tube167','Desenhar tubo na face',{type:'tube167'}));
  const edits=[],selected=scene.selected;
  if(scene.editable?.length)edits.push(branch('select166','Selecionar',scene.editable.map(o=>edit(o.id,o.id+' · '+o.kind,{op:'select',id:o.id}))));
  if(selected){const cmd=(id,label,args)=>edit(id,label,{...args,id:selected.id,selected:true});
   const axes=['X','Y','Z'];
   edits.push(branch('move166','Mover',axes.flatMap((axis,i)=>[-1,1].map(sign=>cmd(axis+(sign<0?'minus':'plus'),axis+(sign<0?' −':' +')+' 0,2',{op:'move',delta:axes.map((_,j)=>i===j?.2*sign:0)})))));
   edits.push(branch('rotate166','Girar Y',[-45,-15,15,45].map(n=>cmd('r'+n,(n>0?'+':'')+n+'°',{op:'rotate',degrees:n}))));
   edits.push(branch('scale166','Dimensões',[cmd('allplus','Todas +10%',{op:'scale',factors:[1.1,1.1,1.1]}),cmd('allminus','Todas ÷1,1',{op:'scale',factors:[1/1.1,1/1.1,1/1.1]}),...axes.map((axis,i)=>branch('axis'+axis,axis,[-1,1].map(sign=>cmd(axis+(sign<0?'minus':'plus'),sign<0?'Reduzir':'Ampliar',{op:'scale',factors:axes.map((_,j)=>i===j?1.1**sign:1)}))))]));
   edits.push(branch('props166','Propriedades',[branch('color166','Cor',['#a78965','#78909c','#42a5f5','#35c98a','#efb34d','#eeeeee'].map((color,i)=>cmd('c'+i,['Madeira','Cinza','Azul','Verde','Âmbar','Branco'][i],{op:'color',color}))),cmd('solid','Sólido',{op:'solid',solid:true}),cmd('decor','Decorativo',{op:'solid',solid:false}),cmd('in','Vínculo dentro',{op:'link',direction:'in'}),cmd('out','Vínculo fora',{op:'link',direction:'out'}),cmd('unlink','Desvincular',{op:'unlink'}),cmd('delete','Apagar…',{op:'delete'})]));
   edits.push(edit('done166','Encerrar edição',{op:'deselect'}));
  }
  if(!edits.length)edits.push({id:'none166',label:'Aproxime-se de um objeto',disabled:true});
  tree.push(branch('edit166',selected?'Editar · '+selected.id:'Editar objeto',edits));
 }

 if(scene?.enabled){const objects=[];if(scene.held)objects.push(leaf('drop','Soltar '+scene.held,{type:'scene',args:{op:'drop'}}));else if(scene.nearby?.length)objects.push(branch('take','Pegar',scene.nearby.map(o=>leaf(String(o.id),String(o.id),{type:'scene',args:{op:'take',id:o.id}}))));if(objects.length)tree.push(branch('objects','Objetos',objects));}
 if(author)tree.push(branch('scene','Cena',[leaf('console','Editar / console',{type:'console'}),leaf('save','Salvar JSON',{type:'scene',args:{op:'save'}})]));
 tree.push(...extensions,leaf('room','Menu da sala',{type:'room'}));
 return tree;
}
export function validateTree(nodes,depth=0,stack=new Set()){
 if(!Array.isArray(nodes)||nodes.length>256||depth>32||stack.has(nodes))throw Error('Árvore de ações inválida');stack.add(nodes);const seen=new Set();
 const result=nodes.map(n=>{if(!n||typeof n.id!=='string'||!n.id||seen.has(n.id)||typeof n.label!=='string'||!n.label)throw Error('ID/rótulo inválido ou duplicado');seen.add(n.id);const out={id:n.id,label:n.label,disabled:Boolean(n.disabled)};if(n.children!==undefined){if(n.command!==undefined)throw Error('Ramo não pode executar comando');out.children=validateTree(n.children,depth+1,stack);}else if(n.command!==undefined){if(!n.command||typeof n.command.type!=='string')throw Error('Comando inválido');out.command=structuredClone(n.command);}else if(!out.disabled)throw Error('Ação sem comando');return out;});stack.delete(nodes);return result;
}
export function columnsFor(tree,path){const columns=[tree],valid=[];let list=tree;for(const id of path){const item=list.find(n=>n.id===id&&!n.disabled&&n.children?.length);if(!item)break;valid.push(id);list=item.children;columns.push(list);}return {columns,path:valid};}
