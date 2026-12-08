// Touch entry or a new passage through the center line, even inside a thick string.
// Exact finite-segment distance + a Schmitt dead band: stationary jitter is not a pluck.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function distance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);}
function nearSegments(a,b,c,d,tol){if(Math.max(a.x,b.x)+tol<Math.min(c.x,d.x)||Math.max(c.x,d.x)+tol<Math.min(a.x,b.x)||Math.max(a.y,b.y)+tol<Math.min(c.y,d.y)||Math.max(c.y,d.y)+tol<Math.min(a.y,b.y))return false;const u=cross(a,b,c),v=cross(a,b,d),w=cross(c,d,a),z=cross(c,d,b);if(u*v<0&&w*z<0)return true;return Math.min(distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b))<=tol;}
export function stringContact(previous,current,a,b,tolerance,state){
 const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)||1;
 const dead=Math.min(tolerance*.45,2),d=(dx*(current.y-a.y)-dy*(current.x-a.x))/length,side=d>dead?1:d< -dead?-1:0;
 const near=distance(current,a,b)<=tolerance,crosses=nearSegments(previous,current,a,b,tolerance);
 const old=state??{near:false,side:0};
 const hit=(!old.near&&crosses)||(old.near&&side&&old.side&&side!==old.side&&crosses);
 return {hit:!!hit,state:{near,side:side||old.side||0}};
}
