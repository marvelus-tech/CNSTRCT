import type { DeskPayload } from "@/lib/desk";
import { WorkspaceOrgoGateBanner } from "@/components/workspace/workspace-orgo-gate-banner";

export function ComputersPanel({ desk }: { desk: DeskPayload }) {
  const orgoBlocked = desk.provisioning != null && !desk.provisioning.orgoToolsReady;
  return (
    <>
      {orgoBlocked ? <WorkspaceOrgoGateBanner /> : null}
    <ul className="space-y-4 text-sm">
      {desk.computers.map((computer) => (
        <li key={computer.agentId} className="rounded-none border border-border p-3">
          <p className="font-medium">
            {computer.name}{" "}
            <span className="font-normal text-muted">{computer.size === "none" ? "no machine" : computer.size}</span>
          </p>
          <p className="text-muted">
            {computer.size === "none"
              ? "No computer for this role"
              : `Computer ${computer.state.replaceAll("_", " ")}`}
          </p>
          {computer.shellError ? (
            <p className="mt-1 text-xs text-danger" role="alert">
              Shell error: {computer.shellError}
            </p>
          ) : null}
          <p className="text-xs text-muted">{computer.localNote}</p>
          <p className="text-xs text-muted">
            {(computer.computerSeconds / 3600).toFixed(2)} computer hours · {computer.tokensUsed.toLocaleString()} tokens
          </p>
          <details className="mt-2" open={!orgoBlocked ? undefined : false}>
            <summary
              className={
                orgoBlocked ? "cursor-not-allowed text-xs text-muted" : "cursor-pointer text-xs text-foreground"
              }
              aria-disabled={orgoBlocked}
            >
              Terminal output and files
            </summary>
            <pre className="mt-2 max-h-28 overflow-auto whitespace-pre-wrap text-xs text-muted">
              {computer.terminal || "(no command output yet)"}
            </pre>
            <p className="mt-1 text-xs text-muted">
              {computer.files.length ? computer.files.map((file) => file.path).join(", ") : "No files yet."}
            </p>
          </details>
        </li>
      ))}
    </ul>
    </>
  );
}