import { useState } from 'react';
import { ChevronRight, Pin } from 'lucide-react';
import type { UnifiedToolItem } from '../../data/toolDirectory';
import type { Language } from '../../types/portal';
import { isPlainLeftClick } from '../../utils/routes';
import { getInfographicPath } from '../../utils/toolInfographics';
import { RichTileSvg } from '../RichColorIcons';

interface ToolGraphicCardProps {
  tool: UnifiedToolItem;
  lang: Language;
  pinned?: boolean;
  onTogglePin?: (key: string) => void;
  onOpen: (tool: UnifiedToolItem) => void;
  actionLabel: string;
}

/**
 * Full-text, high-craft tool card with per-tool infographic graphic thumbnail.
 * Intentionally NEVER truncates or line-clamps title/description — sizes cleanly to best fit!
 */
export function ToolGraphicCard({
  tool,
  lang,
  pinned = false,
  onTogglePin,
  onOpen,
  actionLabel,
}: ToolGraphicCardProps) {
  const isHi = lang === 'hi';
  const [imgFailed, setImgFailed] = useState(false);
  const infographicSrc = getInfographicPath(tool.href);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onOpen(tool);
    }
  };

  return (
    <article className="interactive-card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)] hover:border-[var(--accent-primary)]">
      {onTogglePin && (
        <button
          type="button"
          onClick={() => onTogglePin(tool.key)}
          aria-label={pinned ? (isHi ? 'अनपिन करें' : 'Unpin') : isHi ? 'पिन करें' : 'Pin'}
          className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 shadow-xs backdrop-blur-xs transition-colors dark:bg-slate-900/90 ${
            pinned
              ? 'text-[var(--accent-primary)]'
              : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-100 hover:text-[var(--accent-primary)]'
          }`}
        >
          <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      )}

      {/* High-Quality Infographic Graphic Thumbnail */}
      <a
        href={tool.href}
        onClick={handleClick}
        className="block w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[#f4f6fc] dark:bg-slate-800/70"
      >
        {!imgFailed ? (
          <img
            src={infographicSrc}
            alt={`${tool.shortTitle[lang]} — ShalaSahayak.in Infographic`}
            width={1200}
            height={630}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="aspect-[1200/630] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex aspect-[1200/630] w-full items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-4 dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950/50">
            <RichTileSvg icon={tool.icon} className="h-14 w-14" />
          </div>
        )}
      </a>

      {/* Full Readable Text (ZERO line-clamp, auto-fit height) */}
      <a href={tool.href} onClick={handleClick} className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-subtle)]">
            <RichTileSvg icon={tool.icon} className="h-5 w-5" />
          </span>
          <h3 className="text-[15px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
            {tool.shortTitle[lang]}
          </h3>
        </div>

        <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {tool.title[lang]}
        </p>

        <div className="mt-auto flex items-center justify-between pt-4 text-xs font-bold text-[var(--accent-primary)]">
          <span>{actionLabel}</span>
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </div>
      </a>
    </article>
  );
}
