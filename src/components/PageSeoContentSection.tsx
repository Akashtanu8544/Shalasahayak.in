import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FileDown,
} from 'lucide-react';
import { getBlogPostsForToolPath } from '../data/blogPosts';
import { buildDirectAnswerText, getPageRichContent } from '../data/pageSeoContent';
import {
  getGscIntentFaqsForRoute,
  getSemanticInterlinksForRoute,
} from '../data/seoKeywordGraph';
import { getSsrReferenceTableForRoute } from '../data/ssrReferenceTables';
import { getInternalLinkContextForRoute } from '../data/topicalMap';
import type { Language } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getRouteKey,
  getRoutePath,
  isPlainLeftClick,
  type AppRoute,
} from '../utils/routes';
import { AdSlot } from './AdSlot';

interface PageSeoContentSectionProps {
  route: AppRoute;
  lang: Language;
  onNavigatePath: (href: string) => void;
}

/**
 * Quiet, Minimalist Below-the-Fold Reference Strip
 * - Keeps the tool workspace above the fold 100% distraction-free.
 * - Preserves full SEO, AdSense value compliance, FAQs, statutory notes, and 2-way blog/tool links
 *   inside a single clean hairline footer strip + collapsed native <details> accordion.
 */
export function PageSeoContentSection({
  route,
  lang,
  onNavigatePath,
}: PageSeoContentSectionProps) {
  const isHi = lang === 'hi';
  const pageKey = getRouteKey(route);
  const pagePath = getRoutePath(route);
  const content = getPageRichContent(route);
  const linkContext = useMemo(() => getInternalLinkContextForRoute(route, 4), [route]);
  const semanticInterlinks = useMemo(
    () => getSemanticInterlinksForRoute(route, 6),
    [route]
  );
  const mergedFaqs = useMemo(() => {
    const gscFaqs = getGscIntentFaqsForRoute(route);
    const seen = new Set(content.faqs.map((f) => f.question.en.toLowerCase()));
    const extras = gscFaqs.filter((f) => !seen.has(f.question.en.toLowerCase()));
    return [...content.faqs, ...extras];
  }, [content.faqs, route]);
  const directAnswer = useMemo(() => buildDirectAnswerText(content, lang), [content, lang]);
  const ssrRefTable = useMemo(() => getSsrReferenceTableForRoute(route), [route]);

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
  const isLegal = route.kind === 'legal';

  const fullShareUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? `${window.location.origin}${pagePath}`
      : `https://shalasahayak.in${pagePath}`;

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleExportGuidePdf = () => {
    exportTablePdf({
      lang,
      title: content.blogHeadline[lang],
      subtitle: `${fullShareUrl} | ${content.updatedISO}`,
      columns: isHi ? ['खंड', 'विवरण'] : ['Section', 'Details'],
      rows: [
        [isHi ? 'सारांश' : 'Summary', content.overviewParagraphs[lang].join(' ')],
        ...content.steps.map((s) => [s.heading[lang], s.body[lang]]),
        ...mergedFaqs.map((f, i) => [`Q${i + 1}: ${f.question[lang]}`, f.answer[lang]]),
      ],
      notes: content.rulesAndNotes[lang],
      signatures: [],
      orientation: 'portrait',
      fileName: `${pageKey.replace(/[^a-z0-9-]+/gi, '-')}-guide.pdf`,
    });
  };

  if (isLegal) {
    return null;
  }

  return (
    <aside
      aria-label={isHi ? 'नियम संदर्भ एवं अक्सर पूछे जाने वाले प्रश्न' : 'Rules Reference & FAQs'}
      className="mx-auto mt-10 w-full max-w-[1440px] px-4 pb-8 sm:mt-14 sm:px-7 lg:px-10"
    >
      <div className="border-t border-[var(--border-subtle)] pt-6">
        {/* Quiet 1-line Companion Guides Strip (only on tool/calculator/comparison pages) */}
        {!isHub && supportingBlogs.length > 0 && (
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              <span className="font-semibold text-[var(--text-muted)]">
                {isHi ? 'संबंधित गाइड:' : 'Related guides:'}
              </span>
              {supportingBlogs.slice(0, 2).map((post) => (
                <a
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  onClick={(e) => handleNav(e, `/blog/${post.slug}`)}
                  className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)] hover:underline"
                >
                  <span>{isHi ? post.titleHi : post.titleEn}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 opacity-65" aria-hidden="true" />
                </a>
              ))}
            </div>
            <a
              href="/blogs"
              onClick={(e) => handleNav(e, '/blogs')}
              className="shrink-0 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              {isHi ? 'सभी ब्लॉग →' : 'All guides →'}
            </a>
          </div>
        )}

        {/* Visible Below-the-Fold Quick Summary + Author Byline (matches pre-rendered SSR HTML) */}
        <div className="mb-4 max-w-5xl space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {content.blogHeadline[lang]}
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              {isHi ? 'समीक्षा:' : 'Reviewed by'}{' '}
              <a
                rel="author"
                href="/about-us#editorial-desk"
                onClick={(e) => handleNav(e, '/about-us#editorial-desk')}
                className="font-semibold text-[var(--accent-primary)] hover:underline"
              >
                {isHi ? 'डॉ. राजेश्वर शर्मा' : 'Dr. Rajeshwar Sharma'}
              </a>
              {' · '}
              <time dateTime={content.updatedISO} className="font-mono-tabular">
                {content.updatedISO}
              </time>
            </p>
          </div>
          <p className="aeo-direct-answer" data-aeo="direct-answer">
            {directAnswer}
          </p>
        </div>

        {/* Visible Below-the-Fold Reference Table (1:1 parity with SSR HTML tables for Google WRS & GEO) */}
        {ssrRefTable && (
          <section
            aria-label={isHi ? ssrRefTable.captionHi : ssrRefTable.captionEn}
            data-geo="reference-table"
            className="mb-4 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80"
          >
            <div className="border-b border-[var(--border-subtle)] px-4 py-2.5">
              <h3 className="text-xs font-bold text-[var(--text-primary)]">
                {isHi ? ssrRefTable.captionHi : ssrRefTable.captionEn}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[11.5px] leading-snug text-[var(--text-secondary)]">
                <thead>
                  <tr className="bg-[var(--bg-canvas)]/70">
                    {ssrRefTable.headersEn.map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-2 font-semibold text-[var(--text-primary)]"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {ssrRefTable.rows.map((row, rowIdx) => (
                    <tr key={rowIdx} className="hover:bg-[var(--bg-canvas)]/40">
                      {row.map((cell, cellIdx) => (
                        <td key={cellIdx} className="px-3 py-1.5 font-mono-tabular">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-[var(--border-subtle)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
              {ssrRefTable.sourceNoteEn}
            </p>
          </section>
        )}

        {/* Quiet Native <details> Accordion for Detailed Steps, Official Notes & FAQs */}
        <details
          id="rules-and-faq"
          className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 transition-colors hover:border-[var(--border-strong,var(--border-subtle))]"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:px-5">
            <span className="flex min-w-0 items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <span className="truncate">
                {isHub
                  ? isHi
                    ? `शाला सहायक के बारे में, नियम व FAQ (${mergedFaqs.length})`
                    : `About ShalaSahayak, Official Rules & FAQs (${mergedFaqs.length})`
                  : isHi
                    ? `उपयोग विधि, विभागीय नियम एवं FAQ (${mergedFaqs.length})`
                    : `How to use, Official Rules & FAQs (${mergedFaqs.length})`}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2 text-[11px] font-normal text-[var(--text-muted)]">
              <span className="hidden font-mono-tabular sm:inline">
                {isHi ? `अद्यतन ${content.updatedISO}` : `Updated ${content.updatedISO}`}
              </span>
              <ChevronDown
                className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </span>
          </summary>

          <div className="space-y-6 border-t border-[var(--border-subtle)] px-4 py-5 text-xs leading-relaxed text-[var(--text-secondary)] sm:px-6 sm:text-[13px]">
            {/* Compact Overview & Guide PDF Export */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-4xl space-y-2.5">
                {content.overviewParagraphs[lang]
                  .filter((p, idx) => {
                    if (idx !== 0) return true;
                    const normP = p.replace(/\s+/g, ' ').trim();
                    const normDa = directAnswer.replace(/\s+/g, ' ').trim();
                    return normP !== normDa && !normP.startsWith(normDa.slice(0, 60));
                  })
                  .map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
              </div>
              <button
                type="button"
                onClick={handleExportGuidePdf}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHi ? 'गाइड PDF' : 'Guide PDF'}</span>
              </button>
            </div>

            {/* Step-by-Step Instructions */}
            {content.steps.length > 0 && (
              <div className="max-w-4xl">
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {isHi ? 'चरणबद्ध प्रक्रिया' : 'Step-by-Step Process'}
                </h3>
                <ol className="space-y-2">
                  {content.steps.map((step, idx) => (
                    <li key={idx} className="pl-1">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {idx + 1}. {step.heading[lang]}:
                      </span>{' '}
                      <span>{step.body[lang]}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Statutory Rules & Notes */}
            {content.rulesAndNotes[lang].length > 0 && (
              <div className="max-w-4xl">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {isHi ? 'प्रमुख विभागीय नियम एवं टिप्पणियाँ' : 'Official Rules & Notes'}
                </h3>
                <ul className="space-y-1.5">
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
              </div>
            )}

            {/* FAQs */}
            {mergedFaqs.length > 0 && (
              <div id="page-faq" className="max-w-4xl border-t border-[var(--border-subtle)] pt-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}
                </h3>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {mergedFaqs.map((faq, idx) => (
                    <div key={idx} className="py-2.5 first:pt-0">
                      <h4 className="font-semibold text-[var(--text-primary)]">
                        {idx + 1}. {faq.question[lang]}
                      </h4>
                      <p className="aeo-faq-answer mt-1 text-[var(--text-secondary)]">
                        {faq.answer[lang]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Subtle Inline Companion Tool & Pillar Links (Clean text links, zero card walls) */}
            {!isHub && (semanticInterlinks.length > 0 || linkContext.siblings.length > 0) && (
              <div className="border-t border-[var(--border-subtle)] pt-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                  <span className="font-semibold text-[var(--text-muted)]">
                    {isHi ? 'संबंधित टूल्स:' : 'Related tools:'}
                  </span>
                  {semanticInterlinks.slice(0, 5).map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => handleNav(e, item.href)}
                      className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)] hover:underline"
                    >
                      {item.anchor[lang]}
                    </a>
                  ))}
                  <a
                    href={linkContext.pillarHref}
                    onClick={(e) => handleNav(e, linkContext.pillarHref)}
                    className="font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    {linkContext.pillar.shortTitle[lang]} →
                  </a>
                </div>
              </div>
            )}
          </div>
        </details>

        {/* Clean, Single Below-the-Fold AdSense Slot (only on inner pages, well below the tool) */}
        {!isHub && (
          <div className="mt-6">
            <AdSlot slotId={`shalasahayak-content-${pageKey.replace(/[^a-z0-9]/gi, '-')}-01`} lang={lang} />
          </div>
        )}
      </div>
    </aside>
  );
}
