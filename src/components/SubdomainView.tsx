import { ArrowLeft, ChevronRight, FileDown } from 'lucide-react';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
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
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';
import { IconTile } from './IconTile';

interface SubdomainViewProps {
  subdomain: SubdomainConfig;
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenCircular: (item: CircularItem) => void;
  onOpenGuide: (item: GuideItem) => void;
}

export function SubdomainView({
  subdomain,
  lang,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenCircular,
  onOpenGuide,
}: SubdomainViewProps) {
  const copy = UI_COPY[lang];
  const scopedCirculars = CIRCULARS.filter((c) => c.subdomainId === subdomain.id);
  const scopedGuides = GUIDES.filter((g) => g.subdomainId === subdomain.id);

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
      title: `${subdomain.title.en} — Quick Reference Sheet`,
      subtitle: `${subdomain.host} | ${subdomain.audience.en}`,
      columns: ['Tool / Workflow', 'Type', 'Summary'],
      rows: [
        ...subdomain.workflows.map((w) => [w.title.en, w.actionType.toUpperCase(), w.description.en]),
        ...scopedCirculars.map((c) => [c.title.en, `CIRCULAR (${c.orderNo})`, c.dateISO]),
      ],
      signatures: [],
      orientation: 'portrait',
      fileName: `${subdomain.id}-desk-summary.pdf`,
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-6 sm:px-7 sm:pt-8 lg:px-10">
      {/* Compact Crawlable Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-[var(--text-muted)]">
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
          </div>
          <button
            type="button"
            onClick={handleExportDeskPdf}
            title="Export Desk PDF"
            aria-label="Export Desk PDF"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-xl bg-[var(--banner-title)] px-3.5 text-xs font-bold text-slate-950 hover:opacity-90 sm:self-center"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            PDF
          </button>
        </div>
      </section>

      {/* Airy Square Icon-Tile Grid (Every tile links to its own .html page) */}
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

      {/* Compact Related Circulars & Guides */}
      <section className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)]">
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
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)]">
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
          </div>
        </div>
      </section>
    </div>
  );
}
