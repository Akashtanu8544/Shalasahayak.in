import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Languages,
  Menu,
  Moon,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import { useUserPrefs } from '../../context/UserPrefsContext';
import { UI_COPY } from '../../data/i18n';
import type {
  CalculatorId,
  Language,
  SubdomainId,
  ThemeMode,
  WorkspaceToolId,
} from '../../types/portal';
import { triggerHaptic } from '../../utils/haptics';
import {
  getAppsHref,
  getOrdersHref,
  getPortalsHref,
  getProfileHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { BRAND_LOGO_PATH } from '../../utils/siteConstants';

export type PrimaryNavId =
  | 'home'
  | 'portals'
  | 'apps'
  | 'orders'
  | 'profile'
  | 'tools'
  | 'blogs'
  | 'shivira'
  | 'office'
  | 'teacher'
  | 'formats'
  | 'calculators'
  | 'other';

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
 * Consistent Global Header used throughout the ENTIRE ShalaSahayak.in website
 * (Homepage, Portals, Calculators, Tools, Orders, Blogs, Profile, Apps & Standalone Tools).
 */
export function Header({
  lang,
  theme,
  activeNavId = 'home',
  onToggleLang,
  onToggleTheme,
  onSelectSubdomain,
  onOpenWorkspace,
  onNavigatePath,
}: HeaderProps) {
  const copy = UI_COPY[lang];
  const isHi = lang === 'hi';
  const { siteBookmarked, toggleSiteBookmark } = useUserPrefs();
  const { schoolProfile } = useSchoolData();

  const savedUserName = (schoolProfile.userName || '').trim();
  const hasWorkspace = Boolean(savedUserName || (schoolProfile.schoolName || '').trim());

  const [bookmarkToast, setBookmarkToast] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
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
    triggerHaptic('selection');
    toggleSiteBookmark();
    setBookmarkToast(true);
    setTimeout(() => setBookmarkToast(false), 3000);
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
      label: isHi ? 'पोर्टल' : 'Portals',
      href: getPortalsHref(),
      active: activeNavId === 'portals',
      onClick: () => onNavigatePath(getPortalsHref()),
    },
    {
      id: 'formats',
      label: isHi ? 'टूल्स' : 'Tools',
      href: getWorkspaceHref('formats-hub'),
      active: activeNavId === 'formats' || activeNavId === 'tools',
      onClick: () => onOpenWorkspace('formats-hub'),
    },
    {
      id: 'calculators',
      label: isHi ? 'कैलकुलेटर' : 'Calculators',
      href: getWorkspaceHref('calculators-hub'),
      active: activeNavId === 'calculators',
      onClick: () => onOpenWorkspace('calculators-hub'),
    },
    {
      id: 'orders',
      label: isHi ? 'आदेश' : 'Orders',
      href: getOrdersHref(),
      active: activeNavId === 'orders',
      onClick: () => onNavigatePath(getOrdersHref()),
    },
    {
      id: 'blogs',
      label: isHi ? 'ब्लॉग' : 'Blogs',
      href: getSubdomainHref('blogs'),
      active: activeNavId === 'blogs',
      onClick: () => onSelectSubdomain('blogs'),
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
      className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-white/95 text-[var(--text-primary)] backdrop-blur-md dark:bg-[#0c111d]/92"
    >
      <div className="mx-auto w-full max-w-[1440px] px-3.5 sm:px-6 lg:px-8">
        <div className="flex h-15 items-center justify-between gap-2.5 sm:h-16 sm:gap-4">
          {/* Left: Original ShalaSahayak Logo + Brand */}
          <a
            href="/"
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                setMobileMenuOpen(false);
                onSelectSubdomain('main');
              }
            }}
            className="haptic-tap flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 ring-1 ring-slate-200 sm:h-10 sm:w-10 dark:bg-slate-800 dark:ring-slate-700">
              <img
                src={BRAND_LOGO_PATH}
                alt={copy.brandName}
                width={40}
                height={40}
                decoding="async"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-[17px] font-extrabold tracking-tight text-[var(--text-primary)] sm:text-xl">
              {isHi ? 'शाला सहायक' : 'ShalaSahayak'}
            </span>
          </a>

          {/* Center: Clean Consistent Floating Nav Rail */}
          <nav
            aria-label={isHi ? 'मुख्य नेविगेशन' : 'Primary Navigation'}
            className="hidden items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[#f4f6fa] p-1 lg:flex dark:bg-slate-800/80"
          >
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    triggerHaptic('selection');
                    item.onClick();
                  }
                }}
                aria-current={item.active ? 'page' : undefined}
                className={`haptic-tap rounded-full px-3.5 py-1.5 text-[13.5px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                  item.active
                    ? 'nav-pill-active'
                    : 'text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)] dark:hover:bg-slate-700/80 dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Profile Workspace + Bookmark + Lang + Theme + Mobile Drawer */}
          <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={getProfileHref()}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onNavigatePath(getProfileHref());
                }
              }}
              aria-current={activeNavId === 'profile' ? 'page' : undefined}
              title={savedUserName || (isHi ? 'अपना वर्कस्पेस सेट करें' : 'Set Your Workspace')}
              className={`haptic-tap inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                activeNavId === 'profile'
                  ? 'nav-pill-active'
                  : hasWorkspace
                    ? 'bg-[#f3f4f8] text-[#111827] hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100'
                    : 'bg-[#fde68a] text-[#111827] hover:bg-[#fcd34d]'
              }`}
            >
              <UserCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden max-w-[110px] truncate sm:inline">
                {savedUserName
                  ? savedUserName.split(' ')[0]
                  : isHi
                    ? 'प्रोफ़ाइल'
                    : 'Profile'}
              </span>
            </a>

            <button
              type="button"
              onClick={handleBookmarkClick}
              aria-label={isHi ? 'बुकमार्क' : 'Bookmark'}
              className={`haptic-tap hidden h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors sm:flex ${
                siteBookmarked
                  ? 'bg-[#fde68a] text-[#111827]'
                  : 'bg-[#f3f4f8] text-[#111827] hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${siteBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                onToggleLang();
              }}
              aria-label={copy.langSwitchAria}
              className="haptic-tap flex h-9 items-center gap-1 rounded-full bg-[#f3f4f8] px-3 text-xs font-bold text-[#111827] whitespace-nowrap shrink-0 transition-colors hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Languages className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{isHi ? 'EN' : 'हिं'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onToggleTheme();
              }}
              aria-label={theme === 'dark' ? copy.themeToLightAria : copy.themeToDarkAria}
              className="haptic-tap flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f4f8] text-[#111827] transition-colors hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-expanded={mobileMenuOpen}
              aria-label={isHi ? 'मेनू खोलें' : 'Toggle menu'}
              className="haptic-tap flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f4f8] text-[#111827] transition-colors hover:bg-[#e5e9f2] lg:hidden dark:bg-slate-800 dark:text-slate-100"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
            </button>

            {bookmarkToast && (
              <div
                role="status"
                className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-60 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-center text-xs font-semibold text-[var(--text-primary)] shadow-lg"
              >
                {siteBookmarked
                  ? isHi
                    ? 'पसंदीदा में सहेजा गया!'
                    : 'Pinned to favourites!'
                  : isHi
                    ? 'हटाया गया।'
                    : 'Removed from favourites.'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label={isHi ? 'मोबाइल नेविगेशन' : 'Mobile Navigation'}
          className="border-t border-[var(--border-subtle)] bg-white px-3.5 py-3.5 shadow-xl lg:hidden dark:bg-[#0f162a]"
        >
          <div className="grid grid-cols-3 gap-2">
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    triggerHaptic('selection');
                    item.onClick();
                    setMobileMenuOpen(false);
                  }
                }}
                aria-current={item.active ? 'page' : undefined}
                className={`haptic-tap flex h-10 items-center justify-center rounded-xl px-2 text-center text-xs font-bold ${
                  item.active
                    ? 'nav-pill-active'
                    : 'bg-[#f3f4f8] text-[var(--text-primary)] dark:bg-slate-800'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href={getSubdomainHref('shivira')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onSelectSubdomain('shivira');
                  setMobileMenuOpen(false);
                }
              }}
              className="haptic-tap flex h-10 items-center justify-center rounded-xl bg-[#f3f4f8] px-2 text-center text-xs font-bold text-[var(--text-primary)] dark:bg-slate-800"
            >
              {isHi ? 'शिविरा' : 'Shivira'}
            </a>
            <a
              href={getProfileHref()}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onNavigatePath(getProfileHref());
                  setMobileMenuOpen(false);
                }
              }}
              className="haptic-tap flex h-10 items-center justify-center rounded-xl bg-[#fde68a] px-2 text-center text-xs font-bold text-[#111827]"
            >
              {isHi ? 'प्रोफ़ाइल' : 'Profile'}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
