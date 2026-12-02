import { NextResponse } from "next/server";

import { provisionSummary, retryProvisioning, runProvisioningWorkerPass } from "@/lib/agent/provisioning";
import { currentUser } from "@/lib/session";
import { getBusiness } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { id } = await context.params;
  const business = await getBusiness(id);
  if (!business || business.userId !== user.id) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const summary = await provisionSummary(id);
  return NextResponse.json(summary);
}

/**
 * Owner POST retriggers failed/pending provisioning jobs and resets attempt counters (explicit owner retry).
 * Pass `?resetAttempts=0` or `{ "resetAttempts": false }` to preserve counters (debug only).
 */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { id } = await context.params;
  const business = await getBusiness(id);
  if (!business || business.userId !== user.id) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const url = new URL(request.url);
  let resetAttempts = url.searchParams.get("resetAttempts") !== "0";
  try {
    const body = (await request.clone().json()) as { resetAttempts?: boolean };
    if (body.resetAttempts === false) resetAttempts = false;
    if (body.resetAttempts === true) resetAttempts = true;
  } catch {
    // no body — default reset
  }
  const retried = await retryProvisioning(id, { resetAttempts });
  if (retried > 0) {
    await runProvisioningWorkerPass();
  }
  const summary = await provisionSummary(id);
  return NextResponse.json({ ...summary, retriedJobs: retried });
}