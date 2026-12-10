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
  Layers,
  Scale,
  ShieldCheck,
  Table2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { COMPARISON_PAGES } from '../data/comparisons';
import { getSuiteToolsBySubdomain, SUITE_TOOLS, type UtilitySubdomainId } from '../data/employeeSuiteCatalog';
import { formatDateLocalized, UI_COPY } from '../data/i18n';
import { CALCULATORS, QUICK_PORTALS } from '../data/portalsAndTools';
import { getSubdomainById, SUBDOMAINS } from '../data/subdomains';
import { getClusterSpokesForPillar, PILLAR_TOPICS } from '../data/topicalMap';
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
  getClusterMapHref,
  getComparisonHref,
  getGuideHref,
  getPillarHref,
  getSubdomainHref,
  getSuiteToolHref,
  getTopicalMapHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';
import { BRAND_LOGO_PATH } from '../utils/siteManifest';
import { AdSlot } from './AdSlot';
import { IconTile } from './IconTile';
import { Card } from './ui/Card';

interface MainHubViewProps {
  lang: Language;
  searchQuery?: string;
  onClearSearchQuery?: () => void;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onOpenCircular: (item: CircularItem) => void;
  onOpenGuide: (item: GuideItem) => void;
  onNavigatePath?: (href: string) => void;
}

const FILTER_DESKS: Array<'all' | SubdomainId> = ['all', 'peeo', 'office', 'teacher', 'exam', 'shivira', 'incharge', 'mdm'];
const SUITE_CATEGORY_DESKS: UtilitySubdomainId[] = ['peeo', 'office', 'teacher', 'exam', 'shivira', 'tools', 'blogs'];

export function MainHubView({
  lang,
  searchQuery = '',
  onClearSearchQuery,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onOpenCircular,
  onOpenGuide,
  onNavigatePath,
}: MainHubViewProps) {
  const copy = UI_COPY[lang];
  const [contentFilter, setContentFilter] = useState<'all' | SubdomainId>('all');

  const queryMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const hit = (fields: Array<string | undefined>) =>
      fields.some((f) => f && f.toLowerCase().includes(q));
    return {
      q: searchQuery.trim(),
      tools: SUITE_TOOLS.filter((t) =>
        hit([t.title.en, t.title.hi, t.description.en, t.description.hi, t.slug, ...t.keywords])
      ).slice(0, 8),
      desks: SUBDOMAINS.filter(
        (s) => s.id !== 'main' && hit([s.title.en, s.title.hi, s.navLabel.en, s.navLabel.hi, ...s.keywords])
      ).slice(0, 4),
      guides: GUIDES.filter((g) => hit([g.title.en, g.title.hi, g.summary.en, ...g.keywords])).slice(0, 4),
      circulars: CIRCULARS.filter((c) => hit([c.title.en, c.title.hi, c.orderNo, ...c.keywords])).slice(0, 4),
    };
  }, [searchQuery]);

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
        ['Auto Timetable Maker', 'shalasahayak.in/school-timetable-maker', 'School / Class / Teacher PDF'],
        ['PEEO Auto Increment Maker', 'shalasahayak.in/peeo-annual-increment-maker', '1 July Pay Matrix Order PDF'],
        ['Auto Fixation Arrear Calculator', 'shalasahayak.in/auto-fixation-arrear-calculator', 'Due/Drawn Arrear Sheet PDF'],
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
      <div className="mb-4 flex flex-col gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-[var(--tile-shadow)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 sm:flex-nowrap">
          <span className="inline-flex shrink-0 items-center rounded-md bg-[var(--accent-primary)]/12 px-2 py-0.5 text-[11px] font-bold tracking-wide text-[var(--accent-primary)]">
            {lang === 'hi' ? 'वित्त विभाग अपडेट' : 'FD ORDER UPDATE'}
          </span>
          <p className="min-w-0 text-xs font-semibold leading-snug text-[var(--text-primary)] sm:text-sm">
            {lang === 'hi'
              ? '3% महंगाई भत्ता वृद्धि (60% से 63%) एरियर शीट व 67+ राज्य कर्मचारी यूटिलिटी सक्रिय'
              : '3% Dearness Allowance Hike (60% to 63%) Arrear Sheets & 67+ Employee Utilities Active'}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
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

      {/* 0b. Live Search Results Banner when arriving via /?q={search_term_string} */}
      {queryMatches && (
        <section
          aria-label={lang === 'hi' ? 'खोज परिणाम' : 'Search Results'}
          className="mb-4 rounded-2xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {lang === 'hi'
                ? `"${queryMatches.q}" के लिए खोज परिणाम`
                : `Search results for "${queryMatches.q}"`}
            </h2>
            {onClearSearchQuery && (
              <button
                type="button"
                onClick={onClearSearchQuery}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                {lang === 'hi' ? 'खोज साफ़ करें' : 'Clear Search'}
              </button>
            )}
          </div>
          {queryMatches.tools.length +
            queryMatches.desks.length +
            queryMatches.guides.length +
            queryMatches.circulars.length ===
          0 ? (
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              {lang === 'hi'
                ? 'इस खोज के लिए कोई सीधा परिणाम नहीं मिला। नीचे सभी डेस्क व टूल्स देखें।'
                : 'No direct match found. Explore all Rajasthan Education tools and desks below.'}
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {queryMatches.tools.map((tool) => (
                <a
                  key={tool.id}
                  href={getSuiteToolHref(tool.slug)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onOpenSuiteTool(tool.slug);
                    }
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  <span className="truncate">{tool.title[lang]}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
              {queryMatches.desks.map((desk) => (
                <a
                  key={desk.id}
                  href={getSubdomainHref(desk.id)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onSelectSubdomain(desk.id);
                    }
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  <span className="truncate">{desk.title[lang]}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
              {queryMatches.guides.map((guide) => (
                <a
                  key={guide.id}
                  href={getGuideHref(guide.slug)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onOpenGuide(guide);
                    }
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  <span className="truncate">{guide.title[lang]}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
              {queryMatches.circulars.map((circ) => (
                <a
                  key={circ.id}
                  href={getCircularHref(circ.id)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onOpenCircular(circ);
                    }
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  <span className="truncate">{circ.title[lang]}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 1. High-Contrast, Icon-Centric Hero Grid for Frequently Used Portals & Power Tools */}
      <section aria-labelledby="hub-hero-heading">
        <div className="desk-banner overflow-hidden rounded-2xl p-4 shadow-md sm:p-6">
          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm">
                <img
                  src={BRAND_LOGO_PATH}
                  alt={copy.brandName}
                  width={36}
                  height={36}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </span>
              <h1
                id="hub-hero-heading"
                className="min-w-0 truncate text-base font-bold tracking-tight text-[var(--banner-title)] sm:text-lg"
              >
                {copy.brandName}
                <span className="ml-2 hidden font-mono-tabular text-xs font-normal text-[var(--banner-subtitle)]/80 sm:inline">
                  shalasahayak.in
                </span>
              </h1>
            </div>

            <button
              type="button"
              onClick={handleExportHubPdf}
              title={lang === 'hi' ? 'डायरेक्टरी PDF डाउनलोड' : 'Export Hub Directory PDF'}
              aria-label="Export Hub Directory PDF"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[var(--banner-title)] px-3 text-xs font-bold text-slate-950 transition-opacity hover:opacity-90"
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
                'group relative overflow-hidden flex flex-col items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-white/12 via-white/8 to-white/4 px-2.5 py-3.5 text-center text-white transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[var(--banner-title)]/65 hover:from-white/22 hover:via-emerald-300/15 hover:to-amber-300/12 hover:shadow-[0_12px_24px_-8px_rgba(2,6,23,0.45)]';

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
                      className="absolute right-2 top-2 h-3 w-3 text-white/50 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--banner-title)]"
                    />
                  )}
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/35 ring-1 ring-white/15 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105">
                    <Icon className={`h-5 w-5 ${item.iconColor}`} aria-hidden="true" />
                  </span>
                  <span className="mt-2 max-w-full truncate text-xs font-semibold text-white">
                    {item.label}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 1b. High-CTR 5-Cluster Direct Access Strip (2026 Rajasthan Teacher Tools & Printable Forms) */}
      <section aria-labelledby="top-teacher-clusters-heading" className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="top-teacher-clusters-heading"
            className="text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            {lang === 'hi'
              ? 'प्रमुख राजस्थान शिक्षक टूल्स एवं प्रिंटेबल फ़ॉर्म हब (2026)'
              : 'Top Rajasthan Teacher Tools & Printable Forms (2026)'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              id: 'eighth-cpc' as WorkspaceToolId,
              tag: '8TH CPC · FITMENT',
              titleEn: '8th Pay Commission Calculator',
              titleHi: '8वां वेतन आयोग सैलरी कैलकुलेटर',
              descEn: '3rd & 2nd Grade L-10/L-11 fitment slider (1.92–2.86), 9%/18% HRA & DA.',
              descHi: 'तृतीय व द्वितीय श्रेणी (L-10/L-11) फ़िटमेंट स्लाइडर, 9%/18% HRA व DA।',
            },
            {
              id: 'da-orders-ifms' as WorkspaceToolId,
              tag: 'DA 60→63% · IFMS 3.0',
              titleEn: 'DA Orders & IFMS Salary Slip',
              titleHi: 'DA आदेश (60→63%) व IFMS स्लिप',
              descEn: 'FD DA order table (58→60% & 60→63%), arrear PDF & PayManager slip guide.',
              descHi: 'वित्त विभाग DA तालिका, एरियर शीट PDF व IFMS 3.0 वेतन पर्ची चरण।',
            },
            {
              id: 'service-forms-kit' as WorkspaceToolId,
              tag: 'MACP · 9-18-27 PDF',
              titleEn: 'MACP & 9-18-27 Service Forms',
              titleHi: 'MACP व 9-18-27 चयनित वेतनमान फ़ॉर्म',
              descEn: 'Fillable English MACP Option Form, Hindi 9-18-27 PDF & Option-I/II checker.',
              descHi: 'अंग्रेजी MACP विकल्प प्रपत्र, हिंदी 9-18-27 PDF व Option-I/II तुलना।',
            },
            {
              id: 'timetable' as WorkspaceToolId,
              tag: '2-TEACHER · CLASS PDF',
              titleEn: 'School Timetable & Seating Plan',
              titleHi: '2-शिक्षक व कक्षा समय-सारणी PDF',
              descEn: '1-click 2-Teacher Primary (1–5), Class/Teacher PDF & Seating Plan guide.',
              descHi: '1-क्लिक 2-शिक्षक प्राथमिक (1–5), कक्षा/शिक्षक PDF व बैठक व्यवस्था।',
            },
            {
              id: 'mdm-shaladarpan-hub' as WorkspaceToolId,
              tag: 'MDM 2026 · STAFF LOGIN',
              titleEn: 'MDM Cook Salary & Staff Hub',
              titleHi: 'MDM कुक मानदेय व शाला दर्पण हब',
              descEn: '2026 MDM cook honorarium bill, MDM In-Charge order & Staff Window login.',
              descHi: '2026 कुक मानदेय बिल, मिड डे मील प्रभारी आदेश व स्टाफ विंडो लॉगिन।',
            },
          ].map((item) => {
            const href = getWorkspaceHref(item.id);
            return (
              <Card key={item.id} variant="interactive" padding="sm" className="flex flex-col">
                <a
                  href={href}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onOpenWorkspace(item.id);
                    }
                  }}
                  className="group flex h-full flex-col justify-between"
                >
                  <div>
                    <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[var(--accent-heritage)]">
                      {item.tag}
                    </span>
                    <h3 className="mt-1 text-xs font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {lang === 'hi' ? item.titleHi : item.titleEn}
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {lang === 'hi' ? item.descHi : item.descEn}
                    </p>
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)]">
                    <span>{lang === 'hi' ? 'टूल खोलें' : 'Open Tool'}</span>
                    <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              </Card>
            );
          })}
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

      {/* 2b. Extracted 67 Utility Tools Organized by Subdomain Category Desk */}
      <section aria-labelledby="categorized-suite-heading" className="mt-7">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="categorized-suite-heading"
            className="flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            <Layers className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {lang === 'hi'
                ? '67 यूटिलिटी टूल्स — उपयोगिता अनुसार श्रेणीबद्ध डेस्क'
                : '67 Utility Tools — Organized by Role & Subdomain Desk'}
            </span>
          </h2>
          <a
            href={getWorkspaceHref('employee-suite')}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onOpenWorkspace('employee-suite');
              }
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{lang === 'hi' ? 'संपूर्ण 67-टूल इंडेक्स देखें' : 'View Master 67-Tool Index'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SUITE_CATEGORY_DESKS.map((deskId) => {
            const desk = getSubdomainById(deskId);
            const tools = getSuiteToolsBySubdomain(deskId);
            return (
              <Card key={deskId} variant="default" padding="md" className="flex flex-col">
                <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div className="min-w-0">
                    <a
                      href={getSubdomainHref(deskId)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          onSelectSubdomain(deskId);
                        }
                      }}
                      className="block truncate text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                    >
                      {desk.navLabel[lang]}
                    </a>
                    <p className="truncate font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      {desk.host}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[var(--accent-primary)]">
                    {tools.length} {lang === 'hi' ? 'टूल्स' : tools.length === 1 ? 'tool' : 'tools'}
                  </span>
                </div>

                <ul className="mt-2.5 flex-1 space-y-1.5">
                  {tools.slice(0, 4).map((tool) => (
                    <li key={tool.id}>
                      <a
                        href={getSuiteToolHref(tool.slug)}
                        onClick={(e) => {
                          if (isPlainLeftClick(e)) {
                            e.preventDefault();
                            onOpenSuiteTool(tool.slug);
                          }
                        }}
                        className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-primary)]"
                      >
                        <span className="truncate font-medium">{tool.title[lang]}</span>
                        <span className="shrink-0 font-mono-tabular text-[10px] text-[var(--text-muted)]">
                          {tool.format}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 border-t border-[var(--border-subtle)] pt-2.5">
                  <a
                    href={getSubdomainHref(deskId)}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onSelectSubdomain(deskId);
                      }
                    }}
                    className="inline-flex w-full items-center justify-between text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    <span>
                      {lang === 'hi'
                        ? `सभी ${tools.length} ${desk.navLabel.hi} टूल्स खोलें`
                        : `Open all ${tools.length} ${desk.navLabel.en} tools`}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </Card>
            );
          })}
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

      {/* 4. Topical Authority Pillars & Coverage Map (1-Click Depth to All 7 Pillars) */}
      <section id="topical-pillars" aria-labelledby="topical-pillars-heading" className="mt-8">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="topical-pillars-heading"
            className="flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            <Layers className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {lang === 'hi'
                ? '7 प्रमुख विषय पिलर हब (Topical Authority Pillars)'
                : '7 Rajasthan Education Pillar Hubs (Topical Authority Map)'}
            </span>
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={getClusterMapHref()}
              onClick={(e) => {
                if (onNavigatePath && isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(getClusterMapHref());
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-heritage)] hover:underline"
            >
              <span>
                {lang === 'hi' ? 'क्लस्टर मैप व SEO ऑडिट' : 'Cluster Map & SEO Audit'}
              </span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={getTopicalMapHref()}
              onClick={(e) => {
                if (onNavigatePath && isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(getTopicalMapHref());
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>
                {lang === 'hi' ? 'संपूर्ण टॉपिकल मैप व कवरेज देखें' : 'View Full Topical Map & Coverage'}
              </span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLAR_TOPICS.map((pillar) => {
            const href = getPillarHref(pillar.slug);
            const spokeCount = getClusterSpokesForPillar(pillar.slug).length;
            return (
              <Card key={pillar.slug} variant="interactive" padding="sm" className="flex flex-col">
                <a
                  href={href}
                  onClick={(e) => {
                    if (onNavigatePath && isPlainLeftClick(e)) {
                      e.preventDefault();
                      onNavigatePath(href);
                    }
                  }}
                  className="group flex h-full flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[var(--accent-heritage)]">
                        {lang === 'hi' ? `पिलर ${pillar.number}` : `Pillar ${pillar.number}`}
                      </span>
                      <span className="font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)]">
                        {spokeCount} {lang === 'hi' ? 'क्लस्टर' : 'clusters'}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {pillar.shortTitle[lang]}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {pillar.heroSummary[lang]}
                    </p>
                  </div>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                    <span>{lang === 'hi' ? 'पिलर हब खोलें' : 'Explore Pillar'}</span>
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              </Card>
            );
          })}

          <Card variant="muted" padding="sm" className="flex flex-col justify-between">
            <div>
              <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                {lang === 'hi' ? '100% कवरेज · 0 ऑर्फ़न' : '100% Coverage · 0 Orphans'}
              </span>
              <h3 className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">
                {lang === 'hi' ? 'संपूर्ण टॉपिकल मैप एवं AI इंडेक्स' : 'Full Topical Map & AI Index'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {lang === 'hi'
                  ? 'सभी पिलर, उप-समूह, आंतरिक लिंक कवरेज तथा Sitemap, Robots.txt व LLMs.txt एक स्थान पर।'
                  : 'Inspect all 7 pillars, cluster coverage, internal link graph, Sitemap, Robots.txt, and LLMs.txt.'}
              </p>
            </div>
            <a
              href={getTopicalMapHref()}
              onClick={(e) => {
                if (onNavigatePath && isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(getTopicalMapHref());
                }
              }}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
            >
              <span>{lang === 'hi' ? 'टॉपिकल मैप खोलें' : 'Open Topical Map'}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Card>
        </div>

        {/* Comparison & Alternatives Guides Row (1-Click Crawl Depth) */}
        <div className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--text-secondary)]">
              <Scale className="h-3.5 w-3.5 text-[var(--accent-heritage)]" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'निष्पक्ष तुलनात्मक मैट्रिक्स (7th vs 8th CPC, IFMS vs PayManager, आयकर)'
                  : 'Head-to-Head Comparisons & Alternatives (Weighted Feature Matrices)'}
              </span>
            </h3>
            <a
              href={getClusterMapHref()}
              onClick={(e) => {
                if (onNavigatePath && isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(getClusterMapHref());
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>{lang === 'hi' ? 'कीवर्ड क्लस्टर मैप' : 'Keyword Cluster Map'}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {COMPARISON_PAGES.map((comp) => {
              const compHref = getComparisonHref(comp.slug);
              return (
                <Card key={comp.slug} variant="interactive" padding="sm" className="flex flex-col">
                  <a
                    href={compHref}
                    onClick={(e) => {
                      if (onNavigatePath && isPlainLeftClick(e)) {
                        e.preventDefault();
                        onNavigatePath(compHref);
                      }
                    }}
                    className="group flex h-full flex-col justify-between"
                  >
                    <div>
                      <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[var(--accent-heritage)]">
                        {comp.kind === 'vs'
                          ? lang === 'hi'
                            ? 'तुलना · X vs Y'
                            : 'Compare · X vs Y'
                          : lang === 'hi'
                            ? 'विकल्प मैट्रिक्स'
                            : 'Alternatives'}
                      </span>
                      <h4 className="mt-1 text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                        {comp.shortTitle[lang]}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {comp.seoDescription[lang]}
                      </p>
                    </div>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                      <span>{lang === 'hi' ? 'तुलना पढ़ें' : 'Compare Matrix'}</span>
                      <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </a>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
