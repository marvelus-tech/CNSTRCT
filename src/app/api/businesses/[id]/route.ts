import { NextResponse } from "next/server";

import { customerDestroyError, customerSafeOwnerError } from "@/lib/agent/customer-provisioning-copy";
import { resetBusiness } from "@/lib/agent/reset";
import { removeWorkspace } from "@/lib/agent/sandbox";
import { getBusiness, setBusinessName } from "@/lib/store";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { id } = await context.params;
  const business = await getBusiness(id);
  if (!business || business.userId !== user.id) {
    return NextResponse.json({ error: "Business not found." }, { status: 404 });
  }
  let body: { name?: string };
  try {
    body = (await request.json()) as { name?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const name = body.name?.trim();
  if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  try {
    await setBusinessName(id, name);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update name.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  return NextResponse.json({ ok: true, name });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (user.id === "user_sample") {
    return NextResponse.json({ error: "The sample business stays." }, { status: 400 });
  }
  const { id } = await context.params;
  const result = await resetBusiness(user.id, id);
  if (!result.ok) {
    const status = result.error === "Business not found." ? 404 : 409;
    const error = customerSafeOwnerError(result.error, customerDestroyError("generic"));
    return NextResponse.json({ error, computerIds: result.computerIds }, { status });
  }
  for (const agentId of result.agentIds) removeWorkspace(agentId);
  return NextResponse.json({ ok: true });
}