import {applyShared} from "./game.mjs";
async function installNativeVisuals(api,log){
 const config=await fetch('visuals.json').then(r=>{if(!r.ok)throw Error('visuals.json');return r.json()});
 const url=p=>new URL(p,location.href).href;
 const quality=new URL(location.href).searchParams.get('hospital')==='full'?'full':'light';
 let ok=0;for(const item of config.objects){try{await api.execute('asset.visual.attach',{objectId:item.id,src:url(item[quality]||item.path),size:item.size,base:item.base,fit:item.fit});ok++;}catch(e){log('Visual '+item.id,e.message)}}
 log('Objetos 3D',ok+'/'+config.objects.length);
}

export async function installVisuals(api,log){try{await installNativeVisuals(api,log)}catch(e){log("Mobiliário",String(e))}await applyShared(api,log)}
