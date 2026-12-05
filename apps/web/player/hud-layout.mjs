// I4b.2 — reserve native controls, then place measured HUD panels in free screen rectangles.
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function findHudSlot(bounds,obstacles,desired,{anchor='bottom',gap=6,minWidth=100,minHeight=36}={}){
 const box={left:bounds.left+gap,top:bounds.top+gap,right:bounds.right-gap,bottom:bounds.bottom-gap};
 if(box.right<=box.left||box.bottom<=box.top)return null;
 const blockers=obstacles.filter(r=>r&&r.right>r.left&&r.bottom>r.top).map(r=>({left:Math.max(box.left,r.left-gap),right:Math.min(box.right,r.right+gap),top:Math.max(box.top,r.top-gap),bottom:Math.min(box.bottom,r.bottom+gap)})).filter(r=>r.right>r.left&&r.bottom>r.top);
 const xs=[...new Set([box.left,box.right,...blockers.flatMap(r=>[r.left,r.right])])].sort((a,b)=>a-b),ys=[...new Set([box.top,box.bottom,...blockers.flatMap(r=>[r.top,r.bottom])])].sort((a,b)=>a-b);
 const w=Math.max(minWidth,desired.width),h=Math.max(minHeight,desired.height);let best=null,score=-Infinity;
 const px=anchor==='left'?box.left:anchor==='top'?box.right:(box.left+box.right)/2,py=anchor==='bottom'?box.bottom:box.top;
 for(let a=0;a<xs.length-1;a++)for(let b=a+1;b<xs.length;b++)for(let c=0;c<ys.length-1;c++)for(let d=c+1;d<ys.length;d++){
  const r={left:xs[a],right:xs[b],top:ys[c],bottom:ys[d]},rw=r.right-r.left,rh=r.bottom-r.top;
  if(rw<minWidth||rh<minHeight||blockers.some(o=>overlap(r,o)))continue;
  const width=Math.min(w,rw),height=Math.min(h,rh),left=anchor==='left'?r.left:anchor==='top'?r.right-width:clamp(px-width/2,r.left,r.right-width),top=anchor==='bottom'?r.bottom-height:r.top;
  const fit=(width/w)*(height/h),dx=(anchor==='left'?left:anchor==='top'?left+width:left+width/2)-px,dy=(anchor==='bottom'?top+height:top)-py;
  const value=fit*10000-Math.hypot(dx,dy)-.001*(rw*rh-width*height);
  if(value>score){score=value;best={left,top,right:left+width,bottom:top+height,width,height};}
 }return best;
}
export function bindHudLayout({doc,root,host=doc.defaultView}){
 // DOM-free test fixtures do not emulate visual layout.
 if(!host?.ResizeObserver||!host?.MutationObserver||!host.requestAnimationFrame||!root?.querySelector)return {dispose(){},schedule(){}};
 let raf=null,disposed=false;const managed=new Set(),observed=new Set();
 const query=s=>doc.querySelector(s),rect=e=>{if(!e||e.hidden||!e.getClientRects().length)return null;const style=host.getComputedStyle(e);if(style.visibility==='hidden'||style.display==='none')return null;const r=e.getBoundingClientRect();return r.width>0&&r.height>0?r:null;};
 function reset(el){if(!managed.delete(el))return;el.removeAttribute('data-i4b2-slot');for(const k of ['left','top','width','height'])el.style.removeProperty('--i4b2-'+k);}
 function place(el,slot){managed.add(el);el.setAttribute('data-i4b2-slot','');for(const k of ['left','top','width','height']){const v=Math.floor(slot[k])+'px';if(el.style.getPropertyValue('--i4b2-'+k)!==v)el.style.setProperty('--i4b2-'+k,v);}}
 function schedule(){if(!disposed&&raf===null)raf=host.requestAnimationFrame(layout);}
 const resize=new host.ResizeObserver(schedule);
 function layout(){raf=null;if(disposed)return;
  const anchors=['#ss-player-transport','#game-direction-control','.game-action-pad'].map(query).filter(Boolean),stage=query('#stage-hud'),toolbar=root.querySelector('.ss-overlay-tools'),instrument=root.querySelector('.ss-instrument-layout'),dock=instrument??root.querySelector('.ss-overlay-dock');
  const panels=[stage,toolbar,dock].filter(Boolean),next=new Set([...anchors,...panels]);for(const e of observed)if(!next.has(e)){resize.unobserve(e);observed.delete(e);}for(const e of next)if(!observed.has(e)){resize.observe(e);observed.add(e);}for(const e of [...managed])if(!panels.includes(e))reset(e);
  if(root.hidden||root.hasAttribute('data-strings-workspace')){for(const e of [...managed])reset(e);root.removeAttribute('data-i4b2-overflow');return;}
  const bounds={left:0,top:0,right:doc.documentElement.clientWidth,bottom:doc.documentElement.clientHeight};const blockers=anchors.map(rect).filter(Boolean);let overflow=false;
  for(const [el,anchor,preferred] of [[stage,'left',240],[toolbar,'top',360],[dock,'bottom',instrument?580:480]]){
   if(!rect(el)){if(el)reset(el);continue;}
   // Keep a stable width request across ResizeObserver passes. ScrollHeight reflects wrapping.
   const w=Math.min(preferred,Math.max(100,bounds.right-12));const h=Math.max(36,el.scrollHeight+2);
   const slot=findHudSlot(bounds,blockers,{width:w,height:h},{anchor,minWidth:Math.min(100,w)});
   if(!slot){reset(el);overflow=true;const r=rect(el);if(r)blockers.push(r);continue;}
   place(el,slot);const r=rect(el);if(r)blockers.push(r);
  }
  if(overflow)root.setAttribute('data-i4b2-overflow','');else root.removeAttribute('data-i4b2-overflow');
 }
 const mut=new host.MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||r.target===root||r.target.matches?.('.ss-instrument-layout,.ss-overlay-tools,.ss-overlay-dock,#stage-hud,.game-action-pad')))schedule();});
 mut.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','data-strings-workspace']});const hud=query('#game-hud');if(hud)mut.observe(hud,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open']});mut.observe(doc.body,{attributes:true,attributeFilter:['class']});
 host.addEventListener('resize',schedule);host.visualViewport?.addEventListener('resize',schedule);schedule();
 return {schedule,dispose(){disposed=true;if(raf!==null)host.cancelAnimationFrame(raf);resize.disconnect();mut.disconnect();host.removeEventListener('resize',schedule);host.visualViewport?.removeEventListener('resize',schedule);for(const e of [...managed])reset(e);root.removeAttribute('data-i4b2-overflow');}};
}
