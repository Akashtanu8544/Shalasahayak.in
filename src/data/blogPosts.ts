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
function inferPreferredCategories(cleanPath: string): BlogCategoryId[] {
  if (/krutidev|pdf-utility|photo-signature|qr-code|shaladarpan|udise|apaar|digital|ict|attendance|marks|admission/i.test(cleanPath)) {
    return ['shaladarpan-udise', 'peeo-orders'];
  }
  if (/shivira|exam|seating|cce|marksheet|rte-admission|holiday|working-days|activity/i.test(cleanPath)) {
    return ['shivira-exams', 'peeo-orders'];
  }
  if (/peeo|timetable|tc-bonafide|samagra|incharge|invitation|application|lesson|class-teacher|verification|school/i.test(cleanPath)) {
    return ['peeo-orders', 'shivira-exams', 'shaladarpan-udise'];
  }
  if (/mdm|poshan|rsr|leave|welfare|scheme/i.test(cleanPath)) {
    return ['mdm-rsr', 'peeo-orders'];
  }
  if (/ifms|ga-55|income-tax|form-10e|tax|audit|ddo|budget|bill|treasury/i.test(cleanPath)) {
    return ['ifms-tax', 'salary-da'];
  }
  return ['salary-da', 'ifms-tax'];
}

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
  const preferredCats = inferPreferredCategories(clean);
  const categoryMatched = BLOG_POSTS.filter(
    (p) => !seen.has(p.slug) && preferredCats.includes(p.category)
  ).sort(
    (a, b) => preferredCats.indexOf(a.category) - preferredCats.indexOf(b.category)
  );
  if (directMatches.length + categoryMatched.length > 0) {
    return [...directMatches, ...categoryMatched].slice(0, limit);
  }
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
