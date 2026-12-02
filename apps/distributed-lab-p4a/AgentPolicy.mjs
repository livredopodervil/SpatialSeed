// Host boundary for a disposable SpatialSeed procedure. No network or document writes.
export const POLICY_VERSION = 'ss-agent-policy-v1';
export const DEFAULT_SOURCE = `// Observe o agente remoto e proponha um passo de Manhattan.\nconst a = snapshot.local;\nconst b = snapshot.remote;\nconst dx = Math.sign(b.x - a.x);\nconst dy = dx === 0 ? Math.sign(b.y - a.y) : 0;\nreturn { dx, dy };`;
const identifier = x => typeof x === 'string' && /^[0-9a-f]{32}$/.test(x);
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
export function validState(p) {
  return record(p) && Number.isInteger(p.x) && p.x >= 0 && p.x <= 14 &&
    Number.isInteger(p.y) && p.y >= 0 && p.y <= 9 && Number.isSafeInteger(p.tick) && p.tick >= 0;
}
function state(p) {
  if (!validState(p)) throw Error('Estado de agente inválido');
  return {x:p.x, y:p.y, tick:p.tick};
}
export function observation({session, own, peer, local, remote}) {
  if (![session, own, peer].every(identifier) || own === peer) throw Error('Sessão incompatível');
  return {version:POLICY_VERSION, session, own, peer, local:state(local), remote:state(remote)};
}
export function makeRequest(observed, source, runId) {
  const snapshot = observation(observed);
  if (typeof source !== 'string' || source.length > 4000 || !source.trim()) throw Error('Procedimento vazio ou maior que 4000 caracteres');
  if (!identifier(runId)) throw Error('Identificador de execução inválido');
  return {runId, baseVersion:snapshot.local.tick, seed:0, source, mode:'program', snapshot,
    allowedCommands:[], maxCommands:1, maxOutput:10};
}
export function reviewPlan(plan, request) {
  if (!record(plan) || plan.planVersion !== 'spatial-seed-program-plan-v1' ||
      plan.runId !== request.runId || plan.baseVersion !== request.baseVersion ||
      !Array.isArray(plan.commands) || plan.commands.length !== 0) throw Error('Plano incompatível ou contém comandos proibidos');
  const v=plan.result?.value;
  if (!record(v) || Object.keys(v).length !== 2 || !Object.hasOwn(v,'dx') || !Object.hasOwn(v,'dy') ||
      !Number.isInteger(v.dx) || !Number.isInteger(v.dy) || Math.abs(v.dx)+Math.abs(v.dy)>1) throw Error('Resultado deve ser {dx,dy}: um passo unitário ou zero');
  return Object.freeze({dx:v.dx,dy:v.dy, observed:observation(request.snapshot)});
}
export function isCurrent(proposal, now) {
  try {return JSON.stringify(proposal.observed) === JSON.stringify(observation(now));}
  catch {return false;}
}
