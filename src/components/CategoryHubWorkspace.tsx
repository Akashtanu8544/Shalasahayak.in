import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useUserPrefs } from '../context/UserPrefsContext';
import {
  getCalculatorTools,
  getFormatTools,
  getSuggestedTools,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import { OFFICIAL_FORM_CATALOG } from '../utils/officialFormPrint';
import type { Language } from '../types/portal';
import { isPlainLeftClick } from '../utils/routes';
import { ContributorsSection } from './ContributorsSection';
import { IconTile } from './IconTile';
import LazyCommentsWidget from './LazyCommentsWidget';
import { PinnedToolsStrip } from './PinnedToolsStrip';
import { RichTileSvg } from './RichColorIcons';

export interface CategoryHubWorkspaceProps {
  hubKind: 'formats-hub' | 'calculators-hub' | 'suggestions-hub';
  lang: Language;
  onBack: () => void;
  onOpenTool: (tool: UnifiedToolItem) => void;
}

const OFFICIAL_FORM_KEYS = new Set(OFFICIAL_FORM_CATALOG.map((f) => `ws:${f.id}`));

export function CategoryHubWorkspace({
  hubKind,
  lang,
  onBack,
  onOpenTool,
}: CategoryHubWorkspaceProps) {
  const isHi = lang === 'hi';
  const { isPinned, togglePin } = useUserPrefs();
  const [searchQuery, setSearchQuery] = useState('');
  const [formatTab, setFormatTab] = useState<'all' | 'official' | 'orders'>('all');

  const allTools = useMemo(() => {
    if (hubKind === 'formats-hub') return getFormatTools();
    if (hubKind === 'calculators-hub') return getCalculatorTools();
    return [];
  }, [hubKind]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTools.filter((tool) => {
      if (hubKind === 'formats-hub') {
        if (formatTab === 'official' && !OFFICIAL_FORM_KEYS.has(tool.key)) return false;
        if (formatTab === 'orders' && OFFICIAL_FORM_KEYS.has(tool.key)) return false;
      }
      if (!q) return true;
      return [tool.title.en, tool.title.hi, tool.shortTitle.en, tool.shortTitle.hi, ...tool.keywords].some(
        (field) => field.toLowerCase().includes(q)
      );
    });
  }, [allTools, formatTab, hubKind, searchQuery]);

  const relatedTools = useMemo(() => {
    const ownKeys = allTools.map((t) => t.key);
    return getSuggestedTools(ownKeys, 6);
  }, [allTools]);

  const meta =
    hubKind === 'formats-hub'
      ? {
          iconKey: 'file-spreadsheet' as const,
          title: isHi ? 'फ़ॉर्मेट्स एवं राजकीय प्रपत्र' : 'Formats & Official Forms',
          subtitle: isHi
            ? '19 राजकीय PDF प्रपत्र व Excel / PDF / Word दस्तावेज़ पैक'
            : '19 Rajasthan Govt PDF proformas & Excel / PDF / Word document packs',
        }
      : hubKind === 'calculators-hub'
        ? {
            iconKey: 'calculator' as const,
            title: isHi ? 'कैलकुलेटर हब' : 'Calculators Hub',
            subtitle: isHi
              ? '7वां व 8वां वेतन, DA एरियर, GA-55 आयकर, प्रोबेशन, MACP, MDM, आयु व ग्रेड'
              : '7th & 8th CPC Salary, DA Arrear, GA-55 Tax, Probation, MACP, MDM, Age & Exam Grade',
          }
        : {
            iconKey: 'message-square' as const,
            title: isHi ? 'सुझाव एवं योगदानकर्ता शिक्षक' : 'Tool Suggestions & Teacher Contributors',
            subtitle: isHi
              ? 'नए टूल का सुझाव दें, अपने नाम से क्रेडिट पाएँ व शिक्षक योगदानकर्ता ID कार्ड देखें'
              : 'Suggest new tools, get credited by name, and explore Teacher Contributor ID profiles',
          };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 sm:px-7 sm:pt-6 lg:px-10">
      {/* Compact Header Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onBack();
              }
            }}
            aria-label={isHi ? 'मुख्य पृष्ठ' : 'Back to Home'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </a>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700">
              <RichTileSvg icon={meta.iconKey} className="h-7 w-7" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                {meta.title}
              </h1>
              <p className="truncate text-xs text-[var(--text-muted)]">{meta.subtitle}</p>
            </div>
          </div>
        </div>

        {hubKind !== 'suggestions-hub' && (
          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isHi ? 'यहाँ खोजें...' : 'Search here...'}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-9 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isHi ? 'साफ़ करें' : 'Clear'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Favourite / Pinned Tools Strip */}
      <div className="mb-5">
        <PinnedToolsStrip lang={lang} onOpenTool={onOpenTool} />
      </div>

      {hubKind === 'suggestions-hub' ? (
        <div className="space-y-8">
          <ContributorsSection lang={lang} />

          <LazyCommentsWidget
            pageKey="workspace:suggestions-hub"
            lang={lang}
            seedComments={[]}
          />

          <section aria-label={isHi ? 'लोकप्रिय टूल्स' : 'Popular Tools'}>
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-xs font-bold tracking-wide text-[var(--text-secondary)]">
                {isHi ? 'लोकप्रिय टूल्स' : 'Popular Tools'}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {relatedTools.map((tool) => (
                <IconTile
                  key={tool.key}
                  label={tool.shortTitle[lang]}
                  icon={tool.icon}
                  tone={tool.tone}
                  href={tool.href}
                  compact
                  pinned={isPinned(tool.key)}
                  onTogglePin={() => togglePin(tool.key)}
                  onClick={() => onOpenTool(tool)}
                />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <>
          {/* Optional sub-tabs for Formats */}
          {hubKind === 'formats-hub' && (
            <div className="mb-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', hi: `सभी (${allTools.length})`, en: `All (${allTools.length})` },
                  { id: 'official', hi: '19 राजकीय PDF प्रपत्र', en: '19 Official Govt PDFs' },
                  { id: 'orders', hi: 'Excel / PDF / Word पैक', en: 'Excel / PDF / Word Packs' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFormatTab(tab.id)}
                  className={`h-8 rounded-xl px-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    formatTab === tab.id
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isHi ? tab.hi : tab.en}
                </button>
              ))}
            </div>
          )}

          {/* Icon-First Tools Grid */}
          {filteredTools.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10 text-center text-sm text-[var(--text-muted)]">
              {isHi ? 'इस खोज के लिए कोई टूल नहीं मिला।' : 'No matching tools found.'}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {filteredTools.map((tool) => (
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

          {/* Related Tools from Other Desks */}
          {relatedTools.length > 0 && (
            <section
              aria-label={isHi ? 'अन्य संबंधित टूल्स' : 'Related Tools from Other Desks'}
              className="mt-8"
            >
              <h2 className="mb-3 text-xs font-bold tracking-wide text-[var(--text-secondary)]">
                {isHi ? 'अन्य संबंधित टूल्स' : 'Related Tools from Other Desks'}
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {relatedTools.map((tool) => (
                  <IconTile
                    key={tool.key}
                    label={tool.shortTitle[lang]}
                    icon={tool.icon}
                    tone={tool.tone}
                    href={tool.href}
                    compact
                    pinned={isPinned(tool.key)}
                    onTogglePin={() => togglePin(tool.key)}
                    onClick={() => onOpenTool(tool)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
