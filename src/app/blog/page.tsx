import type { Metadata } from "next";
import Link from "next/link";
import { LandingSiteNav } from "@/components/landing-site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Wordmark } from "@/components/wordmark";
import { listBlogPosts } from "@/lib/blog/posts";
import { BLOG_INDEX_DESCRIPTION, BLOG_INDEX_TITLE } from "@/lib/seo";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: { absolute: BLOG_INDEX_TITLE },
  description: BLOG_INDEX_DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: {
    title: BLOG_INDEX_TITLE,
    description: BLOG_INDEX_DESCRIPTION,
    type: "website",
  },
};

export default async function BlogIndexPage() {
  const user = await currentUser();
  const posts = listBlogPosts();

  return (
    <div className="flex min-h-svh flex-col bg-card">
      <header className="landing-site-header flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-4 sm:px-5 md:px-10">
        <Wordmark />
        <LandingSiteNav initialSignedIn={Boolean(user)} />
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-5 md:px-10">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">BizOS blog</h1>
        <p className="mt-4 text-muted">
          Research-backed notes on AI adoption, new business formation, and how founders provision a custom business
          with agents in the workspace.
        </p>
        <ul className="mt-10 flex flex-col gap-8">
          {posts.map((post) => (
            <li key={post.slug} className="border-b border-border pb-8 last:border-b-0">
              <time className="text-xs text-muted" dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <h2 className="mt-2 text-xl font-semibold tracking-tight">
                <Link href={`/blog/${post.slug}`} className="hover:text-accent">
                  {post.headline}
                </Link>
              </h2>
              <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
              <Link
                href={`/blog/${post.slug}`}
                className="mt-3 inline-block text-sm font-medium text-foreground underline decoration-border underline-offset-4"
              >
                Read article
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter className="mt-auto border-t-0 bg-card" />
    </div>
  );
}