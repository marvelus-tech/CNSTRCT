import type { DeskPayload } from "@/lib/desk";
import { WorkspaceCrewRoster } from "@/components/workspace/workspace-crew-roster";
import type { WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";

export function CrewPanel({
  desk,
  billing,
  orchestratorId,
}: {
  desk: DeskPayload;
  billing: WorkspaceBillingStatus | null;
  orchestratorId?: string;
}) {
  const orchestrator = desk.agents.find((item) => item.role === "orchestrator") ?? desk.agents[0];
  const leadId = orchestratorId ?? orchestrator?.id ?? "";

  return (
    <section className="workspace-crew-panel rounded-none border border-border bg-card p-4">
      <h2 className="font-medium">Crew</h2>
      <div className="mt-3 space-y-3">
        {leadId ? <WorkspaceCrewRoster desk={desk} billing={billing} orchestratorId={leadId} /> : null}
      </div>
    </section>
  );
}