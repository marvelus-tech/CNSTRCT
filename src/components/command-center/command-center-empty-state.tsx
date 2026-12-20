import { BusinessHexMark } from "@/components/business-hex-mark";
import { StartNewBusinessButton } from "@/components/command-center/businesses-tab";

export function CommandCenterEmptyState() {
  return (
    <div className="command-center-empty-stage flex min-h-[min(72vh,40rem)] flex-col items-center justify-center py-8">
    <div
      className="mx-auto flex w-full max-w-lg flex-col items-center rounded-xl border border-border bg-card px-4 py-12 text-center shadow-sm sm:px-10 sm:py-14"
      data-testid="command-center-empty"
      role="region"
      aria-labelledby="command-center-empty-title"
    >
      <BusinessHexMark
        className="command-center-empty-hex"
        shapeClassName="command-center-empty-hex__path"
        aria-hidden
      />
      <h2 id="command-center-empty-title" className="mt-6 text-2xl font-semibold tracking-tight">
        No business yet
      </h2>
      <p className="mt-3 text-sm leading-6 text-muted">
        Answer a short triage and we set up your workspace.
      </p>
      <div className="mt-8">
        <StartNewBusinessButton size="lg" />
      </div>
    </div>
    </div>
  );
}