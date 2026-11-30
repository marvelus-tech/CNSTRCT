import type { OperationalFlowStep } from "@/lib/landing-operational-flow";
import { cn } from "@/lib/utils";

/** Row1 L→R site→outreach; row2 R→L leads→meeting; row3 centered finale. */
const SERPENTINE_SLOT: Record<string, string> = {
  "site-live": "flow-slot--1",
  "first-outreach": "flow-slot--2",
  "leads-in": "flow-slot--3",
  "meeting-booked": "flow-slot--4",
  "first-win": "flow-slot--5",
};

type OperationalFlowDiagramProps = {
  steps: readonly OperationalFlowStep[];
};

export function OperationalFlowDiagram({ steps }: OperationalFlowDiagramProps) {
  return (
    <div className="operational-flow-diagram mx-auto max-w-sm md:max-w-lg">
      <div className="operational-flow-diagram__stage">
        <div className="operational-flow-diagram__canvas">
          <FlowConnectorHorizontal direction="right" className="flow-conn--h-12" />
          <FlowConnectorVertical className="flow-conn--v-23" />
          <FlowConnectorHorizontal direction="left" className="flow-conn--h-34" />
          <FlowConnectorVertical className="flow-conn--v-45" />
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

function FlowConnectorHorizontal({
  direction,
  className,
}: {
  direction: "left" | "right";
  className?: string;
}) {
  const path =
    direction === "right"
      ? "M0 4 H100 M94 1 L100 4 L94 7"
      : "M100 4 H0 M6 1 L0 4 L6 7";

  return (
    <span className={cn("flow-connector-cell flow-connector-cell--h", className)} aria-hidden>
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="flow-connector-svg flow-connector-svg--h">
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

function FlowConnectorVertical({ className }: { className?: string }) {
  return (
    <span className={cn("flow-connector-cell flow-connector-cell--v", className)} aria-hidden>
      <svg viewBox="0 0 8 100" preserveAspectRatio="none" className="flow-connector-svg flow-connector-svg--v">
        <path
          d="M4 0 V100 M1 94 L4 100 L7 94"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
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