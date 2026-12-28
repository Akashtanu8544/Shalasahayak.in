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
    wellBg: 'bg-[#d1efe2] dark:bg-[#14332a]',
    cardBorder: 'border-[#e7eaf1] dark:border-[#232d45]',
    glow: '',
    hoverGradient:
      'from-[#d1efe2]/45 via-transparent to-transparent dark:from-[#14332a]/40 dark:via-transparent',
    hoverBorder: 'hover:border-[#9fdac0] dark:hover:border-emerald-700/70',
  },
  sky: {
    wellBg: 'bg-[#d0eefc] dark:bg-[#122d3f]',
    cardBorder: 'border-[#e7eaf1] dark:border-[#232d45]',
    glow: '',
    hoverGradient:
      'from-[#d0eefc]/50 via-transparent to-transparent dark:from-[#122d3f]/40 dark:via-transparent',
    hoverBorder: 'hover:border-[#9ed5f5] dark:hover:border-sky-700/70',
  },
  amber: {
    wellBg: 'bg-[#fde785] dark:bg-[#3b3012]',
    cardBorder: 'border-[#e7eaf1] dark:border-[#232d45]',
    glow: '',
    hoverGradient:
      'from-[#fde785]/35 via-transparent to-transparent dark:from-[#3b3012]/40 dark:via-transparent',
    hoverBorder: 'hover:border-[#f0cf51] dark:hover:border-amber-700/70',
  },
  indigo: {
    wellBg: 'bg-[#d3e2fd] dark:bg-[#1a294a]',
    cardBorder: 'border-[#e7eaf1] dark:border-[#232d45]',
    glow: '',
    hoverGradient:
      'from-[#d3e2fd]/50 via-transparent to-transparent dark:from-[#1a294a]/40 dark:via-transparent',
    hoverBorder: 'hover:border-[#a8c3f9] dark:hover:border-blue-700/70',
  },
  rose: {
    wellBg: 'bg-[#fad7e6] dark:bg-[#3a1c2d]',
    cardBorder: 'border-[#e7eaf1] dark:border-[#232d45]',
    glow: '',
    hoverGradient:
      'from-[#fad7e6]/45 via-transparent to-transparent dark:from-[#3a1c2d]/40 dark:via-transparent',
    hoverBorder: 'hover:border-[#f1adc9] dark:hover:border-pink-700/70',
  },
  teal: {
    wellBg: 'bg-[#e4d7f8] dark:bg-[#2a1f42]',
    cardBorder: 'border-[#e7eaf1] dark:border-[#232d45]',
    glow: '',
    hoverGradient:
      'from-[#e4d7f8]/45 via-transparent to-transparent dark:from-[#2a1f42]/40 dark:via-transparent',
    hoverBorder: 'hover:border-[#c8b0f0] dark:hover:border-violet-700/70',
  },
  orange: {
    wellBg: 'bg-[#fce2bd] dark:bg-[#3b2714]',
    cardBorder: 'border-[#e7eaf1] dark:border-[#232d45]',
    glow: '',
    hoverGradient:
      'from-[#fce2bd]/45 via-transparent to-transparent dark:from-[#3b2714]/40 dark:via-transparent',
    hoverBorder: 'hover:border-[#f0c688] dark:hover:border-orange-700/70',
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

      {/* Matte Pastel Circular Icon Medallion (inspired by reference image) */}
      <span
        aria-hidden="true"
        className={`flex items-center justify-center rounded-full transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 ${
          resolvedSize === 'mini'
            ? 'h-13 w-13 sm:h-15 sm:w-15'
            : resolvedSize === 'compact'
              ? 'h-14 w-14 sm:h-16 sm:w-16'
              : 'h-15 w-15 sm:h-17 sm:w-17'
        } ${styles.wellBg}`}
      >
        <RichTileSvg
          icon={icon}
          className={
            resolvedSize === 'mini'
              ? 'h-7 w-7 sm:h-8 sm:w-8'
              : resolvedSize === 'compact'
                ? 'h-8 w-8 sm:h-9 sm:w-9'
                : 'h-8 w-8 sm:h-9.5 sm:w-9.5'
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
