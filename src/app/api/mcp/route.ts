import { NextResponse } from "next/server";

import { dispatchMcpRequest, mcpGetInfo } from "@/lib/mcp/server";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  const info = mcpGetInfo();
  return NextResponse.json(info.body, { status: info.status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
      { status: 400 },
    );
  }

  const user = await currentUser();
  const result = await dispatchMcpRequest(user, body);
  return NextResponse.json(result.body, { status: result.status });
}