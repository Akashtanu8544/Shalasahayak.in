import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  CornerDownLeft,
  DatabaseBackup,
  FileText,
  Flame,
  Pin,
  Search,
  X,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import { BLOG_POSTS } from '../data/blogPosts';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../data/contentIndex';
import { SUBDOMAINS } from '../data/subdomains';
import {
  ALL_UNIFIED_TOOLS,
  OFFICIAL_GOVT_PORTALS,
  TRENDING_TOOLS,
  type ToolCategoryId,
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

type DashboardFilterId =
  | 'all'
  | 'peeo'
  | 'office'
  | 'teacher'
  | 'incharge'
  | 'exam'
  | 'shivira'
  | 'tools'
  | 'useful'
  | 'mdm'
  | 'calculators-hub'
  | 'formats-hub';

const HUB_FILTER_STORAGE_KEY = 'shalasahayak_hub_cat_filter_v1';

const DASHBOARD_CATEGORY_DEFS: Array<{
  id: Exclude<DashboardFilterId, 'all'>;
  en: string;
  hi: string;
  subdomain?: Exclude<SubdomainId, 'main'>;
  workspaceHref?: WorkspaceToolId;
}> = [
  { id: 'peeo', en: 'PEEO / Principal', hi: 'पीईईओ / प्रधानाचार्य', subdomain: 'peeo' },
  { id: 'office', en: 'Office / DDO', hi: 'कार्यालय / डीडीओ', subdomain: 'office' },
  { id: 'teacher', en: 'Teacher', hi: 'शिक्षक', subdomain: 'teacher' },
  { id: 'incharge', en: 'Incharge', hi: 'कार्य प्रभारी', subdomain: 'incharge' },
  { id: 'exam', en: 'Exam', hi: 'परीक्षा', subdomain: 'exam' },
  { id: 'shivira', en: 'Shivira', hi: 'शिविरा', subdomain: 'shivira' },
  { id: 'tools', en: 'SD Tools', hi: 'शालादर्पण टूल्स', subdomain: 'tools' },
  { id: 'useful', en: 'Useful Tools', hi: 'उपयोगी टूल्स', subdomain: 'useful' },
  { id: 'mdm', en: 'MDM', hi: 'एमडीएम', subdomain: 'mdm' },
  { id: 'calculators-hub', en: 'Calculators', hi: 'कैलकुलेटर', workspaceHref: 'calculators-hub' },
  { id: 'formats-hub', en: 'Formats', hi: 'फ़ॉर्मेट्स', workspaceHref: 'formats-hub' },
];

const VALID_DASHBOARD_FILTERS = new Set<DashboardFilterId>([
  'all',
  ...DASHBOARD_CATEGORY_DEFS.map((c) => c.id),
]);

function readSavedHubFilter(): DashboardFilterId {
  try {
    const raw = localStorage.getItem(HUB_FILTER_STORAGE_KEY) as DashboardFilterId | null;
    if (raw && VALID_DASHBOARD_FILTERS.has(raw)) return raw;
  } catch {
    // ignore
  }
  return 'all';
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
  onOpenBackupModal?: () => void;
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
  onOpenBackupModal,
}: MainHubViewProps) {
  const isHi = lang === 'hi';
  const { employees, students } = useSchoolData();
  const { isPinned, togglePin } = useUserPrefs();

  const [query, setQuery] = useState(searchQuery);
  const [dropdownOpen, setDropdownOpen] = useState(Boolean(searchQuery));
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isMac, setIsMac] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<DashboardFilterId>(readSavedHubFilter);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(HUB_FILTER_STORAGE_KEY, selectedCategory);
    } catch {
      // ignore
    }
  }, [selectedCategory]);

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

  // Standalone utility tiles ONLY: School Setting, Blogs, Videos, Suggestions (rendered small)
  const dbCount = employees.length + students.length;
  const utilityTiles: Array<{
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

  const categorySections = useMemo(() => {
    const byCat = new Map<ToolCategoryId, UnifiedToolItem[]>();
    for (const def of DASHBOARD_CATEGORY_DEFS) {
      byCat.set(def.id, []);
    }
    for (const tool of ALL_UNIFIED_TOOLS) {
      const list = byCat.get(tool.primaryCategory);
      if (list) list.push(tool);
    }
    return DASHBOARD_CATEGORY_DEFS.map((def) => ({
      ...def,
      tools: byCat.get(def.id) ?? [],
    })).filter((sec) => sec.tools.length > 0);
  }, []);

  const totalDashboardTools = useMemo(
    () => categorySections.reduce((sum, sec) => sum + sec.tools.length, 0),
    [categorySections]
  );

  const visibleSections = useMemo(
    () =>
      selectedCategory === 'all'
        ? categorySections
        : categorySections.filter((sec) => sec.id === selectedCategory),
    [categorySections, selectedCategory]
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
      <header className="mb-3 flex flex-col gap-0.5 sm:mb-4 sm:flex-row sm:items-baseline sm:justify-between">
        <h1 className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
          {isHi
            ? 'शाला सहायक — राजस्थान शिक्षक, पीईईओ एवं शालादर्पण टूल्स'
            : 'ShalaSahayak — Rajasthan Teacher, IFMS 3.0 & ShalaDarpan Tools'}
        </h1>
        <p className="text-[11.5px] font-medium text-[var(--text-muted)] sm:text-xs">
          {isHi
            ? 'निःशुल्क ऑफ़लाइन-रेडी वेतन, DA 60–63%, शिविरा व कार्यालय प्रपत्र केंद्र'
            : 'Free browser-local salary, DA 60–63%, Shivira & school administration desk'}
        </p>
      </header>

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
      </section>

      {/* 1. MINIMISED FAVOURITE & RECENT TOOLS STRIP */}
      <div className="mt-3 sm:mt-3.5">
        <PinnedToolsStrip lang={lang} onOpenTool={openUnifiedTool} maxItems={8} compact />
      </div>

      {/* 2. RUNNING TRENDING TOOLS STRIP (Auto-scrolling marquee, pauses on hover) */}
      <section
        aria-label={isHi ? 'ट्रेंडिंग टूल्स' : 'Trending Tools'}
        className="mt-2.5 flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 shadow-[var(--tile-shadow)]"
      >
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[var(--accent-heritage)]">
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isHi ? 'ट्रेंडिंग' : 'Trending'}</span>
        </span>
        <div className="ss-marquee-viewport min-w-0 flex-1 overflow-hidden">
          <div className="ss-marquee-track items-center gap-2">
            {[...TRENDING_TOOLS, ...TRENDING_TOOLS].map((tool, i) => (
              <a
                key={`${tool.key}-${i}`}
                href={tool.href}
                tabIndex={i >= TRENDING_TOOLS.length ? -1 : undefined}
                aria-hidden={i >= TRENDING_TOOLS.length ? true : undefined}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    openUnifiedTool(tool);
                  }
                }}
                title={tool.title[lang]}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <RichTileSvg icon={tool.icon} className="h-3.5 w-3.5 shrink-0" />
                <span>{tool.shortTitle[lang]}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 3A. COMPACT QUICK HUBS (School Setting, Blogs, Videos, Suggestions + Master Backup) */}
      <section aria-label={isHi ? 'त्वरित अनुभाग' : 'Quick Sections'} className="mt-3 sm:mt-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-2.5">
          {utilityTiles.map((tile) => (
            <IconTile
              key={tile.id}
              label={tile.label}
              sublabel={tile.sublabel}
              icon={tile.icon}
              tone={tile.tone}
              size="mini"
              href={tile.href}
              onClick={tile.onClick}
            />
          ))}

          {onOpenBackupModal && (
            <button
              type="button"
              onClick={onOpenBackupModal}
              className="icon-tile group relative col-span-2 flex min-h-[76px] w-full flex-col items-center justify-center px-2 py-2 text-center hover:border-amber-300/90 sm:col-span-1 sm:min-h-[86px] sm:py-2.5 dark:hover:border-amber-600/60"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-[11px] bg-white ring-1 ring-amber-100/90 shadow-[0_8px_22px_-4px_rgba(245,158,11,0.28)] transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 dark:bg-slate-800/95 dark:ring-amber-800/60 sm:h-9 sm:w-9 sm:rounded-[12px]"
              >
                <DatabaseBackup className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400 sm:h-5 sm:w-5" />
              </span>
              <span className="mt-1.5 line-clamp-2 px-1 text-center text-[10.5px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-[11.5px]">
                {isHi ? 'मास्टर डेटा बैकअप' : 'Master Backup'}
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-medium text-[var(--text-muted)]">
                {isHi ? 'एक्सपोर्ट / इम्पोर्ट' : 'Export / Import'}
              </span>
            </button>
          )}
        </div>
      </section>

      {/* 3B & 4. MAIN DASHBOARD — CATEGORY FILTER BAR + ALL OPERATIONAL TOOLS */}
      <section aria-labelledby="main-dashboard-heading" className="mt-5 sm:mt-6">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="main-dashboard-heading"
            className="text-xs font-bold tracking-wide text-[var(--text-secondary)]"
          >
            {isHi ? 'मुख्य डैशबोर्ड — सभी टूल्स' : 'Main Dashboard — All Tools'}
          </h2>
          <span className="font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)]">
            {selectedCategory === 'all'
              ? `${totalDashboardTools} ${isHi ? 'टूल्स' : 'tools'}`
              : `${visibleSections[0]?.tools.length ?? 0} ${isHi ? 'टूल्स' : 'tools'}`}
          </span>
        </div>

        {/* Option Filter Bar (Click PEEO, Karyalaya, Teacher, etc. to show only tools under that group) */}
        <div
          role="tablist"
          aria-label={isHi ? 'श्रेणी अनुसार फ़िल्टर' : 'Filter dashboard tools by category'}
          className="mb-4 flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
              selectedCategory === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-2xs dark:text-slate-950'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>{isHi ? 'सभी' : 'All'}</span>
            <span className="font-mono-tabular text-[10.5px] opacity-80">{totalDashboardTools}</span>
          </button>

          {categorySections.map((sec) => {
            const active = selectedCategory === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(sec.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-2xs dark:text-slate-950'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{isHi ? sec.hi : sec.en}</span>
                <span className="font-mono-tabular text-[10.5px] opacity-75">{sec.tools.length}</span>
              </button>
            );
          })}
        </div>

        {/* Categorized Tool Grids (PEEO, Karyalaya, Teacher, Incharge, Exam, Shivira, SD Tools, etc.) */}
        <div className="space-y-5">
          {visibleSections.map((sec) => (
            <div key={sec.id}>
              <div className="mb-2 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
                <h3 className="flex items-center gap-2 text-xs font-extrabold text-[var(--text-primary)] sm:text-[13px]">
                  <span>{isHi ? sec.hi : sec.en}</span>
                  <span className="font-mono-tabular text-[11px] font-medium text-[var(--text-muted)]">
                    · {sec.tools.length}
                  </span>
                </h3>
                {sec.subdomain ? (
                  <a
                    href={getSubdomainHref(sec.subdomain)}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onSelectSubdomain(sec.subdomain!);
                      }
                    }}
                    className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    <span>{isHi ? 'डेस्क खोलें' : 'Open Desk'}</span>
                    <ChevronRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : sec.workspaceHref ? (
                  <a
                    href={getWorkspaceHref(sec.workspaceHref)}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onOpenWorkspace(sec.workspaceHref!);
                      }
                    }}
                    className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    <span>{isHi ? 'सभी देखें' : 'View All'}</span>
                    <ChevronRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-2.5 md:grid-cols-6 lg:grid-cols-7">
                {sec.tools.map((tool) => (
                  <IconTile
                    key={tool.key}
                    label={tool.shortTitle[lang]}
                    icon={tool.icon}
                    tone={tool.tone}
                    size="mini"
                    href={tool.href}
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
            </div>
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
