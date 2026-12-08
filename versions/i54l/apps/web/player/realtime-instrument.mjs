// Direct pointer route: no simulation, polling or worker round-trip. Independent pointer IDs.
import {instrumentNotes,percussionKeys} from '../bootstrap/realtime-audio.mjs';
export function mountRealtimeInstrument({doc,parent,audio}){
 const root=doc.createElement('section');root.className='ss-realtime-instrument';root.setAttribute('aria-label','Instrumento de resposta imediata');
 const heading=doc.createElement('p');heading.textContent='Instrumento direto · deslize ou toque com vários dedos';root.append(heading);
 const status=doc.createElement('button');status.type='button';status.textContent='Ativar áudio';status.onclick=()=>{const resumed=audio.unlock();update();resumed?.then(update);};root.append(status);
 const keys=doc.createElement('div');keys.className='ss-realtime-keys';root.append(keys);
 const voices=new Map(),held=new Map();
 let disposed=false;
 function update(){const s=audio.status();status.textContent=s.context==='running'?`Áudio ativo · ${s.plays} disparos`:'Ativar áudio';status.title=s.error??'Toque para liberar o contexto de áudio';}
 function fire(b,e){audio.unlock();audio.play(voices.get(b),{eventTime:e?.timeStamp});update();}
 function highlight(b){if(b)b.dataset.held=[...held.values()].includes(b)?'true':'false';}
 function change(id,b,e){const old=held.get(id);if(old===b)return;held.set(id,b);highlight(old);if(b){highlight(b);fire(b,e);}}
 function finish(e){const id=e.pointerId;if(!held.has(id))return;const old=held.get(id);held.delete(id);highlight(old);if(keys.hasPointerCapture?.(id))try{keys.releasePointerCapture(id);}catch{};}
 function move(e){if(disposed||!held.has(e.pointerId))return;e.preventDefault();e.stopPropagation();const samples=e.getCoalescedEvents?.()??[];for(const s of [...samples,e]){const target=doc.elementFromPoint?.(s.clientX,s.clientY);change(e.pointerId,voices.has(target)?target:null,s);}}
 keys.onpointermove=move;keys.onpointerup=finish;keys.onpointercancel=finish;keys.onlostpointercapture=finish;
 keys.onpointerleave=e=>{if(!keys.hasPointerCapture?.(e.pointerId))finish(e);};
 function key(label,id){const b=doc.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',label);b.dataset.kind=typeof id==='number'?'note':'drum';voices.set(b,id);
  b.onpointerdown=e=>{if(disposed||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();e.stopPropagation();change(e.pointerId,b,e);try{keys.setPointerCapture?.(e.pointerId);}catch{}};
  b.onclick=e=>{if(!disposed&&e.detail===0&&!e.pointerType)fire(b,e);};keys.append(b);
 }
 instrumentNotes.forEach((n,i)=>key(['Dó','Ré','Mi','Fá','Sol','Lá','Si','Dó'][i],n));percussionKeys.forEach((n,i)=>key(['Bumbo','Caixa','Chimbal'][i],n));
 parent.append(root);update();return {update,dispose:()=>{disposed=true;for(const id of [...held.keys()])finish({pointerId:id});audio.stop('instrument');root.remove();}};
}
