import { NextResponse } from "next/server";

import { normalizeFlipPack } from "@/lib/flip-pack";
import { writeFlipPackForScout } from "@/lib/flip-pack-sandbox";
import { getBusiness, listAgents } from "@/lib/store";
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
  if (business.templateId !== "marketplace-local-flip") {
    return NextResponse.json({ error: "Flip rules apply only to local marketplace flip businesses." }, { status: 400 });
  }
  const body = (await request.json()) as { radiusKm?: unknown; minMarginPct?: unknown };
  const radiusKm = Number(body.radiusKm);
  const minMarginPct = Number(body.minMarginPct);
  if (!Number.isFinite(radiusKm) || !Number.isFinite(minMarginPct)) {
    return NextResponse.json({ error: "Radius and minimum margin must be numbers." }, { status: 400 });
  }
  const settings = normalizeFlipPack({
    city: business.city,
    radiusKm,
    minMarginPct,
  });
  const agents = await listAgents(business.id);
  const scout = agents.find((agent) => agent.role === "scout");
  if (!scout) return NextResponse.json({ error: "Scout not found." }, { status: 404 });
  await writeFlipPackForScout(scout.id, settings);
  return NextResponse.json({ ok: true, flipPack: settings });
}