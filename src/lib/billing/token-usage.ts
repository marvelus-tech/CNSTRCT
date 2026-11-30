import { getDb } from "../db";
import { listAgentsForUser } from "../store";
import { billingConstructionBypassActive } from "./policy";
import { getEntitlement, planLimitsForUser } from "./entitlements";
import { PLANS } from "./plans";

export type TokenMeterSnapshot = {
  /** Included plan credits for the period; null when explore-only (no paid pool). */
  budget: number | null;
  used: number;
  remaining: number | null;
  atCap: boolean;
  /** Live vendor API allowed for this user (paid or dev bypass). */
  liveAllowed: boolean;
  periodEnd: number | null;
};

function calendarMonthEndMs(now = Date.now()) {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
}

export async function billingPeriodEndForUser(userId: string): Promise<number | null> {
  const entitlement = await getEntitlement(userId);
  if (entitlement?.currentPeriodEnd) return entitlement.currentPeriodEnd;
  if (billingConstructionBypassActive()) return calendarMonthEndMs();
  return null;
}

async function readUsagePeriodEnd(userId: string): Promise<number | null> {
  const row = (await (await getDb()).prepare("SELECT period_end FROM billing_usage WHERE user_id = ?").get(userId)) as
    | { period_end: number }
    | undefined;
  return row ? Number(row.period_end) : null;
}

async function writeUsagePeriodEnd(userId: string, periodEnd: number) {
  const now = Date.now();
  await (await getDb())
    .prepare(
      `INSERT INTO billing_usage (user_id, period_end, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET period_end = excluded.period_end, updated_at = excluded.updated_at`,
    )
    .run(userId, periodEnd, now);
}

/** Aligns agent token counters when the billing period rolls. */
export async function ensureBillingUsagePeriod(userId: string): Promise<void> {
  const target = await billingPeriodEndForUser(userId);
  if (target == null) return;
  const stored = await readUsagePeriodEnd(userId);
  if (stored === target) return;
  if (stored != null) {
    await (await getDb()).prepare("UPDATE agents SET tokens_used = 0 WHERE user_id = ?").run(userId);
  }
  await writeUsagePeriodEnd(userId, target);
}

export async function accountTokensUsed(userId: string): Promise<number> {
  await ensureBillingUsagePeriod(userId);
  const agents = await listAgentsForUser(userId);
  return agents.reduce((sum, agent) => sum + agent.tokensUsed, 0);
}

export async function tokenBudgetForUser(userId: string): Promise<number | null> {
  if (billingConstructionBypassActive()) return PLANS.pro.tokenCredits;
  const plan = await planLimitsForUser(userId);
  return plan?.tokenCredits ?? null;
}

export async function tokenMeterForUser(userId: string): Promise<TokenMeterSnapshot> {
  const bypass = billingConstructionBypassActive();
  const entitled = Boolean(await getEntitlement(userId));
  const liveAllowed = bypass || entitled;
  const budget = liveAllowed ? await tokenBudgetForUser(userId) : null;
  const used = liveAllowed ? await accountTokensUsed(userId) : 0;
  const periodEnd = liveAllowed ? await billingPeriodEndForUser(userId) : null;
  if (budget == null) {
    return { budget: null, used, remaining: null, atCap: false, liveAllowed, periodEnd };
  }
  const remaining = Math.max(0, budget - used);
  return {
    budget,
    used,
    remaining,
    atCap: used >= budget,
    liveAllowed,
    periodEnd,
  };
}

export const TOKEN_CAP_NOTICE =
  "Monthly agent-work credits are used up. Upgrade your plan or buy more credits to resume live AI. Continuing in demo mode for this turn.";