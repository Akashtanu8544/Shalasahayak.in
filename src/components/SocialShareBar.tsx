import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import type { Language } from '../types/portal';
import { ShareAsImageModal } from './ShareAsImageModal';

/** Glossy 3D Original Telegram Brand Icon */
export function Telegram3DIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tg3d-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="52%" stopColor="#229ED9" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="tg3d-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id="tg3d-shadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#0369A1" floodOpacity="0.38" />
        </filter>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#tg3d-bg)" />
      <rect x="4" y="4" width="40" height="20" rx="10" fill="url(#tg3d-sheen)" />
      <rect x="2.75" y="2.75" width="42.5" height="42.5" rx="12.25" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.2" />
      <g filter="url(#tg3d-shadow)">
        <path
          d="M35.6 13.7L9.9 23.7c-1.7.7-1.7 1.7-.3 2.1l6.6 2.1 15.3-9.6c.7-.4 1.4-.2.8.3L19.9 29.8l-.5 6.8c.7 0 1-.3 1.4-.7l3.2-3.1 6.7 4.9c1.2.7 2.1.3 2.4-1.1l4.3-20.4c.5-1.8-.7-2.6-1.8-2.5z"
          fill="#FFFFFF"
        />
        <path
          d="M19.9 29.8l-.5 6.8c.7 0 1-.3 1.4-.7l3.2-3.1-4.1-3z"
          fill="#D4EBF7"
        />
      </g>
    </svg>
  );
}

/** Glossy 3D Original WhatsApp Brand Icon */
export function WhatsApp3DIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="wa3d-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="50%" stopColor="#25D366" />
          <stop offset="100%" stopColor="#128C7E" />
        </linearGradient>
        <linearGradient id="wa3d-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#wa3d-bg)" />
      <rect x="4" y="4" width="40" height="20" rx="10" fill="url(#wa3d-sheen)" />
      <rect x="2.75" y="2.75" width="42.5" height="42.5" rx="12.25" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.2" />
      <path
        d="M24 10.5c-7.5 0-13.5 5.9-13.5 13.2 0 2.6.8 5.1 2.2 7.2L11 37.5l6.8-1.7c2 1.1 4.1 1.6 6.2 1.6 7.5 0 13.5-5.9 13.5-13.2S31.5 10.5 24 10.5z"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M29.9 27.6c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.6-1.8-1.8-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5-.1-.1-.3-.2-.6-.4z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/** Glossy 3D Original X (Twitter) Brand Icon */
export function X3DIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="x3d-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id="x3d-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#x3d-bg)" />
      <rect x="4" y="4" width="40" height="19" rx="9.5" fill="url(#x3d-sheen)" />
      <rect x="2.75" y="2.75" width="42.5" height="42.5" rx="12.25" fill="none" stroke="#ffffff" strokeOpacity="0.24" strokeWidth="1.2" />
      <path
        d="M27.3 21.3L36.2 11h-2.1l-7.7 8.9-6.2-8.9h-7.1l9.3 13.5-9.3 10.8h2.1l8.1-9.4 6.5 9.4h7.1l-9.6-14zm-2.9 3.3l-.9-1.3L16 12.6h3.2l6 8.6.9 1.3 7.8 11.2h-3.2l-6.3-9.1z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/** Glossy 3D Original Copy Link Icon */
export function CopyLink3DIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cp3d-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="50%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#3730A3" />
        </linearGradient>
        <linearGradient id="cp3d-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#cp3d-bg)" />
      <rect x="4" y="4" width="40" height="20" rx="10" fill="url(#cp3d-sheen)" />
      <rect x="2.75" y="2.75" width="42.5" height="42.5" rx="12.25" fill="none" stroke="#ffffff" strokeOpacity="0.34" strokeWidth="1.2" />
      <path
        d="M21 27a5.5 5.5 0 0 0 7.8 0l4.6-4.6a5.5 5.5 0 0 0-7.8-7.8l-1.9 1.9"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M27 21a5.5 5.5 0 0 0-7.8 0l-4.6 4.6a5.5 5.5 0 0 0 7.8 7.8l1.9-1.9"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Glossy 3D Share Snapshot Image Icon */
export function ShareImage3DIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="si3d-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="si3d-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#si3d-bg)" />
      <rect x="4" y="4" width="40" height="20" rx="10" fill="url(#si3d-sheen)" />
      <rect x="2.75" y="2.75" width="42.5" height="42.5" rx="12.25" fill="none" stroke="#ffffff" strokeOpacity="0.34" strokeWidth="1.2" />
      <rect x="11" y="13" width="26" height="22" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
      <circle cx="19" cy="21" r="2.6" fill="#FFFFFF" />
      <path d="M13 31l7.5-7 5 5 4.2-3.8L35 31" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export interface SocialShareBarProps {
  title: string;
  url: string;
  lang: Language;
  compact?: boolean;
}

export function SocialShareBar({ title, url, lang, compact = false }: SocialShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const isHi = lang === 'hi';

  const shareMessage = isHi
    ? `${title} — ShalaSahayak पर देखें:\n${url}`
    : `${title} — Check on ShalaSahayak:\n${url}`;

  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
  const xHref = `https://x.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${title}\n${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    }
  };

  return (
    <div
      role="region"
      aria-label={isHi ? 'इस पृष्ठ को साझा करें' : 'Share this page'}
      className={`flex flex-col gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)] sm:flex-row sm:items-center sm:justify-between ${
        compact ? 'px-3.5 py-2.5 sm:px-4' : 'p-3.5 sm:px-5 sm:py-4'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300">
          <Share2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="text-xs font-bold text-[var(--text-primary)] sm:text-[13px]">
          {isHi ? 'इस पेज को शेयर करें' : 'Share this page'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-sky-200/80 bg-white px-3 text-xs font-bold text-slate-800 shadow-[0_4px_12px_-4px_rgba(34,158,217,0.3)] transition-all hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-[0_6px_16px_-4px_rgba(34,158,217,0.42)] dark:border-sky-800/60 dark:bg-slate-900 dark:text-white"
        >
          <Telegram3DIcon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105" />
          <span>Telegram</span>
        </a>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-emerald-200/80 bg-white px-3 text-xs font-bold text-slate-800 shadow-[0_4px_12px_-4px_rgba(37,211,102,0.3)] transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-[0_6px_16px_-4px_rgba(37,211,102,0.42)] dark:border-emerald-800/60 dark:bg-slate-900 dark:text-white"
        >
          <WhatsApp3DIcon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105" />
          <span>WhatsApp</span>
        </a>

        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-300/80 bg-white px-3 text-xs font-bold text-slate-800 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.22)] transition-all hover:-translate-y-0.5 hover:border-slate-500 hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.35)] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <X3DIcon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105" />
          <span>X</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="group inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-indigo-200/80 bg-white px-3 text-xs font-bold text-slate-800 shadow-[0_4px_12px_-4px_rgba(79,70,229,0.28)] transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-[0_6px_16px_-4px_rgba(79,70,229,0.4)] dark:border-indigo-800/60 dark:bg-slate-900 dark:text-white"
        >
          {copied ? (
            <>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-500 text-white shadow-sm">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-emerald-700 dark:text-emerald-300">
                {isHi ? 'कॉपी हुआ' : 'Copied!'}
              </span>
            </>
          ) : (
            <>
              <CopyLink3DIcon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105" />
              <span>{isHi ? 'लिंक कॉपी' : 'Copy Link'}</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => setImageModalOpen(true)}
          className="group col-span-2 inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-white px-3 text-xs font-bold text-slate-800 shadow-[0_4px_12px_-4px_rgba(217,119,6,0.3)] transition-all hover:-translate-y-0.5 hover:border-amber-500 hover:shadow-[0_6px_16px_-4px_rgba(217,119,6,0.42)] sm:col-span-1 dark:border-amber-700/60 dark:bg-slate-900 dark:text-white"
        >
          <ShareImage3DIcon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105" />
          <span>{isHi ? 'इमेज शेयर' : 'Share Image'}</span>
        </button>
      </div>

      <ShareAsImageModal
        open={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        title={title}
        url={url}
        lang={lang}
      />
    </div>
  );
}
