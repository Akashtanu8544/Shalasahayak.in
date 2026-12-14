import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  ChevronLeft,
  ChevronRight,
  FileDown,
  Filter,
  Layers,
  Pin,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  SUITE_SECTIONS,
  SUITE_TOOLS,
  getSuiteSectionById,
  getSuiteToolBySlug,
  type SuiteFormatBadge,
  type SuiteSectionId,
  type SuiteToolItem,
} from '../data/employeeSuiteCatalog';
import { useUserPrefs } from '../context/UserPrefsContext';
import { DA_PROGRESSION_HISTORY } from '../data/rajasthanPayMatrix';
import {
  getActiveFilterMeta,
  matchesServingEmployeeFilter,
} from '../data/servingEmployeeFilters';
import type { Language, WorkspaceToolId } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import { getSuiteToolHref, isPlainLeftClick, NOINDEX_SUITE_SLUGS } from '../utils/routes';
import { DaAndSalaryArrearStudio } from './suite/DaAndSalaryArrearStudio';
import { PayFixationOrdersStudio } from './suite/PayFixationOrdersStudio';
import { SchoolShiviraUtilitiesStudio } from './suite/SchoolShiviraUtilitiesStudio';
import { StatutoryAuditStudio } from './suite/StatutoryAuditStudio';
import { StepWizardBar, type WizardStepItem } from './ui/StepWizard';

const SUITE_TOOL_STEPS: WizardStepItem[] = [
  { id: 'inputs', label: { hi: 'विवरण / मान भरें', en: 'Enter Details' }, shortLabel: { hi: 'विवरण भरें', en: 'Fill Details' } },
  { id: 'verify', label: { hi: 'गणना व नियम जाँच', en: 'Review & Verify' }, shortLabel: { hi: 'सत्यापन', en: 'Verify' } },
  { id: 'export', label: { hi: 'प्रीव्यू एवं PDF / प्रिंट', en: 'Preview & Export' }, shortLabel: { hi: 'प्रीव्यू / PDF', en: 'Export' } },
];

const PINNED_STORAGE_KEY = 'shalasahayak_pinned_suite_tools_v1';
const DEFAULT_PINS = ['da-60-63', 'audit-ga55', 'macp-9-18-27', 'shivira-panchang-2627'];

function loadPinnedIds(): string[] {
  try {
    const raw = localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return DEFAULT_PINS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : DEFAULT_PINS;
  } catch {
    return DEFAULT_PINS;
  }
}

const QUICK_FILTER_CHIPS = [
  { label: 'DA 60 to 63%', query: '60 to 63' },
  { label: 'Pay Fixation', query: 'fixation' },
  { label: 'MACP 9-18-27', query: 'macp' },
  { label: 'Increment Order', query: 'increment' },
  { label: 'Govt Orders', query: 'order' },
  { label: 'Excel / PDF / Word', query: 'xlsx' },
  { label: 'Pension (OPS)', query: 'ops' },
  { label: 'PMFBY & Jobs', query: 'pmfby' },
  { label: 'Shivira Panchang', query: 'shivira' },
] as const;

function formatBadgeClass(fmt: SuiteFormatBadge): string {
  switch (fmt) {
    case 'CALC':
      return 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-200';
    case 'ORDER':
      return 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-200';
    case 'XLSX':
      return 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/60 dark:text-teal-200';
    case 'PDF':
      return 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/60 dark:text-rose-200';
    case 'DOCX':
      return 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/60 dark:text-sky-200';
    case 'AUDIT':
      return 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-200';
    default:
      return 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]';
  }
}

interface EmployeeUtilitySuiteProps {
  lang: Language;
  activeToolSlug?: string;
  onBackToHub: () => void;
  onOpenSuiteTool: (slug: string) => void;
  onCloseSuiteTool: () => void;
  onOpenExistingWorkspace: (id: WorkspaceToolId) => void;
}

export function EmployeeUtilitySuite({
  lang,
  activeToolSlug,
  onBackToHub,
  onOpenSuiteTool,
  onCloseSuiteTool,
  onOpenExistingWorkspace,
}: EmployeeUtilitySuiteProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState<'all' | SuiteSectionId>('all');
  const [pinnedIds, setPinnedIds] = useState<string[]>(loadPinnedIds);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);
  const [pageNum, setPageNum] = useState(1);
  const [suiteStep, setSuiteStep] = useState(0);
  const [onlyFilterMatches, setOnlyFilterMatches] = useState(false);
  const {
    isPinned: isGlobalPinned,
    togglePin: toggleGlobalPin,
    servingFilter,
    setServingFilter,
  } = useUserPrefs();
  const activeFilterMeta = useMemo(() => getActiveFilterMeta(servingFilter), [servingFilter]);

  const directoryRef = useRef<HTMLDivElement | null>(null);
  const activeTool = useMemo(
    () => (activeToolSlug ? getSuiteToolBySlug(activeToolSlug) : undefined),
    [activeToolSlug]
  );

  useEffect(() => {
    setSuiteStep(0);
  }, [activeToolSlug]);

  useEffect(() => {
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinnedIds));
    } catch {
      // Ignore storage restrictions
    }
  }, [pinnedIds]);

  const togglePin = (toolId: string) => {
    setPinnedIds((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [toolId, ...prev].slice(0, 14)
    );
  };

  const handleLaunchTool = (tool: SuiteToolItem) => {
    if (tool.engine === 'existing-workspace' && tool.existingWorkspaceId) {
      onOpenExistingWorkspace(tool.existingWorkspaceId);
      return;
    }
    onOpenSuiteTool(tool.slug);
  };

  const jumpToSection = (sectionId: SuiteSectionId) => {
    setSelectedSection('all');
    setSearchQuery('');
    const meta = getSuiteSectionById(sectionId);
    setTimeout(() => {
      document.getElementById(meta.anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const isSuiteToolMatched = (tool: SuiteToolItem) =>
    servingFilter !== 'all' &&
    matchesServingEmployeeFilter(servingFilter, {
      href: getSuiteToolHref(tool.slug),
      title: `${tool.title.en} ${tool.title.hi} ${tool.description.en}`,
      keywords: tool.keywords,
    });

  const baseFilteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SUITE_TOOLS.filter((tool) => {
      if (NOINDEX_SUITE_SLUGS.has(tool.slug)) return false;
      if (selectedSection !== 'all' && tool.sectionId !== selectedSection) return false;
      if (!q) return true;
      return (
        tool.title.en.toLowerCase().includes(q) ||
        tool.title.hi.includes(searchQuery.trim()) ||
        tool.description.en.toLowerCase().includes(q) ||
        tool.description.hi.includes(searchQuery.trim()) ||
        tool.format.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedSection]);

  const matchedSuiteCount = useMemo(() => {
    if (servingFilter === 'all') return 0;
    return baseFilteredTools.filter((tool) =>
      matchesServingEmployeeFilter(servingFilter, {
        href: getSuiteToolHref(tool.slug),
        title: `${tool.title.en} ${tool.title.hi} ${tool.description.en}`,
        keywords: tool.keywords,
      })
    ).length;
  }, [baseFilteredTools, servingFilter]);

  const filteredTools = useMemo(() => {
    if (servingFilter === 'all') return baseFilteredTools;
    const matched: SuiteToolItem[] = [];
    const rest: SuiteToolItem[] = [];
    for (const tool of baseFilteredTools) {
      if (
        matchesServingEmployeeFilter(servingFilter, {
          href: getSuiteToolHref(tool.slug),
          title: `${tool.title.en} ${tool.title.hi} ${tool.description.en}`,
          keywords: tool.keywords,
        })
      ) {
        matched.push(tool);
      } else {
        rest.push(tool);
      }
    }
    return onlyFilterMatches && matched.length > 0 ? matched : [...matched, ...rest];
  }, [baseFilteredTools, onlyFilterMatches, servingFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTools.length / pageSize));
  const safePage = Math.min(pageNum, totalPages);
  const paginatedTools = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredTools.slice(start, start + pageSize);
  }, [filteredTools, safePage, pageSize]);

  const pinnedTools = useMemo(
    () => pinnedIds.map((id) => SUITE_TOOLS.find((t) => t.id === id)).filter((t): t is SuiteToolItem => Boolean(t)),
    [pinnedIds]
  );

  const visibleSections = useMemo(() => {
    if (selectedSection !== 'all') {
      return SUITE_SECTIONS.filter((s) => s.id === selectedSection);
    }
    return SUITE_SECTIONS.filter((s) => filteredTools.some((t) => t.sectionId === s.id));
  }, [selectedSection, filteredTools]);

  const handleExportDirectoryPdf = () => {
    exportTablePdf({
      lang,
      title:
        lang === 'hi'
          ? `शाला सहायक — ${SUITE_TOOLS.length} विशिष्ट राजस्थान विद्यालय एवं राजकीय कर्मचारी उपयोगिता निर्देशिका`
          : `ShalaSahayak.in — Complete ${SUITE_TOOLS.length} Unique Rajasthan School & Govt Employee Utility Directory`,
      subtitle: `${SUITE_SECTIONS.length} Sections · 63% Active DA · L-1 to L-24 Pay Matrix · Shivira Panchang 2026–27`,
      columns: ['#', lang === 'hi' ? 'अनुभाग' : 'Section', lang === 'hi' ? 'उपयोगिता / टूल' : 'Utility / Tool', 'Format'],
      rows: SUITE_TOOLS.map((t, idx) => [
        String(idx + 1),
        getSuiteSectionById(t.sectionId).title[lang],
        t.title[lang],
        t.format,
      ]),
      orientation: 'landscape',
      fileName: 'shalasahayak-unique-employee-utility-directory.pdf',
    });
  };

  // =========================================================================
  // RENDER ACTIVE INDIVIDUAL TOOL WORKSPACE VIEW (/utility/<slug>.html)
  // =========================================================================
  if (activeTool) {
    const sectionMeta = getSuiteSectionById(activeTool.sectionId);
    const globalToolKey = `suite:${activeTool.slug}`;
    const isPinned = pinnedIds.includes(activeTool.id) || isGlobalPinned(globalToolKey);
    const siblingTools = SUITE_TOOLS.filter(
      (t) => t.sectionId === activeTool.sectionId && t.id !== activeTool.id && !NOINDEX_SUITE_SLUGS.has(t.slug)
    );

    const renderToolEngine = () => {
      switch (activeTool.engine) {
        case 'da-arrear':
          return <DaAndSalaryArrearStudio key={activeTool.id} preset={activeTool.preset} lang={lang} />;
        case 'fixation-orders':
        case 'docs-generator':
          return <PayFixationOrdersStudio key={activeTool.id} preset={activeTool.preset} lang={lang} />;
        case 'slabs-salary':
          return <StatutoryAuditStudio key={activeTool.id} mode="slabs-salary" preset={activeTool.preset} lang={lang} />;
        case 'audit':
          return <StatutoryAuditStudio key={activeTool.id} mode="audit" preset={activeTool.preset} lang={lang} />;
        case 'school-tools':
          return <SchoolShiviraUtilitiesStudio key={activeTool.id} mode="school-tools" preset={activeTool.preset} lang={lang} />;
        case 'shivira-2627':
          return <SchoolShiviraUtilitiesStudio key={activeTool.id} mode="shivira-2627" preset={activeTool.preset} lang={lang} />;
        case 'blog-guide':
          return (
            <SchoolShiviraUtilitiesStudio
              key={activeTool.id}
              mode="blog-guide"
              preset={activeTool.preset}
              lang={lang}
              onSelectBlogPreset={(nextPreset) => {
                const match = SUITE_TOOLS.find((t) => t.engine === 'blog-guide' && t.preset === nextPreset);
                if (match) onOpenSuiteTool(match.slug);
              }}
            />
          );
        case 'other-tools':
          return <SchoolShiviraUtilitiesStudio key={activeTool.id} mode="other-tools" preset={activeTool.preset} lang={lang} />;
        case 'existing-workspace':
          return (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{activeTool.title[lang]}</p>
              <button
                type="button"
                onClick={() => activeTool.existingWorkspaceId && onOpenExistingWorkspace(activeTool.existingWorkspaceId)}
                className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white dark:text-slate-950"
              >
                <span>{lang === 'hi' ? 'पूर्ण वर्कस्पेस खोलें' : 'Launch Full Workspace'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
      }
    };

    return (
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-6 sm:px-7 lg:px-10">
        {/* Top Breadcrumb + Back to 67-Tool Directory */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onCloseSuiteTool}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {lang === 'hi'
                ? `सभी ${SUITE_TOOLS.length} विशिष्ट कर्मचारी टूल्स डायरेक्टरी`
                : `All ${SUITE_TOOLS.length} Unique Employee & School Utilities`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              togglePin(activeTool.id);
              toggleGlobalPin(globalToolKey);
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              isPinned
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${isPinned ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{isPinned ? (lang === 'hi' ? 'पिन किया गया' : 'Pinned') : lang === 'hi' ? 'क्विक एक्सेस में पिन करें' : 'Pin Tool'}</span>
          </button>
        </div>

        {/* Tool Header Banner (Theme-consistent .desk-banner) */}
        <div className="desk-banner rounded-2xl p-3.5 shadow-md sm:p-6">
          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-[var(--banner-subtitle)] sm:gap-2 sm:text-[11px]">
            <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono-tabular">
              Sec {sectionMeta.number} · {sectionMeta.shortLabel[lang]}
            </span>
            <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono-tabular">
              {activeTool.format}
            </span>
            {activeTool.topRank && (
              <span className="rounded-md bg-[var(--banner-title)] px-2 py-0.5 font-mono-tabular font-bold text-slate-950">
                #{activeTool.topRank} TOP
              </span>
            )}
          </div>
          <h1 className="mt-1.5 text-base font-bold leading-snug tracking-tight text-[var(--banner-title)] sm:mt-2 sm:text-2xl">
            {activeTool.title[lang]}
          </h1>
          <p className="mt-1 hidden text-xs leading-relaxed text-[var(--banner-subtitle)]/90 sm:block sm:text-sm">
            {activeTool.description[lang]}
          </p>
        </div>

        {/* Unified Step-by-Step Pattern Bar */}
        <div className="mt-2.5 sm:mt-4">
          <StepWizardBar
            steps={SUITE_TOOL_STEPS}
            currentStep={suiteStep}
            onStepChange={(idx) => {
              setSuiteStep(idx);
              const surface = document.getElementById('suite-tool-engine-surface');
              if (surface) {
                const y =
                  idx === 0
                    ? surface.offsetTop - 80
                    : idx === 1
                      ? surface.offsetTop + Math.min(260, surface.scrollHeight * 0.35)
                      : surface.offsetTop + Math.min(540, surface.scrollHeight * 0.65);
                window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
              }
            }}
            lang={lang}
          />
        </div>

        {/* Interactive Engine Surface */}
        <div
          id="suite-tool-engine-surface"
          className="mt-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)] sm:mt-4 sm:p-6"
        >
          <h2 className="sr-only">
            {lang === 'hi' ? `${activeTool.title.hi} — इंटरैक्टिव कार्यक्षेत्र` : `${activeTool.title.en} — Interactive Workspace`}
          </h2>
          {renderToolEngine()}
        </div>

        {/* Quick Switcher to Other Tools in the Same Section */}
        {siblingTools.length > 0 && (
          <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
            <p className="mb-2.5 text-xs font-bold text-[var(--text-secondary)]">
              {lang === 'hi'
                ? `अनुभाग ${sectionMeta.number} के अन्य संबंधित टूल्स (${sectionMeta.title.hi})`
                : `More Tools in Section ${sectionMeta.number} (${sectionMeta.title.en})`}
            </p>
            <div className="flex flex-wrap gap-2">
              {siblingTools.map((sib) => (
                <a
                  key={sib.id}
                  href={getSuiteToolHref(sib.slug)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      handleLaunchTool(sib);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  <span className="font-mono-tabular text-[10px] font-bold text-[var(--accent-heritage)]">
                    {sib.format}
                  </span>
                  <span>{sib.title[lang]}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER FULL 12-SECTION, 67-TOOL SERVICE DIRECTORY VIEW
  // =========================================================================
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 sm:px-7 lg:px-10">
      {/* 1. Active FD Order Announcement Strip (Theme-Consistent) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/70 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 font-mono-tabular text-[10px] font-extrabold text-slate-950">
            <Sparkles className="h-3 w-3" aria-hidden="true" /> FD ORDER UPDATE
          </span>
          <span className="font-semibold">
            {lang === 'hi'
              ? '3% महंगाई भत्ता वृद्धि (60% से 63%) एरियर शीट्स एवं IFMS 3.0 ऑडिट टूल्स सक्रिय'
              : '3% Dearness Allowance Hike (60% to 63%) Arrear Sheets Active'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenSuiteTool('da-arrear-calculator-60-to-63')}
            className="font-bold text-[var(--accent-primary)] underline-offset-2 hover:underline"
          >
            {lang === 'hi' ? '60→63% कैलकुलेटर खोलें' : 'Open 60→63% Calc'}
          </button>
          <span aria-hidden="true">·</span>
          <a
            href="#section-arrear"
            onClick={(e) => {
              e.preventDefault();
              jumpToSection('arrear');
            }}
            className="font-semibold text-amber-900 hover:underline dark:text-amber-200"
          >
            #section-arrear →
          </a>
        </div>
      </div>

      {/* 2. Hero Panel (Left: Search + Chips | Right: Dark Emerald-Navy DA Telemetry Card) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Hero Column */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] font-bold tracking-wide text-[var(--accent-primary)]">
                SHALASAHAYAK.IN · RAJASTHAN SCHOOL & GOVT UTILITY PORTAL · IFMS 3.0 & RSR
              </span>
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> {lang === 'hi' ? 'मुख्य केंद्र' : 'Main Hub'}
              </button>
            </div>

            <h1 className="mt-2 text-xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {lang === 'hi'
                ? `${SUITE_TOOLS.length} विशिष्ट राजस्थान विद्यालय व राजकीय कर्मचारी वेतन, एरियर, ऑडिट एवं शिविरा टूल्स`
                : `${SUITE_TOOLS.length} Unique Rajasthan School & Govt Employee Salary, Arrear, Fixation, Audit & Shivira Tools`}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {lang === 'hi'
                ? '7वां व 8वां वेतन आयोग, IFMS 3.0, RSR 1951, MACP (9/18/27), GA-55 आयकर, शिविरा पंचांग 2026–27, कृतिदेव कन्वर्टर एवं <100KB PDF टूल्स — 100% ब्राउज़र-आधारित।'
                : 'Zero-backend bilingual utility suite covering 7th/8th CPC (L-1 to L-24), 63% DA arrears, MACP 9/18/27, IFMS 3.0 audits, Excel/PDF/Word templates, Shivira Panchang 2026–27, Krutidev & PDF tools.'}
            </p>

            {/* Instant Search Input across all unique utilities */}
            <div className="relative mt-4">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPageNum(1);
                }}
                placeholder={
                  lang === 'hi'
                    ? `सभी ${SUITE_TOOLS.length} टूल्स खोजें — जैसे 63% DA, MACP, GA-55, RGHS, IFMS Audit, Krutidev, PDF...`
                    : `Search all ${SUITE_TOOLS.length} utilities & guides — e.g. DA 63%, MACP, GA-55, RGHS, IFMS Audit, Krutidev, PDF...`
                }
                className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-10 pr-10 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* 9 Quick-Filter Chips */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {QUICK_FILTER_CHIPS.map((chip) => {
                const active = searchQuery.toLowerCase() === chip.query.toLowerCase();
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => {
                      setSelectedSection('all');
                      setSearchQuery(active ? '' : chip.query);
                      setPageNum(1);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Metric Bar */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-4">
            {[
              { value: String(SUITE_SECTIONS.length), label: lang === 'hi' ? 'कर्मचारी अनुभाग' : 'Employee Sections' },
              { value: String(SUITE_TOOLS.length), label: lang === 'hi' ? 'विशिष्ट टूल्स व पैक' : 'Unique Tools & Packs' },
              { value: String(SUITE_TOOLS.filter((t) => t.sectionId === 'blogs').length), label: lang === 'hi' ? 'ब्लॉग व योजना गाइड' : 'Blog & Scheme Guides' },
              { value: '63%', label: lang === 'hi' ? 'सक्रिय डीए दर' : 'Active DA Rate' },
            ].map((m) => (
              <div key={m.label} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
                <p className="font-mono-tabular text-lg font-extrabold text-[var(--accent-primary)]">{m.value}</p>
                <p className="text-[11px] font-medium text-[var(--text-muted)]">{m.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Hero Column: Dark .desk-banner DA Revision Telemetry Card */}
        <div className="desk-banner flex flex-col justify-between rounded-2xl p-5 text-white shadow-md sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--banner-title)]">
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
                {lang === 'hi' ? 'राजस्थान डीए वृद्धि प्रगति (50% → 63%)' : 'Rajasthan DA Progression (50% → 63%)'}
              </span>
              <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[var(--banner-title)]">
                63% ACTIVE
              </span>
            </div>

            {/* Compact DA Revision Bar Chart (50 -> 53 -> 55 -> 58 -> 60 -> 63) */}
            <div className="mt-4 grid grid-cols-6 items-end gap-2 rounded-xl bg-slate-950/35 p-3.5 ring-1 ring-white/10">
              {DA_PROGRESSION_HISTORY.map((step) => {
                const heightPct = Math.round(((step.rate - 42) / 24) * 100);
                const isLatest = step.rate === 63;
                return (
                  <div key={step.effectiveFrom} className="flex flex-col items-center">
                    <span
                      className={`font-mono-tabular text-[11px] font-bold ${
                        isLatest ? 'text-[var(--banner-title)]' : 'text-white/85'
                      }`}
                    >
                      {step.rate}%
                    </span>
                    <div className="mt-1 flex h-20 w-full items-end justify-center">
                      <div
                        style={{ height: `${Math.max(25, Math.min(100, heightPct))}%` }}
                        className={`w-full max-w-[30px] rounded-t-md transition-all ${
                          isLatest ? 'bg-[var(--banner-title)]' : 'bg-emerald-400/75'
                        }`}
                      />
                    </div>
                    <span className="mt-1.5 text-[9px] text-white/70">{step.label.split(' ')[0]}</span>
                  </div>
                );
              })}
            </div>

            {/* 3 Key Statutory Badges */}
            <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white/10 px-2 py-2.5 ring-1 ring-white/10">
                <p className="font-mono-tabular text-xs font-bold text-[var(--banner-title)]">9·18·27 Yrs</p>
                <p className="text-[10px] text-white/80">Levels L-1 to L-24</p>
              </div>
              <div className="rounded-xl bg-white/10 px-2 py-2.5 ring-1 ring-white/10">
                <p className="font-mono-tabular text-xs font-bold text-emerald-300">XLSX·PDF·DOC</p>
                <p className="text-[10px] text-white/80">Client Export</p>
              </div>
              <div className="rounded-xl bg-white/10 px-2 py-2.5 ring-1 ring-white/10">
                <p className="font-mono-tabular text-xs font-bold text-sky-300">Shivira 26–27</p>
                <p className="text-[10px] text-white/80">12-Month Portal</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenSuiteTool('da-arrear-calculator-60-to-63')}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-3 text-xs font-extrabold text-slate-950 transition-opacity hover:opacity-95"
            >
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'DA 60→63% एरियर कैलकुलेटर' : 'DA 60→63% Arrear Calc'}</span>
            </button>
            <button
              type="button"
              onClick={() => directoryRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'सेवा निर्देशिका' : 'Directory'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. Pinned Quick Access Strip (localStorage persisted) */}
      {pinnedTools.length > 0 && (
        <section className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-heritage)]">
              <Pin className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'hi' ? 'पिन किए गए क्विक एक्सेस टूल्स:' : 'Pinned Quick Access:'}
            </span>
            {pinnedTools.map((tool) => (
              <div
                key={tool.id}
                className="inline-flex items-center overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
              >
                <a
                  href={getSuiteToolHref(tool.slug)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      handleLaunchTool(tool);
                    }
                  }}
                  className="px-2.5 py-1 font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                >
                  {tool.title[lang]}
                </a>
                <button
                  type="button"
                  onClick={() => togglePin(tool.id)}
                  aria-label={`Unpin ${tool.title.en}`}
                  className="border-l border-[var(--border-subtle)] px-1.5 py-1 text-[var(--text-muted)] hover:text-rose-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Sticky Category Filter Bar (12 Sections) */}
      <div className="sticky top-[var(--header-height)] z-20 mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-2 shadow-sm backdrop-blur">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setSelectedSection('all');
              setPageNum(1);
            }}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedSection === 'all'
                ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {lang === 'hi'
              ? `सभी ${SUITE_SECTIONS.length} अनुभाग (${SUITE_TOOLS.length})`
              : `All ${SUITE_SECTIONS.length} Sections (${SUITE_TOOLS.length})`}
          </button>
          {SUITE_SECTIONS.map((sec) => {
            const active = selectedSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setSelectedSection(sec.id);
                  setPageNum(1);
                }}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <span className="mr-1 font-mono-tabular opacity-70">{sec.number}</span>
                {sec.shortLabel[lang]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Paginated Overview Service Directory Table (10 / 20 / 50 per page) */}
      <section
        ref={directoryRef}
        id="service-directory-table"
        className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {lang === 'hi'
                ? `संपूर्ण सेवा निर्देशिका तालिका (${filteredTools.length} परिणाम)`
                : `Complete Service Directory Overview (${filteredTools.length} Utilities)`}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {lang === 'hi'
                ? 'किसी भी टूल को तुरंत खोलें, पिन करें या अनुभाग फ़िल्टर करें।'
                : 'Open any tool directly, star-pin to Quick Access, or jump to its categorized section below.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value) as 10 | 20 | 50);
                  setPageNum(1);
                }}
                className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs font-semibold"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </label>
            <button
              type="button"
              onClick={handleExportDirectoryPdf}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF</span>
            </button>
          </div>
        </div>

        {activeFilterMeta && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[var(--text-secondary)]">
              <span
                className={`font-bold ${
                  activeFilterMeta.audience === 'retired'
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {activeFilterMeta.label[lang]}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {lang === 'hi'
                  ? `${matchedSuiteCount} हाइलाइटेड टूल्स`
                  : `${matchedSuiteCount} highlighted tools`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {matchedSuiteCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setOnlyFilterMatches((prev) => !prev);
                    setPageNum(1);
                  }}
                  className={`h-7 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    onlyFilterMatches
                      ? activeFilterMeta.audience === 'retired'
                        ? 'border-amber-600 bg-amber-600 text-white dark:bg-amber-400 dark:text-slate-950'
                        : 'border-emerald-600 bg-emerald-600 text-white dark:bg-emerald-400 dark:text-slate-950'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {onlyFilterMatches
                    ? lang === 'hi'
                      ? 'सभी टूल्स दिखाएँ'
                      : 'Show All Tools'
                    : lang === 'hi'
                      ? `केवल संबंधित (${matchedSuiteCount})`
                      : `Only Matching (${matchedSuiteCount})`}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setServingFilter('all');
                  setOnlyFilterMatches(false);
                }}
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
              >
                {lang === 'hi' ? 'फ़िल्टर हटाएँ' : 'Reset'}
              </button>
            </div>
          </div>
        )}

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
              <tr>
                <th className="py-2.5 pr-2 font-semibold">#</th>
                <th className="px-2 py-2.5 font-semibold">{lang === 'hi' ? 'उपयोगिता / टूल' : 'Utility / Resource'}</th>
                <th className="px-2 py-2.5 font-semibold">{lang === 'hi' ? 'अनुभाग' : 'Section'}</th>
                <th className="px-2 py-2.5 font-semibold">Type</th>
                <th className="py-2.5 pl-2 text-right font-semibold">{lang === 'hi' ? 'क्रियाएँ' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {paginatedTools.map((tool, idx) => {
                const sec = getSuiteSectionById(tool.sectionId);
                const pinned = pinnedIds.includes(tool.id);
                const serial = (safePage - 1) * pageSize + idx + 1;
                const highlighted = isSuiteToolMatched(tool);
                const rowBg = highlighted
                  ? activeFilterMeta?.audience === 'retired'
                    ? 'bg-amber-50/60 hover:bg-amber-50 dark:bg-amber-950/25 dark:hover:bg-amber-950/40'
                    : 'bg-emerald-50/60 hover:bg-emerald-50 dark:bg-emerald-950/25 dark:hover:bg-emerald-950/40'
                  : 'hover:bg-[var(--bg-subtle)]/50';
                return (
                  <tr key={tool.id} className={rowBg}>
                    <td className="py-2.5 pr-2 font-mono-tabular text-[var(--text-muted)]">{serial}</td>
                    <td className="px-2 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tool.topRank && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                            #{tool.topRank}
                          </span>
                        )}
                        <a
                          href={getSuiteToolHref(tool.slug)}
                          onClick={(e) => {
                            if (isPlainLeftClick(e)) {
                              e.preventDefault();
                              handleLaunchTool(tool);
                            }
                          }}
                          className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                        >
                          {tool.title[lang]}
                        </a>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                        {tool.description[lang]}
                      </p>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => jumpToSection(tool.sectionId)}
                        className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
                      >
                        {sec.number} · {sec.shortLabel[lang]}
                      </button>
                    </td>
                    <td className="px-2 py-2.5">
                      <span className={`inline-block rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-bold ${formatBadgeClass(tool.format)}`}>
                        {tool.format}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => togglePin(tool.id)}
                          title={pinned ? 'Unpin' : 'Pin'}
                          aria-label={pinned ? `Unpin ${tool.title.en}` : `Pin ${tool.title.en}`}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                            pinned
                              ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <Star className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
                        </button>
                        <a
                          href={getSuiteToolHref(tool.slug)}
                          onClick={(e) => {
                            if (isPlainLeftClick(e)) {
                              e.preventDefault();
                              handleLaunchTool(tool);
                            }
                          }}
                          className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-2.5 text-[11px] font-bold text-white dark:text-slate-950"
                        >
                          <span>{lang === 'hi' ? 'खोलें' : 'Open'}</span>
                          <ArrowRight className="h-3 w-3" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
          <span className="font-mono-tabular text-[var(--text-muted)]">
            Page {safePage} of {totalPages} ({filteredTools.length} items)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPageNum((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-semibold disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-semibold disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. All 12 Categorized Sections (#section-arrear through #section-other) */}
      <div className="mt-7 space-y-6">
        {visibleSections.map((sec) => {
          const sectionTools = filteredTools.filter((t) => t.sectionId === sec.id);
          return (
            <section
              key={sec.id}
              id={sec.anchorId}
              className="scroll-mt-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary-soft)] font-mono-tabular text-xs font-extrabold text-[var(--accent-primary)]">
                    {sec.number}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                      {sec.title.en}{' '}
                      <span className="font-medium text-[var(--text-muted)]">({sec.title.hi})</span>
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">{sec.subtitle[lang]}</p>
                  </div>
                </div>
                <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tabular text-[11px] font-bold text-[var(--text-secondary)]">
                  {sectionTools.length} {sectionTools.length === 1 ? 'Tool' : 'Tools'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {sectionTools.map((tool) => {
                  const pinned = pinnedIds.includes(tool.id);
                  const highlighted = isSuiteToolMatched(tool);
                  const cardHighlight = highlighted
                    ? activeFilterMeta?.audience === 'retired'
                      ? 'border-amber-500/90 bg-amber-50/40 dark:border-amber-400/80 dark:bg-amber-950/25'
                      : 'border-emerald-500/90 bg-emerald-50/40 dark:border-emerald-400/80 dark:bg-emerald-950/25'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]';
                  return (
                    <div
                      key={tool.id}
                      className={`group flex flex-col justify-between rounded-xl border p-4 transition-all hover:border-[var(--accent-primary)] hover:shadow-sm ${cardHighlight}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-bold ${formatBadgeClass(tool.format)}`}
                            >
                              {tool.format}
                            </span>
                            {tool.topRank && (
                              <span className="rounded-md bg-amber-100 px-1.5 py-0.5 font-mono-tabular text-[10px] font-extrabold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                #{tool.topRank} TOP
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => togglePin(tool.id)}
                            aria-label={pinned ? `Unpin ${tool.title.en}` : `Pin ${tool.title.en}`}
                            className={`rounded-md p-1 transition-colors ${
                              pinned
                                ? 'text-amber-600 dark:text-amber-300'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            <Star className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        <h4 className="mt-2 text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                          {tool.title[lang]}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {tool.description[lang]}
                        </p>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                        <span className="truncate font-mono-tabular text-[10px] text-[var(--text-muted)]">
                          {tool.title[lang === 'en' ? 'hi' : 'en']}
                        </span>
                        <a
                          href={getSuiteToolHref(tool.slug)}
                          onClick={(e) => {
                            if (isPlainLeftClick(e)) {
                              e.preventDefault();
                              handleLaunchTool(tool);
                            }
                          }}
                          className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 py-1 text-[11px] font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
                        >
                          <span>{lang === 'hi' ? 'खोलें' : 'Launch'}</span>
                          <ArrowRight className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
