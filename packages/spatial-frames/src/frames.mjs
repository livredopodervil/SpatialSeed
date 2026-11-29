import {composeTransform,multiplyMatrices,invertAffineMatrix,identityMatrix} from '../../math-affine/src/index.js';
export function point(m,p){return [0,1,2].map(i=>m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2]+m[i+12]);}
// Each edge maps child-local coordinates into its parent. Never accumulate global scale.
export function edge({position=[0,0,0],rotation=[0,0,0,1],scale=1}={}){
 if(!Number.isFinite(scale)||scale<1e-4||scale>1e4)throw Error('Invalid relative scale');
 return composeTransform({position,rotation,scale:[scale,scale,scale]});
}
export function enter(childToParent,parentPoint){return point(invertAffineMatrix(childToParent,{epsilon:1e-15}),parentPoint);}
export function leave(childToParent,childPoint){return point(childToParent,childPoint);}
export function relative(edges){return edges.reduce((m,e)=>multiplyMatrices(m,e),identityMatrix());}
