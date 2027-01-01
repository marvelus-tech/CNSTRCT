import type { ReactNode } from "react";
import { WorkspaceBotAvatar } from "@/components/workspace/workspace-bot-avatar";

/** Bot-side row: Bizzie's shaded face sits left, level with the top of the bubble. */
function BotMessageRow({ children }: { children: ReactNode }) {
  return (
    <div className="landing-cmd-preview__bot-row flex items-start gap-2 sm:gap-2.5">
      <span className="landing-cmd-preview__avatar mt-1 shrink-0">
        <WorkspaceBotAvatar role="orchestrator" mini />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Static Cmd center composition for marketing — no live data. */
export function LandingCmdPreview() {
  return (
    <div
      className="landing-cmd-preview surface-elevated mx-auto mt-12 max-w-4xl overflow-hidden text-left"
      aria-hidden
    >
      <div className="flex items-center justify-between border-b border-[var(--surface-border)] bg-card px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="eyebrow">Live workspace</p>
          <p className="mt-0.5 truncate text-sm font-semibold tracking-tight text-foreground">
            Harbor Flip Co.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--surface-border)] bg-well px-2.5 py-1 text-[11px] font-medium text-foreground">
          <span className="live-pulse-dot size-1.5 rounded-full bg-[var(--accent-live)]" aria-hidden />
          Bizzie active
        </span>
      </div>
      <div className="grid gap-0 md:grid-cols-[11rem_minmax(0,1fr)]">
        <nav className="hidden border-r border-[var(--surface-border)] bg-well/60 p-3 md:block">
          <ul className="space-y-1 text-xs font-medium text-muted">
            {["Dashboard", "Pins", "Approvals", "Crew", "Settings"].map((item, i) => (
              <li
                key={item}
                className={
                  i === 0
                    ? "rounded-lg bg-card px-2.5 py-2 text-foreground shadow-[inset_0_0_0_1px_var(--surface-border)]"
                    : "rounded-lg px-2.5 py-2"
                }
              >
                {item}
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 p-4 sm:p-5">
          <div className="space-y-3">
            <div className="ml-auto max-w-[85%] rounded-xl bg-foreground px-3.5 py-2.5 text-sm text-white">
              Draft outreach for the dresser listing and queue my OK before send.
            </div>
            <BotMessageRow>
              <div className="max-w-[92%] rounded-xl border border-[var(--surface-border)] bg-card px-3.5 py-2.5 text-sm leading-relaxed text-foreground">
                <p className="font-medium">Plan</p>
                <p className="mt-1 text-muted">
                  Ken will pull comps, Rae will draft the message, then I will park it in Approvals for you.
                </p>
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px] text-muted">
                  <span className="rounded-full bg-well px-2 py-0.5">delegate · Ken</span>
                  <span className="rounded-full bg-well px-2 py-0.5">draft · Rae</span>
                </div>
              </div>
            </BotMessageRow>
            <BotMessageRow>
              <div className="surface-elevated max-w-md p-3.5">
                <p className="text-sm font-medium">Approve outreach draft</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Hi Alex, still interested in the oak dresser? I can hold it until Friday.
                </p>
                <div className="mt-3 flex gap-2">
                  <span className="inline-flex flex-1 items-center justify-center rounded-lg bg-foreground py-2 text-xs font-medium text-white">
                    Approve
                  </span>
                  <span className="inline-flex flex-1 items-center justify-center rounded-lg border border-[var(--surface-border)] py-2 text-xs font-medium text-muted">
                    Decline
                  </span>
                </div>
              </div>
            </BotMessageRow>
          </div>
          <div className="surface-well mt-4 flex items-center gap-2 px-3 py-2">
            <span className="flex-1 text-sm text-muted">Command Bizzie…</span>
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-accent text-white">↑</span>
          </div>
          <p className="mt-2 font-mono text-[10px] text-muted">Return to send · Shift + Return for newline</p>
        </div>
      </div>
    </div>
  );
}
