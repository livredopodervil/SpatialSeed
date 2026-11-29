// S151 aspect contain
function pictureFit151(size,w,h){
 const [mw,mh]=size;
 if(![mw,mh,w,h].every(v=>Number.isFinite(v)&&v>0))throw Error('Dimensões de imagem inválidas');
 const k=Math.min(mw/w,mh/h);return [w*k,h*k];
}
import * as T from 'three';
const cache=new Map(), loader=new T.TextureLoader();
async function texture(src){const u=new URL(src,location.href);if(u.origin!==location.origin)throw Error('Origem externa');if(!cache.has(u.href))cache.set(u.href,loader.loadAsync(u.href).then(t=>{t.colorSpace=T.SRGBColorSpace;return t}).catch(e=>{cache.delete(u.href);throw e}));return cache.get(u.href)}
export async function attachShared(renderer,{objectId,src,size,kind='surface',frames=1,rows=1,row=0,fps=4}){
 // S139 picture
 if(kind==='picture'){
  // S142 local pictures
  const u=new URL(src,location.href);const local=u.origin===location.origin&&u.pathname==='/api/files/content';
  if(!local&&(!/^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(src)||src.length>2800000))throw Error('Imagem inválida');
  const img=new Image();img.src=src;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(...pictureFit151(size,canvas.width,canvas.height)),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
  if((src.startsWith('data:image/webp')||local&&/\.webp$/i.test(u.searchParams.get('path')||''))&&typeof ImageDecoder!=='undefined'){try{const bytes=await fetch(src).then(r=>r.arrayBuffer());const dec=new ImageDecoder({data:bytes,type:'image/webp'});await dec.tracks.ready;const count=dec.tracks.selectedTrack.frameCount;if(count>1){let i=0,busy=false,next=0;mesh.onBeforeRender=()=>{if(busy||performance.now()<next)return;busy=true;dec.decode({frameIndex:i}).then(({image})=>{ctx.drawImage(image,0,0);tex.needsUpdate=true;next=performance.now()+Math.max(20,(image.duration||100000)/1000);image.close();i=(i+1)%count}).catch(()=>{mesh.onBeforeRender=()=>{};dec.close()}).finally(()=>busy=false)};mesh.geometry.addEventListener('dispose',()=>dec.close())}else dec.close()}catch(e){console.warn('WebP estático',e)}}
  renderer.attachRuntimeVisual(objectId,mesh,{layerId:'shared-appearance',replaceBase:true,active:true});return {objectId,kind,width:canvas.width,height:canvas.height,material:'picture'};
 }
 // S150: bounded motion of existing image assets; no executable SVG or script.
 if(kind==='exhibition-motion'){
  const base=await texture(src),tex=base.clone();tex.needsUpdate=true;
  const mesh=new T.Mesh(new T.PlaneGeometry(...pictureFit151(size,base.image.width,base.image.height)),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,alphaTest:.05}));
  const group=new T.Group();group.add(mesh);mesh.onBeforeRender=()=>{const t=performance.now()/1000;mesh.position.y=.12*Math.sin(t*2);mesh.rotation.z=.12*Math.sin(t*1.4)};
  renderer.attachRuntimeVisual(objectId,group,{layerId:'shared-appearance',replaceBase:true,active:true});return {objectId,kind};
 }
 if(kind==='hidden-zone'){const handle=renderer.attachRuntimeVisual(objectId,new T.Group(),{layerId:'shared-appearance',replaceBase:true,active:true});return {objectId,kind,handle};}
 if(!Array.isArray(size)||size.length!==3||size.some(v=>!Number.isFinite(v)||v<=0))throw Error('Dimensões inválidas');
 if(!['surface','billboard','cross'].includes(kind))throw Error('Representação inválida');
 const base=await texture(src), tex=base.clone();tex.needsUpdate=true;
 const diagnostic=new URL(src,location.href).pathname.endsWith('/teste-uv-s127.svg');
 if(diagnostic){tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;}
 const [w,h,d]=size;let visual;
 if(kind==='surface'){
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,1);
  if(!diagnostic){tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;}
  tex.needsUpdate=true;
  const geometry=new T.BoxGeometry(w,h,d),uv=geometry.getAttribute('uv');
  const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  geometry.groups.forEach((group,k)=>{const indices=new Set();for(let n=group.start;n<group.start+group.count;n++)indices.add(geometry.index.getX(n));for(const n of indices)uv.setXY(n,uv.getX(n)*dims[k][0]/.5,uv.getY(n)*dims[k][1]/.5)});uv.needsUpdate=true;
  visual=new T.Mesh(geometry,diagnostic?new T.MeshBasicMaterial({map:tex,toneMapped:false}):new T.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.85,metalness:0}));visual.receiveShadow=true;
 }
 else{const group=new T.Group(), mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.15,side:T.DoubleSide,depthWrite:true});
 if(kind==='billboard'){const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,alphaTest:.15}));sprite.scale.set(w,h,1);group.add(sprite)}else{for(const a of [0,Math.PI/2]){const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.rotation.y=a;group.add(m)}}
 frames=Math.max(1,Math.min(64,Math.floor(frames)));rows=Math.max(1,Math.floor(rows));row=Math.max(0,Math.min(rows-1,Math.floor(row)));tex.repeat.set(1/frames,1/rows);tex.offset.y=1-(row+1)/rows;
 if(frames>1)group.traverse(o=>{if(o.isMesh||o.isSprite)o.onBeforeRender=()=>{tex.offset.x=(Math.floor(performance.now()*Math.max(.1,fps)/1000)%frames)/frames}});visual=group;}
 renderer.attachRuntimeVisual(objectId,visual,{layerId:'shared-appearance',replaceBase:true,active:true});return {objectId,kind,width:base.image?.width,height:base.image?.height,material:kind==='surface'?(diagnostic?'MeshBasicMaterial UV test':'MeshStandardMaterial'):'sprite',uv:visual.geometry?.getAttribute('uv')?.count??null,map:!!visual.material?.map};
}
