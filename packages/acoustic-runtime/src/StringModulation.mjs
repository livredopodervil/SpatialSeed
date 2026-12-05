// Independent modulation routing; geometry remains the tuning authority.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=v=>Number.isFinite(v)?v:0;
export const defaultStringModulation=Object.freeze({gainSource:'accel',pitchSource:'tilt',gainDepth:.35,pitchDepth:35,accelReference:7});
export function modulationSignal(source,tilt,accel){const t=clamp(finite(tilt),-1,1),a=clamp(finite(accel),-1,1);return source==='tilt'?t:source==='accel'?a:source==='both'?clamp(t+a,-1,1):0;}
export function stringModulation(config,tilt,accel){const a=finite(accel)/Math.max(.1,finite(config.accelReference)||7);return {gain:clamp(.65+clamp(finite(config.gainDepth),0,1)*modulationSignal(config.gainSource,tilt,a),0,1),cents:clamp(finite(config.pitchDepth),0,150)*modulationSignal(config.pitchSource,tilt,a)};}
