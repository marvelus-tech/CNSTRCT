import { NextResponse } from "next/server";

import { getBusiness, setBusinessRoutinesPaused } from "@/lib/store";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { id } = await context.params;
  const business = await getBusiness(id);
  if (!business || business.userId !== user.id) {
    return NextResponse.json({ error: "Business not found." }, { status: 404 });
  }
  const body = (await request.json()) as { paused?: boolean };
  const paused = Boolean(body.paused);
  await setBusinessRoutinesPaused(id, paused);
  return NextResponse.json({ ok: true, routinesPaused: paused });
}