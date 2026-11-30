"use client";

import { Button } from "@/components/ui/button";
import type { DeskPayload } from "@/lib/desk";

export function RoutinesPanel({
  desk,
  busy,
  onQueue,
}: {
  desk: DeskPayload;
  busy: boolean;
  onQueue: (agentId: string, routineId: string) => void;
}) {
  return (
    <div>
      <p className="text-xs text-muted">Planned only. Nothing runs until you queue it.</p>
      <ul className="mt-3 space-y-3">
        {desk.agents.flatMap((item) =>
          item.routines.map((routine) => (
            <li key={routine.id} className="flex items-center justify-between gap-3 text-sm">
              <div>
                <p>
                  {routine.name} <span className="text-muted">{item.name}</span>
                </p>
                <p className="text-xs text-muted">{routine.scheduleLabel} · planned</p>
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