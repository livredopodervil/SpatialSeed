// Adaptador: nenhuma implementação matemática ou temporal duplicada.
export {compileAffineExpression, evaluateCompiledAffineExpression, compileAffineProgram, evaluateAffineProgram, createAffineEvaluationContext} from './affine-expression.mjs';
export {composeTransform, eulerQuaternion, multiplyMatrices, invertAffineMatrix, identityMatrix} from './affine-transform.mjs';
export {TemporalRuntime} from './temporal-runtime.mjs';
export {AnalyticTimeDomains} from './analytic-time-domains.mjs';
export {createOccurrenceRef, childOccurrenceRef, occurrenceRefKey} from './occurrence-ref.mjs';
export {PropertyRegistry} from './property-registry.mjs';
export {RuntimeCapabilities} from './runtime-capabilities.mjs';
