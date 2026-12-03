// Experimental regional directory over the existing SSLAB2 codec. No renderer,
// geometry generation, transform math or expression evaluation belongs here.
import {byteSource,readRange,subSource,openProject,encodeProject} from './ProjectStorageCodec.mjs';
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const MAGIC='SSREG1\r\n',HEADER=44,MAX_INDEX=16*1024*1024;
const fail=m=>{throw Error(m)};
const hash=async b=>new Uint8Array(await crypto.subtle.digest('SHA-256',b));
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const idOK=v=>typeof v==='string'&&v.length>0&&v.length<=256;
const boxOK=b=>b&&vec(b.min)&&vec(b.max)&&b.min.every((v,i)=>v<b.max[i]);
const contains=(box,p)=>vec(p)&&p.every((v,i)=>v>=box.min[i]&&v<=box.max[i]);
function directory(index,payloadSize){
 if(index?.format!=='spatialseed-regional-lab/1'||!Array.isArray(index.regions)||!index.regions.length||!idOK(index.root))fail('Diretório regional inválido');
 const byId=new Map(),children=new Map();let offset=0;
 for(const r of index.regions){
  if(!idOK(r.id)||byId.has(r.id)||r.offset!==offset||!Number.isSafeInteger(r.bytes)||r.bytes<44||r.bytes>512*1024*1024||!Number.isSafeInteger(offset+r.bytes))fail('Registro regional inválido');
  if(r.id===index.root?r.parent!==null||r.bounds!==null:!idOK(r.parent)||!boxOK(r.bounds))fail('Contenção regional inválida');
  if(r.frame!==null&&(!r.frame||!vec(r.frame.offset)||!Number.isFinite(r.frame.scale)||r.frame.scale<=0))fail('Referencial inválido');
  byId.set(r.id,r);offset+=r.bytes;
 }
 if(offset!==payloadSize||!byId.has(index.root))fail('Extensão regional inválida');
 for(const r of byId.values()){if(r.parent===null)continue;if(!byId.has(r.parent))fail('Pai inexistente');if(!children.has(r.parent))children.set(r.parent,[]);children.get(r.parent).push(r);}
 const visited=new Set(),stack=[index.root];while(stack.length){const id=stack.pop();if(visited.has(id))fail('Ciclo regional');visited.add(id);for(const r of children.get(id)??[])stack.push(r.id);}if(visited.size!==byId.size)fail('Regiões desconectadas ou cíclicas');
 return {byId,children};
}
// Regions are authored/partitioned explicitly. A flat project is NOT silently split.
// The resulting Blob is a lab container; save paths in the editor are untouched.
export async function packRegions(records,{root,chunkBytes=65536}={}){
 const regions=[],payload=[];let offset=0;
 for(const r of records){const packed=await encodeProject(typeof r.document==='string'?r.document:JSON.stringify(r.document),{chunkBytes});regions.push({id:r.id,parent:r.parent??null,bounds:r.bounds??null,frame:r.frame??null,offset,bytes:packed.bytes.length});offset+=packed.bytes.length;payload.push(packed.bytes);}
 const index={format:'spatialseed-regional-lab/1',root,regions};directory(index,offset);const m=enc.encode(JSON.stringify(index));if(m.length>MAX_INDEX)fail('Diretório grande demais');const header=new Uint8Array(HEADER);header.set(enc.encode(MAGIC));new DataView(header.buffer).setUint32(8,m.length,true);header.set(await hash(m),12);return new Blob([header,m,...payload],{type:'application/octet-stream'});
}
export async function openRegions(input){
 const source=byteSource(input);const header=await readRange(source,0,HEADER);if(dec.decode(header.subarray(0,8))!==MAGIC)fail('Assinatura regional inválida');const n=new DataView(header.buffer,header.byteOffset,header.byteLength).getUint32(8,true);if(!n||n>MAX_INDEX||HEADER+n>source.size)fail('Diretório inválido');const raw=await readRange(source,HEADER,n);if(!equal(await hash(raw),header.subarray(12)))fail('Hash de diretório inválido');
 const index=JSON.parse(dec.decode(raw)),base=HEADER+n,{byId,children}=directory(index,source.size-base);let readBytes=base,readCalls=2;const counted={size:source.size,read:async(o,len)=>{const b=await readRange(source,o,len);readBytes+=len;readCalls++;return b;}};
 function record(id){const r=byId.get(id);if(!r)fail('Região inexistente');return r;}
 async function openRegion(id,options){const r=record(id);return openProject(subSource(counted,base+r.offset,r.bytes),options);}
 return Object.freeze({root:index.root,describe:id=>structuredClone(record(id)),children:id=>{record(id);return structuredClone(children.get(id)??[]);},openRegion,async readRegion(id){return (await openRegion(id)).readDocument();},stats:()=>({sourceBytes:source.size,indexBytes:base,readBytes,readCalls,regions:byId.size})});
}
// This is an I/O residency demonstrator, NOT a scene manager. Observer points are
// provided in the current parent frame by the caller; do not duplicate ScaleWindow.
// Opaque interiors require an explicit entry event. A renderer may separately
// request visible descendants through a door/window using openRegion.
export async function createObserverReader(archive){
 let active=archive.root,document=await archive.readRegion(active),busy=false;
 async function transition(id){if(busy)fail('Transição em andamento');busy=true;try{const next=await archive.readRegion(id);active=id;document=next;return snapshot();}finally{busy=false;}}
 function snapshot(){return {active,document,children:archive.children(active)};}
 return Object.freeze({snapshot,async enter(id,observerInParent){const r=archive.describe(id);if(r.parent!==active||!contains(r.bounds,observerInParent))fail('Observador fora do volume filho ou região não adjacente');return transition(id);},async exit(){const p=archive.describe(active).parent;if(p===null)fail('Já está na raiz');return transition(p);}});
}
