import { ArrowUpRight, Pin, PinOff } from 'lucide-react';
import type { TileIconKey, TileTone } from '../types/portal';
import { RichTileSvg } from './RichColorIcons';

const TONE_STYLES: Record<
  TileTone,
  {
    wellBg: string;
    cardBorder: string;
    hoverGradient: string;
    hoverBorder: string;
    glow: string;
  }
> = {
  emerald: {
    wellBg: 'bg-emerald-50/95 ring-emerald-100/90 dark:bg-emerald-950/55 dark:ring-emerald-800/55',
    cardBorder: 'border-emerald-100/90 dark:border-emerald-900/55',
    glow: 'shadow-[0_8px_20px_-6px_rgba(16,185,129,0.28)]',
    hoverGradient:
      'from-emerald-50/60 via-transparent to-teal-50/40 dark:from-emerald-900/25 dark:via-transparent dark:to-teal-900/15',
    hoverBorder: 'hover:border-emerald-300 dark:hover:border-emerald-500/70',
  },
  sky: {
    wellBg: 'bg-sky-50/95 ring-sky-100/90 dark:bg-sky-950/55 dark:ring-sky-800/55',
    cardBorder: 'border-sky-100/90 dark:border-sky-900/55',
    glow: 'shadow-[0_8px_20px_-6px_rgba(14,165,233,0.28)]',
    hoverGradient:
      'from-sky-50/60 via-transparent to-indigo-50/40 dark:from-sky-900/25 dark:via-transparent dark:to-indigo-900/15',
    hoverBorder: 'hover:border-sky-300 dark:hover:border-sky-500/70',
  },
  amber: {
    wellBg: 'bg-amber-50/95 ring-amber-100/90 dark:bg-amber-950/50 dark:ring-amber-800/55',
    cardBorder: 'border-amber-100/90 dark:border-amber-900/55',
    glow: 'shadow-[0_8px_20px_-6px_rgba(245,158,11,0.3)]',
    hoverGradient:
      'from-amber-50/60 via-transparent to-orange-50/40 dark:from-amber-900/25 dark:via-transparent dark:to-orange-900/15',
    hoverBorder: 'hover:border-amber-300 dark:hover:border-amber-500/70',
  },
  indigo: {
    wellBg: 'bg-indigo-50/95 ring-indigo-100/90 dark:bg-indigo-950/55 dark:ring-indigo-800/55',
    cardBorder: 'border-indigo-100/90 dark:border-indigo-900/55',
    glow: 'shadow-[0_8px_20px_-6px_rgba(99,102,241,0.28)]',
    hoverGradient:
      'from-indigo-50/60 via-transparent to-sky-50/40 dark:from-indigo-900/25 dark:via-transparent dark:to-sky-900/15',
    hoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-500/70',
  },
  rose: {
    wellBg: 'bg-rose-50/95 ring-rose-100/90 dark:bg-rose-950/55 dark:ring-rose-800/55',
    cardBorder: 'border-rose-100/90 dark:border-rose-900/55',
    glow: 'shadow-[0_8px_20px_-6px_rgba(244,63,94,0.26)]',
    hoverGradient:
      'from-rose-50/60 via-transparent to-amber-50/35 dark:from-rose-900/25 dark:via-transparent dark:to-amber-900/15',
    hoverBorder: 'hover:border-rose-300 dark:hover:border-rose-500/70',
  },
  teal: {
    wellBg: 'bg-teal-50/95 ring-teal-100/90 dark:bg-teal-950/55 dark:ring-teal-800/55',
    cardBorder: 'border-teal-100/90 dark:border-teal-900/55',
    glow: 'shadow-[0_8px_20px_-6px_rgba(20,184,166,0.28)]',
    hoverGradient:
      'from-teal-50/60 via-transparent to-emerald-50/40 dark:from-teal-900/25 dark:via-transparent dark:to-emerald-900/15',
    hoverBorder: 'hover:border-teal-300 dark:hover:border-teal-500/70',
  },
  orange: {
    wellBg: 'bg-orange-50/95 ring-orange-100/90 dark:bg-orange-950/55 dark:ring-orange-800/55',
    cardBorder: 'border-orange-100/90 dark:border-orange-900/55',
    glow: 'shadow-[0_8px_20px_-6px_rgba(249,115,22,0.28)]',
    hoverGradient:
      'from-orange-50/60 via-transparent to-amber-50/40 dark:from-orange-900/25 dark:via-transparent dark:to-amber-900/15',
    hoverBorder: 'hover:border-orange-300 dark:hover:border-orange-500/70',
  },
};

export function renderTileIcon(icon: TileIconKey, className = 'h-8 w-8') {
  return <RichTileSvg icon={icon} className={className} />;
}

interface IconTileProps {
  label: string;
  sublabel?: string;
  icon: TileIconKey;
  tone: TileTone;
  href?: string;
  external?: boolean;
  compact?: boolean;
  size?: 'default' | 'compact' | 'mini';
  ariaLabel?: string;
  pinned?: boolean;
  onTogglePin?: () => void;
  pinAriaLabel?: string;
  onClick?: () => void;
}

/**
 * Elevated pastel-tinted icon card matching the redesigned homepage's "Most Popular Tools"
 * aesthetic: generous pastel icon well, crisp vibrant multi-color SVG icon, clean centered heading.
 */
export function IconTile({
  label,
  sublabel,
  icon,
  tone,
  href,
  external,
  compact = false,
  size,
  ariaLabel,
  pinned = false,
  onTogglePin,
  pinAriaLabel,
  onClick,
}: IconTileProps) {
  const styles = TONE_STYLES[tone];
  const resolvedSize: 'default' | 'compact' | 'mini' = size ?? (compact ? 'compact' : 'default');

  const innerContent = (
    <>
      {/* Subtle Tone-Matched Hover Gradient Transition Layer */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 ${styles.hoverGradient}`}
      />

      {/* Top-Right External Arrow */}
      {!onTogglePin && external && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-2.5 hidden text-[var(--text-muted)]/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)] sm:block"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      )}

      {/* Generous Pastel-Tinted Floating Icon Well (matching Most Popular Tools cards) */}
      <span
        aria-hidden="true"
        className={`flex items-center justify-center ring-1 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 ${
          resolvedSize === 'mini'
            ? 'h-12 w-12 rounded-2xl sm:h-14 sm:w-14 sm:rounded-[18px]'
            : resolvedSize === 'compact'
              ? 'h-14 w-14 rounded-2xl sm:h-16 sm:w-16 sm:rounded-[20px]'
              : 'h-14 w-14 rounded-[18px] sm:h-16 sm:w-16 sm:rounded-[20px]'
        } ${styles.wellBg} ${styles.glow}`}
      >
        <RichTileSvg
          icon={icon}
          className={
            resolvedSize === 'mini'
              ? 'h-7 w-7 sm:h-8.5 sm:w-8.5'
              : resolvedSize === 'compact'
                ? 'h-8.5 w-8.5 sm:h-10 sm:w-10'
                : 'h-8.5 w-8.5 sm:h-10 sm:w-10'
          }
        />
      </span>

      {/* Crisp Centered Heading (no extra AI subtext clutter) */}
      <span
        className={`block max-w-full px-1 text-center font-bold leading-snug text-[var(--text-primary)] transition-colors duration-150 group-hover:text-[var(--accent-primary)] ${
          resolvedSize === 'mini'
            ? 'mt-2.5 line-clamp-2 min-h-[2.1rem] text-[11.5px] sm:text-[12.5px]'
            : resolvedSize === 'compact'
              ? 'mt-2.5 line-clamp-2 min-h-[2.3rem] text-[12px] sm:mt-3 sm:text-[13px]'
              : 'mt-3 line-clamp-2 text-[12.5px] sm:text-[13.5px]'
        }`}
      >
        {label}
      </span>

      {sublabel && (
        <span className="mt-0.5 block max-w-full truncate px-1 text-center text-[10.5px] font-medium text-[var(--text-muted)]">
          {sublabel}
        </span>
      )}
    </>
  );

  const sharedClasses = `interactive-card-lift group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border bg-[var(--bg-surface)] px-2.5 text-center shadow-[var(--tile-shadow)] ${
    styles.cardBorder
  } ${styles.hoverBorder} ${
    resolvedSize === 'mini'
      ? 'min-h-[112px] py-3.5 sm:min-h-[124px] sm:py-4'
      : resolvedSize === 'compact'
        ? 'min-h-[124px] py-3.5 sm:min-h-[140px] sm:py-4.5'
        : 'min-h-[132px] py-4 sm:min-h-[152px] sm:py-5'
  }`;

  const pinButton = onTogglePin ? (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onTogglePin();
      }}
      aria-label={pinAriaLabel ?? (pinned ? 'Unpin tool' : 'Pin tool')}
      title={pinAriaLabel ?? (pinned ? 'Unpin' : 'Pin')}
      className={`absolute right-2 top-2 z-10 h-6.5 w-6.5 items-center justify-center rounded-full border transition-all duration-150 sm:h-7 sm:w-7 ${
        pinned
          ? 'flex border-amber-200/90 bg-amber-50 text-amber-600 shadow-2xs hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300'
          : 'hidden border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 text-[var(--text-muted)] hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600 hover:opacity-100 sm:flex sm:opacity-0 sm:group-hover/tile:opacity-100 sm:focus-visible:opacity-100'
      }`}
    >
      {pinned ? (
        <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Pin className="h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  ) : null;

  const core = href ? (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={ariaLabel ?? label}
      onClick={(e) => {
        if (
          !external &&
          onClick &&
          e.button === 0 &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey
        ) {
          e.preventDefault();
          onClick();
        }
      }}
      className={sharedClasses}
    >
      {innerContent}
    </a>
  ) : (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      className={sharedClasses}
    >
      {innerContent}
    </button>
  );

  if (!pinButton) return core;

  return (
    <div className="group/tile relative">
      {core}
      {pinButton}
    </div>
  );
}
