// Scoped session guards; no history manipulation and no perpetual re-arming.
export function createCloseGuard({host,onExit}){
 let watcher=null;
 function confirmExit(){try{return host.confirm('Encerrar esta experiência e voltar ao catálogo?');}catch{return false;}}
 function disarm(){const old=watcher;watcher=null;old?.destroy();}
 function arm(){if(watcher)return true;if(typeof host.CloseWatcher!=='function')return false;
  try{const w=new host.CloseWatcher();watcher=w;
   w.addEventListener('cancel',e=>{if(watcher===w&&e.cancelable&&!confirmExit())e.preventDefault();});
   w.addEventListener('close',()=>{if(watcher!==w)return;watcher=null;onExit();});return true;
  }catch{disarm();return false;}
 }
 return {arm,disarm,active:()=>watcher!==null,requestExit:()=>{if(confirmExit())onExit();}};
}
export function createPageExitGuard({host,doc}){
 let active=false,restore=[];
 const beforeUnload=e=>{e.preventDefault();e.returnValue=true;};
 function arm(){if(active)return;active=true;host.addEventListener('beforeunload',beforeUnload);
  for(const el of [doc.documentElement,doc.body]){const style=el?.style;if(!style?.setProperty)continue;const name='overscroll-behavior';const value=style.getPropertyValue(name),priority=style.getPropertyPriority(name);style.setProperty(name,'none');restore.push(()=>{if(value)style.setProperty(name,value,priority);else style.removeProperty(name);});}
 }
 function disarm(){if(!active)return;active=false;host.removeEventListener('beforeunload',beforeUnload);for(const fn of restore)fn();restore=[];}
 return {arm,disarm,active:()=>active};
}
