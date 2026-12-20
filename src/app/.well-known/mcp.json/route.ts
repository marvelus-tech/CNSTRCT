import { NextResponse } from "next/server";

import { mcpDiscoveryManifest } from "@/lib/mcp/catalog";
import { siteUrl } from "@/lib/seo";

export const runtime = "nodejs";

export async function GET() {
  const manifest = mcpDiscoveryManifest(siteUrl());
  return NextResponse.json(manifest, {
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}