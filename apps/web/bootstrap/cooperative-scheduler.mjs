// I3: synchronous, bounded-by-contract tasks, one per browser turn.
// Input, immediate audio and provisional strokes must never enter this queue.
const lanes=Object.freeze({simulation:2,presentation:3,authoring:4,maintenance:5});
export function createCooperativeScheduler({host=globalThis,clock=host.performance,budgetMs=4,agingMs=80,capacity=256}={}) {
  if(!Number.isFinite(budgetMs)||budgetMs<=0||!Number.isFinite(agingMs)||agingMs<=0||!Number.isInteger(capacity)||capacity<1||capacity>4096)throw new RangeError('Configuração do scheduler inválida.');
  const queue=new Map();let next=0,scheduled=false,disposed=false,active=false;
  const stats={enqueued:0,coalesced:0,cancelled:0,completed:0,failed:0,rejected:0,overBudget:0,maxTaskMs:0,maxWaitMs:0,maxDepth:0,lastError:null};
  const now=()=>clock.now();
  function schedule(){
    if(disposed||scheduled||active||!queue.size)return;
    scheduled=true;
    // A rejected native postTask can use the ordinary task queue. Never use a
    // microtask loop: that would prevent delivery of new browser input.
    let invoked=false;
    const run=()=>{if(invoked)return;invoked=true;scheduled=false;drain();};
    const fallback=()=>{if(!invoked&&!disposed)host.setTimeout(run,0);};
    try{if(typeof host.scheduler?.postTask==='function')Promise.resolve(host.scheduler.postTask(run,{priority:'user-visible'})).catch(fallback);else fallback();}catch{fallback();}
  }
  function drain(){
    if(disposed||!queue.size)return;
    const t=now();let best=null,bestRank=Infinity;
    for(const item of queue.values()){
      // An old item eventually outranks new arrivals, even under sustained load.
      const rank=Math.max(2,lanes[item.lane]-Math.floor(Math.max(0,t-item.at)/agingMs));
      if(!best||rank<bestRank||rank===bestRank&&item.order<best.order){best=item;bestRank=rank;}
    }
    queue.delete(best.key);active=true;stats.maxWaitMs=Math.max(stats.maxWaitMs,Math.max(0,t-best.at));
    const start=now();
    try{const result=best.run();if(result&&typeof result.then==='function'){Promise.resolve(result).catch(()=>{});throw new TypeError('Tarefa cooperativa deve ser síncrona; divida trabalho assíncrono fora da fila.');}stats.completed++;}
    catch(error){stats.failed++;stats.lastError=String(error?.message??error).slice(0,500);host.console?.error?.('SpatialSeed I3:',error);}
    finally{const elapsed=Math.max(0,now()-start);stats.maxTaskMs=Math.max(stats.maxTaskMs,elapsed);if(elapsed>budgetMs)stats.overBudget++;active=false;schedule();}
  }
  function enqueue(lane,key,run){
    if(!Object.hasOwn(lanes,lane)||typeof key!=='string'||!key||typeof run!=='function')throw new TypeError('Tarefa cooperativa inválida.');
    if(disposed)throw new Error('Scheduler encerrado.');
    const prior=queue.get(key);
    if(!prior&&queue.size>=capacity){stats.rejected++;throw new Error('Fila cooperativa saturada.');}
    const item={lane,key,run,at:prior?.at??now(),order:prior?.order??++next};
    queue.set(key,item);stats.enqueued++;if(prior)stats.coalesced++;stats.maxDepth=Math.max(stats.maxDepth,queue.size);schedule();
    return ()=>{if(queue.get(key)!==item)return false;queue.delete(key);stats.cancelled++;return true;};
  }
  function cancel(key){if(!queue.delete(key))return false;stats.cancelled++;return true;}
  function dispose(){disposed=true;stats.cancelled+=queue.size;queue.clear();}
  function status(){return {version:'spatialseed.scheduler/1',mode:'cooperative-main',budgetMs,agingMs,capacity,queued:queue.size,scheduled:scheduled&&!disposed,active,disposed,...stats};}
  return Object.freeze({enqueue,cancel,dispose,status});
}
