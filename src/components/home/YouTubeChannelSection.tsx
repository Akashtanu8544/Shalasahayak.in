import { ArrowRight, ArrowUpRight, PlayCircle } from 'lucide-react';
import type { Language } from '../../types/portal';
import { triggerHaptic } from '../../utils/haptics';
import { getLocalizedPath, getSubdomainHref, isPlainLeftClick } from '../../utils/routes';

export const SHALASAHAYAK_YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@ShalaSahayak_in';

interface ChannelVideo {
  id: string;
  publishedISO: string;
  titleHi: string;
  titleEn: string;
}

/**
 * Verified uploads fetched directly from https://www.youtube.com/@ShalaSahayak_in
 * Channel ID: UChgpG1FEt4QiGkN8KRYJC_g
 */
const CHANNEL_VIDEOS: ChannelVideo[] = [
  {
    id: 'vSk3kR-0zxA',
    publishedISO: '2026-08-10',
    titleHi: 'स्वतंत्रता दिवस Invitation Letter | स्कूल के लिए आमंत्रण पत्र 1 Click में',
    titleEn: 'Independence Day Invitation Letter | 1-Click School Invite Generator',
  },
  {
    id: 'dp40eWZBNUk',
    publishedISO: '2026-08-09',
    titleHi: 'UDISE+ Teacher Profile Update 2026-27 | शिक्षक प्रोफाइल Update कैसे करें?',
    titleEn: 'UDISE+ Teacher Profile Update 2026-27 | Full Step-by-Step Process',
  },
  {
    id: 'AQsuFql5QpU',
    publishedISO: '2026-08-04',
    titleHi: 'Krida Shulk Auto Generate | PTI Sports Fee Maker | राजस्थान क्रीड़ा शुल्क PDF',
    titleEn: 'Krida Shulk Auto Generate | PTI Sports Fee Maker PDF Guide',
  },
  {
    id: 'fbNpykzBDuA',
    publishedISO: '2026-08-04',
    titleHi: 'EEMS 2.0 Rajasthan | Berojgari Bhatta Attendance Upload Process',
    titleEn: 'EEMS 2.0 Rajasthan | Berojgari Bhatta Attendance Upload Process',
  },
];

interface YouTubeChannelSectionProps {
  lang: Language;
  compact?: boolean;
  onSelectVideos?: () => void;
}

export function YouTubeChannelSection({
  lang,
  compact = false,
  onSelectVideos,
}: YouTubeChannelSectionProps) {
  const isHi = lang === 'hi';
  const videosHref = getLocalizedPath(getSubdomainHref('videos'), lang);

  return (
    <section aria-labelledby={compact ? 'home-youtube-heading-mobile' : 'home-youtube-heading'}>
      <div className="mb-4 flex justify-center border-b border-[var(--border-subtle)] pb-2.5 text-center md:mb-5">
        <h2
          id={compact ? 'home-youtube-heading-mobile' : 'home-youtube-heading'}
          className={`inline-flex items-center gap-2 font-extrabold text-[var(--text-primary)] ${
            compact ? 'text-xl' : 'text-2xl'
          }`}
        >
          <PlayCircle className={`text-red-600 dark:text-red-400 ${compact ? 'h-5 w-5' : 'h-6 w-6'}`} aria-hidden="true" />
          <span>{isHi ? 'YouTube वीडियो' : 'YouTube Videos'}</span>
        </h2>
      </div>

      <div
        className={`grid gap-4 ${
          compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        }`}
      >
        {CHANNEL_VIDEOS.map((video) => {
          const title = isHi ? video.titleHi : video.titleEn;
          const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;
          return (
            <article
              key={video.id}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)] transition-colors hover:border-red-300 dark:hover:border-red-800/70"
            >
              <div className="relative aspect-video w-full bg-slate-950">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
                  title={title}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic('light')}
                  className="line-clamp-2 text-sm font-medium leading-snug text-[var(--text-primary)] hover:text-red-600 dark:hover:text-red-400"
                >
                  {title}
                </a>
                <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 text-xs text-[var(--text-muted)]">
                  <span className="tabular-nums">{video.publishedISO}</span>
                  <a
                    href={watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerHaptic('light')}
                    className="inline-flex items-center gap-1 font-medium text-red-600 hover:underline dark:text-red-400"
                  >
                    <span>YouTube</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <a
          href={SHALASAHAYAK_YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => triggerHaptic('light')}
          className={`haptic-tap inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 font-semibold text-white transition-colors hover:bg-red-700 ${
            compact ? 'text-xs' : 'text-sm'
          }`}
        >
          <PlayCircle className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
          <span>{isHi ? '@ShalaSahayak_in चैनल देखें' : 'Watch on @ShalaSahayak_in'}</span>
          <ArrowUpRight className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
        </a>

        <a
          href={videosHref}
          onClick={(e) => {
            if (onSelectVideos && isPlainLeftClick(e)) {
              e.preventDefault();
              triggerHaptic('selection');
              onSelectVideos();
            }
          }}
          className={`haptic-tap inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50/80 px-5 py-2 font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-rose-800/60 dark:bg-red-950/40 dark:text-rose-300 ${
            compact ? 'text-xs' : 'text-sm'
          }`}
        >
          <span>{isHi ? 'सभी वीडियो देखें' : 'Explore All Videos'}</span>
          <ArrowRight className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
