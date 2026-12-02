export const SPATIAL_CREATE_COMMAND = "object.create.geometry";

const CREATION_KEYS = new Set([
  "name",
  "position",
  "rotation",
  "placement",
  "color",
  "materialMaps",
  "scale",
  "parent",
  "collisionMode"
]);

export function createSpatialPlanningFacade({
  run,
  geometryTypes = [],
  allowMaterialMaps = false,
  allowScatter = false
} = {}) {
  if (
    !run ||
    typeof run.createHandle !== "function" ||
    typeof run.emit !== "function"
  ) {
    throw new TypeError("Execução espacial incompatível.");
  }

  const supported = Object.freeze(
    [...new Set(geometryTypes.map(normalizeType))].sort()
  );
  const supportedSet = new Set(supported);

  const facade = {
    geometries: supported,

    create(type, options = {}) {
      const normalizedType = normalizeType(type);

      if (!supportedSet.has(normalizedType)) {
        throw new Error(
          `Geometria não permitida no programa: ${normalizedType}.`
        );
      }

      if(Object.hasOwn(options,"materialMaps")&&!allowMaterialMaps)throw Error("Mapas não autorizados neste programa.");
      const normalized = normalizeCreationOptions(
        normalizedType,
        options
      );
      const handle = run.createHandle("object");

      run.emit(SPATIAL_CREATE_COMMAND, {
        handle,
        ...normalized
      });

      return handle;
    },

    group(options = {}) {
      const source = clone(options, "Grupo");
      if (!source || typeof source !== "object" || Array.isArray(source) || Object.keys(source).some(k=>!["name","position","rotation","scale","parent"].includes(k))) throw Error("Opções de grupo inválidas.");
      const normalized = normalizeCreationOptions("group", source);
      delete normalized.geometry;
      const handle = run.createHandle("object");
      run.emit(SPATIAL_CREATE_COMMAND, {handle, nodeKind:"group", ...normalized});
      return handle;
    },

    stats() {
      return Object.freeze({
        commandCount: run.commandCount,
        geometries: supported
      });
    }
  };

  if(allowMaterialMaps)facade.map = (args={})=>{
    if(!Array.isArray(args.targetIds)||!args.targetIds.length||args.targetIds.some(id=>typeof id!=="string"||!id))throw Error("spatial.map exige IDs explícitos de objetos existentes.");
    if(!Object.hasOwn(args,"descriptor"))throw Error("spatial.map exige descriptor (null remove).");
    return run.emit("appearance.maps.m2.set",clone(args,"Mapa de superfície"));
  };
  if (allowScatter) facade.scatter = (args = {}) => {
    if (!Array.isArray(args.targetIds) || !args.targetIds.length || args.targetIds.some(id => typeof id !== "string" || !id.trim() || id !== id.trim())) throw Error("spatial.scatter exige IDs explícitos de objetos existentes.");
    if (args.remove !== undefined && typeof args.remove !== "boolean") throw Error("remove deve ser booleano.");
    if (!args.remove && (!args.rule || typeof args.rule !== "object" || Array.isArray(args.rule))) throw Error("spatial.scatter exige rule ou remove:true.");
    return run.emit("surface.scatter.s1.set", clone(args, "Distribuição de superfície"));
  };
  return Object.freeze(facade);
}

function normalizeCreationOptions(type, options) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Opções de criação devem formar um objeto.");
  }

  const source = clone(options, "Opções de criação");
  const explicitGeometry = source.geometry ?? {};

  if (
    !explicitGeometry ||
    typeof explicitGeometry !== "object" ||
    Array.isArray(explicitGeometry)
  ) {
    throw new TypeError("geometry deve formar um objeto.");
  }

  const geometry = {
    ...explicitGeometry,
    ...Object.fromEntries(
      Object.entries(source).filter(([name]) =>
        name !== "geometry" && !CREATION_KEYS.has(name)
      )
    ),
    type
  };
  const result = { geometry };
  if (source.parent !== undefined) result.parent = clone(source.parent, "Pai");
  if (source.collisionMode !== undefined) {
    if (!["solid","sensor","none"].includes(source.collisionMode)) throw Error("collisionMode inválido.");
    result.collisionMode=source.collisionMode;
  }
  if (source.parent != null && source.placement !== undefined) throw Error("Use transformação local para nós com pai.");

  if (source.name !== undefined) {
    result.name = nonEmptyString(source.name, "name");
  }
  if (source.position !== undefined) {
    result.position = finiteVector(source.position, 3, "position");
  }
  if (source.scale !== undefined) {
    result.scale = finiteVector(source.scale, 3, "scale");
    if (result.scale.some(v => v <= 0)) throw new RangeError("scale exige três valores positivos.");
  }
  if (source.rotation !== undefined) {
    result.rotation = finiteVector(source.rotation, 4, "rotation");
  }
  if (source.placement !== undefined) {
    if (
      !source.placement ||
      typeof source.placement !== "object" ||
      Array.isArray(source.placement)
    ) {
      throw new TypeError("placement deve formar um objeto.");
    }
    result.placement = clone(source.placement, "placement");
  }
  if (source.color !== undefined) {
    result.color = nonEmptyString(source.color, "color");
  }

  if(source.materialMaps!==undefined){
    if(!Array.isArray(source.materialMaps)||source.materialMaps.length>16)throw Error("materialMaps deve ser uma lista de até 16 mapas.");
    result.materialMaps=source.materialMaps;
  }
  return clone(result, "Plano de criação");
}

function normalizeType(value) {
  return nonEmptyString(value, "type").toLowerCase();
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

function clone(value, label) {
  try {
    return structuredClone(value);
  } catch (error) {
    throw new TypeError(
      `${label} deve ser serializável por structuredClone.`,
      { cause: error }
    );
  }
}
