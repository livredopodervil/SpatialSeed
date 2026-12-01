import {
  invertAffineMatrix
} from "../../math-affine/src/index.js?build=20260812-0054l";

const EPSILON = 1e-9;
const MIN_BROAD_HALF_THICKNESS = 1e-6;
const TRIANGLE_BLOCK_SIZE = 32;
const normalizedWorlds = new WeakSet();
const worldBroadPhaseJ14a = new WeakMap();
// Shared key across build-query aliases of this module. Arrays and groups stay immutable.
const partitionKeyJ30 = Symbol.for("gamebras.collision.partition.j30");
let indexBuildsJ30=0;
export function collisionIndexBuildsJ30(){return indexBuildsJ30;}
export function composeCollisionWorldJ30(base, dynamic){
  const fixed=normalizeCollisionWorld(base), moving=normalizeCollisionWorld(dynamic);
  if(!moving.length)return fixed;
  const result=[...fixed,...moving];
  Object.defineProperty(result,partitionKeyJ30,{value:Object.freeze([fixed,moving])});
  Object.freeze(result);normalizedWorlds.add(result);return result;
}
// Index immutable collider records lazily. No culling by level or size.
// A world shared across ES module build aliases is already normalized.
function worldCandidatesJ14a(world, bounds, padding=0) {
  const groups=world[partitionKeyJ30];
  if(groups){
    // Static BVH survives pose changes. Dynamic records are few and are filtered
    // directly, preserving order and exact narrow phase / first-contact semantics.
    const [fixed,moving]=groups;
    const overlap=b=>[0,1,2].every(i=>bounds.max[i]+padding>=b.min[i]&&bounds.min[i]-padding<=b.max[i]);
    return [...worldCandidatesJ14a(fixed,bounds,padding),...moving.filter(c=>overlap(c.broadBounds))];
  }
  if (world.length < 48) return world;
  let cache = worldBroadPhaseJ14a.get(world);
  if (!cache) {cache={queries:0,tree:null};worldBroadPhaseJ14a.set(world,cache);}
  if (!cache.tree && ++cache.queries < 3) return world;
  if (!cache.tree) {cache.tree=buildBlockHierarchy(world.map(c=>({bounds:c.broadBounds})));indexBuildsJ30++;}
  const intersects=b=>[0,1,2].every(i=>bounds.max[i]+padding>=b.min[i]&&bounds.min[i]-padding<=b.max[i]);
  const stack=[cache.tree],indices=[];
  while(stack.length){const node=stack.pop();if(!intersects(node.bounds))continue;
    if(node.indices){for(const i of node.indices)if(intersects(world[i].broadBounds))indices.push(i);}
    else stack.push(node.left,node.right);
  }
  // Preserve the exact old ordering and first-contact/tie semantics.
  indices.sort((a,b)=>a-b);return indices.map(i=>world[i]);
}
function segmentBoundsJ14a(a,b){return {min:a.map((v,i)=>Math.min(v,b[i])),max:a.map((v,i)=>Math.max(v,b[i]))};}
const localBoxFrames = new WeakMap();
const boxRayFramesJ13d = new WeakMap();

/**
 * CollisionWorld v3
 *
 * Contract:
 * - broadBounds are world-space AABBs used only for broad phase.
 * - local-box is reserved for actual boxes.
 * - sphere is reserved for actual spheres under rigid/uniform-scale transforms.
 * - triangle-mesh represents the final tessellated render geometry for every
 *   other solid. Its parts keep local triangles plus a local->world matrix.
 *
 * This module deliberately has no Three.js/renderer dependency. A BVH can
 * later replace the linear triangle walk without changing CharacterPhysics or
 * GameRuntime.
 */
export const COLLISION_WORLD_VERSION =
  "game-collision-world-v4-kinematic-owners";

export function normalizeCollisionWorld(colliders = []) {
  if (!Array.isArray(colliders)) {
    throw new TypeError("Collision world must be a list.");
  }
  if (normalizedWorlds.has(colliders)) return colliders;
  if(Object.isFrozen(colliders)&&colliders.every(c=>c?.__normalizedGameCollider===true&&Object.isFrozen(c))){
    normalizedWorlds.add(colliders);return colliders;
  }
  const normalized = Object.freeze(colliders.map((entry, index) =>
    normalizeCollider(entry, index)
  ));
  normalizedWorlds.add(normalized);
  return normalized;
}

export function intersectsCharacterBounds(bounds, collider, skin = 0) {
  const body = normalizeBounds(bounds, "character.bounds");
  const normalized = normalizeCollider(collider, 0);
  const padding = nonNegative(skin, "skin");
  if (!aabbOverlap(body, normalized.broadBounds, padding)) return false;
  switch (normalized.collider.type) {
    case "local-box":
      return intersectsAabbLocalBox(body, normalized.collider, padding);
    case "sphere":
      return intersectsAabbSphere(body, normalized.collider, padding);
    case "triangle-mesh":
      return intersectsAabbTriangleMesh(body, normalized.collider, padding);
    default:
      return false;
  }
}

export function worldIntersectsCharacterBounds(bounds, colliders, skin = 0) {
  const world = normalizeCollisionWorld(colliders);
  for (const collider of worldCandidatesJ14a(world, normalizeBounds(bounds,"character.bounds"), nonNegative(skin,"skin"))) {
    if (intersectsCharacterBounds(bounds, collider, skin)) return true;
  }
  return false;
}

export function intersectsCharacterBody(body, collider, skin = 0) {
  const oriented = normalizeCharacterBody(body);
  const normalized = normalizeCollider(collider, 0);
  const padding = nonNegative(skin, "skin");
  return intersectsNormalizedCharacterBody(oriented, normalized, padding);
}

function intersectsNormalizedCharacterBody(oriented, normalized, padding) {
  if (!aabbOverlap(oriented.broadBounds, normalized.broadBounds, padding)) {
    return false;
  }
  if (oriented.shape === "capsule") return intersectsCapsule(oriented, normalized.collider, padding);
  switch (normalized.collider.type) {
    case "local-box":
      return intersectsObbLocalBox(oriented, normalized.collider, padding);
    case "sphere":
      return intersectsObbSphere(oriented, normalized.collider, padding);
    case "triangle-mesh":
      return intersectsObbTriangleMesh(oriented, normalized.collider, padding);
    default:
      return false;
  }
}

export function worldIntersectsCharacterBody(body, colliders, skin = 0) {
  const world = normalizeCollisionWorld(colliders);
  const oriented = normalizeCharacterBody(body);
  const padding = nonNegative(skin, "skin");
  for (const collider of worldCandidatesJ14a(world, oriented.broadBounds, padding)) {
    if (intersectsNormalizedCharacterBody(oriented, collider, padding)) return true;
  }
  return false;
}

export function queryCharacterBodyOverlaps(body, colliders, skin = 0) {
  const world = normalizeCollisionWorld(colliders);
  const oriented = normalizeCharacterBody(body);
  const padding = nonNegative(skin, "skin");
  const hits = [];
  for (const collider of worldCandidatesJ14a(world, oriented.broadBounds, padding)) {
    if (intersectsNormalizedCharacterBody(oriented, collider, padding)) {
      hits.push(collider);
    }
  }
  return hits;
}


export function castCollisionSegment(start, end, colliders, { margin = 0 } = {}) {
  const from = vector3(start, "segment.start");
  const to = vector3(end, "segment.end");
  const padding = nonNegative(margin, "segment.margin");
  const delta = subtract(to, from);
  const length = Math.hypot(...delta);
  if (length <= EPSILON) return null;
  const world = normalizeCollisionWorld(colliders);
  let nearest = null;
  for (const entry of worldCandidatesJ14a(world, segmentBoundsJ14a(from,to), padding+EPSILON)) {
    const broad = expandedBounds(entry.broadBounds, padding);
    if (segmentAabbFraction(from, to, broad) === null) continue;
    const hit = segmentColliderHit(from, to, entry.collider);
    if (!hit || hit.fraction < -EPSILON || hit.fraction > 1 + EPSILON) continue;
    const clamped = Math.max(0, Math.min(1, hit.fraction));
    if (nearest && clamped >= nearest.fraction) continue;
    nearest = Object.freeze({
      colliderId: entry.id,
      fraction: clamped,
      distance: length * clamped,
      point: Object.freeze(from.map((value, axis) => value + delta[axis] * clamped)),
      normal: Object.freeze([...hit.normal])
    });
  }
  return nearest;
}

function segmentColliderHit(start, end, collider) {
  switch (collider.type) {
    case "local-box":
      return segmentLocalBoxHit(start, end, collider);
    case "sphere":
      return segmentSphereHit(start, end, collider);
    case "triangle-mesh":
      return segmentTriangleMeshHit(start, end, collider);
    default:
      return null;
  }
}

// Invert the dimensionless basis, not the dimensional determinant (length³).
// Preserve anisotropy and shear; singular bases still fail the native inverse.
function boxRayFrameJ13d(box) {
  if (boxRayFramesJ13d.has(box)) return boxRayFramesJ13d.get(box);
  const m = box.worldMatrix;
  const lengths = [0,4,8].map(i=>Math.hypot(m[i],m[i+1],m[i+2]));
  let frame = null;
  if (lengths.every(x=>Number.isFinite(x)&&x>0)) {
    const basis = [...m];
    for (let c=0;c<3;c++) for (let r=0;r<3;r++) basis[c*4+r]/=lengths[c];
    basis[12]=basis[13]=basis[14]=0;
    try { frame={inverse:invertAffineMatrix(basis),lengths,origin:m.slice(12,15)}; }
    catch { /* Truly singular or ill-conditioned basis. */ }
  }
  boxRayFramesJ13d.set(box,frame);
  return frame;
}
function segmentLocalBoxHit(start, end, box) {
  const frame=boxRayFrameJ13d(box);
  if (!frame) return null;
  const {inverse,lengths,origin}=frame;
  const local=p=>transformPoint(inverse,subtract(p,origin)).map((v,i)=>v/lengths[i]);
  const localStart=local(start),localEnd=local(end);
  const fraction = segmentAabbFraction(localStart, localEnd, box.localBounds);
  if (fraction === null) return null;
  const localPoint = localStart.map(
    (value, axis) => value + (localEnd[axis] - value) * fraction
  );
  let face = { distance: Infinity, axis: 1, sign: 1 };
  for (let axis = 0; axis < 3; axis += 1) {
    for (const sign of [-1, 1]) {
      const plane = sign < 0
        ? box.localBounds.min[axis]
        : box.localBounds.max[axis];
      const distance = Math.abs(localPoint[axis] - plane);
      if (distance < face.distance) face = { distance, axis, sign };
    }
  }
  const localNormal = [0, 0, 0];
  localNormal[face.axis] = face.sign;
  return Object.freeze({
    fraction,
    normal: Object.freeze(orientNormalAgainst(
      normalized([0,4,8].map(i=>inverse[i]*localNormal[0]/lengths[0]+inverse[i+1]*localNormal[1]/lengths[1]+inverse[i+2]*localNormal[2]/lengths[2]),[0,1,0]),
      subtract(end, start)
    ))
  });
}

function segmentSphereHit(start, end, sphere) {
  const direction = subtract(end, start);
  const offset = subtract(start, sphere.center);
  const a = dot(direction, direction);
  const c = dot(offset, offset) - sphere.radius * sphere.radius;
  if (c <= 0) {
    return Object.freeze({
      fraction: 0,
      normal: Object.freeze(orientNormalAgainst(
        normalized(offset, [0, 1, 0]),
        direction
      ))
    });
  }
  const b = 2 * dot(offset, direction);
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0 || a <= EPSILON) return null;
  const root = Math.sqrt(discriminant);
  const t0 = (-b - root) / (2 * a);
  const t1 = (-b + root) / (2 * a);
  const fraction = t0 >= 0 && t0 <= 1
    ? t0
    : t1 >= 0 && t1 <= 1 ? t1 : null;
  if (fraction === null) return null;
  const point = start.map(
    (value, axis) => value + direction[axis] * fraction
  );
  return Object.freeze({
    fraction,
    normal: Object.freeze(orientNormalAgainst(
      normalized(subtract(point, sphere.center), [0, 1, 0]),
      direction
    ))
  });
}

function segmentTriangleMeshHit(start, end, mesh) {
  let nearest = null;
  const direction = subtract(end, start);
  for (const part of mesh.parts) {
    if (segmentAabbFraction(start, end, part.broadBounds) === null) continue;
    for (const block of candidateTriangleBlocks(part, bounds => segmentAabbFraction(start, end, bounds) !== null)) {
      if (segmentAabbFraction(start, end, block.bounds) === null) continue;
      for (let triangleIndex = block.start; triangleIndex < block.end; triangleIndex += 1) {
        const boundsOffset = triangleIndex * 6;
        if (segmentAabbFraction(
          start,
          end,
          flatBounds(part.triangleBounds, boundsOffset)
        ) === null) continue;
        const offset = triangleIndex * 9;
        const a = flatVector3(part.worldTriangles, offset);
        const b = flatVector3(part.worldTriangles, offset + 3);
        const c = flatVector3(part.worldTriangles, offset + 6);
        const fraction = segmentTriangleFraction(start, end, a, b, c);
        if (fraction === null) continue;
        if (nearest === null || fraction < nearest.fraction) {
          nearest = Object.freeze({
            fraction,
            normal: Object.freeze(orientNormalAgainst(
              flatVector3(part.triangleNormals, triangleIndex * 3),
              direction
            ))
          });
        }
      }
    }
  }
  return nearest;
}

function segmentTriangleFraction(start, end, a, b, c) {
  const direction = subtract(end, start);
  const edge1 = subtract(b, a);
  const edge2 = subtract(c, a);
  const p = cross(direction, edge2);
  const determinant = dot(edge1, p);
  if (Math.abs(determinant) <= EPSILON) return null;
  const inverse = 1 / determinant;
  const tvec = subtract(start, a);
  const u = dot(tvec, p) * inverse;
  if (u < -EPSILON || u > 1 + EPSILON) return null;
  const q = cross(tvec, edge1);
  const v = dot(direction, q) * inverse;
  if (v < -EPSILON || u + v > 1 + EPSILON) return null;
  const t = dot(edge2, q) * inverse;
  return t >= -EPSILON && t <= 1 + EPSILON ? t : null;
}

function segmentAabbFraction(start, end, bounds) {
  let minimum = 0;
  let maximum = 1;
  for (let axis = 0; axis < 3; axis += 1) {
    const delta = end[axis] - start[axis];
    if (Math.abs(delta) <= EPSILON) {
      if (start[axis] < bounds.min[axis] - EPSILON ||
          start[axis] > bounds.max[axis] + EPSILON) return null;
      continue;
    }
    let near = (bounds.min[axis] - start[axis]) / delta;
    let far = (bounds.max[axis] - start[axis]) / delta;
    if (near > far) [near, far] = [far, near];
    minimum = Math.max(minimum, near);
    maximum = Math.min(maximum, far);
    if (minimum > maximum + EPSILON) return null;
  }
  return minimum <= 1 + EPSILON && maximum >= -EPSILON
    ? Math.max(0, minimum)
    : null;
}

export function queryCharacterOverlaps(bounds, colliders, skin = 0) {
  const world = normalizeCollisionWorld(colliders);
  const hits = [];
  for (const collider of worldCandidatesJ14a(world, normalizeBounds(bounds,"character.bounds"), nonNegative(skin,"skin"))) {
    if (intersectsCharacterBounds(bounds, collider, skin)) hits.push(collider);
  }
  return hits;
}

function normalizeCollider(entry, index) {
  if (entry?.__normalizedGameCollider === true) return entry;
  const id = String(entry?.id ?? `collider-${index}`);
  const ownerId = String(entry?.ownerId ?? id);
  const legacyBounds = entry?.bounds ?? null;
  const broadBounds = normalizeBroadBounds(
    entry?.broadBounds ?? legacyBounds ?? entry,
    `colliders[${index}].broadBounds`
  );
  const source = entry?.collider;
  let collider;
  if (source?.type === "local-box") {
    collider = Object.freeze({
      type: "local-box",
      localBounds: normalizeBounds(
        source.localBounds,
        `colliders[${index}].collider.localBounds`
      ),
      worldMatrix: Object.freeze(matrix4(
        source.worldMatrix,
        `colliders[${index}].collider.worldMatrix`
      ))
    });
  } else if (source?.type === "sphere") {
    collider = Object.freeze({
      type: "sphere",
      center: Object.freeze(vector3(
        source.center,
        `colliders[${index}].collider.center`
      )),
      radius: positive(
        source.radius,
        `colliders[${index}].collider.radius`
      )
    });
  } else if (source?.type === "triangle-mesh") {
    collider = normalizeTriangleMesh(source, index);
  } else {
    // 0054a compatibility only. New renderer projections must explicitly
    // declare their narrow-phase shape.
    collider = Object.freeze({
      type: "local-box",
      localBounds: broadBounds,
      worldMatrix: IDENTITY_MATRIX
    });
  }
  return Object.freeze({
    __normalizedGameCollider: true,
    id,
    ownerId,
    broadBounds,
    collider
  });
}

function normalizeCharacterBody(source) {
  const center = vector3(source?.center, "character.body.center");
  const halfExtents = vector3(
    source?.halfExtents,
    "character.body.halfExtents"
  ).map((value, axis) => positive(value, `character.body.halfExtents[${axis}]`));
  if (!Array.isArray(source?.axes) || source.axes.length !== 3) {
    throw new TypeError("character.body.axes must contain three axes.");
  }
  const axes = source.axes.map((axis, index) => {
    const value = vector3(axis, `character.body.axes[${index}]`);
    const length = Math.hypot(...value);
    if (length <= EPSILON) {
      throw new RangeError(`character.body.axes[${index}] cannot be null.`);
    }
    return value.map(component => component / length);
  });
  const shape = source.shape === "capsule" ? "capsule" : "obb";
  const radius = Math.min(...halfExtents);
  const segmentHalf = halfExtents[1] - radius;
  const broadHalf = [0, 1, 2].map(worldAxis =>
    shape === "capsule" ? radius + Math.abs(axes[1][worldAxis]) * segmentHalf : axes.reduce(
      (sum, axis, localAxis) =>
        sum + Math.abs(axis[worldAxis]) * halfExtents[localAxis],
      0
    )
  );
  return {
    shape, radius, segmentHalf,
    center,
    halfExtents,
    axes,
    broadBounds: {
      min: center.map((value, axis) => value - broadHalf[axis]),
      max: center.map((value, axis) => value + broadHalf[axis])
    }
  };
}

// J1: hierarchy over existing triangle blocks. Leaves retain exact triangle tests.
function buildBlockHierarchy(blocks, indices = blocks.map((_, i) => i)) {
  if (!indices.length) return null;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const i of indices) for (let a = 0; a < 3; a++) {
    min[a] = Math.min(min[a], blocks[i].bounds.min[a]);
    max[a] = Math.max(max[a], blocks[i].bounds.max[a]);
  }
  const bounds = Object.freeze({min: Object.freeze(min), max: Object.freeze(max)});
  if (indices.length <= 8) return Object.freeze({bounds, indices: Object.freeze(indices)});
  const axis = [0,1,2].reduce((best,a) => max[a]-min[a] > max[best]-min[best] ? a : best, 0);
  const center = i => blocks[i].bounds.min[axis] * .5 + blocks[i].bounds.max[axis] * .5;
  indices.sort((a,b) => center(a)-center(b) || a-b);
  const mid = Math.floor(indices.length / 2);
  return Object.freeze({bounds, left: buildBlockHierarchy(blocks, indices.slice(0,mid)), right: buildBlockHierarchy(blocks, indices.slice(mid))});
}

function candidateTriangleBlocks(part, overlaps) {
  if (!part.blockHierarchy) return part.triangleBlocks;
  const hits = [], stack = [part.blockHierarchy];
  while (stack.length) {
    const node = stack.pop();
    if (!overlaps(node.bounds)) continue;
    if (node.indices) hits.push(...node.indices);
    else stack.push(node.left, node.right);
  }
  // Keep the old order, including equal-distance ray hits and their normals.
  hits.sort((a,b) => a-b);
  return hits.map(i => part.triangleBlocks[i]);
}

function normalizeTriangleMesh(source, index) {
  if (!Array.isArray(source.parts) || source.parts.length === 0) {
    throw new TypeError(
      `colliders[${index}].collider.parts must contain mesh parts.`
    );
  }
  const parts = source.parts.map((part, partIndex) => {
    const matrix = Object.freeze(matrix4(
      part?.worldMatrix,
      `colliders[${index}].collider.parts[${partIndex}].worldMatrix`
    ));
    const triangles = reusableNumberList(
      part?.triangles,
      `colliders[${index}].collider.parts[${partIndex}].triangles`
    );
    if (triangles.length % 9 !== 0) {
      throw new RangeError(
        `colliders[${index}].collider.parts[${partIndex}].triangles ` +
        "must contain complete triangles."
      );
    }
    const acceleration = buildTriangleAcceleration(triangles, matrix);
    const broadBounds = part?.broadBounds
      ? normalizeBroadBounds(
          part.broadBounds,
          `colliders[${index}].collider.parts[${partIndex}].broadBounds`
        )
      : acceleration.broadBounds;
    return Object.freeze({
      matrix,
      triangles,
      broadBounds,
      worldTriangles: acceleration.worldTriangles,
      triangleBounds: acceleration.triangleBounds,
      triangleNormals: acceleration.triangleNormals,
      triangleBlocks: acceleration.triangleBlocks,
      blockHierarchy: acceleration.triangleBlocks.length > 8 ? buildBlockHierarchy(acceleration.triangleBlocks) : null
    });
  });
  return Object.freeze({
    type: "triangle-mesh",
    parts: Object.freeze(parts)
  });
}

function intersectsAabbTriangleMesh(aabb, mesh, padding) {
  const expanded = expandedBounds(aabb, padding);
  for (const part of mesh.parts) {
    if (!aabbOverlap(expanded, part.broadBounds)) continue;
    for (const block of candidateTriangleBlocks(part, bounds => aabbOverlap(expanded, bounds))) {
      if (!aabbOverlap(expanded, block.bounds)) continue;
      for (let triangleIndex = block.start; triangleIndex < block.end; triangleIndex += 1) {
        if (!flatBoundsOverlap(expanded, part.triangleBounds, triangleIndex * 6)) continue;
        const offset = triangleIndex * 9;
        const a = flatVector3(part.worldTriangles, offset);
        const b = flatVector3(part.worldTriangles, offset + 3);
        const c = flatVector3(part.worldTriangles, offset + 6);
        if (triangleIntersectsAabb(expanded, a, b, c)) return true;
      }
    }
  }
  return false;
}

function intersectsObbTriangleMesh(body, mesh, padding) {
  const half = body.halfExtents.map(value => value + padding);
  const localBounds = {
    min: half.map(value => -value),
    max: half
  };
  for (const part of mesh.parts) {
    if (!aabbOverlap(body.broadBounds, part.broadBounds, padding)) continue;
    for (const block of candidateTriangleBlocks(part, bounds => aabbOverlap(body.broadBounds, bounds, padding))) {
      if (!aabbOverlap(body.broadBounds, block.bounds, padding)) continue;
      for (let triangleIndex = block.start; triangleIndex < block.end; triangleIndex += 1) {
        if (!flatBoundsOverlap(body.broadBounds, part.triangleBounds, triangleIndex * 6, padding)) continue;
        const offset = triangleIndex * 9;
        const a = worldPointToBodyLocal(body, flatVector3(part.worldTriangles, offset));
        const b = worldPointToBodyLocal(body, flatVector3(part.worldTriangles, offset + 3));
        const c = worldPointToBodyLocal(body, flatVector3(part.worldTriangles, offset + 6));
        if (!triangleBroadOverlap(localBounds, a, b, c)) continue;
        if (triangleIntersectsAabb(localBounds, a, b, c)) return true;
      }
    }
  }
  return false;
}

function buildTriangleAcceleration(triangles, matrix) {
  const worldTriangles = [];
  const triangleBounds = [];
  const triangleNormals = [];
  const triangleBlocks = [];
  let blockMinimum = [Infinity, Infinity, Infinity];
  let blockMaximum = [-Infinity, -Infinity, -Infinity];
  let partMinimum = [Infinity, Infinity, Infinity];
  let partMaximum = [-Infinity, -Infinity, -Infinity];
  const triangleCount = triangles.length / 9;

  for (let triangleIndex = 0; triangleIndex < triangleCount; triangleIndex += 1) {
    const offset = triangleIndex * 9;
    const a = transformPoint(matrix, flatVector3(triangles, offset));
    const b = transformPoint(matrix, flatVector3(triangles, offset + 3));
    const c = transformPoint(matrix, flatVector3(triangles, offset + 6));
    worldTriangles.push(...a, ...b, ...c);
    const minimum = [0, 1, 2].map(axis => Math.min(a[axis], b[axis], c[axis]));
    const maximum = [0, 1, 2].map(axis => Math.max(a[axis], b[axis], c[axis]));
    triangleBounds.push(...minimum, ...maximum);
    triangleNormals.push(...normalized(
      cross(subtract(b, a), subtract(c, a)),
      [0, 1, 0]
    ));
    for (let axis = 0; axis < 3; axis += 1) {
      blockMinimum[axis] = Math.min(blockMinimum[axis], minimum[axis]);
      blockMaximum[axis] = Math.max(blockMaximum[axis], maximum[axis]);
      partMinimum[axis] = Math.min(partMinimum[axis], minimum[axis]);
      partMaximum[axis] = Math.max(partMaximum[axis], maximum[axis]);
    }
    const blockComplete = (triangleIndex + 1) % TRIANGLE_BLOCK_SIZE === 0;
    const lastTriangle = triangleIndex + 1 === triangleCount;
    if (blockComplete || lastTriangle) {
      triangleBlocks.push(Object.freeze({
        start: triangleIndex + 1 - ((triangleIndex % TRIANGLE_BLOCK_SIZE) + 1),
        end: triangleIndex + 1,
        bounds: freezeBoundsWithThickness(blockMinimum, blockMaximum)
      }));
      blockMinimum = [Infinity, Infinity, Infinity];
      blockMaximum = [-Infinity, -Infinity, -Infinity];
    }
  }

  return Object.freeze({
    worldTriangles: Object.freeze(worldTriangles),
    triangleBounds: Object.freeze(triangleBounds),
    triangleNormals: Object.freeze(triangleNormals),
    triangleBlocks: Object.freeze(triangleBlocks),
    broadBounds: freezeBoundsWithThickness(partMinimum, partMaximum)
  });
}

function freezeBoundsWithThickness(minimumSource, maximumSource) {
  const minimum = [...minimumSource];
  const maximum = [...maximumSource];
  for (let axis = 0; axis < 3; axis += 1) {
    if (maximum[axis] - minimum[axis] <= EPSILON) {
      minimum[axis] -= MIN_BROAD_HALF_THICKNESS;
      maximum[axis] += MIN_BROAD_HALF_THICKNESS;
    }
  }
  return Object.freeze({
    min: Object.freeze(minimum),
    max: Object.freeze(maximum)
  });
}

function flatVector3(values, offset) {
  return [values[offset], values[offset + 1], values[offset + 2]];
}

function flatBounds(values, offset) {
  return {
    min: [values[offset], values[offset + 1], values[offset + 2]],
    max: [values[offset + 3], values[offset + 4], values[offset + 5]]
  };
}

function flatBoundsOverlap(bounds, values, offset, padding = 0) {
  return [0, 1, 2].every(axis =>
    bounds.max[axis] + padding >= values[offset + axis] - EPSILON &&
    bounds.min[axis] - padding <= values[offset + 3 + axis] + EPSILON
  );
}

function triangleBroadOverlap(box, a, b, c) {
  for (let axis = 0; axis < 3; axis += 1) {
    const minimum = Math.min(a[axis], b[axis], c[axis]);
    const maximum = Math.max(a[axis], b[axis], c[axis]);
    if (maximum < box.min[axis] - EPSILON ||
        minimum > box.max[axis] + EPSILON) return false;
  }
  return true;
}

function triangleIntersectsAabb(box, a, b, c) {
  const center = [0, 1, 2].map(axis =>
    (box.min[axis] + box.max[axis]) * 0.5
  );
  const half = [0, 1, 2].map(axis =>
    (box.max[axis] - box.min[axis]) * 0.5
  );
  const vertices = [a, b, c].map(point => subtract(point, center));
  const edges = [
    subtract(vertices[1], vertices[0]),
    subtract(vertices[2], vertices[1]),
    subtract(vertices[0], vertices[2])
  ];
  const axes = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
    cross(edges[0], edges[1])
  ];
  const worldAxes = axes.slice(0, 3);
  for (const edge of edges) {
    for (const worldAxis of worldAxes) axes.push(cross(edge, worldAxis));
  }
  for (const axis of axes) {
    if (dot(axis, axis) <= EPSILON * EPSILON) continue;
    if (separatedOnAxis(vertices, half, axis)) return false;
  }
  return true;
}

function separatedOnAxis(vertices, half, axis) {
  const projections = vertices.map(vertex => dot(vertex, axis));
  const radius = half[0] * Math.abs(axis[0]) +
    half[1] * Math.abs(axis[1]) + half[2] * Math.abs(axis[2]);
  return Math.min(...projections) > radius + EPSILON ||
    Math.max(...projections) < -radius - EPSILON;
}

function intersectsAabbSphere(aabb, sphere, padding) {
  let distanceSquared = 0;
  for (let axis = 0; axis < 3; axis += 1) {
    const minimum = aabb.min[axis] - padding;
    const maximum = aabb.max[axis] + padding;
    const value = sphere.center[axis];
    const nearest = Math.max(minimum, Math.min(maximum, value));
    const delta = value - nearest;
    distanceSquared += delta * delta;
  }
  const radius = sphere.radius + padding;
  return distanceSquared <= radius * radius + EPSILON;
}

function intersectsObbSphere(body, sphere, padding) {
  const local = worldPointToBodyLocal(body, sphere.center);
  let distanceSquared = 0;
  for (let axis = 0; axis < 3; axis += 1) {
    const half = body.halfExtents[axis] + padding;
    const nearest = Math.max(-half, Math.min(half, local[axis]));
    const delta = local[axis] - nearest;
    distanceSquared += delta * delta;
  }
  const radius = sphere.radius + padding;
  return distanceSquared <= radius * radius + EPSILON;
}

function localBoxFrame(localBox) {
  if (localBoxFrames.has(localBox)) return localBoxFrames.get(localBox);
  const localCenter = [0, 1, 2].map(axis =>
    (localBox.localBounds.min[axis] + localBox.localBounds.max[axis]) * 0.5
  );
  const localHalf = [0, 1, 2].map(axis =>
    (localBox.localBounds.max[axis] - localBox.localBounds.min[axis]) * 0.5
  );
  const matrix = localBox.worldMatrix;
  const columns = [
    [matrix[0], matrix[1], matrix[2]],
    [matrix[4], matrix[5], matrix[6]],
    [matrix[8], matrix[9], matrix[10]]
  ];
  const axes = [];
  const halfExtents = [];
  for (let axis = 0; axis < 3; axis += 1) {
    const scale = Math.hypot(...columns[axis]);
    if (scale <= EPSILON) return null;
    axes.push(columns[axis].map(value => value / scale));
    halfExtents.push(localHalf[axis] * scale);
  }
  const frame = {
    center: transformPoint(matrix, localCenter),
    halfExtents,
    axes
  };
  localBoxFrames.set(localBox, frame);
  return frame;
}

function intersectsObbLocalBox(body, localBox, padding) {
  const frame = localBoxFrame(localBox);
  return frame !== null && intersectsObbs(body, frame, padding);
}

function intersectsObbs(left, right, padding) {
  const rotation = left.axes.map(leftAxis =>
    right.axes.map(rightAxis => dot(leftAxis, rightAxis))
  );
  const absolute = rotation.map(row =>
    row.map(value => Math.abs(value) + 1e-12)
  );
  const translationWorld = subtract(right.center, left.center);
  const translation = left.axes.map(axis => dot(translationWorld, axis));
  const leftHalf = left.halfExtents.map(value => value + padding);
  const rightHalf = right.halfExtents.map(value => value + padding);

  for (let i = 0; i < 3; i += 1) {
    const rb = rightHalf[0] * absolute[i][0] +
      rightHalf[1] * absolute[i][1] + rightHalf[2] * absolute[i][2];
    if (Math.abs(translation[i]) > leftHalf[i] + rb) return false;
  }
  for (let j = 0; j < 3; j += 1) {
    const projected = translation[0] * rotation[0][j] +
      translation[1] * rotation[1][j] + translation[2] * rotation[2][j];
    const ra = leftHalf[0] * absolute[0][j] +
      leftHalf[1] * absolute[1][j] + leftHalf[2] * absolute[2][j];
    if (Math.abs(projected) > ra + rightHalf[j]) return false;
  }
  for (let i = 0; i < 3; i += 1) {
    const i1 = (i + 1) % 3;
    const i2 = (i + 2) % 3;
    for (let j = 0; j < 3; j += 1) {
      const j1 = (j + 1) % 3;
      const j2 = (j + 2) % 3;
      const ra = leftHalf[i1] * absolute[i2][j] +
        leftHalf[i2] * absolute[i1][j];
      const rb = rightHalf[j1] * absolute[i][j2] +
        rightHalf[j2] * absolute[i][j1];
      const separation = Math.abs(
        translation[i2] * rotation[i1][j] -
        translation[i1] * rotation[i2][j]
      );
      if (separation > ra + rb) return false;
    }
  }
  return true;
}

function intersectsAabbLocalBox(aabb, localBox, padding) {
  const aCenter = [0, 1, 2].map(axis =>
    (aabb.min[axis] + aabb.max[axis]) * 0.5
  );
  const aHalf = [0, 1, 2].map(axis =>
    (aabb.max[axis] - aabb.min[axis]) * 0.5 + padding
  );
  const localCenter = [0, 1, 2].map(axis =>
    (localBox.localBounds.min[axis] + localBox.localBounds.max[axis]) * 0.5
  );
  const localHalf = [0, 1, 2].map(axis =>
    (localBox.localBounds.max[axis] - localBox.localBounds.min[axis]) * 0.5
  );
  const matrix = localBox.worldMatrix;
  const bCenter = transformPoint(matrix, localCenter);
  const columns = [
    [matrix[0], matrix[1], matrix[2]],
    [matrix[4], matrix[5], matrix[6]],
    [matrix[8], matrix[9], matrix[10]]
  ];
  const bAxes = [];
  const bHalf = [];
  for (let axis = 0; axis < 3; axis += 1) {
    const scale = Math.hypot(...columns[axis]);
    if (scale <= EPSILON) return false;
    bAxes.push(columns[axis].map(value => value / scale));
    bHalf.push(localHalf[axis] * scale + padding);
  }

  const translationWorld = bCenter.map((value, axis) => value - aCenter[axis]);
  const rotation = [0, 1, 2].map(aAxis =>
    [0, 1, 2].map(bAxis => bAxes[bAxis][aAxis])
  );
  const absolute = rotation.map(row => row.map(value => Math.abs(value) + 1e-12));

  for (let i = 0; i < 3; i += 1) {
    const rb = bHalf[0] * absolute[i][0] +
      bHalf[1] * absolute[i][1] + bHalf[2] * absolute[i][2];
    if (Math.abs(translationWorld[i]) > aHalf[i] + rb) return false;
  }

  const translationB = [0, 1, 2].map(j =>
    translationWorld[0] * rotation[0][j] +
    translationWorld[1] * rotation[1][j] +
    translationWorld[2] * rotation[2][j]
  );
  for (let j = 0; j < 3; j += 1) {
    const ra = aHalf[0] * absolute[0][j] +
      aHalf[1] * absolute[1][j] + aHalf[2] * absolute[2][j];
    if (Math.abs(translationB[j]) > ra + bHalf[j]) return false;
  }

  for (let i = 0; i < 3; i += 1) {
    const i1 = (i + 1) % 3;
    const i2 = (i + 2) % 3;
    for (let j = 0; j < 3; j += 1) {
      const j1 = (j + 1) % 3;
      const j2 = (j + 2) % 3;
      const ra = aHalf[i1] * absolute[i2][j] +
        aHalf[i2] * absolute[i1][j];
      const rb = bHalf[j1] * absolute[i][j2] +
        bHalf[j2] * absolute[i][j1];
      const separation = Math.abs(
        translationWorld[i2] * rotation[i1][j] -
        translationWorld[i1] * rotation[i2][j]
      );
      if (separation > ra + rb) return false;
    }
  }
  return true;
}

function expandedBounds(bounds, padding) {
  return {
    min: bounds.min.map(value => value - padding),
    max: bounds.max.map(value => value + padding)
  };
}

function aabbOverlap(left, right, padding = 0) {
  for (let axis = 0; axis < 3; axis++) {
    if (!(left.max[axis] + padding > right.min[axis] + EPSILON &&
          left.min[axis] - padding < right.max[axis] - EPSILON)) return false;
  }
  return true;
}

function transformPoint(matrix, point) {
  const [x, y, z] = point;
  const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15];
  const denominator = Math.abs(w) > EPSILON ? w : 1;
  return [
    (matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / denominator,
    (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / denominator,
    (matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14]) / denominator
  ];
}

function normalized(vector, fallback) {
  const length = Math.hypot(...vector);
  if (length <= EPSILON) return [...fallback];
  return vector.map(component => component / length);
}

function orientNormalAgainst(normal, direction) {
  return dot(normal, direction) > 0
    ? normal.map(component => -component)
    : [...normal];
}

function worldPointToBodyLocal(body, point) {
  const delta = subtract(point, body.center);
  return body.axes.map(axis => dot(delta, axis));
}

function subtract(left, right) {
  return [left[0] - right[0], left[1] - right[1], left[2] - right[2]];
}

function dot(left, right) {
  return left[0] * right[0] + left[1] * right[1] + left[2] * right[2];
}

function cross(left, right) {
  return [
    left[1] * right[2] - left[2] * right[1],
    left[2] * right[0] - left[0] * right[2],
    left[0] * right[1] - left[1] * right[0]
  ];
}

function normalizeBroadBounds(source, label) {
  const min = vector3(source?.min, `${label}.min`);
  const max = vector3(source?.max, `${label}.max`);
  for (let axis = 0; axis < 3; axis += 1) {
    if (max[axis] < min[axis]) {
      throw new RangeError(`${label} has inverted bounds.`);
    }
    if (max[axis] - min[axis] <= EPSILON) {
      const center = (min[axis] + max[axis]) * 0.5;
      min[axis] = center - MIN_BROAD_HALF_THICKNESS;
      max[axis] = center + MIN_BROAD_HALF_THICKNESS;
    }
  }
  return Object.freeze({ min: Object.freeze(min), max: Object.freeze(max) });
}

function normalizeBounds(source, label) {
  const min = vector3(source?.min, `${label}.min`);
  const max = vector3(source?.max, `${label}.max`);
  if (min.some((value, axis) => !(max[axis] > value))) {
    throw new RangeError(`${label} must have positive volume.`);
  }
  return Object.freeze({ min: Object.freeze(min), max: Object.freeze(max) });
}

function matrix4(value, label) {
  if (!Array.isArray(value) || value.length !== 16) {
    throw new TypeError(`${label} must contain sixteen numbers.`);
  }
  return value.map(component => finite(component, label));
}

function numberList(value, label) {
  if (!Array.isArray(value)) throw new TypeError(`${label} must be a list.`);
  return value.map(component => finite(component, label));
}

function reusableNumberList(value, label) {
  if (!Array.isArray(value)) throw new TypeError(`${label} must be a list.`);
  for (const component of value) finite(component, label);
  return Object.isFrozen(value) ? value : Object.freeze([...value]);
}

function vector3(value, label) {
  if (!Array.isArray(value) || value.length !== 3) {
    throw new TypeError(`${label} must contain three numbers.`);
  }
  return value.map(component => finite(component, label));
}

function finite(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new TypeError(`${label} must be finite.`);
  return number;
}

function positive(value, label) {
  const number = finite(value, label);
  if (number <= 0) throw new RangeError(`${label} must be positive.`);
  return number;
}

function nonNegative(value, label) {
  const number = finite(value, label);
  if (number < 0) throw new RangeError(`${label} cannot be negative.`);
  return number;
}

const IDENTITY_MATRIX = Object.freeze([
  1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 1, 0,
  0, 0, 0, 1
]);

// Capsule narrow phase: distance from the center segment to the obstacle.
const j12Add=(a,b)=>a.map((v,i)=>v+b[i]);
const j12Mul=(a,s)=>a.map(v=>v*s);
const j12Norm2=a=>dot(a,a);
const j12Clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function j12PointSegment(p,a,b){
 const d=subtract(b,a), l=j12Norm2(d), t=l>0?j12Clamp(dot(subtract(p,a),d)/l):0;
 return j12Norm2(subtract(p,j12Add(a,j12Mul(d,t))));
}
function j12SegmentSegment(a,b,c,d){
 const u=subtract(b,a),v=subtract(d,c),w=subtract(a,c),A=dot(u,u),B=dot(u,v),C=dot(v,v),D=dot(u,w),E=dot(v,w),det=A*C-B*B;
 let best=Math.min(j12PointSegment(a,c,d),j12PointSegment(b,c,d),j12PointSegment(c,a,b),j12PointSegment(d,a,b));
 if(det>Number.EPSILON*A*C){const s=(B*E-C*D)/det,t=(A*E-B*D)/det;if(s>=0&&s<=1&&t>=0&&t<=1)best=Math.min(best,j12Norm2(subtract(j12Add(a,j12Mul(u,s)),j12Add(c,j12Mul(v,t)))));}
 return best;
}
function j12ProjectionInside(p,a,b,c,n){
 return [[a,b],[b,c],[c,a]].every(([x,y])=>dot(cross(subtract(y,x),subtract(p,x)),n)>=-Number.EPSILON*j12Norm2(n)*16);
}
function j12PointTriangle(p,a,b,c){
 const n=cross(subtract(b,a),subtract(c,a)),nn=j12Norm2(n),w=subtract(p,a);
 if(nn>0){const d=dot(w,n),q=subtract(p,j12Mul(n,d/nn));if(j12ProjectionInside(q,a,b,c,n))return d*d/nn;}
 return Math.min(j12PointSegment(p,a,b),j12PointSegment(p,b,c),j12PointSegment(p,c,a));
}
function j12SegmentTriangle(p,q,a,b,c){
 const n=cross(subtract(b,a),subtract(c,a)),nn=j12Norm2(n),d0=dot(subtract(p,a),n),d1=dot(subtract(q,a),n);
 if(nn>0 && d0!==d1){const t=d0/(d0-d1);if(t>=0&&t<=1&&j12ProjectionInside(j12Add(p,j12Mul(subtract(q,p),t)),a,b,c,n))return 0;}
 return Math.min(j12PointTriangle(p,a,b,c),j12PointTriangle(q,a,b,c),j12SegmentSegment(p,q,a,b),j12SegmentSegment(p,q,b,c),j12SegmentSegment(p,q,c,a));
}
// Squared distance of a segment to an axis-aligned box: piecewise quadratic.
function j12SegmentBox(a,b,h){
 const d=subtract(b,a), ts=[0,1];for(let i=0;i<3;i++)if(d[i]!==0)for(const x of [-h[i],h[i]]){const t=(x-a[i])/d[i];if(t>0&&t<1)ts.push(t);}
 ts.sort((x,y)=>x-y);
 const dist=t=>a.reduce((sum,x,i)=>sum+Math.max(0,Math.abs(x+t*d[i])-h[i])**2,0);
 let best=Math.min(dist(0),dist(1));
 for(let j=1;j<ts.length;j++){const lo=ts[j-1],hi=ts[j],mid=(lo+hi)/2;let A=0,B=0;for(let i=0;i<3;i++){const x=a[i]+mid*d[i];if(Math.abs(x)>h[i]){const k=a[i]-Math.sign(x)*h[i];A+=d[i]*d[i];B+=k*d[i];}}best=Math.min(best,dist(lo),dist(hi),dist(A>0?j12Clamp(-B/A,lo,hi):mid));if(best===0)return 0;}
 return best;
}
function intersectsCapsule(body,shape,padding){
 const offset=j12Mul(body.axes[1],body.segmentHalf),a=subtract(body.center,offset),b=j12Add(body.center,offset),r=body.radius+padding,r2=r*r;
 if(shape.type==="sphere")return j12PointSegment(shape.center,a,b)<=(r+shape.radius)**2;
 if(shape.type==="local-box"){
  const frame=localBoxFrame(shape);if(!frame)return false;
  // Native local boxes assume orthogonal columns; preserve the native fallback for shear.
  if(Math.abs(dot(frame.axes[0],frame.axes[1]))>1e-7||Math.abs(dot(frame.axes[0],frame.axes[2]))>1e-7||Math.abs(dot(frame.axes[1],frame.axes[2]))>1e-7)return intersectsObbLocalBox(body,shape,padding);
  return j12SegmentBox(worldPointToBodyLocal(frame,a),worldPointToBodyLocal(frame,b),frame.halfExtents)<=r2;
 }
 if(shape.type==="triangle-mesh")for(const part of shape.parts){
  if(!aabbOverlap(body.broadBounds,part.broadBounds,padding))continue;
  for(const block of candidateTriangleBlocks(part,bounds=>aabbOverlap(body.broadBounds,bounds,padding))){
   for(let i=block.start;i<block.end;i++){
    if(!flatBoundsOverlap(body.broadBounds,part.triangleBounds,i*6,padding))continue;
    const j=i*9;if(j12SegmentTriangle(a,b,flatVector3(part.worldTriangles,j),flatVector3(part.worldTriangles,j+3),flatVector3(part.worldTriangles,j+6))<=r2)return true;
   }
  }
 }
 return false;
}
