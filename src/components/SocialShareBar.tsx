import { useState } from 'react';
import { Check, Copy, MessageCircle, Send, Share2 } from 'lucide-react';
import type { Language } from '../types/portal';

interface SocialShareBarProps {
  title: string;
  url: string;
  lang: Language;
}

export function SocialShareBar({ title, url, lang }: SocialShareBarProps) {
  const [copied, setCopied] = useState(false);

  const shareMessage =
    lang === 'hi'
      ? `${title} — ShalaSahayak पर देखें:\n${url}`
      : `${title} — View on ShalaSahayak:\n${url}`;

  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${title}\n${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="region"
      aria-label={lang === 'hi' ? 'इस पृष्ठ को साझा करें' : 'Share this page'}
      className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
          <Share2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold text-[var(--text-primary)] sm:text-sm">
            {lang === 'hi'
              ? 'साथी शिक्षकों के साथ साझा करें'
              : 'Share with Fellow Teachers & Staff'}
          </p>
          <p className="truncate text-[11px] text-[var(--text-muted)]">
            {lang === 'hi'
              ? 'शीर्षक व लिंक सीधे WhatsApp या Telegram समूह में भेजें'
              : 'Send this tool or guide title and link directly to WhatsApp or Telegram'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-600/20 bg-[#25D366] px-3.5 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'WhatsApp शेयर' : 'WhatsApp'}</span>
        </a>

        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-600/20 bg-[#229ED9] px-3.5 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'Telegram शेयर' : 'Telegram'}</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied'}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'लिंक कॉपी' : 'Copy Link'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
