import {extent,PRESETS,normalize,MAX_PARTS} from './scene-objects-s163.mjs';
import {mapPoint,inverse} from './scale-window.mjs';
export const TYPES166={caixa:[.6,.6,.6],mesa:[1.4,.8,.7],banco:[.65,.5,.6],estante:[.8,1.6,.5],parede:[1.2,1.4,.2]};
export function placeNear166({kind,objects,frame,player,body}){
 if(!Object.hasOwn(TYPES166,kind))throw Error('Tipo de objeto indisponível');
 if(objects.reduce((n,o)=>n+PRESETS[o.kind].length,0)+PRESETS[kind].length>MAX_PARTS)throw Error('Limite de peças nesta sala');
 let i=1;while(objects.some(o=>o.id===`${kind}-${i}`))i++;
 const id=`${kind}-${i}`,size=TYPES166[kind],local=mapPoint(inverse(frame),player),candidates=[];
 for(let x=-5.5;x<=5.5;x+=.25)for(let z=-4.5;z<=4.5;z+=.25)candidates.push([x,0,z]);
 candidates.sort((a,b)=>Math.hypot(a[0]-local[0],a[2]-local[2])-Math.hypot(b[0]-local[0],b[2]-local[2]));
 for(const position of candidates){const o=normalize({id,kind,position,size,yaw:0,color:'#a78965',solid:true,link:null}),[x,y,z]=extent(o);if(Math.abs(position[0])+x>5.75||Math.abs(position[2])+z>4.75||Math.abs(position[2])-z<2.8)continue;
 if(objects.some(q=>{const [a,b,c]=extent(q);return Math.abs(q.position[0]-position[0])<a+x+.08&&Math.abs(q.position[2]-position[2])<c+z+.08&&q.position[1]<y&&q.position[1]+b>0;}))continue;
 const p=mapPoint(frame,position),h=[x,y,z].map(v=>v*frame.scale);const lo=[p[0]-h[0],p[1],p[2]-h[2]],hi=[p[0]+h[0],p[1]+h[1],p[2]+h[2]];
 if(body?.min&&body?.max&&lo.every((v,j)=>v<body.max[j]+.05&&hi[j]>body.min[j]-.05))continue;
 return o;
 }throw Error('Não há espaço livre na faixa lateral desta sala');
}
