// I5.4g — geometry-driven musical events, independent of display frames.
// Conception: Rogério Duarte. Coordinates are world units; times are seconds.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const EPS=1e-8;
export function trajectoryGeometry(points,closed=false){
 if(!Array.isArray(points)||points.length<2||points.length>512)throw Error('Trajetória: 2–512 pontos.');
 const p=[];for(const x of points){if(!Number.isFinite(x.x)||!Number.isFinite(x.y)||Math.abs(x.x)>1e7||Math.abs(x.y)>1e7)throw Error('Coordenada inválida.');if(!p.length||dist(p.at(-1),x)>EPS)p.push({x:x.x,y:x.y});}
 if(closed&&p.length>1&&dist(p[0],p.at(-1))<EPS)p.pop();
 if(p.length<(closed?3:2))throw Error('Percurso muito curto.');
 if(closed)p.push({...p[0]});const lengths=[0];for(let i=1;i<p.length;i++)lengths.push(lengths.at(-1)+dist(p[i-1],p[i]));
 const length=lengths.at(-1);if(length<2)throw Error('Percurso muito curto.');return {points:p,lengths,length,closed};
}
export function trajectoryPoint(g,f){const d=clamp(f,0,1)*g.length;let lo=1,hi=g.points.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(g.lengths[mid]<d)lo=mid+1;else hi=mid;}const a=g.points[lo-1],b=g.points[lo],u=(d-g.lengths[lo-1])/(g.lengths[lo]-g.lengths[lo-1]);return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};}
// Strict side changes across the finite center segment. A vertex crossing is emitted
// once, tangencies, collinear runs and mere contact at an open endpoint are silent.
export function trajectoryCrossings(g,strings){
 const n=g.points.length-(g.closed?1:0),hits=[];
 for(const s of strings){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,l2=dx*dx+dy*dy;if(l2<EPS)continue;const l=Math.sqrt(l2),side=p=>(dx*(p.y-s.a.y)-dy*(p.x-s.a.x))/l;
  const ds=g.points.map(side),sg=ds.map(d=>Math.abs(d)<EPS?0:Math.sign(d));
  const add=(p,d)=>{const u=((p.x-s.a.x)*dx+(p.y-s.a.y)*dy)/l2;if(u>=-EPS&&u<=1+EPS){if(hits.length>=4096)throw Error('Trajetória: excesso de cruzamentos.');hits.push({stringId:s.id,fraction:((g.closed&&d>=g.length-EPS)?0:d)/g.length});}};
  for(let i=0;i<g.points.length-1;i++)if(sg[i]*sg[i+1]<0){const t=ds[i]/(ds[i]-ds[i+1]),a=g.points[i],b=g.points[i+1];add({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},g.lengths[i]+(g.lengths[i+1]-g.lengths[i])*t);}
  for(let i=0;i<n;i++)if(sg[i]===0&&(g.closed||i>0&&i<n-1)){const prev=sg[(i+n-1)%n],next=sg[(i+1)%n];if(prev*next<0)add(g.points[i],g.lengths[i]);}
 }
 return hits.sort((a,b)=>a.fraction-b.fraction||String(a.stringId).localeCompare(String(b.stringId)));
}
export const trajectoryDefaults=Object.freeze({period:4,mode:'loop',closed:false,reverse:false,phase:0,heads:1,velocity:100,enabled:true});
export function trajectoryPlan(path,strings){const {period,mode,phase,heads,reverse,velocity}=path;if(!Number.isFinite(period)||period<.25||period>120||!['loop','once','pingpong'].includes(mode)||!Number.isFinite(phase)||phase<0||phase>=1||!Number.isInteger(heads)||heads<1||heads>4||!Number.isInteger(velocity)||velocity<1||velocity>127)throw Error('Parâmetros de trajetória inválidos.');
 const geometry=trajectoryGeometry(path.points,path.closed),cycle=period*(mode==='pingpong'?2:1),events=[];
 for(const e of trajectoryCrossings(geometry,strings)){const t=(reverse?1-e.fraction:e.fraction)*period;events.push({...e,time:mode==='loop'&&t>=cycle-EPS?0:t});if(mode==='pingpong'&&t>EPS&&t<period-EPS)events.push({...e,time:2*period-t});}
 events.sort((a,b)=>a.time-b.time);return {id:path.id,geometry,period,mode,phase,heads,reverse,velocity,cycle,events};
}
function phaseOf(p,h){return (p.phase+h/p.heads)%1*p.cycle;}
export function trajectoryHead(p,h,elapsed){let t=Math.max(0,elapsed)+phaseOf(p,h);if(p.mode==='once')t=Math.min(t,p.cycle);else t%=p.cycle;let f=t/p.period;if(p.mode==='pingpong'&&f>1)f=2-f;if(p.reverse)f=1-f;return trajectoryPoint(p.geometry,f);}
// Cursors retain exact event times across pumps, including multiple crossings per pump.
// Poll with the shared audio clock. Never replay a burst after long suspension.
export function trajectoryRunner(plans,start,{maxGap=.5,maxEvents=1024}={}){
 if(!Number.isFinite(start))throw Error('Relógio inválido.');let last=start;const cursors=[];
 for(const p of plans)for(let h=0;h<p.heads;h++){const phase=phaseOf(p,h);const events=p.events.map(e=>({...e,time:e.time-phase})).filter(e=>p.mode!=='once'||e.time>=-EPS).map(e=>({...e,time:p.mode==='once'?Math.max(0,e.time):(e.time+p.cycle)%p.cycle})).sort((a,b)=>a.time-b.time);if(events.length)cursors.push({p,h,events,index:0,cycle:0});}
 return {poll(now){if(!Number.isFinite(now)||now<last-EPS||now-last>maxGap)throw Error('Relógio de trajetórias interrompido; reinicie.');last=now;const result=[];for(const c of cursors){while(c.index<c.events.length){const e=c.events[c.index],at=start+c.cycle*c.p.cycle+e.time;if(at>now+EPS)break;if(result.length>=maxEvents)throw Error('Densidade de trajetórias excedida.');result.push({...e,pathId:c.p.id,head:c.h,velocity:c.p.velocity,at});c.index++;if(c.index===c.events.length&&c.p.mode!=='once'){c.index=0;c.cycle++;}}}return result.sort((a,b)=>a.at-b.at);},get elapsed(){return last-start;},get finished(){return plans.every(p=>p.mode==='once'&&last-start>=p.cycle);}};
}

// I5.4h: persistent transport; edits replace a plan without resetting its clock.
// Intervals are half-open (previous, current]; an explicit phase change is a seek.
export function liveTrajectoryRunner(start,{maxGap=.5,maxEvents=1024}={}){
 if(!Number.isFinite(start))throw Error('Relógio inválido.');let last=start,first=true;const states=new Map();
 const signature=p=>JSON.stringify(p), geometrySignature=ss=>JSON.stringify(ss.map(s=>[s.id,s.a.x,s.a.y,s.b.x,s.b.y]));
 return {poll(now,paths,strings){if(!Number.isFinite(now)||now<last-EPS)throw Error('Relógio inválido.');const dt=Math.max(0,now-last),result=[],gs=geometrySignature(strings),enabled=paths.filter(p=>p.enabled),ids=new Set(paths.map(p=>p.id));
  for(const id of states.keys())if(!ids.has(id))states.delete(id);
  for(const path of enabled){const key=signature(path)+gs;let s=states.get(path.id),fresh=!s,seek=false;
   if(!s){s={plan:trajectoryPlan(path,strings),key,elapsed:0,enabled:true};states.set(path.id,s);}
   else if(s.key!==key){const old=s.plan,next=trajectoryPlan(path,strings);s.elapsed=s.elapsed/old.cycle*next.cycle;seek=old.phase!==next.phase||old.reverse!==next.reverse||old.mode!==next.mode;s.plan=next;s.key=key;}
   const p=s.plan,from=s.elapsed,to=from+(fresh&&!first||!s.enabled?0:dt),includeStart=fresh,skip=dt>maxGap||seek||!s.enabled;
   s.enabled=true;s.elapsed=to;
   if(skip)continue;
   for(let h=0;h<p.heads;h++){const offset=phaseOf(p,h),lo=from+offset,hi=to+offset;
    // Binary search within each traversed cycle, rather than scanning every crossing each frame.
    const k0=p.mode==='once'?0:Math.max(0,Math.floor((lo-EPS)/p.cycle)),k1=p.mode==='once'?0:Math.floor((hi+EPS)/p.cycle);
    for(let k=k0;k<=k1;k++){const base=k*p.cycle;let a=0,b=p.events.length;while(a<b){const m=(a+b)>>1;if(includeStart?p.events[m].time+base<lo-EPS:p.events[m].time+base<=lo+EPS)a=m+1;else b=m;}for(let i=a;i<p.events.length;i++){const e=p.events[i],at=e.time+base;if(at>hi+EPS)break;if(result.length>=maxEvents)throw Error('Densidade de trajetórias excedida.');result.push({...e,pathId:p.id,head:h,velocity:p.velocity,at:now-(hi-at)});}}

   }
  }
  for(const [id,s] of states)if(!enabled.some(p=>p.id===id))s.enabled=false;
  last=now;first=false;return result.sort((a,b)=>a.at-b.at);
 },head(id,h){const s=states.get(id);return s?trajectoryHead(s.plan,h,s.elapsed):null;},get finished(){const a=[...states.values()].filter(s=>s.enabled);return a.length>0&&a.every(s=>s.plan.mode==='once'&&s.elapsed>=s.plan.cycle);},get elapsed(){return last-start;}};
}
