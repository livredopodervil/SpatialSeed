// Bridge from the recursive regional documents to one native game occurrence.
import {RecursivePair} from './recursive.mjs';
export const ANCHOR='gb182:gravity-anchor';
export function anchorRecord(position){return {id:ANCHOR,kind:'box',name:'Ensaio de gravidade regional S182',position,rotation:[0,0,0,1],scale:[1,1,1],geometry:{type:'box',size:[.18,.18,.18]},material:{color:'#f7d168'},game:{collisionMode:'none'}};}
// Pure projection: no write to any document. Local positions are in regional units.
export function project(r){const w=r.world, out=[];const push=(p,s,a,color,id)=>out.push({position:p,scale:s,angle:a,color,id});
 for(const d of w.domains.values()){if(!d.parent||!w.loaded.has(d.id))continue;const f=w.frame(d.id),[x,y]=d.bounds,s=f.s,c=d.id===r.current?'#f7d168':d.mode==='active'?'#6da3c0':'#526473';const pt=(u,v,z=0)=>[f.p[0]+s*(u*Math.cos(f.a)-v*Math.sin(f.a)),f.p[1]+s*(u*Math.sin(f.a)+v*Math.cos(f.a)),s*z];
  // Open front, back, four walls, arrow and two arrowhead strokes.
  for(const [i,u,v,ww,hh,z,zz] of (r.externalAvatar?[[0,0,-y,2*x,.09,0,6],[1,0,y,2*x,.09,0,6],[2,-x,0,.09,2*y,0,6],[3,x,0,.09,2*y,0,6],[4,0,0,2*x,2*y,-3,.09]]:[[0,0,-y,2*x,.09,0,.32],[1,0,y,2*x,.09,0,.32],[2,-x,0,.09,2*y,0,.32],[3,x,0,.09,2*y,0,.32],[4,0,0,2*x,2*y,-.19,.06]]))push(pt(u,v,z),[ww*s,hh*s,zz*s],f.a,i===4?'#263847':c,d.id+':wall:'+i);
  const a=d.index*Math.PI/2, gx=Math.sin(a),gy=-Math.cos(a), ox=-x+.85,oy=y-.9; if(d.gravity>0){push(pt(ox+gx*.32,oy+gy*.32,r.externalAvatar?3.1:.25),[.10*s,.64*s,.12*s],f.a+a,'#ff9d54',d.id+':arrow');for(const sign of [-1,1]){const u=ox+gx*.56+sign*gy*.13,v=oy+gy*.56-sign*gx*.13;push(pt(u,v,r.externalAvatar?3.1:.25),[.08*s,.32*s,.12*s],f.a+a+sign*.7,'#ff9d54',d.id+':tip:'+sign);}}
  for(const o of w.objects(d.id)){if(o.id.startsWith('portador:'))continue;const pose=w.worldPose(o.id);push([...pose.p,.12*s],o.size.map((v,i)=>v*pose.scale[i]),pose.a,o.id==='agente'?'#f7d168':'#91cdb7',o.id);}
 }
 // Connector between sibling boxes; projection only, no collider.
 for(const pair of r.pairs.values()){const [a,b]=pair.map(id=>w.frame(id));const dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1];const len=Math.hypot(dx,dy)-8*a.s;if(len>0)push([(a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2,-.05*a.s],[len,.12*a.s,.15*a.s],Math.atan2(dy,dx),'#8299ad',pair[0]+':connector');}
 return out;
}
export class GameDomains182 {
 constructor(make,{externalAvatar=false}={}){this.r=new RecursivePair(make,undefined,{externalAvatar});this.paused=false;this.acc=0;this.r.maxDepth=8;this.maxPairs=12;}
 command({op,box='A',value}={}){const r=this.r,id=r.pair()[box==='B'?1:0];switch(op){case 'peer':r.peer();break;case 'descend':if(!r.pairs.has(r.current)&&r.pairs.size>=this.maxPairs)throw Error('Limite de 12 pares residentes');r.descend();break;case 'ascend':r.ascend();break;case 'rotate':r.permute(id);break;case 'gravity':r.strength(id,Number(value));break;case 'kick':r.kick(id);break;case 'pause':this.paused=!this.paused;this.acc=0;break;case 'ancestors':r.keepAncestors=!!value;r.activate();break;default:throw Error('Operação desconhecida');}return this.status();}
 step(dt,enabled=true){if(!enabled||this.paused||!Number.isFinite(dt)||dt<=0){this.acc=0;return;}this.acc+=Math.min(dt,.1);while(this.acc>=1/60){this.r.step(1/60);this.acc-=1/60;}}
 status(){const r=this.r,w=r.world,s=r.stats();return {...s,paused:this.paused,ancestors:r.keepAncestors,boxes:r.pair().map(id=>{const d=w.domain(id),{o,b}=w.get('peso:'+id);return {id,gravity:d.gravity,index:d.index,clock:d.clock,position:o.position.slice(0,2),velocity:[...b.v]};}),agentCount:[...w.loaded.values()].filter(x=>x.doc.get('agente')).length,projected:project(r).length};}
}
