import { normalizeDomainBounds } from "../../instance-graph/src/index.js";
import { applyMaterialMapList, sameMapsM2 } from "../../appearance-binding/src/index.js";
import {
  normalizeHexColor
} from "../../property-registry/src/ColorCodec.js";
import {
  resolvePlacementFrame
} from "../../math-affine/src/PlacementFrame.js";
import {
  PROGRAM_PLAN_VERSION
} from "./DisposableProgramRun.js";
import {
  SPATIAL_CREATE_COMMAND, normalizeSpatialSemantic
} from "./SpatialPlanningFacade.js";

export class SpatialPlanCommitService {
  constructor({
    sandbox,
    editor,
    regionId,
    geometryRegistry,
    appearanceRuntime,
    createId = () => globalThis.crypto.randomUUID()
  } = {}) {
    if (!sandbox || typeof sandbox.dispatch !== "function") {
      throw new TypeError("SpatialPlanCommitService exige sandbox.");
    }
    if (!editor?.selection?.replaceMany) {
      throw new TypeError("SpatialPlanCommitService exige seleção editável.");
    }
    if (!geometryRegistry || typeof geometryRegistry.normalize !== "function") {
      throw new TypeError("SpatialPlanCommitService exige geometryRegistry.");
    }
    if (
      !appearanceRuntime ||
      typeof appearanceRuntime.internLegacyMaterial !== "function"
    ) {
      throw new TypeError("SpatialPlanCommitService exige appearanceRuntime.");
    }
    if (typeof createId !== "function") {
      throw new TypeError("createId deve ser função.");
    }

    this.sandbox = sandbox;
    this.editor = editor;
    this.regionId = nonEmptyString(regionId, "regionId");
    this.geometryRegistry = geometryRegistry;
    this.appearanceRuntime = appearanceRuntime;
    this.createId = createId;
  }

  validate(plan) {
    const normalized = normalizePlan(plan);

    if (normalized.baseVersion !== this.sandbox.revision) {
      throw new Error(
        `Plano obsoleto: revisão ${normalized.baseVersion}, ` +
        `sandbox ${this.sandbox.revision}.`
      );
    }

    const existingIds = new Set(
      this.sandbox.getSnapshot().objects.map(object => object.id)
    );
    const handles = new Set();
    const existingObjects = new Map(this.sandbox.getSnapshot().objects.map(o=>[o.id,o]));
    const drafts = normalized.commands.map((intent, index) => {
      if (
        intent.sequence !== index ||
        intent.command !== SPATIAL_CREATE_COMMAND
      ) {
        throw new Error(`Intenção espacial inválida na posição ${index}.`);
      }

      const args = objectValue(intent.args, "args");
      const handle = objectValue(args.handle, "handle");
      const handleId = nonEmptyString(handle.id, "handle.id");

      if (handle.kind !== "object") {
        throw new Error(`Handle espacial incompatível: ${handleId}.`);
      }
      if (handles.has(handleId)) {
        throw new Error(`Handle espacial duplicado: ${handleId}.`);
      }
      handles.add(handleId);

      if (args.nodeKind !== undefined && args.nodeKind !== "group") throw Error("Tipo de nó inválido.");
      const group = args.nodeKind === "group";
      if (args.parent != null && args.placement !== undefined) throw Error("Posição de filho deve ser local.");
      if (group && (args.geometry !== undefined || args.materialMaps !== undefined || args.collisionMode !== undefined || args.placement !== undefined || args.color !== undefined || args.semantic !== undefined)) throw Error("Grupo não possui geometria ou colisão.");
      if (!group && args.domain !== undefined) throw Error("Domínio exige grupo.");
      const domain = args.domain === undefined ? undefined : normalizeDomainBounds(args.domain);
      if (args.collisionMode !== undefined && !["solid","sensor","none"].includes(args.collisionMode)) throw Error("collisionMode inválido.");
      const geometry = group ? null : this.geometryRegistry.normalize(args.geometry);
      const frame = args.placement === undefined
        ? null
        : resolvePlacementFrame(args.placement);
      const position = frame?.origin ?? finiteVector(
        args.position ?? [0, 0, 0],
        3,
        "position"
      );
      const rotation = frame?.rotation ?? finiteVector(
        args.rotation ?? [0, 0, 0, 1],
        4,
        "rotation"
      );
      const scale = finiteVector(args.scale ?? [1, 1, 1], 3, "scale");
      if (scale.some(v => v <= 0)) throw new RangeError("scale exige três valores positivos.");
      const color = normalizeHexColor(args.color ?? "#6699cc");
      const name = args.name === undefined
        ? `${group ? "Grupo" : this.geometryRegistry.label(geometry.type)} ${
            this.sandbox.getSnapshot().objects.length + index + 1
          }`
        : nonEmptyString(args.name, "name");

      return {
        handleId,
        geometry,
        kind: group ? "group" : geometry.type,
        parent: args.parent ?? null,
        collisionMode: args.collisionMode,
        semantic: args.semantic === undefined ? undefined : normalizeSpatialSemantic(args.semantic),
        domain,
        name,
        position: [...position],
        rotation: [...rotation],
        scale,
        color,
        material: args.materialMaps===undefined?{color}:applyMaterialMapList({color},args.materialMaps),
        instanceState: {}
      };
    });

    const handleMap = {};
    const createdKinds = new Map();
    const objects = drafts.map(draft => {
      const id = nonEmptyString(this.createId(), "createId");
      if (existingIds.has(id)) {
        throw new Error(`Identificador espacial duplicado: ${id}.`);
      }
      existingIds.add(id);
      Object.defineProperty(handleMap,draft.handleId,{value:id,enumerable:true,writable:true,configurable:true});
      let parentId=null;
      if (draft.parent !== null) {
        if (typeof draft.parent === "string") {
          if (existingObjects.get(draft.parent)?.kind !== "group" || existingObjects.get(draft.parent)?.projectedInstance === true || existingObjects.get(draft.parent)?.instanceKind === "assembly") throw Error("Pai existente deve ser grupo.");
          parentId=draft.parent;
        } else {
          const h=objectValue(draft.parent,"parent");
          if(h.kind!=="object" || typeof h.id!=="string" || createdKinds.get(h.id)!=="group") throw Error("Pai deve ser um handle de grupo anterior no plano.");
          parentId=handleMap[h.id];
        }
      }
      createdKinds.set(draft.handleId,draft.kind);
      const group=draft.kind==="group";

      return {
        id,
        kind: draft.kind,
        name: draft.name,
        position: draft.position,
        rotation: draft.rotation,
        scale: draft.scale,
        ...(parentId === null ? {} : {parentId}),
        ...(group ? {anchor:[0,0,0],anchorPolicy:"explicit",pivot:[0,0,0],pivotPolicy:"explicit",...(draft.domain === undefined ? {} : {domain:draft.domain})} : {
          geometry:draft.geometry,material:draft.material,instanceState:draft.instanceState,
          ...(draft.semantic === undefined ? {} : {semantic:draft.semantic}),
          ...(draft.collisionMode === undefined ? {} : {game:{collisionMode:draft.collisionMode}})
        })
      };
    });

    return deepFreeze({
      runId: normalized.runId,
      baseVersion: normalized.baseVersion,
      handles: handleMap,
      objects,
      command: {
        type: "selection.duplicate",
        source: "program-plan",
        sourceIds: [],
        copyCount: objects.length,
        objects
      }
    });
  }

  commit(plan) {
    const compiled = this.validate(plan);

    if (!compiled.objects.length) {
      return Object.freeze({
        changed: false,
        runId: compiled.runId,
        createdIds: [],
        handles: compiled.handles,
        reason: "plan-empty",
        revision: this.sandbox.revision
      });
    }

    const beforeRevision = this.sandbox.revision;
    const dryRun = this.sandbox.reducer(
      this.sandbox.getSnapshot(),
      structuredClone(compiled.command)
    );

    if (
      !dryRun ||
      dryRun.state === this.sandbox.getSnapshot() ||
      dryRun.changes?.length !== compiled.objects.length
    ) {
      throw new Error("Reducer recusou a transação espacial.");
    }
    if (this.sandbox.revision !== beforeRevision) {
      throw new Error("Sandbox mudou durante a validação do plano.");
    }

    const assetsBefore = this.appearanceRuntime.exportAssets();

    try {
      const appearances = internMaterials(
        this.appearanceRuntime,
        compiled.objects
      );
      const command = {
        ...compiled.command,
        objects: compiled.objects.map(object => {
          if (object.kind === "group") return structuredClone(object);
          const next = {
            ...structuredClone(object),
            appearanceId: appearances.get(JSON.stringify(object.material))
          };
          delete next.material;
          return next;
        })
      };
      const changed = this.sandbox.dispatch(command);

      if (!changed) {
        throw new Error("Sandbox recusou o commit espacial.");
      }
    } catch (error) {
      this.appearanceRuntime.importAssets(assetsBefore, {
        replace: true
      });
      throw error;
    }

    const createdIds = compiled.objects.map(object => object.id);
    this.editor.selection.replaceMany(
      createdIds.map(objectId => ({
        kind: "object",
        regionId: this.regionId,
        objectId
      })),
      { activeObjectId: createdIds.at(-1) }
    );

    return deepFreeze({
      changed: true,
      runId: compiled.runId,
      createdIds,
      handles: compiled.handles,
      commandCount: compiled.objects.length,
      revision: this.sandbox.revision
    });
  }
}

function normalizePlan(plan) {
  if (!plan || typeof plan !== "object") {
    throw new TypeError("Plano espacial inválido.");
  }
  if (plan.planVersion !== PROGRAM_PLAN_VERSION) {
    throw new Error("Versão de plano espacial incompatível.");
  }
  if (!Array.isArray(plan.commands)) {
    throw new TypeError("Plano espacial sem comandos.");
  }

  return {
    runId: nonEmptyString(plan.runId, "runId"),
    baseVersion: nonNegativeInteger(plan.baseVersion, "baseVersion"),
    commands: structuredClone(plan.commands)
  };
}

function internMaterials(runtime, objects) {
  const groups=new Map();
  for(const object of objects){if(object.kind==="group")continue;const key=JSON.stringify(object.material);const entry=groups.get(key)??{material:object.material,count:0};entry.count++;groups.set(key,entry);}
  const appearances=new Map();
  for(const [key,{material,count}] of groups){
    const created=runtime.internLegacyMaterial(material);
    if(material.parameters?.surfaceMaps && !sameMapsM2(runtime.legacyMaterial(created.appearanceId).parameters?.surfaceMaps,material.parameters.surfaceMaps))throw Error("Catálogo não preservou mapas da criação.");
    if(count>1)runtime.retainAppearance(created.appearanceId,count-1);
    appearances.set(key,created.appearanceId);
  }
  return appearances;
}


function objectValue(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError(`${label} deve formar um objeto.`);
  }
  return value;
}

function finiteVector(value, length, label) {
  if (!Array.isArray(value) || value.length !== length) {
    throw new TypeError(`${label} deve conter ${length} números.`);
  }
  return value.map(component => {
    const number = Number(component);
    if (!Number.isFinite(number)) {
      throw new TypeError(`${label} contém valor não finito.`);
    }
    return number;
  });
}

function nonEmptyString(value, label) {
  const normalized = String(value ?? "").trim();
  if (!normalized) throw new TypeError(`${label} deve ser texto não vazio.`);
  return normalized;
}

function nonNegativeInteger(value, label) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw new RangeError(`${label} deve ser inteiro não negativo.`);
  }
  return number;
}

function deepFreeze(value, visited = new WeakSet()) {
  if (!value || typeof value !== "object" || visited.has(value)) return value;
  visited.add(value);
  for (const child of Object.values(value)) deepFreeze(child, visited);
  return Object.freeze(value);
}
