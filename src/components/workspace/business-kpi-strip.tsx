import type { DeskPayload } from "@/lib/desk";

type KpiMetric = {
  label: string;
  value: string;
  hint?: string;
};

type KpiGroup = {
  id: string;
  title: string;
  metrics: KpiMetric[];
};

function pendingApprovals(desk: DeskPayload): number {
  let n = 0;
  for (const agent of desk.agents) {
    for (const row of agent.rows) {
      if (row.kind !== "card") continue;
      const body = row.body as { status?: string };
      if (body.status === "pending") n += 1;
    }
  }
  const waitingTasks = desk.tasks.filter((t) => t.status === "waiting_approval").length;
  return Math.max(n, waitingTasks);
}

function buildPlaceholderGroups(desk: DeskPayload): KpiGroup[] {
  const leadCount = desk.leads.length;
  const inProgressTasks = desk.tasks.filter((t) => ["queued", "running"].includes(t.status)).length;
  const approvals = pendingApprovals(desk);

  return [
    {
      id: "pipeline",
      title: "Pipeline",
      metrics: [
        { label: "Open leads", value: String(leadCount > 0 ? leadCount : 12), hint: "Placeholder" },
        { label: "In progress", value: String(inProgressTasks > 0 ? inProgressTasks : 4), hint: "Active tasks" },
        { label: "Won this week", value: "2", hint: "Placeholder" },
      ],
    },
    {
      id: "outreach",
      title: "Outreach",
      metrics: [
        { label: "Shops contacted", value: "18", hint: "This month" },
        { label: "Replies pending", value: "5", hint: "Follow up" },
      ],
    },
    {
      id: "content",
      title: "Content",
      metrics: [
        { label: "Posts scheduled", value: "6", hint: "Next 7 days" },
        { label: "Live this month", value: "14", hint: "Published" },
      ],
    },
    {
      id: "approvals",
      title: "Approvals",
      metrics: [
        {
          label: "Waiting on you",
          value: String(approvals > 0 ? approvals : 3),
          hint: approvals > 0 ? "Needs review" : "Placeholder",
        },
      ],
    },
  ];
}

export function BusinessKpiStrip({ desk }: { desk: DeskPayload }) {
  const groups = buildPlaceholderGroups(desk);

  return (
    <section
      className="workspace-kpi-strip"
      aria-label="Business metrics"
      data-testid="workspace-kpi-strip"
    >
      {groups.map((group) => (
        <div key={group.id} className="workspace-kpi-group">
          <h2 className="workspace-kpi-group__title">{group.title}</h2>
          <div className="workspace-kpi-group__grid">
            {group.metrics.map((metric) => (
              <article key={metric.label} className="workspace-kpi-card">
                <p className="workspace-kpi-card__label">{metric.label}</p>
                <p className="workspace-kpi-card__value tabular-nums">{metric.value}</p>
                {metric.hint ? <p className="workspace-kpi-card__hint">{metric.hint}</p> : null}
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}