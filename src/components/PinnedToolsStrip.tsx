import { useMemo, useState } from 'react';
import { Clock, Pin, Star, X } from 'lucide-react';
import { useUserPrefs } from '../context/UserPrefsContext';
import {
  DEFAULT_POPULAR_TOOL_KEYS,
  getToolByKey,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import type { Language } from '../types/portal';
import { isPlainLeftClick } from '../utils/routes';
import { IconTile } from './IconTile';
import { RichTileSvg } from './RichColorIcons';

export interface PinnedToolsStripProps {
  lang: Language;
  onOpenTool: (tool: UnifiedToolItem) => void;
  maxItems?: number;
  compact?: boolean;
}

/**
 * Favourite / Pinned & Recent Tools Strip modeled on the clean icon-launcher pattern:
 * Segmented tab switcher between "पसंदीदा टूल्स" (Favourites) & "हालिया टूल्स" (Recent),
 * rendering rich multi-color squircle icon tiles (or compact icon chips inside sub-desks).
 */
export function PinnedToolsStrip({
  lang,
  onOpenTool,
  maxItems = 6,
  compact = true,
}: PinnedToolsStripProps) {
  const { pinnedToolKeys, isPinned, togglePin, getRecentAndMostUsedKeys } = useUserPrefs();
  const isHi = lang === 'hi';
  const [activeTab, setActiveTab] = useState<'favourites' | 'recent'>('favourites');

  const favouriteItems = useMemo(() => {
    const sourceKeys =
      pinnedToolKeys.length > 0 ? pinnedToolKeys : DEFAULT_POPULAR_TOOL_KEYS;
    return sourceKeys
      .map((k) => getToolByKey(k))
      .filter((t): t is UnifiedToolItem => Boolean(t))
      .slice(0, maxItems);
  }, [pinnedToolKeys, maxItems]);

  const recentItems = useMemo(() => {
    const usedKeys = getRecentAndMostUsedKeys(maxItems);
    const mergedKeys = [...usedKeys];
    for (const defKey of DEFAULT_POPULAR_TOOL_KEYS) {
      if (mergedKeys.length >= maxItems) break;
      if (!mergedKeys.includes(defKey)) mergedKeys.push(defKey);
    }
    return mergedKeys
      .map((k) => getToolByKey(k))
      .filter((t): t is UnifiedToolItem => Boolean(t))
      .slice(0, maxItems);
  }, [getRecentAndMostUsedKeys, maxItems]);

  const recentUsedCount = useMemo(
    () => getRecentAndMostUsedKeys(maxItems).length,
    [getRecentAndMostUsedKeys, maxItems]
  );

  const items = activeTab === 'favourites' ? favouriteItems : recentItems;
  if (items.length === 0) return null;

  return (
    <section
      aria-label={isHi ? 'पसंदीदा एवं हालिया टूल्स' : 'Favourite & Recent Tools'}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 shadow-[var(--tile-shadow)] sm:px-4 sm:py-3.5"
    >
      {/* Header Bar: Segmented Switcher (Favourites / Recent) */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 sm:mb-3">
        <div
          role="tablist"
          aria-label={isHi ? 'टूल्स दृश्य' : 'Tools view'}
          className="grid w-full grid-cols-2 items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'favourites'}
            onClick={() => setActiveTab('favourites')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors sm:px-3 ${
              activeTab === 'favourites'
                ? 'bg-amber-400 text-slate-950 shadow-2xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 shrink-0 ${activeTab === 'favourites' ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isHi ? 'पसंदीदा' : 'Favourites'}</span>
            <span className="font-mono-tabular text-[11px] opacity-80">
              {favouriteItems.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'recent'}
            onClick={() => setActiveTab('recent')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors sm:px-3 ${
              activeTab === 'recent'
                ? 'bg-amber-400 text-slate-950 shadow-2xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isHi ? 'हालिया' : 'Recent'}</span>
            <span className="font-mono-tabular text-[11px] opacity-80">
              {recentUsedCount > 0 ? recentUsedCount : recentItems.length}
            </span>
          </button>
        </div>

        <span className="hidden items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)] sm:inline-flex">
          <Pin className="h-3 w-3 text-amber-500" aria-hidden="true" />
          <span>
            {pinnedToolKeys.length > 0
              ? isHi
                ? 'कार्ड के कोने से पिन/अनपिन करें'
                : 'Tap card corner to pin/unpin'
              : isHi
                ? 'पसंदीदा बनाने हेतु पिन दबाएँ'
                : 'Tap pin to save favourites'}
          </span>
        </span>
      </div>

      {compact ? (
        <div className="no-scrollbar flex items-stretch gap-1.5 overflow-x-auto pb-0.5 sm:gap-2">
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
                  className="flex items-center gap-1.5 py-1.5 pl-2 pr-1.5 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap hover:text-[var(--accent-primary)] sm:gap-2"
                >
                  <span className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700 sm:h-7 sm:w-7">
                    <RichTileSvg icon={tool.icon} className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                  </span>
                  <span className="max-w-[125px] truncate sm:max-w-[165px]">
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
                  className={`mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors sm:mr-1.5 ${
                    pinned
                      ? 'text-amber-600 hover:bg-rose-50 hover:text-rose-600 dark:text-amber-300 dark:hover:bg-rose-950/50'
                      : 'text-[var(--text-muted)] hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950/40'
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
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
          {items.map((tool) => (
            <IconTile
              key={tool.key}
              label={tool.shortTitle[lang]}
              icon={tool.icon}
              tone={tool.tone}
              href={tool.href}
              compact
              ariaLabel={tool.title[lang]}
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
