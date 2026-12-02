// P4B: wire format for one remote avatar, not a document mutation or physical body.
export const PEER_PRESENCE_VERSION = 'spatialseed-presence-p4b1';
export const isPeerId = x => typeof x === 'string' && /^[a-f0-9]{32}$/.test(x);
export const isWorldId = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const vec = (v, n, limit) => Array.isArray(v) && v.length === n && v.every(x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= limit);
export function validatePresence(p) {
  if (!p || !vec(p.position,3,64) || !Number.isFinite(p.yaw) || Math.abs(p.yaw)>Math.PI+1e-8 || !Number.isFinite(p.height) || p.height<.2 || p.height>4 || !['idle','walk','run','jump','fall','land'].includes(p.animation)) throw Error('Pose remota inválida');
  return {position:[...p.position],yaw:p.yaw,height:p.height,animation:p.animation};
}
export function poseFromGame(s) {
  if (s?.state!=='running' || s.characterId!=='medico' || s.domain183 || s.spatialAuditJ13c?.scaleTransition && !['inativo','transferido','cancelado'].includes(s.spatialAuditJ13c.scaleTransition.phase)) throw Error('Sessão fora do domínio P4B');
  const b=s.body?.bounds;
  if (!b || !vec(b.min,3,64)||!vec(b.max,3,64)||!vec(s.position,3,64)) throw Error('Corpo físico indisponível');
  const yaw=s.visualYaw ?? s.yaw;
  return validatePresence({position:[s.position[0],b.min[1],s.position[2]],height:b.max[1]-b.min[1],yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),animation:['idle','walk','run','jump','fall','land'].includes(s.animationState)?s.animationState:'idle'});
}
export function decodePresence(raw, {world,session,own,peer,last=0}) {
  if(typeof raw!=='string'||raw.length>4096)throw Error('Envelope demasiado grande');
  const m=JSON.parse(raw);
  if(!m || m.v!==PEER_PRESENCE_VERSION || !isWorldId(world)||!isPeerId(session)||!isPeerId(own)||!isPeerId(peer)||own===peer||m.world!==world||m.session!==session||m.from!==peer||m.to!==own||!Number.isSafeInteger(m.seq)||m.seq<=last)throw Error('Envelope inválido, obsoleto ou de outra sessão');
  if(m.type==='hello'||m.type==='pose')return {...m,payload:validatePresence(m.payload)};
  if(m.type==='chat'&&typeof m.payload==='string'&&m.payload.length<=500)return m;
  throw Error('Tipo de mensagem não autorizado');
}
// Same immutable authored scene, irrespective of the locally controlled avatar's spawn.
export async function worldFingerprint(project, subtle=globalThis.crypto.subtle) {
  const nodes=project?.scene?.objects;
  if(!Array.isArray(nodes))throw Error('Cena ausente');
  const order=x=>Array.isArray(x)?x.map(order):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,order(x[k])])):x;
  const scene={...project.scene,objects:nodes.map(o=>o.id==='medico'?{...o,position:[0,0,0]}:o).sort((a,b)=>a.id.localeCompare(b.id))};
  const bytes=new TextEncoder().encode(JSON.stringify(order({v:PEER_PRESENCE_VERSION,scene,assets:project.assets??null})));
  return Array.from(new Uint8Array(await subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
