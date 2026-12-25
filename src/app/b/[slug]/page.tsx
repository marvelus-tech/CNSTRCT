import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskSite } from "@/components/desk-site";
import { siteCopy, type TemplateId } from "@/lib/copy";
import { NOT_FOUND_TITLE, businessDescription, businessTitle } from "@/lib/seo";
import { marketFromProfile } from "@/lib/market";
import { getBusinessBySlug, getProfile } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) {
    return { title: { absolute: NOT_FOUND_TITLE }, robots: { index: false, follow: false } };
  }
  const profile = await getProfile(business.userId);
  const market = profile ? marketFromProfile(profile) : { tradePlural: "contractors" as const };
  const title = businessTitle(business.name, business.city);
  const description = businessDescription(business.name, business.city, market.tradePlural);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/b/${business.slug}` },
    openGraph: { title, description, url: `/b/${business.slug}`, type: "website" },
  };
}

export default async function BusinessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) notFound();
  const profile = await getProfile(business.userId);
  if (!profile) notFound();
  return (
    <DeskSite
      name={business.name}
      slug={business.slug}
      workspacePath={`/workspace/${business.id}`}
      copy={siteCopy(profile, business.name, business.city, business.templateId as TemplateId)}
    />
  );
}
