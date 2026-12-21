import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter_Tight, JetBrains_Mono } from "next/font/google";
import { BillingDevBanner } from "@/components/billing-dev-banner";
import { HostedDemoBanner } from "@/components/hosted-demo-banner";
import { IntegrationReadinessBanner } from "@/components/integration-readiness-banner";
import { SupabaseImplicitAuthRedirect } from "@/components/supabase-implicit-auth-redirect";
import { WebMcpProvider } from "@/components/web-mcp-provider";
import { HOME_DESCRIPTION, HOME_TITLE, siteUrl } from "@/lib/seo";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-tight",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: HOME_TITLE, template: "%s" },
  description: HOME_DESCRIPTION,
  applicationName: "BizOS",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "BizOS" },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    siteName: "BizOS",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f8f7f4",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${interTight.variable} ${jetbrainsMono.variable} h-full`}>
      <body className="min-h-full bg-background text-foreground antialiased">
        <SupabaseImplicitAuthRedirect />
        <WebMcpProvider />
        <HostedDemoBanner />
        <IntegrationReadinessBanner />
        <BillingDevBanner />
        {children}
      </body>
    </html>
  );
}
