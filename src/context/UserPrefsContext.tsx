import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ALL_VALID_SERVING_FILTERS,
  type ServingEmployeeFilterId,
} from '../data/servingEmployeeFilters';

export interface ToolUsageRecord {
  count: number;
  lastUsed: number;
}

interface UserPrefsContextValue {
  pinnedToolKeys: string[];
  usageStats: Record<string, ToolUsageRecord>;
  siteBookmarked: boolean;
  servingFilter: ServingEmployeeFilterId;
  setServingFilter: (filter: ServingEmployeeFilterId) => void;
  isPinned: (toolKey: string) => boolean;
  togglePin: (toolKey: string) => void;
  recordToolUse: (toolKey: string) => void;
  getRecentAndMostUsedKeys: (limit?: number) => string[];
  toggleSiteBookmark: () => void;
}

const PINNED_STORAGE_KEY = 'shalasahayak_pinned_tools_v1';
const USAGE_STORAGE_KEY = 'shalasahayak_tool_usage_v1';
const BOOKMARK_STORAGE_KEY = 'shalasahayak_site_bookmarked_v1';
const SERVING_FILTER_STORAGE_KEY = 'shalasahayak_serving_filter_v1';

const VALID_SERVING_FILTERS = new Set<ServingEmployeeFilterId>(ALL_VALID_SERVING_FILTERS);

const UserPrefsContext = createContext<UserPrefsContextValue | null>(null);

function readPinnedFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 24) : [];
  } catch {
    return [];
  }
}

function readUsageFromStorage(): Record<string, ToolUsageRecord> {
  try {
    const raw = localStorage.getItem(USAGE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, ToolUsageRecord>;
  } catch {
    return {};
  }
}

function readBookmarkFromStorage(): boolean {
  try {
    return localStorage.getItem(BOOKMARK_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function readServingFilterFromStorage(): ServingEmployeeFilterId {
  try {
    const raw = localStorage.getItem(SERVING_FILTER_STORAGE_KEY) as ServingEmployeeFilterId | null;
    return raw && VALID_SERVING_FILTERS.has(raw) ? raw : 'all';
  } catch {
    return 'all';
  }
}

export function UserPrefsProvider({ children }: { children: ReactNode }) {
  const [pinnedToolKeys, setPinnedToolKeys] = useState<string[]>(readPinnedFromStorage);
  const [usageStats, setUsageStats] = useState<Record<string, ToolUsageRecord>>(readUsageFromStorage);
  const [siteBookmarked, setSiteBookmarked] = useState<boolean>(readBookmarkFromStorage);
  const [servingFilter, setServingFilterState] = useState<ServingEmployeeFilterId>(
    readServingFilterFromStorage
  );

  useEffect(() => {
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinnedToolKeys));
    } catch {
      // ignore quota/private-mode restrictions
    }
  }, [pinnedToolKeys]);

  useEffect(() => {
    try {
      localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(usageStats));
    } catch {
      // ignore quota/private-mode restrictions
    }
  }, [usageStats]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARK_STORAGE_KEY, siteBookmarked ? '1' : '0');
    } catch {
      // ignore
    }
  }, [siteBookmarked]);

  useEffect(() => {
    try {
      localStorage.setItem(SERVING_FILTER_STORAGE_KEY, servingFilter);
    } catch {
      // ignore
    }
  }, [servingFilter]);

  useEffect(() => {
    const handleRestored = () => {
      setPinnedToolKeys(readPinnedFromStorage());
      setUsageStats(readUsageFromStorage());
      setSiteBookmarked(readBookmarkFromStorage());
      setServingFilterState(readServingFilterFromStorage());
    };
    window.addEventListener('shalasahayak:data-restored', handleRestored);
    return () => window.removeEventListener('shalasahayak:data-restored', handleRestored);
  }, []);

  const setServingFilter = useCallback((filter: ServingEmployeeFilterId) => {
    setServingFilterState(filter);
  }, []);

  const isPinned = useCallback(
    (toolKey: string) => pinnedToolKeys.includes(toolKey),
    [pinnedToolKeys]
  );

  const togglePin = useCallback((toolKey: string) => {
    setPinnedToolKeys((prev) =>
      prev.includes(toolKey) ? prev.filter((k) => k !== toolKey) : [toolKey, ...prev].slice(0, 16)
    );
  }, []);

  const recordToolUse = useCallback((toolKey: string) => {
    setUsageStats((prev) => {
      const existing = prev[toolKey];
      return {
        ...prev,
        [toolKey]: {
          count: (existing?.count ?? 0) + 1,
          lastUsed: Date.now(),
        },
      };
    });
  }, []);

  const getRecentAndMostUsedKeys = useCallback(
    (limit = 6): string[] => {
      const entries = Object.entries(usageStats);
      if (entries.length === 0) return [];
      const now = Date.now();
      return entries
        .map(([key, stat]) => {
          const ageHours = Math.max(1, (now - stat.lastUsed) / 3_600_000);
          const recencyBoost = 24 / Math.min(ageHours, 168);
          return { key, score: stat.count * 2 + recencyBoost };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((e) => e.key);
    },
    [usageStats]
  );

  const toggleSiteBookmark = useCallback(() => {
    setSiteBookmarked((prev) => !prev);
  }, []);

  const value = useMemo<UserPrefsContextValue>(
    () => ({
      pinnedToolKeys,
      usageStats,
      siteBookmarked,
      servingFilter,
      setServingFilter,
      isPinned,
      togglePin,
      recordToolUse,
      getRecentAndMostUsedKeys,
      toggleSiteBookmark,
    }),
    [
      pinnedToolKeys,
      usageStats,
      siteBookmarked,
      servingFilter,
      setServingFilter,
      isPinned,
      togglePin,
      recordToolUse,
      getRecentAndMostUsedKeys,
      toggleSiteBookmark,
    ]
  );

  return <UserPrefsContext.Provider value={value}>{children}</UserPrefsContext.Provider>;
}

export function useUserPrefs(): UserPrefsContextValue {
  const ctx = useContext(UserPrefsContext);
  if (!ctx) {
    throw new Error('useUserPrefs must be used within UserPrefsProvider');
  }
  return ctx;
}
