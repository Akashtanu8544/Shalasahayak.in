import { useMemo } from 'react';
import { ArrowRight, BookOpen, Compass, Languages, Sparkles } from 'lucide-react';
import { getBlogPostsForToolPath } from '../data/blogPosts';
import { getPageRichContent } from '../data/pageSeoContent';
import { getSemanticInterlinksForRoute } from '../data/seoKeywordGraph';
import { getInternalLinkContextForRoute } from '../data/topicalMap';
import type { Language } from '../types/portal';
import {
  getClusterMapHref,
  getExplicitLocalePath,
  getLocalizedPath,
  getRoutePath,
  getTopicalMapHref,
  isPlainLeftClick,
  type AppRoute,
} from '../utils/routes';
import { DEFAULT_SITE_ORIGIN } from '../utils/siteConstants';
import { SocialShareBar } from './SocialShareBar';

interface SmartInternalLinksStripProps {
  route: AppRoute;
  lang: Language;
  onNavigatePath: (href: string) => void;
  onSwitchLanguage?: (nextLang: Language) => void;
  hideShare?: boolean;
}

/**
 * Clean, lightweight Sharing & Smart Internal Linking strip rendered cleanly below tools
 * and pages (replaces the old bulky table + FAQ accordion while strengthening crawl depth
 * and bidirectional internal authority across every page).
 */
export function SmartInternalLinksStrip({
  route,
  lang,
  onNavigatePath,
  onSwitchLanguage,
  hideShare = false,
}: SmartInternalLinksStripProps) {
  const isHi = lang === 'hi';
  const basePath = getRoutePath(route);
  const currentUrlPath = getLocalizedPath(basePath, lang);
  const fullShareUrl = `${DEFAULT_SITE_ORIGIN}${currentUrlPath}`;
  const rich = useMemo(() => getPageRichContent(route), [route]);
  const isLegal = route.kind === 'legal';
  const isHub = route.kind === 'hub';

  const linkContext = useMemo(
    () => (isLegal ? null : getInternalLinkContextForRoute(route, 6)),
    [isLegal, route]
  );

  const semanticInterlinks = useMemo(
    () => (isLegal ? [] : getSemanticInterlinksForRoute(route, isHub ? 10 : 8)),
    [isHub, isLegal, route]
  );

  const relatedBlogs = useMemo(() => {
    if (
      route.kind === 'workspace' ||
      route.kind === 'suite-tool' ||
      route.kind === 'calculator' ||
      route.kind === 'comparison' ||
      route.kind === 'portal-guide'
    ) {
      return getBlogPostsForToolPath(basePath, 3);
    }
    return [];
  }, [basePath, route.kind]);

  const toHref = (targetPath: string) => getLocalizedPath(targetPath, lang);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const altLang: Language = isHi ? 'en' : 'hi';
  const altLangHref = getExplicitLocalePath(basePath, altLang);

  return (
    <div className="mx-auto mt-8 w-full max-w-[1440px] space-y-4 px-3 pb-2 sm:mt-10 sm:px-7 lg:px-10">
      {/* 1. 3D Original Share Bar on every page (blogs render their own inside article) */}
      {!hideShare && (
        <SocialShareBar
          title={rich.seoTitle[lang]}
          url={fullShareUrl}
          lang={lang}
          compact
        />
      )}

      {/* 2. Smart Internal Linking Hub (Compact, crisp link pills — zero bulky tables or AI walls) */}
      {!isLegal && (semanticInterlinks.length > 0 || relatedBlogs.length > 0) && (
        <nav
          aria-label={isHi ? 'संबंधित टूल्स एवं गाइड लिंक' : 'Related Tools and Internal Links'}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-4 py-3.5 shadow-[var(--tile-shadow)] sm:px-5 sm:py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <Compass className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {isHi ? 'संबंधित उपयोगी पेज एवं त्वरित लिंक' : 'Recommended Next Steps & Related Tools'}
              </span>
            </span>

            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
              {linkContext && !isHub && (
                <a
                  href={toHref(linkContext.pillarHref)}
                  onClick={(e) => handleNav(e, toHref(linkContext.pillarHref))}
                  className="text-[var(--accent-primary)] hover:underline"
                >
                  {linkContext.pillar.shortTitle[lang]} →
                </a>
              )}
              <a
                href={altLangHref}
                onClick={(e) => {
                  if (isPlainLeftClick(e) && onSwitchLanguage) {
                    e.preventDefault();
                    onSwitchLanguage(altLang);
                  }
                }}
                className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
              >
                <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHi ? 'Read in English (/en)' : 'हिंदी में पढ़ें (/hi)'}</span>
              </a>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {semanticInterlinks.map((item) => (
              <a
                key={item.href}
                href={toHref(item.href)}
                onClick={(e) => handleNav(e, toHref(item.href))}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-[11.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[#a8c3f9] hover:bg-[#e8efff]/70 hover:text-[var(--accent-primary)] dark:hover:border-[#3b5bdb]/60 dark:hover:bg-[#1a294a]/70"
              >
                <span>{item.anchor[lang]}</span>
                <ArrowRight className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
              </a>
            ))}

            {linkContext &&
              !isHub &&
              linkContext.siblings.slice(0, 4).map((sib) => {
                if (semanticInterlinks.some((s) => s.href === sib.href)) return null;
                return (
                  <a
                    key={sib.href}
                    href={toHref(sib.href)}
                    onClick={(e) => handleNav(e, toHref(sib.href))}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-[11.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[#a8c3f9] hover:bg-[#e8efff]/70 hover:text-[var(--accent-primary)] dark:hover:border-[#3b5bdb]/60 dark:hover:bg-[#1a294a]/70"
                  >
                    <span>{sib.title[lang]}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                  </a>
                );
              })}
          </div>

          {relatedBlogs.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[var(--border-subtle)] pt-2.5 text-[11.5px]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-muted)]">
                <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{isHi ? 'संबंधित गाइड:' : 'Related guides:'}</span>
              </span>
              {relatedBlogs.map((post) => (
                <a
                  key={post.slug}
                  href={toHref(`/blog/${post.slug}`)}
                  onClick={(e) => handleNav(e, toHref(`/blog/${post.slug}`))}
                  className="font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)] hover:underline"
                >
                  {isHi ? post.titleHi : post.titleEn}
                </a>
              ))}
            </div>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-[var(--text-muted)]">
            <a
              href={toHref(getTopicalMapHref())}
              onClick={(e) => handleNav(e, toHref(getTopicalMapHref()))}
              className="hover:text-[var(--accent-primary)] hover:underline"
            >
              {isHi ? 'सभी 7 शिक्षा पिलर (टॉपिकल मैप)' : 'All 7 Education Pillars (Topical Map)'}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={toHref(getClusterMapHref())}
              onClick={(e) => handleNav(e, toHref(getClusterMapHref()))}
              className="inline-flex items-center gap-1 hover:text-[var(--accent-primary)] hover:underline"
            >
              <Sparkles className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{isHi ? 'ट्रेंडिंग कीवर्ड ऑटो-टूल' : 'Trending Keyword Auto-Tool'}</span>
            </a>
          </div>
        </nav>
      )}
    </div>
  );
}
