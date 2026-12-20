import assert from "node:assert/strict";
import test from "node:test";
import type Stripe from "stripe";
import { subscriptionPeriodEndMs } from "./stripe-server";

test("subscriptionPeriodEndMs uses Stripe subscription period not checkout session expires_at", () => {
  const subscription = {
    items: { data: [{ current_period_end: 1_700_000_000 }] },
  } as Stripe.Subscription;
  const checkoutLinkExpirySec = 1_600_000_000;
  assert.equal(subscriptionPeriodEndMs(subscription), 1_700_000_000_000);
  assert.notEqual(subscriptionPeriodEndMs(subscription), checkoutLinkExpirySec * 1000);
});