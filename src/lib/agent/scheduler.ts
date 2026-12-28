import { dueRoutines, getAgent, getBusiness, getRoutine, insertTask, listAgents, markRoutineRan, recordAudit } from "../store";
import { computeNextRunAt, effectiveScheduleSpec, normalizeTimeZone } from "../routine-schedule";
import { enqueue } from "./loop";
import { isDatabaseQuotaError, logCronError } from "./cron-errors";

/**
 * Routine runner adapted from grokbot-clone server/src/routines.ts (MIT).
 * CNSTRCT stores next_run_at from wall-clock schedule specs; external cron
 * calls runDueRoutines. Owner Queue runs the same path immediately.
 */

export type RoutineQueueTrigger = "owner" | "cron";

export async function runRoutine(id: string) {
  return await queueRoutine(id, { trigger: "owner" });
}

export async function queueRoutine(id: string, options: { trigger?: RoutineQueueTrigger } = {}) {
  const trigger = options.trigger ?? "owner";
  const routine = await getRoutine(id);
  if (!routine || !routine.enabled) return;
  const agent = await getAgent(routine.agentId);
  if (!agent) return;
  const business = await getBusiness(agent.businessId);
  const timeZone = normalizeTimeZone(business?.scheduleTimezone);
  const spec = effectiveScheduleSpec(routine);
  const nextRunAt = computeNextRunAt(spec, timeZone, Date.now());
  await markRoutineRan(id, nextRunAt);

  const automatic = trigger === "cron";
  if (agent.role === "orchestrator") {
    await recordAudit({
      businessId: agent.businessId,
      userId: agent.userId,
      agentId: agent.id,
      actor: automatic ? "system" : "owner",
      kind: automatic ? "routine.scheduled" : "routine.queued",
      summary: automatic
        ? `Automatic run: ${routine.name} on ${agent.name}.`
        : `Queued ${routine.name} on ${agent.name}.`,
    });
    return enqueue(agent.id, {
      type: "routine",
      routineId: routine.id,
      name: routine.name,
      prompt: routine.prompt,
    });
  }
  const orchestrator = (await listAgents(agent.businessId)).find((item) => item.role === "orchestrator");
  const task = await insertTask({
    businessId: agent.businessId,
    fromAgentId: orchestrator?.id ?? agent.id,
    toAgentId: agent.id,
    instruction: routine.prompt,
  });
  await recordAudit({
    businessId: agent.businessId,
    userId: agent.userId,
    agentId: agent.id,
    actor: automatic ? "system" : "owner",
    kind: automatic ? "routine.scheduled" : "routine.queued",
    summary: automatic
      ? `Automatic run: ${routine.name} for ${agent.name}.`
      : `Queued ${routine.name} for ${agent.name}.`,
  });
  return enqueue(agent.id, { type: "task", taskId: task.id, instruction: routine.prompt });
}

export function startScheduler() {
  // Planned routines are visible in the workspace. Nothing here executes them.
}

/** Vercel cron entry: enqueue enabled routines whose next_run_at is due. */
export async function runDueRoutines(now = Date.now()) {
  const due = await dueRoutines(now);
  let queued = 0;
  let skipped = 0;
  const failures: { routineId: string }[] = [];
  let databaseQuotaExceeded = false;

  for (let index = 0; index < due.length; index += 1) {
    const routine = due[index];
    try {
      const agent = await getAgent(routine.agentId);
      if (!agent) {
        skipped += 1;
        continue;
      }
      const business = await getBusiness(agent.businessId);
      if (business?.routinesPaused) {
        skipped += 1;
        continue;
      }
      await queueRoutine(routine.id, { trigger: "cron" });
      queued += 1;
    } catch (error) {
      failures.push({ routineId: routine.id });
      logCronError(`Routine ${routine.id} failed`, error);
      if (isDatabaseQuotaError(error)) {
        databaseQuotaExceeded = true;
        for (const remaining of due.slice(index + 1)) failures.push({ routineId: remaining.id });
        break;
      }
    }
  }
  return { checked: due.length, queued, skipped, failed: failures.length, failures, ...(databaseQuotaExceeded ? { databaseQuotaExceeded: true } : {}) };
}
