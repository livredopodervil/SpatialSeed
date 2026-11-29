export const representations=['3d','semirrealista','svg','original','text'];
export const key=('gamebras-s139-appearance:'+(new URLSearchParams(location.search).get('room')||'entrada'));
export function visible(rule,mode){return !rule?.representations||rule.representations.includes(mode)}
export function appearance(o,rules={}){return rules[o.id]??(o.id.startsWith('floor-')?{kind:'surface',asset:'ceramica'}:o.id.startsWith('wall-')?{kind:'surface',asset:'parede'}:null)}
export function readRules(storage){try{return JSON.parse(storage.getItem(key)||'{}')||{}}catch{return {}}}
export function projectFor(project,rules,mode){return project.scene.objects.map(o=>({id:o.id,position:o.position,rotation:o.rotation,scale:o.scale,appearance:appearance(o,rules),visualEnabled:visible(appearance(o,rules),mode)}))}
