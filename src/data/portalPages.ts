import {
  PORTAL_PAGES_CORE,
  type PortalGuidePage,
  type PortalGuideSection,
  type PortalPageSlug,
  type PortalQuickAnswer,
  type PortalReferenceTable,
} from './portalPagesCore';
import { PORTAL_PAGES_MORE } from './portalPagesMore';

export type {
  PortalGuidePage,
  PortalGuideSection,
  PortalPageSlug,
  PortalQuickAnswer,
  PortalReferenceTable,
};

export const PORTAL_GUIDE_PAGES: PortalGuidePage[] = [
  ...PORTAL_PAGES_CORE,
  ...PORTAL_PAGES_MORE,
];

export const PORTAL_PAGE_SLUGS: PortalPageSlug[] = PORTAL_GUIDE_PAGES.map((p) => p.slug);

const PORTAL_BY_SLUG = new Map<string, PortalGuidePage>(
  PORTAL_GUIDE_PAGES.map((page) => [page.slug, page])
);

export function isValidPortalPageSlug(slug: string): slug is PortalPageSlug {
  return PORTAL_BY_SLUG.has(slug);
}

export function getPortalGuideBySlug(slug: string): PortalGuidePage | undefined {
  return PORTAL_BY_SLUG.get(slug);
}

export function getPortalPageHref(slug: PortalPageSlug): string {
  return `/${slug}`;
}

/**
 * Matches a search query (from ?q=, referrer, or instant input box) against a portal page's
 * quick-answer index so users arriving from Google immediately skip straight to their exact answer.
 */
export function findMatchingQuickAnswer(
  page: PortalGuidePage,
  rawQuery: string
): PortalQuickAnswer | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q || q.length < 2) return null;

  let best: PortalQuickAnswer | null = null;
  let bestScore = 0;

  for (const qa of page.quickAnswers) {
    let score = 0;
    for (const term of qa.matchTerms) {
      const t = term.toLowerCase();
      if (q.includes(t)) score += t.length >= 4 ? 3 : 2;
      else if (t.includes(q)) score += 1;
    }
    const qEn = qa.question.en.toLowerCase();
    const qHi = qa.question.hi.toLowerCase();
    const words = q.split(/\s+/).filter((w) => w.length >= 3);
    for (const w of words) {
      if (qEn.includes(w) || qHi.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = qa;
    }
  }

  return bestScore >= 2 ? best : null;
}

/**
 * Global portal quick-answer search across all 16 portal pages (used when a user types a query
 * that belongs to a sibling portal, e.g., searching "staff otr" while on School Login).
 */
export function findCrossPortalMatch(
  rawQuery: string,
  excludeSlug: PortalPageSlug
): { page: PortalGuidePage; answer: PortalQuickAnswer } | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q || q.length < 3) return null;

  for (const page of PORTAL_GUIDE_PAGES) {
    if (page.slug === excludeSlug) continue;
    const hit = findMatchingQuickAnswer(page, q);
    if (hit) return { page, answer: hit };
  }
  return null;
}
