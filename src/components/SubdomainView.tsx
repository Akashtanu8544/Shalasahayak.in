import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  FileDown,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import {
  getSuiteSectionById,
  getSuiteToolsBySubdomain,
  type SuiteFormatBadge,
} from '../data/employeeSuiteCatalog';
import { formatDateLocalized, UI_COPY } from '../data/i18n';
import type {
  CalculatorId,
  CircularItem,
  GuideItem,
  Language,
  SubdomainConfig,
  SubdomainId,
  WorkspaceToolId,
} from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getCalculatorHref,
  getCircularHref,
  getGuideHref,
  getSuiteToolHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';
import { IconTile } from './IconTile';
import { Card, ToolCard } from './ui/Card';

interface SubdomainViewProps {
  subdomain: SubdomainConfig;
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onOpenCircular: (item: CircularItem) => void;
  onOpenGuide: (item: GuideItem) => void;
}

export function SubdomainView({
  subdomain,
  lang,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onOpenCircular,
  onOpenGuide,
}: SubdomainViewProps) {
  const copy = UI_COPY[lang];
  const isHi = lang === 'hi';
  const scopedCirculars = CIRCULARS.filter((c) => c.subdomainId === subdomain.id);
  const scopedGuides = GUIDES.filter((g) => g.subdomainId === subdomain.id);
  const suiteTools = useMemo(
    () => getSuiteToolsBySubdomain(subdomain.id),
    [subdomain.id]
  );

  const [toolSearch, setToolSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState<'ALL' | SuiteFormatBadge>('ALL');

  const availableFormats = useMemo(() => {
    const set = new Set<SuiteFormatBadge>();
    suiteTools.forEach((t) => set.add(t.format));
    return Array.from(set);
  }, [suiteTools]);

  const filteredSuiteTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    return suiteTools.filter((tool) => {
      if (formatFilter !== 'ALL' && tool.format !== formatFilter) return false;
      if (!q) return true;
      return [
        tool.title.en,
        tool.title.hi,
        tool.description.en,
        tool.description.hi,
        tool.format,
        ...tool.keywords,
      ].some((field) => field.toLowerCase().includes(q));
    });
  }, [suiteTools, formatFilter, toolSearch]);

  const getWorkflowHref = (wf: SubdomainConfig['workflows'][number]): string | undefined => {
    if (wf.actionType === 'external') return wf.targetUrl;
    if (wf.actionType === 'workspace') return getWorkspaceHref(wf.targetId as WorkspaceToolId);
    if (wf.actionType === 'calculator') return getCalculatorHref(wf.targetId as CalculatorId);
    if (wf.actionType === 'guide') {
      const foundGuide = GUIDES.find((g) => g.id === wf.targetId);
      return foundGuide ? getGuideHref(foundGuide.slug) : undefined;
    }
    return undefined;
  };

  const handleWorkflowClick = (wf: SubdomainConfig['workflows'][number]) => {
    if (wf.actionType === 'workspace') {
      onOpenWorkspace(wf.targetId as WorkspaceToolId);
    } else if (wf.actionType === 'calculator') {
      onOpenCalculator(wf.targetId as CalculatorId);
    } else if (wf.actionType === 'guide') {
      const foundGuide = GUIDES.find((g) => g.id === wf.targetId);
      if (foundGuide) onOpenGuide(foundGuide);
    }
  };

  const handleExportDeskPdf = () => {
    exportTablePdf({
      lang,
      title: `${subdomain.title[lang]} — ${isHi ? 'त्वरित संदर्भ सूची' : 'Quick Reference Sheet'}`,
      subtitle: `${subdomain.host} | ${subdomain.audience[lang]}`,
      columns: isHi ? ['टूल / उपयोगिता', 'प्रकार', 'विवरण'] : ['Tool / Workflow', 'Type', 'Summary'],
      rows: [
        ...subdomain.workflows.map((w) => [
          w.title[lang],
          w.actionType.toUpperCase(),
          w.description[lang],
        ]),
        ...suiteTools.map((t) => [t.title[lang], t.format, t.description[lang]]),
        ...scopedCirculars.map((c) => [c.title[lang], `CIRCULAR (${c.orderNo})`, c.dateISO]),
      ],
      signatures: [],
      orientation: 'portrait',
      fileName: `${subdomain.id}-desk-summary.pdf`,
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-6 sm:px-7 sm:pt-8 lg:px-10">
      {/* Compact Crawlable Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
        <a
          href="/"
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onSelectSubdomain('main');
            }
          }}
          className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.backToMainHub}
        </a>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[var(--text-primary)]">{subdomain.navLabel[lang]}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono-tabular text-[var(--accent-heritage)]">{subdomain.host}</span>
      </nav>

      {/* Signature Dark Emerald-to-Navy Subdomain Banner with PDF Export */}
      <section aria-labelledby="subdomain-heading">
        <div className="desk-banner flex flex-col justify-between gap-3 rounded-2xl px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:px-7 sm:py-6">
          <div>
            <h1
              id="subdomain-heading"
              className="text-lg font-bold tracking-tight text-[var(--banner-title)] sm:text-xl"
            >
              {subdomain.title[lang]}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[var(--banner-subtitle)] sm:text-sm">
              {subdomain.tagline[lang]}
            </p>
            <p className="mt-2 font-mono-tabular text-[11px] text-emerald-100/80">
              {subdomain.workflows.length} {isHi ? 'प्रमुख कार्यक्षेत्र' : 'Core Workspaces'}
              {suiteTools.length > 0 && (
                <>
                  {' · '}
                  {suiteTools.length}{' '}
                  {isHi ? 'श्रेणीबद्ध यूटिलिटी टूल्स' : 'Categorized Utility Tools'}
                </>
              )}
              {' · '}
              {subdomain.host}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportDeskPdf}
            title={isHi ? 'डेस्क PDF डाउनलोड करें' : 'Export Desk PDF'}
            aria-label="Export Desk PDF"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-xl bg-[var(--banner-title)] px-3.5 text-xs font-bold text-slate-950 hover:opacity-90 sm:self-center"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            PDF
          </button>
        </div>
      </section>

      {/* Primary Square Icon-Tile Grid (Core Desk Workspaces) */}
      <section aria-label={subdomain.title[lang]} className="mt-6">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {subdomain.workflows.map((wf) => (
            <IconTile
              key={wf.id}
              label={wf.title[lang]}
              icon={wf.icon}
              tone={wf.tone}
              href={getWorkflowHref(wf)}
              external={wf.actionType === 'external'}
              ariaLabel={`${wf.title[lang]} — ${wf.description[lang]}`}
              onClick={wf.actionType === 'external' ? undefined : () => handleWorkflowClick(wf)}
            />
          ))}
        </div>
      </section>

      {/* Extracted & Categorized Suite Tools for this Subdomain Desk */}
      {suiteTools.length > 0 && (
        <section aria-labelledby="subdomain-suite-tools-heading" className="mt-7">
          <Card padding="md" variant="default">
            <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2
                  id="subdomain-suite-tools-heading"
                  className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] sm:text-base"
                >
                  <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>
                    {isHi
                      ? `${subdomain.navLabel.hi} — वर्गीकृत यूटिलिटी टूल्स`
                      : `${subdomain.navLabel.en} — Categorized Utility Tools`}
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
                    ({filteredSuiteTools.length}/{suiteTools.length})
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {isHi
                    ? '67-टूल कर्मचारी व विद्यालय सूट से इस श्रेणी हेतु चयनित सभी इंटरैक्टिव कैलकुलेटर, आदेश, ऑडिट एवं टेम्पलेट।'
                    : 'All interactive calculators, office orders, audits, templates, and guides extracted from the 67-tool suite for this desk.'}
                </p>
              </div>

              {/* Search within this desk's tools */}
              {suiteTools.length > 3 && (
                <div className="relative w-full sm:w-64">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <input
                    type="search"
                    value={toolSearch}
                    onChange={(e) => setToolSearch(e.target.value)}
                    placeholder={isHi ? 'इस डेस्क में खोजें...' : 'Filter tools in this desk...'}
                    className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-8 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  {toolSearch && (
                    <button
                      type="button"
                      onClick={() => setToolSearch('')}
                      aria-label={isHi ? 'साफ़ करें' : 'Clear search'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Format Filter Bar (shown when desk has multiple formats) */}
            {availableFormats.length > 1 && (
              <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setFormatFilter('ALL')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    formatFilter === 'ALL'
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isHi ? 'सभी' : 'All'} ({suiteTools.length})
                </button>
                {availableFormats.map((fmt) => {
                  const count = suiteTools.filter((t) => t.format === fmt).length;
                  const active = formatFilter === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormatFilter(fmt)}
                      className={`rounded-lg px-2.5 py-1 font-mono-tabular text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {fmt} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Shared Modular ToolCard Grid */}
            {filteredSuiteTools.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                {isHi
                  ? 'इस खोज से मेल खाने वाला कोई टूल नहीं मिला।'
                  : 'No tools matched your filter in this desk.'}
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSuiteTools.map((tool) => {
                  const section = getSuiteSectionById(tool.sectionId);
                  return (
                    <ToolCard
                      key={tool.id}
                      title={tool.title[lang]}
                      description={tool.description[lang]}
                      href={getSuiteToolHref(tool.slug)}
                      onSelect={() => onOpenSuiteTool(tool.slug)}
                      formatLabel={tool.format}
                      highlightRank={tool.topRank ? `#${tool.topRank} TOP` : undefined}
                      metaText={section.shortLabel[lang]}
                      actionLabel={isHi ? 'खोलें' : 'Open'}
                      icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                    />
                  );
                })}
              </div>
            )}
          </Card>
        </section>
      )}

      {/* Compact Related Circulars & Guides */}
      <section className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Card padding="none" className="overflow-hidden">
            <div className="border-b border-[var(--border-subtle)] px-5 py-3">
              <h2 className="text-xs font-semibold text-[var(--text-muted)]">
                {copy.relevantCircularsHeading}
              </h2>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {scopedCirculars.length === 0 ? (
                <p className="px-5 py-5 text-xs text-[var(--text-muted)]">
                  {copy.noSubdomainItems}
                </p>
              ) : (
                scopedCirculars.map((circ) => (
                  <article key={circ.id}>
                    <a
                      href={getCircularHref(circ.id)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          onOpenCircular(circ);
                        }
                      }}
                      className="group flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors duration-150 hover:bg-[var(--bg-subtle)]/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                          {circ.title[lang]}
                        </p>
                        <p className="mt-0.5 font-mono-tabular text-xs text-[var(--text-muted)]">
                          {formatDateLocalized(circ.dateISO, lang)} · {circ.orderNo}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
                    </a>
                  </article>
                ))
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-6">
          <Card padding="none" className="overflow-hidden">
            <div className="border-b border-[var(--border-subtle)] px-5 py-3">
              <h2 className="text-xs font-semibold text-[var(--text-muted)]">
                {copy.relevantGuidesHeading}
              </h2>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {scopedGuides.length === 0 ? (
                <p className="px-5 py-5 text-xs text-[var(--text-muted)]">
                  {copy.noSubdomainItems}
                </p>
              ) : (
                scopedGuides.map((guide) => (
                  <article key={guide.id}>
                    <a
                      href={getGuideHref(guide.slug)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          onOpenGuide(guide);
                        }
                      }}
                      className="group flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors duration-150 hover:bg-[var(--bg-subtle)]/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                          {guide.title[lang]}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums">
                          {guide.readMinutes} {copy.minReadUnit} · {copy.updatedLabel}{' '}
                          {formatDateLocalized(guide.updatedISO, lang)}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
                    </a>
                  </article>
                ))
              )}
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
