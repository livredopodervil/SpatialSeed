// Coordinate change of native document roots, not character-relative attachment.
export function planRebase173(objects,protectedIds,frame){
 if(!Array.isArray(objects)||!Array.isArray(frame.offset)||frame.offset.length!==3||!frame.offset.every(Number.isFinite)||!Number.isFinite(frame.scale)||frame.scale<=0)throw Error('Referencial nativo inválido');
 const ids=new Map(objects.map(o=>[String(o.id),o]));const protectedSet=new Set([...protectedIds].map(String));
 function root(o){const visited=new Set();while(o.parentId!=null&&o.parentId!==''){if(visited.has(o.id))throw Error('Hierarquia circular');visited.add(o.id);const p=ids.get(String(o.parentId));if(!p)throw Error('Pai nativo ausente: '+o.parentId);o=p;}return o;}
 for(const id of protectedSet){const o=ids.get(id);if(!o||String(root(o).id)!==id)throw Error('Âncora do jogo alterada: '+id);}
 const roots=new Map();for(const o of objects){const r=root(o);if(protectedSet.has(String(r.id))){if(!protectedSet.has(String(o.id)))throw Error('Não vincule objetos autorais ao personagem ou às âncoras do jogo');continue;}roots.set(String(r.id),r);}
 const transforms=[];for(const [id,o] of roots){if(![o.position,o.scale].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||!Array.isArray(o.rotation)||o.rotation.length!==4||!o.rotation.every(Number.isFinite))throw Error('Transformação nativa inválida: '+id);const position=o.position.map((v,i)=>(v-frame.offset[i])/frame.scale),scale=o.scale.map(v=>v/frame.scale);if([...position,...scale].some(v=>!Number.isFinite(v)||Math.abs(v)>1e10)||scale.some(v=>Math.abs(v)<1e-10))throw Error('Objeto fora da precisão do referencial: '+id);transforms.push({id,position,rotation:[...o.rotation],scale});}return transforms;
}
export function landing173(colliders,id,body,ratio){
 const cs=colliders.filter(c=>String(c.ownerId??c.id)===String(id));if(cs.length!==1)throw Error('O alvo precisa ter um único colisor de caixa');const c=cs[0],m=c.collider?.worldMatrix,b=c.broadBounds;
 if(c.collider?.type!=='local-box'||!Array.isArray(m)||m.length!==16||!m.every(Number.isFinite)||![1,4,6,9].every(i=>Math.abs(m[i])<1e-8)||!b?.min?.every(Number.isFinite)||!b?.max?.every(Number.isFinite))throw Error('Nesta versão, use uma caixa sólida com topo horizontal');
 if(!body?.min?.every(Number.isFinite)||!body?.max?.every(Number.isFinite))throw Error('Dimensões do personagem indisponíveis');
 for(const i of [0,2])if(b.max[i]-b.min[i]<(body.max[i]-body.min[i]+.12)*ratio)throw Error('O personagem não cabe sobre o alvo nessa escala');
 return [(b.min[0]+b.max[0])/2,b.max[1],(b.min[2]+b.max[2])/2];
}
