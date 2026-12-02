import {aroundPivot,composeTransform,eulerQuaternion,multiplyMatrices,translationMatrix} from '../../../packages/math-affine/src/index.js';

// One projection sample, shared by the native visual overlay and camera adapter.
// No authoritative state or geometry mutation here.
export function readStagePoses(bindings,origins,read){
  const scalar=v=>typeof v==='string'?read(v):v;
  const vector=a=>{const v=a.map(scalar);if(!v.every(x=>Number.isFinite(x)&&Math.abs(x)<=10000))throw Error('Transformação fora dos limites');return v;};
  return bindings.map(b=>{
    const origin=origins.get(b.target);if(!origin)throw Error('Origem de vínculo indisponível');
    const translate=vector(b.translate),rotate=vector(b.rotate),scale=vector(b.scale),visible=scalar(b.visible);
    if(!scale.every(v=>v>=.001&&v<=100)||typeof visible!=='boolean')throw Error('Escala ou visibilidade inválida');
    const position=origin.map((v,i)=>v+translate[i]);
    if(!position.every(v=>Number.isFinite(v)&&Math.abs(v)<=10000))throw Error('Posição fora dos limites');
    const matrix=multiplyMatrices(translationMatrix(translate),aroundPivot(composeTransform({rotation:eulerQuaternion(rotate),scale}),origin));
    return {target:b.target,position,matrix,visible};
  });
}
