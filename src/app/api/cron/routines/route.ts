import { NextResponse } from "next/server";

import { cronErrorCode, logCronError, type CronErrorCode } from "@/lib/agent/cron-errors";
import { runOrgoIdleSuspendPass, type OrgoIdleSweepResult } from "@/lib/agent/orgo-idle-sweep";
import { runDueRoutines } from "@/lib/agent/scheduler";

export const runtime = "nodejs";
export const maxDuration = 60;

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  if (header === `Bearer ${secret}`) return true;
  const cronHeader = request.headers.get("x-cron-secret");
  return cronHeader === secret;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let result: Awaited<ReturnType<typeof runDueRoutines>> = {
    checked: 0,
    queued: 0,
    skipped: 0,
    failed: 0,
    failures: [],
  };
  let orgoIdle: OrgoIdleSweepResult = { scanned: 0, suspended: 0, skipped: [] };
  let error: CronErrorCode | undefined;

  try {
    result = await runDueRoutines();
    if (result.databaseQuotaExceeded) error = "database_quota_exceeded";
  } catch (cause) {
    error = cronErrorCode(cause);
    logCronError("Routine scheduler failed", cause);
  }

  // A suspended database cannot serve the idle sweep either.
  if (error !== "database_quota_exceeded") {
    try {
      orgoIdle = await runOrgoIdleSuspendPass();
      if (orgoIdle.databaseQuotaExceeded) error = "database_quota_exceeded";
    } catch (cause) {
      const code = cronErrorCode(cause);
      error ??= code;
      logCronError("Idle sweep failed", cause);
    }
  }

  if (error) {
    return NextResponse.json(
      { ok: false, error, ...result, orgoIdle },
      { status: 503, headers: { "Retry-After": error === "database_quota_exceeded" ? "3600" : "900" } },
    );
  }

  const partial = result.failed > 0 || (orgoIdle.failed ?? 0) > 0;
  return NextResponse.json({ ok: true, ...result, partial, orgoIdle });
}
