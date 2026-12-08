// A2a: one host scheduler per audio context. The audio clock, not this timer,
// determines event times. A producer fills a bounded future window.
export function createAudioScheduler({context,lookahead=.25,intervalMs=25,setTimer=setTimeout,clearTimer=clearTimeout}={}){
 if(!context||!Number.isFinite(lookahead)||lookahead<=0||lookahead>.5||!Number.isFinite(intervalMs)||intervalMs<5||intervalMs>100)throw Error('Agendador acústico inválido.');
 const producers=new Set();let timer=null,disposed=false,busy=false,pumps=0,maxGap=0,last=null,failures=0;
 const arm=()=>{if(!disposed&&producers.size&&timer===null&&!busy)timer=setTimer(()=>{timer=null;pump();},intervalMs);};
 function pump(){if(disposed||busy)return;busy=true;try{
  if(context.state!=='running')return;
  const now=context.currentTime;if(!Number.isFinite(now))throw Error('Relógio acústico inválido.');
  if(last!==null)maxGap=Math.max(maxGap,now-last);last=now;pumps++;
  const window=Object.freeze({now,until:now+lookahead,lookahead});
  for(const p of [...producers])if(producers.has(p))try{p.fill(window);}catch(e){producers.delete(p);failures++;try{p.error(e);}catch{}}
 }finally{busy=false;arm();}}
 function subscribe(fill,onError=()=>{}){if(disposed||typeof fill!=='function')throw Error('Agendador indisponível.');const p={fill,error:onError};if(!producers.size)last=null;producers.add(p);arm();return ()=>{producers.delete(p);if(!producers.size&&timer!==null){clearTimer(timer);timer=null;last=null;}};}
 function dispose(){disposed=true;producers.clear();if(timer!==null)clearTimer(timer);timer=null;}
 return Object.freeze({subscribe,pump,dispose,now:()=>context.currentTime,lookahead,status:()=>({producers:producers.size,pumps,maxGapMs:maxGap*1000,failures})});
}
