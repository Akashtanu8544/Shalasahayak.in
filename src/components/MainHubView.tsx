import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  ChevronRight,
  Database,
  FileDown,
  FileSpreadsheet,
  Globe,
  Landmark,
  ShieldCheck,
  Table2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { formatDateLocalized, UI_COPY } from '../data/i18n';
import { CALCULATORS, QUICK_PORTALS } from '../data/portalsAndTools';
import { getSubdomainById, SUBDOMAINS } from '../data/subdomains';
import type {
  CalculatorId,
  CircularItem,
  GuideItem,
  Language,
  SubdomainId,
  WorkspaceToolId,
} from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getCalculatorHref,
  getCircularHref,
  getGuideHref,
  getSubdomainHref,
  getSuiteToolHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';
import { BRAND_LOGO_PATH } from '../utils/siteManifest';
import { AdSlot } from './AdSlot';
import { IconTile } from './IconTile';

interface MainHubViewProps {
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onOpenCircular: (item: CircularItem) => void;
  onOpenGuide: (item: GuideItem) => void;
}

const FILTER_DESKS: Array<'all' | SubdomainId> = ['all', 'peeo', 'teacher', 'exam', 'shivira', 'incharge', 'mdm'];

export function MainHubView({
  lang,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onOpenCircular,
  onOpenGuide,
}: MainHubViewProps) {
  const copy = UI_COPY[lang];
  const [contentFilter, setContentFilter] = useState<'all' | SubdomainId>('all');

  const deskCards = useMemo(() => SUBDOMAINS.filter((s) => s.id !== 'main'), []);
  const externalPortals = useMemo(
    () => QUICK_PORTALS.filter((p) => p.type === 'external' && Boolean(p.url)),
    []
  );

  const filteredCirculars = useMemo(() => {
    if (contentFilter === 'all') return CIRCULARS;
    return CIRCULARS.filter((c) => c.subdomainId === contentFilter);
  }, [contentFilter]);

  const filteredGuides = useMemo(() => {
    if (contentFilter === 'all') return GUIDES;
    return GUIDES.filter((g) => g.subdomainId === contentFilter);
  }, [contentFilter]);

  const handleExportHubPdf = () => {
    exportTablePdf({
      title: 'ShalaSahayak.in — Rajasthan School Portal & Tool Reference',
      subtitle: 'Quick Official Portal Directory & Active Circulars Summary',
      columns: ['Resource', 'Type / Host', 'Desk'],
      rows: [
        ...externalPortals.map((p) => [p.name.en, p.hostDisplay, 'Official Portal']),
        ['Auto Timetable Maker', 'shalasahayak.in/school-timetable-maker.html', 'School / Class / Teacher PDF'],
        ['PEEO Auto Increment Maker', 'shalasahayak.in/peeo-annual-increment-maker.html', '1 July Pay Matrix Order PDF'],
        ['Auto Fixation Arrear Calculator', 'shalasahayak.in/auto-fixation-arrear-calculator.html', 'Due/Drawn Arrear Sheet PDF'],
        ...CIRCULARS.map((c) => [c.title.en, c.orderNo, c.dateISO]),
      ],
      signatures: [],
      orientation: 'portrait',
      fileName: 'shalasahayak-quick-reference.pdf',
    });
  };

  // High-Contrast Hero Quick Grid Items (5 High-Frequency Official Portals + 3 Flagship Power Tools)
  const heroQuickItems = [
    {
      id: 'hero-sd',
      label: lang === 'hi' ? 'शाला दर्पण' : 'ShalaDarpan',
      icon: Globe,
      iconColor: 'text-sky-300',
      href: 'https://rajshaladarpan.rajasthan.gov.in',
      external: true,
    },
    {
      id: 'hero-ifms',
      label: 'IFMS 3.0',
      icon: Landmark,
      iconColor: 'text-emerald-300',
      href: 'https://ifms.rajasthan.gov.in',
      external: true,
    },
    {
      id: 'hero-pay',
      label: lang === 'hi' ? 'पे-मैनेजर' : 'PayManager',
      icon: Wallet,
      iconColor: 'text-amber-300',
      href: 'https://paymanager.rajasthan.gov.in',
      external: true,
    },
    {
      id: 'hero-sso',
      label: lang === 'hi' ? 'SIPF / SSO' : 'SIPF / SSO',
      icon: ShieldCheck,
      iconColor: 'text-indigo-300',
      href: 'https://sso.rajasthan.gov.in',
      external: true,
    },
    {
      id: 'hero-udise',
      label: lang === 'hi' ? 'यू-डाइस+' : 'UDISE+',
      icon: Database,
      iconColor: 'text-teal-300',
      href: 'https://udiseplus.gov.in',
      external: true,
    },
    {
      id: 'hero-timetable',
      label: lang === 'hi' ? 'समय-सारणी' : 'Timetable',
      icon: Table2,
      iconColor: 'text-cyan-300',
      href: getWorkspaceHref('timetable'),
      external: false,
      onClick: () => onOpenWorkspace('timetable'),
    },
    {
      id: 'hero-increment',
      label: lang === 'hi' ? 'वेतन वृद्धि' : 'Increment',
      icon: TrendingUp,
      iconColor: 'text-lime-300',
      href: getWorkspaceHref('increment'),
      external: false,
      onClick: () => onOpenWorkspace('increment'),
    },
    {
      id: 'hero-fixation',
      label: lang === 'hi' ? 'एरियर शीट' : 'Arrear Fix',
      icon: FileSpreadsheet,
      iconColor: 'text-amber-300',
      href: getWorkspaceHref('fixation'),
      external: false,
      onClick: () => onOpenWorkspace('fixation'),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 sm:px-7 sm:pt-7 lg:px-10">
      {/* 0. FD Order Update Strip (DA 60% -> 63% + 67+ Employee Utility Suite Direct Jump) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-[var(--tile-shadow)]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex shrink-0 items-center rounded-md bg-[var(--accent-primary)]/12 px-2 py-0.5 text-[11px] font-bold tracking-wide text-[var(--accent-primary)]">
            {lang === 'hi' ? 'वित्त विभाग अपडेट' : 'FD ORDER UPDATE'}
          </span>
          <p className="truncate text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
            {lang === 'hi'
              ? '3% महंगाई भत्ता वृद्धि (60% से 63%) एरियर शीट व 67+ राज्य कर्मचारी यूटिलिटी सक्रिय'
              : '3% Dearness Allowance Hike (60% to 63%) Arrear Sheets & 67+ Employee Utilities Active'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={getSuiteToolHref('da-arrear-calculator-60-to-63')}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onOpenSuiteTool('da-arrear-calculator-60-to-63');
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            <span>{lang === 'hi' ? 'DA 60→63% शीट' : 'DA 60→63% Sheet'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={getWorkspaceHref('employee-suite')}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onOpenWorkspace('employee-suite');
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <span>{lang === 'hi' ? 'सभी 67+ टूल्स' : 'All 67+ Tools'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* 1. High-Contrast, Icon-Centric Hero Grid for Frequently Used Portals & Power Tools */}
      <section aria-labelledby="hub-hero-heading">
        <div className="desk-banner rounded-2xl p-5 shadow-md sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm">
                <img
                  src={BRAND_LOGO_PATH}
                  alt={copy.brandName}
                  className="h-full w-full object-contain"
                />
              </span>
              <h1
                id="hub-hero-heading"
                className="text-base font-bold tracking-tight text-[var(--banner-title)] sm:text-lg"
              >
                {copy.brandName}
                <span className="ml-2 font-mono-tabular text-xs font-normal text-[var(--banner-subtitle)]/80">
                  shalasahayak.in
                </span>
              </h1>
            </div>

            <button
              type="button"
              onClick={handleExportHubPdf}
              title={lang === 'hi' ? 'डायरेक्टरी PDF डाउनलोड' : 'Export Hub Directory PDF'}
              aria-label="Export Hub Directory PDF"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--banner-title)] px-3 text-xs font-bold text-slate-950 transition-opacity hover:opacity-90"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF</span>
            </button>
          </div>

          {/* High-Contrast Icon Grid (Zero descriptive text clutter, real crawlable links) */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
            {heroQuickItems.map((item) => {
              const Icon = item.icon;
              const tileClass =
                'group relative flex flex-col items-center justify-center rounded-xl border border-white/15 bg-white/10 px-2.5 py-3.5 text-center text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--banner-title)]/60 hover:bg-white/18';

              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  title={item.label}
                  aria-label={item.external ? `${item.label} — ${copy.openExternalAria}` : item.label}
                  onClick={(e) => {
                    if (!item.external && item.onClick && isPlainLeftClick(e)) {
                      e.preventDefault();
                      item.onClick();
                    }
                  }}
                  className={tileClass}
                >
                  {item.external && (
                    <ArrowUpRight
                      aria-hidden="true"
                      className="absolute right-2 top-2 h-3 w-3 text-white/50 group-hover:text-[var(--banner-title)]"
                    />
                  )}
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/35 ring-1 ring-white/15">
                    <Icon className={`h-5 w-5 ${item.iconColor}`} aria-hidden="true" />
                  </span>
                  <span className="mt-2 truncate max-w-full text-xs font-semibold text-white">
                    {item.label}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Primary Icon-First Launcher Grid (Every tile links to its own .html page) */}
      <section id="subdomain-desks" aria-labelledby="desks-tools-heading" className="mt-7">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <h2
            id="desks-tools-heading"
            className="text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            {copy.desksAndToolsHeading}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
          {/* 67+ Employee Utility Suite + Flagship Direct Launchers */}
          <IconTile
            label={lang === 'hi' ? '67+ कर्मचारी सूट' : '67+ Employee Suite'}
            icon="sparkles"
            tone="emerald"
            href={getWorkspaceHref('employee-suite')}
            onClick={() => onOpenWorkspace('employee-suite')}
          />
          <IconTile
            label={lang === 'hi' ? 'DA 60→63% एरियर' : 'DA 60→63% Arrear'}
            icon="trending-up"
            tone="amber"
            href={getSuiteToolHref('da-arrear-calculator-60-to-63')}
            onClick={() => onOpenSuiteTool('da-arrear-calculator-60-to-63')}
          />
          <IconTile
            label={lang === 'hi' ? 'वेतन ऑडिट व स्लैब' : 'Salary Audits & Slabs'}
            icon="shield"
            tone="indigo"
            href={getSuiteToolHref('salary-audit-ga-55')}
            onClick={() => onOpenSuiteTool('salary-audit-ga-55')}
          />
          <IconTile
            label={lang === 'hi' ? 'कृतिदेव व PDF सूट' : 'Krutidev & PDF Suite'}
            icon="file-spreadsheet"
            tone="rose"
            href={getSuiteToolHref('pdf-utility-suite-merge-split-compress-100kb')}
            onClick={() => onOpenSuiteTool('pdf-utility-suite-merge-split-compress-100kb')}
          />

          {/* Local Data Hub + Flagship Interactive PDF Workspaces */}
          <IconTile
            label={lang === 'hi' ? 'डेटाबेस / पार्सर' : 'Data Hub / Parser'}
            icon="database"
            tone="teal"
            href={getWorkspaceHref('data-hub')}
            onClick={() => onOpenWorkspace('data-hub')}
          />
          <IconTile
            label={lang === 'hi' ? '8वां वेतन कैलकुलेटर' : '8th Pay Calc'}
            icon="sparkles"
            tone="orange"
            href={getWorkspaceHref('eighth-cpc')}
            onClick={() => onOpenWorkspace('eighth-cpc')}
          />
          <IconTile
            label={lang === 'hi' ? 'समय-सारणी मेकर' : 'Timetable Maker'}
            icon="table"
            tone="sky"
            href={getWorkspaceHref('timetable')}
            onClick={() => onOpenWorkspace('timetable')}
          />
          <IconTile
            label={lang === 'hi' ? 'कार्य प्रभारी मेकर' : 'Work Incharge'}
            icon="briefcase"
            tone="teal"
            href={getWorkspaceHref('work-incharge')}
            onClick={() => onOpenWorkspace('work-incharge')}
          />
          <IconTile
            label={lang === 'hi' ? 'वार्षिक वेतन वृद्धि' : 'PEEO Increment'}
            icon="trending-up"
            tone="emerald"
            href={getWorkspaceHref('increment')}
            onClick={() => onOpenWorkspace('increment')}
          />
          <IconTile
            label={lang === 'hi' ? 'स्थिरीकरण एरियर' : 'Fixation Arrear'}
            icon="file-spreadsheet"
            tone="amber"
            href={getWorkspaceHref('fixation')}
            onClick={() => onOpenWorkspace('fixation')}
          />

          {/* All 10 ShalaSahayak Modules */}
          {deskCards.map((desk) => (
            <IconTile
              key={desk.id}
              label={desk.navLabel[lang]}
              icon={desk.icon}
              tone={desk.tone}
              href={getSubdomainHref(desk.id)}
              ariaLabel={`${desk.title[lang]} (${desk.host})`}
              onClick={() => onSelectSubdomain(desk.id)}
            />
          ))}

          {/* 4 Built-in Full-Page School Calculators */}
          {CALCULATORS.map((calc) => (
            <IconTile
              key={calc.id}
              label={calc.shortName[lang]}
              icon={calc.icon}
              tone={calc.tone}
              href={getCalculatorHref(calc.id)}
              ariaLabel={calc.name[lang]}
              onClick={() => onOpenCalculator(calc.id)}
            />
          ))}

          {/* Updates Jump Tile */}
          <IconTile
            label={copy.circularsHeading}
            icon="bell"
            tone="rose"
            href="#latest-updates"
          />
        </div>
      </section>

      {/* CLS-Safe AdSense Slot #1 */}
      <AdSlot slotId="shalasahayak-hub-mid-01" lang={lang} />

      {/* 3. Compact Circulars & Step-by-Step Guides (Every item opens its own .html page) */}
      <section id="latest-updates" aria-labelledby="updates-guides-heading" className="mt-2">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="updates-guides-heading"
            className="flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            <Bell className="h-3.5 w-3.5 text-[var(--accent-heritage)]" aria-hidden="true" />
            {copy.circularsHeading}
            <span aria-hidden="true">·</span>
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            {copy.guidesHeading}
          </h2>

          <div
            role="tablist"
            aria-label={lang === 'hi' ? 'डेस्क फ़िल्टर' : 'Filter updates by desk'}
            className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-2xs"
          >
            {FILTER_DESKS.map((deskId) => {
              const isSelected = contentFilter === deskId;
              const label =
                deskId === 'all' ? copy.allFilterLabel : getSubdomainById(deskId).navLabel[lang];
              return (
                <button
                  key={deskId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setContentFilter(deskId)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Circulars List */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)]">
              <div className="divide-y divide-[var(--border-subtle)]">
                {filteredCirculars.length === 0 ? (
                  <p className="px-5 py-6 text-xs text-[var(--text-muted)]">
                    {copy.noSubdomainItems}
                  </p>
                ) : (
                  filteredCirculars.map((circ) => (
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
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)]">
                            <time dateTime={circ.dateISO} className="font-mono-tabular">
                              {formatDateLocalized(circ.dateISO, lang)}
                            </time>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{circ.orderNo}</span>
                          </p>
                        </div>
                        <ChevronRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]"
                        />
                      </a>
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Step-by-Step Guides List */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)]">
              <div className="divide-y divide-[var(--border-subtle)]">
                {filteredGuides.length === 0 ? (
                  <p className="px-5 py-6 text-xs text-[var(--text-muted)]">
                    {copy.noSubdomainItems}
                  </p>
                ) : (
                  filteredGuides.map((guide) => {
                    const desk = getSubdomainById(guide.subdomainId);
                    return (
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
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)]">
                              <span className="font-medium text-[var(--accent-heritage)]">
                                {desk.navLabel[lang]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {guide.readMinutes} {copy.minReadUnit}
                              </span>
                            </p>
                          </div>
                          <ChevronRight
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]"
                          />
                        </a>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
