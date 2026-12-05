// SpatialSeed storage laboratory v2. Browser/Node Web APIs only; no scene mutation.
const MAGIC = new TextEncoder().encode('SSLAB2\r\n');
const enc = new TextEncoder(), dec = new TextDecoder('utf-8',{fatal:true});
const LIMIT = 512*1024*1024, CHUNK = 1024*1024;
const fail = m => { throw new Error(m); };
const equal = (a,b) => a.length===b.length && a.every((v,i)=>v===b[i]);
const hex = b => Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const digest = async b => new Uint8Array(await crypto.subtle.digest('SHA-256',b));
const hash = async b => hex(await digest(b));
const json = x => enc.encode(JSON.stringify(x,(_k,v)=>{if(typeof v==='number'&&!Number.isFinite(v))fail('Número não finito');return v;}));
const marker = '$sslab2Array';
const isMarker = v => v&&typeof v==='object'&&!Array.isArray(v)&&Object.hasOwn(v,marker);
const concat = (parts,limit=LIMIT) => { const n=parts.reduce((s,p)=>s+p.length,0); if(n>limit) fail('Limite de bytes excedido'); const b=new Uint8Array(n);let at=0;for(const p of parts){b.set(p,at);at+=p.length;}return b; };
async function streamBytes(b, decompress=false, limit=LIMIT) {
  const stream=new Blob([b]).stream().pipeThrough(decompress?new DecompressionStream('gzip'):new CompressionStream('gzip'));
  const r=stream.getReader(), parts=[];let n=0;
  try { while(true){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>limit)fail('Limite de descompressão excedido');parts.push(value);} } catch(e){await r.cancel().catch(()=>{});throw e;} finally{r.releaseLock();}
  return concat(parts,limit);
}
export const gzip = b => streamBytes(b);
function documentOf(text){const d=JSON.parse(text);if(d?.format!=='spatial-seed'||d.schemaVersion!==4||!d.scene||typeof d.scene!=='object')fail('Documento schema 4 esperado');return d;}
// Descriptors are discovered only below scene, never by interpreting expressions or program text.
// Paths identify fields, not entity identity. Empty arrays remain in JSON.
function* slots(o,path=['scene']) {
  if(!o||typeof o!=='object')return;
  const fields = o.type==='buffer' ? {positions:['f64',3],indices:['u32',0],normals:['f64',3],uvs:['f64',2],edges:['u32',2]} : o.type==='tube' ? {points:['f64',3]} : o.validated==='spatialseed-stroke-v1' ? {points:['f64',3]} : o.type==='explicit-trs-v1' ? {positions:['f64',0],rotations:['f64',0],scales:['f64',0],colors:['u32',0]} : {};
  for(const [k,v] of Object.entries(o)){
    const p=[...path,Array.isArray(o)?Number(k):k];
    if(Object.hasOwn(fields,k)) { yield {owner:o,key:k,path:p,kind:fields[k][0],width:fields[k][1]}; }
    else if(v&&typeof v==='object')yield* slots(v,p);
  }
}
function numericBlock(a,kind,width){
  if(!Array.isArray(a)||!a.length)return null;
  const values=width?a.flat():a;
  if(width&&a.some(p=>!Array.isArray(p)||p.length!==width))return null;
  const stride=kind==='f64'?8:4;
  if(values.some(x=>typeof x!=='number'||!Number.isFinite(x)||(kind==='u32'&&(!Number.isInteger(x)||x<0||x>0xffffffff||Object.is(x,-0)))))return null;
  if(values.length*stride>LIMIT)fail('Array excede limite');
  const b=new Uint8Array(values.length*stride),dv=new DataView(b.buffer);
  values.forEach((x,i)=>kind==='f64'?dv.setFloat64(i*stride,x,true):dv.setUint32(i*stride,x,true));return b;
}
function numericArray(b,kind,width){const stride=kind==='f64'?8:4;if(!b.length||b.length%stride||(width&&b.length%(width*stride)))fail('Bloco numérico desalinhado');const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),out=[];for(let i=0;i<b.length;i+=stride){const v=kind==='f64'?dv.getFloat64(i,true):dv.getUint32(i,true);if(!Number.isFinite(v))fail('Valor não finito');if(width){if((i/stride)%width===0)out.push([]);out.at(-1).push(v);}else out.push(v);}return out;}
export function isHybrid(b){return b.length>=8&&equal(b.subarray(0,8),MAGIC);}
export async function encodeProject(text,{chunkBytes=CHUNK,deduplicate=true}={}){
  if(!Number.isSafeInteger(chunkBytes)||chunkBytes<1||chunkBytes>LIMIT)fail('Tamanho de bloco inválido');
  const d=documentOf(text),refs=[],groups=[],arrays=[],byHash=new Map();let total=0,originalBytes=0,reused=0;
  for(const s of slots(d.scene)){
    if(isMarker(s.owner[s.key]))fail('Marcador reservado no documento');const b=numericBlock(s.owner[s.key],s.kind,s.width);if(!b)continue;
    originalBytes+=b.length;const h=await hash(b),key=`${s.kind}:${s.width}:${h}`;let id=deduplicate?byHash.get(key):undefined;
    // Verify equality as well as the hash, and never alias runtime entities.
    if(id!==undefined){const a=arrays[id],g=groups[a.block];if(!equal(b,g.parts[a.part]))fail('Colisão de hash');reused+=b.length;}
    else {let g=groups.at(-1);if(!g||g.bytes+b.length>chunkBytes){g={parts:[],bytes:0};groups.push(g);}id=arrays.length;arrays.push({block:groups.length-1,offset:g.bytes,bytes:b.length,kind:s.kind,width:s.width,sha256:h,part:g.parts.length});g.parts.push(b);g.bytes+=b.length;total+=b.length;if(total>LIMIT)fail('Limite de dados numéricos excedido');if(deduplicate)byHash.set(key,id);}
    refs.push({path:s.path,array:id});s.owner[s.key]={[marker]:id};
  }
  const compressed=[],blocks=[];
  for(const g of groups){const raw=concat(g.parts);const packed=await gzip(raw);compressed.push(packed);blocks.push({bytes:raw.length,packed:packed.length,sha256:await hash(raw)});}
  const meta=json({format:'spatialseed-storage-lab/2',document:d,refs,arrays:arrays.map(({part,...a})=>a),blocks});if(meta.length+total>LIMIT)fail('Limite total excedido');const m=await gzip(meta);const header=new Uint8Array(44);header.set(MAGIC);new DataView(header.buffer).setUint32(8,m.length,true);header.set(await digest(m),12);
  return {bytes:concat([header,m,...compressed]),stats:{references:refs.length,uniqueArrays:arrays.length,blocks:groups.length,numericBytes:originalBytes,storedNumericBytes:total,reusedBytes:reused}};
}
// One range reader for Blob/File, byte arrays and external seekable sources.
export function byteSource(input){
  if(input instanceof Uint8Array)return {size:input.length,read:async(offset,length)=>input.subarray(offset,offset+length)};
  if(input&&Number.isSafeInteger(input.size)&&typeof input.read==='function')return input;
  if(input&&Number.isSafeInteger(input.size)&&typeof input.slice==='function')return {size:input.size,read:async(o,n)=>new Uint8Array(await input.slice(o,o+n).arrayBuffer())};
  fail('Fonte de bytes inválida');
}
export async function readRange(source,offset,length){
  if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(length)||length<0||length>LIMIT||offset+length>source.size)fail('Intervalo inválido');
  const bytes=await source.read(offset,length);if(!(bytes instanceof Uint8Array)||bytes.length!==length)fail('Leitura incompleta');return bytes;
}
export function subSource(input,start,size){const source=byteSource(input);if(!Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(size)||size<0||start+size>source.size)fail('Subfonte inválida');return {size,read:(o,n)=>{if(!Number.isSafeInteger(o)||o<0||!Number.isSafeInteger(n)||n<0||o+n>size)fail('Intervalo fora da subfonte');return readRange(source,start+o,n);}};}
export async function openProject(input,{cacheBytes=8*CHUNK}={}){
  const source=byteSource(input);if(source.size>LIMIT||source.size<44||!Number.isSafeInteger(cacheBytes)||cacheBytes<0||cacheBytes>LIMIT)fail('Contêiner inválido');
  const header=await readRange(source,0,44);if(!isHybrid(header))fail('Assinatura inválida');
  const mlen=new DataView(header.buffer,header.byteOffset,header.byteLength).getUint32(8,true);if(!mlen||44+mlen>source.size)fail('Cabeçalho inválido');
  const m=await readRange(source,44,mlen);if(!equal(await digest(m),header.subarray(12,44)))fail('Hash do índice inválido');
  const meta=await streamBytes(m,true);const index=JSON.parse(dec.decode(meta));
  if(index.format!=='spatialseed-storage-lab/2'||!Array.isArray(index.blocks)||!Array.isArray(index.refs)||!Array.isArray(index.arrays))fail('Índice inválido');
  const d=index.document;if(d?.format!=='spatial-seed'||d.schemaVersion!==4||!d.scene)fail('Documento inválido');
  const offsets=[],spans=index.blocks.map(()=>[]);let cursor=44+mlen,budget=LIMIT-meta.length;
  const validHash=h=>typeof h==='string'&&/^[0-9a-f]{64}$/.test(h);
  for(const info of index.blocks){if(!Number.isSafeInteger(info.bytes)||info.bytes<1||info.bytes>budget||!Number.isSafeInteger(info.packed)||info.packed<1||cursor+info.packed>source.size||!validHash(info.sha256))fail('Intervalo de bloco inválido');offsets.push(cursor);cursor+=info.packed;budget-=info.bytes;}if(cursor!==source.size)fail('Dados excedentes');
  for(const a of index.arrays){const g=index.blocks[a.block];const stride=a.kind==='f64'?8:4;if(!Number.isSafeInteger(a.block)||!g||!Number.isSafeInteger(a.offset)||a.offset<0||!Number.isSafeInteger(a.bytes)||a.bytes<1||a.offset+a.bytes>g.bytes||!['f64','u32'].includes(a.kind)||![0,2,3].includes(a.width)||a.bytes%(stride*(a.width||1))||!validHash(a.sha256))fail('Array inválido');spans[a.block].push([a.offset,a.offset+a.bytes]);}
  spans.forEach((ss,i)=>{let end=0;for(const [a,b] of ss.sort((x,y)=>x[0]-y[0])){if(a!==end)fail('Sobreposição ou lacuna');end=b;}if(end!==index.blocks[i].bytes)fail('Bloco parcialmente referenciado');});
  const expected=new Map([...slots(d.scene)].filter(s=>isMarker(s.owner[s.key])).map(s=>[JSON.stringify(s.path),s]));const used=new Set(),refs=new Map();let expanded=meta.length;
  for(const r of index.refs){const key=JSON.stringify(r.path),s=expected.get(key),a=index.arrays[r.array];if(!s||!Number.isSafeInteger(r.array)||!a||s.kind!==a.kind||s.width!==a.width||s.owner[s.key][marker]!==r.array)fail('Referência inválida');expanded+=a.bytes;if(expanded>LIMIT)fail('Limite expandido excedido');refs.set(key,r.array);expected.delete(key);used.add(r.array);}
  if(expected.size||used.size!==index.arrays.length)fail('Array sem referência');
  const cache=new Map(),pending=new Map();let resident=0,readBytes=44+mlen,blockReads=0,epoch=0;
  async function block(i){if(cache.has(i)){const b=cache.get(i);cache.delete(i);cache.set(i,b);return b;}if(pending.has(i))return pending.get(i);const generation=epoch;const task=(async()=>{const info=index.blocks[i];const packed=await readRange(source,offsets[i],info.packed);readBytes+=packed.length;blockReads++;const raw=await streamBytes(packed,true,info.bytes);if(raw.length!==info.bytes||await hash(raw)!==info.sha256)fail('Integridade de bloco inválida');if(generation===epoch&&raw.length<=cacheBytes){while(resident+raw.length>cacheBytes){const k=cache.keys().next().value;resident-=cache.get(k).length;cache.delete(k);}cache.set(i,raw);resident+=raw.length;}return raw;})();pending.set(i,task);try{return await task;}finally{if(pending.get(i)===task)pending.delete(i);}}
  async function array(id){const a=index.arrays[id];if(!Number.isSafeInteger(id)||!a)fail('Array inexistente');const raw=(await block(a.block)).subarray(a.offset,a.offset+a.bytes);if(await hash(raw)!==a.sha256)fail('Hash de array inválido');return numericArray(raw,a.kind,a.width);}
  async function hydrate(copy,path){const decoded=new Map();for(const s of slots(copy,path)){if(!isMarker(s.owner[s.key]))continue;const id=refs.get(JSON.stringify(s.path));if(id===undefined)fail('Referência ausente');if(decoded.has(id))s.owner[s.key]=structuredClone(decoded.get(id));else{const value=await array(id);decoded.set(id,value);s.owner[s.key]=value;}}return copy;}
  return Object.freeze({
    definitionIds:()=>Object.keys(d.scene.instanceGraph?.definitions??{}),
    async readDefinition(id){const defs=d.scene.instanceGraph?.definitions??{};if(typeof id!=='string'||!Object.hasOwn(defs,id))fail('Definição inexistente');return hydrate(structuredClone(defs[id]),['scene','instanceGraph','definitions',id]);},
    async readDocument(){const copy=structuredClone(d);await hydrate(copy.scene,['scene']);return copy;},
    stats:()=>({sourceBytes:source.size,readBytes,blockReads,residentBinaryBytes:resident,metadataBytes:meta.length,blocks:index.blocks.length}),
    clearCache(){epoch++;cache.clear();pending.clear();resident=0;}
  });
}
export async function decodeProject(b){return (await openProject(b)).readDocument();}
