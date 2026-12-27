import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  X,
} from 'lucide-react';
import {
  SHALADARPAN_SERVER_LINKS,
  STANDALONE_PORTALS_LIST,
  type PortalStatusTargetId,
  type StandalonePortalCategory,
} from '../data/portalLinks';
import { PORTAL_GUIDE_PAGES, getPortalPageHref } from '../data/portalPages';
import type { Language } from '../types/portal';
import { isPlainLeftClick } from '../utils/routes';
import { OfficialPortalLogo } from './OfficialPortalLogo';
import {
  probePortalTarget,
  readBookmarkedPages,
  StatusPill,
  toggleBookmarkedPage,
  type PortalLinkCheckResult,
} from './PortalLoginDeck';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const PINNED_PORTALS_KEY = 'shalasahayak_standalone_pinned_portals_v1';

function readPinnedPortals(): string[] {
  try {
    const raw = localStorage.getItem(PINNED_PORTALS_KEY);
    if (!raw) return ['shaladarpan-main', 'staff-window', 'sso-sipf', 'ifms3'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return ['shaladarpan-main', 'staff-window', 'sso-sipf', 'ifms3'];
  }
}

interface StandalonePortalsPageProps {
  lang: Language;
  onNavigatePath: (path: string) => void;
}

export function StandalonePortalsPage({ lang, onNavigatePath }: StandalonePortalsPageProps) {
  const isHi = lang === 'hi';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | StandalonePortalCategory>('all');
  const [pinnedIds, setPinnedIds] = useState<string[]>(readPinnedPortals);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkToast, setBookmarkToast] = useState(false);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const [statuses, setStatuses] = useState<Record<string, PortalLinkCheckResult>>({});
  const [checkingAll, setCheckingAll] = useState(false);

  useEffect(() => {
    setBookmarked(readBookmarkedPages().includes('/portals'));

    const standaloneMatch =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(Boolean(standaloneMatch));

    const ua = window.navigator.userAgent || '';
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIos(iosDevice);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const togglePin = (id: string) => {
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 12);
      try {
        localStorage.setItem(PINNED_PORTALS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  const handleBookmark = () => {
    const next = toggleBookmarkedPage('/portals');
    setBookmarked(next);
    setBookmarkToast(true);
    window.setTimeout(() => setBookmarkToast(false), 3800);
  };

  const handleInstallClick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setInstallPrompt(null);
      }
      return;
    }
    setShowIosGuide(true);
  };

  const handleCheckFiveLinks = useCallback(async () => {
    if (checkingAll) return;
    setCheckingAll(true);
    const pending: Record<string, PortalLinkCheckResult> = {};
    for (const srv of SHALADARPAN_SERVER_LINKS) {
      pending[srv.id] = { state: 'checking' };
    }
    for (const p of STANDALONE_PORTALS_LIST) {
      if (p.checkTargetId) pending[p.checkTargetId] = { state: 'checking' };
    }
    setStatuses((prev) => ({ ...prev, ...pending }));

    const targets: Array<{ id: PortalStatusTargetId; url: string }> = [
      ...SHALADARPAN_SERVER_LINKS.map((s) => ({ id: s.id, url: s.url })),
      ...STANDALONE_PORTALS_LIST.filter(
        (p): p is typeof p & { checkTargetId: PortalStatusTargetId } => Boolean(p.checkTargetId)
      ).map((p) => ({ id: p.checkTargetId, url: p.url })),
    ];
    const seen = new Set<string>();
    await Promise.all(
      targets
        .filter((t) => (seen.has(t.id) ? false : Boolean(seen.add(t.id))))
        .map(async (target) => {
          const res = await probePortalTarget(target.id, target.url);
          setStatuses((prev) => ({ ...prev, [target.id]: res }));
        })
    );
    setCheckingAll(false);
  }, [checkingAll]);

  const filteredPortals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STANDALONE_PORTALS_LIST.filter((portal) => {
      if (category !== 'all' && portal.category !== category) return false;
      if (!q) return true;
      return (
        portal.name.en.toLowerCase().includes(q) ||
        portal.name.hi.includes(q) ||
        portal.hostDisplay.toLowerCase().includes(q) ||
        portal.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [category, search]);

  const pinnedPortals = useMemo(
    () => STANDALONE_PORTALS_LIST.filter((p) => pinnedIds.includes(p.id)),
    [pinnedIds]
  );

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-5 sm:px-7 lg:px-8">
      {/* Separate App-Like Launcher Banner (Royal Indigo / Soft Pastel Redesign) */}
      <header className="desk-banner rounded-3xl p-5 text-white shadow-[0_18px_40px_-18px_rgba(67,56,202,0.45)] sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-100">
              <ShieldCheck className="h-3.5 w-3.5" />
              {isHi
                ? 'स्वतंत्र राजस्थान पोर्टल ऐप · मोबाइल इंस्टॉलेबल'
                : 'Standalone Rajasthan Portals App · Direct Icons'}
            </p>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              {isHi ? 'राज पोर्टल लॉन्चर — एक क्लिक में सभी सरकारी पोर्टल' : 'Raj Portals — One-Tap Official Login Launcher'}
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-indigo-100/90 sm:text-[13px]">
              {isHi
                ? 'बिना किसी अनावश्यक टेक्स्ट के शाला दर्पण, स्टाफ विंडो, बेनिफिशियरी, SSO, IFMS 3.0, पे-मैनेजर, UDISE+ व RGHS सीधे खोलें।'
                : 'Clean, clutter-free direct icons for ShalaDarpan, Staff Window, BSP, SSO, IFMS 3.0, PayManager, UDISE+, RGHS & more.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isInstalled ? (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-4 text-xs font-extrabold text-slate-950 shadow-sm transition-all hover:bg-amber-300 active:translate-y-0.5 active:border-b-2"
              >
                <Download className="h-4 w-4" />
                {isHi ? 'फोन में इंस्टॉल करें' : 'Install on Phone'}
              </button>
            ) : (
              <span className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 text-xs font-bold text-white">
                <Smartphone className="h-4 w-4" />
                {isHi ? 'ऐप मोड सक्रिय' : 'Installed App Mode'}
              </span>
            )}

            <button
              type="button"
              onClick={handleBookmark}
              className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
            >
              <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current text-amber-300' : ''}`} />
              {bookmarked ? (isHi ? 'सेव्ड' : 'Saved') : isHi ? 'बुकमार्क' : 'Bookmark'}
            </button>
          </div>
        </div>

        {bookmarkToast && (
          <p role="status" className="mt-3 rounded-xl bg-black/25 px-3 py-1.5 text-xs text-amber-200">
            {bookmarked
              ? isHi
                ? 'पोर्टल पेज बुकमार्क में सेव किया गया! Ctrl+D या ⋮ मेन्यू का उपयोग करें।'
                : 'Saved! Press Ctrl+D on desktop or Browser Menu → Add to Home Screen on phone.'
              : isHi
                ? 'बुकमार्क सूची से हटाया गया।'
                : 'Removed from saved bookmarks.'}
          </p>
        )}
      </header>

      {/* Install Instructions Sheet */}
      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50/90 p-4 text-xs text-slate-900 dark:border-indigo-500/40 dark:bg-indigo-950/40 dark:text-indigo-100"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold">
                {isHi ? 'फोन होम-स्क्रीन पर राज पोर्टल ऐप जोड़ें' : 'Add Raj Portals App to Your Phone Home Screen'}
              </h2>
              <ol className="mt-2 list-decimal space-y-1 pl-4 leading-relaxed">
                {isIos ? (
                  <>
                    <li>{isHi ? 'Safari में नीचे शेयर (Share) बटन दबाएँ।' : 'Tap the Share button at the bottom of Safari.'}</li>
                    <li>
                      {isHi
                        ? '"Add to Home Screen" चुनें — यह सीधे /portals खोलेगा।'
                        : 'Select "Add to Home Screen" — it launches /portals directly as an app.'}
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      {isHi
                        ? 'Chrome / Edge में ऊपर दाएँ ⋮ मेन्यू खोलें।'
                        : 'Open the browser ⋮ menu (top-right in Chrome/Edge) or address-bar Install icon.'}
                    </li>
                    <li>
                      {isHi
                        ? '"Install app" या "Add to Home screen" पर टैप करें।'
                        : 'Tap "Install app" or "Add to Home screen" to install Raj Portals.'}
                    </li>
                  </>
                )}
              </ol>
            </div>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              aria-label="Close"
              className="rounded-lg p-1 hover:bg-black/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search + Category Pills + Live Status Checker */}
      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', en: `All (${STANDALONE_PORTALS_LIST.length})`, hi: `सभी (${STANDALONE_PORTALS_LIST.length})` },
              { id: 'shaladarpan', en: 'ShalaDarpan', hi: 'शाला दर्पण' },
              { id: 'finance', en: 'SSO · IFMS · RGHS', hi: 'SSO · IFMS · RGHS' },
              { id: 'student', en: 'UDISE+ · RBSE · MDM', hi: 'UDISE+ · RBSE · MDM' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                category === tab.id
                  ? 'nav-pill-active text-white shadow-xs'
                  : 'border border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:border-indigo-200 hover:text-indigo-700 dark:bg-[#111932]'
              }`}
            >
              {isHi ? tab.hi : tab.en}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-indigo-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isHi ? 'पोर्टल खोजें...' : 'Search portals...'}
              className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-white pl-9 pr-3 text-xs text-[var(--text-primary)] focus:border-indigo-500 focus:outline-none dark:bg-[#111932]"
            />
          </div>
          <button
            type="button"
            onClick={handleCheckFiveLinks}
            disabled={checkingAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 text-xs font-bold text-indigo-800 transition-colors hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-500/40 dark:bg-indigo-950/40 dark:text-indigo-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingAll ? 'animate-spin' : ''}`} />
            {checkingAll ? (isHi ? 'जाँच...' : 'Checking...') : isHi ? 'लाइव जाँचें' : 'Live Check'}
          </button>
        </div>
      </div>

      {/* Pinned Daily Favorites (Clean Icon Row) */}
      {pinnedPortals.length > 0 && !search && category === 'all' && (
        <section className="mt-5" aria-label={isHi ? 'पिन किए गए पोर्टल' : 'Pinned Daily Portals'}>
          <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            {isHi ? 'दैनिक त्वरित पोर्टल (Pinned)' : 'Pinned Daily Icons'}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pinnedPortals.map((portal) => (
              <a
                key={`pin-${portal.id}`}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2.5 rounded-2xl border border-indigo-200/80 bg-white p-3 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-500 hover:shadow-md dark:border-indigo-500/30 dark:bg-[#111932]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-700">
                  <OfficialPortalLogo portalId={portal.iconPortalId} className="h-8 w-8" />
                </span>
                <span className="min-w-0 flex-1 truncate text-xs font-extrabold text-[var(--text-primary)] group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
                  {isHi ? portal.name.hi : portal.name.en}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Clean Minimal Direct-Icon Launcher Grid (Zero Clutter) */}
      <section aria-label={isHi ? 'सभी सरकारी पोर्टल आइकन' : 'All Official Portal Icons'} className="mt-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
          {filteredPortals.map((portal) => {
            const isStarred = pinnedIds.includes(portal.id);
            const checkRes = portal.checkTargetId ? statuses[portal.checkTargetId] : undefined;
            return (
              <div
                key={portal.id}
                className="group relative flex flex-col items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-4 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-[0_12px_28px_-14px_rgba(79,70,229,0.3)] dark:bg-[#111932] dark:hover:border-indigo-500/50"
              >
                <button
                  type="button"
                  onClick={() => togglePin(portal.id)}
                  aria-label={isStarred ? 'Unpin portal' : 'Pin portal'}
                  className="absolute right-2.5 top-2.5 rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:bg-amber-50 hover:text-amber-500 dark:hover:bg-slate-800"
                >
                  <Star className={`h-3.5 w-3.5 ${isStarred ? 'fill-amber-400 text-amber-500' : ''}`} />
                </button>

                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f6f8fd] p-2 shadow-xs ring-1 ring-slate-200/70 transition-transform group-hover:scale-105 dark:bg-slate-900 dark:ring-slate-700">
                    <OfficialPortalLogo portalId={portal.iconPortalId} className="h-12 w-12" />
                  </span>
                  <h3 className="mt-3 text-xs font-extrabold leading-snug text-[var(--text-primary)] group-hover:text-indigo-700 sm:text-[13px] dark:group-hover:text-indigo-300">
                    {isHi ? portal.name.hi : portal.name.en}
                  </h3>
                  <div className="mt-1.5 min-h-[18px]">
                    <StatusPill result={checkRes} isHi={isHi} />
                  </div>
                </a>

                <div className="mt-3 flex w-full items-center justify-center gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-7 items-center gap-1 rounded-lg border-b-2 border-indigo-800 bg-indigo-600 px-3 text-[11px] font-bold text-white transition-all hover:bg-indigo-700 active:translate-y-0.5 active:border-b-0"
                  >
                    {isHi ? 'खोलें' : 'Open'}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                  {portal.guideHref && (
                    <a
                      href={portal.guideHref}
                      onClick={(e) => handleLink(e, portal.guideHref!)}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-[#f6f8fd] px-2.5 text-[11px] font-bold text-[var(--text-secondary)] transition-colors hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <BookOpen className="h-3 w-3" />
                      {isHi ? 'गाइड' : 'Guide'}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* All 5 ShalaDarpan Server Mirrors Compact Bar */}
      <section className="mt-6 rounded-2xl border border-indigo-200/70 bg-white p-4 shadow-xs sm:p-5 dark:border-indigo-500/25 dark:bg-[#111932]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
            {isHi ? 'शाला दर्पण सभी 5 सर्वर लिंक (Main + SD1–SD4)' : 'ShalaDarpan All 5 Server Links (Main + SD1–SD4)'}
          </h2>
          <button
            type="button"
            onClick={handleCheckFiveLinks}
            disabled={checkingAll}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingAll ? 'animate-spin' : ''}`} />
            {isHi ? '5 लिंक चेक करें' : 'Check 5 Links'}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {SHALADARPAN_SERVER_LINKS.map((srv) => (
            <a
              key={srv.id}
              href={srv.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center rounded-xl border border-indigo-100 bg-[#f6f8fd] p-3 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/70 dark:border-indigo-500/25 dark:bg-slate-900"
            >
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-800 dark:text-indigo-200">
                {srv.code}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
              <div className="mt-1.5 min-h-[18px]">
                <StatusPill result={statuses[srv.id]} isHi={isHi} />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Clean SEO Guide Index Linking Every Dedicated Portal Guide Page */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs dark:bg-[#111932]">
        <h2 className="text-sm font-extrabold text-[var(--text-primary)] sm:text-base">
          {isHi ? 'विस्तृत लॉगिन गाइड व सहायता पृष्ठ' : 'Step-by-Step Portal Login Guides'}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {PORTAL_GUIDE_PAGES.map((pg) => {
            const href = getPortalPageHref(pg.slug);
            return (
              <a
                key={pg.slug}
                href={href}
                onClick={(e) => handleLink(e, href)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#f7f9fe] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500"
              >
                <OfficialPortalLogo portalId={pg.iconPortalId} className="h-4 w-4" />
                <span>{isHi ? pg.shortLabel.hi : pg.shortLabel.en}</span>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
