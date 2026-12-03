import { NextResponse } from "next/server";

import { customerSafeOwnerError } from "@/lib/agent/customer-provisioning-copy";
import { resetBusiness } from "@/lib/agent/reset";
import { removeWorkspace } from "@/lib/agent/sandbox";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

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
    const error = customerSafeOwnerError(
      result.error,
      "We couldn't remove this business right now. It was kept so you can try again.",
    );
    return NextResponse.json({ error, computerIds: result.computerIds }, { status });
  }
  for (const agentId of result.agentIds) removeWorkspace(agentId);
  return NextResponse.json({ ok: true });
}