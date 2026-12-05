// Actual analyser samples, not a decorative or simulated graph.
import {prepareGil} from './gil-provider.mjs';
export const LEVEL_GIL={loop:false,source:`gil timeline 0.1 {
stage {"width":640,"height":160,"duration":1,"background":"#000000","camera":"cam"}
resource cameraR camera {"fov":44,"z":13}
resource levelR overlay.fade {"color":"#67e9cf","layer":3}
object cam cameraR - {}
object level levelR - {"opacity":0}
animate level opacity {"expr":"0.85*t"}
}`};
export function createMusicScope({doc,parent,host=globalThis}){
 const root=doc.createElement('section');root.className='ss-music-scope';root.hidden=true;const ns='http://www.w3.org/2000/svg',make=(tag,attrs)=>{const el=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
 const svg=make('svg',{viewBox:'0 0 300 110','aria-label':'Forma de onda e espectro do barramento musical'}),wave=make('polyline',{fill:'none',stroke:'#70ebcf','stroke-width':'1.7'}),bars=Array.from({length:32},(_,i)=>make('rect',{x:i*9+6,y:99,width:7,height:0,rx:1,fill:'#7baeff'})),text=doc.createElement('p'),level=doc.createElement('img');level.alt='Nível musical, projetado por GIL';svg.append(make('path',{d:'M5 30 H295 M5 99 H295',stroke:'#7e9ca8','stroke-width':'.6'}),wave,...bars);root.append(text,svg,level);parent.append(root);
 let provider=null,url=null,last=-1,lastSample=null,disposed=false;prepareGil(LEVEL_GIL).then(p=>{if(!disposed)provider=p;}).catch(()=>{level.hidden=true;});
 function render(s){root.hidden=false;if(!s||s===lastSample)return;lastSample=s;text.textContent=s.error??`Música · RMS ${(s.rms*100).toFixed(1)}% · bandas de ${Math.round(s.binHz)} Hz`;wave.setAttribute('points',s.wave.map((v,i)=>`${(5+i*290/(s.wave.length-1)).toFixed(1)},${(30-v*25).toFixed(2)}`).join(' '));for(let i=0;i<bars.length;i++){const h=38*s.bands[i];bars[i].setAttribute('height',h);bars[i].setAttribute('y',99-h);}const n=Math.min(20,Math.round(s.rms*80));if(provider&&n!==last){last=n;const next=host.URL.createObjectURL(new Blob([provider.frame(n/20)],{type:'image/svg+xml'}));level.src=next;if(url)host.URL.revokeObjectURL(url);url=next;}}
 return {render,dispose(){disposed=true;if(url)host.URL.revokeObjectURL(url);root.remove();}};
}
