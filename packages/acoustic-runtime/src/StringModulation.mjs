// Independent modulation routing; geometry remains the tuning authority.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=v=>Number.isFinite(v)?v:0;
export const defaultStringModulation=Object.freeze({gainSource:'accel',pitchSource:'tilt',gainDepth:.35,pitchDepth:35,accelReference:7,tiltReference:25,gainTiltAxes:"x",gainAccelAxes:"x",pitchTiltAxes:"x",pitchAccelAxes:"x"});
export function modulationSignal(source,tilt,accel){const t=clamp(finite(tilt),-1,1),a=clamp(finite(accel),-1,1);return source==='tilt'?t:source==='accel'?a:source==='both'?clamp(t+a,-1,1):0;}
// Signed projection; combinations retain direction and may cancel opposing axes.
export function axisSignal(vector,axes='x',reference=1){if(typeof vector==='number')vector={x:vector};const keys=[...axes].filter(k=>'xyz'.includes(k));if(!keys.length)return 0;return clamp(keys.reduce((sum,k)=>sum+clamp(finite(vector?.[k])/reference,-1,1),0)/Math.sqrt(keys.length),-1,1);}
export function stringModulation(config,tilt,accel){const ref=Math.max(.1,finite(config.accelReference)||7),signal=kind=>modulationSignal(config[kind+'Source'],axisSignal(tilt,config[kind+'TiltAxes']),axisSignal(accel,config[kind+'AccelAxes'],ref));return {gain:config.gainSource==='off'?1:clamp(.65+clamp(finite(config.gainDepth),0,1)*signal('gain'),0,1),cents:clamp(finite(config.pitchDepth),0,1200)*signal('pitch')};}
