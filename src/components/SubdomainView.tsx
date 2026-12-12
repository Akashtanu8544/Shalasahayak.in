import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  FileDown,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useUserPrefs } from '../context/UserPrefsContext';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { formatDateLocalized } from '../data/i18n';
import {
  getActiveFilterMeta,
  matchesServingEmployeeFilter,
} from '../data/servingEmployeeFilters';
import { SUBDOMAINS } from '../data/subdomains';
import {
  getRelatedToolsFromOtherDesks,
  getToolsForDesk,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import type {
  CalculatorId,
  CircularItem,
  GuideItem,
  Language,
  SubdomainConfig,
  SubdomainId,
  TileIconKey,
  TileTone,
  WorkspaceToolId,
} from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getCalculatorHref,
  getCircularHref,
  getGuideHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';
import { IconTile } from './IconTile';
import { PinnedToolsStrip } from './PinnedToolsStrip';
import { RichTileSvg } from './RichColorIcons';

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

interface DeskDisplayTile {
  id: string;
  pinKey?: string;
  label: string;
  ariaLabel: string;
  icon: TileIconKey;
  tone: TileTone;
  href?: string;
  external?: boolean;
  keywords: string[];
  onClick?: () => void;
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
  const isHi = lang === 'hi';
  const { isPinned, togglePin, servingFilter, setServingFilter } = useUserPrefs();
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFilterMatches, setOnlyFilterMatches] = useState(false);

  const activeFilterMeta = useMemo(() => getActiveFilterMeta(servingFilter), [servingFilter]);

  const openUnifiedTool = (tool: UnifiedToolItem) => {
    if (tool.kind === 'workspace') {
      onOpenWorkspace(tool.targetId as WorkspaceToolId);
    } else if (tool.kind === 'suite') {
      onOpenSuiteTool(tool.targetId);
    } else {
      onOpenCalculator(tool.targetId as CalculatorId);
    }
  };

  // Unified list of ALL tools belonging to this desk (core workspaces + 19 official forms + calculators + 67 suite + desk external/guide workflows)
  const allDeskTiles = useMemo<DeskDisplayTile[]>(() => {
    const unified = getToolsForDesk(subdomain.id);
    const seenHref = new Set<string>();
    const list: DeskDisplayTile[] = [];

    for (const tool of unified) {
      seenHref.add(tool.href);
      list.push({
        id: tool.key,
        pinKey: tool.key,
        label: tool.shortTitle[lang],
        ariaLabel: tool.title[lang],
        icon: tool.icon,
        tone: tool.tone,
        href: tool.href,
        keywords: [tool.title.en, tool.title.hi, tool.shortTitle.en, tool.shortTitle.hi, ...tool.keywords],
        onClick: () => openUnifiedTool(tool),
      });
    }

    // Include any additional desk-specific workflows (e.g., external portals, blogs-hub, videos-hub, direct guides) not already present
    for (const wf of subdomain.workflows) {
      let href: string | undefined;
      let pinKey: string | undefined;
      if (wf.actionType === 'external') {
        href = wf.targetUrl;
      } else if (wf.actionType === 'workspace') {
        href = getWorkspaceHref(wf.targetId as WorkspaceToolId);
        pinKey = `ws:${wf.targetId}`;
      } else if (wf.actionType === 'calculator') {
        href = getCalculatorHref(wf.targetId as CalculatorId);
        pinKey = `calc:${wf.targetId}`;
      } else if (wf.actionType === 'guide') {
        const g = GUIDES.find((item) => item.id === wf.targetId);
        href = g ? getGuideHref(g.slug) : undefined;
      }

      if (href && seenHref.has(href)) continue;
      if (href) seenHref.add(href);

      list.push({
        id: `wf-${wf.id}`,
        pinKey,
        label: wf.title[lang],
        ariaLabel: `${wf.title[lang]} — ${wf.description[lang]}`,
        icon: wf.icon,
        tone: wf.tone,
        href,
        external: wf.actionType === 'external',
        keywords: [wf.title.en, wf.title.hi, wf.description.en, wf.description.hi],
        onClick:
          wf.actionType === 'external'
            ? undefined
            : () => {
                if (wf.actionType === 'workspace') {
                  onOpenWorkspace(wf.targetId as WorkspaceToolId);
                } else if (wf.actionType === 'calculator') {
                  onOpenCalculator(wf.targetId as CalculatorId);
                } else if (wf.actionType === 'guide') {
                  const g = GUIDES.find((item) => item.id === wf.targetId);
                  if (g) onOpenGuide(g);
                }
              },
      });
    }

    return list;
  }, [lang, onOpenCalculator, onOpenGuide, onOpenWorkspace, subdomain]);

  const baseFilteredDeskTiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allDeskTiles;
    return allDeskTiles.filter((tile) =>
      tile.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [allDeskTiles, searchQuery]);

  const isTileMatched = (tile: DeskDisplayTile) =>
    servingFilter !== 'all' &&
    matchesServingEmployeeFilter(servingFilter, {
      href: tile.href,
      title: `${tile.label} ${tile.ariaLabel}`,
      keywords: tile.keywords,
    });

  const matchedDeskCount = useMemo(() => {
    if (servingFilter === 'all') return 0;
    return baseFilteredDeskTiles.filter((tile) =>
      matchesServingEmployeeFilter(servingFilter, {
        href: tile.href,
        title: `${tile.label} ${tile.ariaLabel}`,
        keywords: tile.keywords,
      })
    ).length;
  }, [baseFilteredDeskTiles, servingFilter]);

  const filteredDeskTiles = useMemo(() => {
    if (servingFilter === 'all') return baseFilteredDeskTiles;
    const matched: DeskDisplayTile[] = [];
    const rest: DeskDisplayTile[] = [];
    for (const tile of baseFilteredDeskTiles) {
      if (
        matchesServingEmployeeFilter(servingFilter, {
          href: tile.href,
          title: `${tile.label} ${tile.ariaLabel}`,
          keywords: tile.keywords,
        })
      ) {
        matched.push(tile);
      } else {
        rest.push(tile);
      }
    }
    return onlyFilterMatches && matched.length > 0 ? matched : [...matched, ...rest];
  }, [baseFilteredDeskTiles, onlyFilterMatches, servingFilter]);

  // Related tools from OTHER desks (always displayed below)
  const relatedOtherTools = useMemo(
    () => getRelatedToolsFromOtherDesks(subdomain.id, 6),
    [subdomain.id]
  );

  const otherDesks = useMemo(
    () =>
      SUBDOMAINS.filter(
        (s) =>
          s.id !== 'main' &&
          s.id !== subdomain.id &&
          ['peeo', 'office', 'teacher', 'shivira', 'incharge', 'tools', 'blogs', 'videos'].includes(
            s.id
          )
      ),
    [subdomain.id]
  );

  const scopedCirculars = useMemo(
    () => CIRCULARS.filter((c) => c.subdomainId === subdomain.id),
    [subdomain.id]
  );

  const scopedGuides = useMemo(
    () =>
      subdomain.id === 'blogs'
        ? GUIDES
        : GUIDES.filter((g) => g.subdomainId === subdomain.id),
    [subdomain.id]
  );

  const handleExportDeskPdf = () => {
    exportTablePdf({
      lang,
      title: `${subdomain.title[lang]} — ${isHi ? 'टूल्स सूची' : 'Tools Directory'}`,
      subtitle: `${subdomain.host} | ${allDeskTiles.length} ${isHi ? 'टूल्स' : 'Tools'}`,
      columns: isHi ? ['टूल / उपयोगिता', 'लिंक'] : ['Tool / Utility', 'URL'],
      rows: allDeskTiles.map((t) => [t.ariaLabel, t.href ?? subdomain.host]),
      signatures: [],
      orientation: 'portrait',
      fileName: `${subdomain.id}-tools-list.pdf`,
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 pt-3.5 sm:px-7 sm:pt-6 lg:px-10">
      {/* 1. Compact Desk Header + Integrated Desk Search */}
      <section aria-labelledby="subdomain-heading" className="mb-3.5 sm:mb-4">
        <div className="desk-banner flex flex-col gap-2.5 rounded-2xl px-3.5 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <a
              href="/"
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onSelectSubdomain('main');
                }
              }}
              aria-label={isHi ? 'मुख्य पृष्ठ' : 'Back to Home'}
              className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 sm:h-9 sm:w-9"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-white/40 sm:h-11 sm:w-11 sm:rounded-2xl">
              <RichTileSvg icon={subdomain.icon} className="h-6 w-6 sm:h-7 sm:w-7" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1
                  id="subdomain-heading"
                  className="truncate text-[15px] font-bold tracking-tight text-[var(--banner-title)] sm:text-xl"
                >
                  {subdomain.navLabel[lang]}
                </h1>
                <span className="shrink-0 rounded-md bg-white/15 px-1.5 py-0.5 font-mono-tabular text-[10.5px] font-bold text-white sm:px-2 sm:text-[11px]">
                  {allDeskTiles.length} {isHi ? 'टूल्स' : 'Tools'}
                </span>
              </div>
              <p className="mt-0.5 hidden truncate text-xs text-[var(--banner-subtitle)]/90 sm:block">
                {subdomain.title[lang]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Desk Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-100/80"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isHi
                    ? `${subdomain.navLabel.hi} टूल्स खोजें...`
                    : `Search ${subdomain.navLabel.en} tools...`
                }
                aria-label={
                  isHi
                    ? `${subdomain.navLabel.hi} में खोजें`
                    : `Search ${subdomain.navLabel.en} tools`
                }
                className="h-9 w-full rounded-xl border border-white/20 bg-white/10 pl-9 pr-8 text-xs font-medium text-white placeholder:text-emerald-100/75 focus:border-[var(--banner-title)] focus:bg-white/15 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={isHi ? 'साफ़ करें' : 'Clear'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-emerald-100 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleExportDeskPdf}
              title={isHi ? 'सूची PDF' : 'Export PDF'}
              aria-label="Export Desk PDF"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-3 text-xs font-bold text-slate-950 hover:opacity-90"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">PDF</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Favourite / Pinned Tools Strip */}
      <div className="mb-5">
        <PinnedToolsStrip lang={lang} onOpenTool={openUnifiedTool} maxItems={6} />
      </div>

      {/* 3. ALL RELATED TOOLS FOR THIS DESK (Icon-First Grid with 1-Click Pin) */}
      <section aria-labelledby="desk-all-tools-heading">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2
            id="desk-all-tools-heading"
            className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            <Layers className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {isHi
                ? `${subdomain.navLabel.hi} — सभी संबंधित टूल्स`
                : `All ${subdomain.navLabel.en} Tools`}
            </span>
            <span className="font-mono-tabular text-[var(--text-muted)]">
              ({filteredDeskTiles.length})
            </span>
          </h2>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              {isHi ? 'फ़िल्टर हटाएँ' : 'Reset'}
            </button>
          )}
        </div>

        {activeFilterMeta && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs">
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
                  ? `${matchedDeskCount} हाइलाइटेड टूल्स`
                  : `${matchedDeskCount} highlighted tools`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {matchedDeskCount > 0 && (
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
                      ? 'सभी दिखाएँ'
                      : 'Show All'
                    : isHi
                      ? `केवल संबंधित (${matchedDeskCount})`
                      : `Only Matching (${matchedDeskCount})`}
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

        {filteredDeskTiles.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10 text-center text-sm text-[var(--text-muted)]">
            {isHi ? 'इस खोज के लिए कोई टूल नहीं मिला।' : 'No tools matched your search.'}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredDeskTiles.map((tile) => {
              const highlighted = isTileMatched(tile);
              const highlightRing = highlighted
                ? activeFilterMeta?.audience === 'retired'
                  ? 'rounded-2xl ring-2 ring-amber-500/80 dark:ring-amber-400/80'
                  : 'rounded-2xl ring-2 ring-emerald-500/80 dark:ring-emerald-400/80'
                : '';
              return (
                <div key={tile.id} className={highlightRing}>
                  <IconTile
                    label={tile.label}
                    icon={tile.icon}
                    tone={tile.tone}
                    href={tile.href}
                    external={tile.external}
                    compact
                    ariaLabel={tile.ariaLabel}
                    pinned={tile.pinKey ? isPinned(tile.pinKey) : false}
                    onTogglePin={tile.pinKey ? () => togglePin(tile.pinKey!) : undefined}
                    pinAriaLabel={
                      tile.pinKey && isPinned(tile.pinKey)
                        ? isHi
                          ? 'अनपिन करें'
                          : 'Unpin'
                        : isHi
                          ? 'पिन करें'
                          : 'Pin'
                    }
                    onClick={tile.onClick}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Compact Guides & Circulars for this Desk (Only rendered when non-empty) */}
      {(scopedGuides.length > 0 || scopedCirculars.length > 0) && (
        <section aria-labelledby="desk-reading-heading" className="mt-7">
          <h2
            id="desk-reading-heading"
            className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-heritage)]" aria-hidden="true" />
            <span>
              {subdomain.id === 'blogs'
                ? isHi
                  ? 'सभी ब्लॉग एवं मार्गदर्शिकाएँ'
                  : 'All Blogs & Guides'
                : isHi
                  ? 'संबंधित गाइड एवं परिपत्र'
                  : 'Related Guides & Circulars'}
            </span>
          </h2>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {scopedGuides.map((guide) => (
              <a
                key={guide.id}
                href={getGuideHref(guide.slug)}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    onOpenGuide(guide);
                  }
                }}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 transition-colors hover:border-[var(--accent-primary)]"
              >
                <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-[13px]">
                  {guide.title[lang]}
                </span>
                <span className="flex shrink-0 items-center gap-1 font-mono-tabular text-[11px] text-[var(--text-muted)]">
                  <span>
                    {guide.readMinutes} {isHi ? 'मिनट' : 'min'}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
            {scopedCirculars.map((circ) => (
              <a
                key={circ.id}
                href={getCircularHref(circ.id)}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    onOpenCircular(circ);
                  }
                }}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 transition-colors hover:border-[var(--accent-primary)]"
              >
                <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-[13px]">
                  {circ.title[lang]}
                </span>
                <span className="flex shrink-0 items-center gap-1 font-mono-tabular text-[11px] text-[var(--text-muted)]">
                  <span>{formatDateLocalized(circ.dateISO, lang)}</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 5. RELATED TOOLS FROM OTHER DESKS */}
      {relatedOtherTools.length > 0 && (
        <section aria-labelledby="related-other-tools-heading" className="mt-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2
              id="related-other-tools-heading"
              className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{isHi ? 'अन्य विभागों के संबंधित टूल्स' : 'Related Tools from Other Desks'}</span>
            </h2>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              {otherDesks.slice(0, 5).map((desk) => (
                <a
                  key={desk.id}
                  href={getSubdomainHref(desk.id)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onSelectSubdomain(desk.id);
                    }
                  }}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] whitespace-nowrap shrink-0 transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  {desk.navLabel[lang]}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
            {relatedOtherTools.map((tool) => (
              <IconTile
                key={tool.key}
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
                onClick={() => openUnifiedTool(tool)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
