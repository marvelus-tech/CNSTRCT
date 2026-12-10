"use client";

import {
  landingPhoneTerminalBody,
  landingPhoneTerminalDisplay,
} from "@/lib/landing-phone-terminal-fonts";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useRef, useState } from "react";

type LandingPhoneBandTerminalCopyProps = {
  eyebrow: string;
  title: string;
  lead: string;
};

type Block = "eyebrow" | "title" | "lead" | "done";

const CHAR_DELAY_MS = 32;
const BLOCK_PAUSE_MS = 280;

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return reduce;
}

function useTypewriterSequence(
  blocks: { key: Block; text: string }[],
  enabled: boolean,
  reducedMotion: boolean,
) {
  const [visible, setVisible] = useState({
    eyebrow: "",
    title: "",
    lead: "",
  });
  const [active, setActive] = useState<Block | "done">("eyebrow");
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;

    if (reducedMotion) {
      setVisible({
        eyebrow: blocks.find((b) => b.key === "eyebrow")?.text ?? "",
        title: blocks.find((b) => b.key === "title")?.text ?? "",
        lead: blocks.find((b) => b.key === "lead")?.text ?? "",
      });
      setActive("done");
      setTyping(false);
      return undefined;
    }

    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;

    const run = async () => {
      setTyping(true);
      for (const block of blocks) {
        if (cancelled) return;
        setActive(block.key);
        for (let i = 0; i <= block.text.length; i += 1) {
          if (cancelled) return;
          setVisible((prev) => ({ ...prev, [block.key]: block.text.slice(0, i) }));
          if (i < block.text.length) {
            await new Promise<void>((resolve) => {
              timeout = setTimeout(resolve, CHAR_DELAY_MS);
            });
          }
        }
        if (cancelled) return;
        await new Promise<void>((resolve) => {
          timeout = setTimeout(resolve, BLOCK_PAUSE_MS);
        });
      }
      if (!cancelled) {
        setActive("done");
        setTyping(false);
      }
    };

    void run();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [blocks, enabled, reducedMotion]);

  return { visible, active, typing };
}

export function LandingPhoneBandTerminalCopy({
  eyebrow,
  title,
  lead,
}: LandingPhoneBandTerminalCopyProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setInView(true);
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const blocks = useMemo(
    () => [
      { key: "eyebrow" as const, text: eyebrow },
      { key: "title" as const, text: title },
      { key: "lead" as const, text: lead },
    ],
    [eyebrow, title, lead],
  );

  const { visible, active, typing } = useTypewriterSequence(blocks, inView, reducedMotion);

  const showCursor = !reducedMotion && inView && active !== "done";

  return (
    <div
      ref={rootRef}
      className={cn(
        landingPhoneTerminalDisplay.variable,
        landingPhoneTerminalBody.variable,
        "landing-phone-band__copy landing-phone-band__copy--terminal",
      )}
      aria-busy={typing || undefined}
      data-testid="landing-phone-terminal-copy"
    >
      <p className="landing-phone-band__eyebrow landing-phone-band__terminal-line">
        <span className="sr-only">{eyebrow}</span>
        <span aria-hidden className="landing-phone-band__terminal-typed">
          {visible.eyebrow}
          {showCursor && active === "eyebrow" ? (
            <span className="landing-phone-band__terminal-cursor" aria-hidden>
              _
            </span>
          ) : null}
        </span>
      </p>

      <h2
        id="phone-updates-title"
        className="landing-phone-band__title landing-phone-band__terminal-title mt-3"
      >
        <span className="sr-only">{title}</span>
        <span aria-hidden className="landing-phone-band__terminal-typed">
          {visible.title}
          {showCursor && active === "title" ? (
            <span className="landing-phone-band__terminal-cursor" aria-hidden>
              _
            </span>
          ) : null}
        </span>
      </h2>

      <p className="landing-phone-band__lead landing-phone-band__terminal-lead mt-4 max-w-md text-pretty">
        <span className="sr-only">{lead}</span>
        <span aria-hidden className="landing-phone-band__terminal-typed">
          {visible.lead}
          {showCursor && active === "lead" ? (
            <span className="landing-phone-band__terminal-cursor" aria-hidden>
              _
            </span>
          ) : null}
        </span>
      </p>
    </div>
  );
}