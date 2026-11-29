import { NextResponse } from "next/server";

import { completeAccessTokenAuth } from "@/lib/auth-verify";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as { accessToken?: string; refreshToken?: string };
  if (!body.accessToken?.trim()) {
    return NextResponse.json({ error: "Missing token." }, { status: 400 });
  }
  const done = await completeAccessTokenAuth(body.accessToken.trim());
  if (!done.ok) return NextResponse.json({ error: done.error }, { status: done.status });
  return done.response;
}