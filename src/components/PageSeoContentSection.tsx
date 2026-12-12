import { Component, type ReactNode, useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FileDown,
  HelpCircle,
} from 'lucide-react';
import { getBlogPostsForToolPath } from '../data/blogPosts';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { buildDirectAnswerText, getPageRichContent } from '../data/pageSeoContent';
import {
  getGscIntentFaqsForRoute,
  getSemanticInterlinksForRoute,
} from '../data/seoKeywordGraph';
import { getInternalLinkContextForRoute } from '../data/topicalMap';
import type { BilingualText, Language, SubdomainId } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getCircularHref,
  getGuideHref,
  getParentSubdomainId,
  getRouteKey,
  getRoutePath,
  isPlainLeftClick,
  type AppRoute,
} from '../utils/routes';
import { AdSlot } from './AdSlot';
import LazyCommentsWidget from './LazyCommentsWidget';
import { SocialShareBar } from './SocialShareBar';

class CommentsErrorBoundary extends Component<
  { lang: Language; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface SuggestedReadingItem {
  id: string;
  kind: 'guide' | 'circular';
  href: string;
  subdomainId: SubdomainId;
  title: BilingualText;
  meta: BilingualText;
}

const RELATED_CATEGORIES: Record<SubdomainId, SubdomainId[]> = {
  main: ['peeo', 'office', 'teacher', 'mdm', 'exam', 'incharge', 'shivira'],
  peeo: ['office', 'teacher', 'mdm', 'incharge', 'shivira', 'exam'],
  office: ['peeo', 'teacher', 'tools', 'incharge', 'mdm', 'blogs'],
  teacher: ['office', 'peeo', 'shivira', 'exam', 'mdm', 'incharge'],
  exam: ['shivira', 'teacher', 'peeo', 'incharge', 'mdm'],
  shivira: ['exam', 'peeo', 'teacher', 'incharge', 'mdm'],
  tools: ['office', 'peeo', 'exam', 'incharge', 'teacher', 'mdm'],
  useful: ['peeo', 'office', 'teacher', 'shivira', 'exam', 'mdm'],
  incharge: ['peeo', 'office', 'mdm', 'exam', 'teacher', 'shivira'],
  mdm: ['peeo', 'office', 'incharge', 'shivira', 'teacher', 'exam'],
  blogs: ['teacher', 'office', 'peeo', 'exam', 'mdm', 'incharge', 'shivira'],
  videos: ['peeo', 'office', 'teacher', 'exam', 'incharge', 'mdm', 'shivira'],
};

function getSuggestedReadings(route: AppRoute): SuggestedReadingItem[] {
  const category = getParentSubdomainId(route);
  const neighborList = RELATED_CATEGORIES[category] ?? RELATED_CATEGORIES.main;

  const allItems: SuggestedReadingItem[] = [
    ...GUIDES.map((g) => ({
      id: `guide-${g.id}`,
      kind: 'guide' as const,
      href: getGuideHref(g.slug),
      subdomainId: g.subdomainId,
      title: g.title,
      meta: {
        en: `${g.readMinutes} min`,
        hi: `${g.readMinutes} मिनट`,
      },
    })),
    ...CIRCULARS.map((c) => ({
      id: `circular-${c.id}`,
      kind: 'circular' as const,
      href: getCircularHref(c.id),
      subdomainId: c.subdomainId,
      title: c.title,
      meta: {
        en: c.dateISO,
        hi: c.dateISO,
      },
    })),
  ];

  const filtered = allItems.filter((item) => {
    if (route.kind === 'guide' && item.href === getGuideHref(route.slug)) return false;
    if (route.kind === 'circular' && item.href === getCircularHref(route.id)) return false;
    return true;
  });

  const scored = filtered.map((item, idx) => {
    let score = 10;
    if (item.subdomainId === category) {
      score = 100;
    } else {
      const neighborIdx = neighborList.indexOf(item.subdomainId);
      if (neighborIdx !== -1) score = 70 - neighborIdx * 8;
    }
    return { item, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, 3).map((entry) => entry.item);
}

interface PageSeoContentSectionProps {
  route: AppRoute;
  lang: Language;
  onNavigatePath: (href: string) => void;
}

export function PageSeoContentSection({
  route,
  lang,
  onNavigatePath,
}: PageSeoContentSectionProps) {
  const isHi = lang === 'hi';
  const pageKey = getRouteKey(route);
  const pagePath = getRoutePath(route);
  const content = getPageRichContent(route);
  const suggestedReadings = useMemo(() => getSuggestedReadings(route), [route]);
  const linkContext = useMemo(() => getInternalLinkContextForRoute(route, 4), [route]);
  const semanticInterlinks = useMemo(
    () => getSemanticInterlinksForRoute(route, route.kind === 'hub' ? 10 : 8),
    [route]
  );
  const mergedFaqs = useMemo(() => {
    const gscFaqs = getGscIntentFaqsForRoute(route);
    const seen = new Set(content.faqs.map((f) => f.question.en.toLowerCase()));
    const extras = gscFaqs.filter((f) => !seen.has(f.question.en.toLowerCase()));
    return [...content.faqs, ...extras];
  }, [content.faqs, route]);
  const directAnswer = useMemo(() => buildDirectAnswerText(content, lang), [content, lang]);
  const supportingBlogs = useMemo(() => {
    if (
      route.kind === 'workspace' ||
      route.kind === 'suite-tool' ||
      route.kind === 'calculator' ||
      route.kind === 'comparison'
    ) {
      return getBlogPostsForToolPath(pagePath, 3);
    }
    return [];
  }, [pagePath, route.kind]);

  const isHub = route.kind === 'hub';
  const isSuggestionsHub = route.kind === 'workspace' && route.id === 'suggestions-hub';

  const fullShareUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? `${window.location.origin}${pagePath}`
      : `https://shalasahayak.in${pagePath}`;

  const handleExportBlogPdf = () => {
    exportTablePdf({
      lang,
      title: content.blogHeadline[lang],
      subtitle: `${fullShareUrl} | ${content.updatedISO}`,
      columns: isHi ? ['खंड', 'विवरण'] : ['Section', 'Details'],
      rows: [
        [isHi ? 'सारांश' : 'Summary', content.overviewParagraphs[lang].join(' ')],
        ...content.steps.map((s) => [s.heading[lang], s.body[lang]]),
        ...content.faqs.map((f, i) => [`Q${i + 1}: ${f.question[lang]}`, f.answer[lang]]),
      ],
      notes: content.rulesAndNotes[lang],
      signatures: [],
      orientation: 'portrait',
      fileName: `${pageKey.replace(/[^a-z0-9-]+/gi, '-')}-guide.pdf`,
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 pb-6 sm:px-7 sm:pb-8 lg:px-10">
      {/* 1. Minimalistic Comments & Suggestions — directly visible below every tool, blog, and hub */}
      {!isSuggestionsHub && (
        <section id="comments-suggestions" aria-labelledby="comments-heading" className="mt-4 sm:mt-6">
          <CommentsErrorBoundary lang={lang}>
            <LazyCommentsWidget
              pageKey={pageKey}
              lang={lang}
              seedComments={content.seedComments}
            />
          </CommentsErrorBoundary>
        </section>
      )}

      {/* 2. Compact Social Share (on inner pages; Main Hub already has its dedicated Pin & Share bar) */}
      {!isHub && (
        <div className="mt-4">
          <SocialShareBar title={content.seoTitle[lang]} url={fullShareUrl} lang={lang} />
        </div>
      )}

      {/* 3. Semantic Cross-Tool Interlinking Network & Suggested Reading (all pages incl. Hub) */}
      {(semanticInterlinks.length > 0 || (!isHub && (linkContext.siblings.length > 0 || suggestedReadings.length > 0))) && (
        <section
          aria-label={isHi ? 'परस्पर जुड़े राजस्थान शिक्षा टूल्स एवं पठन सामग्री' : 'Interlinked Rajasthan Education Tools & Reading'}
          className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-[var(--tile-shadow)] sm:px-5"
        >
          {semanticInterlinks.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold tracking-wide text-[var(--text-secondary)]">
                  {isHub
                    ? isHi
                      ? 'लोकप्रिय राजस्थान शिक्षा टूल्स व कैलकुलेटर (त्वरित लिंक)'
                      : 'Top Rajasthan Teacher Tools, Calculators & Official Formats'
                    : isHi
                      ? 'संबंधित उपयोगी टूल्स व कैलकुलेटर'
                      : 'Interlinked Companion Tools & Calculators'}
                </h2>
                {!isHub && (
                  <a
                    href={linkContext.pillarHref}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onNavigatePath(linkContext.pillarHref);
                      }
                    }}
                    className="shrink-0 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    {linkContext.pillar.shortTitle[lang]} →
                  </a>
                )}
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2 lg:grid-cols-4">
                {semanticInterlinks.map((item, idx) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onNavigatePath(item.href);
                      }
                    }}
                    className={`group items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs transition-colors hover:border-[var(--accent-primary)] ${
                      idx >= 4 ? 'hidden sm:flex' : 'flex'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                        {item.anchor[lang]}
                      </span>
                      <span className="hidden truncate text-[10.5px] text-[var(--text-muted)] sm:block">
                        {item.clusterLabel[lang]}
                      </span>
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {!isHub && linkContext.siblings.length > 0 && (
            <div className="mt-3 hidden flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3 sm:flex">
              <span className="mr-1 text-[11px] font-bold text-[var(--text-muted)]">
                {isHi ? 'इसी श्रेणी में:' : 'In this desk:'}
              </span>
              {linkContext.siblings.map((sib) => (
                <a
                  key={sib.href}
                  href={sib.href}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onNavigatePath(sib.href);
                    }
                  }}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  {sib.title[lang]}
                </a>
              ))}
            </div>
          )}

          {!isHub && suggestedReadings.length > 0 && (
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-3">
              {suggestedReadings.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onNavigatePath(item.href);
                    }
                  }}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs transition-colors hover:border-[var(--accent-primary)]"
                >
                  <span className="truncate font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {item.title[lang]}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
          {supportingBlogs.length > 0 && (
            <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold tracking-wide text-[var(--text-secondary)]">
                  {isHi ? 'संबद्ध विभागीय नियम गाइड एवं ब्लॉग' : 'Supporting Rule Guides & Walkthroughs'}
                </h3>
                <a
                  href="/blogs"
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onNavigatePath('/blogs');
                    }
                  }}
                  className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  {isHi ? 'सभी ब्लॉग देखें →' : 'All Editorial Guides →'}
                </a>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {supportingBlogs.map((post) => (
                  <a
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onNavigatePath(`/blog/${post.slug}`);
                      }
                    }}
                    className="group flex items-start justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <span className="min-w-0">
                      <span className="line-clamp-2 font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                        {isHi ? post.titleHi : post.titleEn}
                      </span>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[var(--text-muted)]">
                        {post.officialRef}
                      </span>
                    </span>
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. Always-Visible Publisher Summary & Verified Statutory Note (Guarantees AdSense Value Compliance) */}
      {!isHub && route.kind !== 'legal' && (
        <section
          aria-label={isHi ? 'टूल परिचय एवं विभागीय नियम सारांश' : 'Tool Overview & Rule Summary'}
          className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 shadow-[var(--tile-shadow)] sm:px-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {content.blogHeadline[lang]}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span>
                {isHi ? 'सत्यापित:' : 'Reviewed by'}{' '}
                <a
                  rel="author"
                  href="/about-us#editorial-desk"
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onNavigatePath('/about-us#editorial-desk');
                    }
                  }}
                  className="font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  {isHi ? 'शाला सहायक संपादकीय डेस्क' : 'ShalaSahayak Editorial Desk'}
                </a>
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={content.updatedISO} className="font-mono-tabular">
                {isHi ? `अद्यतन: ${content.updatedISO}` : `Updated: ${content.updatedISO}`}
              </time>
            </div>
          </div>
          <p className="aeo-direct-answer mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]" data-aeo="direct-answer">
            {directAnswer}
          </p>
          {content.rulesAndNotes[lang].length > 0 && (
            <div className="mt-2.5 hidden grid-cols-1 gap-1.5 border-t border-[var(--border-subtle)] pt-2.5 sm:grid sm:grid-cols-2">
              {content.rulesAndNotes[lang].slice(0, 2).map((note, idx) => (
                <p key={idx} className="flex items-start gap-1.5 text-xs text-[var(--text-secondary)]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>{note}</span>
                </p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 5. Clean Collapsible FAQ & Step-by-Step Guide (Keeps 100% SEO/AEO/GEO text while staying visually minimal) */}
      <div className="mt-3 space-y-2.5">
        <details
          id="page-faq"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)] sm:px-5"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <span className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[var(--accent-heritage)]" aria-hidden="true" />
              <span>
                {isHi
                  ? `अक्सर पूछे जाने वाले प्रश्न (FAQ — ${mergedFaqs.length})`
                  : `Frequently Asked Questions (${mergedFaqs.length})`}
              </span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2">
            {mergedFaqs.map((faq, idx) => (
              <div key={idx} className="py-2.5">
                <h3 className="text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
                  {idx + 1}. {faq.question[lang]}
                </h3>
                <p className="aeo-faq-answer mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                  {faq.answer[lang]}
                </p>
              </div>
            ))}
          </div>
        </details>

        <details
          id="step-by-step-blog"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)] sm:px-5"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <span className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {isHi
                  ? `चरणबद्ध उपयोग गाइड व विभागीय नियम (${content.readMinutes} मिनट)`
                  : `Step-by-Step Guide & Rules (${content.readMinutes} min read)`}
              </span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <article className="mt-3 space-y-4 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                {content.blogHeadline[lang]}
              </h2>
              <button
                type="button"
                onClick={handleExportBlogPdf}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PDF</span>
              </button>
            </div>

            <p className="aeo-direct-answer" data-aeo="direct-answer">
              {directAnswer}
            </p>

            {content.overviewParagraphs[lang].map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}

            <ol className="space-y-2.5">
              {content.steps.map((step, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
                >
                  <p className="font-semibold text-[var(--text-primary)]">
                    {idx + 1}. {step.heading[lang]}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{step.body[lang]}</p>
                </li>
              ))}
            </ol>

            {content.rulesAndNotes[lang].length > 0 && (
              <ul className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                {content.rulesAndNotes[lang].map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </details>
      </div>

      {/* Bottom CLS-Safe AdSense Slot */}
      {!isHub && (
        <AdSlot slotId={`shalasahayak-content-${pageKey.replace(/[^a-z0-9]/gi, '-')}-01`} lang={lang} />
      )}
    </div>
  );
}
