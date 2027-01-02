import { ArrowUpRight, PenLine } from 'lucide-react';
import type { Language } from '../../types/portal';
import { triggerHaptic } from '../../utils/haptics';
import {
  TELEGRAM_GROUP_URL,
  WRITER_TELEGRAM_BANNER_IMAGE,
} from '../../utils/siteConstants';
import { Telegram3DIcon } from '../SocialShareBar';

interface WriterTelegramBannerProps {
  lang: Language;
  onNavigatePath?: (href: string) => void;
}

/**
 * Compact, sleek Teacher Contributor Banner with Telegram join & Contributor Desk CTA.
 */
export function WriterTelegramBanner({ lang, onNavigatePath }: WriterTelegramBannerProps) {
  const isHi = lang === 'hi';

  return (
    <section
      aria-labelledby="writer-telegram-heading"
      className="relative overflow-hidden rounded-2xl border border-rose-200/80 bg-[#fff5f2] shadow-[var(--tile-shadow)] dark:border-rose-900/50 dark:bg-[#24151a]"
    >
      <div className="flex flex-col items-center justify-between gap-4 px-5 py-4 md:flex-row md:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3.5 text-left">
          <div className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-1 ring-rose-200/80 sm:block dark:ring-rose-800/50">
            <img
              src={WRITER_TELEGRAM_BANNER_IMAGE}
              alt={
                isHi
                  ? 'शिक्षक ब्लॉग लेख लिखते हुए एवं टेलीग्राम संदेश भेजते हुए'
                  : 'Teacher writing a blog post and sharing on Telegram'
              }
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-right"
            />
          </div>
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'शिक्षक योगदानकर्ता मंच' : 'Contributor Desk'}</span>
            </p>
            <h2
              id="writer-telegram-heading"
              className="mt-0.5 text-base font-bold leading-snug text-[#1f1620] sm:text-lg dark:text-rose-50"
            >
              आपका सहयोग हमेशा आमंत्रित है
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4a353b] sm:text-sm dark:text-rose-200/90">
              Shalasahayak ke Liye Koi Sujhaav ho ya fir Aap ke pass koi Vichar hamshe shaja kijiye , Achaa lga toh Aapke Naam ke Saath Shalasahayak pr Jod diya Jayega.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
          <a
            href={TELEGRAM_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic('success')}
            className="haptic-tap inline-flex h-10 items-center gap-2 rounded-xl bg-[#0088cc] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#0077b3]"
          >
            <Telegram3DIcon className="h-4.5 w-4.5 shrink-0" />
            <span>{isHi ? 'Telegram पर जुड़ें' : 'Join Telegram'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <a
            href="/contributor#apply-form"
            onClick={(e) => {
              if (onNavigatePath && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                e.preventDefault();
                triggerHaptic('selection');
                onNavigatePath('/contributor');
              }
            }}
            className="haptic-tap inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-300 bg-white/95 px-4 text-sm font-semibold text-[#1f1620] hover:bg-white dark:border-rose-700/60 dark:bg-slate-900/80 dark:text-rose-100"
          >
            <span>{isHi ? 'योगदानकर्ता बनें →' : 'Contribute →'}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
