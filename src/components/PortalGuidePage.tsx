import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  CornerDownRight,
  HelpCircle,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { SHALADARPAN_LOGIN_MODES } from '../data/portalLinks';
import {
  findCrossPortalMatch,
  findMatchingQuickAnswer,
  getPortalGuideBySlug,
  getPortalPageHref,
  type PortalGuidePage as PortalGuidePageData,
  type PortalQuickAnswer,
} from '../data/portalPages';
import type { Language } from '../types/portal';
import { getPortalsHref, isPlainLeftClick } from '../utils/routes';
import { OfficialPortalLogo } from './OfficialPortalLogo';
import { PortalLoginDeck } from './PortalLoginDeck';

interface PortalGuidePageProps {
  page: PortalGuidePageData;
  lang: Language;
  onNavigatePath: (path: string) => void;
}

export function PortalGuidePage({ page, lang, onNavigatePath }: PortalGuidePageProps) {
  const isHi = lang === 'hi';
  const [finderQuery, setFinderQuery] = useState('');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Read incoming ?q= or #hash query on mount/route change so visitors skip straight to the matching answer
  useEffect(() => {
    setHighlightedId(null);
    setOpenFaqIdx(0);
    let incoming = '';
    try {
      const params = new URLSearchParams(window.location.search);
      incoming = params.get('q') || params.get('query') || params.get('search') || '';
      if (!incoming && document.referrer) {
        const refUrl = new URL(document.referrer);
        incoming = refUrl.searchParams.get('q') || '';
      }
    } catch {
      incoming = '';
    }

    if (incoming) {
      setFinderQuery(incoming);
      const matched = findMatchingQuickAnswer(page, incoming);
      if (matched) {
        setHighlightedId(matched.sectionId);
        window.setTimeout(() => {
          document.getElementById(matched.sectionId)?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }, 280);
      }
    } else {
      setFinderQuery('');
      const hashId = window.location.hash.replace(/^#/, '');
      if (hashId) {
        setHighlightedId(hashId);
        window.setTimeout(() => {
          document.getElementById(hashId)?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }, 220);
      }
    }
  }, [page]);

  const matchedAnswer = useMemo<PortalQuickAnswer | null>(
    () => findMatchingQuickAnswer(page, finderQuery),
    [page, finderQuery]
  );

  const crossPortalHit = useMemo(
    () => (matchedAnswer ? null : findCrossPortalMatch(finderQuery, page.slug)),
    [finderQuery, matchedAnswer, page.slug]
  );

  const jumpToSection = (sectionId: string) => {
    setHighlightedId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => setHighlightedId((curr) => (curr === sectionId ? null : curr)), 3600);
  };

  const handleInternalLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const suggestedPages = useMemo(
    () =>
      page.suggestedSlugs
        .map((slug) => getPortalGuideBySlug(slug))
        .filter((item): item is PortalGuidePageData => Boolean(item)),
    [page.suggestedSlugs]
  );

  const sdDeckItems = useMemo(
    () =>
      SHALADARPAN_LOGIN_MODES.map((m) => ({
        id: m.id,
        iconPortalId: m.iconPortalId,
        checkTargetId: m.checkTargetId,
        title: m.title,
        subtitle: m.subtitle,
        badge: m.badge,
        url: m.url,
        hostDisplay: m.hostDisplay,
      })),
    []
  );

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-5 sm:px-7 lg:px-8">
      {/* Breadcrumb Trail */}
      <nav
        aria-label="Breadcrumb"
        className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]"
      >
        <a
          href="/"
          onClick={(e) => handleInternalLink(e, '/')}
          className="hover:text-[var(--accent-primary)]"
        >
          {isHi ? 'होम' : 'Home'}
        </a>
        <span>/</span>
        <a
          href={getPortalsHref()}
          onClick={(e) => handleInternalLink(e, getPortalsHref())}
          className="hover:text-[var(--accent-primary)]"
        >
          {isHi ? 'पोर्टल ऐप्स' : 'Portals'}
        </a>
        <span>/</span>
        <span className="font-semibold text-[var(--text-primary)]">
          {isHi ? page.shortLabel.hi : page.shortLabel.en}
        </span>
      </nav>

      {/* Hero Card with Prominent Tactile 3D Direct Action Buttons */}
      <header className="welcome-pastel-card relative overflow-hidden rounded-3xl border border-indigo-200/80 p-5 shadow-[0_14px_40px_-18px_rgba(79,70,229,0.28)] sm:p-7 dark:border-indigo-500/30">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-[0_6px_18px_-4px_rgba(30,41,82,0.16)] ring-1 ring-indigo-100 sm:h-16 sm:w-16 dark:bg-slate-900 dark:ring-indigo-500/30">
                <OfficialPortalLogo portalId={page.iconPortalId} className="h-11 w-11 sm:h-12 sm:w-12" />
              </span>
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {page.officialHost}
                </p>
                <p className="truncate text-xs text-[var(--text-secondary)]">
                  {isHi ? page.authority.hi : page.authority.en}
                </p>
              </div>
            </div>

            <h1 className="mt-3.5 text-xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-2xl lg:text-[28px]">
              {isHi ? page.headline.hi : page.headline.en}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {isHi ? page.subheadline.hi : page.subheadline.en}
            </p>
          </div>
        </div>

        {/* 3D Extruded Direct Action Buttons Row (Top of Page — Zero Scrolling Needed) */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a
            href={page.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-2xl border-b-4 border-indigo-900 bg-gradient-to-b from-indigo-500 via-indigo-600 to-indigo-700 px-6 text-sm font-extrabold text-white shadow-[0_10px_22px_-6px_rgba(67,56,202,0.55)] transition-all hover:brightness-105 active:translate-y-0.5 active:border-b-2"
          >
            <span>{isHi ? page.primaryCtaLabel.hi : page.primaryCtaLabel.en}</span>
            <ArrowUpRight className="h-4.5 w-4.5" />
          </a>

          <a
            href={getPortalsHref()}
            onClick={(e) => handleInternalLink(e, getPortalsHref())}
            className="inline-flex h-12 items-center gap-2 rounded-2xl border border-indigo-200 border-b-4 border-b-indigo-300 bg-white px-5 text-sm font-bold text-indigo-800 shadow-[0_6px_16px_-6px_rgba(30,41,82,0.16)] transition-all hover:bg-indigo-50 active:translate-y-0.5 active:border-b-2 dark:border-indigo-500/40 dark:border-b-indigo-800 dark:bg-slate-900 dark:text-indigo-200 dark:hover:bg-slate-800"
          >
            <Smartphone className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
            <span>{isHi ? 'सभी पोर्टल लॉन्चर (/portals)' : 'All Portals App (/portals)'}</span>
          </a>

          {page.secondaryPortalUrl && page.secondaryPortalLabel && (
            <a
              href={page.secondaryPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-1.5 rounded-2xl border border-slate-200 border-b-4 border-b-slate-300 bg-white/90 px-4 text-xs font-bold text-[var(--text-primary)] shadow-xs transition-all hover:border-indigo-300 hover:text-indigo-700 active:translate-y-0.5 active:border-b-2 dark:border-slate-700 dark:border-b-slate-900 dark:bg-slate-800/90"
            >
              <span>{isHi ? page.secondaryPortalLabel.hi : page.secondaryPortalLabel.en}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </header>

      {/* Instant Query Matcher / Skip-to-Answer Finder */}
      <section
        aria-label={isHi ? 'सीधे अपने प्रश्न का उत्तर खोजें' : 'Instant Answer & Section Jump'}
        className="mt-5 rounded-2xl border border-indigo-200/70 bg-white p-4 shadow-xs sm:p-5 dark:border-indigo-500/25 dark:bg-[#111932]"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-4 w-4" />
            <span>
              {isHi
                ? 'सीधे अपने प्रश्न का सटीक उत्तर पाएँ (पूरा लेख पढ़ने की ज़रूरत नहीं)'
                : 'Skip Straight to Your Exact Answer'}
            </span>
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">
            {page.readMinutes} {isHi ? 'मिनट पढ़ें · अद्यतन' : 'min read · Updated'} {page.updatedISO}
          </span>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-indigo-500" />
          <input
            type="search"
            value={finderQuery}
            onChange={(e) => setFinderQuery(e.target.value)}
            placeholder={
              isHi
                ? 'प्रश्न लिखें — जैसे: PEEO module kaise khole, username, OTR, salary slip...'
                : 'Type what you searched — e.g. peeo module, username, otr, password, salary slip...'
            }
            className="h-10 w-full rounded-xl border border-slate-200 bg-[#f6f8fd] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:focus:bg-slate-900"
          />
        </div>

        {/* One-Tap Quick-Jump Chips */}
        {page.quickAnswers.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {page.quickAnswers.map((qa) => (
              <button
                key={qa.id}
                type="button"
                onClick={() => {
                  setFinderQuery(isHi ? qa.question.hi : qa.question.en);
                  jumpToSection(qa.sectionId);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-200/80 bg-indigo-50/70 px-3 py-1 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-950/50 dark:text-indigo-200 dark:hover:bg-indigo-900/60"
              >
                <CornerDownRight className="h-3 w-3" />
                <span>{isHi ? qa.question.hi : qa.question.en}</span>
              </button>
            ))}
          </div>
        )}

        {/* Matched Direct Answer Box */}
        {matchedAnswer && (
          <div
            role="status"
            className="mt-3.5 rounded-2xl border border-indigo-300 bg-indigo-50/90 p-4 dark:border-indigo-500/50 dark:bg-indigo-950/50"
          >
            <p className="text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
              {isHi ? matchedAnswer.question.hi : matchedAnswer.question.en}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
              {isHi ? matchedAnswer.directAnswer.hi : matchedAnswer.directAnswer.en}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => jumpToSection(matchedAnswer.sectionId)}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <span>{isHi ? 'नीचे संबंधित अनुभाग पर जाएँ' : 'Jump to Full Section'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {matchedAnswer.jumpHref && matchedAnswer.jumpLabel && (
                <a
                  href={matchedAnswer.jumpHref}
                  onClick={(e) => handleInternalLink(e, matchedAnswer.jumpHref!)}
                  className="text-xs font-bold text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
                >
                  {isHi ? matchedAnswer.jumpLabel.hi : matchedAnswer.jumpLabel.en}
                </a>
              )}
            </div>
          </div>
        )}

        {/* Cross-Portal Redirect Card if user typed a question meant for a sibling portal */}
        {!matchedAnswer && crossPortalHit && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-3.5 dark:border-amber-600/50 dark:bg-amber-950/40">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                {isHi ? 'संबंधित अन्य पोर्टल पर सटीक उत्तर मिला' : 'Exact Match Found on Related Portal Guide'}
              </p>
              <p className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
                {isHi ? crossPortalHit.answer.question.hi : crossPortalHit.answer.question.en}
              </p>
            </div>
            <a
              href={`${getPortalPageHref(crossPortalHit.page.slug)}#${crossPortalHit.answer.sectionId}`}
              onClick={(e) =>
                handleInternalLink(
                  e,
                  getPortalPageHref(crossPortalHit.page.slug)
                )
              }
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              <span>{isHi ? crossPortalHit.page.shortLabel.hi : crossPortalHit.page.shortLabel.en}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </section>

      {/* Answer-First Summary */}
      <article className="mt-5 space-y-5">
        <section className="aeo-direct-answer rounded-2xl border border-indigo-200/70 bg-white p-5 shadow-xs dark:border-indigo-500/20 dark:bg-[#111932]">
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
            {isHi ? 'संक्षिप्त उत्तर (Direct Answer)' : 'Quick Direct Answer'}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)] sm:text-[15px]">
            {isHi ? page.directSummary.hi : page.directSummary.en}
          </p>
        </section>

        {/* Live 5-Server Checker Deck for ShalaDarpan Pages */}
        {page.showShalaDarpanServers && (
          <PortalLoginDeck
            lang={lang}
            pagePath={getPortalPageHref(page.slug)}
            groupTitle={{
              en: 'ShalaDarpan All 5 Login Windows & Live Server Check',
              hi: 'शाला दर्पण के सभी 5 लॉगिन विकल्प व लाइव सर्वर जाँच',
            }}
            items={sdDeckItems}
            showServerChecker
            onNavigatePath={onNavigatePath}
          />
        )}

        {/* Step-by-Step Login Guide */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs sm:p-6 dark:bg-[#111932]">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
            {isHi ? 'लॉगिन करने की सरल प्रक्रिया (Step-by-Step)' : 'Step-by-Step Login Instructions'}
          </h2>
          <ol className="mt-4 space-y-3">
            {page.loginSteps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-[#f7f9fe] p-3.5 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-extrabold text-white shadow-xs">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    {isHi ? step.title.hi : step.title.en}
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {isHi ? step.detail.hi : step.detail.en}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Detailed Original Blog Sections */}
        {page.sections.map((sec) => {
          const isHighlighted = highlightedId === sec.id;
          return (
            <section
              key={sec.id}
              id={sec.id}
              className={`scroll-mt-24 rounded-2xl border bg-white p-5 shadow-xs transition-all sm:p-6 dark:bg-[#111932] ${
                isHighlighted
                  ? 'border-indigo-500 ring-4 ring-indigo-500/20'
                  : 'border-[var(--border-subtle)]'
              }`}
            >
              <h2 className="text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
                {isHi ? sec.heading.hi : sec.heading.en}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-7 text-[var(--text-secondary)] sm:text-[15px]">
                {(isHi ? sec.paragraphs.hi : sec.paragraphs.en).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              {sec.bullets && (
                <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-primary)]">
                  {(isHi ? sec.bullets.hi : sec.bullets.en).map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}

        {/* Structured Official Reference Table */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs sm:p-6 dark:bg-[#111932]">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
            {isHi ? page.table.captionHi : page.table.captionEn}
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-indigo-100 bg-indigo-50/70 dark:border-indigo-500/20 dark:bg-indigo-950/40">
                  {(isHi ? page.table.headersHi : page.table.headersEn).map((h, i) => (
                    <th key={i} className="px-3.5 py-2.5 text-xs font-extrabold text-indigo-950 dark:text-indigo-200">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {page.table.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/50">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 text-xs sm:text-sm ${
                          cIdx === 0
                            ? 'font-bold text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">{page.table.sourceNoteEn}</p>
        </section>

        {/* Troubleshooting */}
        {page.troubleshooting.length > 0 && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs sm:p-6 dark:bg-[#111932]">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
              {isHi ? 'सामान्य समस्याएँ और उनका समाधान' : 'Common Login Issues & Quick Fixes'}
            </h2>
            <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {page.troubleshooting.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-4 dark:border-amber-600/30 dark:bg-amber-950/25"
                >
                  <h3 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                    {isHi ? item.issue.hi : item.issue.en}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    {isHi ? item.fix.hi : item.fix.en}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FAQs Accordion */}
        {page.faqs.length > 0 && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs sm:p-6 dark:bg-[#111932]">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
              <HelpCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              {isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQs)' : 'Frequently Asked Questions'}
            </h2>
            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {page.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 text-left text-sm font-bold text-[var(--text-primary)] hover:text-indigo-600 dark:hover:text-indigo-300"
                    >
                      <span>{isHi ? faq.qHi : faq.qEn}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {isHi ? faq.aHi : faq.aEn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Paired ShalaSahayak Tools */}
        {page.pairedTools.length > 0 && (
          <section className="rounded-2xl border border-indigo-200/70 bg-indigo-50/50 p-5 dark:border-indigo-500/25 dark:bg-indigo-950/25">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-indigo-800 dark:text-indigo-200">
              <Wrench className="h-4 w-4" />
              {isHi ? 'इस पोर्टल से जुड़े उपयोगी शाला सहायक टूल्स' : 'Free Paired ShalaSahayak Tools'}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {page.pairedTools.map((tool) => (
                <a
                  key={tool.href}
                  href={tool.href}
                  onClick={(e) => handleInternalLink(e, tool.href)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-bold text-indigo-900 shadow-2xs transition-colors hover:border-indigo-500 hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-slate-900 dark:text-indigo-200"
                >
                  <span>{isHi ? tool.label.hi : tool.label.en}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Suggested Related Portal Pages */}
        {suggestedPages.length > 0 && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs sm:p-6 dark:bg-[#111932]">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              {isHi ? 'अधिकतर खोजे जाने वाले अन्य पोर्टल पेज' : 'Suggested Portal Login Pages'}
            </h2>
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {suggestedPages.map((rel) => {
                const href = getPortalPageHref(rel.slug);
                return (
                  <a
                    key={rel.slug}
                    href={href}
                    onClick={(e) => handleInternalLink(e, href)}
                    className="group flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[#f7f9fe] p-3.5 transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:shadow-sm dark:bg-slate-900/70 dark:hover:border-indigo-500/50 dark:hover:bg-slate-900"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700">
                      <OfficialPortalLogo portalId={rel.iconPortalId} className="h-8 w-8" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold text-[var(--text-primary)] group-hover:text-indigo-700 sm:text-sm dark:group-hover:text-indigo-300">
                        {isHi ? rel.shortLabel.hi : rel.shortLabel.en}
                      </p>
                      <p className="truncate font-mono text-[10.5px] text-[var(--text-muted)]">
                        {rel.officialHost}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
