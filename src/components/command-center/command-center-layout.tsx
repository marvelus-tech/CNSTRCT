"use client";

import { Wordmark } from "@/components/wordmark";
import {
  CommandCenterTabPanel,
  CommandCenterTabs,
  type CommandCenterTab,
} from "@/components/command-center/command-center-tabs";

export function CommandCenterLayout({
  activeTab,
  onTabChange,
  businessesPanel,
  accountPanel,
}: {
  activeTab: CommandCenterTab;
  onTabChange: (tab: CommandCenterTab) => void;
  businessesPanel: React.ReactNode;
  accountPanel: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-background lg:min-h-screen">
      <header className="sticky top-0 z-20 border-b border-[var(--surface-border)] bg-card/90 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
        <div className="px-4 py-3 sm:px-6 sm:py-4 lg:px-10">
          <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <Wordmark href="/command-center" />
              <p className="eyebrow mt-3">Operations</p>
              <h1 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">Cmd center</h1>
            </div>
          </div>
          <div className="mt-4">
            <CommandCenterTabs activeTab={activeTab} onChange={onTabChange} />
          </div>
        </div>
      </header>
      <main className="flex-1 px-4 pt-4 pb-6 sm:px-6 sm:pt-6 lg:px-10 lg:pb-16">
        <CommandCenterTabPanel tab="businesses" activeTab={activeTab}>
          {businessesPanel}
        </CommandCenterTabPanel>
        <CommandCenterTabPanel tab="account" activeTab={activeTab}>
          {accountPanel}
        </CommandCenterTabPanel>
      </main>
    </div>
  );
}