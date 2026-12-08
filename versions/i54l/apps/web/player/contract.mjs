// Player document selection, never evaluation. SES remains the only execution boundary.
export const MAX_SOURCE=250000, MAX_FILE=2000000, MAX_ENTRIES=32;
export function parseSource(text){
 if(typeof text!=='string'||text.length>MAX_SOURCE||!text.trim())throw Error('Código vazio ou acima do limite de 250 mil caracteres.');
 const source=text.trim();
 if(/^program\s/.test(source))return {kind:'program',source:source.replace(/^program\s+/,'')};
 let p;try{p=JSON.parse(source)}catch{throw Error('Use um pacote .stage.json válido ou código SpatialSeed iniciado por program.');}
 if(!p||p.version!=='spatialseed.stage/1'||typeof p.title!=='string'||typeof p.geometry!=='string'||typeof p.system!=='string'||!Array.isArray(p.entry))throw Error('Pacote spatialseed.stage/1 inválido.');
 return {kind:'stage',package:p};
}
export function importEntries(text,name='Importado'){
 if(typeof text!=='string'||text.length>MAX_FILE)throw Error('Arquivo acima do limite de 2 MB.');
 let obj;try{obj=JSON.parse(text)}catch{}
 if(obj?.version==='spatialseed.player-catalog/1'){
  if(!Array.isArray(obj.entries)||!obj.entries.length||obj.entries.length>MAX_ENTRIES)throw Error('Catálogo exige 1–32 entradas.');
  return obj.entries.map((e,i)=>{const source=typeof e?.source==='string'?e.source:JSON.stringify(e?.package);const parsed=parseSource(source);return {title:String(e?.title??parsed.package?.title??`Experiência ${i+1}`).slice(0,100),description:'Catálogo importado',source};});
 }
 const parsed=parseSource(text);return [{title:parsed.package?.title??name,description:'Arquivo importado',source:text}];
}
export function readPart(text,part){if(part==='package')return text;if(!['geometry','system'].includes(part))throw Error('Campo inválido.');const p=parseSource(text);if(p.kind!=='stage')throw Error('Geometria e sistema são campos de um pacote .stage.json.');return p.package[part];}
export function writePart(text,part,value){if(part==='package')return value;const p=parseSource(text);if(p.kind!=='stage'||!['geometry','system'].includes(part))throw Error('Campo inválido.');p.package[part]=value;return JSON.stringify(p.package,null,2);}
