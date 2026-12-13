import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AiDefaultNewBusinessGrowth2026Article } from "@/components/blog/ai-default-new-business-growth-2026-article";
import { LandingSiteNav } from "@/components/landing-site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Wordmark } from "@/components/wordmark";
import { getBlogPost, listBlogPosts } from "@/lib/blog/posts";
import { siteUrl } from "@/lib/seo";
import { currentUser } from "@/lib/session";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return listBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  const canonical = `/blog/${post.slug}`;

  return {
    title: { absolute: post.title },
    description: post.description,
    alternates: { canonical },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.publishedAt,
      url: `${siteUrl()}${canonical}`,
    },
  };
}

function BlogPostBody({ slug }: { slug: string }) {
  switch (slug) {
    case "ai-default-new-business-growth-2026":
      return <AiDefaultNewBusinessGrowth2026Article />;
    default:
      return null;
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const user = await currentUser();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.headline,
    description: post.description,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: "BizOS" },
    publisher: { "@type": "Organization", name: "BizOS" },
    mainEntityOfPage: `${siteUrl()}/blog/${post.slug}`,
  };

  return (
    <div className="flex min-h-svh flex-col bg-card">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="landing-site-header flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-4 sm:px-5 md:px-10">
        <Wordmark />
        <LandingSiteNav initialSignedIn={Boolean(user)} />
      </header>
      <main className="flex-1 px-4 py-10 sm:px-5 md:px-10">
        <div className="mx-auto mb-8 max-w-3xl">
          <Link href="/blog" className="text-sm text-muted underline decoration-border underline-offset-2">
            ← All posts
          </Link>
          <time className="mt-4 block text-xs text-muted" dateTime={post.publishedAt}>
            {new Date(post.publishedAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{post.headline}</h1>
        </div>
        <BlogPostBody slug={slug} />
      </main>
      <SiteFooter className="mt-auto border-t-0 bg-card" />
    </div>
  );
}