"use client";

import { useCallback, useRef } from "react";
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
}: {
  activeTab: CommandCenterTab;
  onChange: (tab: CommandCenterTab) => void;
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

  return (
    <div
      ref={tablistRef}
      role="tablist"
      aria-label="Cmd center sections"
      className="command-center-segment w-fit max-w-full"
      onKeyDown={onKeyDown}
    >
      {TAB_ORDER.map((tab) => {
        const selected = activeTab === tab;
        const visibleLabel = TAB_LABELS[tab];
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`${tabDomId(tab)}-tab`}
            aria-selected={selected}
            aria-controls={`${tabDomId(tab)}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab)}
            className="command-center-segment__tab min-h-[40px] motion-reduce:transition-none"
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
      className={hidden ? "hidden outline-none" : "outline-none"}
    >
      {children}
    </div>
  );
}