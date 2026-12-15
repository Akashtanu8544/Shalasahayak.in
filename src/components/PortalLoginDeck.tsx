import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import {
  SHALADARPAN_SERVER_LINKS,
  type PortalLauncherCardItem,
  type PortalStatusTargetId,
} from '../data/portalLinks';
import type { BilingualText, Language } from '../types/portal';
import { getPortalsHref, isPlainLeftClick } from '../utils/routes';
import { OfficialPortalLogo } from './OfficialPortalLogo';

export type { PortalLauncherCardItem };

export interface PortalLinkCheckResult {
  state: 'idle' | 'checking' | 'online' | 'slow' | 'error';
  status?: number;
  latencyMs?: number;
}

const BOOKMARK_STORAGE_KEY = 'shalasahayak_bookmarked_pages_v1';

export function readBookmarkedPages(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleBookmarkedPage(path: string): boolean {
  const current = readBookmarkedPages();
  const exists = current.includes(path);
  const next = exists ? current.filter((p) => p !== path) : [...current, path].slice(-30);
  try {
    localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore private-mode quota issues
  }
  return !exists;
}

export async function probePortalTarget(
  targetId: PortalStatusTargetId,
  fallbackUrl: string
): Promise<PortalLinkCheckResult> {
  const started = performance.now();
  try {
    const res = await fetch(`/api/portal-status?target=${encodeURIComponent(targetId)}`, {
      cache: 'no-store',
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as { ok?: boolean; status?: number; latencyMs?: number };
      const latency = typeof data.latencyMs === 'number' ? data.latencyMs : Math.round(performance.now() - started);
      if (data.ok) {
        return {
          state: latency > 1800 ? 'slow' : 'online',
          status: data.status,
          latencyMs: latency,
        };
      }
      // If edge datacenter IP is blocked/timed out (status 0/403), fall through to user's own browser probe
      if (data.status && data.status >= 500) {
        return { state: 'error', status: data.status, latencyMs: latency };
      }
    }
  } catch {
    // fallback to browser no-cors reachability probe below (e.g. local Vite dev server)
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  const browserStarted = performance.now();
  try {
    await fetch(fallbackUrl, { mode: 'no-cors', cache: 'no-store', signal: controller.signal });
    window.clearTimeout(timer);
    const latency = Math.round(performance.now() - browserStarted);
    return { state: latency > 2200 ? 'slow' : 'online', latencyMs: latency };
  } catch {
    window.clearTimeout(timer);
    return { state: 'error', latencyMs: Math.round(performance.now() - browserStarted) };
  }
}

export function StatusPill({
  result,
  isHi,
}: {
  result?: PortalLinkCheckResult;
  isHi: boolean;
}) {
  if (!result || result.state === 'idle') return null;
  if (result.state === 'checking') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        <Loader2 className="h-3 w-3 animate-spin" />
        {isHi ? 'जाँच...' : 'Checking'}
      </span>
    );
  }
  if (result.state === 'online') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3" />
        {result.status ? `${result.status} OK` : isHi ? 'सक्रिय' : 'Online'}
        {typeof result.latencyMs === 'number' ? ` · ${result.latencyMs}ms` : ''}
      </span>
    );
  }
  if (result.state === 'slow') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
        <Activity className="h-3 w-3" />
        {isHi ? 'धीमा' : 'Slow'}
        {typeof result.latencyMs === 'number' ? ` · ${result.latencyMs}ms` : ''}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10.5px] font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
      <WifiOff className="h-3 w-3" />
      {result.status ? `HTTP ${result.status}` : isHi ? 'व्यस्त / डाउन' : 'Busy / Timeout'}
    </span>
  );
}

interface PortalLoginDeckProps {
  lang: Language;
  pagePath: string;
  groupTitle: BilingualText;
  items: PortalLauncherCardItem[];
  showServerChecker?: boolean;
  onNavigatePath: (path: string) => void;
}

export function PortalLoginDeck({
  lang,
  pagePath,
  groupTitle,
  items,
  showServerChecker = false,
  onNavigatePath,
}: PortalLoginDeckProps) {
  const isHi = lang === 'hi';
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, PortalLinkCheckResult>>({});
  const [checkingAll, setCheckingAll] = useState(false);

  useEffect(() => {
    setBookmarked(readBookmarkedPages().includes(pagePath));
  }, [pagePath]);

  const handleBookmark = () => {
    const next = toggleBookmarkedPage(pagePath);
    setBookmarked(next);
    setBookmarkNote(true);
    window.setTimeout(() => setBookmarkNote(false), 3800);
  };

  const handleCheckAllServers = useCallback(async () => {
    if (checkingAll) return;
    setCheckingAll(true);
    const pending: Record<string, PortalLinkCheckResult> = {};
    for (const s of SHALADARPAN_SERVER_LINKS) {
      pending[s.id] = { state: 'checking' };
    }
    for (const item of items) {
      if (item.checkTargetId) {
        pending[item.checkTargetId] = { state: 'checking' };
      }
    }
    setStatuses((prev) => ({ ...prev, ...pending }));

    const targets: Array<{ id: PortalStatusTargetId; url: string }> = [
      ...SHALADARPAN_SERVER_LINKS.map((s) => ({ id: s.id, url: s.url })),
      ...items
        .filter((i): i is PortalLauncherCardItem & { checkTargetId: PortalStatusTargetId } =>
          Boolean(i.checkTargetId)
        )
        .map((i) => ({ id: i.checkTargetId, url: i.url })),
    ];

    const seen = new Set<string>();
    const uniqueTargets = targets.filter((t) => {
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });

    await Promise.all(
      uniqueTargets.map(async (target) => {
        const res = await probePortalTarget(target.id, target.url);
        setStatuses((prev) => ({ ...prev, [target.id]: res }));
      })
    );
    setCheckingAll(false);
  }, [checkingAll, items]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <section
      aria-label={isHi ? groupTitle.hi : groupTitle.en}
      className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs sm:p-5"
    >
      {/* Minimalistic Action Header: Title + Bookmark + Standalone Portals App CTA */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-subtle)] pb-3.5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isHi ? 'आधिकारिक .gov.in लॉगिन लॉन्चर' : 'Verified .gov.in Direct Login Launcher'}
          </p>
          <h2 className="mt-0.5 text-base font-extrabold text-[var(--text-primary)] sm:text-lg">
            {isHi ? groupTitle.hi : groupTitle.en}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleBookmark}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
              bookmarked
                ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/50 dark:bg-amber-950/40 dark:text-amber-200'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? 'fill-current' : ''}`} />
            {bookmarked ? (isHi ? 'बुकमार्क सेव्ड' : 'Bookmarked') : isHi ? 'पृष्ठ बुकमार्क करें' : 'Bookmark Page'}
          </button>

          <a
            href={getPortalsHref()}
            onClick={(e) => handleLink(e, getPortalsHref())}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            <Smartphone className="h-3.5 w-3.5" />
            {isHi ? 'ऑल पोर्टल्स ऐप (/portals)' : 'All Portals App'}
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {bookmarkNote && (
        <p
          role="status"
          className="mt-2.5 rounded-lg border border-amber-300/60 bg-amber-50/80 px-3 py-1.5 text-xs font-medium text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200"
        >
          {bookmarked
            ? isHi
              ? 'यह पेज सेव हो गया है! फोन होम-स्क्रीन पर इंस्टॉल करने के लिए "All Portals App" खोलें या ब्राउज़र में Ctrl+D दबाएँ।'
              : 'Saved! Press Ctrl+D (or tap Browser Menu → Bookmark), or open All Portals App to install on your phone.'
            : isHi
              ? 'पृष्ठ बुकमार्क सूची से हटाया गया।'
              : 'Removed from saved pages.'}
        </p>
      )}

      {/* Icon-Based Login Cards Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const checkRes = item.checkTargetId ? statuses[item.checkTargetId] : undefined;
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-primary)] hover:shadow-sm"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-700">
                <OfficialPortalLogo portalId={item.iconPortalId} className="h-9 w-9" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-extrabold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-[13px]">
                    {isHi ? item.title.hi : item.title.en}
                  </span>
                  <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-primary)]" />
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-secondary)]">
                  {isHi ? item.subtitle.hi : item.subtitle.en}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {item.badge && (
                    <span className="rounded-md bg-[var(--accent-primary)]/10 px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
                      {isHi ? item.badge.hi : item.badge.en}
                    </span>
                  )}
                  <span className="truncate font-mono text-[10px] text-[var(--text-muted)]">
                    {item.hostDisplay}
                  </span>
                  <StatusPill result={checkRes} isHi={isHi} />
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* All 5 ShalaDarpan Server Links + Live Check All Button */}
      {showServerChecker && (
        <div className="mt-5 rounded-xl border border-sky-200/80 bg-sky-50/50 p-4 dark:border-sky-900/50 dark:bg-sky-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-sky-900 dark:text-sky-200 sm:text-sm">
                {isHi
                  ? 'शाला दर्पण के सभी 5 सर्वर लिंक (Server 1–4 व Main) — लाइव जाँच'
                  : 'All 5 ShalaDarpan Server Links (Main + SD1 to SD4) — Live Check'}
              </h3>
              <p className="mt-0.5 text-[11.5px] text-[var(--text-secondary)]">
                {isHi
                  ? 'भीड़ या एरर होने पर नीचे किसी भी सक्रिय सर्वर लिंक को जाँचकर सीधे खोलें।'
                  : 'If one server times out during result or marks entry, test all 5 links and open the fastest live mirror.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCheckAllServers}
              disabled={checkingAll}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-sky-700 px-3 text-xs font-bold text-white transition-colors hover:bg-sky-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checkingAll ? 'animate-spin' : ''}`} />
              {checkingAll
                ? isHi
                  ? 'सभी 5 लिंक जाँच रहे हैं...'
                  : 'Checking All 5 Links...'
                : isHi
                  ? 'सभी 5 लिंक चेक करें'
                  : 'Check All 5 Links'}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {SHALADARPAN_SERVER_LINKS.map((srv) => (
              <a
                key={srv.id}
                href={srv.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col justify-between rounded-xl border border-sky-200 bg-white p-3 transition-colors hover:border-sky-500 dark:border-sky-800/60 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1.5">
                    <OfficialPortalLogo portalId="sd-server" className="h-5 w-5" />
                    <span className="text-xs font-extrabold text-[var(--text-primary)]">{srv.code}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                </div>
                <p className="mt-1.5 text-[11px] font-semibold leading-tight text-[var(--text-primary)]">
                  {isHi ? srv.label.hi : srv.label.en}
                </p>
                <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                  {isHi ? srv.roleNote.hi : srv.roleNote.en}
                </p>
                <div className="mt-2 min-h-[20px]">
                  <StatusPill result={statuses[srv.id]} isHi={isHi} />
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
