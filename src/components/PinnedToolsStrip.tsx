import { useMemo } from 'react';
import { Clock, Pin, Sparkles, X } from 'lucide-react';
import { useUserPrefs } from '../context/UserPrefsContext';
import {
  DEFAULT_POPULAR_TOOL_KEYS,
  getToolByKey,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import type { Language } from '../types/portal';
import { isPlainLeftClick } from '../utils/routes';
import { IconTile } from './IconTile';

export interface PinnedToolsStripProps {
  lang: Language;
  onOpenTool: (tool: UnifiedToolItem) => void;
  maxItems?: number;
  compact?: boolean;
}

/**
 * Compact Favourite / Pinned Tools Strip.
 * Shows user's pinned tools; if none are pinned yet, automatically displays
 * Recently Used & Most Used tools (falling back to top Rajasthan defaults).
 */
export function PinnedToolsStrip({
  lang,
  onOpenTool,
  maxItems = 6,
  compact = true,
}: PinnedToolsStripProps) {
  const { pinnedToolKeys, isPinned, togglePin, getRecentAndMostUsedKeys } = useUserPrefs();
  const isHi = lang === 'hi';

  const hasPinned = pinnedToolKeys.length > 0;

  const { items, mode } = useMemo(() => {
    if (hasPinned) {
      const pinned = pinnedToolKeys
        .map((k) => getToolByKey(k))
        .filter((t): t is UnifiedToolItem => Boolean(t))
        .slice(0, maxItems);
      return { items: pinned, mode: 'pinned' as const };
    }

    const usedKeys = getRecentAndMostUsedKeys(maxItems);
    const mergedKeys = [...usedKeys];
    for (const defKey of DEFAULT_POPULAR_TOOL_KEYS) {
      if (mergedKeys.length >= maxItems) break;
      if (!mergedKeys.includes(defKey)) mergedKeys.push(defKey);
    }

    const resolved = mergedKeys
      .map((k) => getToolByKey(k))
      .filter((t): t is UnifiedToolItem => Boolean(t))
      .slice(0, maxItems);

    return {
      items: resolved,
      mode: usedKeys.length > 0 ? ('recent' as const) : ('popular' as const),
    };
  }, [hasPinned, pinnedToolKeys, getRecentAndMostUsedKeys, maxItems]);

  if (items.length === 0) return null;

  return (
    <section
      aria-label={isHi ? 'पसंदीदा एवं हालिया टूल्स' : 'Pinned & Recent Tools'}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3 shadow-[var(--tile-shadow)] sm:px-4 sm:py-3.5"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {mode === 'pinned' ? (
            <Pin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          ) : mode === 'recent' ? (
            <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--accent-heritage)]" aria-hidden="true" />
          )}
          <h2 className="truncate text-xs font-bold tracking-tight text-[var(--text-primary)] sm:text-[13px]">
            {mode === 'pinned'
              ? isHi
                ? 'पिन किए गए पसंदीदा टूल्स'
                : 'Pinned Favourite Tools'
              : mode === 'recent'
                ? isHi
                  ? 'हाल ही में व सर्वाधिक उपयोग किए गए'
                  : 'Recently & Most Used'
                : isHi
                  ? 'सर्वाधिक उपयोगी टूल्स (पिन करें)'
                  : 'Most Used Tools (Pin your favourites)'}
          </h2>
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
            ({items.length})
          </span>
        </div>

        <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
          {mode === 'pinned'
            ? isHi
              ? 'हटाने के लिए पिन दबाएँ'
              : 'Tap pin to remove'
            : isHi
              ? 'किसी भी टूल को पिन करें'
              : 'Pin any tool for 1-tap access'}
        </span>
      </div>

      {compact ? (
        <div className="no-scrollbar flex items-stretch gap-2 overflow-x-auto pb-0.5">
          {items.map((tool) => {
            const pinned = isPinned(tool.key);
            return (
              <div
                key={tool.key}
                className="group relative flex shrink-0 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] transition-colors hover:border-[var(--accent-primary)]"
              >
                <a
                  href={tool.href}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onOpenTool(tool);
                    }
                  }}
                  title={tool.title[lang]}
                  className="flex items-center gap-2 py-2 pl-2.5 pr-1.5 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap hover:text-[var(--accent-primary)]"
                >
                  <span className="truncate max-w-[140px] sm:max-w-[165px]">
                    {tool.shortTitle[lang]}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => togglePin(tool.key)}
                  aria-label={
                    pinned
                      ? isHi
                        ? `${tool.shortTitle.hi} अनपिन करें`
                        : `Unpin ${tool.shortTitle.en}`
                      : isHi
                        ? `${tool.shortTitle.hi} पिन करें`
                        : `Pin ${tool.shortTitle.en}`
                  }
                  title={pinned ? (isHi ? 'अनपिन करें' : 'Unpin') : isHi ? 'पिन करें' : 'Pin'}
                  className={`mr-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                    pinned
                      ? 'text-[var(--accent-primary)] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50'
                      : 'text-[var(--text-muted)] hover:bg-[var(--accent-primary-soft)] hover:text-[var(--accent-primary)]'
                  }`}
                >
                  {pinned ? (
                    <X className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Pin className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {items.map((tool) => (
            <IconTile
              key={tool.key}
              label={tool.shortTitle[lang]}
              icon={tool.icon}
              tone={tool.tone}
              href={tool.href}
              compact
              pinned={isPinned(tool.key)}
              onTogglePin={() => togglePin(tool.key)}
              pinAriaLabel={
                isPinned(tool.key)
                  ? isHi
                    ? 'अनपिन करें'
                    : 'Unpin'
                  : isHi
                    ? 'पिन करें'
                    : 'Pin'
              }
              onClick={() => onOpenTool(tool)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
