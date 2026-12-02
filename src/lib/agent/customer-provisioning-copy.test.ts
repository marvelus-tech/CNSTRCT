import assert from "node:assert/strict";
import test from "node:test";

import {
  CUSTOMER_STEP_LABELS,
  customerDestroyBusinessBody,
  customerIntegrationChecklistLabel,
  customerStepLabel,
  stripVendorNamesFromCustomerCopy,
} from "./customer-provisioning-copy";
import {
  customerProvisionError,
  provisionStatusLabel,
  provisionStatusTooltip,
  provisioningJobLabel,
  provisioningJobTooltip,
  redactedProvisionErrorTooltip,
} from "./provision-labels";
import { STEP_LABELS, mapProvisionProgress } from "./provision-progress";

const VENDOR_RE = /\b(Orgo|Composio|Treg)\b/i;

const OWNER_STRING_FIXTURES: string[] = [];

function collect(value: string) {
  OWNER_STRING_FIXTURES.push(value);
}

for (const label of Object.values(CUSTOMER_STEP_LABELS)) collect(label);
for (const label of Object.values(STEP_LABELS)) collect(label);
collect(customerDestroyBusinessBody());
collect(customerStepLabel("composio"));
collect(customerStepLabel("treg"));
collect(customerStepLabel("orgo"));
for (const id of ["supabase", "orgo", "treg", "composio", "llm"] as const) {
  collect(customerIntegrationChecklistLabel(id));
}
for (const status of ["ready", "failed", "partial", "provisioning", "pending"] as const) {
  collect(provisionStatusLabel(status));
  collect(provisionStatusTooltip(status));
}
for (const provider of ["composio", "treg", "orgo"] as const) {
  for (const jobStatus of ["succeeded", "failed", "running", "pending", "skipped"] as const) {
    collect(provisioningJobLabel(provider, jobStatus));
    collect(provisioningJobTooltip(provider, jobStatus));
  }
  collect(customerProvisionError(provider, null));
  collect(customerProvisionError(provider, "Composio API exploded"));
}

const progress = mapProvisionProgress("partial", [
  { provider: "composio", status: "succeeded" },
  { provider: "treg", status: "failed", lastError: "Treg org id must be numeric" },
  { provider: "orgo", status: "pending" },
]);
collect(progress.headline);
collect(progress.detail);
for (const step of progress.steps) {
  collect(step.label);
  if (step.subtitle) collect(step.subtitle);
}
const tip = redactedProvisionErrorTooltip("Orgo timeout contacting composio");
if (tip) collect(stripVendorNamesFromCustomerCopy(tip));

test("owner-facing provisioning strings contain no vendor product names", () => {
  for (const text of OWNER_STRING_FIXTURES) {
    assert.doesNotMatch(text, VENDOR_RE, `leaked vendor name in: ${text}`);
  }
});