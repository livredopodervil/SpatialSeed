import {World,MemoryArchive} from './world.mjs';
export const G=Object.freeze([[0,-9.8],[9.8,0],[0,9.8],[-9.8,0]].map(Object.freeze));
export const DEFINITION=Object.freeze({id:'pair-v1',bounds:Object.freeze([4,3]),unit:.1,particle:Object.freeze({size:Object.freeze([.45,.45,.2]),position:Object.freeze([0,1,0])})});
const q=[0,0,0,1], shape=(id,name,pos,size,color)=>({id,name,kind:'box',position:pos,size,rotation:[...q],scale:[1,1,1],material:{color}});
const body=(kind='dynamic',mass=1)=>({kind,mass,v:[0,0],w:0});
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
export class RecursivePair {
 constructor(make,archive=new MemoryArchive(),{externalAvatar=false}={}){
  this.externalAvatar=externalAvatar;
  this.world=new World(make,archive);this.pairs=new Map();this.transfers=0;this.keepAncestors=false;this.maxDepth=8;
  this.domain('root',null,null,1,0,[12,7],0);this.ensurePair('root');if(!externalAvatar)this.world.create('root/A',shape('agente','Agente único',[0,0,0],[.32,.55,.2],'#f7d168'),body());this.current='root/A';this.world.focus=this.current;this.activate();
 }
 domain(id,parent,owner,unit,depth,bounds,index){const w=this.world;const d={id,parent,owner,unit,depth,index,definitionId:parent?DEFINITION.id:null,gravity:9.8,gravityVector:[...G[index]],rate:1,bounds:[...bounds],mode:'cached',pin:false,clock:0};w.domains.set(id,d);w.loaded.set(id,{doc:w.makeDocument(id,{schemaVersion:1,objects:[]}),bodies:new Map()});return d;}
 ensurePair(parent){if(this.pairs.has(parent))return this.pairs.get(parent);const w=this.world,d=w.domain(parent),depth=d.depth+1;assert(depth<=this.maxDepth,'Limite experimental de profundidade');const unit=parent==='root'?.5:DEFINITION.unit;const pair=['A','B'].map((letter,i)=>{const id=parent+'/'+letter,owner='portador:'+id;w.create(parent,shape(owner,'Caixa '+letter,[(i?1:-1)*(parent==='root'?3:1.25),0,0],[8*unit,6*unit,.3],'#6da3c0'),body('static',4));this.domain(id,parent,owner,unit,depth,DEFINITION.bounds,(depth-1+i)%G.length);w.create(id,shape('peso:'+id,'Peso '+letter,[...DEFINITION.particle.position],[...DEFINITION.particle.size],'#91cdb7'),body('dynamic',.5));return id;});this.pairs.set(parent,pair);return pair;}
 pair(){return this.pairs.get(this.world.domain(this.current).parent);}
 activate(){const active=new Set(this.pair());if(this.keepAncestors){let parent=this.world.domain(this.current).parent;while(parent!=='root'){for(const id of this.pairs.get(this.world.domain(parent).parent))active.add(id);parent=this.world.domain(parent).parent;}}for(const d of this.world.domains.values())d.mode=active.has(d.id)?'active':'cached';this.world.domain('root').mode='cached';}
 go(to){const w=this.world,from=this.current;if(to===from)return;if(this.externalAvatar){w.domain(to);this.current=to;w.focus=to;this.transfers++;this.activate();return;}const src=w.domain(from),dst=w.domain(to),old=dst.mode;const scale=w.frame(to).s/w.frame(from).s;dst.mode='active';try{w.transfer('agente',to,{arrival:[0,0],sizeFactor:scale,velocityFactor:scale});}catch(e){dst.mode=old;throw e;}this.current=to;this.transfers++;this.activate();}
 peer(){this.go(this.pair().find(id=>id!==this.current));}
 descend(){const pair=this.ensurePair(this.current);this.go(pair[0]);}
 ascend(){const parent=this.world.domain(this.current).parent;assert(parent!=='root','Já está no primeiro par');this.go(parent);}
 permute(id){const d=this.world.domain(id);d.index=(d.index+1)%4;this.strength(id,d.gravity);}
 strength(id,g){assert(Number.isFinite(g)&&g>=0&&g<=20,'Gravidade inválida');const d=this.world.domain(id);d.gravity=g;d.gravityVector=G[d.index].map(v=>v*g/9.8);}
 kick(id){const {b}=this.world.get('peso:'+id);b.v=[2,3];}
 move(x,y,dt){const {b}=this.world.get('agente');b.v[0]+=x*15*dt;b.v[1]+=y*15*dt;const m=Math.hypot(...b.v);if(m>12)b.v=b.v.map(v=>12*v/m);}
 step(dt){this.world.step(dt);}
 stats(){const w=this.world;return {current:this.current,depth:w.domain(this.current).depth,scale:this.externalAvatar?w.frame(this.current).s:w.worldPose('agente').scale[0],domains:w.domains.size,pairs:this.pairs.size,active:[...w.domains.values()].filter(d=>d.mode==='active').length,bodies:w.metrics.bodies,transfers:this.transfers,agent:w.owners.get('agente'),clock:this.pair().map(id=>w.domain(id).clock)};}
}
