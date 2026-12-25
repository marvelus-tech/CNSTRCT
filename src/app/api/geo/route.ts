import { NextResponse } from "next/server";

import { geoFromHeaders } from "@/lib/geo";

export const runtime = "edge";

export async function GET(request: Request) {
  return NextResponse.json(geoFromHeaders(request.headers));
}