// S1.54: no renderer dependency. A plan is speculative until native delta succeeds.
export const directions=[[-1,0],[1,0],[0,-1],[0,1]];
export class Layout {
 constructor(){this.cells=new Map();this.positions=new Map();this.edges=new Map();this.serial=0}
 key(x,z){return `${x},${z}`}
 put(id,x,z){if(this.cells.has(id)||this.positions.has(this.key(x,z)))throw Error('Célula duplicada');const c={id,x,z,n:this.serial++};this.cells.set(id,c);this.positions.set(this.key(x,z),c);return c}
 at(x,z){return this.positions.get(this.key(x,z))}
 connect(a,b){if(!this.edges.has(a))this.edges.set(a,new Set());if(!this.edges.has(b))this.edges.set(b,new Set());this.edges.get(a).add(b);this.edges.get(b).add(a)}
 allocate(room){const c=this.cells.get(room.id)||this.put(room.id,0,0),blocked=[];for(const link of room.links.filter(Boolean)){let d=this.cells.get(link.to);if(!d){const free=directions.find(([x,z])=>!this.at(c.x+x,c.z+z));if(free)d=this.put(link.to,c.x+free[0],c.z+free[1])}if(d&&Math.abs(d.x-c.x)+Math.abs(d.z-c.z)===1)this.connect(c.id,d.id);else blocked.push(link.to)}return blocked}
 links(id){const c=this.cells.get(id);return directions.map(([x,z])=>{const d=this.at(c.x+x,c.z+z);return d&&this.edges.get(id)?.has(d.id)?{to:d.id,label:d.id}:null})}
 wanted(id){return [id,...(this.edges.get(id)||[])]}
 clone(){const l=new Layout();l.cells=new Map(this.cells);l.positions=new Map(this.positions);l.edges=new Map([...this.edges].map(([k,v])=>[k,new Set(v)]));l.serial=this.serial;return l}
}
export class LRU {
 constructor(max,weightLimit=Infinity){this.max=max;this.weightLimit=weightLimit;this.map=new Map();this.weight=0;this.hits=0;this.misses=0;this.evictions=0}
 get(key){const item=this.map.get(key);if(!item){this.misses++;return undefined}this.hits++;this.map.delete(key);this.map.set(key,item);return item.value}
 set(key,value,weight=1){if(!Number.isFinite(weight)||weight<0)throw Error('Peso inválido');const old=this.map.get(key);if(old){this.weight-=old.weight;this.map.delete(key)}if(weight>this.weightLimit)return value;this.map.set(key,{value,weight});this.weight+=weight;while(this.map.size>this.max||this.weight>this.weightLimit){const first=this.map.keys().next().value;this.weight-=this.map.get(first).weight;this.map.delete(first);this.evictions++}return value}
 stats(){return {size:this.map.size,weight:this.weight,hits:this.hits,misses:this.misses,evictions:this.evictions}}
}
export function place(o,c){const copy=structuredClone(o);copy.position[0]+=c.x*12;copy.position[2]+=c.z*10;return copy}
// Stable references bypass serialization. Compare only regenerated records.
export function delta(before,after){const remove=[],add=[];for(const [id,o] of before){const n=after.get(id);if(n===undefined||n!==o&&JSON.stringify(n)!==JSON.stringify(o))remove.push(id)}const changed=new Set(remove);for(const [id,o] of after)if(!before.has(id)||changed.has(id))add.push(o);return {remove,add}}
export function keepRooms(layout,id,recent,limit){const required=layout.wanted(id),keep=new Set(required);for(const old of [...recent.keys()].reverse())if(keep.size<Math.max(limit,required.length))keep.add(old);return [...keep]}
export class Metrics {
 constructor(){this.samples=[];this.total=0;this.warm=0;this.failures=0;this.last=null;this.visualDone=0;this.visualErrors=0}
 record(s){this.total++;if(s.warm)this.warm++;this.last={...s};this.samples.push({...s});if(this.samples.length>128)this.samples.shift()}
 summary(){const p=(key,q)=>{const a=this.samples.map(s=>s[key]).sort((a,b)=>a-b);return a.length?Math.round(a[Math.ceil(a.length*q)-1]*100)/100:null};return {transitions:this.total,warm:this.warm,failures:this.failures,last:this.last,buildP50:p('buildMs',.5),buildP95:p('buildMs',.95),nativeP50:p('nativeMs',.5),nativeP95:p('nativeMs',.95),totalP50:p('totalMs',.5),totalP95:p('totalMs',.95),visualDone:this.visualDone,visualErrors:this.visualErrors,sampleCount:this.samples.length}}
}
