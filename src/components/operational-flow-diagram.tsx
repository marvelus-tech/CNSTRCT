import type { OperationalFlowStep } from "@/lib/landing-operational-flow";
import { cn } from "@/lib/utils";

/** Serpentine grid slots: row1 L→R, row2 R→L, row3 centered finale. */
const SERPENTINE_SLOT: Record<string, string> = {
  "site-live": "flow-slot--1",
  "leads-in": "flow-slot--2",
  "first-outreach": "flow-slot--3",
  "meeting-booked": "flow-slot--4",
  "first-win": "flow-slot--5",
};

type OperationalFlowDiagramProps = {
  steps: readonly OperationalFlowStep[];
};

export function OperationalFlowDiagram({ steps }: OperationalFlowDiagramProps) {
  return (
    <div className="operational-flow-diagram mx-auto max-w-4xl">
      <div className="operational-flow-diagram__stage">
        <div className="operational-flow-diagram__grid" role="presentation">
          <span className="flow-arrow flow-arrow--h-12" aria-hidden>
            →
          </span>
          <span className="flow-arrow flow-arrow--v-2" aria-hidden>
            ↓
          </span>
          <span className="flow-arrow flow-arrow--h-34" aria-hidden>
            ←
          </span>
          <span className="flow-arrow flow-arrow--v-4" aria-hidden>
            ↓
          </span>
        </div>
        <ol className="operational-flow-diagram__serpentine" aria-label="Example acquisition flow steps">
          {steps.map((step, index) => (
            <li
              key={step.id}
              className={cn(
                "flow-grid-cell rise flow-stagger",
                SERPENTINE_SLOT[step.id],
              )}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <FlowPill
                step={step}
                className={step.id === "first-win" ? "flow-pill--finale" : undefined}
              />
            </li>
          ))}
        </ol>
      </div>

      <ol
        className="operational-flow-diagram__stacked rise"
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