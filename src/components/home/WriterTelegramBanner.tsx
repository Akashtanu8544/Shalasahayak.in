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
 * Editorial Banner with generated Jaipur sandstone teacher-writing illustration:
 * "Shalasahayak ke Liye blog post likhni hai, ya koi sujhav hai..." + Join us on Telegram
 */
export function WriterTelegramBanner({ lang, onNavigatePath }: WriterTelegramBannerProps) {
  const isHi = lang === 'hi';

  return (
    <section
      aria-labelledby="writer-telegram-heading"
      className="relative overflow-hidden rounded-3xl border border-rose-200/80 bg-[#fff5f2] shadow-[var(--tile-shadow)] dark:border-rose-900/50 dark:bg-[#24151a]"
    >
      <div className="grid grid-cols-1 items-center gap-0 md:grid-cols-12">
        <div className="relative z-10 p-6 text-center md:col-span-7 md:p-9">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
            <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'शिक्षक योगदानकर्ता मंच' : 'Teacher Contributor Desk'}</span>
          </p>
          <h2
            id="writer-telegram-heading"
            className="mx-auto mt-2 max-w-xl text-2xl font-extrabold leading-tight tracking-tight text-[#1f1620] sm:text-3xl dark:text-rose-50"
          >
            {isHi
              ? 'ShalaSahayak के लिए ब्लॉग पोस्ट लिखनी है, या कोई सुझाव है?'
              : 'ShalaSahayak ke Liye blog post likhni hai, ya koi sujhav hai?'}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-[#5f434a] dark:text-rose-200/85">
            {isHi
              ? 'हमारे Telegram चैनल पर जुड़ें — अपने विचार, आदेश PDF या नया टूल सुझाव सीधे भेजें।'
              : 'Join us on Telegram to write a blog post, share Rajasthan orders, or suggest a new tool.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href={TELEGRAM_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic('success')}
              className="haptic-tap inline-flex h-12 items-center gap-2.5 rounded-2xl bg-[#0088cc] px-6 text-sm font-extrabold text-white shadow-md hover:bg-[#0077b3]"
            >
              <Telegram3DIcon className="h-6 w-6 shrink-0" />
              <span>{isHi ? 'Telegram पर हमसे जुड़ें' : 'Join us on Telegram'}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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
              className="haptic-tap inline-flex h-12 items-center gap-1.5 rounded-2xl border border-rose-300 bg-white/90 px-5 text-sm font-bold text-[#1f1620] hover:bg-white dark:border-rose-700/60 dark:bg-slate-900/70 dark:text-rose-100"
            >
              <span>{isHi ? 'योगदानकर्ता बनें →' : 'Contributor Desk →'}</span>
            </a>
          </div>
        </div>

        <div className="relative h-52 overflow-hidden md:col-span-5 md:h-full md:min-h-[260px]">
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
      </div>
    </section>
  );
}
