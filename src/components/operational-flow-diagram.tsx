import type { OperationalFlowStep } from "@/lib/landing-operational-flow";
import { cn } from "@/lib/utils";

const SERPENTINE_GRID: Record<string, string> = {
  "site-live": "flow-grid--1",
  "leads-in": "flow-grid--2",
  "fit-check": "flow-grid--3",
  "first-outreach": "flow-grid--4",
  "follow-up": "flow-grid--5",
  "meeting-booked": "flow-grid--6",
  "first-win": "flow-grid--7",
};

type OperationalFlowDiagramProps = {
  steps: readonly OperationalFlowStep[];
};

export function OperationalFlowDiagram({ steps }: OperationalFlowDiagramProps) {
  return (
    <div className="operational-flow-diagram mx-auto max-w-4xl">
      <div className="operational-flow-diagram__stage relative hidden md:block">
        <svg
          className="flow-connector-layer pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 520 340"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            className="flow-connector"
            d="M 118 28 H 402"
            fill="none"
            strokeWidth="1"
          />
          <path className="flow-connector" d="M 402 52 V 92" fill="none" strokeWidth="1" />
          <path className="flow-connector" d="M 402 92 H 118" fill="none" strokeWidth="1" />
          <path className="flow-connector" d="M 118 116 V 156" fill="none" strokeWidth="1" />
          <path className="flow-connector" d="M 118 180 H 402" fill="none" strokeWidth="1" />
          <path className="flow-connector" d="M 402 204 V 244" fill="none" strokeWidth="1" />
          <path className="flow-connector" d="M 402 268 H 260" fill="none" strokeWidth="1" />
        </svg>
        <ol className="operational-flow-diagram__serpentine" aria-label="Example acquisition flow steps">
          {steps.map((step, index) => (
            <li
              key={step.id}
              className={cn("flow-grid-cell rise", SERPENTINE_GRID[step.id], index > 0 && "flow-stagger")}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <FlowPill step={step} />
            </li>
          ))}
        </ol>
      </div>

      <ol
        className="operational-flow-diagram__stacked rise md:hidden"
        aria-label="Example acquisition flow steps"
      >
        {steps.map((step, index) => (
          <li key={step.id} className="flow-stack-item">
            <FlowPill step={step} className="w-full justify-center" />
            {index < steps.length - 1 ? (
              <span className="flow-mobile-rule" aria-hidden>
                <svg viewBox="0 0 8 14" className="h-3.5 w-2" aria-hidden>
                  <path d="M4 0v10M1.5 8.5L4 11 6.5 8.5" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

function FlowPill({ step, className }: { step: OperationalFlowStep; className?: string }) {
  return (
    <span
      className={cn("flow-pill", `flow-pill--${step.tone}`, className)}
      title={step.hint}
    >
      <span className="sr-only">{step.hint}. </span>
      {step.label}
    </span>
  );
}