import { materialMapsPatchM2, sameMapsM2, MAP_SLOTS } from './MaterialSurfaceMaps.mjs';
export const MATERIAL_MAP_COMMAND = 'appearance.maps.m2.set';
const LIMIT = 10000;
const NATIVE = new Set('box sphere cylinder plane mesh geometry tube lathe extrude polygon polyhedron shape buffer torus cone capsule ring circle tetrahedron octahedron dodecahedron icosahedron instance-family'.split(' '));
const key = v => JSON.stringify(v);
export function applyMaterialMapList(material, maps) {
  if (!Array.isArray(maps) || maps.length > MAP_SLOTS.length) throw Error('materialMaps deve ser uma lista de até 16 mapas.');
  return maps.reduce((m, op) => {
    if (!op || typeof op !== 'object' || !Object.hasOwn(op,'descriptor')) throw Error('Mapa exige slot e descriptor (null remove).');
    return materialMapsPatchM2(m,op.slot,op.descriptor,op.factors??{});
  },material);
}
export class MaterialMapBatch {
  constructor({sandbox, appearanceRuntime, selection, authority=()=>{}, geometryRegistry}) {
    Object.assign(this,{sandbox,appearanceRuntime,selection,authority,geometryRegistry});
  }
  resolve({id,targetIds,expandDescendants=false}={}) {
    if (typeof expandDescendants !== 'boolean') throw Error('expandDescendants deve ser booleano.');
    if (targetIds!==undefined && id!==undefined) throw Error('Use id ou targetIds, não ambos.');
    const roots = targetIds ?? (id!==undefined?[id]:this.selection().members.map(m=>m.objectId));
    if (!Array.isArray(roots)||roots.length>LIMIT||roots.some(x=>typeof x!=='string'||!x.trim())) throw Error('targetIds inválidos.');
    const rootIds=[...new Set(roots)], seen=new Set(), targets=[],ignored=[];
    const stack=rootIds.slice().reverse();
    const registered=this.geometryRegistry?.list?.()??[];
    while(stack.length){
      const objectId=stack.pop();if(seen.has(objectId))continue;seen.add(objectId);
      if(seen.size>LIMIT)throw Error('Mais de 10000 alvos; subdivida a operação.');
      const o=this.sandbox.getObject(objectId);
      if(!o)throw Error('Objeto inexistente: '+objectId);
      if(o.kind==='group'||o.instanceKind==='assembly'){
        if(expandDescendants){
          const page=this.sandbox.listObjectChildren(objectId,{offset:0,limit:LIMIT+1});
          if(page.total>LIMIT)throw Error('Grupo excede o limite; subdivida a operação.');
          stack.push(...[...page.items].reverse());
        }else ignored.push({id:objectId,reason:'grupo: habilite descendentes'});
        continue;
      }
      if(!NATIVE.has(o.kind)&&!registered.includes(o.kind)) {ignored.push({id:objectId,reason:'tipo sem suporte: '+o.kind});continue;}
      if(!o.appearanceId&&!o.material){ignored.push({id:objectId,reason:'sem material'});continue;}
      const material=this.appearanceRuntime.projectObject(o).material;
      if(!material){ignored.push({id:objectId,reason:'sem material'});continue;}
      targets.push({id:objectId,kind:o.kind,appearanceId:o.appearanceId,material});
    }
    return {rootIds,targets,ignored};
  }
  inspect(args={}) {
    const {rootIds,targets,ignored}=this.resolve(args);
    const first=targets[0]??null;
    const mixedSlots=MAP_SLOTS.filter(s=>targets.some(t=>!sameMapsM2({value:t.material.parameters?.surfaceMaps?.[s]??(s==='base'?t.material.texture:null)},{value:first?.material.parameters?.surfaceMaps?.[s]??(s==='base'?first?.material.texture:null)})));
    return {revision:this.sandbox.revision,appearanceRevision:this.appearanceRuntime.revision,rootIds,targetIds:targets.map(t=>t.id),count:targets.length,first,ignored,mixedSlots,mixedMaterial:targets.some(t=>key(t.material)!==key(first?.material))};
  }
  set(args={}) {return this.apply([args]);}
  // All operations are resolved and validated before publishing one native batch.
  apply(operations,{baseVersion}={}) {
    this.authority();
    if(!Array.isArray(operations)||!operations.length||operations.length>1000)throw Error('Lista de operações inválida.');
    if(baseVersion!==undefined&&baseVersion!==this.sandbox.revision)throw Error('Plano obsoleto; consulte novamente.');
    const revision=this.sandbox.revision, drafts=new Map(),ignored=[];
    for(const op of operations){
      if(!op||!Object.hasOwn(op,'descriptor'))throw Error('Informe descriptor (null remove).');
      if(op.expectedRevision!==undefined&&op.expectedRevision!==revision)throw Error('Cena mudou; releia os alvos.');
      if(op.expectedAppearanceRevision!==undefined&&op.expectedAppearanceRevision!==this.appearanceRuntime.revision)throw Error('Aparências mudaram; releia os alvos.');
      const result=this.resolve(op);ignored.push(...result.ignored);
      if(!result.targets.length)throw Error('Nenhuma geometria compatível selecionada.');
      if(Object.hasOwn(op,'expectedAppearanceId')&&(result.targets.length!==1||result.targets[0].appearanceId!==op.expectedAppearanceId))throw Error('Material mudou; releia a seleção.');
      for(const t of result.targets){
        const m=drafts.get(t.id)?.material??t.material;
        const material=materialMapsPatchM2(m,op.slot,op.descriptor,op.factors??{});
        drafts.set(t.id,{...t,material,original:drafts.get(t.id)?.original??t.material});
        if(drafts.size>LIMIT)throw Error('Limite total de alvos excedido.');
      }
    }
    const changes=[...drafts.values()].filter(t=>key(t.original)!==key(t.material));
    if(!changes.length)return {changed:false,targetIds:[...drafts.keys()],ignored,revision};
    const assetsBefore=this.appearanceRuntime.exportAssets();
    try{
      const updates=changes.map(t=>{
        const {appearanceId}=this.appearanceRuntime.internLegacyMaterial(t.material);
        if(!sameMapsM2(this.appearanceRuntime.legacyMaterial(appearanceId).parameters?.surfaceMaps,t.material.parameters?.surfaceMaps))throw Error('Catálogo não preservou os mapas.');
        return {id:t.id,patch:{appearanceId}};
      });
      if(this.sandbox.revision!==revision)throw Error('Cena mudou durante a preparação.');
      const changed=this.sandbox.dispatch({type:'selection.properties.set',targetIds:updates.map(u=>u.id),updates,source:'appearance.maps.m4'});
      if(!changed)throw Error('Documento recusou a alteração.');
      return {changed:true,targetIds:[...drafts.keys()],changedIds:updates.map(u=>u.id),ignored,revision:this.sandbox.revision};
    }catch(e){this.appearanceRuntime.importAssets(assetsBefore,{replace:true});throw e;}
  }
}
