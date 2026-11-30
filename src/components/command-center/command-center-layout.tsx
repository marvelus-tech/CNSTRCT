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
  accountTabLabel,
  businessesPanel,
  accountPanel,
}: {
  activeTab: CommandCenterTab;
  onTabChange: (tab: CommandCenterTab) => void;
  accountTabLabel?: string;
  businessesPanel: React.ReactNode;
  accountPanel: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-background lg:min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur">
        <div className="px-4 py-3 sm:px-6 sm:py-4 lg:px-10">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <Wordmark href="/command-center" />
            <h1 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">BizOS Command Center</h1>
          </div>
          <div className="mt-3">
            <CommandCenterTabs activeTab={activeTab} onChange={onTabChange} accountTabLabel={accountTabLabel} />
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