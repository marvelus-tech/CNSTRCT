import { NextResponse } from "next/server";

import { geoFromHeaders } from "@/lib/geo";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return NextResponse.json(geoFromHeaders(request.headers));
}