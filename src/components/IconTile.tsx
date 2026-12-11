import { ArrowUpRight, Pin, PinOff } from 'lucide-react';
import type { TileIconKey, TileTone } from '../types/portal';
import { RichTileSvg } from './RichColorIcons';

const TONE_STYLES: Record<
  TileTone,
  { glow: string; hoverGradient: string; hoverBorder: string }
> = {
  emerald: {
    glow: 'shadow-[0_8px_22px_-4px_rgba(16,185,129,0.28)] ring-emerald-100/90 dark:shadow-[0_8px_22px_-4px_rgba(16,185,129,0.22)] dark:ring-emerald-800/60',
    hoverGradient:
      'from-emerald-50/75 via-transparent to-teal-50/50 dark:from-emerald-900/30 dark:via-transparent dark:to-teal-900/15',
    hoverBorder: 'hover:border-emerald-300/90 dark:hover:border-emerald-600/60',
  },
  sky: {
    glow: 'shadow-[0_8px_22px_-4px_rgba(14,165,233,0.28)] ring-sky-100/90 dark:shadow-[0_8px_22px_-4px_rgba(14,165,233,0.22)] dark:ring-sky-800/60',
    hoverGradient:
      'from-sky-50/75 via-transparent to-cyan-50/50 dark:from-sky-900/30 dark:via-transparent dark:to-cyan-900/15',
    hoverBorder: 'hover:border-sky-300/90 dark:hover:border-sky-600/60',
  },
  amber: {
    glow: 'shadow-[0_8px_22px_-4px_rgba(245,158,11,0.3)] ring-amber-100/90 dark:shadow-[0_8px_22px_-4px_rgba(245,158,11,0.22)] dark:ring-amber-800/60',
    hoverGradient:
      'from-amber-50/75 via-transparent to-orange-50/50 dark:from-amber-900/25 dark:via-transparent dark:to-orange-900/15',
    hoverBorder: 'hover:border-amber-300/90 dark:hover:border-amber-600/60',
  },
  indigo: {
    glow: 'shadow-[0_8px_22px_-4px_rgba(99,102,241,0.28)] ring-indigo-100/90 dark:shadow-[0_8px_22px_-4px_rgba(99,102,241,0.22)] dark:ring-indigo-800/60',
    hoverGradient:
      'from-indigo-50/75 via-transparent to-sky-50/50 dark:from-indigo-900/30 dark:via-transparent dark:to-sky-900/15',
    hoverBorder: 'hover:border-indigo-300/90 dark:hover:border-indigo-600/60',
  },
  rose: {
    glow: 'shadow-[0_8px_22px_-4px_rgba(244,63,94,0.26)] ring-rose-100/90 dark:shadow-[0_8px_22px_-4px_rgba(244,63,94,0.22)] dark:ring-rose-800/60',
    hoverGradient:
      'from-rose-50/75 via-transparent to-amber-50/45 dark:from-rose-900/25 dark:via-transparent dark:to-amber-900/15',
    hoverBorder: 'hover:border-rose-300/90 dark:hover:border-rose-600/60',
  },
  teal: {
    glow: 'shadow-[0_8px_22px_-4px_rgba(20,184,166,0.28)] ring-teal-100/90 dark:shadow-[0_8px_22px_-4px_rgba(20,184,166,0.22)] dark:ring-teal-800/60',
    hoverGradient:
      'from-teal-50/75 via-transparent to-emerald-50/50 dark:from-teal-900/30 dark:via-transparent dark:to-emerald-900/15',
    hoverBorder: 'hover:border-teal-300/90 dark:hover:border-teal-600/60',
  },
  orange: {
    glow: 'shadow-[0_8px_22px_-4px_rgba(249,115,22,0.28)] ring-orange-100/90 dark:shadow-[0_8px_22px_-4px_rgba(249,115,22,0.22)] dark:ring-orange-800/60',
    hoverGradient:
      'from-orange-50/75 via-transparent to-amber-50/50 dark:from-orange-900/25 dark:via-transparent dark:to-amber-900/15',
    hoverBorder: 'hover:border-orange-300/90 dark:hover:border-orange-600/60',
  },
};

export function renderTileIcon(icon: TileIconKey, className = 'h-7 w-7') {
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
  ariaLabel?: string;
  pinned?: boolean;
  onTogglePin?: () => void;
  pinAriaLabel?: string;
  onClick?: () => void;
}

/**
 * Clean elevated icon-first launcher tile featuring a crisp white glowing squircle
 * medallion with vibrant multi-color illustrated vector icons.
 */
export function IconTile({
  label,
  sublabel,
  icon,
  tone,
  href,
  external,
  compact = false,
  ariaLabel,
  pinned = false,
  onTogglePin,
  pinAriaLabel,
  onClick,
}: IconTileProps) {
  const styles = TONE_STYLES[tone];

  const innerContent = (
    <>
      {/* Subtle Tone-Matched Hover Gradient Transition Layer */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 ${styles.hoverGradient}`}
      />

      {/* Top-Right Indicator (External arrow only when no pin button is shown) */}
      {!onTogglePin && external && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-2.5 text-[var(--text-muted)]/55 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      )}

      {/* Centered White Floating Squircle Medallion with Soft Ambient Glow */}
      <span
        aria-hidden="true"
        className={`flex items-center justify-center rounded-[18px] bg-white ring-1 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 dark:bg-slate-800/95 ${
          compact ? 'h-12 w-12' : 'h-14 w-14'
        } ${styles.glow}`}
      >
        <RichTileSvg icon={icon} className={compact ? 'h-7 w-7' : 'h-8 w-8'} />
      </span>

      {/* Concise Centered Label */}
      <span
        className={`mt-2.5 block max-w-full px-1 text-center font-bold leading-snug text-[var(--text-primary)] transition-colors duration-150 group-hover:text-[var(--accent-primary)] ${
          compact ? 'line-clamp-2 text-[12px]' : 'line-clamp-2 text-[13px] sm:text-[13.5px]'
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

  const sharedClasses = `icon-tile group relative flex w-full flex-col items-center justify-center px-3 text-center ${
    styles.hoverBorder
  } ${compact ? 'min-h-[112px] py-3.5 sm:min-h-[120px]' : 'min-h-[130px] py-4 sm:min-h-[144px]'}`;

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
      className={`absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-150 ${
        pinned
          ? 'border-amber-200/90 bg-amber-50 text-amber-600 shadow-2xs hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 text-[var(--text-muted)] opacity-75 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600 hover:opacity-100 sm:opacity-0 sm:group-hover/tile:opacity-100 sm:focus-visible:opacity-100'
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
