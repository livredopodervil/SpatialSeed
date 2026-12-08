let visualConfig154;
import {applyShared} from "./game.mjs";
async function installNativeVisuals(api,log,project){
 const config=await (visualConfig154??=fetch('visuals.json').then(r=>{if(!r.ok)throw Error('visuals.json');return r.json()}).catch(e=>{visualConfig154=null;throw e}));
 const url=p=>new URL(p,location.href).href;
 const quality=new URL(location.href).searchParams.get('hospital')==='full'?'full':'light';
 let ok=0;for(const item of config.objects){if(project&&!project.scene.objects.some(o=>o.id===item.id))continue;try{await api.execute('asset.visual.attach',{objectId:item.id,src:url(item[quality]||item.path),size:item.size,base:item.base,fit:item.fit});ok++;}catch(e){log('Visual '+item.id,e.message)}}
 log('Objetos 3D',ok+'/'+config.objects.length);
}

export async function installVisuals(api,log,project){try{await installNativeVisuals(api,log,project)}catch(e){log("Mobiliário",String(e))}await applyShared(api,log,project)}
