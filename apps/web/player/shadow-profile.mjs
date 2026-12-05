// Opt-in, temporary viewer-only profile for a scene with a real floor.
// Do not change the renderer defaults, authoring settings, or the saved document.
export function applyStageShadowProfile(renderer,profile){
 if(profile===undefined)return null;
 if(profile!=='solid-floor-local')throw Error('Perfil de sombras desconhecido');
 if(typeof renderer?.getViewerRenderSettings!=='function'||typeof renderer?.setViewerRenderSettings!=='function')return {status:'unavailable',restore(){}};
 const settings=renderer.getViewerRenderSettings(),previous={...settings.shadows};
 if(!previous.enabled)return {status:'disabled',restore(){}};
 const target={floorEnabled:false,extent:14,mapSize:Math.max(2048,previous.mapSize)};
 renderer.setViewerRenderSettings({shadows:target});let active=true;
 return {status:'applied',before:{floorEnabled:previous.floorEnabled,mapSize:previous.mapSize,extent:previous.extent,texel:2*previous.extent/previous.mapSize},after:{...target,texel:2*target.extent/target.mapSize},restore(){if(!active)return;renderer.setViewerRenderSettings({shadows:previous});active=false;}};
}
