import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useUserPrefs } from '../context/UserPrefsContext';
import {
  getActiveFilterMeta,
  matchesServingEmployeeFilter,
} from '../data/servingEmployeeFilters';
import {
  getCalculatorTools,
  getFormatTools,
  getSuggestedTools,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import { OFFICIAL_FORM_CATALOG } from '../utils/officialFormPrint';
import type { Language } from '../types/portal';
import { isPlainLeftClick } from '../utils/routes';
import { ContributorsSection } from './ContributorsSection';
import { IconTile } from './IconTile';
import LazyCommentsWidget from './LazyCommentsWidget';
import { PinnedToolsStrip } from './PinnedToolsStrip';
import { RichTileSvg } from './RichColorIcons';

export interface CategoryHubWorkspaceProps {
  hubKind: 'formats-hub' | 'calculators-hub' | 'suggestions-hub';
  lang: Language;
  onBack: () => void;
  onOpenTool: (tool: UnifiedToolItem) => void;
}

const OFFICIAL_FORM_KEYS = new Set(OFFICIAL_FORM_CATALOG.map((f) => `ws:${f.id}`));

export function CategoryHubWorkspace({
  hubKind,
  lang,
  onBack,
  onOpenTool,
}: CategoryHubWorkspaceProps) {
  const isHi = lang === 'hi';
  const { isPinned, togglePin, servingFilter, setServingFilter } = useUserPrefs();
  const [searchQuery, setSearchQuery] = useState('');
  const [formatTab, setFormatTab] = useState<'all' | 'official' | 'orders'>('all');
  const [calcTab, setCalcTab] = useState<'all' | 'salary' | 'tax' | 'service' | 'school'>('all');
  const [onlyFilterMatches, setOnlyFilterMatches] = useState(false);

  const activeFilterMeta = useMemo(() => getActiveFilterMeta(servingFilter), [servingFilter]);

  const allTools = useMemo(() => {
    if (hubKind === 'formats-hub') return getFormatTools();
    if (hubKind === 'calculators-hub') return getCalculatorTools();
    return [];
  }, [hubKind]);

  const isToolMatched = (tool: UnifiedToolItem) =>
    servingFilter !== 'all' &&
    matchesServingEmployeeFilter(servingFilter, {
      href: tool.href,
      title: `${tool.title.en} ${tool.title.hi}`,
      keywords: tool.keywords,
    });

  const baseFilteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchesCalcGroup = (tool: UnifiedToolItem): boolean => {
      if (calcTab === 'all') return true;
      const hay = `${tool.targetId} ${tool.title.en} ${tool.keywords.join(' ')}`.toLowerCase();
      if (calcTab === 'tax') return /(tax|ga-55|10e|89\(1\)|audit|tds)/.test(hay);
      if (calcTab === 'service') return /(macp|acp|probation|pension|gratuity|promotion|leave|ccl|rsr|retirement)/.test(hay);
      if (calcTab === 'school') return /(mdm|rte|age|grade|working days|percent)/.test(hay);
      return /(salary|da |8th|fixation|arrear|hra)/.test(hay);
    };
    return allTools.filter((tool) => {
      if (hubKind === 'formats-hub') {
        if (formatTab === 'official' && !OFFICIAL_FORM_KEYS.has(tool.key)) return false;
        if (formatTab === 'orders' && OFFICIAL_FORM_KEYS.has(tool.key)) return false;
      }
      if (hubKind === 'calculators-hub' && !matchesCalcGroup(tool)) return false;
      if (!q) return true;
      return [tool.title.en, tool.title.hi, tool.shortTitle.en, tool.shortTitle.hi, ...tool.keywords].some(
        (field) => field.toLowerCase().includes(q)
      );
    });
  }, [allTools, calcTab, formatTab, hubKind, searchQuery]);

  const matchedCount = useMemo(() => {
    if (servingFilter === 'all') return 0;
    return baseFilteredTools.filter((tool) =>
      matchesServingEmployeeFilter(servingFilter, {
        href: tool.href,
        title: `${tool.title.en} ${tool.title.hi}`,
        keywords: tool.keywords,
      })
    ).length;
  }, [baseFilteredTools, servingFilter]);

  const filteredTools = useMemo(() => {
    if (servingFilter === 'all') return baseFilteredTools;
    const matched: UnifiedToolItem[] = [];
    const rest: UnifiedToolItem[] = [];
    for (const tool of baseFilteredTools) {
      if (
        matchesServingEmployeeFilter(servingFilter, {
          href: tool.href,
          title: `${tool.title.en} ${tool.title.hi}`,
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

  const relatedTools = useMemo(() => {
    const ownKeys = allTools.map((t) => t.key);
    return getSuggestedTools(ownKeys, 6);
  }, [allTools]);

  const meta =
    hubKind === 'formats-hub'
      ? {
          iconKey: 'file-spreadsheet' as const,
          title: isHi ? 'फ़ॉर्मेट्स एवं राजकीय प्रपत्र' : 'Formats & Official Forms',
          subtitle: isHi
            ? '19 राजकीय PDF प्रपत्र व Excel / PDF / Word दस्तावेज़ पैक'
            : '19 Rajasthan Govt PDF proformas & Excel / PDF / Word document packs',
        }
      : hubKind === 'calculators-hub'
        ? {
            iconKey: 'calculator' as const,
            title: isHi ? 'कैलकुलेटर हब' : 'Calculators Hub',
            subtitle: isHi
              ? '7वां व 8वां वेतन, DA एरियर, GA-55 आयकर, प्रोबेशन, MACP, MDM, आयु व ग्रेड'
              : '7th & 8th CPC Salary, DA Arrear, GA-55 Tax, Probation, MACP, MDM, Age & Exam Grade',
          }
        : {
            iconKey: 'message-square' as const,
            title: isHi ? 'सुझाव एवं योगदानकर्ता शिक्षक' : 'Tool Suggestions & Teacher Contributors',
            subtitle: isHi
              ? 'नए टूल का सुझाव दें, अपने नाम से क्रेडिट पाएँ व शिक्षक योगदानकर्ता ID कार्ड देखें'
              : 'Suggest new tools, get credited by name, and explore Teacher Contributor ID profiles',
          };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 pt-3.5 sm:px-7 sm:pt-6 lg:px-10">
      {/* Compact Header Strip */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5 sm:mb-4 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <a
            href="/"
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onBack();
              }
            }}
            aria-label={isHi ? 'मुख्य पृष्ठ' : 'Back to Home'}
            className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] sm:h-9 sm:w-9"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </a>
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700 sm:h-11 sm:w-11 sm:rounded-2xl">
              <RichTileSvg icon={meta.iconKey} className="h-6 w-6 sm:h-7 sm:w-7" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                {meta.title}
              </h1>
              <p className="hidden truncate text-xs text-[var(--text-muted)] sm:block">{meta.subtitle}</p>
            </div>
          </div>
        </div>

        {hubKind !== 'suggestions-hub' && (
          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isHi ? 'यहाँ खोजें...' : 'Search here...'}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-9 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isHi ? 'साफ़ करें' : 'Clear'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Favourite / Pinned Tools Strip */}
      <div className="mb-5">
        <PinnedToolsStrip lang={lang} onOpenTool={onOpenTool} />
      </div>

      {hubKind === 'suggestions-hub' ? (
        <div className="space-y-8">
          <ContributorsSection lang={lang} />

          <LazyCommentsWidget
            pageKey="workspace:suggestions-hub"
            lang={lang}
            seedComments={[]}
          />

          <section aria-label={isHi ? 'लोकप्रिय टूल्स' : 'Popular Tools'}>
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-xs font-bold tracking-wide text-[var(--text-secondary)]">
                {isHi ? 'लोकप्रिय टूल्स' : 'Popular Tools'}
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
              {relatedTools.map((tool) => (
                <IconTile
                  key={tool.key}
                  label={tool.shortTitle[lang]}
                  icon={tool.icon}
                  tone={tool.tone}
                  href={tool.href}
                  compact
                  pinned={isPinned(tool.key)}
                  onTogglePin={() => togglePin(tool.key)}
                  onClick={() => onOpenTool(tool)}
                />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <>
          {/* Sub-tabs for Formats Hub */}
          {hubKind === 'formats-hub' && (
            <div className="mb-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', hi: `सभी (${allTools.length})`, en: `All (${allTools.length})` },
                  { id: 'official', hi: '19 राजकीय PDF प्रपत्र', en: '19 Official Govt PDFs' },
                  { id: 'orders', hi: 'आदेश, प्रमाण-पत्र व Excel/Word पैक', en: 'Orders, Certs & Excel/Word Packs' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFormatTab(tab.id)}
                  className={`h-8 rounded-xl px-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    formatTab === tab.id
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isHi ? tab.hi : tab.en}
                </button>
              ))}
            </div>
          )}

          {/* Sub-tabs for Calculators Hub */}
          {hubKind === 'calculators-hub' && (
            <div className="mb-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', hi: `सभी (${allTools.length})`, en: `All (${allTools.length})` },
                  { id: 'salary', hi: 'वेतन, DA व HRA', en: 'Salary, DA & HRA' },
                  { id: 'tax', hi: 'आयकर व ऑडिट', en: 'Income Tax & Audit' },
                  { id: 'service', hi: 'सेवा, MACP व पेंशन', en: 'Service, MACP & Pension' },
                  { id: 'school', hi: 'विद्यालय व छात्र', en: 'School & Student' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCalcTab(tab.id)}
                  className={`h-8 rounded-xl px-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    calcTab === tab.id
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isHi ? tab.hi : tab.en}
                </button>
              ))}
            </div>
          )}

          {/* Active Serving / Retired Employee Highlight Banner */}
          {activeFilterMeta && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs">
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
                  {isHi
                    ? `${matchedCount} हाइलाइटेड टूल्स`
                    : `${matchedCount} highlighted tools`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {matchedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setOnlyFilterMatches((prev) => !prev)}
                    className={`h-7 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      onlyFilterMatches
                        ? activeFilterMeta.audience === 'retired'
                          ? 'border-amber-600 bg-amber-600 text-white dark:bg-amber-400 dark:text-slate-950'
                          : 'border-emerald-600 bg-emerald-600 text-white dark:bg-emerald-400 dark:text-slate-950'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    {onlyFilterMatches
                      ? isHi
                        ? 'सभी टूल्स दिखाएँ'
                        : 'Show All Tools'
                      : isHi
                        ? `केवल संबंधित (${matchedCount})`
                        : `Only Matching (${matchedCount})`}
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
                  {isHi ? 'फ़िल्टर हटाएँ' : 'Reset'}
                </button>
              </div>
            </div>
          )}

          {/* Icon-First Tools Grid */}
          {filteredTools.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10 text-center text-sm text-[var(--text-muted)]">
              {isHi ? 'इस खोज के लिए कोई टूल नहीं मिला।' : 'No matching tools found.'}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
              {filteredTools.map((tool) => {
                const highlighted = isToolMatched(tool);
                const highlightRing = highlighted
                  ? activeFilterMeta?.audience === 'retired'
                    ? 'rounded-2xl ring-2 ring-amber-500/80 dark:ring-amber-400/80'
                    : 'rounded-2xl ring-2 ring-emerald-500/80 dark:ring-emerald-400/80'
                  : '';
                return (
                  <div key={tool.key} className={highlightRing}>
                    <IconTile
                      label={tool.shortTitle[lang]}
                      icon={tool.icon}
                      tone={tool.tone}
                      href={tool.href}
                      compact
                      ariaLabel={tool.title[lang]}
                      pinned={isPinned(tool.key)}
                      onTogglePin={() => togglePin(tool.key)}
                      pinAriaLabel={
                        isPinned(tool.key)
                          ? isHi
                            ? 'अनपिन करें'
                            : 'Unpin'
                          : isHi
                            ? 'पिन करें'
                            : 'Pin'
                      }
                      onClick={() => onOpenTool(tool)}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Related Tools from Other Desks */}
          {relatedTools.length > 0 && (
            <section
              aria-label={isHi ? 'अन्य संबंधित टूल्स' : 'Related Tools from Other Desks'}
              className="mt-8"
            >
              <h2 className="mb-3 text-xs font-bold tracking-wide text-[var(--text-secondary)]">
                {isHi ? 'अन्य संबंधित टूल्स' : 'Related Tools from Other Desks'}
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {relatedTools.map((tool) => (
                  <IconTile
                    key={tool.key}
                    label={tool.shortTitle[lang]}
                    icon={tool.icon}
                    tone={tool.tone}
                    href={tool.href}
                    compact
                    pinned={isPinned(tool.key)}
                    onTogglePin={() => togglePin(tool.key)}
                    onClick={() => onOpenTool(tool)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
