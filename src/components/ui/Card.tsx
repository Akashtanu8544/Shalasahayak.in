import type { MouseEvent, ReactNode } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { isPlainLeftClick } from '../../utils/routes';

export type CardVariant = 'default' | 'elevated' | 'muted' | 'interactive';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  as?: 'div' | 'section' | 'article';
  className?: string;
  id?: string;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    'border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs',
  elevated:
    'border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm',
  muted:
    'border border-[var(--border-subtle)] bg-[var(--bg-subtle)]',
  interactive:
    'interactive-card-lift border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs hover:border-[var(--accent-primary)]/70',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3.5',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

/**
 * Shared modular Card container usable across main portal & all ShalaSahayak subdomains
 * (peeo.shalasahayak.in, exam.shalasahayak.in, office.shalasahayak.in, teacher.shalasahayak.in, etc.).
 */
export function Card({
  children,
  variant = 'default',
  padding = 'md',
  as: Component = 'div',
  className = '',
  id,
}: CardProps) {
  return (
    <Component
      id={id}
      className={`rounded-2xl ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`.trim()}
    >
      {children}
    </Component>
  );
}

export interface CardHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  bordered?: boolean;
  className?: string;
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  bordered = false,
  className = '',
}: CardHeaderProps) {
  return (
    <div
      className={`flex flex-wrap items-start justify-between gap-3 ${
        bordered ? 'border-b border-[var(--border-subtle)] pb-3' : ''
      } ${className}`.trim()}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

export function CardBody({ children, className = '' }: CardBodyProps) {
  return <div className={className}>{children}</div>;
}

export interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return (
    <div
      className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export interface ToolCardProps {
  title: string;
  description?: string;
  href?: string;
  external?: boolean;
  onSelect?: () => void;
  icon?: ReactNode;
  formatLabel?: string;
  metaText?: string;
  actionLabel?: string;
  highlightRank?: string;
  className?: string;
}

/**
 * Shared interactive Utility / Tool Card designed for crawlable subdomain desks.
 * Supports plain left-click SPA routing while preserving native `<a href>` SEO & middle-click behavior.
 */
export function ToolCard({
  title,
  description,
  href,
  external = false,
  onSelect,
  icon,
  formatLabel,
  metaText,
  actionLabel,
  highlightRank,
  className = '',
}: ToolCardProps) {
  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!external && onSelect && isPlainLeftClick(e)) {
      e.preventDefault();
      onSelect();
    }
  };

  const innerContent = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {icon && (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            {highlightRank && (
              <span className="mb-0.5 block font-mono-tabular text-[10px] font-bold tracking-wide text-[var(--accent-heritage)] uppercase">
                {highlightRank}
              </span>
            )}
            <h3 className="text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
              {title}
            </h3>
          </div>
        </div>
        {formatLabel && (
          <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[var(--accent-primary)]">
            {formatLabel}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
        <span className="truncate font-mono-tabular text-[11px] text-[var(--text-muted)]">
          {metaText ?? ''}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--accent-primary)]">
          <span>{actionLabel}</span>
          {external ? (
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          )}
        </span>
      </div>
    </>
  );

  const sharedClasses = `interactive-card-lift group flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left shadow-xs hover:border-[var(--accent-primary)]/70 ${className}`.trim();

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        onClick={handleLinkClick}
        className={sharedClasses}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button type="button" onClick={onSelect} className={sharedClasses}>
      {innerContent}
    </button>
  );
}
