import { ArrowUpRight } from 'lucide-react';
import type { Language } from '../types/portal';
import { SOCIAL_PROFILES, type SocialProfileItem } from '../utils/siteConstants';

export function SocialBrandIcon({ id, className = 'h-5 w-5' }: { id: SocialProfileItem['id']; className?: string }) {
  switch (id) {
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2C0 8.08 0 12 0 12s0 3.92.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987H7.898V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.891h-2.33v6.987C18.343 21.128 22 16.991 22 12Z" />
        </svg>
      );
    case 'substack':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M22.539 8.242H1.46V5.406h21.08v2.836ZM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46ZM22.54 0H1.46v2.836h21.08V0Z" />
        </svg>
      );
    case 'reddit':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0Zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701ZM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249Zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249Zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
        </svg>
      );
    case 'medium':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12Zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42ZM24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12Z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0Zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.48 13.617l-2.95-.924c-.64-.203-.654-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.94Z" />
        </svg>
      );
  }
}

interface SocialFollowPanelProps {
  lang: Language;
  compact?: boolean;
}

const ACCENT_BG_CLASSES: Record<SocialProfileItem['id'], string> = {
  youtube: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400',
  x: 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100',
  facebook: 'bg-blue-50 text-[#1877f2] dark:bg-blue-950/60 dark:text-blue-400',
  substack: 'bg-orange-50 text-[#ff6719] dark:bg-orange-950/60 dark:text-orange-400',
  reddit: 'bg-orange-50 text-[#ff4500] dark:bg-orange-950/60 dark:text-orange-400',
  instagram: 'bg-pink-50 text-[#e1306c] dark:bg-pink-950/60 dark:text-pink-400',
  medium: 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100',
  telegram: 'bg-sky-50 text-[#0088cc] dark:bg-sky-950/60 dark:text-sky-400',
};

export function SocialFollowPanel({ lang, compact = false }: SocialFollowPanelProps) {
  const isHi = lang === 'hi';

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {SOCIAL_PROFILES.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.name} — ${s.handle}`}
            title={`${s.name} (${s.handle})`}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform hover:-translate-y-0.5 ${ACCENT_BG_CLASSES[s.id]}`}
          >
            <SocialBrandIcon id={s.id} className="h-4.5 w-4.5" />
          </a>
        ))}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="social-follow-heading"
      className="flex h-full flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]"
    >
      <div className="mb-3.5 flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <div>
          <h2
            id="social-follow-heading"
            className="text-base font-bold tracking-tight text-[var(--text-primary)]"
          >
            {isHi ? 'शाला सहायक से जुड़ें' : 'Follow ShalaSahayak Everywhere'}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {isHi
              ? 'नए आदेश, DA अपडेट और वीडियो गाइड के लिए आधिकारिक प्रोफ़ाइल'
              : 'Official profiles for DA updates, PDF circulars & tutorials'}
          </p>
        </div>
        <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
          {SOCIAL_PROFILES.length} {isHi ? 'प्लेटफ़ॉर्म' : 'channels'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {SOCIAL_PROFILES.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 px-3 py-2.5 transition-all duration-150 hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${ACCENT_BG_CLASSES[s.id]}`}
            >
              <SocialBrandIcon id={s.id} className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[13px] font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  {s.name}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" aria-hidden="true" />
              </div>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                {s.handle} · {isHi ? s.subtitleHi : s.subtitleEn}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
