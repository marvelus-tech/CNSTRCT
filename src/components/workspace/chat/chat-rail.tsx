"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Constrains a transcript row to the user (end) or bot (start) chat column. */
export function ChatRail({
  align,
  compact,
  children,
}: {
  align: "user" | "bot";
  /** Short meta lines (activity) hug content instead of stretching the rail. */
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "workspace-chat-rail",
        align === "user" ? "workspace-chat-rail--user" : "workspace-chat-rail--bot",
        compact && "workspace-chat-rail--compact",
      )}
    >
      {children}
    </div>
  );
}