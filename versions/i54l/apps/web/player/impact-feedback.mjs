// Station feedback based on confirmed collision count, never on a button press.
import {prepareGil} from './gil-provider.mjs';
export const IMPACT_GIL={loop:false,source:`gil timeline 0.1 {
stage {"width":960,"height":540,"duration":0.32,"background":"#000000","camera":"cam"}
resource cameraR camera {"fov":44,"z":13}
resource flashR overlay.fade {"color":"#ff342a","layer":3}
object cam cameraR - {}
object flash flashR - {"opacity":0}
animate flash opacity {"expr":"0.22*max(0,1-t/0.28)"}
}`};
// Stretch only the full-viewport effect, never the pedagogical GIL diagrams.
export function fillImpactViewport(svg){return svg.replace(/^<svg(?=\s)/,'<svg preserveAspectRatio="none"');}
export function createHitObserver(onHit){let id=null,hits=null;return s=>{const e=s?.state==='running'?s.demoEnemyJ27:null;if(!e||!Number.isInteger(e.hits)){id=null;hits=null;return;}const hit=id===e.id&&hits!==null&&e.hits>hits;id=e.id;hits=e.hits;if(hit)onHit();};}
export async function createImpactFeedback({root,world,host=globalThis,doc=document}){
 const provider=await prepareGil(IMPACT_GIL);const img=doc.createElement('img');img.alt='';img.setAttribute('aria-hidden','true');Object.assign(img.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'fill',pointerEvents:'none',zIndex:'2'});img.hidden=true;root.append(img);root.setAttribute('data-impact','');let raf=0,url=null,animation=null,disposed=false;
 const reduced=()=>host.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
 function stop(){if(raf)host.cancelAnimationFrame(raf);raf=0;if(url)host.URL.revokeObjectURL(url);url=null;img.removeAttribute('src');img.hidden=true;animation?.cancel();animation=null;}
 function hit(){if(disposed||reduced())return;stop();let start=null,last=-Infinity;img.hidden=false;animation=world?.animate?.([{transform:'translate(0,0)'},{transform:'translate(7px,-4px)'},{transform:'translate(-5px,3px)'},{transform:'translate(0,0)'}],{duration:230,easing:'ease-out'});function draw(now){start??=now;const t=(now-start)/1000;if(t>=provider.duration||disposed){stop();return;}if(now-last>=40){last=now;const next=host.URL.createObjectURL(new Blob([fillImpactViewport(provider.frame(t))],{type:'image/svg+xml'}));img.src=next;if(url)host.URL.revokeObjectURL(url);url=next;}raf=host.requestAnimationFrame(draw);}raf=host.requestAnimationFrame(draw);}
 return {observe:createHitObserver(hit),dispose(){disposed=true;stop();img.remove();root.removeAttribute('data-impact');}};
}
