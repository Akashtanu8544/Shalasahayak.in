import { Star } from 'lucide-react';
import type { UnifiedToolItem } from '../../data/toolDirectory';
import type { Language } from '../../types/portal';
import { triggerHaptic } from '../../utils/haptics';
import { getLocalizedPath, isPlainLeftClick } from '../../utils/routes';
import { RichTileSvg } from '../RichColorIcons';

export interface IconToolCardProps {
  tool: UnifiedToolItem;
  lang: Language;
  pinned?: boolean;
  accentTint?: string;
  onTogglePin?: (key: string) => void;
  onOpenTool: (tool: UnifiedToolItem) => void;
}

/**
 * Icon-focused, text-centered tool / calculator / format card.
 * Always shows FULL tool headline text (zero truncation / zero line-clamp!).
 */
export function IconToolCard({
  tool,
  lang,
  pinned = false,
  accentTint = 'bg-slate-50 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700',
  onTogglePin,
  onOpenTool,
}: IconToolCardProps) {
  const isHi = lang === 'hi';
  const href = getLocalizedPath(tool.href, lang);

  return (
    <div className="haptic-tap group relative flex h-full flex-col items-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 text-center shadow-[var(--tile-shadow)] transition-colors hover:border-[var(--accent-primary)] hover:shadow-[var(--tile-shadow-hover)]">
      {onTogglePin && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            triggerHaptic('selection');
            onTogglePin(tool.key);
          }}
          aria-label={pinned ? 'Unpin' : 'Pin'}
          className={`haptic-tap absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
            pinned
              ? 'bg-[#fde68a] text-[#111827]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-70 hover:opacity-100'
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      )}

      <a
        href={href}
        onClick={(e) => {
          if (isPlainLeftClick(e)) {
            e.preventDefault();
            triggerHaptic('selection');
            onOpenTool(tool);
          }
        }}
        className="flex h-full w-full flex-col items-center justify-center focus:outline-none"
      >
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1 transition-transform duration-200 group-hover:scale-105 ${accentTint}`}
        >
          <RichTileSvg icon={tool.icon} className="h-8 w-8" />
        </span>

        {/* FULL Headline Text — NEVER cut or clamped */}
        <h3 className="mt-3.5 text-[15px] font-extrabold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-base">
          {tool.title[lang]}
        </h3>

        {isHi && tool.shortTitle.en && (
          <span className="mt-1 text-xs font-medium text-[var(--text-muted)]">
            {tool.shortTitle.en}
          </span>
        )}
      </a>
    </div>
  );
}
