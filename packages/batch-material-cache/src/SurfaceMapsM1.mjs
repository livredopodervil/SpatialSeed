import { normalizeProceduralM2 } from "../../renderer-resource-cache/src/ProceduralTextureM2.mjs";
// SpatialSeed M1 — visual maps only; no displacement or collision changes.
const slots = Object.freeze({base:'map',alpha:'alphaMap',light:'lightMap',normal:'normalMap',bump:'bumpMap',roughness:'roughnessMap',metalness:'metalnessMap',ao:'aoMap',emissive:'emissiveMap',clearcoat:'clearcoatMap',clearcoatRoughness:'clearcoatRoughnessMap',clearcoatNormal:'clearcoatNormalMap',transmission:'transmissionMap',thickness:'thicknessMap',iridescence:'iridescenceMap',iridescenceThickness:'iridescenceThicknessMap'});
export const PHYSICAL_MAPS_M3=Object.freeze(['clearcoat','clearcoatRoughness','clearcoatNormal','transmission','thickness','iridescence','iridescenceThickness']);
const bounded=(v,lo,hi,d)=>v==null||!Number.isFinite(Number(v))?d:Math.max(lo,Math.min(hi,Number(v)));
function textureDescriptor(value, colorSpace) {
  if (value == null) return null;
  const t=typeof value==='string'?{src:value}:value;
  if(typeof t!=='object'||(!t.procedural&&(typeof t.src!=='string'||!t.src.trim())))throw new TypeError('Mapa de superfície exige src.');
  const src=t.procedural?"":t.src.trim();
  if(/^data:/i.test(src)&&!/^data:image\/(png|jpeg|webp);base64,/i.test(src))throw new TypeError('Mapa data URI inválido.');
  if(/^[a-z][a-z0-9+.-]*:/i.test(src)&&!/^https?:|^data:image\//i.test(src))throw new TypeError('Protocolo de textura não suportado.');
  const vector=(value,fallback)=>{if(value==null)return fallback;if(!Array.isArray(value)||value.length!==2||value.some(x=>!Number.isFinite(Number(x))||Math.abs(Number(x))>10000))throw new TypeError('UV inválido');return value.map(Number);};
  if(t.rotationDeg!=null&&!Number.isFinite(Number(t.rotationDeg)))throw new TypeError('Rotação UV inválida');
  return {src,...(t.procedural?{procedural:normalizeProceduralM2(t.procedural)}:{}),...(t.channel!=null?{channel:Math.trunc(bounded(t.channel,0,3,0))}:{}),colorSpace,flipY:t.flipY??true,wrap:t.wrap??'repeat',repeat:vector(t.repeat,[1,1]),offset:vector(t.offset,[0,0]),rotationDeg:t.rotationDeg??0};
}
export function normalizeSurfaceMapsM1(parameters={}) {
  const raw=parameters?.surfaceMaps;
  if(raw==null)return null;
  if(typeof raw!=='object'||Array.isArray(raw))throw new TypeError('surfaceMaps deve ser objeto.');
  const maps={};
  for(const key of Object.keys(slots))if(raw[key]!=null)maps[key]=textureDescriptor(raw[key],['base','emissive'].includes(key)?'srgb':'none');
  // Three.js tangent-space normal mapping takes precedence over bump mapping.
  if(maps.normal)delete maps.bump;
  if(!Object.keys(maps).length)return null;
  const normal=Array.isArray(raw.normalScale)?raw.normalScale:[raw.normalScale,raw.normalScale];
  return {maps,clearcoatNormalScale:[bounded(raw.clearcoatNormalScale?.[0],-4,4,1),bounded(raw.clearcoatNormalScale?.[1],-4,4,1)],alphaTest:bounded(raw.alphaTest,0,1,0),lightIntensity:bounded(raw.lightIntensity,0,20,1),normalScale:[bounded(normal[0],-4,4,1),bounded(normal[1],-4,4,1)],bumpScale:bounded(raw.bumpScale,-2,2,.04),aoIntensity:bounded(raw.aoIntensity,0,1,1),emissiveIntensity:bounded(raw.emissiveIntensity,0,20,1),emissiveColor:/^#[0-9a-f]{6}$/i.test(raw.emissiveColor??'')?raw.emissiveColor:'#ffffff'};
}
export function attachSurfaceMapsM1(record,surface,resourceCache) {
  if(!surface)return;
  const m=record.material;
  if(surface.maps.alpha){m.transparent=true;m.alphaTest=surface.alphaTest;}
  if(surface.maps.light)m.lightMapIntensity=surface.lightIntensity;
  if(surface.maps.normal)m.normalScale.set(...surface.normalScale);
  if(surface.maps.bump)m.bumpScale=surface.bumpScale;
  if(surface.maps.ao)m.aoMapIntensity=surface.aoIntensity;
  if(surface.maps.emissive){m.emissive.set(surface.emissiveColor);m.emissiveIntensity=surface.emissiveIntensity;}
  if(surface.maps.clearcoatNormal && m.clearcoatNormalScale)m.clearcoatNormalScale.set(...surface.clearcoatNormalScale);
  for(const [key,descriptor] of Object.entries(surface.maps)){
    if(PHYSICAL_MAPS_M3.includes(key) && !(slots[key] in m))throw new Error('Three.js sem suporte a '+slots[key]);
    attachTextureM1(record,slots[key],descriptor,resourceCache);
  }
}
export function attachTextureM1(record,slot,descriptor,cache) {
  const acquired=cache.acquireTexture(descriptor);
  if(!acquired)return;
  record.textureKeys.push(acquired.key);
  if(slot==='map')record.textureCacheKey=acquired.key;
  const apply=texture=>{if(texture&&!record.disposed){record.material[slot]=texture;record.material.needsUpdate=true;}};
  if(acquired.value)apply(acquired.value);
  else acquired.promise?.then(apply).catch(error=>{if(!record.disposed)console.error('Falha na textura '+slot,error);});
}
export function disposeTexturesM1(record,cache){
  record.disposed=true;
  for(const key of record.textureKeys)cache.releaseTexture(key);
  record.textureKeys.length=0;
  for(const slot of ['map',...Object.values(slots)])if(slot in record.material)record.material[slot]=null;
}
