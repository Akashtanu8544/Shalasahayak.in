import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Flame,
  Globe,
  MessageCircle,
  Pin,
  Search,
  Send,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { formatDateLocalized } from '../data/i18n';
import { SUBDOMAINS } from '../data/subdomains';
import {
  ALL_UNIFIED_TOOLS,
  getSuggestedTools,
  OFFICIAL_GOVT_PORTALS,
  TRENDING_TOOLS,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import type {
  CalculatorId,
  CircularItem,
  GuideItem,
  Language,
  SubdomainId,
  TileIconKey,
  TileTone,
  WorkspaceToolId,
} from '../types/portal';
import {
  getCircularHref,
  getGuideHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';
import { AdSlot } from './AdSlot';
import { IconTile } from './IconTile';
import { OfficialPortalLogo } from './OfficialPortalLogo';
import { PinnedToolsStrip } from './PinnedToolsStrip';
import { RichTileSvg } from './RichColorIcons';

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

type PortalTabId = 'all' | 'school' | 'finance';

const FINANCE_PORTAL_IDS = new Set(['ifms3', 'paymanager', 'sso-sipf', 'rghs', 'rajkaj']);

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
}: MainHubViewProps) {
  const isHi = lang === 'hi';
  const { employees, students } = useSchoolData();
  const { pinnedToolKeys, isPinned, togglePin, siteBookmarked, toggleSiteBookmark } = useUserPrefs();

  const [portalTab, setPortalTab] = useState<PortalTabId>('all');
  const [query, setQuery] = useState(searchQuery);
  const [dropdownOpen, setDropdownOpen] = useState(Boolean(searchQuery));
  const [copiedLink, setCopiedLink] = useState(false);
  const [bookmarkHint, setBookmarkHint] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchQuery) {
      setQuery(searchQuery);
      setDropdownOpen(true);
    }
  }, [searchQuery]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setDropdownOpen(true);
      } else if (e.key === 'Escape') {
        setDropdownOpen(false);
        searchInputRef.current?.blur();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const visiblePortals = useMemo(() => {
    if (portalTab === 'all') return OFFICIAL_GOVT_PORTALS;
    if (portalTab === 'finance') {
      return OFFICIAL_GOVT_PORTALS.filter((p) => FINANCE_PORTAL_IDS.has(p.id));
    }
    return OFFICIAL_GOVT_PORTALS.filter((p) => !FINANCE_PORTAL_IDS.has(p.id));
  }, [portalTab]);

  const openUnifiedTool = (tool: UnifiedToolItem) => {
    if (tool.kind === 'workspace') {
      onOpenWorkspace(tool.targetId as WorkspaceToolId);
    } else if (tool.kind === 'suite') {
      onOpenSuiteTool(tool.targetId);
    } else {
      onOpenCalculator(tool.targetId as CalculatorId);
    }
    setDropdownOpen(false);
  };

  const normalizedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) {
      return { tools: [], portals: [], desks: [], guides: [], circulars: [], total: 0 };
    }
    const hit = (fields: Array<string | undefined>) =>
      fields.some((f) => f && f.toLowerCase().includes(normalizedQuery));

    const tools = ALL_UNIFIED_TOOLS.filter((t) =>
      hit([t.title.en, t.title.hi, t.shortTitle.en, t.shortTitle.hi, ...t.keywords])
    ).slice(0, 10);

    const portals = OFFICIAL_GOVT_PORTALS.filter((p) =>
      hit([p.name.en, p.name.hi, p.hostDisplay, ...p.keywords])
    ).slice(0, 4);

    const desks = SUBDOMAINS.filter(
      (s) =>
        s.id !== 'main' &&
        hit([s.title.en, s.title.hi, s.navLabel.en, s.navLabel.hi, ...s.keywords])
    ).slice(0, 4);

    const guides = GUIDES.filter((g) => hit([g.title.en, g.title.hi, ...g.keywords])).slice(0, 3);
    const circulars = CIRCULARS.filter((c) =>
      hit([c.title.en, c.title.hi, c.orderNo, ...c.keywords])
    ).slice(0, 3);

    return {
      tools,
      portals,
      desks,
      guides,
      circulars,
      total: tools.length + portals.length + desks.length + guides.length + circulars.length,
    };
  }, [normalizedQuery]);

  // EXACTLY the 12 Main Dashboard Icons requested by the user
  const dbCount = employees.length + students.length;
  const dashboardTiles: Array<{
    id: string;
    label: string;
    sublabel?: string;
    icon: TileIconKey;
    tone: TileTone;
    href: string;
    onClick: () => void;
  }> = [
    {
      id: 'school-setting',
      label: isHi ? 'विद्यालय सेटिंग' : 'School Setting',
      sublabel: dbCount > 0 ? `${dbCount} ${isHi ? 'रिकॉर्ड' : 'records'}` : undefined,
      icon: 'settings',
      tone: 'teal',
      href: getWorkspaceHref('data-hub'),
      onClick: () => onOpenWorkspace('data-hub'),
    },
    {
      id: 'peeo',
      label: isHi ? 'पीईईओ / प्रधानाचार्य' : 'PEEO / Principal',
      icon: 'school',
      tone: 'emerald',
      href: getSubdomainHref('peeo'),
      onClick: () => onSelectSubdomain('peeo'),
    },
    {
      id: 'office',
      label: isHi ? 'कार्यालय / डीडीओ' : 'Office / DDO',
      icon: 'landmark',
      tone: 'indigo',
      href: getSubdomainHref('office'),
      onClick: () => onSelectSubdomain('office'),
    },
    {
      id: 'teacher',
      label: isHi ? 'शिक्षक' : 'Teacher',
      icon: 'graduation',
      tone: 'sky',
      href: getSubdomainHref('teacher'),
      onClick: () => onSelectSubdomain('teacher'),
    },
    {
      id: 'shivira',
      label: isHi ? 'शिविरा' : 'Shivira',
      icon: 'calendar',
      tone: 'amber',
      href: getSubdomainHref('shivira'),
      onClick: () => onSelectSubdomain('shivira'),
    },
    {
      id: 'incharge',
      label: isHi ? 'कार्य प्रभारी' : 'Incharge',
      icon: 'briefcase',
      tone: 'teal',
      href: getSubdomainHref('incharge'),
      onClick: () => onSelectSubdomain('incharge'),
    },
    {
      id: 'tools',
      label: isHi ? 'टूल्स' : 'Tools',
      icon: 'wrench',
      tone: 'orange',
      href: getSubdomainHref('tools'),
      onClick: () => onSelectSubdomain('tools'),
    },
    {
      id: 'formats',
      label: isHi ? 'फ़ॉर्मेट्स' : 'Formats',
      icon: 'file-spreadsheet',
      tone: 'emerald',
      href: getWorkspaceHref('formats-hub'),
      onClick: () => onOpenWorkspace('formats-hub'),
    },
    {
      id: 'calculators',
      label: isHi ? 'कैलकुलेटर' : 'Calculators',
      icon: 'calculator',
      tone: 'indigo',
      href: getWorkspaceHref('calculators-hub'),
      onClick: () => onOpenWorkspace('calculators-hub'),
    },
    {
      id: 'blogs',
      label: isHi ? 'ब्लॉग' : 'Blogs',
      icon: 'book',
      tone: 'sky',
      href: getSubdomainHref('blogs'),
      onClick: () => onSelectSubdomain('blogs'),
    },
    {
      id: 'videos',
      label: isHi ? 'वीडियो' : 'Videos',
      icon: 'youtube',
      tone: 'rose',
      href: getSubdomainHref('videos'),
      onClick: () => onSelectSubdomain('videos'),
    },
    {
      id: 'suggestions',
      label: isHi ? 'सुझाव' : 'Suggestions',
      icon: 'message-square',
      tone: 'amber',
      href: getWorkspaceHref('suggestions-hub'),
      onClick: () => onOpenWorkspace('suggestions-hub'),
    },
  ];

  const suggestedTools = useMemo(
    () => getSuggestedTools(pinnedToolKeys, 6),
    [pinnedToolKeys]
  );

  const suggestedReading = useMemo(
    () => [
      ...GUIDES.slice(0, 2).map((g) => ({
        id: `guide-${g.id}`,
        title: g.title[lang],
        meta: `${g.readMinutes} ${isHi ? 'मिनट' : 'min'}`,
        href: getGuideHref(g.slug),
        onOpen: () => onOpenGuide(g),
      })),
      ...CIRCULARS.slice(0, 2).map((c) => ({
        id: `circ-${c.id}`,
        title: c.title[lang],
        meta: formatDateLocalized(c.dateISO, lang),
        href: getCircularHref(c.id),
        onOpen: () => onOpenCircular(c),
      })),
    ],
    [isHi, lang, onOpenCircular, onOpenGuide]
  );

  const shareUrl = 'https://shalasahayak.in/';
  const shareTitle = isHi
    ? 'शाला सहायक — राजस्थान विद्यालय, पीईईओ, डीडीओ व शिक्षक टूल्स'
    : 'ShalaSahayak.in — Rajasthan School, PEEO, DDO & Teacher Tools';

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareTitle}\n${shareUrl}`)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(shareUrl)}`;

  const handleCopySiteLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      } catch {
        // fallback to copy
      }
    }
    handleCopySiteLink();
  };

  const handleBookmarkSite = () => {
    toggleSiteBookmark();
    setBookmarkHint(true);
    setTimeout(() => setBookmarkHint(false), 3200);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-4 sm:px-7 sm:pt-6 lg:px-10">
      <h1 className="sr-only">
        {isHi
          ? 'शाला सहायक — राजस्थान विद्यालय, पीईईओ, डीडीओ एवं शिक्षक डैशबोर्ड'
          : 'ShalaSahayak — Rajasthan School, PEEO, DDO & Teacher Dashboard'}
      </h1>

      {/* 1. DEDICATED PORTALS TAB (Icon Mode) */}
      <section
        aria-labelledby="portals-tab-heading"
        className="desk-banner overflow-hidden rounded-2xl p-3.5 shadow-sm sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[var(--banner-title)]" aria-hidden="true" />
            <h2
              id="portals-tab-heading"
              className="text-sm font-bold tracking-tight text-[var(--banner-title)]"
            >
              {isHi ? 'आधिकारिक पोर्टल' : 'Official Portals'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={isHi ? 'पोर्टल फ़िल्टर' : 'Portal filter'}
            className="flex items-center gap-1 rounded-xl bg-slate-950/30 p-1"
          >
            {(
              [
                { id: 'all', hi: 'सभी (12)', en: 'All (12)' },
                { id: 'school', hi: 'शाला दर्पण', en: 'School' },
                { id: 'finance', hi: 'वेतन / वित्त', en: 'Payroll' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={portalTab === tab.id}
                onClick={() => setPortalTab(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  portalTab === tab.id
                    ? 'bg-[var(--banner-title)] text-slate-950'
                    : 'text-emerald-100/85 hover:text-white'
                }`}
              >
                {isHi ? tab.hi : tab.en}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
          {visiblePortals.map((portal) => (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${portal.name[lang]} (${portal.hostDisplay})`}
              className="group relative flex flex-col items-center justify-center rounded-2xl border border-white/14 bg-white/10 px-2 py-3 text-center text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--banner-title)]/70 hover:bg-white/18"
            >
              <ArrowUpRight
                aria-hidden="true"
                className="absolute right-2 top-2 h-3 w-3 text-white/50 transition-colors group-hover:text-[var(--banner-title)]"
              />
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-white/40 transition-transform duration-150 group-hover:scale-105">
                <OfficialPortalLogo portalId={portal.id} className="h-9 w-9" />
              </span>
              <span className="mt-2 max-w-full truncate text-[12px] font-bold text-white">
                {portal.name[lang]}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 2. UNIVERSAL SEARCH BAR (Right below Portals) */}
      <section aria-label={isHi ? 'सार्वभौमिक खोज' : 'Universal Search'} className="mt-4">
        <div ref={searchBoxRef} className="relative">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 h-4.5 w-4.5 text-[var(--accent-primary)]"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder={
                isHi
                  ? 'सभी टूल्स, फ़ॉर्मेट्स, कैलकुलेटर, पोर्टल या ब्लॉग खोजें… (जैसे: DA, समय-सारणी, MACP, GA-141)'
                  : 'Universal search — tools, official forms, calculators, portals, blogs… (e.g. DA, Timetable, MACP)'
              }
              aria-label={isHi ? 'सार्वभौमिक खोज' : 'Universal Search'}
              className="h-12 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-11 pr-14 text-sm font-medium text-[var(--text-primary)] shadow-[var(--tile-shadow)] transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  onClearSearchQuery?.();
                  searchInputRef.current?.focus();
                }}
                aria-label={isHi ? 'खोज साफ़ करें' : 'Clear search'}
                className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)] sm:inline-block"
              >
                /
              </span>
            )}
          </div>

          {dropdownOpen && normalizedQuery.length > 0 && (
            <div
              role="region"
              aria-label={isHi ? 'खोज परिणाम' : 'Search Results'}
              className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-40 max-h-[65vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl"
            >
              {searchResults.total === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                  {isHi
                    ? `"${query.trim()}" के लिए कोई परिणाम नहीं मिला।`
                    : `No matches found for "${query.trim()}".`}
                </p>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)] p-2">
                  {searchResults.tools.length > 0 && (
                    <div className="py-1">
                      <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                        {isHi ? 'टूल्स एवं प्रपत्र' : 'Tools & Official Forms'}
                      </p>
                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {searchResults.tools.map((tool) => {
                          const pinned = isPinned(tool.key);
                          return (
                            <div
                              key={tool.key}
                              className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 hover:bg-[var(--bg-subtle)]"
                            >
                              <a
                                href={tool.href}
                                onClick={(e) => {
                                  if (isPlainLeftClick(e)) {
                                    e.preventDefault();
                                    openUnifiedTool(tool);
                                  }
                                }}
                                className="flex min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                              >
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700">
                                  <RichTileSvg icon={tool.icon} className="h-4 w-4" />
                                </span>
                                <span className="truncate">{tool.title[lang]}</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => togglePin(tool.key)}
                                aria-label={pinned ? 'Unpin' : 'Pin'}
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                  pinned
                                    ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                                    : 'text-[var(--text-muted)] hover:text-[var(--accent-primary)]'
                                }`}
                              >
                                <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {searchResults.portals.length > 0 && (
                    <div className="py-1.5">
                      <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                        {isHi ? 'आधिकारिक पोर्टल' : 'Official Portals'}
                      </p>
                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {searchResults.portals.map((p) => (
                          <a
                            key={p.id}
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white p-0.5 shadow-2xs ring-1 ring-slate-200/70">
                                <OfficialPortalLogo portalId={p.id} className="h-5 w-5" />
                              </span>
                              <span className="truncate">{p.name[lang]}</span>
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-heritage)]" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.desks.length > 0 && (
                    <div className="py-1.5">
                      <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                        {isHi ? 'डैशबोर्ड श्रेणी' : 'Desks'}
                      </p>
                      <div className="flex flex-wrap gap-1.5 px-2">
                        {searchResults.desks.map((d) => (
                          <a
                            key={d.id}
                            href={getSubdomainHref(d.id)}
                            onClick={(e) => {
                              if (isPlainLeftClick(e)) {
                                e.preventDefault();
                                onSelectSubdomain(d.id);
                                setDropdownOpen(false);
                              }
                            }}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                          >
                            {d.navLabel[lang]}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {(searchResults.guides.length > 0 || searchResults.circulars.length > 0) && (
                    <div className="py-1.5">
                      <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                        {isHi ? 'ब्लॉग एवं परिपत्र' : 'Guides & Circulars'}
                      </p>
                      {searchResults.guides.map((g) => (
                        <a
                          key={g.id}
                          href={getGuideHref(g.slug)}
                          onClick={(e) => {
                            if (isPlainLeftClick(e)) {
                              e.preventDefault();
                              onOpenGuide(g);
                              setDropdownOpen(false);
                            }
                          }}
                          className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                        >
                          <span className="truncate">{g.title[lang]}</span>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                        </a>
                      ))}
                      {searchResults.circulars.map((c) => (
                        <a
                          key={c.id}
                          href={getCircularHref(c.id)}
                          onClick={(e) => {
                            if (isPlainLeftClick(e)) {
                              e.preventDefault();
                              onOpenCircular(c);
                              setDropdownOpen(false);
                            }
                          }}
                          className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                        >
                          <span className="truncate">{c.title[lang]}</span>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. TRENDING TOOL STRIP (Just below Universal Search) */}
        <div
          aria-label={isHi ? 'ट्रेंडिंग टूल्स' : 'Trending Tools'}
          className="mt-2.5 flex items-center gap-2"
        >
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[var(--accent-heritage)]">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'ट्रेंडिंग' : 'Trending'}</span>
          </span>
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
            {TRENDING_TOOLS.map((tool) => (
              <a
                key={tool.key}
                href={tool.href}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    openUnifiedTool(tool);
                  }
                }}
                title={tool.title[lang]}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <RichTileSvg icon={tool.icon} className="h-4 w-4 shrink-0" />
                <span>{tool.shortTitle[lang]}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PIN FAVOURITE & RECENT TOOLS ICON GRID */}
      <div className="mt-4">
        <PinnedToolsStrip lang={lang} onOpenTool={openUnifiedTool} maxItems={6} compact={false} />
      </div>

      {/* 5. MAIN DASHBOARD — EXACTLY THE 12 REQUESTED ICON OPTIONS ONLY */}
      <section aria-labelledby="main-dashboard-heading" className="mt-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2
            id="main-dashboard-heading"
            className="text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            {isHi ? 'मुख्य डैशबोर्ड' : 'Main Dashboard'}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-6">
          {dashboardTiles.map((tile) => (
            <IconTile
              key={tile.id}
              label={tile.label}
              sublabel={tile.sublabel}
              icon={tile.icon}
              tone={tile.tone}
              href={tile.href}
              onClick={tile.onClick}
            />
          ))}
        </div>
      </section>

      {/* 6. PIN TO FAVOURITE WEBSITE & SOCIAL MEDIA SHARING STRIP */}
      <section
        aria-label={isHi ? 'पसंदीदा वेबसाइट एवं शेयर करें' : 'Pin Website & Share'}
        className="mt-5 flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)] sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleBookmarkSite}
            className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3.5 text-xs font-bold whitespace-nowrap transition-colors ${
              siteBookmarked
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${siteBookmarked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>
              {siteBookmarked
                ? isHi
                  ? 'पसंदीदा वेबसाइट में सहेजा गया'
                  : 'Pinned to Favourites'
                : isHi
                  ? 'वेबसाइट को पसंदीदा में पिन करें'
                  : 'Pin to Favourite Website'}
            </span>
          </button>

          {bookmarkHint && (
            <span className="text-[11px] font-medium text-[var(--accent-primary)]">
              {siteBookmarked
                ? isHi
                  ? 'ब्राउज़र बुकमार्क के लिए Ctrl+D दबाएँ'
                  : 'Press Ctrl+D to bookmark in browser'
                : isHi
                  ? 'हटाया गया'
                  : 'Removed'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold text-[var(--text-muted)]">
            {isHi ? 'शेयर करें:' : 'Share:'}
          </span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            title="WhatsApp"
            className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#25D366] px-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram"
            title="Telegram"
            className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#229ED9] px-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Telegram</span>
          </a>
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            title="Facebook"
            className="inline-flex h-8 items-center rounded-xl bg-[#1877F2] px-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
          >
            FB
          </a>
          <a
            href={xShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X"
            title="Share on X"
            className="inline-flex h-8 items-center rounded-xl bg-slate-900 px-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:bg-slate-700"
          >
            X
          </a>
          <button
            type="button"
            onClick={handleCopySiteLink}
            aria-label={isHi ? 'लिंक कॉपी करें' : 'Copy Link'}
            title={isHi ? 'लिंक कॉपी करें' : 'Copy Link'}
            className="inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {copiedLink ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{copiedLink ? (isHi ? 'कॉपी' : 'Copied') : isHi ? 'लिंक' : 'Link'}</span>
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            aria-label={isHi ? 'अन्य शेयर' : 'More Share'}
            title={isHi ? 'अन्य शेयर' : 'Share'}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 7. SUGGESTED TOOLS & SUGGESTED READING */}
      <section aria-labelledby="suggested-tools-heading" className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2
            id="suggested-tools-heading"
            className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{isHi ? 'सुझाए गए टूल्स' : 'Suggested Tools'}</span>
          </h2>
          <a
            href={getWorkspaceHref('formats-hub')}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onOpenWorkspace('formats-hub');
              }
            }}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? 'सभी फ़ॉर्मेट्स' : 'All Formats'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
          {suggestedTools.map((tool) => (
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

      {/* Suggested Reading (Concise 2-col strip) */}
      <section aria-labelledby="suggested-reading-hub-heading" className="mt-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2
            id="suggested-reading-hub-heading"
            className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-heritage)]" aria-hidden="true" />
            <span>{isHi ? 'सुझाई गई पठन सामग्री' : 'Suggested Reading'}</span>
          </h2>
          <a
            href={getSubdomainHref('blogs')}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onSelectSubdomain('blogs');
              }
            }}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? 'सभी ब्लॉग' : 'All Blogs'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {suggestedReading.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  item.onOpen();
                }
              }}
              className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 transition-colors hover:border-[var(--accent-primary)]"
            >
              <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-[13px]">
                {item.title}
              </span>
              <span className="flex shrink-0 items-center gap-1 font-mono-tabular text-[11px] text-[var(--text-muted)]">
                <span>{item.meta}</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* CLS-Safe AdSense Slot */}
      <AdSlot slotId="shalasahayak-hub-mid-01" lang={lang} />
    </div>
  );
}
