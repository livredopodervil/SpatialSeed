import * as THREE from "three";

export { normalizeScaleAxes, createLocalBoundsScaleHandleSet, proportionalScaleFactor2D, scaleFactorsForAxes } from "../../math-affine/src/BoundsScale.js";
const MINIMUM_SCALE = 1e-4;

export function scaleWorldTrsWithoutShear({
  matrixWorld,
  pivotWorld,
  frameQuaternion,
  factors
} = {}) {
  const matrix = matrix4(matrixWorld, "Matriz mundial");
  const pivot = new THREE.Vector3().fromArray(
    vector3(pivotWorld, "Pivô mundial")
  );
  const frame = new THREE.Quaternion().fromArray(
    quaternion(frameQuaternion, "Quaternion do frame")
  ).normalize();
  const frameInverse = frame.clone().invert();
  const scaleFactors = new THREE.Vector3().fromArray(
    vector3(factors, "Fatores de escala")
  );
  for (const component of scaleFactors.toArray()) {
    if (Math.abs(component) < MINIMUM_SCALE) {
      throw new RangeError("A escala não pode ser singular.");
    }
  }

  const position = new THREE.Vector3();
  const orientation = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  matrix.decompose(position, orientation, scale);

  position
    .sub(pivot)
    .applyQuaternion(frameInverse)
    .multiply(scaleFactors)
    .applyQuaternion(frame)
    .add(pivot);
  scale.multiply(scaleFactors);

  return Object.freeze(
    new THREE.Matrix4()
      .compose(position, orientation, scale)
      .toArray()
  );
}

function vector3(value, label) {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    !value.every(Number.isFinite)
  ) {
    throw new TypeError(`${label} deve conter três valores finitos.`);
  }
  return value.map(Number);
}

function quaternion(value, label) {
  if (
    !Array.isArray(value) ||
    value.length !== 4 ||
    !value.every(Number.isFinite)
  ) {
    throw new TypeError(`${label} deve conter quatro valores finitos.`);
  }
  return value.map(Number);
}

function matrix4(value, label) {
  if (
    !Array.isArray(value) ||
    value.length !== 16 ||
    !value.every(Number.isFinite)
  ) {
    throw new TypeError(`${label} deve conter 16 valores finitos.`);
  }
  const matrix = new THREE.Matrix4().fromArray(value);
  if (Math.abs(matrix.determinant()) <= 1e-12) {
    throw new RangeError(`${label} não pode ser singular.`);
  }
  return matrix;
}
