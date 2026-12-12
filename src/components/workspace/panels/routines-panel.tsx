"use client";

import { Button } from "@/components/ui/button";
import type { DeskPayload } from "@/lib/desk";
import { ROUTINES_CRON_HELPER, routineScheduleSubline } from "@/lib/routine-schedule";

export function RoutinesPanel({
  desk,
  businessId,
  busy,
  onQueue,
  onRoutinesPausedChange,
}: {
  desk: DeskPayload;
  businessId: string;
  busy: boolean;
  onQueue: (agentId: string, routineId: string) => void;
  onRoutinesPausedChange: () => void;
}) {
  const paused = Boolean(desk.business?.routinesPaused);
  const timeZone = desk.business?.scheduleTimezone ?? "UTC";

  async function togglePaused() {
    await fetch(`/api/businesses/${encodeURIComponent(businessId)}/routines-pause`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paused: !paused }),
    });
    onRoutinesPausedChange();
  }

  return (
    <div>
      <p className="text-xs text-muted">
        {ROUTINES_CRON_HELPER} Use Queue to run one now.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="rounded-none"
          disabled={busy}
          onClick={() => void togglePaused()}
        >
          {paused ? "Resume automatic routines" : "Pause automatic routines"}
        </Button>
        {paused ? <span className="text-xs text-muted">Automatic runs are paused for this business.</span> : null}
      </div>
      <ul className="mt-3 space-y-3">
        {desk.agents.flatMap((item) =>
          item.routines.map((routine) => (
            <li key={routine.id} className="flex items-center justify-between gap-3 text-sm">
              <div>
                <p>
                  {routine.name} <span className="text-muted">{item.name}</span>
                </p>
                <p className="text-xs text-muted">
                  {routineScheduleSubline(
                    {
                      scheduleLabel: routine.scheduleLabel,
                      scheduleSpec: routine.scheduleSpec ?? null,
                      intervalMs: routine.intervalMs,
                      nextRunAt: routine.nextRunAt,
                      enabled: routine.enabled,
                    },
                    timeZone,
                  )}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-none"
                disabled={busy}
                onClick={() => onQueue(item.id, routine.id)}
              >
                Queue
              </Button>
            </li>
          )),
        )}
        {desk.agents.every((a) => a.routines.length === 0) ? (
          <li className="text-muted">
            <p className="hud-readout text-muted">Routines</p>
            <p className="mt-1 text-sm">Nothing planned yet.</p>
          </li>
        ) : null}
      </ul>
    </div>
  );
}