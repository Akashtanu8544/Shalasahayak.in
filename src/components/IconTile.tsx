import {
  ArrowUpRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Bus,
  Calculator,
  CalendarDays,
  Clock,
  Cpu,
  Database,
  FileCheck2,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  Landmark,
  Mail,
  MessageSquare,
  Percent,
  Pin,
  School,
  Settings,
  ShieldCheck,
  Sparkles,
  Table2,
  TrendingUp,
  Users,
  Utensils,
  Wallet,
  Wrench,
  Youtube,
} from 'lucide-react';
import type { TileIconKey, TileTone } from '../types/portal';

const TONE_STYLES: Record<
  TileTone,
  { halo: string; iconBox: string; iconColor: string; hoverGradient: string; hoverBorder: string }
> = {
  emerald: {
    halo: 'bg-emerald-50/90 dark:bg-emerald-950/60 group-hover:bg-emerald-100/90 dark:group-hover:bg-emerald-900/70',
    iconBox: 'bg-white shadow-xs ring-1 ring-emerald-100 dark:bg-emerald-900/50 dark:ring-emerald-800/70',
    iconColor: 'text-emerald-600 dark:text-emerald-300',
    hoverGradient:
      'from-emerald-50/90 via-transparent to-teal-50/60 dark:from-emerald-900/35 dark:via-transparent dark:to-teal-900/20',
    hoverBorder: 'hover:border-emerald-300/90 dark:hover:border-emerald-600/60',
  },
  sky: {
    halo: 'bg-sky-50/90 dark:bg-sky-950/60 group-hover:bg-sky-100/90 dark:group-hover:bg-sky-900/70',
    iconBox: 'bg-white shadow-xs ring-1 ring-sky-100 dark:bg-sky-900/50 dark:ring-sky-800/70',
    iconColor: 'text-sky-600 dark:text-sky-300',
    hoverGradient:
      'from-sky-50/90 via-transparent to-cyan-50/60 dark:from-sky-900/35 dark:via-transparent dark:to-cyan-900/20',
    hoverBorder: 'hover:border-sky-300/90 dark:hover:border-sky-600/60',
  },
  amber: {
    halo: 'bg-amber-50/90 dark:bg-amber-950/60 group-hover:bg-amber-100/90 dark:group-hover:bg-amber-900/70',
    iconBox: 'bg-white shadow-xs ring-1 ring-amber-100 dark:bg-amber-900/50 dark:ring-amber-800/70',
    iconColor: 'text-amber-600 dark:text-amber-300',
    hoverGradient:
      'from-amber-50/90 via-transparent to-orange-50/60 dark:from-amber-900/30 dark:via-transparent dark:to-orange-900/20',
    hoverBorder: 'hover:border-amber-300/90 dark:hover:border-amber-600/60',
  },
  indigo: {
    halo: 'bg-indigo-50/90 dark:bg-indigo-950/60 group-hover:bg-indigo-100/90 dark:group-hover:bg-indigo-900/70',
    iconBox: 'bg-white shadow-xs ring-1 ring-indigo-100 dark:bg-indigo-900/50 dark:ring-indigo-800/70',
    iconColor: 'text-indigo-600 dark:text-indigo-300',
    hoverGradient:
      'from-indigo-50/90 via-transparent to-sky-50/60 dark:from-indigo-900/35 dark:via-transparent dark:to-sky-900/20',
    hoverBorder: 'hover:border-indigo-300/90 dark:hover:border-indigo-600/60',
  },
  rose: {
    halo: 'bg-rose-50/90 dark:bg-rose-950/60 group-hover:bg-rose-100/90 dark:group-hover:bg-rose-900/70',
    iconBox: 'bg-white shadow-xs ring-1 ring-rose-100 dark:bg-rose-900/50 dark:ring-rose-800/70',
    iconColor: 'text-rose-600 dark:text-rose-300',
    hoverGradient:
      'from-rose-50/90 via-transparent to-amber-50/50 dark:from-rose-900/30 dark:via-transparent dark:to-amber-900/20',
    hoverBorder: 'hover:border-rose-300/90 dark:hover:border-rose-600/60',
  },
  teal: {
    halo: 'bg-teal-50/90 dark:bg-teal-950/60 group-hover:bg-teal-100/90 dark:group-hover:bg-teal-900/70',
    iconBox: 'bg-white shadow-xs ring-1 ring-teal-100 dark:bg-teal-900/50 dark:ring-teal-800/70',
    iconColor: 'text-teal-600 dark:text-teal-300',
    hoverGradient:
      'from-teal-50/90 via-transparent to-emerald-50/60 dark:from-teal-900/35 dark:via-transparent dark:to-emerald-900/20',
    hoverBorder: 'hover:border-teal-300/90 dark:hover:border-teal-600/60',
  },
  orange: {
    halo: 'bg-orange-50/90 dark:bg-orange-950/60 group-hover:bg-orange-100/90 dark:group-hover:bg-orange-900/70',
    iconBox: 'bg-white shadow-xs ring-1 ring-orange-100 dark:bg-orange-900/50 dark:ring-orange-800/70',
    iconColor: 'text-orange-600 dark:text-orange-300',
    hoverGradient:
      'from-orange-50/90 via-transparent to-amber-50/60 dark:from-orange-900/30 dark:via-transparent dark:to-amber-900/20',
    hoverBorder: 'hover:border-orange-300/90 dark:hover:border-orange-600/60',
  },
};

export function renderTileIcon(icon: TileIconKey, className: string) {
  switch (icon) {
    case 'school':
      return <School className={className} />;
    case 'calendar':
      return <CalendarDays className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'percent':
      return <Percent className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'bell':
      return <Bell className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'file-check':
      return <FileCheck2 className={className} />;
    case 'bar-chart':
      return <BarChart3 className={className} />;
    case 'table':
      return <Table2 className={className} />;
    case 'trending-up':
      return <TrendingUp className={className} />;
    case 'file-spreadsheet':
      return <FileSpreadsheet className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'mail':
      return <Mail className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'bus':
      return <Bus className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'settings':
      return <Settings className={className} />;
    case 'message-square':
      return <MessageSquare className={className} />;
  }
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
 * Airy, square icon-first launcher tile modeled on the clean portal grid aesthetic:
 * pure elevated surface, centered soft-halo squircle icon, concise label, subtle corner mark.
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

      {/* Centered Soft-Halo Squircle Icon */}
      <span
        aria-hidden="true"
        className={`flex items-center justify-center rounded-2xl p-1.5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 ${styles.halo}`}
      >
        <span
          className={`flex items-center justify-center rounded-xl transition-shadow duration-200 group-hover:shadow-sm ${
            compact ? 'h-9 w-9' : 'h-11 w-11'
          } ${styles.iconBox}`}
        >
          {renderTileIcon(icon, `${compact ? 'h-4.5 w-4.5' : 'h-5 w-5'} ${styles.iconColor}`)}
        </span>
      </span>

      {/* Concise Centered Label */}
      <span
        className={`mt-2.5 block max-w-full px-1 text-center font-semibold leading-snug text-[var(--text-primary)] transition-colors duration-150 group-hover:text-[var(--accent-primary)] ${
          compact ? 'line-clamp-2 text-[12px]' : 'line-clamp-2 text-[13px] sm:text-[13.5px]'
        }`}
      >
        {label}
      </span>

      {sublabel && (
        <span className="mt-0.5 block max-w-full truncate px-1 text-center text-[10.5px] text-[var(--text-muted)]">
          {sublabel}
        </span>
      )}
    </>
  );

  const sharedClasses = `icon-tile group relative flex w-full flex-col items-center justify-center px-3 text-center ${
    styles.hoverBorder
  } ${compact ? 'min-h-[108px] py-3.5 sm:min-h-[116px]' : 'min-h-[126px] py-4 sm:min-h-[138px]'}`;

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
      className={`absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-150 ${
        pinned
          ? 'bg-[var(--accent-primary)] text-white shadow-xs dark:text-slate-950'
          : 'bg-[var(--bg-canvas)]/80 text-[var(--text-muted)] opacity-75 hover:bg-[var(--accent-primary-soft)] hover:text-[var(--accent-primary)] hover:opacity-100 sm:opacity-0 sm:group-hover/tile:opacity-100 sm:focus-visible:opacity-100'
      }`}
    >
      <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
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
