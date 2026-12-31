import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Globe,
  Layers,
  Pin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useUserPrefs } from '../../context/UserPrefsContext';
import { BLOG_POSTS } from '../../data/blogPosts';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../../data/contentIndex';
import { PORTAL_GUIDE_PAGES, getPortalPageHref } from '../../data/portalPages';
import { SUBDOMAINS } from '../../data/subdomains';
import {
  ALL_UNIFIED_TOOLS,
  OFFICIAL_GOVT_PORTALS,
  type UnifiedToolItem,
} from '../../data/toolDirectory';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { RichTileSvg } from '../RichColorIcons';
import type {
  CalculatorId,
  Language,
  SubdomainId,
  WorkspaceToolId,
} from '../../types/portal';
import {
  getBlogHref,
  getCircularHref,
  getGuideHref,
  getLocalizedPath,
  getSubdomainHref,
  isPlainLeftClick,
} from '../../utils/routes';

type SearchCategory = 'all' | 'tools' | 'circulars' | 'guides' | 'portals';

interface FlatSearchItem {
  id: string;
  category: Exclude<SearchCategory, 'all'>;
  href: string;
  external?: boolean;
  titlePrimary: string;
  titleAlt: string;
  subtitle?: string;
  badge: string;
  score: number;
  tool?: UnifiedToolItem;
  portalId?: string;
  matchedAltOnly: boolean;
  onSelect: () => void;
}

export interface InstantSearchBarProps {
  lang: Language;
  initialQuery?: string;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onNavigatePath: (path: string) => void;
}

const QUICK_SEARCH_CHIPS = [
  { labelHi: 'MACP 9-18-27', labelEn: 'MACP 9-18-27', q: 'macp' },
  { labelHi: 'DA 63% एरियर', labelEn: 'DA 63% Arrear', q: 'DA 63' },
  { labelHi: 'शिविरा अवकाश', labelEn: 'Shivira Holidays', q: 'शिविरा' },
  { labelHi: 'IFMS 3.0', labelEn: 'IFMS 3.0', q: 'IFMS 3.0' },
  { labelHi: 'MDM पोषाहार', labelEn: 'MDM Poshan', q: 'पोषाहार' },
  { labelHi: 'शाला दर्पण', labelEn: 'ShalaDarpan', q: 'shaladarpan' },
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function tokenizeQuery(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 1)
    )
  ).slice(0, 6);
}

/**
 * Safely renders text with every matching keyword token highlighted inside <mark> tags.
 * Never uses dangerouslySetInnerHTML.
 */
function HighlightedText({
  text,
  tokens,
}: {
  text: string;
  tokens: string[];
}) {
  if (!text || tokens.length === 0) return <>{text}</>;
  const pattern = tokens
    .filter((t) => t.length >= 1)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|');
  if (!pattern) return <>{text}</>;

  const re = new RegExp(`(${pattern})`, 'giu');
  const parts = text.split(re);
  if (parts.length <= 1) return <>{text}</>;

  const tokenSet = new Set(tokens.map((t) => t.toLowerCase()));
  return (
    <>
      {parts.map((part, i) =>
        tokenSet.has(part.toLowerCase()) ? (
          <mark
            key={i}
            className="rounded-[3px] bg-[#fde785] px-0.5 font-semibold text-[#111827] dark:bg-[#fde785]/30 dark:text-[#fef08a]"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function scoreFields(
  tokens: string[],
  rawQuery: string,
  primaryTitle: string,
  altTitle: string,
  extraFields: Array<string | undefined>
): { score: number; matchedAltOnly: boolean } {
  const pLow = primaryTitle.toLowerCase();
  const aLow = altTitle.toLowerCase();
  const allExtras = extraFields.filter(Boolean).join(' ').toLowerCase();
  const haystack = `${pLow} ${aLow} ${allExtras}`;

  // Every token must match somewhere in the entry for crisp relevance
  for (const tok of tokens) {
    if (!haystack.includes(tok)) {
      return { score: 0, matchedAltOnly: false };
    }
  }

  let score = 0;
  let primaryHit = false;
  let altHit = false;

  if (pLow.includes(rawQuery)) {
    score += 40;
    primaryHit = true;
  } else if (aLow.includes(rawQuery)) {
    score += 34;
    altHit = true;
  }
  if (pLow.startsWith(rawQuery) || aLow.startsWith(rawQuery)) {
    score += 20;
  }

  for (const tok of tokens) {
    if (pLow.includes(tok)) {
      score += 12;
      primaryHit = true;
    }
    if (aLow.includes(tok)) {
      score += 10;
      altHit = true;
    }
    if (allExtras.includes(tok)) {
      score += 4;
    }
  }

  return {
    score,
    matchedAltOnly: !primaryHit && altHit,
  };
}

export function InstantSearchBar({
  lang,
  initialQuery = '',
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onNavigatePath,
}: InstantSearchBarProps) {
  const isHi = lang === 'hi';
  const altLang: Language = isHi ? 'en' : 'hi';
  const { isPinned, togglePin } = useUserPrefs();

  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const modalInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  // Global keyboard shortcut: '/' or Cmd/Ctrl+K focuses instant search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const isHidden = !containerRef.current || containerRef.current.offsetParent === null;
      if (isHidden) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => {
          if (window.innerWidth >= 1024) {
            desktopInputRef.current?.focus();
          } else {
            modalInputRef.current?.focus();
          }
        });
      } else if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => {
          if (window.innerWidth >= 1024) {
            desktopInputRef.current?.focus();
          } else {
            modalInputRef.current?.focus();
          }
        });
      } else if (e.key === 'Escape') {
        setOpen(false);
        desktopInputRef.current?.blur();
      }
    };

    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const rawQuery = query.trim().toLowerCase();
  const tokens = useMemo(() => tokenizeQuery(query), [query]);

  const grouped = useMemo(() => {
    if (tokens.length === 0) {
      return {
        tools: [] as FlatSearchItem[],
        circulars: [] as FlatSearchItem[],
        guides: [] as FlatSearchItem[],
        portals: [] as FlatSearchItem[],
        all: [] as FlatSearchItem[],
      };
    }

    const toHref = (path: string) => getLocalizedPath(path, lang);

    // 1. Homepage cards & all Tools/Calculators/Workspaces/Desks
    const tools: FlatSearchItem[] = [];
    for (const tool of ALL_UNIFIED_TOOLS) {
      const primary = tool.title[lang];
      const alt = tool.title[altLang];
      const { score, matchedAltOnly } = scoreFields(tokens, rawQuery, primary, alt, [
        tool.shortTitle.en,
        tool.shortTitle.hi,
        ...tool.keywords,
      ]);
      if (score <= 0) continue;
      const isCalc =
        tool.kind === 'calculator' ||
        Boolean(tool.isCalculator) ||
        tool.primaryCategory === 'calculators-hub';
      tools.push({
        id: `tool-${tool.key}`,
        category: 'tools',
        href: toHref(tool.href),
        titlePrimary: primary,
        titleAlt: alt,
        subtitle: tool.shortTitle[lang] !== primary ? tool.shortTitle[lang] : undefined,
        badge: isCalc
          ? isHi
            ? 'कैलकुलेटर'
            : 'Calculator'
          : isHi
            ? 'टूल'
            : 'Tool',
        score: score + 4, // Slight priority boost for direct tools/cards
        tool,
        matchedAltOnly,
        onSelect: () => {
          if (tool.kind === 'workspace') onOpenWorkspace(tool.targetId as WorkspaceToolId);
          else if (tool.kind === 'suite') onOpenSuiteTool(tool.targetId);
          else onOpenCalculator(tool.targetId as CalculatorId);
        },
      });
    }

    for (const sub of SUBDOMAINS) {
      if (sub.id === 'main') continue;
      const primary = sub.title[lang];
      const alt = sub.title[altLang];
      const { score, matchedAltOnly } = scoreFields(tokens, rawQuery, primary, alt, [
        sub.navLabel.en,
        sub.navLabel.hi,
        sub.summary.en,
        sub.summary.hi,
        sub.tagline.en,
        sub.tagline.hi,
        ...sub.keywords,
      ]);
      if (score <= 0) continue;
      tools.push({
        id: `desk-${sub.id}`,
        category: 'tools',
        href: toHref(getSubdomainHref(sub.id)),
        titlePrimary: primary,
        titleAlt: alt,
        subtitle: sub.summary[lang] || sub.tagline[lang],
        badge: isHi ? 'डेस्क / अनुभाग' : 'Section',
        score,
        matchedAltOnly,
        onSelect: () => onSelectSubdomain(sub.id),
      });
    }

    // 2. Circulars
    const circulars: FlatSearchItem[] = [];
    for (const c of CIRCULAR_INDEX) {
      const primary = c.title[lang];
      const alt = c.title[altLang];
      const { score, matchedAltOnly } = scoreFields(tokens, rawQuery, primary, alt, [
        c.orderNo,
        c.dateISO,
        ...c.keywords,
      ]);
      if (score <= 0) continue;
      const href = toHref(getCircularHref(c.id));
      circulars.push({
        id: `circ-${c.id}`,
        category: 'circulars',
        href,
        titlePrimary: primary,
        titleAlt: alt,
        subtitle: `${c.orderNo} · ${c.dateISO}`,
        badge: isHi ? 'परिपत्र' : 'Circular',
        score,
        matchedAltOnly,
        onSelect: () => onNavigatePath(href),
      });
    }

    // 3. Guides & Editorial Blogs
    const guides: FlatSearchItem[] = [];
    for (const g of GUIDE_INDEX) {
      const primary = g.title[lang];
      const alt = g.title[altLang];
      const { score, matchedAltOnly } = scoreFields(tokens, rawQuery, primary, alt, g.keywords);
      if (score <= 0) continue;
      const href = toHref(getGuideHref(g.slug));
      guides.push({
        id: `guide-${g.id}`,
        category: 'guides',
        href,
        titlePrimary: primary,
        titleAlt: alt,
        subtitle: isHi ? `${g.readMinutes} मिनट पठन` : `${g.readMinutes} min read`,
        badge: isHi ? 'गाइड' : 'Guide',
        score,
        matchedAltOnly,
        onSelect: () => onNavigatePath(href),
      });
    }

    for (const post of BLOG_POSTS) {
      const primary = isHi ? post.titleHi : post.titleEn;
      const alt = isHi ? post.titleEn : post.titleHi;
      const { score, matchedAltOnly } = scoreFields(tokens, rawQuery, primary, alt, [
        post.metaDescriptionEn,
        post.metaDescriptionHi,
        post.officialRef,
        post.slug.replace(/-/g, ' '),
      ]);
      if (score <= 0) continue;
      const href = toHref(getBlogHref(post.slug));
      guides.push({
        id: `blog-${post.slug}`,
        category: 'guides',
        href,
        titlePrimary: primary,
        titleAlt: alt,
        subtitle: isHi ? post.metaDescriptionHi : post.metaDescriptionEn,
        badge: isHi ? 'ब्लॉग गाइड' : 'Blog Guide',
        score: score + 2,
        matchedAltOnly,
        onSelect: () => onNavigatePath(href),
      });
    }

    // 4. Official Portals + Standalone Portal Guide Pages
    const portals: FlatSearchItem[] = [];
    for (const pg of PORTAL_GUIDE_PAGES) {
      const primary = pg.shortLabel[lang];
      const alt = pg.shortLabel[altLang];
      const { score, matchedAltOnly } = scoreFields(tokens, rawQuery, primary, alt, [
        pg.seoTitleEn,
        pg.seoTitleHi,
        pg.metaDescriptionEn,
        pg.metaDescriptionHi,
        pg.officialHost,
        pg.slug.replace(/-/g, ' '),
        ...pg.keywords,
      ]);
      if (score <= 0) continue;
      const href = toHref(getPortalPageHref(pg.slug));
      portals.push({
        id: `pg-${pg.slug}`,
        category: 'portals',
        href,
        titlePrimary: primary,
        titleAlt: alt,
        subtitle: pg.officialHost,
        badge: isHi ? 'पोर्टल गाइड' : 'Portal Guide',
        score: score + 3,
        portalId: pg.iconPortalId,
        matchedAltOnly,
        onSelect: () => onNavigatePath(href),
      });
    }

    for (const p of OFFICIAL_GOVT_PORTALS) {
      const primary = p.name[lang];
      const alt = p.name[altLang];
      const { score, matchedAltOnly } = scoreFields(tokens, rawQuery, primary, alt, [
        p.hostDisplay,
        ...p.keywords,
      ]);
      if (score <= 0) continue;
      portals.push({
        id: `portal-${p.id}`,
        category: 'portals',
        href: p.url,
        external: true,
        titlePrimary: primary,
        titleAlt: alt,
        subtitle: p.hostDisplay,
        badge: isHi ? 'आधिकारिक पोर्टल' : 'Official Site',
        score,
        portalId: p.id,
        matchedAltOnly,
        onSelect: () => {
          window.open(p.url, '_blank', 'noopener,noreferrer');
        },
      });
    }

    tools.sort((a, b) => b.score - a.score);
    circulars.sort((a, b) => b.score - a.score);
    guides.sort((a, b) => b.score - a.score);
    portals.sort((a, b) => b.score - a.score);

    const topTools = tools.slice(0, 10);
    const topCirculars = circulars.slice(0, 6);
    const topGuides = guides.slice(0, 8);
    const topPortals = portals.slice(0, 6);
    const all = [...topTools, ...topCirculars, ...topGuides, ...topPortals].sort(
      (a, b) => b.score - a.score
    );

    return {
      tools: topTools,
      circulars: topCirculars,
      guides: topGuides,
      portals: topPortals,
      all,
    };
  }, [tokens, rawQuery, lang, altLang, isHi, onNavigatePath, onOpenCalculator, onOpenSuiteTool, onOpenWorkspace, onSelectSubdomain]);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'all') return grouped.all.slice(0, 16);
    return grouped[activeCategory].slice(0, 16);
  }, [activeCategory, grouped]);

  useEffect(() => {
    setActiveIndex(0);
  }, [rawQuery, activeCategory]);

  const handleSelectItem = (item: FlatSearchItem) => {
    item.onSelect();
    setOpen(false);
    setQuery('');
    setActiveCategory('all');
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => (visibleItems.length ? (prev + 1) % visibleItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((prev) =>
        visibleItems.length ? (prev - 1 + visibleItems.length) % visibleItems.length : 0
      );
    } else if (e.key === 'Enter' && visibleItems[activeIndex]) {
      e.preventDefault();
      handleSelectItem(visibleItems[activeIndex]);
    }
  };

  const tabs: Array<{ id: SearchCategory; label: string; count: number }> = [
    { id: 'all', label: isHi ? 'सभी' : 'All', count: grouped.all.length },
    { id: 'tools', label: isHi ? 'टूल्स व कार्ड' : 'Tools', count: grouped.tools.length },
    { id: 'circulars', label: isHi ? 'परिपत्र' : 'Circulars', count: grouped.circulars.length },
    { id: 'guides', label: isHi ? 'गाइड व ब्लॉग' : 'Guides', count: grouped.guides.length },
    { id: 'portals', label: isHi ? 'पोर्टल' : 'Portals', count: grouped.portals.length },
  ];

  const renderResultIcon = (item: FlatSearchItem) => {
    if (item.tool) {
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white shadow-2xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700">
          <RichTileSvg icon={item.tool.icon} className="h-5 w-5" />
        </span>
      );
    }
    if (item.portalId) {
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-2xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700">
          <OfficialPortalLogo portalId={item.portalId} className="h-5 w-5" />
        </span>
      );
    }
    if (item.category === 'circulars') {
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60">
          <FileText className="h-4 w-4" aria-hidden="true" />
        </span>
      );
    }
    if (item.category === 'guides') {
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 dark:bg-indigo-950/50 dark:text-indigo-300 dark:ring-indigo-800/60">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-200/70 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-800/60">
        {item.category === 'portals' ? (
          <Globe className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Layers className="h-4 w-4" aria-hidden="true" />
        )}
      </span>
    );
  };

  const renderDropdownContent = () => (
    <div className="space-y-2.5">
      {/* Category filter strip when query active */}
      {tokens.length > 0 && (
        <div
          role="tablist"
          aria-label={isHi ? 'खोज श्रेणियाँ' : 'Search categories'}
          className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar"
        >
          {tabs.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#111827] text-white dark:bg-[#fde785] dark:text-[#111827]'
                    : 'bg-[#f3f4f8] text-[var(--text-secondary)] hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0 font-mono-tabular text-[10px] ${
                    active ? 'bg-white/20 text-white dark:bg-black/15 dark:text-[#111827]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Empty state: quick bilingual suggestions */}
      {tokens.length === 0 ? (
        <div className="space-y-2 py-1">
          <p className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-[var(--text-muted)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {isHi
                ? 'लोकप्रिय खोज — हिंदी या English दोनों में टाइप करें:'
                : 'Popular searches — type in English or हिंदी:'}
            </span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SEARCH_CHIPS.map((chip) => (
              <button
                key={chip.q}
                type="button"
                onClick={() => setQuery(chip.q)}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[#a8c3f9] hover:bg-[#e8efff] hover:text-[var(--accent-primary)] dark:hover:bg-slate-800"
              >
                {isHi ? chip.labelHi : chip.labelEn}
              </button>
            ))}
          </div>
          <p className="px-1 pt-1 text-[10.5px] text-[var(--text-muted)]">
            {isHi
              ? 'टिप: कार्ड, परिपत्र, गाइड, ब्लॉग और सभी पोर्टल तुरंत खोजें (शॉर्टकट: / या Ctrl+K)'
              : 'Tip: Instant match across cards, circulars, guides, blogs & portals (Shortcut: / or Ctrl+K)'}
          </p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="py-7 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {isHi ? `"${query}" के लिए कोई परिणाम नहीं मिला` : `No matches found for "${query}"`}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {isHi
              ? 'दूसरा शब्द आज़माएँ — जैसे MACP, DA 63, शिविरा, MDM या शाला दर्पण।'
              : 'Try another term like MACP, DA 63, Shivira, MDM, or शाला दर्पण.'}
          </p>
        </div>
      ) : (
        <ul
          role="listbox"
          aria-label={isHi ? 'खोज परिणाम' : 'Search results'}
          className="max-h-[58vh] space-y-1 overflow-y-auto pr-0.5"
        >
          {visibleItems.map((item, idx) => {
            const isHighlighted = idx === activeIndex;
            const pinned = item.tool ? isPinned(item.tool.key) : false;
            return (
              <li
                key={item.id}
                role="option"
                aria-selected={isHighlighted}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                  isHighlighted
                    ? 'bg-[#e8efff]/80 dark:bg-slate-800'
                    : 'hover:bg-[var(--bg-canvas)]'
                }`}
              >
                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (item.external) {
                      setOpen(false);
                      return;
                    }
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      handleSelectItem(item);
                    }
                  }}
                  className="flex min-w-0 flex-1 items-start gap-2.5"
                >
                  {renderResultIcon(item)}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
                        <HighlightedText text={item.titlePrimary} tokens={tokens} />
                      </span>
                      <span className="shrink-0 rounded-full bg-[#f3f4f8] px-1.5 py-0.5 text-[9.5px] font-bold text-[var(--text-secondary)] dark:bg-slate-700/80 dark:text-slate-200">
                        {item.badge}
                      </span>
                    </div>
                    {item.matchedAltOnly && (
                      <p className="mt-0.5 truncate text-[11px] font-medium text-[var(--text-secondary)]">
                        <HighlightedText text={item.titleAlt} tokens={tokens} />
                      </p>
                    )}
                    {item.subtitle && (
                      <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                        <HighlightedText text={item.subtitle} tokens={tokens} />
                      </p>
                    )}
                  </div>
                </a>

                <div className="flex shrink-0 items-center gap-1">
                  {item.tool && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePin(item.tool!.key);
                      }}
                      title={pinned ? (isHi ? 'पिन हटाएँ' : 'Unpin') : isHi ? 'पिन करें' : 'Pin'}
                      aria-label={pinned ? 'Unpin' : 'Pin'}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                        pinned
                          ? 'text-[var(--accent-primary)]'
                          : 'text-[var(--text-muted)] hover:bg-white hover:text-[var(--accent-primary)] dark:hover:bg-slate-700'
                      }`}
                    >
                      <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
                    </button>
                  )}
                  {item.external && (
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  return (
    <div ref={containerRef} className="relative flex items-center">
      {/* Desktop inline top-bar search pill (always visible on ALL pages including homepage) */}
      <div className="relative hidden lg:flex lg:items-center">
        <Search
          className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--accent-primary)]"
          aria-hidden="true"
        />
        <input
          ref={desktopInputRef}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          aria-label={isHi ? 'तुरंत खोजें (English / हिंदी)' : 'Instant search (English / Hindi)'}
          placeholder={isHi ? 'खोजें: टूल्स, परिपत्र, गाइड…' : 'Search tools, circulars…'}
          className="h-9 w-44 rounded-full border border-[var(--border-subtle)] bg-[#f3f4f8] pl-8 pr-8 text-xs font-medium text-[var(--text-primary)] transition-all duration-150 placeholder:text-[var(--text-muted)] focus:w-64 focus:border-[#a8c3f9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3b5bdb]/15 xl:w-56 xl:focus:w-72 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              desktopInputRef.current?.focus();
            }}
            aria-label={isHi ? 'खोज साफ़ करें' : 'Clear search'}
            className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-slate-200/70 hover:text-[var(--text-primary)] dark:hover:bg-slate-700"
          >
            <X className="h-3 w-3" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2.5 hidden rounded border border-slate-300/80 bg-white/80 px-1 py-0.5 font-mono text-[9.5px] font-semibold text-slate-500 xl:inline dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300">
            /
          </kbd>
        )}
      </div>

      {/* Tablet / Mobile search trigger button (always visible including homepage) */}
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setTimeout(() => modalInputRef.current?.focus(), 20);
        }}
        aria-label={isHi ? 'तुरंत खोजें' : 'Open instant search'}
        aria-expanded={open}
        title={isHi ? 'खोजें (English / हिंदी)' : 'Search (English / Hindi)'}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f4f8] text-[#111827] transition-colors hover:bg-[#e5e9f2] lg:hidden dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Desktop anchored instant results dropdown */}
      {open && (
        <div className="hidden lg:block lg:absolute lg:right-0 lg:top-[calc(100%+0.6rem)] lg:z-50 lg:w-[460px] lg:rounded-2xl lg:border lg:border-[var(--border-subtle)] lg:bg-[var(--bg-surface)] lg:p-3.5 lg:shadow-[0_20px_50px_-15px_rgba(17,24,39,0.22)] dark:lg:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.65)]">
          {renderDropdownContent()}
        </div>
      )}

      {/* Mobile / Tablet full-width instant search panel */}
      {open && (
        <div className="fixed inset-x-3 top-[62px] z-50 mx-auto max-w-xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[var(--text-primary)] shadow-[0_20px_50px_-15px_rgba(17,24,39,0.28)] lg:hidden">
          <div className="relative mb-2.5 flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--accent-primary)]" />
            <input
              ref={modalInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={
                isHi
                  ? 'टूल्स, परिपत्र, गाइड या पोर्टल खोजें…'
                  : 'Search tools, circulars, guides, portals…'
              }
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-16 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <div className="absolute right-2 flex items-center gap-1">
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    modalInputRef.current?.focus();
                  }}
                  aria-label={isHi ? 'साफ़ करें' : 'Clear'}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-slate-200/70"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-slate-200/70 dark:hover:bg-slate-700"
              >
                {isHi ? 'बंद' : 'Close'}
              </button>
            </div>
          </div>
          {renderDropdownContent()}
        </div>
      )}
    </div>
  );
}
