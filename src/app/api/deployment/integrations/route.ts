import { NextResponse } from "next/server";

import { integrationPublicState } from "@/lib/deployment-integrations";

export const runtime = "nodejs";

/** Public booleans only — safe for signed-out marketing pages and command center checklist. */
export async function GET() {
  return NextResponse.json(integrationPublicState());
}