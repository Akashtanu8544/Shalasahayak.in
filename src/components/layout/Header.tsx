import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  DatabaseBackup,
  Languages,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { useUserPrefs } from '../../context/UserPrefsContext';
import { UI_COPY } from '../../data/i18n';
import { InstantSearchBar } from './InstantSearchBar';
import type {
  CalculatorId,
  Language,
  SubdomainId,
  ThemeMode,
  WorkspaceToolId,
} from '../../types/portal';
import {
  getAppsHref,
  getPortalsHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { BRAND_LOGO_PATH } from '../../utils/siteConstants';

export type PrimaryNavId = 'home' | 'portals' | 'apps' | 'tools' | 'blogs' | 'shivira' | 'office' | 'teacher' | 'formats' | 'calculators' | 'other';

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
 * Clean frosted white header inspired by the redesigned layout:
 * - Zone 1: Original ShalaSahayak.in logo + single-line wordmark
 * - Zone 2: Soft-bordered navigation rail with vibrant royal-indigo active pill
 * - Zone 3: Quick functional actions (Search on inner pages, Master Backup, Bookmark, HI/EN, Theme, Mobile Menu)
 */
export function Header({
  lang,
  theme,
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
  const { siteBookmarked, toggleSiteBookmark } = useUserPrefs();

  const [bookmarkToast, setBookmarkToast] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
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
      label: isHi ? 'पोर्टल ऐप्स' : 'Portals',
      href: getPortalsHref(),
      active: activeNavId === 'portals',
      onClick: () => onNavigatePath(getPortalsHref()),
    },
    {
      id: 'formats',
      label: isHi ? 'सभी टूल्स' : 'Tools',
      href: getWorkspaceHref('formats-hub'),
      active: activeNavId === 'formats' || activeNavId === 'tools',
      onClick: () => onOpenWorkspace('formats-hub'),
    },
    {
      id: 'blogs',
      label: isHi ? 'ब्लॉग्स' : 'Blogs',
      href: getSubdomainHref('blogs'),
      active: activeNavId === 'blogs',
      onClick: () => onSelectSubdomain('blogs'),
    },
    {
      id: 'shivira',
      label: isHi ? 'शिविरा' : 'Shivira',
      href: getSubdomainHref('shivira'),
      active: activeNavId === 'shivira',
      onClick: () => onSelectSubdomain('shivira'),
    },
    {
      id: 'calculators',
      label: isHi ? 'कैलकुलेटर' : 'Calculators',
      href: getWorkspaceHref('calculators-hub'),
      active: activeNavId === 'calculators',
      onClick: () => onOpenWorkspace('calculators-hub'),
    },
    {
      id: 'apps',
      label: isHi ? 'ऐप' : 'Apps',
      href: getAppsHref(),
      active: activeNavId === 'apps',
      onClick: () => onNavigatePath(getAppsHref()),
    },
  ];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/95 text-[var(--text-primary)] backdrop-blur-md dark:bg-[#0c111d]/92"
    >
      <div className="mx-auto w-full max-w-full px-3 sm:px-7 lg:px-10">
        <div className="flex h-14 items-center justify-between gap-3 sm:h-16 sm:gap-6">
          {/* Zone 1: Original ShalaSahayak.in Logo + Single-Line Brand Title */}
          <a
            href="/"
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                setMobileMenuOpen(false);
                onSelectSubdomain('main');
              }
            }}
            className="flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap transition-opacity hover:opacity-90"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-1 ring-[#e7eaf1] sm:h-10 sm:w-10 dark:ring-slate-700">
              <img
                src={BRAND_LOGO_PATH}
                alt={copy.brandName}
                width={40}
                height={40}
                decoding="async"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-[16px] font-bold tracking-tight text-[var(--text-primary)] sm:text-lg">
              {isHi ? 'शाला सहायक' : 'ShalaSahayak'}
            </span>
          </a>

          {/* Zone 2: Soft Floating Navigation Rail (Desktop) */}
          <nav
            aria-label={isHi ? 'मुख्य नेविगेशन' : 'Primary Navigation'}
            className="hidden items-center gap-1 rounded-full bg-[#f3f4f8] p-1 lg:flex dark:bg-slate-800/80"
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
                className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 xl:px-3.5 xl:text-[13px] ${
                  item.active
                    ? 'nav-pill-active'
                    : 'text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)] dark:hover:bg-slate-700/80 dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Tablet Condensed Nav */}
          <nav
            aria-label={isHi ? 'नेविगेशन' : 'Tablet Navigation'}
            className="hidden items-center gap-1 rounded-full bg-[#f3f4f8] p-1 md:flex lg:hidden dark:bg-slate-800/80"
          >
            {navLinks.slice(0, 5).map((item) => (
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
                className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                  item.active
                    ? 'nav-pill-active'
                    : 'text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)] dark:hover:bg-slate-700/80 dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Quick Functional Actions (Search removed on Desktop Header; kept compact for Mobile/Tablet) */}
          <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="lg:hidden">
              <InstantSearchBar
                lang={lang}
                initialQuery={initialSearchQuery}
                onSelectSubdomain={onSelectSubdomain}
                onOpenCalculator={onOpenCalculator}
                onOpenWorkspace={onOpenWorkspace}
                onOpenSuiteTool={onOpenSuiteTool}
                onNavigatePath={onNavigatePath}
              />
            </div>

            {onOpenBackupModal && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBackupModal();
                }}
                aria-label={isHi ? 'मास्टर डेटा एक्सपोर्ट / इम्पोर्ट' : 'Master Data Export / Import'}
                title={
                  isHi
                    ? 'ऑटो-सेव्ड · मास्टर डेटा एक्सपोर्ट / इम्पोर्ट'
                    : 'Auto-Saved · Master Data Export / Import'
                }
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f4f8] text-[#111827] transition-colors hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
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
              className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors sm:flex ${
                siteBookmarked
                  ? 'bg-[#fde785] text-[#111827] hover:bg-[#f6d55c] dark:bg-amber-500/25 dark:text-amber-200'
                  : 'bg-[#f3f4f8] text-[#111827] hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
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
              className="flex h-9 items-center gap-1.5 rounded-full bg-[#f3f4f8] px-3 text-xs font-semibold text-[#111827] whitespace-nowrap shrink-0 transition-colors hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Languages className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span className="sm:hidden">{isHi ? 'EN' : 'हिं'}</span>
              <span className="hidden sm:inline">{isHi ? 'हिन्दी / EN' : 'EN / हिन्दी'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? copy.themeToLightAria : copy.themeToDarkAria}
              title={theme === 'dark' ? copy.themeToLightAria : copy.themeToDarkAria}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f4f8] text-[#111827] transition-colors hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-expanded={mobileMenuOpen}
              aria-label={isHi ? 'मेनू खोलें' : 'Toggle menu'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f4f8] text-[#111827] transition-colors hover:bg-[#e5e9f2] md:hidden dark:bg-slate-800 dark:text-slate-100"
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
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Quick Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label={isHi ? 'मोबाइल नेविगेशन' : 'Mobile Navigation'}
          className="border-t border-[var(--border-subtle)] bg-white px-3 py-3 shadow-lg md:hidden dark:bg-[#0f162a]"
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
                    ? 'nav-pill-active'
                    : 'bg-[#f3f4f8] text-[var(--text-primary)] hover:bg-[#e8efff] hover:text-[var(--accent-primary)] dark:bg-slate-800'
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
              className="flex h-9 items-center justify-center rounded-xl bg-[#f3f4f8] px-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[#e8efff] hover:text-[var(--accent-primary)] dark:bg-slate-800"
            >
              {isHi ? 'पीईईओ' : 'PEEO'}
            </a>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
            <a
              href={getWorkspaceHref('suggestions-hub')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenWorkspace('suggestions-hub');
                  setMobileMenuOpen(false);
                }
              }}
              className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              {isHi ? 'टूल सुझाव व योगदानकर्ता →' : 'Suggest Tool & Contributors →'}
            </a>
            <button
              type="button"
              onClick={() => {
                handleBookmarkClick();
                setMobileMenuOpen(false);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[#f6f8fd] px-2.5 text-xs font-semibold text-[var(--text-primary)] dark:bg-slate-800"
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${siteBookmarked ? 'fill-current text-[var(--accent-primary)]' : ''}`}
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
