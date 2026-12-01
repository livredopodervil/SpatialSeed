// Independent world-space trajectory: preserve the original skeletal clips.
export const clamp=t=>Math.max(0,Math.min(1,t));
export const TAKEOFF=.22, TOUCHDOWN=.78;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export function progressAt(u,acceleration=.65){
 if(!Number.isFinite(u)||!Number.isFinite(acceleration)||acceleration<0||acceleration>1)throw Error('Aceleração inválida');
 u=clamp(u);
 // Constant longitudinal acceleration in normalized flight time.
 return u*(1-acceleration+acceleration*u);
}
export function jumpPose(t,from,to,{acceleration=.65,height=1.55}={}){
 if(!Number.isFinite(t)||!Number.isFinite(height)||height<0||![from.scale,to.scale].every(s=>Number.isFinite(s)&&s>0))throw Error('Parâmetros de salto inválidos');
 t=clamp(t);const u=clamp((t-TAKEOFF)/(TOUCHDOWN-TAKEOFF)),q=progressAt(u,acceleration);
 // True spatial parabola along the line joining the endpoints. Time is reparameterized.
 const feet=mix(from.feet,to.feet,q),H=height*Math.max(from.scale,to.scale),lift=4*H*q*(1-q);
 feet[1]+=lift;
 const scale=from.scale*Math.exp(Math.log(to.scale/from.scale)*q);
 const eye=mix(from.eyeOffset,to.eyeOffset,q),aim=mix(from.targetOffset,to.targetOffset,q);
 const camera=feet.map((v,i)=>v+scale*eye[i]),target=feet.map((v,i)=>v+scale*aim[i]);
 const longitudinalRate=t>=TAKEOFF&&t<TOUCHDOWN?1-acceleration+2*acceleration*u:0;
 return {feet,scale,camera,target,lift,q,longitudinalRate,phase:t<TAKEOFF?'Impulso':t<TOUCHDOWN?'Voo parabólico':'Aterrissagem'};
}
// Preserve time-based skeletal playback and short crossfades; no procedural bone poses.
export function clipWeights(t){
 t=clamp(t);const a=smooth((t-.17)/.10),b=smooth((t-.73)/.10),idleIn=1-smooth(t/.065),idleOut=smooth((t-.94)/.06);
 const idle=idleIn+idleOut,live=1-idle;
 return {idle,weights:[(1-a)*live,a*(1-b)*live,b*live],times:[clamp(t/TAKEOFF),clamp((t-TAKEOFF)/(TOUCHDOWN-TAKEOFF)),clamp((t-TOUCHDOWN)/(1-TOUCHDOWN))]};
}
