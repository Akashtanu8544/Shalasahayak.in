import { useEffect, useState } from 'react';
import { BarChart3, Eye } from 'lucide-react';
import type { Language } from '../types/portal';
import { GA_MEASUREMENT_ID } from '../utils/siteConstants';

interface AnalyticsSnapshot {
  realtimeViewers: number;
  totalVisits: number;
  source: 'ga4' | 'kv' | 'local';
  gaMeasurementId?: string;
}

const SESSION_KEY = 'shalasahayak_analytics_sid_v1';
const COUNTED_KEY = 'shalasahayak_analytics_counted_v1';

function getOrCreateSessionId(): string {
  try {
    let existing = sessionStorage.getItem(SESSION_KEY);
    if (!existing || !/^[a-z0-9_-]{8,64}$/i.test(existing)) {
      const rand =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '')
          : `${Date.now()}${Math.random().toString(36).slice(2, 12)}`;
      existing = `s_${rand}`;
      sessionStorage.setItem(SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return `s_${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
  }
}

function shouldCountAsNewVisit(): boolean {
  try {
    if (sessionStorage.getItem(COUNTED_KEY) === '1') return false;
    sessionStorage.setItem(COUNTED_KEY, '1');
    return true;
  } catch {
    return true;
  }
}

interface FooterAnalyticsProps {
  lang: Language;
  variant: 'desktop' | 'mobile';
}

export function FooterAnalytics({ lang, variant }: FooterAnalyticsProps) {
  const isHi = lang === 'hi';
  const [stats, setStats] = useState<AnalyticsSnapshot | null>(null);

  useEffect(() => {
    let cancelled = false;
    const sessionId = getOrCreateSessionId();
    const isNewVisit = shouldCountAsNewVisit();

    const sendHit = async (countVisit: boolean) => {
      try {
        const res = await fetch('/api/analytics/hit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            isNewVisit: countVisit,
            path: window.location.pathname,
          }),
          keepalive: true,
        });
        if (!res.ok) return;
        const data = (await res.json()) as AnalyticsSnapshot;
        if (
          !cancelled &&
          typeof data.realtimeViewers === 'number' &&
          typeof data.totalVisits === 'number'
        ) {
          setStats(data);
        }
      } catch {
        // Silently ignore offline/network errors
      }
    };

    void sendHit(isNewVisit);

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void sendHit(false);
      }
    }, 60_000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void sendHit(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const liveText =
    stats !== null ? stats.realtimeViewers.toLocaleString('en-IN') : '—';
  const totalText =
    stats !== null ? stats.totalVisits.toLocaleString('en-IN') : '—';
  const sourceLabel =
    stats?.source === 'ga4'
      ? isHi
        ? 'GA4 लाइव डेटा'
        : 'Google Analytics 4 live data'
      : isHi
        ? `लाइव सत्र ट्रैकिंग · GA4 (${GA_MEASUREMENT_ID})`
        : `Live session tracking · GA4 (${GA_MEASUREMENT_ID})`;

  if (variant === 'mobile') {
    return (
      <div
        className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)]"
        title={sourceLabel}
      >
        <span className="inline-flex items-center gap-1.5 font-mono-tabular">
          <span
            className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"
            aria-hidden="true"
          />
          <span>
            {liveText} {isHi ? 'लाइव' : 'live'}
          </span>
        </span>
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <span className="inline-flex items-center gap-1 font-mono-tabular">
          <Eye className="h-3 w-3 opacity-75" aria-hidden="true" />
          <span>
            {totalText} {isHi ? 'कुल विज़िट' : 'visits'}
          </span>
        </span>
      </div>
    );
  }

  return (
    <div
      className="inline-flex flex-wrap items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-slate-300"
      title={sourceLabel}
    >
      <span className="inline-flex items-center gap-1.5 font-mono-tabular text-emerald-300">
        <span
          className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"
          aria-hidden="true"
        />
        <span>
          {liveText} {isHi ? 'लाइव' : 'live'}
        </span>
      </span>

      <span className="h-3 w-px bg-white/15" aria-hidden="true" />

      <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-200">
        <Eye className="h-3 w-3 text-emerald-300/80" aria-hidden="true" />
        <span>
          {isHi ? 'कुल विज़िट:' : 'Total visits:'}{' '}
          <strong className="font-semibold text-white">{totalText}</strong>
        </span>
      </span>

      <span className="h-3 w-px bg-white/15" aria-hidden="true" />

      <a
        href="https://analytics.google.com/analytics/web/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-medium text-amber-300/90 transition-colors hover:text-amber-200"
        title={
          isHi
            ? `Google Analytics डैशबोर्ड खोलें (${GA_MEASUREMENT_ID})`
            : `Open Google Analytics Dashboard (${GA_MEASUREMENT_ID})`
        }
      >
        <BarChart3 className="h-3 w-3" aria-hidden="true" />
        <span className="font-mono-tabular">
          {stats?.source === 'ga4' ? 'GA4 Live' : 'GA4'}
        </span>
      </a>
    </div>
  );
}
