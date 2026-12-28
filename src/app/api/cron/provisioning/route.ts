import { NextResponse } from "next/server";

import { cronErrorCode, logCronError } from "@/lib/agent/cron-errors";
import { runProvisioningWorkerPass } from "@/lib/agent/provisioning";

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
  try {
    const result = await runProvisioningWorkerPass();
    return NextResponse.json({ ok: true, ...result });
  } catch (cause) {
    const error = cronErrorCode(cause);
    logCronError("Provisioning worker failed", cause);
    return NextResponse.json(
      { ok: false, error },
      { status: 503, headers: { "Retry-After": error === "database_quota_exceeded" ? "3600" : "900" } },
    );
  }
}