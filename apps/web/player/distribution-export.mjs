// SpatialSeed D1.3. Native browser export from the current source.
const enc=new TextEncoder(), ROOT=new URL('../../../',import.meta.url);
export function safePath(p){if(typeof p!=='string'||!p||p.startsWith('/')||p.includes('\\')||/[\x00-\x1f]/.test(p)||p.split('/').some(s=>!s||s==='.'||s==='..'||s==='.git'||s==='.ssh'||s==='.env'||s.startsWith('.env.'))||/\.(pem|key|p12|pfx)$/i.test(p))throw Error('Caminho inválido: '+p);return p;}
export async function sha(b){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');}
function urlFor(p,base){return new URL(safePath(p).split('/').map(encodeURIComponent).join('/'),base);}
async function get(url){const r=await fetch(url,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error(`HTTP ${r.status}: ${url.pathname}`);return r;}
import {analyzeCurrentProject} from './distribution-graph.mjs';
export async function analyze(project,progress=()=>{}){
 const inventory=await (await get(new URL('./distribution-runtime-inventory.json',import.meta.url))).json();
 return analyzeCurrentProject(project,{inventory,sha,safePath,progress,read:async p=>new Uint8Array(await (await get(urlFor(p,ROOT))).arrayBuffer())});
}
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function crc32(b){let c=0xffffffff;for(const x of b)c=crcTable[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function header(n){let bytes=new Uint8Array(n),d=new DataView(bytes.buffer);return {bytes,u16:(i,v)=>d.setUint16(i,v,true),u32:(i,v)=>d.setUint32(i,v,true)};}
async function compress(b){if(typeof CompressionStream==='function'&&b.length>64){try{const c=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());if(c.length<b.length)return {b:c,m:8};}catch{}}return {b,m:0};}
export async function zipFiles(files,progress=()=>{}){
 const parts=[],central=[];let offset=0,cs=0,i=0;const seen=new Set();if(files.length>1000)throw Error('Limite ZIP');
 for(const f of files){const name=enc.encode(safePath(f.path));if(seen.has(f.path)||name.length>65535)throw Error('Entrada duplicada ou longa');seen.add(f.path);const raw=f.bytes,{b,m}=await compress(raw),crc=crc32(raw);const l=header(30),c=header(46);
 l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x800);l.u16(8,m);l.u16(12,0x21);l.u32(14,crc);l.u32(18,b.length);l.u32(22,raw.length);l.u16(26,name.length);
 c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u16(10,m);c.u16(14,0x21);c.u32(16,crc);c.u32(20,b.length);c.u32(24,raw.length);c.u16(28,name.length);c.u32(42,offset);
 parts.push(l.bytes,name,b);central.push(c.bytes,name);offset+=30+name.length+b.length;cs+=46+name.length;progress(++i,files.length,f.path);
 }
 const end=header(22);end.u32(0,0x06054b50);end.u16(8,files.length);end.u16(10,files.length);end.u32(12,cs);end.u32(16,offset);return new Blob([...parts,...central,end.bytes],{type:'application/zip'});
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);}
function el(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n;}
export async function openDistribution(project){
 const dlg=el('dialog');dlg.style.cssText='max-width:min(92vw,560px);max-height:85vh;overflow:auto;color:inherit;background:#152233;border:1px solid #7593a5;border-radius:10px;padding:16px';const title=el('h2','Exportar: '+project.title),status=el('p','Analise o código atual. Se houver mídias locais, selecione a pasta de recursos antes da análise.');status.setAttribute('role','status');status.style.overflowWrap='anywhere';const close=el('button','Fechar');close.onclick=()=>dlg.close();dlg.addEventListener('close',()=>dlg.remove(),{once:true});const selectAssets=el('input');selectAssets.type='file';selectAssets.multiple=true;selectAssets.setAttribute('webkitdirectory','');selectAssets.setAttribute('aria-label','Pasta de recursos locais');const hint=el('small','Opcional: pasta que contém os recursos relativos à fonte (não selecione pastas pessoais). Somente referências encontradas serão incluídas.');const begin=el('button','Analisar projeto atual');begin.type='button';dlg.append(title,status,hint,selectAssets,begin,close);document.body.append(dlg);dlg.showModal();
 await new Promise(resolve=>{begin.onclick=()=>resolve();dlg.addEventListener('close',resolve,{once:true});});if(!dlg.isConnected)return;
 const assets=[...selectAssets.files].map(file=>({path:(file.webkitRelativePath||file.name).split('/').slice(file.webkitRelativePath?1:0).join('/'),file}));begin.remove();selectAssets.remove();hint.remove();
 try{const p=await analyze({...project,assets},(i,n,path)=>{status.textContent=`Analisando ${i}/${n}: ${path}`;});if(!dlg.isConnected)return;const total=p.files.reduce((s,x)=>s+x.bytes.length,0);status.textContent=`Candidato: ${p.files.length} arquivos, ${(total/1e6).toFixed(2)} MB antes da compactação. Dependências dinâmicas e licenças ainda exigem validação.`;
 const actions=el('div');actions.style.cssText='display:grid;gap:8px;margin:12px 0';const slug=project.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').slice(0,65)||'spatialseed';let busy=false;const buttons=[];
 function button(label,fn,disabled=false){const b=el('button',label);b.type='button';b.disabled=disabled;b.onclick=async()=>{if(busy)return;busy=true;buttons.forEach(x=>x.disabled=true);close.disabled=true;try{await fn();}catch(e){status.textContent='Interrompido: '+e.message;}finally{busy=false;buttons.forEach(x=>x.disabled=x.dataset.disabled==='1');close.disabled=false;}};if(disabled)b.dataset.disabled='1';buttons.push(b);actions.append(b);return b;}
 dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 const prog=(label)=>(i,n,path)=>{status.textContent=`${label} ${i}/${n}: ${path}`;};
 button('ZIP standalone',async()=>{const f=p.files;const z=await zipFiles(f,prog('Compactando'));download(z,slug+'-standalone.zip');status.textContent='ZIP candidato gerado: '+(z.size/1e6).toFixed(2)+' MB. Teste antes de publicar.';});
 button('Diretório standalone',async()=>{const parent=await window.showDirectoryPicker({mode:'readwrite'});const files=p.files;const name=slug+'-'+crypto.randomUUID();const folder=await parent.getDirectoryHandle(name,{create:true});for(const [i,f] of files.entries()){const bits=f.path.split('/'),file=bits.pop();let dir=folder;for(const bit of bits)dir=await dir.getDirectoryHandle(bit,{create:true});const h=await dir.getFileHandle(file,{create:true});const w=await h.createWritable();try{await w.write(f.bytes);await w.close();}catch(e){await w.abort().catch(()=>{});throw e;}prog('Gravando')(i+1,files.length,f.path);}status.textContent='Diretório criado: '+name+'. Sirva por HTTP(S).';},typeof window.showDirectoryPicker!=='function');
 button('HTML standalone (arquivo único — pendente)',async()=>{},true);
 if(typeof window.showDirectoryPicker!=='function')actions.append(el('small','Este navegador não oferece gravação de diretórios. Baixe o ZIP e extraia para obter a mesma estrutura.'));
 actions.append(el('small','HTML único não disponível: módulos ES, Workers e recursos binários ainda precisam de empacotamento autocontido. Não será gerado um HTML que dependa de arquivos externos.'));
 button('Código de incorporação (iframe)',async()=>{const text='<div style="width:100%;height:80vh"><iframe src="./project/index.html" title="SpatialSeed" style="width:100%;height:100%;border:0" allow="autoplay; fullscreen; accelerometer; gyroscope" allowfullscreen></iframe></div>';const a=el('textarea');a.value=text;a.readOnly=true;a.rows=5;a.style.width='100%';actions.append(a);a.select();status.textContent='Hospede o diretório exportado e ajuste src para o endereço de index.html.';});
 button('Baixar auditoria de dependências',async()=>{download(new Blob([JSON.stringify(p.audit,null,2)],{type:'application/json'}),slug+'-auditoria.json');status.textContent='Auditoria gerada.';});dlg.insertBefore(actions,close);
 }catch(e){status.textContent='Exportação indisponível: '+e.message;if(e.audit&&dlg.isConnected){const b=el('button','Baixar auditoria da análise');b.onclick=()=>download(new Blob([JSON.stringify(e.audit,null,2)],{type:'application/json'}),'spatialseed-d13-bloqueado.json');dlg.insertBefore(b,close);}}
}
