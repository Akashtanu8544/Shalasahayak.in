import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Pin, Star, X } from 'lucide-react';
import { useUserPrefs } from '../context/UserPrefsContext';
import {
  DEFAULT_POPULAR_TOOL_KEYS,
  getToolByKey,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import type { Language } from '../types/portal';
import { isPlainLeftClick } from '../utils/routes';
import { RichTileSvg } from './RichColorIcons';

export interface PinnedToolsStripProps {
  lang: Language;
  onOpenTool: (tool: UnifiedToolItem) => void;
  maxItems?: number;
  compact?: boolean;
}

/**
 * Minimised Favourite / Pinned & Recent Tools Strip:
 * Renders compact single-row icon chips with smaller icons (h-5.5) and
 * an optional collapse/minimise toggle so favourites never crowd the dashboard.
 */
export function PinnedToolsStrip({
  lang,
  onOpenTool,
  maxItems = 8,
}: PinnedToolsStripProps) {
  const { pinnedToolKeys, isPinned, togglePin, getRecentAndMostUsedKeys } = useUserPrefs();
  const isHi = lang === 'hi';
  const [activeTab, setActiveTab] = useState<'favourites' | 'recent'>('favourites');
  const [collapsed, setCollapsed] = useState(false);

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
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 shadow-[var(--tile-shadow)] sm:px-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={isHi ? 'टूल्स दृश्य' : 'Tools view'}
          className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'favourites'}
            onClick={() => {
              setActiveTab('favourites');
              setCollapsed(false);
            }}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold whitespace-nowrap transition-colors ${
              activeTab === 'favourites'
                ? 'bg-amber-400 text-slate-950 shadow-2xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Star
              className={`h-3 w-3 shrink-0 ${activeTab === 'favourites' ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isHi ? 'पसंदीदा' : 'Favourites'}</span>
            <span className="font-mono-tabular text-[10px] opacity-80">
              {favouriteItems.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'recent'}
            onClick={() => {
              setActiveTab('recent');
              setCollapsed(false);
            }}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold whitespace-nowrap transition-colors ${
              activeTab === 'recent'
                ? 'bg-amber-400 text-slate-950 shadow-2xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{isHi ? 'हालिया' : 'Recent'}</span>
            <span className="font-mono-tabular text-[10px] opacity-80">
              {recentUsedCount > 0 ? recentUsedCount : recentItems.length}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
        >
          <span>
            {collapsed
              ? isHi
                ? 'दिखाएँ'
                : 'Expand'
              : isHi
                ? 'छोटा करें'
                : 'Minimise'}
          </span>
          {collapsed ? (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {items.map((tool) => {
            const pinned = isPinned(tool.key);
            return (
              <div
                key={tool.key}
                className="group relative flex shrink-0 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] transition-colors hover:border-[var(--accent-primary)]"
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
                  className="flex items-center gap-1.5 py-1 pl-1.5 pr-1 text-[11px] font-semibold text-[var(--text-primary)] whitespace-nowrap hover:text-[var(--accent-primary)]"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white shadow-2xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700">
                    <RichTileSvg icon={tool.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="max-w-[120px] truncate">{tool.shortTitle[lang]}</span>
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
                  className={`mr-1 flex h-5 w-5 shrink-0 items-center justify-center rounded transition-colors ${
                    pinned
                      ? 'text-amber-600 hover:bg-rose-50 hover:text-rose-600 dark:text-amber-300 dark:hover:bg-rose-950/50'
                      : 'text-[var(--text-muted)] hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950/40'
                  }`}
                >
                  {pinned ? (
                    <X className="h-2.5 w-2.5" aria-hidden="true" />
                  ) : (
                    <Pin className="h-2.5 w-2.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
