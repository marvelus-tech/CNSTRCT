import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "hud-btn__inner inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium tracking-tight transition active:scale-[0.985] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/80 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  {
    variants: {
      variant: {
        default:
          "bg-foreground text-white shadow-[0_1px_2px_rgba(15,23,42,0.12),0_8px_20px_-8px_rgba(15,23,42,0.25)] hover:bg-[#1a1d24]",
        outline:
          "border border-[var(--surface-border)] bg-card text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-foreground/15 hover:shadow-[var(--shadow-elevated)]",
        ghost: "bg-transparent text-foreground hover:bg-foreground/[0.04] shadow-none",
        danger: "border border-danger/30 bg-card text-danger shadow-none hover:bg-danger/5",
      },
      size: {
        default: "h-10 px-5 text-sm",
        lg: "h-11 px-7 text-sm",
        sm: "h-9 px-3.5 text-xs",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  hudFrame = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Corner bracket HUD frame (marketing / constructing). Product chrome defaults off. */
    hudFrame?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";
  const frameVariant =
    variant === "outline" ? "hud-btn-frame--secondary" : variant === "default" ? "hud-btn-frame--primary" : "hud-btn-frame--plain";
  const wantsFull = Boolean(className?.includes("w-full"));
  const inner = (
    <Comp className={cn(buttonVariants({ variant, size }), wantsFull && "w-full", className)} {...props} />
  );

  if (!hudFrame || variant === "ghost" || variant === "danger") {
    if (wantsFull) {
      return <span className="inline-flex w-full">{inner}</span>;
    }
    return inner;
  }

  return (
    <span className={cn("hud-btn-frame", frameVariant, wantsFull && "w-full")}>
      <span className="hud-corner hud-corner--tl" aria-hidden />
      <span className="hud-corner hud-corner--tr" aria-hidden />
      <span className="hud-corner hud-corner--bl" aria-hidden />
      <span className="hud-corner hud-corner--br" aria-hidden />
      {inner}
    </span>
  );
}