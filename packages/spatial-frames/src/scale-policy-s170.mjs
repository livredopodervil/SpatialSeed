// Spatial policy is deliberately independent of UI and physics.
export const DEFAULT_SCALE_ACCESS170=Object.freeze({in:true,out:true,requireLink:false});
export function scaleAccess170(direction,policy=DEFAULT_SCALE_ACCESS170){return ['in','out'].includes(direction)&&policy[direction]===true;}
export function freeScaleMarker170(physics){
 if(!physics?.grounded||physics.state!=='running'||!Array.isArray(physics.position)||physics.position.length!==3||!physics.position.every(Number.isFinite)||!Number.isFinite(physics.body?.bounds?.min?.[1]))return null;
 return {marker:[...physics.position],groundY:physics.body.bounds.min[1]};
}
