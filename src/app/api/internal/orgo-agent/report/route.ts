import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const reportSchema = z.object({
  taskId: z.string().min(1),
  businessId: z.string().min(1),
  agentRole: z.enum(["scout", "matcher"]),
  status: z.enum(["reported", "failed"]),
  summary: z.string().max(4000),
  artifacts: z.array(z.object({ path: z.string(), bytes: z.number().int().nonnegative() })).optional(),
});

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  if (header === `Bearer ${secret}`) return true;
  return request.headers.get("x-cron-secret") === secret;
}

/** Stub for a future Orgo sidecar callback. Full Hermes worker is not wired yet. */
export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload.", issues: parsed.error.flatten() }, { status: 400 });
  }
  return NextResponse.json(
    {
      ok: false,
      implemented: false,
      message: "Orgo agent report bridge is not implemented. Payload accepted for contract validation only.",
      accepted: parsed.data,
    },
    { status: 501 },
  );
}