import { NextResponse } from "next/server";
import { assertBetaConstructAccess, BETA_PRIVATE_CODE } from "@/lib/beta-access";
import { opportunityPreviewForProfile } from "@/lib/opportunity-cards";
import { currentUser } from "@/lib/session";
import { getProfile } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Start the triage first." }, { status: 401 });
  const beta = await assertBetaConstructAccess(user);
  if (!beta.ok) {
    return NextResponse.json({ error: beta.error, code: beta.code ?? BETA_PRIVATE_CODE }, { status: 403 });
  }
  const profile = await getProfile(user.id);
  if (!profile) return NextResponse.json({ error: "Answer the triage first." }, { status: 401 });
  return NextResponse.json(opportunityPreviewForProfile(profile));
}
