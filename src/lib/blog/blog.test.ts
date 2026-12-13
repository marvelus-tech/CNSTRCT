import assert from "node:assert/strict";
import test from "node:test";

import { AI_DEFAULT_ARTICLE_PLAIN_TEXT } from "@/components/blog/ai-default-new-business-growth-2026-article";
import { BLOG_INDEX_DESCRIPTION, BLOG_INDEX_TITLE } from "@/lib/seo";
import { BLOG_POSTS, listBlogPosts } from "./posts";

function wordCount(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}

test("blog index metadata is unique and in SEO range", () => {
  assert.ok(BLOG_INDEX_TITLE.length >= 50 && BLOG_INDEX_TITLE.length <= 60, BLOG_INDEX_TITLE);
  assert.ok(
    BLOG_INDEX_DESCRIPTION.length >= 150 && BLOG_INDEX_DESCRIPTION.length <= 160,
    `${BLOG_INDEX_DESCRIPTION.length}`,
  );
  assert.equal(BLOG_INDEX_TITLE.includes("—") || BLOG_INDEX_TITLE.includes("–"), false);
  assert.equal(BLOG_INDEX_DESCRIPTION.includes("—") || BLOG_INDEX_DESCRIPTION.includes("–"), false);
});

test("each blog post has unique slug, title, and description in range", () => {
  const slugs = new Set<string>();
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const post of BLOG_POSTS) {
    assert.ok(!slugs.has(post.slug));
    slugs.add(post.slug);
    assert.ok(post.title.length >= 50 && post.title.length <= 60, `${post.title.length} ${post.title}`);
    assert.ok(
      post.description.length >= 150 && post.description.length <= 160,
      `${post.description.length} ${post.description}`,
    );
    assert.equal(post.title.includes("—") || post.title.includes("–"), false);
    assert.equal(post.description.includes("—") || post.description.includes("–"), false);
    titles.add(post.title);
    descriptions.add(post.description);
  }

  assert.equal(titles.size, BLOG_POSTS.length);
  assert.equal(descriptions.size, BLOG_POSTS.length);
});

test("first article meets minimum word count for SEO depth", () => {
  const words = wordCount(AI_DEFAULT_ARTICLE_PLAIN_TEXT);
  assert.ok(words >= 1000, `expected >= 1000 words, got ${words}`);
});

test("listBlogPosts returns newest first", () => {
  const posts = listBlogPosts();
  assert.ok(posts.length >= 1);
  for (let i = 1; i < posts.length; i++) {
    const prev = new Date(posts[i - 1]!.publishedAt).getTime();
    const next = new Date(posts[i]!.publishedAt).getTime();
    assert.ok(prev >= next);
  }
});