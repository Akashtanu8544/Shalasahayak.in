import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileDown,
  FileText,
  HelpCircle,
  Layers,
  MessageSquarePlus,
  Network,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { buildDirectAnswerText, getPageRichContent } from '../data/pageSeoContent';
import { getInternalLinkContextForRoute } from '../data/topicalMap';
import type { BilingualText, Language, SubdomainId } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getCircularHref,
  getGuideHref,
  getParentSubdomainId,
  getPillarHref,
  getRouteKey,
  getRoutePath,
  getTopicalMapHref,
  isPlainLeftClick,
  type AppRoute,
} from '../utils/routes';
import { AdSlot } from './AdSlot';
import { LiveDeptLookup } from './LiveDeptLookup';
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
      return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-secondary)] shadow-[var(--tile-shadow)]">
          <span>
            {this.props.lang === 'hi'
              ? 'टिप्पणी अनुभाग लोड करने में अस्थायी समस्या आई।'
              : 'Temporarily unable to display the comments section.'}
          </span>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            {this.props.lang === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
          </button>
        </div>
      );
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
  summary: BilingualText;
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
      summary: g.summary,
      meta: {
        en: `${g.readMinutes} min guide · Updated ${g.updatedISO}`,
        hi: `${g.readMinutes} मिनट गाइड · अद्यतन ${g.updatedISO}`,
      },
    })),
    ...CIRCULARS.map((c) => ({
      id: `circular-${c.id}`,
      kind: 'circular' as const,
      href: getCircularHref(c.id),
      subdomainId: c.subdomainId,
      title: c.title,
      summary: c.summary,
      meta: {
        en: `${c.orderNo} · ${c.dateISO}`,
        hi: `${c.orderNo} · ${c.dateISO}`,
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
      if (neighborIdx !== -1) {
        score = 70 - neighborIdx * 8;
      }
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
  const pageKey = getRouteKey(route);
  const pagePath = getRoutePath(route);
  const content = getPageRichContent(route);
  const suggestedReadings = useMemo(() => getSuggestedReadings(route), [route]);
  const linkContext = useMemo(() => getInternalLinkContextForRoute(route, 6), [route]);

  // Lazy-load comments only when the section approaches the viewport
  const commentsAnchorRef = useRef<HTMLElement | null>(null);
  const [commentsVisible, setCommentsVisible] = useState(false);

  // FAQ accordion state (first 2 open by default for immediate crawlability & UX)
  const [openFaqIndices, setOpenFaqIndices] = useState<Record<number, boolean>>({ 0: true, 1: true });

  useEffect(() => {
    setOpenFaqIndices({ 0: true, 1: true });
  }, [pageKey]);

  useEffect(() => {
    if (commentsVisible) return;
    const node = commentsAnchorRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setCommentsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCommentsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '260px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [commentsVisible, pageKey]);

  const fullShareUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? `${window.location.origin}${pagePath}`
      : `https://shalasahayak.in${pagePath}`;

  const toggleFaq = (idx: number) => {
    setOpenFaqIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const expandAllFaqs = () => {
    const allOpen: Record<number, boolean> = {};
    content.faqs.forEach((_, idx) => {
      allOpen[idx] = true;
    });
    setOpenFaqIndices(allOpen);
  };

  const handleExportBlogPdf = () => {
    exportTablePdf({
      lang,
      title: content.blogHeadline[lang],
      subtitle:
        lang === 'hi'
          ? `स्थायी लिंक: ${fullShareUrl} | अद्यतन: ${content.updatedISO}`
          : `Permanent URL: ${fullShareUrl} | Updated: ${content.updatedISO}`,
      columns:
        lang === 'hi' ? ['खंड / चरण', 'विस्तृत मार्गदर्शन'] : ['Section / Step', 'Detailed Guidance'],
      rows: [
        [lang === 'hi' ? 'परिचय' : 'Overview', content.overviewParagraphs[lang].join(' ')],
        ...content.steps.map((s) => [s.heading[lang], s.body[lang]]),
        ...content.faqs.map((f, i) => [
          `${lang === 'hi' ? 'प्रश्न' : 'FAQ'} ${i + 1}: ${f.question[lang]}`,
          f.answer[lang],
        ]),
      ],
      notes: content.rulesAndNotes[lang],
      signatures: [],
      orientation: 'portrait',
      fileName: `${pageKey.replace(/[^a-z0-9-]+/gi, '-')}-guide.pdf`,
    });
  };

  const directAnswer = useMemo(() => buildDirectAnswerText(content, lang), [content, lang]);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-10 sm:px-7 lg:px-10">
      {/* 0. AEO Direct Answer Capsule + GEO Statutory Facts + SXO Quick Jump Bar */}
      <section
        id="quick-answer"
        aria-labelledby="quick-answer-heading"
        className="mt-6 rounded-2xl border border-emerald-200/80 bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] dark:border-emerald-900/60 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 items-center rounded-md bg-emerald-50 px-2 text-[11px] font-bold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              {lang === 'hi' ? 'त्वरित उत्तर' : 'Quick Answer'}
            </span>
            <h2
              id="quick-answer-heading"
              className="text-sm font-bold tracking-tight text-[var(--text-primary)] sm:text-base"
            >
              {content.blogHeadline[lang]}
            </h2>
          </div>
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
            {lang === 'hi' ? 'सत्यापित:' : 'Verified:'} {content.updatedISO}
          </span>
        </div>

        <p
          className="aeo-direct-answer mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]"
          data-aeo="direct-answer"
        >
          {directAnswer}
        </p>

        {/* GEO Statutory Facts & Trust Strip */}
        <dl
          data-geo="facts"
          className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs sm:grid-cols-3"
        >
          <div>
            <dt className="font-semibold text-[var(--text-muted)]">
              {lang === 'hi' ? 'विभागीय नियम / स्रोत' : 'Departmental Authority'}
            </dt>
            <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
              {linkContext.pillar.statutoryEntities.slice(0, 2).join(' · ')}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--text-muted)]">
              {lang === 'hi' ? 'लक्षित उपयोगकर्ता' : 'Built For'}
            </dt>
            <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
              {linkContext.pillar.targetAudience[lang]}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--text-muted)]">
              {lang === 'hi' ? 'डेटा गोपनीयता' : 'Privacy Guarantee'}
            </dt>
            <dd className="mt-0.5 font-medium text-emerald-700 dark:text-emerald-300">
              {lang === 'hi'
                ? '100% ब्राउज़र-लोकल गणना (कोई सर्वर अपलोड नहीं)'
                : '100% Client-Side Browser (Zero Server Upload)'}
            </dd>
          </div>
        </dl>

        {/* SXO In-Page Quick Jump Links */}
        <nav
          aria-label={lang === 'hi' ? 'पृष्ठ अनुभाग नेविगेशन' : 'On This Page'}
          className="mt-3.5 flex flex-wrap items-center gap-2 text-xs"
        >
          <span className="font-semibold text-[var(--text-muted)]">
            {lang === 'hi' ? 'सीधे जाएँ:' : 'Jump to:'}
          </span>
          <a
            href="#page-faq"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {lang === 'hi' ? `FAQ (${content.faqs.length})` : `FAQ (${content.faqs.length})`}
          </a>
          <a
            href="#step-by-step-blog"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {lang === 'hi'
              ? `चरणबद्ध गाइड (${content.steps.length})`
              : `Step-by-Step Guide (${content.steps.length})`}
          </a>
          {route.kind !== 'hub' && route.kind !== 'topical-map' && route.kind !== 'cluster-map' && (
            <a
              href="#topic-cluster-links"
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              {lang === 'hi' ? 'संबंधित टूल्स' : 'Related Tools'}
            </a>
          )}
          <a
            href="#comments-suggestions"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {lang === 'hi' ? 'सुझाव व टिप्पणियाँ' : 'Comments'}
          </a>
        </nav>
      </section>

      {/* 1. Social Share Bar (WhatsApp & Telegram) */}
      <div className="mt-5">
        <SocialShareBar
          title={content.seoTitle[lang]}
          url={fullShareUrl}
          lang={lang}
        />
      </div>

      {/* Quick Related Internal Links */}
      {content.relatedLinks.length > 0 && (
        <nav
          aria-label={lang === 'hi' ? 'संबंधित पृष्ठ' : 'Related Pages'}
          className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)] sm:px-5"
        >
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">
            {lang === 'hi' ? 'संबंधित पृष्ठ:' : 'Related Pages:'}
          </span>
          {content.relatedLinks.map((rel) => (
            <a
              key={rel.href}
              href={rel.href}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(rel.href);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <span className="font-mono-tabular text-[10px] font-semibold text-[var(--accent-heritage)]">
                {rel.tag[lang]}
              </span>
              <span>{rel.label[lang]}</span>
            </a>
          ))}
        </nav>
      )}

      {/* Bidirectional Pillar & Sibling Cluster Internal Links (Zero Orphan Architecture) */}
      {route.kind !== 'hub' && route.kind !== 'topical-map' && route.kind !== 'cluster-map' && (
        <section
          id="topic-cluster-links"
          aria-labelledby="topic-cluster-heading"
          className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6"
        >
          <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                <Network className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="topic-cluster-heading"
                  className="text-sm font-bold tracking-tight text-[var(--text-primary)] sm:text-base"
                >
                  {lang === 'hi'
                    ? `विषय पिलर एवं संबंधित क्लस्टर लिंक — ${linkContext.pillar.shortTitle.hi}`
                    : `Topic Pillar & Sibling Cluster Links — ${linkContext.pillar.shortTitle.en}`}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {lang === 'hi'
                    ? 'पैरेंट पिलर हब, इसी विषय के 6 संबंधित टूल्स व संपूर्ण टॉपिकल मैप से सीधा जुड़ाव।'
                    : 'Direct bidirectional links to the parent Pillar Hub, sibling cluster resources, and adjacent Rajasthan Education pillars.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {route.kind !== 'pillar' && (
                <a
                  href={linkContext.pillarHref}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onNavigatePath(linkContext.pillarHref);
                    }
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? `पिलर ${linkContext.pillar.number} हब`
                      : `Pillar ${linkContext.pillar.number} Hub`}
                  </span>
                </a>
              )}
              <a
                href={getTopicalMapHref()}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    onNavigatePath(getTopicalMapHref());
                  }
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <span>{lang === 'hi' ? 'टॉपिकल मैप' : 'Topical Map'}</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Sibling Cluster Spokes Grid */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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
                className="group flex items-center justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 transition-colors hover:border-[var(--accent-primary)]"
              >
                <div className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {sib.title[lang]}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[var(--text-muted)]">
                    {sib.description[lang]}
                  </span>
                </div>
                <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[var(--accent-heritage)]">
                  {sib.badge}
                </span>
              </a>
            ))}
          </div>

          {/* Adjacent Cross-Pillar Links */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
              {lang === 'hi' ? 'अन्य संबंधित पिलर:' : 'Adjacent Pillars:'}
            </span>
            {linkContext.adjacentPillars.map((adj) => {
              const adjHref = getPillarHref(adj.slug);
              return (
                <a
                  key={adj.slug}
                  href={adjHref}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onNavigatePath(adjHref);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  <span className="font-mono-tabular text-[10px] font-bold text-[var(--accent-primary)]">
                    {adj.number}
                  </span>
                  <span>{adj.shortTitle[lang]}</span>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Dynamic Suggested Reading (3 Category-Matched Guides & Circulars) */}
      {suggestedReadings.length > 0 && (
        <section
          id="suggested-reading"
          aria-labelledby="suggested-reading-heading"
          className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="suggested-reading-heading"
                  className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
                >
                  {lang === 'hi'
                    ? 'सुझाई गई पठन सामग्री (Suggested Reading)'
                    : 'Suggested Reading — Guides & Circulars'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {lang === 'hi'
                    ? 'इस श्रेणी से संबंधित 3 उपयोगी विभागीय परिपत्र और चरणबद्ध मार्गदर्शिकाएँ'
                    : '3 relevant Rajasthan Education Department guides and circulars matched to this category'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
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
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-all hover:border-[var(--accent-primary)] hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        item.kind === 'guide'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-200'
                      }`}
                    >
                      {item.kind === 'guide' ? (
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <FileText className="h-3 w-3" aria-hidden="true" />
                      )}
                      {item.kind === 'guide'
                        ? lang === 'hi'
                          ? 'गाइड'
                          : 'Guide'
                        : lang === 'hi'
                          ? 'परिपत्र'
                          : 'Circular'}
                    </span>
                    <span className="truncate font-mono-tabular text-[10px] text-[var(--text-muted)]">
                      {item.meta[lang]}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {item.title[lang]}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.summary[lang]}
                  </p>
                </div>

                <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>{lang === 'hi' ? 'पूरा पढ़ें' : 'Read Full Page'}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 3. Live Google Search Grounding Verification (gemini-4-hydrogen + googleSearch) */}
      <LiveDeptLookup
        key={pageKey}
        route={route}
        pageTitle={content.seoTitle[lang]}
        lang={lang}
      />

      {/* CLS-Safe In-Content AdSense Slot */}
      <AdSlot slotId={`shalasahayak-content-${pageKey.replace(/[^a-z0-9]/gi, '-')}-01`} lang={lang} />

      {/* 4. Lazy-Loaded Lightweight Server-Backed Comments & Suggestions Widget */}
      <section
        ref={commentsAnchorRef}
        id="comments-suggestions"
        aria-labelledby="comments-heading"
      >
        {commentsVisible ? (
          <CommentsErrorBoundary lang={lang}>
            <LazyCommentsWidget
              pageKey={pageKey}
              lang={lang}
              seedComments={content.seedComments}
            />
          </CommentsErrorBoundary>
        ) : (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:flex-row sm:items-center sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                <MessageSquarePlus className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="comments-heading"
                  className="text-base font-bold tracking-tight text-[var(--text-primary)]"
                >
                  {lang === 'hi'
                    ? 'सुझाव एवं टिप्पणी अनुभाग (Suggestions & Comments)'
                    : 'Suggestions, Questions & Teacher Comments'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {lang === 'hi'
                    ? 'बेहतर गति के लिए टिप्पणी विजेट स्क्रॉल करने पर स्वतः लोड होता है।'
                    : 'Lazy-loaded for fast page performance — loads automatically as you scroll.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCommentsVisible(true)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              {lang === 'hi' ? 'टिप्पणियाँ लोड करें' : 'Load Comments'}
            </button>
          </div>
        )}
      </section>

      {/* 5. Frequently Asked Questions (FAQ) Section — Paired with FAQPage JSON-LD */}
      <section
        id="page-faq"
        aria-labelledby="faq-heading"
        className="mt-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
              <HelpCircle className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="faq-heading"
                className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
              >
                {lang === 'hi'
                  ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)'
                  : 'Frequently Asked Questions (FAQ)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'राजस्थान शिक्षा विभाग नियमों, डेटा सुरक्षा और PDF प्रिंट से जुड़े प्रमुख उत्तर।'
                  : 'Clear answers on Rajasthan Education Department rules, local data privacy, and PDF exports.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={expandAllFaqs}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
          >
            {lang === 'hi' ? 'सभी उत्तर खोलें' : 'Expand All'}
          </button>
        </div>

        <div className="mt-4 divide-y divide-[var(--border-subtle)]">
          {content.faqs.map((faq, idx) => {
            const isOpen = Boolean(openFaqIndices[idx]);
            return (
              <div key={idx} className="py-3.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => toggleFaq(idx)}
                  className="flex w-full items-start justify-between gap-4 text-left"
                >
                  <h3 className="text-sm font-semibold leading-snug text-[var(--text-primary)] sm:text-[15px]">
                    <span className="mr-2 font-mono-tabular text-xs font-bold text-[var(--accent-heritage)]">
                      Q{idx + 1}.
                    </span>
                    {faq.question[lang]}
                  </h3>
                  <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                <p
                  id={`faq-panel-${idx}`}
                  hidden={!isOpen}
                  className="aeo-faq-answer mt-2.5 pl-7 text-sm leading-relaxed text-[var(--text-secondary)]"
                >
                  {faq.answer[lang]}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Complete Step-by-Step Blog & Detailed Editorial Guide */}
      <article
        id="step-by-step-blog"
        aria-labelledby="blog-guide-heading"
        className="mt-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-8"
      >
        <header className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'hi' ? 'संपूर्ण चरणबद्ध ब्लॉग गाइड' : 'Complete Step-by-Step Blog Guide'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {content.readMinutes} {lang === 'hi' ? 'मिनट पढ़ें' : 'min read'}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={content.updatedISO} className="font-mono-tabular">
                {lang === 'hi' ? 'अद्यतन:' : 'Updated:'} {content.updatedISO}
              </time>
            </div>
            <h2
              id="blog-guide-heading"
              className="mt-2 text-lg font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-2xl"
            >
              {content.blogHeadline[lang]}
            </h2>
            <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'समीक्षित: ShalaSahayak राजस्थान शिक्षा व वेतन समीक्षा डेस्क (वित्त विभाग एवं शाला दर्पण नियमों पर आधारित)'
                  : 'Reviewed by ShalaSahayak Rajasthan Education & Payroll Review Desk · Verified against Rajasthan Finance Dept & ShalaDarpan workflows'}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportBlogPdf}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'hi' ? 'गाइड PDF डाउनलोड' : 'Save Guide PDF'}</span>
          </button>
        </header>

        {/* Overview Paragraphs */}
        <div className="mt-5 space-y-4 text-[15px] leading-7 text-[var(--text-secondary)]">
          {content.overviewParagraphs[lang].map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Prerequisites Box */}
        <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {lang === 'hi'
              ? 'आवश्यक दस्तावेज़ एवं पूर्व-तैयारी (Prerequisites)'
              : 'What You Need Before Starting (Prerequisites)'}
          </h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {content.prerequisites[lang].map((req, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Numbered Step-by-Step Walkthrough */}
        <div className="mt-7">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            {lang === 'hi'
              ? 'विस्तृत चरणबद्ध प्रक्रिया (Step-by-Step Walkthrough)'
              : 'Detailed Step-by-Step Walkthrough'}
          </h3>
          <ol className="mt-4 space-y-4">
            {content.steps.map((step, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-primary)] font-mono-tabular text-xs font-bold text-white dark:text-slate-950">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-[var(--text-primary)] sm:text-[15px]">
                      {step.heading[lang]}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {step.body[lang]}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Departmental Rules & Verification Notice */}
        <div className="mt-7 rounded-xl border border-emerald-200/80 bg-emerald-50/55 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/35 sm:p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            {lang === 'hi'
              ? 'राजस्थान विभागीय नियम एवं महत्वपूर्ण सत्यापन निर्देश'
              : 'Rajasthan Department Rules & Important Verification Notes'}
          </h3>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-emerald-950/85 dark:text-emerald-100/85">
            {content.rulesAndNotes[lang].map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>
        </div>
      </article>

      {/* Bottom CLS-Safe AdSense Slot */}
      <AdSlot slotId={`shalasahayak-content-${pageKey.replace(/[^a-z0-9]/gi, '-')}-02`} lang={lang} />
    </div>
  );
}
