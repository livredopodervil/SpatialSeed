// Public contracts for relative spatial frames and bounded scale windows.
export { edge, enter, leave, relative, point } from "./frames.mjs";
export { ScaleWindow, frame, mapPoint, mapVector, inverse, compose, between, mapObject } from "./ScaleWindow.mjs";
export { radius167, tubeArgs167, facePoint167, validateStroke167 } from "./face-tube-math-s167.mjs";
export { scaleAccess170, freeScaleMarker170 } from "./scale-policy-s170.mjs";
export { ancestorColliders, floorSupport, safeGrowLocal, residentEdgeSpec } from "./scale-support-s161.mjs";
export { placeNear166 } from "./edit-placement-s166.mjs";
export { extent, SceneObjects163, MAX_PARTS, pieces, objectColliders, worldObject, normalize } from "./scene-objects-s163.mjs";
export { cityObjects } from "./world-package-s165.mjs";
