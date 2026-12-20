import { NextResponse } from "next/server";

import { summarizeBusinessesForUser } from "@/lib/businesses-summary";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const businesses = await summarizeBusinessesForUser(user.id);
  return NextResponse.json({ businesses });
}