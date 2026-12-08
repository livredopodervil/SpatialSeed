import {analyzeCapabilities,selectCanonicalCatalog} from './distribution-capabilities.mjs';
import {parse} from './distribution-vendor/acorn.mjs';
// D1.3: runtime dependency discovery from the current source, never a project-specific build plan.
const W='apps/web/', P=W+'player/', CAT=P+'catalog.json', SF=W+'assets/audio/soundfonts/';
const enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
const roots=[W+'index.html',W+'boot.js',W+'main.js',W+'bootstrap/createWebRuntime.js',W+'build-info.json',W+'style.css',W+'config/ui.default.json',W+'config/application.default.json',P+'index.html',P+'player.mjs',CAT,'index.html'];
const notice=/^(licen[cs][eç]|licen[çc]a|copying|copyright|notice|credits|cr[eé]ditos|proveni[eê]ncia|third[-_ ]?party|attribution)(?:[._ -]|$)/i;
const resource=/\.(?:m?js|css|json|glb|gltf|png|jpe?g|webp|svg|wav|mp3|sf[23]|wasm|spatialseed|ssbin|html|bin|ogg|webm|mp4|woff2?|ttf|otf|mid|midi)(?:[?#].*)?$/i;
const unique=a=>[...new Set(a)];
const dirname=p=>p.slice(0,p.lastIndexOf('/')+1);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normalize(p){const a=[];for(const s of p.split('/')){if(!s||s==='.')continue;if(s==='..'){if(!a.length)return null;a.pop();}else a.push(s);}return a.join('/');}
function one(s,a,b){if(s.split(a).length!==2)throw Error('Contrato do Player mudou: '+a.slice(0,90));return s.replace(a,()=>b);}
function removeManifest(s){return s.replace(/<link\b[^>]*\brel=["']manifest["'][^>]*>/gi,'');}
// D1.4.2a: the same explicit surface boundary is used by the full web shell and the exporter.
export function stripAuthoringNavigation(s){
 const tag=/<script\b[^>]*\bdata-ss-capability="authoring\.navigation"[^>]*>[\s\S]*?<\/script>/g;
 const matches=[...s.matchAll(tag)];
 if(matches.length>1)throw Error('Contrato authoring.navigation duplicado');
 if(matches.length===1){
  const expected='<script type="module" data-ss-capability="authoring.navigation">\nif (!document.documentElement.classList.contains("ss-player-frame")) {\n  await import("./systems/editor-actions.js");\n}\n</script>';
  if(matches[0][0]!==expected)throw Error('Contrato authoring.navigation divergente');
  return s.replace(tag,'');
 }
 if(s.includes('src="./systems/editor-actions.js"'))throw Error('Shell de autoria ainda não migrado para D1.4.2a');
 return s; // synthetic or alternative shell without this capability
}
function text(b){return dec.decode(b);}
function inline(s){return enc.encode(s);}
function quoted(s){return [...s.matchAll(/(["'`])((?:\.{1,2}\/|(?:apps|packages|vendor|examples|assets)\/)[^\r\n]*?)\1/g)].map(m=>m[2]);}
// D1.3a: actual ECMAScript syntax, never quoted prose or method names.
export function moduleReferences(source,{program=false}={}){
 const code=program?source.replace(/^\s*program\b/, ''):source;
 let ast;
 const opts={ecmaVersion:'latest',allowReturnOutsideFunction:program,allowHashBang:true};
 try{ast=parse(code,{...opts,sourceType:'module'});}catch(first){try{ast=parse(code,{...opts,sourceType:'script'});}catch{throw first;}}
 const refs=[],stack=[ast];
 while(stack.length){const n=stack.pop();if(!n||typeof n.type!=='string')continue;
  if(['ImportDeclaration','ExportNamedDeclaration','ExportAllDeclaration','ImportExpression'].includes(n.type)){
   const v=n.source;if(v?.type==='Literal'&&typeof v.value==='string')refs.push(v.value);
   else if(v?.type==='TemplateLiteral'&&v.expressions.length===0)refs.push(v.quasis[0].value.cooked);
  }
  for(const v of Object.values(n)){if(Array.isArray(v)){for(const x of v)if(x&&typeof x.type==='string')stack.push(x);}else if(v&&typeof v.type==='string')stack.push(v);}
 }
 return unique(refs);
}
function scriptSources(s){const out=[];for(const m of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){const type=m[1].match(/\btype\s*=\s*(["'])(.*?)\1/i)?.[2]?.toLowerCase();if(!type||['module','text/javascript','application/javascript','text/ecmascript','application/ecmascript'].includes(type))out.push(m[2]);}return out;}

function markup(s){const refs=[],maps={};for(const m of s.matchAll(/<(script|img|source|audio|video|iframe|embed|input|link)\b([^>]*)>/gi)){const a={};for(const x of m[2].matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs))a[x[1].toLowerCase()]=x[3];if(m[1].toLowerCase()==='link'){if(/^(stylesheet|icon|apple-touch-icon|modulepreload|preload)$/.test(a.rel)&&a.href)refs.push(a.href);}else for(const k of ['src','poster'])if(a[k])refs.push(a[k]);}for(const m of s.matchAll(/<script\b[^>]*\btype=["']importmap["'][^>]*>(.*?)<\/script\s*>/gis))Object.assign(maps,JSON.parse(m[1]).imports??{});return {refs,maps,scripts:[...s.matchAll(/<script\b[^>]*>(.*?)<\/script\s*>/gis)].map(m=>m[1]).join('\n')};}
function customize(raw,project,stage){
 const title=escape(project.title), entry={title:project.title,description:'Aplicativo SpatialSeed',path:'./'+stage.slice(P.length)};
 let doc=removeManifest(text(raw.get(P+'index.html'))).replace(/<!-- D1\.2:BEGIN -->[\s\S]*?<!-- D1\.2:END -->/g,'');
 doc=doc.replace(/<title>.*?<\/title>/is,()=>'<title>'+title+'</title>');
 doc=one(doc,'</head>','<style>#library:not([hidden]){position:fixed;inset:0;max-width:none;width:auto;overflow:auto;margin:0;background:#101e2e;color:#edf6ff;padding:clamp(20px,5vw,50px);box-sizing:border-box}#library header,#library .intro,#library .llm-help,#library .toolbar,#library footer,#library .layout>section:first-child,#library #editor,#library #recovery{display:none!important}#library .layout{display:block}#library .detail{max-width:660px;margin:24px auto;padding:18px}#library #start{min-height:56px;width:100%;font-size:18px}#library #status{display:block;max-width:660px;margin:auto;overflow-wrap:anywhere}</style></head>');
 doc=one(doc,'▶ Jogar','▶ Abrir / Launch').replaceAll('Voltar ao catálogo','Voltar / Back');
 doc=one(doc,'<button id="audit" hidden>Baixar auditoria</button>','');doc=one(doc,'<output id="status"','<button id="audit" hidden>Baixar auditoria</button><output id="status"');
 let js=text(raw.get(P+'player.mjs')).replace(/\/\/ D1\.2:BEGIN\n[\s\S]*?\/\/ D1\.2:END\n/g,'');
 js=one(js,"new URL('../',location.href)","new URL('../index.html',location.href)");js=one(js,'setTimeout(()=>{if(!frame&&!loading)warm();},300);','// D1.3: explicit launch only.');
 let runtime=stripAuthoringNavigation(removeManifest(text(raw.get(W+'index.html'))));runtime=one(runtime,"new URL('./player/',u)","new URL('./player/index.html',u)");
 let boot=one(text(raw.get(W+'boot.js')),'if (runtimeProfile && !navigator.serviceWorker?.controller) {','if (runtimeProfile) {');
 return new Map([[P+'index.html',inline(doc)],[P+'player.mjs',inline(js)],[W+'index.html',inline(runtime)],[W+'boot.js',inline(boot)],[CAT,inline(JSON.stringify({version:'spatialseed.player-index/1',entries:[entry]}))],[stage,inline(project.source)],['index.html',inline(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta http-equiv="refresh" content="0;url=apps/web/player/index.html"></head><body><a href="apps/web/player/index.html">${title}</a></body></html>`)]]);
}
export async function analyzeCurrentProject(project,{inventory,read,sha,safePath,progress=()=>{}}){
 if(inventory.schema!=='spatialseed.runtime-inventory/1'||!inventory.files||typeof inventory.files!=='object')throw Error('Inventário do motor incompatível.');
 if(typeof project.source!=='string'||!project.source.trim()||project.source.length>250000)throw Error('Fonte inválida.');
 let stageData=null;const program=/^program\s/.test(project.source.trim());if(!program){stageData=JSON.parse(project.source);if(stageData.version!=='spatialseed.stage/1'||typeof stageData.geometry!=='string'||typeof stageData.system!=='string'||!Array.isArray(stageData.entry))throw Error('Pacote incompatível.');}
 // Keep original catalog directory for relative asset references; new/imported projects have their own source path.
 const original=typeof project.path==='string'&&project.path.startsWith('./catalog/')?normalize(P+project.path):null;
 const stage=original?.startsWith(P+'catalog/')&&original.endsWith(program?'.ss':'.stage.json')?safePath(original):P+'catalog/exported-project.'+(program?'ss':'stage.json');
 const index=new Map(Object.entries(inventory.files));for(const [p,x] of index){safePath(p);if(!Number.isSafeInteger(x.bytes)||x.bytes<0||!/^[a-f0-9]{64}$/.test(x.sha256))throw Error('Inventário inválido: '+p);}
 const cached=new Map();let transferred=0;async function getRaw(p){if(cached.has(p))return cached.get(p);const info=index.get(p);if(!info)throw Error('Motor: arquivo ausente '+p);if(transferred+info.bytes>150_000_000)throw Error('Limite de memória para exportação.');const b=await read(p);if(b.length!==info.bytes||await sha(b)!==info.sha256)throw Error('Arquivo divergente da versão do motor: '+p);transferred+=b.length;cached.set(p,b);return b;}
 for(const p of [P+'index.html',P+'player.mjs',W+'index.html',W+'boot.js'])await getRaw(p);
 const changed=customize(cached,project,stage), attachments=new Map();
 for(const item of project.assets??[]){const relative=safePath(item.path),path=safePath(dirname(stage)+relative);if(index.has(path)||changed.has(path)||attachments.has(path))throw Error('Recurso local conflita com arquivo existente: '+path);if(!Number.isSafeInteger(item.file.size)||item.file.size<0||item.file.size>150_000_000)throw Error('Recurso local acima do limite: '+path);attachments.set(path,item.file);}
 const available=p=>changed.has(p)||index.has(p)||attachments.has(p);
 const currentHash=await sha(inline(project.source));const capabilities=analyzeCapabilities(stageData,project.source);const excludedEdges=new Map();
 if(text(cached.get(W+'index.html')).includes('data-ss-capability="authoring.navigation"'))excludedEdges.set(W+'index.html → authoring.navigation',{from:W+'index.html',to:W+'systems/editor-actions.js',reason:'authoring.navigation: interface completa, não Player'});
 const files=new Map(), reasons=new Map(), queue=[], missing=new Set(), dynamic=new Set(), external=new Set(), optionalMissing=new Set(), exclusions=new Set();
 const maps=markup(text(changed.get(W+'index.html'))).maps;
 const omit=p=>p===W+'pwa/precache-manifest.json'||p===W+'service-worker.js';
 function add(p,from,reason,required=true){const why=capabilities.optionalEdge(from,p,reason);if(why){excludedEdges.set(from+' → '+p,{from,to:p,reason:why});return;}if(!available(p)){if(required)missing.add(`${from} → ${p} (${reason})`);return;}safePath(p);if(omit(p)){exclusions.add(p);return;}if(!reasons.has(p)){reasons.set(p,new Set());queue.push(p);}reasons.get(p).add(`${from} · ${reason}`);}
 function resolve(from,ref,reason,required=false){ref=ref.trim();let path=ref.split(/[?#]/,1)[0];if(!path||/^(data:|blob:|mailto:|javascript:)/i.test(path))return;if(/^(https?:|\/\/)/i.test(path)){external.add(from+' → '+ref);return;}if(path.includes('${')||/[\n\r<>*\\]/.test(path)){if(required)dynamic.add(from+' → '+ref.slice(0,180));return;}try{path=decodeURIComponent(path);}catch{return;}
 if(reason==='module'&&!/^(\.\.?\/|\/)/.test(path)){const key=Object.keys(maps).filter(k=>k===path||k.endsWith('/')&&path.startsWith(k)).sort((a,b)=>b.length-a.length)[0];if(key){resolve(W+'index.html',maps[key]+(key.endsWith('/')?path.slice(key.length):''),'importmap',true);}else missing.add(from+' → módulo '+path);return;}
 if(path.startsWith('/')){dynamic.add(from+' → URL absoluta '+path);return;}
 let candidates=[normalize(dirname(from)+path)];if(/^(apps|packages|vendor|examples|assets)\//.test(path))candidates.unshift(normalize(path));if(!['module','importmap','html','css','gltf'].includes(reason))candidates.push(...[W,P,''].map(b=>normalize(b+path)));candidates=unique(candidates.filter(Boolean));
 let hits=candidates.filter(available);if(!hits.length&&path.endsWith('/'))hits=candidates.map(p=>p+'/index.html').filter(available);if(!hits.length){if(required)missing.add(from+' → '+ref+' ('+reason+')');else if(resource.test(ref))optionalMissing.add(from+' → '+ref);return;}for(const p of hits)add(p,from,reason,required);
 }
 for(const p of [...roots,stage])add(p,'<entry>','root');
 if(capabilities.requirements.canonical?.length)add(P+'canonical-assets.json','<capability>','canonical-assets');
 if(stageData?.context?.presentation?.stringInstrument===true){for(const p of [P+'geometric-music.html',SF+'TimGM6mb.sf2',SF+'COPYRIGHT-DEBIAN.txt',SF+'LICENSE-GPL-2.txt',SF+'PROVENIENCIA.md'])add(p,'<capability>','stringInstrument');}
 // Explicit project resource declarations are a generic contract, independent of the catalog.
 if(stageData?.distribution?.resources!==undefined){if(!Array.isArray(stageData.distribution.resources)||stageData.distribution.resources.some(x=>typeof x!=='string'))throw Error('distribution.resources deve ser uma lista de caminhos.');for(const p of stageData.distribution.resources)resolve(stage,p,'declared-resource',true);}
 function scan(p,b){for(const required of capabilities.requiredResources(p))add(required,p,'capability-resource',true);let ext=p.slice(p.lastIndexOf('.')).toLowerCase();if(ext==='.glb'){const d=new DataView(b.buffer,b.byteOffset,b.byteLength);if(b.length<20||d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==b.length||d.getUint32(16,true)!==0x4e4f534a||d.getUint32(12,true)>b.length-20){dynamic.add(p+' → GLB não inspecionado');return;}b=b.subarray(20,20+d.getUint32(12,true));ext='.gltf';}
 if(!['.js','.mjs','.cjs','.ss','.html','.css','.json','.webmanifest','.svg','.gltf','.spatialseed'].includes(ext))return;let code;try{code=text(b);}catch{dynamic.add(p+' → texto não UTF-8');return;}
 if(ext==='.html'){const h=markup(code);for(const r of h.refs)resolve(p,r,'html',true);code=h.scripts;}
 if(['.js','.mjs','.cjs','.html','.ss'].includes(ext)){for(const source of (ext==='.html'?scriptSources(text(b)):[code])){try{for(const r of moduleReferences(source,{program:ext==='.ss'}))resolve(p,r,'module',true);}catch(e){missing.add(p+' → análise sintática: '+e.message);}}for(const m of code.matchAll(/\b(?:import|fetch|new\s+URL|new\s+Worker|new\s+SharedWorker)\s*\(\s*(?!["'`])[^\r\n]{1,150}/g))if(dynamic.size<3000)dynamic.add(p+' → '+m[0]);}
 if(ext==='.css'){for(const m of code.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)|@import\s+["']([^"']+)["']/g))resolve(p,m[1]??m[2],'css',true);}
 if(['.json','.gltf','.webmanifest','.spatialseed'].includes(ext)){function walk(x,k){if(typeof x==='string'){if(ext==='.gltf'&&k==='uri')resolve(p,x,'gltf',true);else if(x.length<400&&resource.test(x))resolve(p,x,'json-resource',p===stage||(p===P+'canonical-assets.json'&&k==='src'));for(const r of quoted(x))resolve(p,r,'embedded-source',p===stage&&resource.test(r));}else if(x&&typeof x==='object')for(const [key,v] of Object.entries(x))walk(v,key);}try{walk(JSON.parse(code));}catch(e){dynamic.add(p+' → JSON: '+e.message);}}
 else if(!p.startsWith('vendor/')||/\/addons\//.test(p))for(const r of quoted(code))resolve(p,r,'literal',p===stage&&resource.test(r));
 }
 let total=0;async function drain(){for(let i=0;i<queue.length;i++){const p=queue[i];if(files.has(p))continue;if(files.size>=998)throw Error('Limite de arquivos ZIP excedido.');let b=changed.get(p)??(attachments.has(p)?new Uint8Array(await attachments.get(p).arrayBuffer()):await getRaw(p));if(p===P+'canonical-assets.json'&&capabilities.requirements.canonical!==null)b=inline(selectCanonicalCatalog(text(b),capabilities.requirements.canonical));total+=b.length;if(total>150_000_000)throw Error('Limite de memória excedido.');files.set(p,b);scan(p,b);progress(files.size,queue.length,p);}}
 await drain();const dirs=new Set(['']);for(const p of files.keys()){let dir=dirname(p);while(dir){dirs.add(dir);dir=dirname(dir.slice(0,-1));}}for(const p of index.keys())if(notice.test(p.split('/').at(-1))&&dirs.has(dirname(p)))add(p,'<license>','notice');await drain();
 const audit={schema:'spatialseed.distribution-audit/3',project:project.title,source_sha256:currentHash,stage,engine:inventory.engine,profile:'d142a-player-surface-conservative-code',capabilities:capabilities.requirements,capability_evidence:capabilities.decisions,excluded_edges:[...excludedEdges.values()],missing:[...missing],dynamic_sites:[...dynamic],external_references:[...external],optional_unresolved:[...optionalMissing],excluded:[...exclusions],unused_local_assets:[...attachments.keys()].filter(p=>!files.has(p)),files:[],license_status:'REVIEW_REQUIRED',browser_status:'PENDING',minimality:'conditional resources by contract; code closure remains conservative; dynamic coverage not proven'};
 for(const [path,bytes] of files)audit.files.push({path,bytes:bytes.length,sha256:await sha(bytes),required_by:[...reasons.get(path)]});
 if(missing.size){const e=Error('Dependências obrigatórias não resolvidas: '+missing.size+' — '+[...missing].slice(0,3).join('; '));e.audit=audit;throw e;}
 const other=[...files.keys()].filter(p=>p.startsWith(P+'catalog/')&&p.endsWith('.stage.json')&&p!==stage);if(other.length){const e=Error('Grafo contém outros projetos: '+other.join(', '));e.audit=audit;throw e;}
 files.set('SPATIALSEED-DISTRIBUTION.json',inline(JSON.stringify({schema:'spatialseed.distribution/3',project:project.title,source_sha256:currentHash,engine:inventory.engine,status:'EXPERIMENTAL_CANDIDATE',license_status:'REVIEW_REQUIRED'},null,2)));
 return {files:[...files].map(([path,bytes])=>({path,bytes})),audit};
}
