import "server-only";

import { NextResponse } from "next/server";

import { currentUser } from "@/lib/session";
import { getBusiness } from "@/lib/store";

export const runtime = "nodejs";

const ALLOWED = new Set(["agent_mail", "agent_pay", "agent_phone"]);

export async function POST(_request: Request, context: { params: Promise<{ id: string; capabilityId: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { id, capabilityId } = await context.params;
  const business = await getBusiness(id);
  if (!business || business.userId !== user.id) {
    return NextResponse.json({ error: "Business not found." }, { status: 404 });
  }
  if (!ALLOWED.has(capabilityId)) {
    return NextResponse.json({ error: "Unknown capability." }, { status: 404 });
  }
  return NextResponse.json(
    {
      error: "not_implemented",
      message: "Agent capability provisioning is not wired on this host yet.",
      capabilityId,
      businessId: id,
    },
    { status: 501 },
  );
}