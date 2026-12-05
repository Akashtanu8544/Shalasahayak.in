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
  Percent,
  School,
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
  { halo: string; iconBox: string; iconColor: string }
> = {
  emerald: {
    halo: 'bg-emerald-50/90 dark:bg-emerald-950/60',
    iconBox: 'bg-white shadow-xs ring-1 ring-emerald-100 dark:bg-emerald-900/50 dark:ring-emerald-800/70',
    iconColor: 'text-emerald-600 dark:text-emerald-300',
  },
  sky: {
    halo: 'bg-sky-50/90 dark:bg-sky-950/60',
    iconBox: 'bg-white shadow-xs ring-1 ring-sky-100 dark:bg-sky-900/50 dark:ring-sky-800/70',
    iconColor: 'text-sky-600 dark:text-sky-300',
  },
  amber: {
    halo: 'bg-amber-50/90 dark:bg-amber-950/60',
    iconBox: 'bg-white shadow-xs ring-1 ring-amber-100 dark:bg-amber-900/50 dark:ring-amber-800/70',
    iconColor: 'text-amber-600 dark:text-amber-300',
  },
  indigo: {
    halo: 'bg-indigo-50/90 dark:bg-indigo-950/60',
    iconBox: 'bg-white shadow-xs ring-1 ring-indigo-100 dark:bg-indigo-900/50 dark:ring-indigo-800/70',
    iconColor: 'text-indigo-600 dark:text-indigo-300',
  },
  rose: {
    halo: 'bg-rose-50/90 dark:bg-rose-950/60',
    iconBox: 'bg-white shadow-xs ring-1 ring-rose-100 dark:bg-rose-900/50 dark:ring-rose-800/70',
    iconColor: 'text-rose-600 dark:text-rose-300',
  },
  teal: {
    halo: 'bg-teal-50/90 dark:bg-teal-950/60',
    iconBox: 'bg-white shadow-xs ring-1 ring-teal-100 dark:bg-teal-900/50 dark:ring-teal-800/70',
    iconColor: 'text-teal-600 dark:text-teal-300',
  },
  orange: {
    halo: 'bg-orange-50/90 dark:bg-orange-950/60',
    iconBox: 'bg-white shadow-xs ring-1 ring-orange-100 dark:bg-orange-900/50 dark:ring-orange-800/70',
    iconColor: 'text-orange-600 dark:text-orange-300',
  },
};

function renderTileIcon(icon: TileIconKey, className: string) {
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
  onClick,
}: IconTileProps) {
  const styles = TONE_STYLES[tone];

  const innerContent = (
    <>
      {/* Subtle Top-Right Micro Indicator */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 text-[var(--text-muted)]/45 transition-opacity duration-150 group-hover:text-[var(--accent-primary)] group-hover:opacity-100"
      >
        {external ? (
          <ArrowUpRight className="h-3.5 w-3.5" />
        ) : (
          <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
            <circle cx="2.5" cy="2" r="1" />
            <circle cx="7.5" cy="2" r="1" />
            <circle cx="2.5" cy="6" r="1" />
            <circle cx="7.5" cy="6" r="1" />
            <circle cx="2.5" cy="10" r="1" />
            <circle cx="7.5" cy="10" r="1" />
          </svg>
        )}
      </span>

      {/* Centered Soft-Halo Squircle Icon */}
      <span
        aria-hidden="true"
        className={`flex items-center justify-center rounded-2xl p-2 transition-transform duration-150 group-hover:scale-105 ${styles.halo}`}
      >
        <span
          className={`flex items-center justify-center rounded-xl ${
            compact ? 'h-9 w-9' : 'h-11 w-11'
          } ${styles.iconBox}`}
        >
          {renderTileIcon(icon, `${compact ? 'h-4.5 w-4.5' : 'h-5 w-5'} ${styles.iconColor}`)}
        </span>
      </span>

      {/* Concise Centered Label */}
      <span
        className={`mt-3 block max-w-full px-1 text-center font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] ${
          compact ? 'text-[13px]' : 'text-[13.5px] sm:text-sm'
        }`}
      >
        {label}
      </span>

      {sublabel && (
        <span className="mt-1 block max-w-full truncate px-1 text-center font-mono-tabular text-[11px] text-[var(--text-muted)]">
          {sublabel}
        </span>
      )}
    </>
  );

  const sharedClasses = `icon-tile group relative flex w-full flex-col items-center justify-center px-4 text-center ${
    compact ? 'min-h-[124px] py-4 sm:min-h-[134px]' : 'min-h-[148px] py-6 sm:min-h-[172px]'
  }`;

  if (href) {
    return (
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
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      className={sharedClasses}
    >
      {innerContent}
    </button>
  );
}
