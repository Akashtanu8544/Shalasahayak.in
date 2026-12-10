import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calculator,
  Database,
  FileText,
  Languages,
  Layers,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import { CIRCULARS, GUIDES } from '../../data/circularsAndGuides';
import { SUITE_TOOLS } from '../../data/employeeSuiteCatalog';
import { UI_COPY } from '../../data/i18n';
import { QUICK_PORTALS } from '../../data/portalsAndTools';
import { SUBDOMAINS } from '../../data/subdomains';
import type {
  CalculatorId,
  CircularItem,
  GuideItem,
  Language,
  SubdomainId,
  ThemeMode,
  WorkspaceToolId,
} from '../../types/portal';
import {
  getCalculatorHref,
  getCircularHref,
  getGuideHref,
  getSubdomainHref,
  getSuiteToolHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { BRAND_LOGO_PATH } from '../../utils/siteManifest';

export interface HeaderProps {
  lang: Language;
  theme: ThemeMode;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onOpenCircular: (item: CircularItem) => void;
  onOpenGuide: (item: GuideItem) => void;
  /** Optional subdomain context label (e.g. 'peeo.shalasahayak.in' or 'exam.shalasahayak.in') */
  activeSubdomainHost?: string;
  /** Optional initial query populated from URL /?q= SearchAction */
  initialSearchQuery?: string;
}

/**
 * Shared modular Header component designed to be imported across the main portal
 * and all future ShalaSahayak subdomains (peeo, exam, office, teacher, tools, etc.).
 */
export function Header({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onOpenCircular,
  onOpenGuide,
  activeSubdomainHost,
  initialSearchQuery = '',
}: HeaderProps) {
  const copy = UI_COPY[lang];
  const { employees, students } = useSchoolData();
  const dbTotal = employees.length + students.length;
  const [query, setQuery] = useState(initialSearchQuery);
  const [isOpen, setIsOpen] = useState(Boolean(initialSearchQuery));
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialSearchQuery) {
      setQuery(initialSearchQuery);
      setIsOpen(true);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setMobileSearchOpen(true);
        setTimeout(() => inputRef.current?.focus(), 20);
        setIsOpen(true);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
        setMobileSearchOpen(false);
        inputRef.current?.blur();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalizedQuery) {
      return { suiteTools: [], subdomains: [], portals: [], circulars: [], guides: [], total: 0 };
    }

    const matches = (fields: (string | undefined)[]) =>
      fields.some((f) => f && f.toLowerCase().includes(normalizedQuery));

    const suiteTools = SUITE_TOOLS.filter((t) =>
      matches([t.title.en, t.title.hi, t.description.en, t.description.hi, t.slug, t.format, ...t.keywords])
    ).slice(0, 8);

    const subdomains = SUBDOMAINS.filter(
      (s) =>
        s.id !== 'main' &&
        matches([s.title.en, s.title.hi, s.navLabel.en, s.navLabel.hi, s.host, ...s.keywords])
    ).slice(0, 4);

    const portals = QUICK_PORTALS.filter((p) =>
      matches([p.name.en, p.name.hi, p.subtitle.en, p.subtitle.hi, p.hostDisplay, ...p.keywords])
    ).slice(0, 6);

    const circulars = CIRCULARS.filter((c) =>
      matches([c.title.en, c.title.hi, c.orderNo, c.department.en, c.department.hi, ...c.keywords])
    ).slice(0, 4);

    const guides = GUIDES.filter((g) =>
      matches([g.title.en, g.title.hi, ...g.keywords])
    ).slice(0, 4);

    return {
      suiteTools,
      subdomains,
      portals,
      circulars,
      guides,
      total: suiteTools.length + subdomains.length + portals.length + circulars.length + guides.length,
    };
  }, [normalizedQuery]);

  const clearAndClose = () => {
    setQuery('');
    setIsOpen(false);
    setMobileSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b453c] text-white shadow-xs">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-[var(--banner-title)] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        {copy.skipToContent}
      </a>

      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-7 lg:px-10">
        <div className="grid min-h-[60px] grid-cols-[1fr_auto_1fr] items-center gap-2 py-2 sm:gap-4">
          {/* Left Zone: Instant Search (desktop input / mobile toggle button) */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setTimeout(() => inputRef.current?.focus(), 30);
              }}
              aria-label={copy.searchAriaLabel}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 md:hidden"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <div
              ref={containerRef}
              className={`${
                mobileSearchOpen
                  ? 'fixed inset-x-4 top-[64px] z-50 md:static md:inset-auto'
                  : 'hidden md:block'
              } relative w-full md:max-w-xs lg:max-w-sm`}
            >
              <div className="relative flex items-center">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 h-4 w-4 text-emerald-100/80"
                />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onFocus={() => setIsOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setIsOpen(true);
                  }}
                  placeholder={copy.searchPlaceholder}
                  aria-label={copy.searchAriaLabel}
                  className="h-9 w-full rounded-xl border border-white/20 bg-[#08352e] pl-9 pr-11 text-sm text-white placeholder:text-emerald-100/70 shadow-sm transition-colors focus:border-[var(--banner-title)] focus:bg-[#072b25] focus:outline-none md:bg-white/10 md:shadow-none md:focus:bg-white/15"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    aria-label={copy.searchClear}
                    className="absolute right-2 flex h-7 w-7 items-center justify-center rounded text-emerald-100 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 hidden rounded border border-white/20 px-1.5 py-0.5 font-mono-tabular text-[11px] text-emerald-100/80 sm:inline-block"
                  >
                    /
                  </span>
                )}
              </div>

              {isOpen && normalizedQuery.length > 0 && (
                <div
                  role="region"
                  aria-label={copy.searchResultsHeading}
                  className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xl"
                >
                  {results.total === 0 ? (
                    <div className="px-4 py-6 text-center">
                      <p className="text-sm font-medium">{copy.searchEmptyTitle}</p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.searchEmptyHint}</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--border-subtle)] py-1">
                      {results.suiteTools.length > 0 && (
                        <div className="px-2 py-2">
                          <p className="px-2 pb-1 text-xs font-medium text-[var(--text-muted)]">
                            {lang === 'hi' ? '67+ कर्मचारी व विद्यालय यूटिलिटी' : '67+ Employee & School Utilities'}
                          </p>
                          {results.suiteTools.map((tool) => (
                            <a
                              key={tool.id}
                              href={getSuiteToolHref(tool.slug)}
                              onClick={(e) => {
                                if (isPlainLeftClick(e)) {
                                  e.preventDefault();
                                  onOpenSuiteTool(tool.slug);
                                  clearAndClose();
                                }
                              }}
                              className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)]"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">{tool.title[lang]}</p>
                                <p className="truncate text-xs text-[var(--text-muted)]">
                                  {tool.description[lang]}
                                </p>
                              </div>
                              <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[var(--accent-primary)]">
                                {tool.format}
                              </span>
                            </a>
                          ))}
                        </div>
                      )}

                      {results.portals.length > 0 && (
                        <div className="px-2 py-2">
                          <p className="px-2 pb-1 text-xs font-medium text-[var(--text-muted)]">
                            {copy.catPortalsAndTools}
                          </p>
                          {results.portals.map((item) => {
                            if (item.type === 'external' && item.url) {
                              return (
                                <a
                                  key={item.id}
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={clearAndClose}
                                  className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 hover:bg-[var(--bg-subtle)]"
                                >
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">{item.name[lang]}</p>
                                    <p className="truncate font-mono-tabular text-xs text-[var(--text-muted)]">
                                      {item.hostDisplay}
                                    </p>
                                  </div>
                                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent-heritage)]" />
                                </a>
                              );
                            }
                            const internalHref =
                              item.type === 'workspace' && item.workspaceId
                                ? getWorkspaceHref(item.workspaceId)
                                : item.toolId
                                  ? getCalculatorHref(item.toolId)
                                  : '/';
                            return (
                              <a
                                key={item.id}
                                href={internalHref}
                                onClick={(e) => {
                                  if (isPlainLeftClick(e)) {
                                    e.preventDefault();
                                    if (item.type === 'workspace' && item.workspaceId) {
                                      onOpenWorkspace(item.workspaceId);
                                    } else if (item.toolId) {
                                      onOpenCalculator(item.toolId);
                                    }
                                    clearAndClose();
                                  }
                                }}
                                className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)]"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold">{item.name[lang]}</p>
                                  <p className="truncate text-xs text-[var(--text-muted)]">
                                    {item.subtitle[lang]}
                                  </p>
                                </div>
                                {item.type === 'workspace' ? (
                                  <Layers className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                                ) : (
                                  <Calculator className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                                )}
                              </a>
                            );
                          })}
                        </div>
                      )}

                      {results.subdomains.length > 0 && (
                        <div className="px-2 py-2">
                          <p className="px-2 pb-1 text-xs font-medium text-[var(--text-muted)]">
                            {copy.catSubdomains}
                          </p>
                          {results.subdomains.map((desk) => (
                            <a
                              key={desk.id}
                              href={getSubdomainHref(desk.id)}
                              onClick={(e) => {
                                if (isPlainLeftClick(e)) {
                                  e.preventDefault();
                                  onSelectSubdomain(desk.id);
                                  clearAndClose();
                                }
                              }}
                              className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)]"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">{desk.title[lang]}</p>
                                <p className="truncate font-mono-tabular text-xs text-[var(--text-muted)]">
                                  {desk.host}
                                </p>
                              </div>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                            </a>
                          ))}
                        </div>
                      )}

                      {results.circulars.length > 0 && (
                        <div className="px-2 py-2">
                          <p className="px-2 pb-1 text-xs font-medium text-[var(--text-muted)]">
                            {copy.catCirculars}
                          </p>
                          {results.circulars.map((circ) => (
                            <a
                              key={circ.id}
                              href={getCircularHref(circ.id)}
                              onClick={(e) => {
                                if (isPlainLeftClick(e)) {
                                  e.preventDefault();
                                  onOpenCircular(circ);
                                  clearAndClose();
                                }
                              }}
                              className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)]"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{circ.title[lang]}</p>
                                <p className="truncate font-mono-tabular text-xs text-[var(--text-muted)]">
                                  {circ.orderNo}
                                </p>
                              </div>
                              <FileText className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                            </a>
                          ))}
                        </div>
                      )}

                      {results.guides.length > 0 && (
                        <div className="px-2 py-2">
                          <p className="px-2 pb-1 text-xs font-medium text-[var(--text-muted)]">
                            {copy.catGuides}
                          </p>
                          {results.guides.map((guide) => (
                            <a
                              key={guide.id}
                              href={getGuideHref(guide.slug)}
                              onClick={(e) => {
                                if (isPlainLeftClick(e)) {
                                  e.preventDefault();
                                  onOpenGuide(guide);
                                  clearAndClose();
                                }
                              }}
                              className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)]"
                            >
                              <p className="truncate text-sm font-medium">{guide.title[lang]}</p>
                              <FileText className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Center Zone: Centered Official Logo + ShalaSahayak Brand Name */}
          <a
            href="/"
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onSelectSubdomain('main');
              }
            }}
            className="flex shrink-0 items-center justify-center gap-2.5 justify-self-center whitespace-nowrap transition-opacity hover:opacity-90"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm ring-1 ring-white/30">
              <img
                src={BRAND_LOGO_PATH}
                alt={copy.brandName}
                width={36}
                height={36}
                decoding="async"
                className="h-full w-full object-contain"
              />
            </span>
            <div className="text-left leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-white sm:text-lg">
                {copy.brandName}
              </span>
              <span className="hidden text-[10px] font-semibold tracking-wider text-emerald-200/90 uppercase sm:block">
                {activeSubdomainHost || (lang === 'hi' ? 'शाला सहायक · राजस्थान' : 'School Assistant')}
              </span>
            </div>
          </a>

          {/* Right Zone: Local DB + Language & Theme Toggles */}
          <div className="flex shrink-0 items-center justify-end gap-1.5">
            <a
              href={getWorkspaceHref('data-hub')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenWorkspace('data-hub');
                }
              }}
              aria-label={lang === 'hi' ? 'लोकल डेटाबेस हब' : 'Open Local Data Hub'}
              title={lang === 'hi' ? 'लोकल डेटाबेस हब' : 'Local Data Hub (Excel / CSV Parser)'}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-[#f6c445]/45 bg-[#f6c445]/15 px-2.5 text-xs font-semibold text-[#f6c445] whitespace-nowrap shrink-0 transition-colors hover:bg-[#f6c445]/25"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{lang === 'hi' ? 'डेटा' : 'DB'}</span>
              {dbTotal > 0 && (
                <span className="rounded bg-[#f6c445] px-1 font-mono-tabular text-[10px] font-bold text-slate-950">
                  {dbTotal}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={copy.langSwitchAria}
              title={copy.langSwitchAria}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/20"
            >
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'HI' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? copy.themeToLightAria : copy.themeToDarkAria}
              title={theme === 'dark' ? copy.themeToLightAria : copy.themeToDarkAria}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
