// Optional provider of the recovered GIL Timeline 0.1. No DOM injection or automatic sound.
export async function prepareGil(spec){
 const [{compile},{Timeline},{renderSVG}]=await Promise.all([import('./gil-v01/model.mjs'),import('./gil-v01/timeline.mjs'),import('./gil-v01/render-svg.mjs')]);
 const doc=compile(spec.source),timeline=new Timeline(doc),duration=doc.spec.stage.duration;
 function frame(seconds){const t=spec.loop?((seconds%duration)+duration)%duration:Math.max(0,Math.min(duration,seconds));const r=renderSVG(timeline.sample(t));if(r.missing.length)throw Error('GIL: '+r.missing.join(', '));
 // Original renderer emits a first rect for the stage background. Remove only that rect.
 const svg=r.svg.replace(/^(<svg[^>]*>)<rect width="\d+" height="\d+" fill="#[0-9a-fA-F]{6}"\/>/,'$1');
 if(svg===r.svg)throw Error('GIL: formato de projeção inesperado');return svg;}
 frame(0);return {duration,frame};
}
export function bindGilImage({img,spec,visible,report,host=globalThis}){
 let disposed=false,raf=0,url=null,base=null,last=-Infinity;
 function dispose(){disposed=true;if(raf)host.cancelAnimationFrame(raf);if(url)host.URL.revokeObjectURL(url);url=null;img.removeAttribute('src');}
 prepareGil(spec).then(provider=>{if(disposed)return;function tick(now){if(disposed)return;try{if(visible()&&now-last>=1000/20){base??=now;last=now;const next=host.URL.createObjectURL(new Blob([provider.frame((now-base)/1000)],{type:'image/svg+xml'}));img.src=next;if(url)host.URL.revokeObjectURL(url);url=next;}raf=host.requestAnimationFrame(tick);}catch(e){report(e.message);dispose();}}raf=host.requestAnimationFrame(tick);}).catch(e=>{if(!disposed)report(e.message);});return dispose;
}
