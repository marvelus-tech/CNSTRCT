"use client";

import Image from "next/image";
import { Bot } from "lucide-react";

import type { DeskPayload } from "@/lib/desk";
import { cn } from "@/lib/utils";
import {
  modelProviderCopy,
  modelProviderStateLabel,
  modelProviderStatePillClass,
} from "@/components/workspace/workspace-connections-catalog";

export function WorkspaceModelProviderRow({ provider }: { provider: DeskPayload["modelProvider"] }) {
  const copy = modelProviderCopy(provider);

  return (
    <li className="workspace-capability-row flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 gap-3">
        <div
          className={cn(
            "workspace-capability-row__icon flex shrink-0 items-center justify-center",
            provider.vendor === "xai"
              ? "workspace-capability-row__icon--wordmark"
              : provider.vendor === "mock"
                ? ""
                : "workspace-capability-row__icon--brand p-1.5",
          )}
        >
          {provider.vendor === "mock" ? (
            <Bot className="size-4 text-muted" aria-hidden />
          ) : (
            <Image
              src={`/integrations/${provider.vendor === "xai" ? "grok" : "openai"}.svg`}
              alt={provider.vendor === "xai" ? "Grok" : "OpenAI"}
              width={provider.vendor === "xai" ? 48 : 20}
              height={20}
              className={cn(
                "workspace-model-provider__wordmark max-h-5 w-auto object-contain",
                provider.vendor === "xai" && "workspace-model-provider__wordmark--grok",
              )}
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="hud-readout text-muted">{copy.kicker}</p>
          <p className="mt-0.5 text-sm font-medium text-foreground">{copy.title}</p>
          <p className="mt-1 text-xs text-muted" title={copy.setupHint}>
            {copy.summary}
          </p>
          {provider.live && provider.modelId ? (
            <p className="mt-1 font-mono text-[0.625rem] text-muted">{provider.modelId}</p>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        <span className={cn(modelProviderStatePillClass(provider), "text-[0.625rem]")}>
          {modelProviderStateLabel(provider)}
        </span>
      </div>
    </li>
  );
}