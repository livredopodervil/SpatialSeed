// SpatialSeed: uniform local frame transforms, independent of rendering and physics.
const vec=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
export function frame(offset=[0,0,0],scale=1){if(!vec(offset)||!Number.isFinite(scale)||scale<=0)throw Error('Referencial inválido');return {offset:[...offset],scale};}
export const mapPoint=(f,p)=>p.map((v,i)=>f.offset[i]+f.scale*v);
export const mapVector=(f,v)=>v.map(x=>x*f.scale);
export const inverse=f=>frame(f.offset.map(x=>-x/f.scale),1/f.scale);
export const compose=(a,b)=>frame(mapPoint(a,b.offset),a.scale*b.scale);
export const between=(from,to)=>compose(inverse(to),from);
export function mapObject(f,o){return {...o,position:mapPoint(f,o.position),scale:mapVector(f,o.scale)};}
// A bounded branch of the hierarchy. Geometry belongs to slots, not to the active frame.
export class ScaleWindow{
 constructor({active,parent,child,edge,radius=4,threshold=3}){
  if(!Number.isInteger(radius)||radius<2||radius>5||!Number.isInteger(threshold)||threshold<1||threshold>=radius)throw Error('Janela inválida');
  Object.assign(this,{parent,child,edge,radius,threshold,active,anchor:active,records:[],refills:0,transfers:0});
  const ids=[active];for(let i=0;i<radius;i++)ids.unshift(parent(ids[0]).id);for(let i=0;i<radius;i++)ids.push(child(ids.at(-1)));this.setChain(ids,active);
 }
 setChain(ids,anchor){const k=ids.indexOf(anchor);if(k<0||new Set(ids).size!==ids.length)throw Error('Cadeia inválida');const frames=new Array(ids.length);frames[k]=frame();
  for(let i=k+1;i<ids.length;i++){const p=this.parent(ids[i]);if(p.id!==ids[i-1])throw Error('Aresta inválida');const e=this.edge(p.slot);frames[i]=compose(frames[i-1],frame(e.position,e.scale));}
  for(let i=k-1;i>=0;i--){const p=this.parent(ids[i+1]);if(p.id!==ids[i])throw Error('Aresta inválida');const e=this.edge(p.slot);frames[i]=compose(frames[i+1],inverse(frame(e.position,e.scale)));}
  this.records=ids.map((id,i)=>({id,frame:frames[i]}));this.anchor=anchor;
 }
 get(id){const r=this.records.find(r=>r.id===id);if(!r)throw Error('Nível não residente: '+id);return r.frame;}
 get index(){return this.records.findIndex(r=>r.id===this.active);}
 relative(id){return between(this.get(id),this.get(this.active));}
 rootFrame(){return inverse(this.get(this.active));}
 neighbor(direction){return this.records[this.index+(direction==='in'?1:direction==='out'?-1:NaN)]?.id??null;}
 activate(id){if(!['in','out'].some(d=>this.neighbor(d)===id))throw Error('Destino não adjacente residente');this.active=id;this.transfers++;return this.rootFrame();}
 needsRefill(){return Math.abs(this.index-this.radius)>=this.threshold;}
 refill(){if(!this.needsRefill())return null;const old=this.records.map(r=>r.id),ids=[...old];while(ids.indexOf(this.active)<this.radius){ids.unshift(this.parent(ids[0]).id);ids.pop();}while(ids.indexOf(this.active)>this.radius){ids.push(this.child(ids.at(-1)));ids.shift();}this.setChain(ids,this.active);this.refills++;return {added:ids.filter(x=>!old.includes(x)),removed:old.filter(x=>!ids.includes(x))};}
}
