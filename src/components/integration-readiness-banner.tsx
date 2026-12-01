import { headers } from "next/headers";

import { integrationPublicState } from "@/lib/deployment-integrations";

const HIDE_ON = new Set(["/"]);

export async function IntegrationReadinessBanner() {
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") ?? "";
  if (HIDE_ON.has(pathname)) return null;

  const state = integrationPublicState();
  if (!state.showReadinessBanner || !state.bannerMessage) return null;

  return (
    <div
      className="border-b border-violet-500/25 bg-violet-500/10 px-4 py-2.5 text-center text-sm text-foreground"
      role="status"
    >
      <p>
        <span className="font-medium">Integration setup in progress.</span> {state.bannerMessage}
      </p>
    </div>
  );
}