import { normalizeDomainBounds } from "../../instance-graph/src/index.js";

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
  "collisionMode",
  "semantic",
  "domain"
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
      if (Object.hasOwn(options,"domain")) throw Error("Use spatial.domain para definir um volume.");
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
      if (!source || typeof source !== "object" || Array.isArray(source) || Object.keys(source).some(k=>!["name","position","rotation","scale","parent","domain"].includes(k))) throw Error("Opções de grupo inválidas.");
      const normalized = normalizeCreationOptions("group", source);
      delete normalized.geometry;
      if (source.domain !== undefined) normalized.domain = normalizeDomainBounds(source.domain);
      const handle = run.createHandle("object");
      run.emit(SPATIAL_CREATE_COMMAND, {handle, nodeKind:"group", ...normalized});
      return handle;
    },

    domain(options = {}) {
      const source = clone(options, "Domínio");
      if (!source || typeof source !== "object" || Array.isArray(source) || Object.keys(source).some(k=>!["name","parent","position","rotation","scale","bounds"].includes(k))) throw Error("Opções de domínio inválidas.");
      const {bounds, ...groupOptions} = source;
      return facade.group({...groupOptions, domain:normalizeDomainBounds(bounds)});
    },

    // Compound constructor: expands to ordinary, reviewable creation intents.
    room(options = {}) {
      const source = clone(options, "Cômodo");
      const keys = ["name", "parent", "position", "rotation", "scale", "size", "thickness", "door", "wallColor", "floorColor"];
      if (!source || typeof source !== "object" || Array.isArray(source) || Object.keys(source).some(k => !keys.includes(k))) throw Error("Opções de cômodo inválidas.");
      if (!supportedSet.has("box")) throw Error("Cômodo exige geometria box autorizada.");
      const [w,h,d] = finiteVector(source.size ?? [6,3,5], 3, "size");
      const t = source.thickness ?? 0.15;
      if (![w,h,d,t].every(v => typeof v === "number" && Number.isFinite(v) && v >= 0.001 && v <= 10000)) throw Error("Dimensões do cômodo inválidas.");
      const door = source.door ?? false;
      let opening = null;
      if (door !== false) {
        if (!door || typeof door !== "object" || Array.isArray(door) || Object.keys(door).some(k => !["width","height"].includes(k))) throw Error("Porta inválida.");
        const dw=door.width, dh=door.height;
        if (![dw,dh].every(v=>typeof v === "number" && Number.isFinite(v) && v >= 0.001) || (w-dw)/2 < 0.001 || h-dh < 0.001) throw Error("Abertura deve caber na parede.");
        opening = [dw,dh];
      }
      const name = nonEmptyString(source.name ?? "Cômodo", "name");
      const wallColor=nonEmptyString(source.wallColor ?? "#b7c5d2", "wallColor");
      const floorColor=nonEmptyString(source.floorColor ?? "#777d82", "floorColor");
      const count = opening ? 8 : 6;
      if (run.commandCount + count > run.maxCommands) throw Error("Cômodo excede limite de comandos.");
      const groupOptions = {name};
      for (const key of ["parent","position","rotation","scale"]) if (source[key] !== undefined) groupOptions[key]=source[key];
      const group = facade.domain({...groupOptions,bounds:{min:[-w/2,0,-d/2],max:[w/2,h,d/2]}});
      const part = (label,role,size,position,color) => facade.create("box", {parent:group,name:`${name} / ${label}`,size,position,color,collisionMode:"solid",semantic:{role,tags:["room-part"]}});
      part("Piso","floor",[w+2*t,t,d+2*t],[0,-t/2,0],floorColor);
      part("Oeste","wall",[t,h,d+2*t],[-(w+t)/2,h/2,0],wallColor);
      part("Leste","wall",[t,h,d+2*t],[(w+t)/2,h/2,0],wallColor);
      part("Fundo","wall",[w,h,t],[0,h/2,-(d+t)/2],wallColor);
      const z=(d+t)/2;
      if (opening) {
        const [dw,dh]=opening, side=(w-dw)/2;
        part("Frente esquerda","wall",[side,h,t],[-(w+dw)/4,h/2,z],wallColor);
        part("Frente direita","wall",[side,h,t],[(w+dw)/4,h/2,z],wallColor);
        part("Verga","wall",[dw,h-dh,t],[0,(h+dh)/2,z],wallColor);
      } else part("Frente","wall",[w,h,t],[0,h/2,z],wallColor);
      return group;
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
  if (source.semantic !== undefined) result.semantic = normalizeSpatialSemantic(source.semantic);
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

// Data only: no executable behavior, authority, or implicit references.
export function normalizeSpatialSemantic(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).some(k => !["role","tags"].includes(k))) throw Error("Semântica inválida.");
  const token = v => {
    if (typeof v !== "string" || !/^[a-z][a-z0-9._-]{0,63}$/.test(v)) throw Error("Identificador semântico inválido.");
    return v;
  };
  const tags = value.tags ?? [];
  if (!Array.isArray(tags) || tags.length > 16) throw Error("Tags semânticas inválidas.");
  return {role: token(value.role), tags: [...new Set(tags.map(token))].sort()};
}
