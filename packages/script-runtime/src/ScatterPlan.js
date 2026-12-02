import { PROGRAM_PLAN_VERSION } from "./DisposableProgramRun.js";
export const SCATTER_PLAN_COMMAND = "surface.scatter.s1.set";

// A homogeneous plan can be committed by the existing scatter transaction.
// No direct access to the renderer or document from the worker.
export function scatterPlanOperations(plan, revision) {
  if (!plan || plan.planVersion !== PROGRAM_PLAN_VERSION || typeof plan.runId !== "string" || !plan.runId.trim() || !Number.isInteger(plan.baseVersion) || plan.baseVersion !== revision) throw Error("Plano de distribuição inválido ou obsoleto; consulte novamente.");
  if (!Array.isArray(plan.commands) || !plan.commands.length || plan.commands.length > 1000) throw Error("Plano de distribuição exige de 1 a 1000 operações.");
  return plan.commands.map((intent, index) => {
    const a = intent?.args;
    if (intent?.sequence !== index || intent.command !== SCATTER_PLAN_COMMAND || !a || typeof a !== "object" || !Array.isArray(a.targetIds) || !a.targetIds.length || a.targetIds.some(id => typeof id !== "string" || !id.trim() || id !== id.trim())) throw Error("Plano de distribuição misto ou sem IDs explícitos.");
    return structuredClone(a);
  });
}
