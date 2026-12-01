// Direct scale is independent of support; guided landing keeps its old rules.
export function freeScaleMarker180(physics){
 if(physics?.state!=='running'||!Array.isArray(physics.position)||physics.position.length!==3||!physics.position.every(Number.isFinite)||!Number.isFinite(physics.body?.bounds?.min?.[1]))return null;
 return {marker:[...physics.position],groundY:physics.body.bounds.min[1]};
}
