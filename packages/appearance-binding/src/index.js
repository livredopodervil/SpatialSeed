export {
  APPEARANCE_BINDING_VERSION,
  APPEARANCE_COLOR_MODES,
  APPEARANCE_MATERIAL_MODES,
  appearanceBindingForObject,
  appearanceBindingIdentity,
  appearanceMaterialReference,
  compactUniformFamilyColors,
  effectiveAppearanceColor,
  familyColorAt,
  inferAppearanceBinding,
  mergeAppearanceMaterial,
  multiplyHexColors,
  normalizeAppearanceBinding,
  normalizeHexColor,
  patchAppearanceBinding
} from "./AppearanceBinding.js?build=20260730-0041a";
export {
  AppearanceBindingService
} from "./AppearanceBindingService.js?build=20260730-0041b";
export { MaterialMapBatch, MATERIAL_MAP_COMMAND, applyMaterialMapList } from "./MaterialMapBatch.mjs";
export { sameMapsM2, materialMapsPatchM2, MAP_SLOTS } from "./MaterialSurfaceMaps.mjs";
