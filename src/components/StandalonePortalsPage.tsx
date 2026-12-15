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
        portal.subtitle.en.toLowerCase().includes(q) ||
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
    <div className="mx-auto w-full max-w-[1160px] px-4 py-5 sm:px-7 lg:px-10">
      {/* Compact App-Like Launcher Header */}
      <header className="rounded-2xl border border-emerald-900/20 bg-gradient-to-br from-[#06281E] via-[#0B4139] to-[#08352D] p-5 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {isHi ? 'केवल आधिकारिक पोर्टल लॉन्चर · मोबाइल ऐप रेडी' : 'Standalone Rajasthan Portals · Phone Installable'}
            </p>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              {isHi
                ? 'राजस्थान शिक्षा व कर्मचारी पोर्टल हब (Raj Portals)'
                : 'Rajasthan Govt Portals Launcher — ShalaDarpan, SSO & IFMS'}
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-emerald-100/90">
              {isHi
                ? 'सबसे अधिक खोजे जाने वाले सभी राजकीय पोर्टल एक क्लिक में खोलें। इस पेज को केवल पोर्टल ऐप के रूप में अपने फोन की होम-स्क्रीन पर इंस्टॉल करें।'
                : 'One-tap access to Rajasthan’s highest-searched portals without clutter. Install this portal page directly on your phone for instant daily use.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isInstalled ? (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-amber-400 px-4 text-xs font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-300"
              >
                <Download className="h-4 w-4" />
                {isHi ? 'फोन में इंस्टॉल करें' : 'Install on Phone'}
              </button>
            ) : (
              <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-800/80 px-3.5 text-xs font-bold text-emerald-100">
                <Smartphone className="h-4 w-4" />
                {isHi ? 'ऐप के रूप में खुला' : 'Installed App Mode'}
              </span>
            )}

            <button
              type="button"
              onClick={handleBookmark}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
            >
              <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current text-amber-300' : ''}`} />
              {bookmarked ? (isHi ? 'बुकमार्क सेव्ड' : 'Bookmarked') : isHi ? 'बुकमार्क' : 'Bookmark'}
            </button>
          </div>
        </div>

        {bookmarkToast && (
          <p role="status" className="mt-3 rounded-lg bg-black/25 px-3 py-1.5 text-xs text-amber-200">
            {bookmarked
              ? isHi
                ? 'पोर्टल पेज बुकमार्क में सेव किया गया! ब्राउज़र बुकमार्क हेतु Ctrl+D या ⋮ मेन्यू का उपयोग करें।'
                : 'Saved! Press Ctrl+D on desktop or tap Browser Menu → Bookmark / Add to Home Screen on phone.'
              : isHi
                ? 'बुकमार्क सूची से हटाया गया।'
                : 'Removed from saved bookmarks.'}
          </p>
        )}
      </header>

      {/* Install Instructions Modal (iOS Safari or Desktop Fallback) */}
      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-slate-900 dark:border-amber-700/60 dark:bg-amber-950/30 dark:text-amber-100"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold">
                {isHi ? 'फोन की होम-स्क्रीन पर पोर्टल ऐप कैसे जोड़ें' : 'How to Install Only This Portals Page on Your Phone'}
              </h2>
              <ol className="mt-2 list-decimal space-y-1 pl-4 leading-relaxed">
                {isIos ? (
                  <>
                    <li>
                      {isHi
                        ? 'Safari में नीचे शेयर (Share) आइकन पर टैप करें।'
                        : 'Tap the Share button at the bottom of Safari.'}
                    </li>
                    <li>
                      {isHi
                        ? '"Add to Home Screen" चुनें और Add दबाएँ — यह सीधे /portals खोलेगा।'
                        : 'Scroll down, tap "Add to Home Screen", and tap Add — it launches /portals directly.'}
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
                        ? '"Install app" या "Add to Home screen" चुनें।'
                        : 'Tap "Install app" or "Add to Home screen" to pin Raj Portals as a standalone app.'}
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

      {/* Pinned Quick Favorites */}
      {pinnedPortals.length > 0 && !search && category === 'all' && (
        <section className="mt-5" aria-label={isHi ? 'पिन किए गए पोर्टल' : 'Pinned Quick Portals'}>
          <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            {isHi ? 'आपके त्वरित पोर्टल (Quick Pin)' : 'Your Pinned Daily Portals'}
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {pinnedPortals.map((portal) => (
              <a
                key={`pin-${portal.id}`}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2.5 rounded-xl border border-[var(--accent-primary)]/35 bg-[var(--bg-surface)] p-3 transition-colors hover:border-[var(--accent-primary)]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-0.5 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                  <OfficialPortalLogo portalId={portal.iconPortalId} className="h-7 w-7" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {isHi ? portal.name.hi : portal.name.en}
                  </p>
                  <p className="truncate font-mono text-[10px] text-[var(--text-muted)]">
                    {portal.hostDisplay}
                  </p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Search + Filter Controls + Live Status Probe */}
      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', en: `All (${STANDALONE_PORTALS_LIST.length})`, hi: `सभी (${STANDALONE_PORTALS_LIST.length})` },
              { id: 'shaladarpan', en: 'ShalaDarpan', hi: 'शाला दर्पण' },
              { id: 'finance', en: 'SSO, IFMS & Payroll', hi: 'SSO, IFMS व वेतन' },
              { id: 'student', en: 'UDISE+, RBSE & MDM', hi: 'UDISE+, RBSE व MDM' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                category === tab.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isHi ? tab.hi : tab.en}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isHi ? 'पोर्टल खोजें (ShalaDarpan, SSO)...' : 'Filter portals (ShalaDarpan, SSO)...'}
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleCheckFiveLinks}
            disabled={checkingAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 text-xs font-bold text-sky-900 transition-colors hover:bg-sky-100 disabled:opacity-60 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingAll ? 'animate-spin' : ''}`} />
            {checkingAll ? (isHi ? 'जाँच रहे हैं...' : 'Checking...') : isHi ? 'लिंक लाइव जाँचें' : 'Check Live Status'}
          </button>
        </div>
      </div>

      {/* Main High-Demand Portal Icon Grid */}
      <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPortals.map((portal) => {
          const isStarred = pinnedIds.includes(portal.id);
          const checkRes = portal.checkTargetId ? statuses[portal.checkTargetId] : undefined;
          return (
            <div
              key={portal.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]/70"
            >
              <div className="flex items-start gap-3">
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
                >
                  <OfficialPortalLogo portalId={portal.iconPortalId} className="h-10 w-10" />
                </a>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={portal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-extrabold leading-snug text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                    >
                      {isHi ? portal.name.hi : portal.name.en}
                    </a>
                    <button
                      type="button"
                      onClick={() => togglePin(portal.id)}
                      aria-label={isStarred ? 'Unpin portal' : 'Pin portal'}
                      className="rounded-lg p-1 text-[var(--text-muted)] hover:text-amber-500"
                    >
                      <Star className={`h-4 w-4 ${isStarred ? 'fill-amber-400 text-amber-500' : ''}`} />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {isHi ? portal.subtitle.hi : portal.subtitle.en}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="truncate font-mono text-[10.5px] text-[var(--text-muted)]">
                      {portal.hostDisplay}
                    </span>
                    <StatusPill result={checkRes} isHi={isHi} />
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                {portal.guideHref ? (
                  <a
                    href={portal.guideHref}
                    onClick={(e) => handleLink(e, portal.guideHref!)}
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    {isHi ? 'लॉगिन गाइड' : 'Login Guide'}
                  </a>
                ) : (
                  <span className="text-[11px] text-[var(--text-muted)]">.gov.in</span>
                )}
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
                >
                  {isHi ? 'पोर्टल खोलें' : 'Open Portal'}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </section>

      {/* All 5 ShalaDarpan Server Mirrors Compact Strip */}
      <section className="mt-6 rounded-2xl border border-sky-200/80 bg-sky-50/40 p-4 dark:border-sky-900/50 dark:bg-sky-950/20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
            {isHi ? 'शाला दर्पण सभी 5 सर्वर मिरर (Main + SD1–SD4)' : 'ShalaDarpan All 5 Server Links (Main + SD1–SD4)'}
          </h2>
          <button
            type="button"
            onClick={handleCheckFiveLinks}
            disabled={checkingAll}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-sky-700 px-3 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingAll ? 'animate-spin' : ''}`} />
            {isHi ? '5 लिंक चेक करें' : 'Check 5 Links'}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-5">
          {SHALADARPAN_SERVER_LINKS.map((srv) => (
            <a
              key={srv.id}
              href={srv.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col justify-between rounded-xl border border-sky-200 bg-[var(--bg-surface)] p-3 hover:border-sky-500 dark:border-sky-800/60"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[var(--text-primary)]">{srv.code}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-sky-600" />
              </div>
              <p className="mt-1 text-[11px] font-medium text-[var(--text-secondary)]">
                {isHi ? srv.label.hi : srv.label.en}
              </p>
              <div className="mt-2 min-h-[20px]">
                <StatusPill result={statuses[srv.id]} isHi={isHi} />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
