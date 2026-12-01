// One real native group per pilot region. No additional document or geometry store.
const PREFIX='gb179-anchor:';
const CHILDREN=12;
const roomOK=id=>typeof id==='string'&&/^ms:(0|-?[1-9]\d*):(0|-?[1-9]\d*)$/.test(id);
const pos=i=>[(i%4-1.5)*1.05,.25+Math.floor(i/4)*.45,-2.55];
const close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b));
const eq=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>close(x,b[i]));
const rootId=room=>PREFIX+room;
const childId=(room,i)=>rootId(room)+':child:'+i;
export function pilotNodes(room,geometry={type:'box',size:[.42,.42,.42]}){
 if(!roomOK(room))throw Error('Referencial inválido');
 const id=rootId(room),colors=['#eab54a','#39b88b','#42a5f5'];
 return [{id,kind:'group',name:'Região de ensaio '+room,position:[0,0,0],rotation:[0,0,0,1],scale:[1,1,1],anchor:[0,0,0],anchorPolicy:'explicit',pivot:[0,0,0],pivotPolicy:'explicit'},...Array.from({length:CHILDREN},(_,i)=>({id:childId(room,i),parentId:id,kind:'box',name:'Amostra '+(i+1),position:pos(i),rotation:[0,0,0,1],scale:[1,1,1],geometry,material:{color:colors[Math.floor(i/4)]},game:{collisionMode:'none'}}))];
}
export function createRegionalPilot179({sandbox,reader=sandbox,readWindow,readFrame,canMutate=()=>{},geometry}){
 let lastRoom=null;
 function locate(){if(lastRoom&&reader.getObject(rootId(lastRoom)))return lastRoom;const hits=[...reader.getSnapshot().objects].filter(o=>typeof o.id==='string'&&o.id.startsWith(PREFIX)&&roomOK(o.id.slice(PREFIX.length)));if(hits.length>1)throw Error('Mais de uma amostra: remova os grupos manualmente no editor.');lastRoom=hits[0]?.id.slice(PREFIX.length)??null;return lastRoom;}
 function status(){const w=readWindow(),room=locate();if(!room)return {ready:!!w.ready,active:w.active??null,exists:false};const root=reader.getObject(rootId(room)),f=readFrame(room);const records=pilotNodes(room,geometry).slice(1).map(expected=>{const o=reader.getObject(expected.id);const m=o&&reader.getObjectWorldMatrix(expected.id);const wanted=f?expected.position.map((x,i)=>f.offset[i]+x*f.scale):null;return {id:expected.id,local:o?.position??null,projected:m?[m[12],m[13],m[14]]:null,localOK:!!o&&o.parentId===root.id&&eq(o.position,expected.position)&&eq(o.scale,expected.scale)&&eq(o.rotation,expected.rotation),projectionOK:!!f&&!!m&&eq([m[12],m[13],m[14]],wanted)&&close(m[0],f.scale)&&close(m[5],f.scale)&&close(m[10],f.scale)};});return {ready:!!w.ready,active:w.active??null,exists:true,room,rootId:root.id,rootPosition:root.position,rootScale:root.scale,rootOK:!!f&&eq(root.position,f.offset)&&eq(root.scale,[f.scale,f.scale,f.scale])&&eq(root.rotation,[0,0,0,1])&&!root.parentId,frame:f,children:records.length,localOK:records.filter(x=>x.localOK).length,projectionOK:records.filter(x=>x.projectionOK).length,example:records[0],transfers:w.transfers??null,revision:reader.revision??null};}
 function run({op}={}){canMutate();const w=readWindow();if(!w.ready||!roomOK(w.active))throw Error('Inicie o jogo multiescala.');if(op==='create'){if(locate())throw Error('Já há uma amostra.');const nodes=pilotNodes(w.active,geometry);if(nodes.some(o=>reader.getObject(o.id)))throw Error('Identificador já ocupado.');if(!sandbox.dispatch({type:'selection.duplicate',objects:nodes,source:'regional-pilot-s179'}))throw Error('Criação recusada pelo documento.');lastRoom=w.active;return status();}if(op==='remove'){const room=locate();if(!room)throw Error('Não há amostra.');const id=rootId(room),allowed=new Set(pilotNodes(room,geometry).map(o=>o.id));const descendants=reader.getObjectDescendantIds([id],{includeRoots:true});if(descendants.some(x=>!allowed.has(x)))throw Error('O grupo contém objetos adicionados pelo usuário; remova manualmente.');for(const x of allowed){const o=reader.getObject(x);if(o&&x!==id&&o.parentId!==id)throw Error('A hierarquia foi editada; remova manualmente.');}if(!sandbox.dispatch({type:'selection.delete',ids:[id],source:'regional-pilot-s179'}))throw Error('Remoção recusada.');lastRoom=null;return status();}throw Error('Operação desconhecida.');}
 return {status,run};
}
