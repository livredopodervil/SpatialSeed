import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../apps/web/bootstrap/bindWebInterface.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../apps/web/index.html',import.meta.url),'utf8');
const segment=(from,to)=>{const a=source.indexOf(from);const b=source.indexOf(to,a+from.length);assert(a>=0&&b>a);return source.slice(a,b);};
const code=segment('  async function saveProjectPayload(', '  $("project-save").addEventListener')+
 segment('  $("project-open").addEventListener(', '  $("procedure-library-save").addEventListener');
function harness({mobile=true,prompt='nome',native={saved:true,filename:'native.spatialseed'},readError=false}={}){
 const calls=[],handlers={};
 const input={value:'old',click(){calls.push('click:'+this.value);},addEventListener(n,f){handlers[n]=f;}};
 const button={addEventListener(n,f){handlers.open=f;}};
 const $=id=>id==='project-open'?button:id==='project-file-input'?input:assert.fail(id);
 const projectFiles={async save(){calls.push('nativeSave');return native;},saveFallback(payload,options){calls.push(['download',payload.filename,options.fallbackReason]);return {saved:true,filename:payload.filename};},reset(){calls.push('reset');},async readFile(file){calls.push(['read',file.name]);if(readError)throw Error('invalid');return {text:file.text};}};
 const browserWindow={navigator:{userAgent:mobile?'Mozilla Android':'Desktop'},confirm(){calls.push('confirm');return true;},prompt(){calls.push('prompt');return prompt;}};
 const fn=new Function('$','projectFiles','browserWindow','showNotice','showError','refreshProjectFileCapabilities','loadProjectText',code+'\nreturn saveProjectPayload;');
 const save=fn($,projectFiles,browserWindow,()=>{},e=>calls.push(['error',e.message]),()=>{},async text=>calls.push(['load',text]));
 return {calls,handlers,input,save};
}
const payload={prepared:true,filename:'teste.spatialseed',text:'{}'};
{
 const h=harness();h.handlers.open();assert.deepEqual(h.calls,['click:']);
 assert.equal(h.input.value,'');assert(!/\baccept\s*=/.test(html.match(/<input\s+id="project-file-input"[^>]*>/)[0]));
 console.log('PASS direct synchronous open; no MIME filter');
}
{
 const h=harness();const task=h.save(payload);assert.deepEqual(h.calls,['prompt',['download','nome.spatialseed','mobile-compatible']]);await task;
 console.log('PASS mobile save skips native picker; download before await');
}
{
 const h=harness({prompt:null});await h.save(payload);assert.deepEqual(h.calls,['prompt']);
 const d=harness({mobile:false});await d.save(payload);assert.deepEqual(d.calls,['nativeSave']);
 const f=harness({mobile:false,native:{fallbackRequired:true,fallbackReason:'native-unavailable'}});await f.save(payload);assert.deepEqual(f.calls,['nativeSave','prompt',['download','nome.spatialseed','native-unavailable']]);
 console.log('PASS cancel, desktop native and desktop fallback');
}
for(const name of ['project.ssbin','project.spatialseed']){
 const h=harness();h.input.files=[{name,text:'decoded'}];await h.handlers.change({target:h.input});
 assert.deepEqual(h.calls,[['read',name],'reset',['load','decoded']]);assert.equal(h.input.value,'');
}
{
 const h=harness({readError:true});h.input.files=[{name:'broken.ssbin'}];await h.handlers.change({target:h.input});assert.deepEqual(h.calls,[['read','broken.ssbin'],['error','invalid']]);assert.equal(h.input.value,'');
 console.log('PASS both formats routed to existing reader; rejected read does not load');
}
console.log('PASS FILE-R1 routes (mock DOM/gateway, not real file picker or codec)');
