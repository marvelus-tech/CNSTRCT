"use client";

import Link from "next/link";
import { ArrowUp, Clock, Mic, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ChatComposer({
  agentName,
  text,
  busy,
  tokenCapReached,
  onTextChange,
  onSend,
}: {
  agentName: string;
  text: string;
  busy: boolean;
  tokenCapReached: boolean;
  onTextChange: (value: string) => void;
  onSend: () => void;
}) {
  const canSend = !busy && text.trim().length > 0;

  return (
    <div className="workspace-chat-composer shrink-0 px-4 pb-4" data-testid="workspace-chat-composer">
      {tokenCapReached ? (
        <div
          className="workspace-chat-credits-banner mb-3 flex flex-wrap items-center justify-center gap-2 border border-border bg-card px-3 py-2 text-xs text-muted"
          role="status"
        >
          <Clock className="size-3.5 shrink-0" aria-hidden />
          <span>Agent-work credits cap reached.</span>
          <Link href="/checkout" className="font-medium text-foreground underline-offset-2 hover:underline">
            Upgrade
          </Link>
        </div>
      ) : null}
      <form
        className="workspace-chat-composer__bar"
        onSubmit={(event) => {
          event.preventDefault();
          if (canSend) onSend();
        }}
      >
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0 rounded-full px-2"
          disabled
          aria-hidden
          tabIndex={-1}
        >
          <Plus className="size-4" />
          <span className="sr-only">Attach file (soon)</span>
        </Button>
        <Textarea
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          placeholder={`Command ${agentName}…`}
          rows={1}
          className="workspace-chat-composer__input max-h-32 min-h-9 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:ring-0"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              if (canSend) onSend();
            }
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0 rounded-full px-2 text-muted"
          disabled
          aria-label="Voice input (coming soon)"
        >
          <Mic className="size-4" />
        </Button>
        <button
          type="submit"
          className="workspace-chat-composer__send"
          data-testid="workspace-chat-send"
          disabled={!canSend}
          aria-label="Send message"
        >
          <ArrowUp className="size-4" aria-hidden />
        </button>
      </form>
      <p className="mt-2 text-left font-mono text-[0.6875rem] text-muted sm:text-center">
        <span className="tabular-nums">Return</span> to send · <span className="tabular-nums">Shift + Return</span> for
        newline · {agentName} delegates to specialists
      </p>
    </div>
  );
}