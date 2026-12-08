import {HARP_LIMITS,harpLengthValid} from './HarpaLimits.mjs';
// Planar acoustic adapter; native SpatialSeed matrix, bounds and expression kernels.
import {composeAffineOperations,validateAffineMatrix} from '../../math-affine/src/index.js';
import {createLocalBoundsScaleHandleSet,proportionalScaleFactor2D,scaleFactorsForAxes} from '../../math-affine/src/BoundsScale.js';
import {compileAffineProgram,evaluateAffineProgram,createAffineEvaluationContext} from '../../selection-operations/src/AffineProgram.js';
export function planarMatrix(operations){
 const m=composeAffineOperations(operations);validateAffineMatrix(m);
 if(Math.max(Math.abs(m[2]),Math.abs(m[6]),Math.abs(m[14]))>1e-8)throw Error('A transformação deve preservar o plano XY.');
 if(Math.abs(m[0]*m[5]-m[1]*m[4])<1e-8)throw Error('Transformação planar singular.');return m;
}
export function planarPoint(m,p){const x=m[0]*p.x+m[4]*p.y+m[12],y=m[1]*p.x+m[5]*p.y+m[13];if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>1e6||Math.abs(y)>1e6)throw Error('Ponto fora dos limites do projeto.');return {x,y};}
export function planarTransform({center={x:0,y:0},dx=0,dy=0,angle=0,scaleX=1,scaleY=1}={}){return planarMatrix([{type:'pivot',value:[center.x,center.y,0]},{type:'rotate',value:[0,0,angle*180/Math.PI]},{type:'scale',value:[scaleX,scaleY,1]},{type:'move',value:[dx,dy,0]}]);}
export function planarBounds(points){if(!points.length)return null;const xs=points.map(p=>p.x),ys=points.map(p=>p.y);return {min:[Math.min(...xs),Math.min(...ys),0],max:[Math.max(...xs),Math.max(...ys),0]};}
// Native corner handles plus planar edge midpoints; nonzero visual padding makes straight segments selectable.
export function planarScaleHandles(points,viewScale){const b=planarBounds(points);if(!b)return [];const pad=10/viewScale;const center0=b.min.map((v,i)=>(v+b.max[i])/2);const min=[Math.min(b.min[0],center0[0]-pad),Math.min(b.min[1],center0[1]-pad),0],max=[Math.max(b.max[0],center0[0]+pad),Math.max(b.max[1],center0[1]+pad),0];const native=createLocalBoundsScaleHandleSet({min,max,axes:{x:true,y:true,z:false}});const corners=native.handles.map(h=>({point:h.point,fixed:native.handles[h.oppositeIndex].point,axes:{x:true,y:true,z:false},kind:'corner'}));const center=min.map((v,i)=>(v+max[i])/2);return [...corners,...[0,1].flatMap(i=>[-1,1].map(sign=>{const point=[...center],fixed=[...center];point[i]=sign<0?min[i]:max[i];fixed[i]=sign<0?max[i]:min[i];return {point,fixed,axes:{x:i===0,y:i===1,z:false},kind:'edge'};}))];}
export function scaleHandleMatrix(h,q){const f=proportionalScaleFactor2D({fixed:h.fixed.slice(0,2),initial:h.point.slice(0,2),current:[q.x,q.y],minimum:.0001});const factors=scaleFactorsForAxes(f,h.axes);return planarMatrix([{type:'pivot',value:h.fixed},{type:'scale',value:factors}]);}
export function compilePlanarScript(operations){if(!Array.isArray(operations)||operations.length>64)throw Error('Use uma lista de até 64 operações afins nativas.');return compileAffineProgram(operations);}
export function evaluatePlanarScript(program,{time=0,center={x:0,y:0}}={}){const ctx=createAffineEvaluationContext({time,transform:{position:[center.x,center.y,0]}});return planarMatrix([{type:'pivot',value:[center.x,center.y,0]},...evaluateAffineProgram(program,ctx)]);}
export function transformStringMatrix(items,m){return items.map(s=>{const a=planarPoint(m,s.a),b=planarPoint(m,s.b);if(!harpLengthValid(Math.hypot(b.x-a.x,b.y-a.y)))throw Error(`Comprimento mínimo: ${HARP_LIMITS.minLength.toFixed(3)} u.`);return {...s,a,b};});}

// Compatibility export: the tonal law belongs to StringPitch.
export {semitoneScale} from './StringPitch.mjs';
