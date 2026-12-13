import type { MetadataRoute } from "next";
import { listBlogPosts } from "@/lib/blog/posts";
import { siteUrl } from "@/lib/seo";
import { listBusinessSlugs } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/waitlist`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/blog`, changeFrequency: "weekly", priority: 0.75 },
    ...listBlogPosts().map((post) => ({
      url: `${base}/blog/${post.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${base}/privacy`, changeFrequency: "monthly", priority: 0.5 },
    ...(await listBusinessSlugs()).map((slug) => ({
      url: `${base}/b/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
