// D1.4: analyze current catalog sources against one engine inventory, without running project code.
import {readFile,writeFile} from 'node:fs/promises';
import {analyzeCurrentProject} from '../apps/web/player/distribution-graph.mjs';
import {sha,safePath,zipFiles} from '../apps/web/player/distribution-export.mjs';
const root=new URL('../',import.meta.url),P='apps/web/player/';
const read=async p=>new Uint8Array(await readFile(new URL(safePath(p).split('/').map(encodeURIComponent).join('/'),root)));
const text=async p=>new TextDecoder().decode(await read(p));
const inventory=JSON.parse(await text(P+'distribution-runtime-inventory.json'));
const catalog=JSON.parse(await text(P+'catalog.json'));
const selected=process.argv.includes('--all')?catalog.entries:catalog.entries.filter(e=>/\/(?:corredor-orbital-zaxxon-i4|estacao-port-r1|harpa-geometrica-i51)\.stage\.json$/.test(e.path));
const out=process.argv[2];if(!out||!selected.length)throw Error('Informe destino de relatório e catálogo válido');
const report={schema:'spatialseed.distribution-d14-audit/1',engine:inventory.engine,results:[],browser:'NOT_TESTED',license:'REVIEW_REQUIRED'};
for(const e of selected){
 const p=P+e.path.replace(/^\.\//,'');const start=performance.now();
 try{
  const a=await analyzeCurrentProject({title:e.title,path:e.path,source:await text(p)},{inventory,read,sha,safePath});
  const modelFiles=a.audit.files.filter(f=>/\.(?:glb|gltf)$/i.test(f.path)),sf=a.audit.files.filter(f=>/\.sf[23]$/i.test(f.path));
  const zipped=await zipFiles(a.files);const result={title:e.title,path:e.path,status:'CANDIDATE',file_count:a.files.length,uncompressed_bytes:a.files.reduce((n,f)=>n+f.bytes.length,0),zip_bytes:zipped.size,model_files:modelFiles,soundfonts:sf,elapsed_ms:Math.round(performance.now()-start),audit:a.audit};report.results.push(result);console.log(e.title,':',result.file_count,'arquivos, ZIP',result.zip_bytes,'bytes,',modelFiles.length,'modelos');
 }catch(err){report.results.push({title:e.title,path:e.path,status:'BLOCKED',error:err.message,audit:err.audit??null});console.error(e.title,': BLOQUEADO:',err.message);}
 await writeFile(out,JSON.stringify(report,null,2));
}
if(report.results.some(r=>r.status==='BLOCKED'))process.exitCode=2;
