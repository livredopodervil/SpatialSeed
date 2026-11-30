export const representations=['3d','semirrealista','svg','original','text'];
export const key=('gamebras-s147-appearance:'+(new URLSearchParams(location.search).get('room')||'fs:.:0'));
export function visible(rule,mode){return !rule?.representations||rule.representations.includes(mode)}
export function appearance(o,rules={}){return rules[o.id]??(o.id.replace(/^adj-\d+-/,'').startsWith('floor-')?{kind:'surface',asset:'ceramica'}:o.id.replace(/^adj-\d+-/,'').startsWith('wall-')?{kind:'surface',asset:'parede'}:null)}
export function readRules(storage){try{return JSON.parse(storage.getItem(key)||'{}')||{}}catch{return {}}}
export function projectFor(project,rules,mode){return project.scene.objects.map(o=>({id:o.id,position:o.position,rotation:o.rotation,scale:o.scale,appearance:appearance(o,rules),visualEnabled:visible(appearance(o,rules),mode)}))}
