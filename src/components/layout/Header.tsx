import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  DatabaseBackup,
  FileText,
  Languages,
  Menu,
  Moon,
  Pin,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useUserPrefs } from '../../context/UserPrefsContext';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../../data/contentIndex';
import { UI_COPY } from '../../data/i18n';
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
  ThemeMode,
  WorkspaceToolId,
} from '../../types/portal';
import {
  getCircularHref,
  getGuideHref,
  getPortalsHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { BRAND_LOGO_PATH } from '../../utils/siteConstants';

export type PrimaryNavId = 'home' | 'portals' | 'office' | 'teacher' | 'formats' | 'calculators' | 'other';

export interface HeaderProps {
  lang: Language;
  theme: ThemeMode;
  isHub?: boolean;
  activeNavId?: PrimaryNavId;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onNavigatePath: (path: string) => void;
  onOpenBackupModal?: () => void;
  initialSearchQuery?: string;
}

/**
 * Clean 3-zone header:
 * Zone 1: Brand logo + wordmark
 * Zone 2: 5 concise single-line primary navigation links (desktop) + collapsible mobile nav drawer
 * Zone 3: Quick search button (inner pages), Bookmark Website, Language switcher (Hindi/English), Theme toggle
 */
export function Header({
  lang,
  theme,
  isHub = false,
  activeNavId = 'home',
  onToggleLang,
  onToggleTheme,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onNavigatePath,
  onOpenBackupModal,
  initialSearchQuery = '',
}: HeaderProps) {
  const copy = UI_COPY[lang];
  const isHi = lang === 'hi';
  const { siteBookmarked, toggleSiteBookmark, isPinned, togglePin } = useUserPrefs();

  const [bookmarkToast, setBookmarkToast] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState(initialSearchQuery);
  const headerRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialSearchQuery) {
      setQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleBookmarkClick = () => {
    toggleSiteBookmark();
    setBookmarkToast(true);
    setTimeout(() => setBookmarkToast(false), 3200);
  };

  const openUnifiedTool = (tool: UnifiedToolItem) => {
    if (tool.kind === 'workspace') {
      onOpenWorkspace(tool.targetId as WorkspaceToolId);
    } else if (tool.kind === 'suite') {
      onOpenSuiteTool(tool.targetId);
    } else {
      onOpenCalculator(tool.targetId as CalculatorId);
    }
    setQuery('');
    setSearchOpen(false);
  };

  const normalizedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return { tools: [], portals: [], desks: [], docs: [], total: 0 };
    const hit = (fields: Array<string | undefined>) =>
      fields.some((f) => f && f.toLowerCase().includes(normalizedQuery));

    const tools = ALL_UNIFIED_TOOLS.filter((t) =>
      hit([t.title.en, t.title.hi, t.shortTitle.en, t.shortTitle.hi, ...t.keywords])
    ).slice(0, 8);

    const portals = OFFICIAL_GOVT_PORTALS.filter((p) =>
      hit([p.name.en, p.name.hi, p.hostDisplay, ...p.keywords])
    ).slice(0, 4);

    const desks = SUBDOMAINS.filter(
      (s) => s.id !== 'main' && hit([s.title.en, s.title.hi, s.navLabel.en, s.navLabel.hi, ...s.keywords])
    ).slice(0, 4);

    const docs = [
      ...GUIDE_INDEX.filter((g) => hit([g.title.en, g.title.hi, ...g.keywords]))
        .slice(0, 3)
        .map((g) => {
          const href = getGuideHref(g.slug);
          return {
            id: `g-${g.id}`,
            title: g.title[lang],
            href,
            onOpen: () => onNavigatePath(href),
          };
        }),
      ...CIRCULAR_INDEX.filter((c) => hit([c.title.en, c.title.hi, c.orderNo, ...c.keywords]))
        .slice(0, 2)
        .map((c) => {
          const href = getCircularHref(c.id);
          return {
            id: `c-${c.id}`,
            title: c.title[lang],
            href,
            onOpen: () => onNavigatePath(href),
          };
        }),
    ];

    return {
      tools,
      portals,
      desks,
      docs,
      total: tools.length + portals.length + desks.length + docs.length,
    };
  }, [normalizedQuery, lang, onNavigatePath]);

  const navLinks: Array<{
    id: PrimaryNavId;
    label: string;
    href: string;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'home',
      label: isHi ? 'होम' : 'Home',
      href: '/',
      active: activeNavId === 'home',
      onClick: () => onSelectSubdomain('main'),
    },
    {
      id: 'portals',
      label: isHi ? 'पोर्टल ऐप' : 'Portals',
      href: getPortalsHref(),
      active: activeNavId === 'portals',
      onClick: () => onNavigatePath(getPortalsHref()),
    },
    {
      id: 'office',
      label: isHi ? 'कार्यालय' : 'Office',
      href: getSubdomainHref('office'),
      active: activeNavId === 'office',
      onClick: () => onSelectSubdomain('office'),
    },
    {
      id: 'teacher',
      label: isHi ? 'शिक्षक' : 'Teacher',
      href: getSubdomainHref('teacher'),
      active: activeNavId === 'teacher',
      onClick: () => onSelectSubdomain('teacher'),
    },
    {
      id: 'formats',
      label: isHi ? 'फ़ॉर्मेट्स' : 'Formats',
      href: getWorkspaceHref('formats-hub'),
      active: activeNavId === 'formats',
      onClick: () => onOpenWorkspace('formats-hub'),
    },
    {
      id: 'calculators',
      label: isHi ? 'कैलकुलेटर' : 'Calculators',
      href: getWorkspaceHref('calculators-hub'),
      active: activeNavId === 'calculators',
      onClick: () => onOpenWorkspace('calculators-hub'),
    },
  ];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-white/10 bg-[#0b453c] text-white shadow-xs"
    >
      <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-7 lg:px-10">
        <div className="flex h-13 items-center justify-between gap-2 sm:h-14 sm:gap-3">
          {/* Zone 1: Brand Identity */}
          <a
            href="/"
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                setMobileMenuOpen(false);
                onSelectSubdomain('main');
              }
            }}
            className="flex min-w-0 shrink-0 items-center gap-2 whitespace-nowrap transition-opacity hover:opacity-90 sm:gap-2.5"
          >
            <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-xs sm:h-8 sm:w-8">
              <img
                src={BRAND_LOGO_PATH}
                alt={copy.brandName}
                width={32}
                height={32}
                decoding="async"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-[15px] font-extrabold tracking-tight text-white sm:text-base">
              {isHi ? 'शाला सहायक' : 'ShalaSahayak'}
            </span>
          </a>

          {/* Zone 2: Minimal Single-Line Navigation (Desktop) */}
          <nav
            aria-label={isHi ? 'मुख्य नेविगेशन' : 'Primary Navigation'}
            className="hidden items-center gap-1 md:flex"
          >
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    item.onClick();
                  }
                }}
                aria-current={item.active ? 'page' : undefined}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  item.active
                    ? 'bg-white/16 text-[#f6c445]'
                    : 'text-emerald-100/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Quick Actions */}
          <div className="relative flex shrink-0 items-center gap-1 sm:gap-1.5" ref={searchRef}>
            {!isHub && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen((prev) => !prev);
                  setTimeout(() => inputRef.current?.focus(), 20);
                }}
                aria-label={copy.searchAriaLabel}
                title={isHi ? 'खोजें' : 'Search'}
                className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 sm:h-9 sm:w-9"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {onOpenBackupModal && (
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setMobileMenuOpen(false);
                  onOpenBackupModal();
                }}
                aria-label={isHi ? 'मास्टर डेटा एक्सपोर्ट / इम्पोर्ट' : 'Master Data Export / Import'}
                title={
                  isHi
                    ? 'ऑटो-सेव्ड · मास्टर डेटा एक्सपोर्ट / इम्पोर्ट'
                    : 'Auto-Saved · Master Data Export / Import'
                }
                className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#f6c445] transition-colors hover:bg-white/20 sm:h-9 sm:w-9"
              >
                <DatabaseBackup className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleBookmarkClick}
              aria-label={
                siteBookmarked
                  ? isHi
                    ? 'पसंदीदा वेबसाइट में सहेजा गया'
                    : 'Saved as Favourite Website'
                  : isHi
                    ? 'वेबसाइट को पसंदीदा में पिन करें'
                    : 'Pin Website to Favourites'
              }
              title={
                siteBookmarked
                  ? isHi
                    ? 'पसंदीदा में सहेजा गया (Ctrl+D)'
                    : 'Bookmarked (Ctrl+D)'
                  : isHi
                    ? 'पसंदीदा वेबसाइट पिन करें'
                    : 'Pin Website'
              }
              className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors sm:flex ${
                siteBookmarked
                  ? 'border-[#f6c445]/60 bg-[#f6c445]/20 text-[#f6c445]'
                  : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${siteBookmarked ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={copy.langSwitchAria}
              title={copy.langSwitchAria}
              className="flex h-8.5 items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/20 sm:h-9 sm:gap-1.5 sm:px-2.5"
            >
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sm:hidden">{isHi ? 'EN' : 'हिं'}</span>
              <span className="hidden sm:inline">{isHi ? 'English' : 'हिंदी'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? copy.themeToLightAria : copy.themeToDarkAria}
              title={theme === 'dark' ? copy.themeToLightAria : copy.themeToDarkAria}
              className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 sm:h-9 sm:w-9"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-expanded={mobileMenuOpen}
              aria-label={isHi ? 'मेनू खोलें' : 'Toggle menu'}
              className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Subtle Bookmark Confirmation Popover */}
            {bookmarkToast && (
              <div
                role="status"
                className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] shadow-lg"
              >
                {siteBookmarked
                  ? isHi
                    ? 'पसंदीदा में पिन किया गया! ब्राउज़र बुकमार्क हेतु Ctrl+D दबाएँ।'
                    : 'Pinned to favourites! Press Ctrl+D to bookmark in browser.'
                  : isHi
                    ? 'पसंदीदा पिन हटाया गया।'
                    : 'Removed from favourites.'}
              </div>
            )}

            {/* Compact Quick Search Dropdown (inner pages) */}
            {searchOpen && (
              <div className="fixed inset-x-3 top-[58px] z-50 mx-auto max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[var(--text-primary)] shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+0.5rem)] sm:w-[400px]">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
                  <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={isHi ? 'टूल, प्रपत्र या पोर्टल खोजें...' : 'Search tools, forms, portals...'}
                    className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-9 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={isHi ? 'साफ़ करें' : 'Clear'}
                      className="absolute right-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {normalizedQuery.length > 0 && (
                  <div className="mt-2 max-h-[60vh] divide-y divide-[var(--border-subtle)] overflow-y-auto">
                    {searchResults.total === 0 ? (
                      <p className="py-5 text-center text-xs text-[var(--text-muted)]">
                        {isHi ? 'कोई परिणाम नहीं मिला।' : 'No matching results.'}
                      </p>
                    ) : (
                      <>
                        {searchResults.tools.length > 0 && (
                          <div className="py-1.5">
                            {searchResults.tools.map((tool) => {
                              const pinned = isPinned(tool.key);
                              return (
                                <div
                                  key={tool.key}
                                  className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-[var(--bg-subtle)]"
                                >
                                  <a
                                    href={tool.href}
                                    onClick={(e) => {
                                      if (isPlainLeftClick(e)) {
                                        e.preventDefault();
                                        openUnifiedTool(tool);
                                      }
                                    }}
                                    className="flex min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-[var(--text-primary)]"
                                  >
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white shadow-2xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700">
                                      <RichTileSvg icon={tool.icon} className="h-4 w-4" />
                                    </span>
                                    <span className="truncate">{tool.title[lang]}</span>
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => togglePin(tool.key)}
                                    aria-label={pinned ? 'Unpin' : 'Pin'}
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                                      pinned
                                        ? 'text-[var(--accent-primary)]'
                                        : 'text-[var(--text-muted)] hover:text-[var(--accent-primary)]'
                                    }`}
                                  >
                                    <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {searchResults.portals.length > 0 && (
                          <div className="py-1.5">
                            {searchResults.portals.map((p) => (
                              <a
                                key={p.id}
                                href={p.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setSearchOpen(false)}
                                className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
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
                        )}
                        {searchResults.docs.length > 0 && (
                          <div className="py-1.5">
                            {searchResults.docs.map((doc) => (
                              <a
                                key={doc.id}
                                href={doc.href}
                                onClick={(e) => {
                                  if (isPlainLeftClick(e)) {
                                    e.preventDefault();
                                    doc.onOpen();
                                    setSearchOpen(false);
                                  }
                                }}
                                className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                              >
                                <span className="truncate">{doc.title}</span>
                                <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                              </a>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Quick Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label={isHi ? 'मोबाइल नेविगेशन' : 'Mobile Navigation'}
          className="border-t border-white/10 bg-[#083830] px-3 py-2.5 md:hidden"
        >
          <div className="grid grid-cols-3 gap-1.5">
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    item.onClick();
                    setMobileMenuOpen(false);
                  }
                }}
                aria-current={item.active ? 'page' : undefined}
                className={`flex h-9 items-center justify-center rounded-xl px-2 text-xs font-semibold text-center transition-colors ${
                  item.active
                    ? 'bg-white/18 text-[#f6c445]'
                    : 'bg-white/8 text-emerald-50 hover:bg-white/14'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href={getSubdomainHref('peeo')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onSelectSubdomain('peeo');
                  setMobileMenuOpen(false);
                }
              }}
              className="flex h-9 items-center justify-center rounded-xl bg-white/8 px-2 text-xs font-semibold text-emerald-50 transition-colors hover:bg-white/14"
            >
              {isHi ? 'पीईईओ' : 'PEEO'}
            </a>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
            <a
              href={getWorkspaceHref('suggestions-hub')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenWorkspace('suggestions-hub');
                  setMobileMenuOpen(false);
                }
              }}
              className="text-xs font-semibold text-[#f6c445] hover:underline"
            >
              {isHi ? 'टूल सुझाव व योगदानकर्ता →' : 'Suggest Tool & Contributors →'}
            </a>
            <button
              type="button"
              onClick={() => {
                handleBookmarkClick();
                setMobileMenuOpen(false);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 text-xs font-semibold text-white"
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${siteBookmarked ? 'fill-current text-[#f6c445]' : ''}`}
                aria-hidden="true"
              />
              <span>{siteBookmarked ? (isHi ? 'पिन है' : 'Pinned') : isHi ? 'पिन करें' : 'Bookmark'}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
