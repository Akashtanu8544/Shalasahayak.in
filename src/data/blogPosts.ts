import {
  BLOG_CATEGORIES,
  BLOG_POSTS_PART_1,
  type BlogCategoryId,
  type BlogCategoryMeta,
  type BlogPost,
  type BlogPostSlug,
  type BlogSection,
  type BlogToolLink,
} from './blogPostsCore';
import { BLOG_POSTS_PART_2 } from './blogPostsMore';

export { BLOG_CATEGORIES };
export type { BlogCategoryId, BlogCategoryMeta, BlogPost, BlogPostSlug, BlogSection, BlogToolLink };

export const BLOG_POSTS: BlogPost[] = [...BLOG_POSTS_PART_1, ...BLOG_POSTS_PART_2];

const BLOG_SLUG_SET = new Set<string>(BLOG_POSTS.map((p) => p.slug));

export function isValidBlogSlug(slug: string): slug is BlogPostSlug {
  return BLOG_SLUG_SET.has(slug);
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getBlogCategoryMeta(id: BlogCategoryId): BlogCategoryMeta {
  return BLOG_CATEGORIES.find((c) => c.id === id) ?? BLOG_CATEGORIES[0];
}

/**
 * 2-Way Internal Linking Helper:
 * Returns 2–3 supporting editorial blog posts that reference the given canonical tool path.
 */
export function getBlogPostsForToolPath(toolPath: string, limit = 3): BlogPost[] {
  const clean = toolPath.replace(/\/+$/, '') || '/';
  const directMatches = BLOG_POSTS.filter(
    (post) =>
      post.primaryTool.href === clean ||
      post.relatedTools.some((t) => t.href === clean)
  );
  if (directMatches.length >= Math.min(2, limit)) {
    return directMatches.slice(0, limit);
  }
  const seen = new Set(directMatches.map((p) => p.slug));
  const fallback = BLOG_POSTS.filter((p) => !seen.has(p.slug));
  return [...directMatches, ...fallback].slice(0, limit);
}

export function estimateBlogWordCount(post: BlogPost): number {
  const parts: string[] = [
    post.titleEn,
    post.metaDescriptionEn,
    post.officialRef,
    ...post.sections.flatMap((s) => [s.headingEn, s.bodyEn, ...(s.bulletsEn ?? [])]),
    ...post.faqs.flatMap((f) => [f.qEn, f.aEn]),
    ...post.referenceTable.rows.flat(),
  ];
  return parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
}
