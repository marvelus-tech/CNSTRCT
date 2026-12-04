"use client";

import Link from "next/link";
import type { DeskPayload } from "@/lib/desk";

export function ChatConnectionCard({
  row,
  businessId,
}: {
  row: DeskPayload["agents"][number]["rows"][number];
  businessId: string;
}) {
  const href = String(row.body.href ?? `/workspace/${businessId}#connections`);
  return (
    <article className="workspace-chat-connection-card">
      <p className="font-medium">{String(row.body.title ?? "Connection needed")}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{String(row.body.detail ?? "")}</p>
      <Link
        href={href}
        className="mt-4 inline-flex text-sm font-medium text-accent underline-offset-4 hover:underline"
      >
        Open Connections
      </Link>
    </article>
  );
}