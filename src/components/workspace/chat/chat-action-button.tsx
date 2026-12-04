"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type ChatActionVariant = "primary" | "outline" | "ghost-danger";

export function ChatActionButton({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: ChatActionVariant }) {
  return (
    <button
      type={type}
      className={cn(
        "workspace-chat-action",
        variant === "primary" && "workspace-chat-action--primary",
        variant === "outline" && "workspace-chat-action--outline",
        variant === "ghost-danger" && "workspace-chat-action--ghost-danger",
        className,
      )}
      {...props}
    />
  );
}