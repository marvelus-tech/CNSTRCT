import { NextResponse } from "next/server";
import { businessLimitForUser } from "@/lib/billing/entitlements";
import { paymentsConfigured } from "@/lib/billing/config";
import { billingPublicState } from "@/lib/billing/policy";
import { currentUser } from "@/lib/session";
import { getEntitlement } from "@/lib/billing/entitlements";
import { PLANS } from "@/lib/billing/plans";
import { tokenMeterForUser } from "@/lib/billing/token-usage";

export const runtime = "nodejs";

export async function GET() {
  const configured = paymentsConfigured();
  const billing = billingPublicState();
  const paymentsMessage =
    billing.devBypassActive || configured ? null : "Payments are not configured yet.";
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({
      ...billing,
      configured,
      signedIn: false,
      entitled: false,
      canConstructWithoutPayment: billing.devBypassActive,
      paymentsMessage,
    });
  }
  const entitlement = await getEntitlement(user.id);
  const limits = await businessLimitForUser(user.id);
  const plan = entitlement ? PLANS[entitlement.planId] : null;
  const entitled = Boolean(entitlement) || billing.devBypassActive;
  const meter = await tokenMeterForUser(user.id);
  return NextResponse.json({
    ...billing,
    configured,
    signedIn: true,
    entitled,
    canConstructWithoutPayment: billing.devBypassActive,
    planId: entitlement?.planId ?? (billing.devBypassActive ? "pro" : null),
    businessCount: limits.used,
    businessLimit: billing.devBypassActive ? PLANS.pro.maxBusinesses : limits.max,
    tokenCredits: meter.budget ?? plan?.tokenCredits ?? (billing.devBypassActive ? PLANS.pro.tokenCredits : null),
    tokensUsed: meter.used,
    tokensRemaining: meter.remaining,
    tokenCapReached: meter.atCap,
    usagePeriodEnd: meter.periodEnd,
    paymentsMessage,
  });
}