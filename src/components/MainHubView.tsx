import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  CornerDownLeft,
  FileText,
  Flame,
  Pin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import { BLOG_POSTS } from '../data/blogPosts';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../data/contentIndex';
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
import { OFFICIAL_FORM_CATALOG } from '../utils/officialFormPrint';
import { IconTile } from './IconTile';
import { OfficialPortalLogo } from './OfficialPortalLogo';
import { PinnedToolsStrip } from './PinnedToolsStrip';
import { RichTileSvg } from './RichColorIcons';

const FORM_QUICK_PROMPTS: Array<{ query: string; labelEn: string; labelHi: string }> = [
  { query: 'MACP', labelEn: 'MACP Form', labelHi: 'MACP फॉर्म' },
  { query: 'CCL', labelEn: 'CCL Leave', labelHi: 'CCL अवकाश' },
  { query: 'GA-90', labelEn: 'GA-90 Absentee', labelHi: 'GA-90 अनुपस्थिति' },
  { query: 'GA-141', labelEn: 'GA-141', labelHi: 'GA-141' },
  { query: 'HRA', labelEn: 'HRA Form', labelHi: 'HRA घोषणा' },
  { query: 'PL Surrender', labelEn: 'PL Surrender', labelHi: 'PL सरेंडर' },
  { query: 'DA 63%', labelEn: 'DA 60–63%', labelHi: 'DA 60–63%' },
  { query: 'Timetable', labelEn: 'Timetable', labelHi: 'समय-सारणी' },
];

const OFFICIAL_FORM_ID_SET = new Set<string>(OFFICIAL_FORM_CATALOG.map((f) => f.id));

interface AutocompleteAction {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  onSelect: () => void;
}

function renderHighlightedText(text: string, needle: string) {
  const cleanNeedle = needle.trim();
  if (!cleanNeedle) return text;
  const idx = text.toLowerCase().indexOf(cleanNeedle.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + cleanNeedle.length);
  const after = text.slice(idx + cleanNeedle.length);
  return (
    <>
      {before}
      <mark className="rounded bg-amber-200/80 px-0.5 text-inherit dark:bg-amber-500/30">
        {match}
      </mark>
      {after}
    </>
  );
}

interface MainHubViewProps {
  lang: Language;
  searchQuery?: string;
  onClearSearchQuery?: () => void;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onNavigatePath?: (href: string) => void;
}

export function MainHubView({
  lang,
  searchQuery = '',
  onClearSearchQuery,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onNavigatePath,
}: MainHubViewProps) {
  const isHi = lang === 'hi';
  const { employees, students } = useSchoolData();
  const { pinnedToolKeys, isPinned, togglePin } = useUserPrefs();

  const [query, setQuery] = useState(searchQuery);
  const [dropdownOpen, setDropdownOpen] = useState(Boolean(searchQuery));
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isMac, setIsMac] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
    }
  }, []);

  useEffect(() => {
    if (searchQuery) {
      setQuery(searchQuery);
      setDropdownOpen(true);
    }
  }, [searchQuery]);

  const openUnifiedTool = (tool: UnifiedToolItem) => {
    if (tool.kind === 'workspace') {
      onOpenWorkspace(tool.targetId as WorkspaceToolId);
    } else if (tool.kind === 'suite') {
      onOpenSuiteTool(tool.targetId);
    } else {
      onOpenCalculator(tool.targetId as CalculatorId);
    }
    setDropdownOpen(false);
    setActiveIndex(-1);
  };

  const normalizedQuery = query.trim().toLowerCase();

  const popularEducationForms = useMemo(() => {
    const priorityIds = [
      'form-macp-option',
      'form-ccl-application',
      'form-ga-90-absentee',
      'form-ga-141',
      'form-hra-sanction',
      'form-pl-surrender',
    ];
    const byId = new Map(
      ALL_UNIFIED_TOOLS.filter(
        (t) => t.kind === 'workspace' && OFFICIAL_FORM_ID_SET.has(t.targetId)
      ).map((t) => [t.targetId, t])
    );
    const ordered = priorityIds
      .map((id) => byId.get(id))
      .filter((t): t is UnifiedToolItem => Boolean(t));
    if (ordered.length >= 6) return ordered;
    const seen = new Set(ordered.map((t) => t.key));
    const extras = ALL_UNIFIED_TOOLS.filter((t) => t.isFormat && !seen.has(t.key));
    return [...ordered, ...extras].slice(0, 6);
  }, []);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) {
      return {
        forms: popularEducationForms,
        tools: [] as UnifiedToolItem[],
        portals: [] as typeof OFFICIAL_GOVT_PORTALS,
        desks: [] as typeof SUBDOMAINS,
        guides: [] as typeof GUIDE_INDEX,
        circulars: [] as typeof CIRCULAR_INDEX,
        total: popularEducationForms.length,
      };
    }

    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    const scoreText = (fields: Array<string | undefined>): number => {
      let best = 0;
      for (const raw of fields) {
        if (!raw) continue;
        const lower = raw.toLowerCase();
        if (lower === normalizedQuery) best = Math.max(best, 100);
        else if (lower.startsWith(normalizedQuery)) best = Math.max(best, 80);
        else if (lower.includes(normalizedQuery)) best = Math.max(best, 55);
        else if (tokens.length > 1 && tokens.every((tk) => lower.includes(tk))) {
          best = Math.max(best, 40);
        }
      }
      return best;
    };

    const matchedForms = ALL_UNIFIED_TOOLS.filter(
      (t) => t.isFormat || (t.kind === 'workspace' && OFFICIAL_FORM_ID_SET.has(t.targetId))
    )
      .map((t) => ({
        item: t,
        score:
          scoreText([t.title.en, t.title.hi, t.shortTitle.en, t.shortTitle.hi, ...t.keywords]) +
          (t.kind === 'workspace' && OFFICIAL_FORM_ID_SET.has(t.targetId) ? 15 : 0),
      }))
      .filter((entry) => entry.score > 15)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.item);

    const formKeys = new Set(matchedForms.map((f) => f.key));

    const tools = ALL_UNIFIED_TOOLS.filter((t) => !formKeys.has(t.key))
      .map((t) => ({
        item: t,
        score: scoreText([t.title.en, t.title.hi, t.shortTitle.en, t.shortTitle.hi, ...t.keywords]),
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.item);

    const portals = OFFICIAL_GOVT_PORTALS.filter(
      (p) => scoreText([p.name.en, p.name.hi, p.hostDisplay, ...p.keywords]) > 0
    ).slice(0, 4);

    const desks = SUBDOMAINS.filter(
      (s) =>
        s.id !== 'main' &&
        scoreText([s.title.en, s.title.hi, s.navLabel.en, s.navLabel.hi, ...s.keywords]) > 0
    ).slice(0, 4);

    const guides = GUIDE_INDEX.filter(
      (g) => scoreText([g.title.en, g.title.hi, ...g.keywords]) > 0
    ).slice(0, 3);

    const circulars = CIRCULAR_INDEX.filter(
      (c) => scoreText([c.title.en, c.title.hi, c.orderNo, ...c.keywords]) > 0
    ).slice(0, 3);

    return {
      forms: matchedForms,
      tools,
      portals,
      desks,
      guides,
      circulars,
      total:
        matchedForms.length +
        tools.length +
        portals.length +
        desks.length +
        guides.length +
        circulars.length,
    };
  }, [normalizedQuery, popularEducationForms]);

  const flatAutocompleteItems = useMemo<AutocompleteAction[]>(() => {
    const list: AutocompleteAction[] = [];
    for (const f of searchResults.forms) {
      list.push({
        id: `ac-form-${f.key}`,
        label: f.title[lang],
        href: f.href,
        onSelect: () => openUnifiedTool(f),
      });
    }
    for (const t of searchResults.tools) {
      list.push({
        id: `ac-tool-${t.key}`,
        label: t.title[lang],
        href: t.href,
        onSelect: () => openUnifiedTool(t),
      });
    }
    for (const p of searchResults.portals) {
      const acId = `ac-portal-${p.id}`;
      list.push({
        id: acId,
        label: p.name[lang],
        href: p.url,
        external: true,
        onSelect: () => {
          setDropdownOpen(false);
          setActiveIndex(-1);
          const linkEl = document.getElementById(acId) as HTMLAnchorElement | null;
          linkEl?.click();
        },
      });
    }
    for (const g of searchResults.guides) {
      const href = getGuideHref(g.slug);
      list.push({
        id: `ac-guide-${g.id}`,
        label: g.title[lang],
        href,
        onSelect: () => {
          onNavigatePath?.(href);
          setDropdownOpen(false);
          setActiveIndex(-1);
        },
      });
    }
    for (const c of searchResults.circulars) {
      const href = getCircularHref(c.id);
      list.push({
        id: `ac-circ-${c.id}`,
        label: c.title[lang],
        href,
        onSelect: () => {
          onNavigatePath?.(href);
          setDropdownOpen(false);
          setActiveIndex(-1);
        },
      });
    }
    return list;
  }, [lang, onNavigatePath, searchResults]);

  const indexById = useMemo(() => {
    const map = new Map<string, number>();
    flatAutocompleteItems.forEach((item, idx) => map.set(item.id, idx));
    return map;
  }, [flatAutocompleteItems]);

  useEffect(() => {
    setActiveIndex(normalizedQuery && flatAutocompleteItems.length > 0 ? 0 : -1);
  }, [normalizedQuery, flatAutocompleteItems.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        searchBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setDropdownOpen(true);
        return;
      }
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        !(document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setDropdownOpen(true);
      } else if (e.key === 'Escape') {
        setDropdownOpen(false);
        setActiveIndex(-1);
        searchInputRef.current?.blur();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setActiveIndex(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleSearchInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDropdownOpen(true);
        if (flatAutocompleteItems.length > 0) setActiveIndex(0);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatAutocompleteItems.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % flatAutocompleteItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatAutocompleteItems.length === 0) return;
      setActiveIndex((prev) =>
        prev <= 0 ? flatAutocompleteItems.length - 1 : prev - 1
      );
    } else if (e.key === 'Enter') {
      const target =
        activeIndex >= 0
          ? flatAutocompleteItems[activeIndex]
          : flatAutocompleteItems[0];
      if (target) {
        e.preventDefault();
        target.onSelect();
      }
    } else if (e.key === 'Tab' && flatAutocompleteItems.length > 0 && normalizedQuery) {
      const target =
        activeIndex >= 0
          ? flatAutocompleteItems[activeIndex]
          : flatAutocompleteItems[0];
      if (target && target.label.toLowerCase() !== normalizedQuery) {
        e.preventDefault();
        setQuery(target.label);
      }
    }
  };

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
    () =>
      BLOG_POSTS.slice(0, 4).map((post) => ({
        id: `blog-${post.slug}`,
        title: isHi ? post.titleHi : post.titleEn,
        meta: `${post.readMinutes} ${isHi ? 'मिनट' : 'min'}`,
        href: `/blog/${post.slug}`,
      })),
    [isHi]
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 pt-4 sm:px-7 sm:pt-6 lg:px-10">
      <h1 className="sr-only">
        {isHi
          ? 'शाला सहायक — राजस्थान विद्यालय, पीईईओ, डीडीओ एवं शिक्षक डैशबोर्ड'
          : 'ShalaSahayak — Rajasthan School, PEEO, DDO & Teacher Dashboard'}
      </h1>

      {/* 1. UNIVERSAL LIVE SEARCH BAR WITH CTRL+K & INSTANT FORM AUTOCOMPLETE */}
      <section aria-label={isHi ? 'सार्वभौमिक खोज' : 'Universal Search'}>
        <div ref={searchBoxRef} className="relative">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--accent-primary)] sm:left-4 sm:h-4.5 sm:w-4.5"
            />
            <input
              ref={searchInputRef}
              type="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={dropdownOpen}
              aria-controls="hub-search-autocomplete"
              aria-activedescendant={
                activeIndex >= 0 ? flatAutocompleteItems[activeIndex]?.id : undefined
              }
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onKeyDown={handleSearchInputKeyDown}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder={
                isHi
                  ? 'राजस्थान शिक्षा प्रपत्र, टूल्स या कैलकुलेटर खोजें… (GA-90, CCL, MACP, DA 63%)'
                  : 'Search Rajasthan education forms, tools, calculators… (GA-90, CCL, MACP, DA 63%)'
              }
              aria-label={isHi ? 'सार्वभौमिक खोज' : 'Universal Search'}
              className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-12 text-sm font-medium text-[var(--text-primary)] shadow-[var(--tile-shadow)] transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none sm:h-12 sm:pl-11 sm:pr-24"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveIndex(-1);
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
                className="pointer-events-none absolute right-3.5 hidden items-center gap-1 sm:inline-flex"
              >
                <kbd className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)]">
                  {isMac ? '⌘' : 'Ctrl'}
                </kbd>
                <kbd className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)]">
                  K
                </kbd>
              </span>
            )}
          </div>

          {dropdownOpen && (
            <div
              id="hub-search-autocomplete"
              role="listbox"
              aria-label={isHi ? 'त्वरित प्रपत्र एवं खोज सुझाव' : 'Instant Form & Tool Suggestions'}
              className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-40 max-h-[68vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl"
            >
              {/* Quick Form Filter Prompts Row */}
              <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--border-subtle)] px-3 py-2 no-scrollbar">
                <span className="shrink-0 text-[11px] font-semibold text-[var(--text-muted)]">
                  {isHi ? 'त्वरित प्रपत्र:' : 'Quick forms:'}
                </span>
                {FORM_QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip.query}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setQuery(chip.query);
                      setDropdownOpen(true);
                      searchInputRef.current?.focus();
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                      normalizedQuery === chip.query.toLowerCase()
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isHi ? chip.labelHi : chip.labelEn}
                  </button>
                ))}
              </div>

              {searchResults.total === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                  {isHi
                    ? `"${query.trim()}" के लिए कोई परिणाम नहीं मिला। ऊपर से कोई त्वरित प्रपत्र चुनें।`
                    : `No matches found for "${query.trim()}". Try a quick form filter above.`}
                </p>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)] p-2">
                  {/* 1. Dedicated Rajasthan Education Official Forms Section */}
                  {searchResults.forms.length > 0 && (
                    <div className="py-1">
                      <div className="flex items-center justify-between px-2 pb-1">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-muted)]">
                          <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                          <span>
                            {normalizedQuery
                              ? isHi
                                ? 'राजस्थान शिक्षा आधिकारिक प्रपत्र (PDF)'
                                : 'Rajasthan Education Official Forms (PDF)'
                              : isHi
                                ? 'लोकप्रिय राजस्थान शिक्षा प्रपत्र (त्वरित सुझाव)'
                                : 'Popular Rajasthan Education Forms (Instant Suggestions)'}
                          </span>
                        </p>
                        <a
                          href={getWorkspaceHref('formats-hub')}
                          onClick={(e) => {
                            if (isPlainLeftClick(e)) {
                              e.preventDefault();
                              onOpenWorkspace('formats-hub');
                              setDropdownOpen(false);
                            }
                          }}
                          className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                        >
                          {isHi ? 'सभी 19+ प्रपत्र →' : 'All 19+ Forms →'}
                        </a>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {searchResults.forms.map((formTool) => {
                          const acId = `ac-form-${formTool.key}`;
                          const isActive = indexById.get(acId) === activeIndex;
                          const pinned = isPinned(formTool.key);
                          return (
                            <div
                              key={formTool.key}
                              id={acId}
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                              className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                                isActive
                                  ? 'bg-[var(--accent-primary)]/10 ring-1 ring-[var(--accent-primary)]/35'
                                  : 'hover:bg-[var(--bg-subtle)]'
                              }`}
                            >
                              <a
                                href={formTool.href}
                                onClick={(e) => {
                                  if (isPlainLeftClick(e)) {
                                    e.preventDefault();
                                    openUnifiedTool(formTool);
                                  }
                                }}
                                className="flex min-w-0 flex-1 items-center gap-2.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                              >
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700">
                                  <RichTileSvg icon={formTool.icon} className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate">
                                    {renderHighlightedText(formTool.title[lang], query)}
                                  </span>
                                  <span className="block truncate text-[10.5px] font-normal text-[var(--text-muted)]">
                                    {isHi ? 'आधिकारिक प्रपत्र · प्रिंट-रेडी PDF' : 'Official Form · Print-ready PDF'}
                                  </span>
                                </span>
                              </a>
                              <button
                                type="button"
                                onClick={() => togglePin(formTool.key)}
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

                  {/* 2. Matching Calculators & Utilities */}
                  {searchResults.tools.length > 0 && (
                    <div className="py-1.5">
                      <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                        {isHi ? 'कैलकुलेटर एवं टूल्स' : 'Calculators & Utilities'}
                      </p>
                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {searchResults.tools.map((tool) => {
                          const acId = `ac-tool-${tool.key}`;
                          const isActive = indexById.get(acId) === activeIndex;
                          const pinned = isPinned(tool.key);
                          return (
                            <div
                              key={tool.key}
                              id={acId}
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                              className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                                isActive
                                  ? 'bg-[var(--accent-primary)]/10 ring-1 ring-[var(--accent-primary)]/35'
                                  : 'hover:bg-[var(--bg-subtle)]'
                              }`}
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
                                <span className="truncate">
                                  {renderHighlightedText(tool.title[lang], query)}
                                </span>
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

                  {/* 3. Matching Official Portals */}
                  {searchResults.portals.length > 0 && (
                    <div className="py-1.5">
                      <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                        {isHi ? 'आधिकारिक पोर्टल' : 'Official Portals'}
                      </p>
                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {searchResults.portals.map((p) => {
                          const acId = `ac-portal-${p.id}`;
                          const isActive = indexById.get(acId) === activeIndex;
                          return (
                            <a
                              key={p.id}
                              id={acId}
                              role="option"
                              aria-selected={isActive}
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                              onClick={() => setDropdownOpen(false)}
                              className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors ${
                                isActive
                                  ? 'bg-[var(--accent-primary)]/10 ring-1 ring-[var(--accent-primary)]/35'
                                  : 'hover:bg-[var(--bg-subtle)]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white p-0.5 shadow-2xs ring-1 ring-slate-200/70">
                                  <OfficialPortalLogo portalId={p.id} className="h-5 w-5" />
                                </span>
                                <span className="truncate">
                                  {renderHighlightedText(p.name[lang], query)}
                                </span>
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-heritage)]" />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 4. Matching Desks */}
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

                  {/* 5. Guides & Circulars */}
                  {(searchResults.guides.length > 0 || searchResults.circulars.length > 0) && (
                    <div className="py-1.5">
                      <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                        {isHi ? 'ब्लॉग एवं परिपत्र' : 'Guides & Circulars'}
                      </p>
                      {searchResults.guides.map((g) => {
                        const href = getGuideHref(g.slug);
                        const acId = `ac-guide-${g.id}`;
                        const isActive = indexById.get(acId) === activeIndex;
                        return (
                          <a
                            key={g.id}
                            id={acId}
                            role="option"
                            aria-selected={isActive}
                            href={href}
                            onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                            onClick={(e) => {
                              if (isPlainLeftClick(e) && onNavigatePath) {
                                e.preventDefault();
                                onNavigatePath(href);
                                setDropdownOpen(false);
                              }
                            }}
                            className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors ${
                              isActive
                                ? 'bg-[var(--accent-primary)]/10 ring-1 ring-[var(--accent-primary)]/35'
                                : 'hover:bg-[var(--bg-subtle)]'
                            }`}
                          >
                            <span className="truncate">
                              {renderHighlightedText(g.title[lang], query)}
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                          </a>
                        );
                      })}
                      {searchResults.circulars.map((c) => {
                        const href = getCircularHref(c.id);
                        const acId = `ac-circ-${c.id}`;
                        const isActive = indexById.get(acId) === activeIndex;
                        return (
                          <a
                            key={c.id}
                            id={acId}
                            role="option"
                            aria-selected={isActive}
                            href={href}
                            onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                            onClick={(e) => {
                              if (isPlainLeftClick(e) && onNavigatePath) {
                                e.preventDefault();
                                onNavigatePath(href);
                                setDropdownOpen(false);
                              }
                            }}
                            className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors ${
                              isActive
                                ? 'bg-[var(--accent-primary)]/10 ring-1 ring-[var(--accent-primary)]/35'
                                : 'hover:bg-[var(--bg-subtle)]'
                            }`}
                          >
                            <span className="truncate">
                              {renderHighlightedText(c.title[lang], query)}
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Subtle Desktop Keyboard Hint Bar */}
              <div className="hidden items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 px-3 py-1.5 text-[11px] text-[var(--text-muted)] sm:flex">
                <span className="flex items-center gap-3">
                  <span>↑↓ {isHi ? 'चुनें' : 'Navigate'}</span>
                  <span className="inline-flex items-center gap-1">
                    <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                    {isHi ? 'खोलें' : 'Open'}
                  </span>
                  <span>Esc {isHi ? 'बंद करें' : 'Close'}</span>
                </span>
                <span className="font-mono-tabular">
                  {isMac ? '⌘K' : 'Ctrl+K'}
                </span>
              </div>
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
      <div className="mt-3 sm:mt-4">
        <PinnedToolsStrip lang={lang} onOpenTool={openUnifiedTool} maxItems={6} compact={false} />
      </div>

      {/* 5. MAIN DASHBOARD — EXACTLY THE 12 REQUESTED ICON OPTIONS ONLY */}
      <section aria-labelledby="main-dashboard-heading" className="mt-4 sm:mt-5">
        <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3">
          <h2
            id="main-dashboard-heading"
            className="text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            {isHi ? 'मुख्य डैशबोर्ड' : 'Main Dashboard'}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-6">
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

      {/* 6. SUGGESTED TOOLS & LATEST GUIDES */}
      <section aria-labelledby="suggested-tools-heading" className="mt-6 sm:mt-8">
        <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3">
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

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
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

      {/* Latest Rule-Cited Guides (Clean 2-col strip pointing to /blog/*) */}
      <section aria-labelledby="suggested-reading-hub-heading" className="mt-6">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2
            id="suggested-reading-hub-heading"
            className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-heritage)]" aria-hidden="true" />
            <span>{isHi ? 'नवीनतम विभागीय ब्लॉग एवं गाइड' : 'Latest Rule-Cited Guides'}</span>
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
                if (isPlainLeftClick(e) && onNavigatePath) {
                  e.preventDefault();
                  onNavigatePath(item.href);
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
    </div>
  );
}
