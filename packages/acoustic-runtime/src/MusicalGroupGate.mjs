// A2b.2: session-only audibility policy, independent of geometry and clock.
// Source identities refer to the existing geometry. No copied group membership.
export function createMusicalGroupGate({resolve}={}){
 if(typeof resolve!=='function')throw Error('Resolução de grupos obrigatória.');
 const muted=new Set(),voices=new Map();let solo=null;
 const valid=id=>Number.isSafeInteger(id)&&id>0;
 function audible(source){const membership=resolve(source);if(!membership)return false;const ids=membership.filter(valid);if(ids.some(id=>muted.has(id)))return false;return solo===null||ids.includes(solo)&&ids.every(id=>id===solo);}
 return Object.freeze({audible,setMuted(id,value){if(!valid(id))throw Error('Grupo inválido.');if(value)muted.add(id);else muted.delete(id);},setSolo(id){if(id!==null&&!valid(id))throw Error('Grupo inválido.');solo=id;},retain(ids){const keep=new Set(ids);for(const id of muted)if(!keep.has(id))muted.delete(id);if(!keep.has(solo))solo=null;},reset(){muted.clear();solo=null;},snapshot:()=>({muted:[...muted].sort((a,b)=>a-b),solo}),track(id,source){voices.set(id,{stringId:source.stringId,pathId:source.pathId??null});},forget:id=>voices.delete(id),clearVoices:()=>voices.clear(),prune(has){for(const id of voices.keys())if(!has(id))voices.delete(id);},cancelInaudible(cancel){for(const [id,source] of [...voices])if(!audible(source)){cancel(id);voices.delete(id);}}});
}
