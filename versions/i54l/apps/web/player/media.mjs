// Optional image provider. Never insert author SVG into the host DOM.
const DATA=/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,([A-Za-z0-9+/]+={0,2})$/;
const LIMIT=100000;
function safeSVG(svg,path){
 if(typeof svg!=='string'||svg.length>65000||!/^\s*<svg(?:\s|>)/i.test(svg)||!/<\/svg>\s*$/i.test(svg))throw Error(path+': SVG inválido');
 // Conservative authoring profile; SVG is rendered only as an image (never HTML or document).
 if(/<!|<\?|&(?!(?:amp|lt|gt|quot|apos);)|<\s*(?:[\w.-]+:)?(?:script|foreignObject|iframe|object|embed|image|use|style|a)\b|\bon[\w-]+\s*=|\b(?:href|src)\s*=|\bstyle\s*=|url\s*\(|@import/i.test(svg))throw Error(path+': SVG contém recursos ativos ou externos');
 if(typeof DOMParser!=='undefined'){
  const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
  if(doc.documentElement.localName!=='svg'||doc.documentElement.namespaceURI!=='http://www.w3.org/2000/svg'||doc.getElementsByTagName('parsererror').length)throw Error(path+': SVG XML inválido');
  const allowed=new Set('svg g rect circle ellipse line polyline polygon path text tspan title desc defs linearGradient radialGradient stop animate animateTransform'.split(' '));
  const animated=new Set('x y cx cy r rx ry x1 y1 x2 y2 width height opacity fill stroke stroke-width transform d points'.split(' '));
  for(const el of doc.getElementsByTagName('*')){
   if(el.namespaceURI!=='http://www.w3.org/2000/svg'||!allowed.has(el.localName))throw Error(path+': elemento SVG não suportado: '+el.localName);
   if(['animate','animateTransform'].includes(el.localName)&&!animated.has(el.getAttribute('attributeName')))throw Error(path+': atributo de animação não suportado');
   for(const a of el.attributes){if(/^on/i.test(a.localName)||['href','src','style'].includes(a.localName)||/url\s*\(|javascript:|https?:\/\//i.test(a.value)&&a.namespaceURI!=='http://www.w3.org/2000/xmlns/')throw Error(path+': atributo SVG não suportado');}
  }
 }
 const bytes=new TextEncoder().encode(svg);let binary='';for(const b of bytes)binary+=String.fromCharCode(b);
 const src='data:image/svg+xml;base64,'+btoa(binary);if(src.length>LIMIT)throw Error(path+': SVG acima do limite');return src;
}
export function normalizeImage(x,path='image'){
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!['src','svg','alt'].includes(k))||('src' in x)===('svg' in x))throw Error(path+': use src ou svg, e alt');
 if(typeof x.alt!=='string'||!x.alt.trim()||x.alt.length>200)throw Error(path+'.alt inválido');
 let src;if('svg' in x)src=safeSVG(x.svg,path+'.svg');else{
  const m=typeof x.src==='string'&&x.src.length<=LIMIT&&DATA.exec(x.src);if(!m)throw Error(path+'.src inválido');
  src=x.src;if(m[1]==='svg+xml'){try{src=safeSVG(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))),path+'.src');}catch(e){throw Error(path+'.src: '+e.message);}}
 }
 return {src,alt:x.alt};
}
export function appendImage(parent,image,doc){const img=doc.createElement('img');img.alt=image.alt;img.src=image.src;parent.append(img);return img;}
