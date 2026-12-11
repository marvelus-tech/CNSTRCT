import { NextResponse } from "next/server";

import { assertBetaConstructAccess, BETA_PRIVATE_CODE } from "@/lib/beta-access";
import { constructionAccess } from "@/lib/billing/access";
import { openDesk } from "@/lib/agent/provision";
import { kickProvisioningAfterBusinessCreate, provisionSummary } from "@/lib/agent/provisioning";
import { currentUser } from "@/lib/session";
import { getBusinessByCreateIdempotencyKey, getProfile, listAgents } from "@/lib/store";
import { redactAgentsForClient } from "@/lib/desk-redact";
import { constructAllowedForTemplate } from "@/lib/template-fit";
import { isValidTimeZone, normalizeTimeZone } from "@/lib/routine-schedule";
import { TEMPLATES } from "@/lib/templates";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const beta = await assertBetaConstructAccess(user);
  if (!beta.ok) {
    return NextResponse.json({ error: beta.error, code: beta.code ?? BETA_PRIVATE_CODE }, { status: 403 });
  }
  const profile = await getProfile(user.id);
  if (!profile) return NextResponse.json({ error: "Answer the triage first." }, { status: 401 });

  const paid = await constructionAccess(user.id);
  if (!paid.ok) {
    return NextResponse.json({ error: paid.error, code: paid.code }, { status: paid.status });
  }

  let templateId = "home-services";
  let scheduleTimezone: string | undefined;
  try {
    const body = (await request.json()) as { templateId?: string; scheduleTimezone?: string };
    if (body.templateId) templateId = body.templateId;
    if (body.scheduleTimezone) scheduleTimezone = body.scheduleTimezone;
  } catch {
    // empty body ok
  }

  if (scheduleTimezone && !isValidTimeZone(scheduleTimezone)) {
    return NextResponse.json({ error: "That time zone is not valid." }, { status: 400 });
  }
  const tz = normalizeTimeZone(scheduleTimezone);

  const template = TEMPLATES.find((item) => item.id === templateId);
  if (!template?.live) {
    return NextResponse.json({ error: "That template is not live yet." }, { status: 400 });
  }

  const fit = constructAllowedForTemplate(profile, templateId);
  if (!fit.ok) {
    return NextResponse.json({ error: fit.reason }, { status: 400 });
  }

  const idempotencyKey =
    request.headers.get("Idempotency-Key")?.trim() ||
    request.headers.get("x-idempotency-key")?.trim() ||
    "";

  if (idempotencyKey) {
    const existing = await getBusinessByCreateIdempotencyKey(user.id, idempotencyKey);
    if (existing) {
      const agents = await listAgents(existing.id);
      const provision = await provisionSummary(existing.id);
      return NextResponse.json({
        businessId: existing.id,
        business: existing,
        agents: redactAgentsForClient(agents),
        sitePath: `/b/${existing.slug}`,
        provision,
        idempotent: true,
      });
    }
  }

  const desk = await openDesk(user.id, profile, templateId, idempotencyKey || null, tz);
  kickProvisioningAfterBusinessCreate();
  const provision = await provisionSummary(desk.business.id);
  return NextResponse.json({
    businessId: desk.business.id,
    business: desk.business,
    agents: redactAgentsForClient(desk.agents),
    sitePath: `/b/${desk.business.slug}`,
    provision,
  });
}