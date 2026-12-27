import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  classifyCustomKeyword,
  TREND_SEASON_PACKS,
  TRENDING_NICHE_KEYWORDS,
  type KeywordTier,
  type TrendingKeywordItem,
  type TrendSeasonPackId,
} from '../data/trendingKeywords';
import type { Language } from '../types/portal';
import { isPlainLeftClick } from '../utils/routes';
import { Card } from './ui/Card';

const STORAGE_KEY = 'shalasahayak_auto_keywords_v1';

interface TrendingKeywordAutoToolProps {
  lang: Language;
  onNavigatePath: (href: string) => void;
}

interface PersistedKeywordState {
  addedIds: string[];
  customItems: TrendingKeywordItem[];
}

function loadPersistedState(): PersistedKeywordState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { addedIds: [], customItems: [] };
    const parsed = JSON.parse(raw) as Partial<PersistedKeywordState>;
    return {
      addedIds: Array.isArray(parsed.addedIds) ? parsed.addedIds.filter((x) => typeof x === 'string') : [],
      customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
    };
  } catch {
    return { addedIds: [], customItems: [] };
  }
}

function savePersistedState(state: PersistedKeywordState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

const TIER_META: Record<
  KeywordTier,
  { labelEn: string; labelHi: string; badgeClass: string; descEn: string }
> = {
  'high-traffic': {
    labelEn: 'High-Traffic',
    labelHi: 'हाई-ट्रैफिक',
    badgeClass:
      'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-800/60',
    descEn: 'Core head terms for brand, portal & calculator reach',
  },
  'low-competition': {
    labelEn: 'Low-Competition',
    labelHi: 'लो-कंपटीशन',
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800/60',
    descEn: 'Exact school form, rule & Hinglish quick-win terms',
  },
  'long-tail': {
    labelEn: 'Long-Tail',
    labelHi: 'लॉन्ग-टेल',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800/60',
    descEn: 'High-intent multi-word queries that rank fast & convert',
  },
};

function downloadFile(fileName: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function TrendingKeywordAutoTool({ lang, onNavigatePath }: TrendingKeywordAutoToolProps) {
  const isHi = lang === 'hi';
  const [persisted, setPersisted] = useState<PersistedKeywordState>(() => loadPersistedState());
  const [tierFilter, setTierFilter] = useState<'all' | KeywordTier>('all');
  const [seasonFilter, setSeasonFilter] = useState<'all' | TrendSeasonPackId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [pasteSeason, setPasteSeason] = useState<TrendSeasonPackId>('dec-jan-2027');
  const [selectedExportPath, setSelectedExportPath] = useState<string>('ALL');
  const [copiedMode, setCopiedMode] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  const allItems = useMemo(
    () => [...persisted.customItems, ...TRENDING_NICHE_KEYWORDS],
    [persisted.customItems]
  );

  const addedIdSet = useMemo(() => new Set(persisted.addedIds), [persisted.addedIds]);

  const activeItems = useMemo(
    () => allItems.filter((item) => addedIdSet.has(item.id)),
    [allItems, addedIdSet]
  );

  const tierCounts = useMemo(() => {
    const counts: Record<KeywordTier, { total: number; added: number }> = {
      'high-traffic': { total: 0, added: 0 },
      'low-competition': { total: 0, added: 0 },
      'long-tail': { total: 0, added: 0 },
    };
    for (const item of allItems) {
      counts[item.tier].total += 1;
      if (addedIdSet.has(item.id)) counts[item.tier].added += 1;
    }
    return counts;
  }, [allItems, addedIdSet]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (tierFilter !== 'all' && item.tier !== tierFilter) return false;
      if (seasonFilter !== 'all' && item.seasonPack !== seasonFilter) return false;
      if (
        q &&
        !item.keyword.toLowerCase().includes(q) &&
        !(item.keywordHi ?? '').toLowerCase().includes(q) &&
        !item.targetPath.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allItems, tierFilter, seasonFilter, searchQuery]);

  const previewCustomItems = useMemo(() => {
    const lines = pasteText
      .split(/\r?\n|,/)
      .map((line) => line.trim())
      .filter((line) => line.length >= 2);
    const seen = new Set<string>();
    const results: TrendingKeywordItem[] = [];
    for (const line of lines) {
      const key = line.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      results.push(classifyCustomKeyword(line, pasteSeason));
    }
    return results.slice(0, 40);
  }, [pasteText, pasteSeason]);

  const uniqueTargetPaths = useMemo(() => {
    const source = activeItems.length > 0 ? activeItems : allItems;
    return Array.from(new Set(source.map((x) => x.targetPath))).sort();
  }, [activeItems, allItems]);

  const exportPool = useMemo(() => {
    const base = activeItems.length > 0 ? activeItems : allItems;
    if (selectedExportPath === 'ALL') return base;
    return base.filter((x) => x.targetPath === selectedExportPath);
  }, [activeItems, allItems, selectedExportPath]);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice((prev) => (prev === msg ? null : prev)), 3200);
  };

  const handleToggleItem = (id: string) => {
    setPersisted((prev) => {
      const exists = prev.addedIds.includes(id);
      return {
        ...prev,
        addedIds: exists ? prev.addedIds.filter((x) => x !== id) : [...prev.addedIds, id],
      };
    });
  };

  const handleAutoAddAll = () => {
    const allIds = allItems.map((item) => item.id);
    setPersisted((prev) => ({
      ...prev,
      addedIds: Array.from(new Set([...prev.addedIds, ...allIds])),
    }));
    flashNotice(
      isHi
        ? `${allIds.length} ट्रेंडिंग कीवर्ड आपके सक्रिय SEO प्लान में ऑटो-ऐड हो गए।`
        : `Auto-added ${allIds.length} trending keywords across High-Traffic, Low-Competition & Long-Tail tiers.`
    );
  };

  const handleAutoAddFiltered = () => {
    const ids = filteredItems.map((item) => item.id);
    setPersisted((prev) => ({
      ...prev,
      addedIds: Array.from(new Set([...prev.addedIds, ...ids])),
    }));
    flashNotice(
      isHi
        ? `${ids.length} फ़िल्टर किए गए कीवर्ड सक्रिय प्लान में जोड़े गए।`
        : `Added ${ids.length} filtered keywords to your active SEO plan.`
    );
  };

  const handleAutoAddCustom = () => {
    if (previewCustomItems.length === 0) return;
    const existingKeys = new Set(allItems.map((x) => x.keyword.toLowerCase()));
    const fresh = previewCustomItems.filter((x) => !existingKeys.has(x.keyword.toLowerCase()));
    if (fresh.length === 0) {
      flashNotice(isHi ? 'ये सभी कीवर्ड पहले से मौजूद हैं।' : 'All pasted keywords are already in the list.');
      return;
    }
    setPersisted((prev) => ({
      addedIds: Array.from(new Set([...prev.addedIds, ...fresh.map((x) => x.id)])),
      customItems: [...fresh, ...prev.customItems],
    }));
    setPasteText('');
    flashNotice(
      isHi
        ? `${fresh.length} नए कीवर्ड वर्गीकृत कर ऑटो-ऐड किए गए।`
        : `Classified & auto-added ${fresh.length} new custom keywords to their matching URLs.`
    );
  };

  const handleDeleteCustom = (id: string) => {
    setPersisted((prev) => ({
      addedIds: prev.addedIds.filter((x) => x !== id),
      customItems: prev.customItems.filter((x) => x.id !== id),
    }));
  };

  const handleReset = () => {
    setPersisted({ addedIds: [], customItems: [] });
    flashNotice(isHi ? 'सक्रिय कीवर्ड प्लान रीसेट किया गया।' : 'Active keyword plan reset to defaults.');
  };

  const copyText = async (mode: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode((prev) => (prev === mode ? null : prev)), 2200);
    } catch {
      flashNotice(isHi ? 'क्लिपबोर्ड कॉपी उपलब्ध नहीं है।' : 'Clipboard copy unavailable in this browser.');
    }
  };

  const handleCopyMeta = () => {
    const terms = Array.from(new Set(exportPool.map((x) => x.keyword))).slice(0, 18);
    copyText('meta', `<meta name="keywords" content="${terms.join(', ')}" />`);
  };

  const handleCopyJsonLd = () => {
    const terms = Array.from(new Set(exportPool.map((x) => x.keyword))).slice(0, 20);
    copyText('jsonld', JSON.stringify({ keywords: terms.join(', ') }, null, 2));
  };

  const handleCopyFaqBrief = () => {
    const lines = exportPool.slice(0, 12).map(
      (x, idx) => `${idx + 1}. [${x.tier}] "${x.keyword}" → ${x.targetPath} (${x.placement}): ${x.suggestedNote}`
    );
    copyText('faq', lines.join('\n'));
  };

  const handleExportCsv = () => {
    const header = 'Keyword,Hindi,Tier,Intent,OpportunityScore,SeasonPack,TargetPath,Placement,Added\n';
    const rows = allItems.map((item) =>
      [
        `"${item.keyword.replace(/"/g, '""')}"`,
        `"${(item.keywordHi ?? '').replace(/"/g, '""')}"`,
        item.tier,
        item.intent,
        item.opportunityScore,
        item.seasonPack,
        item.targetPath,
        `"${item.placement}"`,
        addedIdSet.has(item.id) ? 'yes' : 'no',
      ].join(',')
    );
    downloadFile('shalasahayak-trending-keywords.csv', header + rows.join('\n'), 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    const payload = {
      updatedAt: new Date().toISOString(),
      totalAdded: activeItems.length,
      keywords: exportPool,
    };
    downloadFile(
      'shalasahayak-trending-keywords.json',
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8;'
    );
  };

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <Card as="section" padding="lg" className="mt-6 border-indigo-200/80 dark:border-indigo-900/60">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-200">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'ट्रेंडिंग कीवर्ड ऑटो-ऐडर' : 'Trending Keyword Auto-Adder'}</span>
          </div>
          <h2 className="mt-2 text-lg font-bold text-[var(--text-primary)]">
            {isHi
              ? 'राजस्थान शिक्षा नीश — ऑटो-कीवर्ड इंजन (हाई-ट्रैफिक + लो-कंपटीशन + लॉन्ग-टेल)'
              : 'Rajasthan Education Niche — Auto-Add Trending Keyword Engine'}
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--text-muted)]">
            {isHi
              ? 'एक क्लिक में हाई-ट्रैफिक, लो-कंपटीशन और लॉन्ग-टेल कीवर्ड्स को उनके सही पेज URL से जोड़ें, अपने कस्टम कीवर्ड पेस्ट कर ऑटो-वर्गीकृत करें और तैयार Meta/JSON-LD स्निपेट कॉपी करें। (प्राथमिकता स्कोर सापेक्ष नीश मांग दर्शाता है।)'
              : 'Auto-add curated High-Traffic, Low-Competition, and Long-Tail queries mapped to live ShalaSahayak URLs, paste custom Hindi/English/Hinglish keywords for instant classification, and export ready-to-paste Meta & JSON-LD snippets. Opportunity scores reflect relative niche priority.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAutoAddAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isHi
                ? `सभी ऑटो-ऐड करें (${allItems.length})`
                : `Auto-Add All Trending (${allItems.length})`}
            </span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-indigo-300 hover:text-indigo-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'रीसेट' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div
          role="status"
          className="mt-3 flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Tier Summary Strip */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {(['high-traffic', 'low-competition', 'long-tail'] as KeywordTier[]).map((tier) => {
          const meta = TIER_META[tier];
          const stat = tierCounts[tier];
          const active = tierFilter === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(active ? 'all' : tier)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-indigo-500 bg-indigo-50/80 ring-1 ring-indigo-300 dark:bg-indigo-950/50 dark:ring-indigo-700'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex rounded-md border px-2 py-0.5 text-[10.5px] font-bold ${meta.badgeClass}`}
                >
                  {isHi ? meta.labelHi : meta.labelEn}
                </span>
                <span className="font-mono-tabular text-xs font-bold text-[var(--text-primary)]">
                  {stat.added} / {stat.total}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">{meta.descEn}</p>
            </button>
          );
        })}
      </div>

      {/* Paste & Auto-Classify Custom Trending Keywords */}
      <div className="mt-5 rounded-xl border border-indigo-200/70 bg-indigo-50/50 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/25">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-[var(--text-primary)]">
            {isHi
              ? 'नए ट्रेंडिंग कीवर्ड पेस्ट करें और ऑटो-वर्गीकृत कर जोड़ें'
              : 'Paste & Auto-Classify Custom Trending Keywords'}
          </h3>
          <select
            value={pasteSeason}
            onChange={(e) => setPasteSeason(e.target.value as TrendSeasonPackId)}
            aria-label="Season pack for pasted keywords"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)]"
          >
            {TREND_SEASON_PACKS.map((pack) => (
              <option key={pack.id} value={pack.id}>
                {isHi ? pack.labelHi : pack.labelEn}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={3}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={
            isHi
              ? 'हर लाइन में एक कीवर्ड या अल्पविराम (,) से अलग लिखें — जैसे:\nshala darpan staff window password reset\nda order 63 rajasthan pdf download\nrghs opd limit 2027 in hindi'
              : 'One keyword per line or comma-separated — e.g.\nshala darpan staff window password reset\nda order 63 rajasthan pdf download\nrghs opd limit 2027 in hindi'
          }
          className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-primary)] focus:border-indigo-500 focus:outline-none"
        />

        {previewCustomItems.length > 0 && (
          <div className="mt-3 space-y-2">
            <div className="max-h-40 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-[var(--bg-canvas)] font-bold text-[var(--text-muted)]">
                  <tr>
                    <th className="px-2.5 py-1.5">Keyword</th>
                    <th className="px-2.5 py-1.5">Tier</th>
                    <th className="px-2.5 py-1.5">Intent</th>
                    <th className="px-2.5 py-1.5">Target URL</th>
                    <th className="px-2.5 py-1.5 text-center">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {previewCustomItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-2.5 py-1.5 font-medium text-[var(--text-primary)]">
                        {item.keyword}
                      </td>
                      <td className="px-2.5 py-1.5">
                        <span
                          className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-bold ${TIER_META[item.tier].badgeClass}`}
                        >
                          {TIER_META[item.tier].labelEn}
                        </span>
                      </td>
                      <td className="px-2.5 py-1.5 capitalize text-[var(--text-secondary)]">
                        {item.intent}
                      </td>
                      <td className="px-2.5 py-1.5 font-mono-tabular text-indigo-700 dark:text-indigo-300">
                        {item.targetPath}
                      </td>
                      <td className="px-2.5 py-1.5 text-center font-mono-tabular font-bold">
                        {item.opportunityScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={handleAutoAddCustom}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isHi
                  ? `${previewCustomItems.length} कीवर्ड साइट प्लान में ऑटो-ऐड करें`
                  : `Auto-Add ${previewCustomItems.length} Classified Keyword${previewCustomItems.length > 1 ? 's' : ''}`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Filters & Bulk Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isHi ? 'कीवर्ड या URL खोजें...' : 'Search keyword or URL...'}
              className="h-8 w-48 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value as 'all' | TrendSeasonPackId)}
            aria-label="Filter by seasonal pack"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="all">{isHi ? 'सभी सीज़न पैक' : 'All Seasonal Packs'}</option>
            {TREND_SEASON_PACKS.map((pack) => (
              <option key={pack.id} value={pack.id}>
                {isHi ? pack.labelHi : pack.labelEn}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAutoAddFiltered}
            className="h-8 rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
          >
            {isHi
              ? `दिख रहे सभी जोड़ें (${filteredItems.length})`
              : `Add Visible (${filteredItems.length})`}
          </button>
        </div>

        <span className="font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)]">
          {isHi
            ? `सक्रिय प्लान: ${activeItems.length} / ${allItems.length}`
            : `Active Plan: ${activeItems.length} / ${allItems.length}`}
        </span>
      </div>

      {/* Keyword Table */}
      <div className="mt-3 max-h-[420px] overflow-auto rounded-xl border border-[var(--border-subtle)]">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 bg-[var(--bg-canvas)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
            <tr className="border-b border-[var(--border-subtle)]">
              <th className="px-3 py-2 text-center w-14">{isHi ? 'जोड़ें' : 'Add'}</th>
              <th className="px-3 py-2">{isHi ? 'कीवर्ड (EN / HI)' : 'Keyword (EN / HI)'}</th>
              <th className="px-3 py-2">{isHi ? 'टियर' : 'Tier'}</th>
              <th className="px-3 py-2">{isHi ? 'प्लेसमेंट' : 'Placement'}</th>
              <th className="px-3 py-2 text-center">{isHi ? 'स्कोर' : 'Score'}</th>
              <th className="px-3 py-2">{isHi ? 'लक्ष्य URL' : 'Target URL'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filteredItems.map((item) => {
              const isAdded = addedIdSet.has(item.id);
              const isCustom = item.id.startsWith('custom-');
              return (
                <tr
                  key={item.id}
                  className={
                    isAdded
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20'
                      : 'hover:bg-[var(--bg-subtle)]/40'
                  }
                >
                  <td className="px-3 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleItem(item.id)}
                      aria-label={isAdded ? `Remove ${item.keyword}` : `Add ${item.keyword}`}
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md border transition ${
                        isAdded
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-indigo-400'
                      }`}
                    >
                      {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-[var(--text-primary)]">{item.keyword}</span>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustom(item.id)}
                          aria-label={`Delete custom keyword ${item.keyword}`}
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    {item.keywordHi && (
                      <div lang="hi" className="text-[11px] text-[var(--text-muted)]">
                        {item.keywordHi}
                      </div>
                    )}
                    <div className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">{item.suggestedNote}</div>
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex whitespace-nowrap rounded border px-1.5 py-0.5 text-[10.5px] font-bold ${TIER_META[item.tier].badgeClass}`}
                    >
                      {isHi ? TIER_META[item.tier].labelHi : TIER_META[item.tier].labelEn}
                    </span>
                    <div className="mt-0.5 text-[10px] capitalize text-[var(--text-muted)]">
                      {item.intent}
                    </div>
                  </td>
                  <td className="px-3 py-2 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                    {item.placement}
                  </td>
                  <td className="px-3 py-2 text-center font-mono-tabular font-bold text-indigo-700 dark:text-indigo-300">
                    {item.opportunityScore}
                  </td>
                  <td className="px-3 py-2">
                    <a
                      href={item.targetPath}
                      onClick={(e) => handleNav(e, item.targetPath)}
                      className="font-mono-tabular text-[11px] text-indigo-600 hover:underline dark:text-indigo-300"
                    >
                      {item.targetPath}
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Export & Code Snippet Bar */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="kw-export-path" className="text-[11px] font-bold text-[var(--text-secondary)]">
            {isHi ? 'एक्सपोर्ट लक्ष्य URL:' : 'Export Target URL:'}
          </label>
          <select
            id="kw-export-path"
            value={selectedExportPath}
            onChange={(e) => setSelectedExportPath(e.target.value)}
            className="h-8 max-w-[260px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-[11px] text-[var(--text-primary)]"
          >
            <option value="ALL">{isHi ? 'सभी चयनित कीवर्ड' : 'All Active Keywords'}</option>
            {uniqueTargetPaths.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyMeta}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-indigo-400"
          >
            {copiedMode === 'meta' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>Meta Tag</span>
          </button>
          <button
            type="button"
            onClick={handleCopyJsonLd}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-indigo-400"
          >
            {copiedMode === 'jsonld' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>JSON-LD</span>
          </button>
          <button
            type="button"
            onClick={handleCopyFaqBrief}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-indigo-400"
          >
            {copiedMode === 'faq' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>FAQ Brief</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>
    </Card>
  );
}
