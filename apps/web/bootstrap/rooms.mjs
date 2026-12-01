export const SIZE=8;
export const key=(x,z)=>`${x},${z}`;
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export function roomAt(p){return [Math.floor(p[0]/SIZE+.5),Math.floor(p[2]/SIZE+.5)];}
export function neighborhood(x,z){return [[x,z],...dirs.map(([a,b])=>[x+a,z+b])];}
function hash(s){let h=2166136261;for(const c of s){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0;}
export function room(seed,x,z){const id=key(x,z),h=hash(`${seed}:${id}`),objects=[];const add=(name,p,scale,color)=>objects.push({type:'object.create',id:`proc:${id}:${name}`,name,kind:'box',geometry:{type:'box',size:[1,1,1],segments:[1,1,1]},position:[x*SIZE+p[0],p[1],z*SIZE+p[2]],scale,appearanceId:"appearance:fnv1a64:5d1e2f476e5a87c4",appearanceBinding:{version:"appearance-binding-v1",colorMode:"uniform",uniformColor:color,tint:"#ffffff",opacityMultiplier:1,materialMode:"inherit"}});
const colors=['#d6c4a8','#a9c6c3','#b5bdd5','#c8d1b0'];add('floor',[0,-.12,0],[8,.24,8],colors[h%4]);
// Four reciprocal portals, each 2 m wide. Walls lie inside their own cell.
for(const side of [-1,1])for(const segment of [-1,1]){add(`x${side}:${segment}`,[side*3.94,1.4,segment*2.5],[.12,2.8,3],'#dedbd3');add(`z${side}:${segment}`,[segment*2.5,1.4,side*3.94],[3,2.8,.12],'#dedbd3');}
add('furniture',[(h&1)?2.6:-2.6,.45,(h&2)?2.6:-2.6],[1.2,.9,.7],colors[(h>>>4)%4]);return {id,objects,neighbors:dirs.map(([a,b])=>key(x+a,z+b))};}
export function plan(seed,position,loaded){const [x,z]=roomAt(position),wanted=neighborhood(x,z),ids=new Set(wanted.map(p=>key(...p)));return {current:key(x,z),add:wanted.filter(p=>!loaded.has(key(...p))).map(p=>room(seed,...p)),remove:[...loaded.keys()].filter(id=>!ids.has(id))};}
