"use client";

import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

export type CommandCenterTab = "businesses" | "account";

const TAB_ORDER: CommandCenterTab[] = ["businesses", "account"];

const TAB_LABELS: Record<CommandCenterTab, string> = {
  businesses: "Businesses",
  account: "Account",
};

function tabDomId(tab: CommandCenterTab) {
  return `command-center-${tab}`;
}

export function CommandCenterTabs({
  activeTab,
  onChange,
  accountTabLabel,
}: {
  activeTab: CommandCenterTab;
  onChange: (tab: CommandCenterTab) => void;
  accountTabLabel?: string;
}) {
  const tablistRef = useRef<HTMLDivElement>(null);

  const focusTab = useCallback((tab: CommandCenterTab) => {
    const el = tablistRef.current?.querySelector<HTMLButtonElement>(`#${tabDomId(tab)}-tab`);
    el?.focus();
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    const index = TAB_ORDER.indexOf(activeTab);
    if (index < 0) return;

    let next: CommandCenterTab | null = null;
    switch (event.key) {
      case "ArrowRight":
        next = TAB_ORDER[(index + 1) % TAB_ORDER.length]!;
        break;
      case "ArrowLeft":
        next = TAB_ORDER[(index - 1 + TAB_ORDER.length) % TAB_ORDER.length]!;
        break;
      case "Home":
        next = TAB_ORDER[0]!;
        break;
      case "End":
        next = TAB_ORDER[TAB_ORDER.length - 1]!;
        break;
      default:
        return;
    }
    event.preventDefault();
    onChange(next);
    focusTab(next);
  }

  function labelFor(tab: CommandCenterTab) {
    if (tab === "account" && accountTabLabel) {
      const trimmed = accountTabLabel.trim();
      if (trimmed) return trimmed.length > 18 ? `${trimmed.slice(0, 16)}…` : trimmed;
    }
    return TAB_LABELS[tab];
  }

  return (
    <div
      ref={tablistRef}
      role="tablist"
      aria-label="Command center sections"
      className="flex gap-0 border-b border-border"
      onKeyDown={onKeyDown}
    >
      {TAB_ORDER.map((tab) => {
        const selected = activeTab === tab;
        const visibleLabel = labelFor(tab);
        const ariaLabel = tab === "account" && accountTabLabel && visibleLabel !== TAB_LABELS.account ? "Account" : undefined;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`${tabDomId(tab)}-tab`}
            aria-selected={selected}
            aria-controls={`${tabDomId(tab)}-panel`}
            aria-label={ariaLabel}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab)}
            className={cn(
              "relative -mb-px min-h-[44px] border-b-2 px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none",
              selected
                ? "border-foreground text-foreground"
                : "border-transparent text-muted hover:border-border hover:text-foreground",
            )}
          >
            {visibleLabel}
          </button>
        );
      })}
    </div>
  );
}

export function CommandCenterTabPanel({
  tab,
  activeTab,
  children,
}: {
  tab: CommandCenterTab;
  activeTab: CommandCenterTab;
  children: React.ReactNode;
}) {
  const hidden = activeTab !== tab;
  return (
    <div
      role="tabpanel"
      id={`${tabDomId(tab)}-panel`}
      aria-labelledby={`${tabDomId(tab)}-tab`}
      hidden={hidden}
      tabIndex={hidden ? undefined : 0}
      className={cn("outline-none", hidden && "hidden")}
    >
      {children}
    </div>
  );
}