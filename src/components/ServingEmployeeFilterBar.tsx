import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  UserCheck,
  X,
} from 'lucide-react';
import { useUserPrefs } from '../context/UserPrefsContext';
import {
  getActiveFilterMeta,
  getFilterAudience,
  matchesServingEmployeeFilter,
  RETIRED_ONLY_GROUPS,
  SERVING_ONLY_GROUPS,
  type ServingEmployeeFilterId,
} from '../data/servingEmployeeFilters';
import type { Language } from '../types/portal';
import { getRoutePath, isPlainLeftClick, type AppRoute } from '../utils/routes';

interface ServingEmployeeFilterBarProps {
  route: AppRoute;
  lang: Language;
  onNavigatePath: (path: string) => void;
}

export function ServingEmployeeFilterBar({
  route,
  lang,
  onNavigatePath,
}: ServingEmployeeFilterBarProps) {
  const isHi = lang === 'hi';
  const { servingFilter, setServingFilter } = useUserPrefs();
  const [shelfExpanded, setShelfExpanded] = useState<boolean>(servingFilter !== 'all');

  const currentPath = useMemo(() => getRoutePath(route), [route]);
  const activeAudience = useMemo(() => getFilterAudience(servingFilter), [servingFilter]);
  const activeMeta = useMemo(() => getActiveFilterMeta(servingFilter), [servingFilter]);

  const isCurrentPageMatched = useMemo(() => {
    if (servingFilter === 'all') return false;
    return matchesServingEmployeeFilter(servingFilter, { href: currentPath });
  }, [servingFilter, currentPath]);

  // Auto-open spotlight shelf whenever user selects a specific employee filter
  useEffect(() => {
    if (servingFilter === 'all') {
      setShelfExpanded(false);
    }
  }, [servingFilter]);

  if (route.kind === 'legal' || route.kind === 'not-found') {
    return null;
  }

  const handleSelectFilter = (next: ServingEmployeeFilterId) => {
    if (next === 'all') {
      setServingFilter('all');
      setShelfExpanded(false);
      return;
    }
    if (next === servingFilter) {
      setShelfExpanded((prev) => !prev);
      return;
    }
    setServingFilter(next);
    setShelfExpanded(true);
  };

  const isRetiredMode = activeAudience === 'retired';
  const topicGroups = isRetiredMode ? RETIRED_ONLY_GROUPS : SERVING_ONLY_GROUPS;

  return (
    <section
      aria-label={
        isHi
          ? 'सेवारत एवं सेवानिवृत्त कर्मचारी क्विक फ़िल्टर बार'
          : 'Serving and Retired Employee Quick Filter Bar'
      }
      className="no-print border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95"
    >
      <div className="mx-auto w-full max-w-[1440px] px-3 py-1.5 sm:px-7 sm:py-2 lg:px-10">
        {/* Row 1: Audience Segmented Switcher + Contextual Topic Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5 sm:gap-2">
            {/* Segmented Audience Control: All | Serving | Retired */}
            <div
              role="group"
              aria-label={isHi ? 'कर्मचारी श्रेणी' : 'Employee Category'}
              className="inline-flex shrink-0 items-center gap-0.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
            >
              <button
                type="button"
                onClick={() => handleSelectFilter('all')}
                aria-pressed={servingFilter === 'all'}
                className={`inline-flex h-7 items-center rounded-lg px-2 text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-primary)] sm:px-2.5 sm:text-xs ${
                  servingFilter === 'all'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isHi ? 'सभी' : 'All'}
              </button>

              <button
                type="button"
                onClick={() => handleSelectFilter('serving-all')}
                aria-pressed={activeAudience === 'serving'}
                className={`inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                  activeAudience === 'serving'
                    ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950'
                    : 'text-[var(--text-secondary)] hover:text-emerald-700 dark:hover:text-emerald-400'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">{isHi ? 'सेवारत' : 'Serving'}</span>
                <span className="hidden sm:inline">{isHi ? 'सेवारत कर्मचारी' : 'Serving Employee'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectFilter('retired-all')}
                aria-pressed={activeAudience === 'retired'}
                className={`inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-600 sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                  activeAudience === 'retired'
                    ? 'bg-amber-700 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-[var(--text-secondary)] hover:text-amber-700 dark:hover:text-amber-400'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">{isHi ? 'सेवानिवृत्त' : 'Retired'}</span>
                <span className="hidden sm:inline">{isHi ? 'सेवानिवृत्त कर्मचारी' : 'Retired Employee'}</span>
              </button>
            </div>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px shrink-0 bg-[var(--border-subtle)] sm:inline-block"
            />

            {/* Contextual Topic Filter Buttons */}
            <div
              role="group"
              aria-label={
                isRetiredMode
                  ? isHi
                    ? 'सेवानिवृत्त कर्मचारी फ़िल्टर'
                    : 'Retired Employee Filters'
                  : isHi
                    ? 'सेवारत कर्मचारी फ़िल्टर'
                    : 'Serving Employee Filters'
              }
              className="flex items-center gap-1 sm:gap-1.5"
            >
              {topicGroups.map((group) => {
                const isActive = servingFilter === group.id;
                const activeClasses = isRetiredMode
                  ? 'border-amber-600 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-950/60 dark:text-amber-200'
                  : 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200';
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => handleSelectFilter(group.id)}
                    aria-pressed={isActive}
                    className={`inline-flex h-7 items-center rounded-lg border px-2 text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-primary)] sm:px-2.5 sm:text-xs ${
                      isActive
                        ? activeClasses
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {group.shortLabel[lang]}
                  </button>
                );
              })}

              {/* Quick direct retired shortcut when viewing 'all' (desktop only — mobile already has Retired right next to it) */}
              {servingFilter === 'all' && (
                <button
                  type="button"
                  onClick={() => handleSelectFilter('retired-pension')}
                  className="hidden h-7 items-center rounded-lg border border-amber-300/80 bg-amber-50/70 px-2.5 text-xs font-semibold text-amber-900 whitespace-nowrap shrink-0 transition-colors hover:border-amber-500 hover:bg-amber-100/80 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:border-amber-500 sm:inline-flex"
                >
                  {isHi ? 'पेंशन, DR व जीवन प्रमाण' : 'Pension, DR & Life Cert'}
                </button>
              )}
            </div>
          </div>

          {/* Right Status + Shelf Toggle + Reset */}
          {activeMeta && (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {isCurrentPageMatched && (
                <span className="hidden text-xs font-medium text-emerald-700 dark:text-emerald-400 md:inline">
                  {isHi ? 'वर्तमान पृष्ठ संबंधित है' : 'Current tool matches'}
                </span>
              )}

              <button
                type="button"
                onClick={() => setShelfExpanded((prev) => !prev)}
                aria-expanded={shelfExpanded}
                className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11.5px] font-semibold text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors hover:border-[var(--accent-primary)] sm:px-2.5 sm:text-xs"
              >
                <span className="sm:hidden">
                  {shelfExpanded ? (isHi ? 'छुपाएँ' : 'Hide') : isHi ? 'संसाधन' : 'Resources'}
                </span>
                <span className="hidden sm:inline">
                  {shelfExpanded
                    ? isHi
                      ? 'त्वरित सूची छुपाएँ'
                      : 'Hide Resources'
                    : isHi
                      ? 'संबंधित संसाधन देखें'
                      : 'View Resources'}
                </span>
                {shelfExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSelectFilter('all')}
                aria-label={isHi ? 'फ़िल्टर हटाएँ' : 'Clear employee filter'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] transition-colors hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Row 2: Expandable Highlighted Resources Shelf */}
        {activeMeta && shelfExpanded && (
          <div className="mt-2 border-t border-[var(--border-subtle)] pt-2.5 pb-1 sm:mt-2.5 sm:pt-3">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 sm:mb-2.5">
              <div className="min-w-0">
                <p
                  className={`text-xs font-bold ${
                    activeMeta.audience === 'retired'
                      ? 'text-amber-800 dark:text-amber-300'
                      : 'text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  {activeMeta.label[lang]}
                </p>
                <p className="mt-0.5 hidden text-xs text-[var(--text-muted)] sm:block">
                  {activeMeta.summary[lang]}
                </p>
              </div>
              <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap shrink-0 sm:text-xs">
                {isHi
                  ? `${activeMeta.quickResources.length} प्रमुख संसाधन`
                  : `${activeMeta.quickResources.length} highlighted`}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {activeMeta.quickResources.map((res) => {
                const isCurrent = res.href === currentPath;
                const highlightBorder = isCurrent
                  ? activeMeta.audience === 'retired'
                    ? 'border-amber-500 bg-amber-50/70 dark:border-amber-400 dark:bg-amber-950/35'
                    : 'border-emerald-500 bg-emerald-50/70 dark:border-emerald-400 dark:bg-emerald-950/35'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)]';
                return (
                  <a
                    key={res.id}
                    href={res.href}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onNavigatePath(res.href);
                      }
                    }}
                    className={`group flex items-start justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${highlightBorder}`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                        <span>{res.kindLabel[lang]}</span>
                        {isCurrent && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                activeMeta.audience === 'retired'
                                  ? 'font-semibold text-amber-700 dark:text-amber-300'
                                  : 'font-semibold text-emerald-700 dark:text-emerald-300'
                              }
                            >
                              {isHi ? 'वर्तमान पृष्ठ' : 'Current'}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                        {res.title[lang]}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                        {res.subtitle[lang]}
                      </p>
                    </div>
                    <ChevronRight
                      className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
