import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Calculator,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Home,
  Moon,
  Share2,
  Smartphone,
  Sun,
  UserCircle2,
  Wrench,
} from 'lucide-react';
import type { UnifiedToolItem } from '../../data/toolDirectory';
import { getPageRichContent } from '../../data/pageSeoContent';
import type { Language, SubdomainId, ThemeMode } from '../../types/portal';
import { triggerHaptic } from '../../utils/haptics';
import { pickCityThemeForPath } from '../../utils/rajasthanThemes';
import {
  getLocalizedPath,
  getProfileHref,
  getRoutePath,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
  type AppRoute,
} from '../../utils/routes';
import {
  BRAND_LOGO_PATH,
  DEFAULT_SITE_ORIGIN,
  SOCIAL_PROFILES,
} from '../../utils/siteConstants';
import { readBookmarkedPages, toggleBookmarkedPage } from '../PortalLoginDeck';
import { SocialBrandIcon } from '../SocialFollowPanel';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface InnerPageHeroProps {
  route: AppRoute;
  lang: Language;
  theme: ThemeMode;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenTool: (tool: UnifiedToolItem) => void;
  onNavigatePath: (href: string) => void;
}

const SOCIAL_TINT: Record<string, string> = {
  youtube: 'bg-white text-red-600 ring-rose-200 dark:bg-slate-900 dark:text-red-400 dark:ring-rose-800/60',
  x: 'bg-white text-slate-900 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-700',
  facebook: 'bg-white text-[#1877f2] ring-blue-200 dark:bg-slate-900 dark:text-blue-400 dark:ring-blue-800/60',
  substack: 'bg-white text-[#ff6719] ring-orange-200 dark:bg-slate-900 dark:text-orange-400 dark:ring-orange-800/60',
  reddit: 'bg-white text-[#ff4500] ring-orange-200 dark:bg-slate-900 dark:text-orange-400 dark:ring-orange-800/60',
  instagram: 'bg-white text-[#e1306c] ring-pink-200 dark:bg-slate-900 dark:text-pink-400 dark:ring-pink-800/60',
  medium: 'bg-white text-slate-900 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-700',
  telegram: 'bg-[#0088cc] text-white ring-[#0088cc]',
};

/**
 * Shared Inner-Page Top Hero Banner (replaces <Header /> on all non-home pages!)
 * Matches the user's wireframe sketch:
 *   Row 1: [Home]   |   [Logo] ShalaSahayak   |   [Hi/En] [Theme] [Profile]
 *   Row 2: Bold centered H1 Page Title
 *   Row 3: Follow us on [Social Icons Row]   |   [Search ...]
 *   Strip: Share this page to your friends   |   [WhatsApp] [Telegram] [Facebook] [X] [Copy]
 */
export function InnerPageHero({
  route,
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onSelectSubdomain,
  onNavigatePath,
}: InnerPageHeroProps) {
  const isHi = lang === 'hi';
  const [copied, setCopied] = useState(false);

  // Portal-only top-right Install & Bookmark controls
  const isPortalsPage = route.kind === 'portals';
  const [portalBookmarked, setPortalBookmarked] = useState(false);
  const [portalInstalled, setPortalInstalled] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (!isPortalsPage) return;
    setPortalBookmarked(readBookmarkedPages().includes('/portals'));

    const standaloneMatch =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setPortalInstalled(Boolean(standaloneMatch));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setPortalInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, [isPortalsPage]);

  const handlePortalInstall = async () => {
    triggerHaptic('selection');
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setPortalInstalled(true);
        setInstallPrompt(null);
      }
      return;
    }
    window.dispatchEvent(new CustomEvent('ss-portals-show-install-guide'));
  };

  const handlePortalBookmark = () => {
    triggerHaptic('selection');
    const next = toggleBookmarkedPage('/portals');
    setPortalBookmarked(next);
    window.dispatchEvent(
      new CustomEvent('ss-portals-bookmark-toast', { detail: { bookmarked: next } })
    );
  };

  const handleBack = () => {
    triggerHaptic('selection');
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
      return;
    }
    onSelectSubdomain('main');
  };

  const basePath = getRoutePath(route);
  const localizedPath = getLocalizedPath(basePath, lang);
  const shareUrl = `${DEFAULT_SITE_ORIGIN}${localizedPath}`;
  const city = useMemo(() => pickCityThemeForPath(basePath), [basePath]);

  const isShiviraPage =
    (route.kind === 'subdomain' && route.id === 'shivira') ||
    (route.kind === 'workspace' &&
      (route.id === 'shivira-holidays' ||
        route.id === 'shivira-activities' ||
        route.id === 'shivira-working-days'));
  const isToolsPage = route.kind === 'subdomain' && route.id === 'tools';
  const isCalculatorsPage =
    route.kind === 'calculator' ||
    (route.kind === 'workspace' && route.id === 'calculators-hub');
  const isFormatsPage = route.kind === 'workspace' && route.id === 'formats-hub';

  const quickNavItems = useMemo(() => {
    const all = [
      {
        id: 'home',
        label: isHi ? 'होम' : 'Home',
        href: getLocalizedPath('/', lang),
        icon: Home,
        hidden: route.kind === 'hub',
        onClick: () => onSelectSubdomain('main'),
      },
      {
        id: 'tools',
        label: isHi ? 'टूल्स' : 'Tools',
        href: getLocalizedPath(getSubdomainHref('tools'), lang),
        icon: Wrench,
        hidden: isToolsPage,
        onClick: () => onSelectSubdomain('tools'),
      },
      {
        id: 'calculators',
        label: isHi ? 'कैलकुलेटर' : 'Calculators',
        href: getLocalizedPath(getWorkspaceHref('calculators-hub'), lang),
        icon: Calculator,
        hidden: isCalculatorsPage,
        onClick: () => onNavigatePath(getLocalizedPath(getWorkspaceHref('calculators-hub'), lang)),
      },
      {
        id: 'formats',
        label: isHi ? 'फ़ॉर्मेट्स' : 'Formats',
        href: getLocalizedPath(getWorkspaceHref('formats-hub'), lang),
        icon: FileSpreadsheet,
        hidden: isFormatsPage,
        onClick: () => onNavigatePath(getLocalizedPath(getWorkspaceHref('formats-hub'), lang)),
      },
      {
        id: 'shivira',
        label: isHi ? 'शिविरा' : 'Shivira',
        href: getLocalizedPath(getSubdomainHref('shivira'), lang),
        icon: Calendar,
        hidden: isShiviraPage,
        onClick: () => onSelectSubdomain('shivira'),
      },
    ];
    return all.filter((item) => !item.hidden);
  }, [isCalculatorsPage, isFormatsPage, isHi, isShiviraPage, isToolsPage, lang, onNavigatePath, onSelectSubdomain, route.kind]);

  const pageTitle = useMemo(() => {
    try {
      const content = getPageRichContent(route);
      if (content?.blogHeadline?.[lang]) return content.blogHeadline[lang];
    } catch {
      // Fallback below
    }
    if (route.kind === 'orders') return isHi ? 'राजकीय आदेश व परिपत्र' : 'Orders and Government Circulars';
    if (route.kind === 'profile') return isHi ? 'मेरा वर्कस्पेस / प्रोफ़ाइल' : 'My Workspace & Profile';
    if (route.kind === 'apps') return isHi ? 'शाला सहायक मोबाइल ऐप (PWA)' : 'ShalaSahayak Mobile App';
    if (route.kind === 'portals') return isHi ? 'सभी आधिकारिक पोर्टल्स' : 'All Official Portals';
    if (route.kind === 'not-found') return isHi ? 'पृष्ठ नहीं मिला' : 'Page Not Found';
    return isHi ? 'शाला सहायक' : 'ShalaSahayak';
  }, [isHi, lang, route]);

  const shareText = `${pageTitle} — ShalaSahayak.in`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const handleCopy = async () => {
    triggerHaptic('selection');
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some browsers
    }
  };

  const handleNativeShare = async () => {
    triggerHaptic('selection');
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: pageTitle, text: shareText, url: shareUrl });
        return;
      } catch {
        // User canceled
      }
    }
    await handleCopy();
  };

  return (
    <header className="relative z-40 mx-auto w-full max-w-[1440px] px-4 pt-3.5 pb-1 sm:px-6 lg:px-8">
      {/* Main Hero Banner Card (No Global Header!) */}
      <div className={`rj-hero-base ${city.heroClass} rounded-t-3xl border border-b-0 px-4 py-4 sm:px-6 sm:py-5`}>
        {/* Row 1: [Back] | [Logo] ShalaSahayak | [Portal Install/Bookmark OR Hi/En Theme Profile] */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back button */}
          <button
            type="button"
            onClick={handleBack}
            aria-label={isHi ? 'पीछे जाएँ' : 'Go back'}
            className="haptic-tap inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white/95 px-3.5 text-sm font-bold text-[#111827] shadow-xs transition-colors hover:bg-white dark:bg-slate-900/90 dark:text-white dark:hover:bg-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'वापस' : 'Back'}</span>
          </button>

          {/* Center: Logo + ShalaSahayak */}
          <a
            href={getLocalizedPath('/', lang)}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onSelectSubdomain('main');
              }
            }}
            className="haptic-tap inline-flex items-center gap-2"
          >
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-xs ring-1 ring-slate-200 dark:ring-slate-700">
              <img
                src={BRAND_LOGO_PATH}
                alt="ShalaSahayak"
                width={32}
                height={32}
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-base font-extrabold tracking-tight text-[var(--text-primary)] sm:text-lg">
              ShalaSahayak
            </span>
          </a>

          {/* Right: Portal Install/Bookmark (on /portals) + [Hi/En] [Theme] [Profile] */}
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {isPortalsPage && (
              <>
                {!portalInstalled ? (
                  <button
                    type="button"
                    onClick={handlePortalInstall}
                    className="haptic-tap inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111827] px-3 text-xs font-bold text-[#fde68a] shadow-xs hover:bg-[#1e293b] dark:bg-[#fde68a] dark:text-[#111827]"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{isHi ? 'फोन में इंस्टॉल' : 'Install App'}</span>
                  </button>
                ) : (
                  <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-blue-600/15 px-3 text-xs font-bold text-blue-900 dark:text-blue-100">
                    <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{isHi ? 'इंस्टॉल्ड' : 'Installed'}</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={handlePortalBookmark}
                  aria-label={isHi ? 'बुकमार्क करें' : 'Bookmark Portals'}
                  className="haptic-tap inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white/95 px-3 text-xs font-bold text-[#111827] shadow-xs hover:bg-white dark:bg-slate-900/90 dark:text-white dark:hover:bg-slate-900"
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 shrink-0 ${portalBookmarked ? 'fill-current text-blue-600 dark:text-amber-300' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">
                    {portalBookmarked ? (isHi ? 'सेव्ड' : 'Saved') : isHi ? 'बुकमार्क' : 'Bookmark'}
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                onToggleLang();
              }}
              aria-label={isHi ? 'Switch to English' : 'हिंदी में बदलें'}
              className="haptic-tap inline-flex h-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-white/95 px-3 text-xs font-bold text-[#111827] shadow-xs hover:bg-white dark:bg-slate-900/90 dark:text-white dark:hover:bg-slate-900"
            >
              {isHi ? 'EN' : 'हिं'}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onToggleTheme();
              }}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="haptic-tap inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-white/95 text-[#111827] shadow-xs hover:bg-white dark:bg-slate-900/90 dark:text-white dark:hover:bg-slate-900"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <a
              href={getLocalizedPath(getProfileHref(), lang)}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onNavigatePath(getLocalizedPath(getProfileHref(), lang));
                }
              }}
              aria-label={isHi ? 'प्रोफ़ाइल / वर्कस्पेस' : 'Profile & Workspace'}
              className="haptic-tap inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-white/95 text-[#111827] shadow-xs hover:bg-white dark:bg-slate-900/90 dark:text-white dark:hover:bg-slate-900"
            >
              <UserCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Row 2: Bold Centered H1 Page Title */}
        <div className="mx-auto mt-4 max-w-4xl text-center">
          <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-2xl lg:text-[1.85rem]">
            {pageTitle}
          </h1>
        </div>

        {/* Row 3: Follow us on [Social Row] | Quick Nav [Home · Tools · Calculators · Formats · Shivira] (active page hidden) */}
        <div className="mt-4 flex flex-col items-center justify-between gap-3 md:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-1.5 md:justify-start">
            <span className="mr-1 text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? 'जुड़ें:' : 'Follow us on'}
            </span>
            {SOCIAL_PROFILES.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                title={`${s.name} (${s.handle})`}
                aria-label={`${s.name} — ${s.handle}`}
                className={`haptic-tap flex h-8 w-8 items-center justify-center rounded-lg shadow-xs ring-1 transition-transform hover:-translate-y-0.5 ${SOCIAL_TINT[s.id]}`}
              >
                <SocialBrandIcon id={s.id} className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>

          <nav
            aria-label={isHi ? 'त्वरित पृष्ठ नेविगेशन' : 'Quick page navigation'}
            className="flex flex-wrap items-center justify-center gap-1.5 md:justify-end"
          >
            {quickNavItems.map((item) => {
              const Icon = item.icon;
              return (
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
                  className="haptic-tap inline-flex h-8.5 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white/95 px-3 text-xs font-bold text-[#111827] shadow-xs transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] dark:bg-slate-900/90 dark:text-white dark:hover:text-[#fde785]"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Attached Share Strip Directly Below Hero Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-b-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 shadow-[var(--tile-shadow)] sm:px-6">
        <p className="text-xs font-bold text-[var(--text-primary)] sm:text-sm">
          {isHi ? 'इस पेज को अपने शिक्षक साथियों के साथ शेयर करें' : 'Share this page to your friends'}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on WhatsApp"
            className="haptic-tap inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#128C7E] ring-1 ring-[#25D366]/40 hover:bg-[#25D366] hover:text-white dark:text-[#4ade80]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.99L2 22l5.15-1.5A9.9 9.9 0 1 0 12.04 2Zm5.75 13.97c-.24.68-1.42 1.3-1.96 1.37-.5.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.9-4.27-5.05-4.47-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.15.2-.3.39-.25.66-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.07.12.07.72-.17 1.4Z" />
            </svg>
          </a>

          <a
            href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on Telegram"
            className="haptic-tap inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-[#0088cc] ring-1 ring-sky-200 hover:bg-[#0088cc] hover:text-white dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-800/60"
          >
            <SocialBrandIcon id="telegram" className="h-4 w-4" />
          </a>

          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on Facebook"
            className="haptic-tap inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1877f2] ring-1 ring-blue-200 hover:bg-[#1877f2] hover:text-white dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-800/60"
          >
            <SocialBrandIcon id="facebook" className="h-4 w-4" />
          </a>

          <a
            href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on X"
            className="haptic-tap inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-900 ring-1 ring-slate-300 hover:bg-slate-900 hover:text-white dark:bg-slate-800 dark:text-white dark:ring-slate-700"
          >
            <SocialBrandIcon id="x" className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={isHi ? 'लिंक कॉपी करें' : 'Copy link'}
            className="haptic-tap inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-800 ring-1 ring-amber-200 hover:bg-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            aria-label={isHi ? 'अन्य ऐप्स पर शेयर करें' : 'More share options'}
            className="haptic-tap inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-subtle)] text-[var(--text-primary)] ring-1 ring-[var(--border-subtle)] hover:border-[var(--accent-primary)]"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
