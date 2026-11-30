export const LAND_SECONDS=.16;
export const FIRST_PERSON_DISTANCE=.12;
export function scaledExit190(p,center,ratio,bounds){
 if(!(ratio>0)||!Number.isFinite(ratio))throw Error('Escala exterior inválida');
 const next={...p,halfExtents:p.halfExtents.map(x=>x*ratio),centerOffset:p.centerOffset.map(x=>x*ratio)};
 const b=bounds(next),c=b.min.map((x,i)=>(x+b.max[i])/2);
 next.position=p.position.map((x,i)=>x+center[i]-c[i]);return next;
}
export function motion190(motion,scale){const s=Math.max(1e-9,scale);return {...motion,horizontalSpeed:motion.horizontalSpeed/s,verticalSpeed:motion.verticalSpeed/s};}
export function exteriorConfig190(config,s){return s===1?config:{...config,walkSpeed:config.walkSpeed*s,groundAcceleration:config.groundAcceleration*s,airAcceleration:config.airAcceleration*s,groundFriction:config.groundFriction*s,jumpSpeed:config.jumpSpeed*Math.sqrt(s),collisionSkin:config.collisionSkin*s,groundProbe:config.groundProbe*s,stepHeight:config.stepHeight*s,groundSnapDistance:config.groundSnapDistance*s};}
export function zoom190(distance,factor){return Math.max(.02,Math.min(1200,distance*factor));}
export function firstPerson190(distance){return distance<=FIRST_PERSON_DISTANCE;}
