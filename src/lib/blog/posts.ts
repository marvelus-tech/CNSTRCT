export type BlogPostMeta = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  excerpt: string;
  headline: string;
};

export const BLOG_POSTS: readonly BlogPostMeta[] = [
  {
    slug: "ai-default-new-business-growth-2026",
    title: "BizOS | AI adoption and new business formation in 2026",
    description:
      "How AI adoption, Census business applications, and revenue gains shape new business formation in 2026. Data, founder pain points, and what to do next.",
    publishedAt: "2026-12-14",
    excerpt:
      "Enterprise surveys show AI is default in most organizations, while US business applications hit 5.7 million. Here is what that means if you are starting a small business in 2026.",
    headline: "AI is default. New businesses are forming faster than ever.",
  },
] as const;

export function getBlogPost(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function listBlogPosts(): readonly BlogPostMeta[] {
  return [...BLOG_POSTS].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}