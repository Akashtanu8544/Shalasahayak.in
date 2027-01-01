import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, FileText, Globe, Search, Wrench, X } from 'lucide-react';
import { BLOG_POSTS } from '../../data/blogPosts';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../../data/contentIndex';
import { PORTAL_GUIDE_PAGES, getPortalPageHref } from '../../data/portalPages';
import { ALL_UNIFIED_TOOLS, type UnifiedToolItem } from '../../data/toolDirectory';
import type { Language } from '../../types/portal';
import { getBlogHref, getCircularHref, getGuideHref, isPlainLeftClick } from '../../utils/routes';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { RichTileSvg } from '../RichColorIcons';

interface HomeInlineSearchBoxProps {
  lang: Language;
  onOpenTool: (tool: UnifiedToolItem) => void;
  onNavigatePath?: (href: string) => void;
  minimal?: boolean;
}

interface SearchHit {
  id: string;
  kind: 'tool' | 'blog' | 'circular' | 'guide' | 'portal';
  title: string;
  subtitle: string;
  href: string;
  tool?: UnifiedToolItem;
  portalLogoId?: string;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const re = new RegExp(`(${escapeRegExp(q)})`, 'ig');
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={i}
            className="rounded bg-[#fef08a] px-0.5 text-[#111827] dark:bg-amber-400/30 dark:text-amber-100"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

const POPULAR_CHIPS = [
  { labelEn: 'MACP 9-18-27', labelHi: 'MACP 9-18-27', q: 'macp' },
  { labelEn: 'DA 63% Arrear', labelHi: 'DA 63% एरियर', q: 'da' },
  { labelEn: 'Timetable', labelHi: 'टाइम टेबल', q: 'timetable' },
  { labelEn: 'GA-55 Tax', labelHi: 'GA-55 आयकर', q: 'ga-55' },
  { labelEn: 'IPR 2027', labelHi: 'IPR 2027', q: 'ipr' },
  { labelEn: 'MDM Poshan', labelHi: 'MDM पोषाहार', q: 'mdm' },
  { labelEn: 'Shivira', labelHi: 'शिविरा', q: 'shivira' },
];

export function HomeInlineSearchBox({ lang, onOpenTool, onNavigatePath, minimal = false }: HomeInlineSearchBoxProps) {
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('');

  const corpus = useMemo<SearchHit[]>(() => {
    const items: SearchHit[] = [];
    for (const t of ALL_UNIFIED_TOOLS) {
      items.push({
        id: `t:${t.key}`,
        kind: 'tool',
        title: t.shortTitle[lang],
        subtitle: t.title[lang],
        href: t.href,
        tool: t,
      });
    }
    for (const p of PORTAL_GUIDE_PAGES) {
      items.push({
        id: `p:${p.slug}`,
        kind: 'portal',
        title: p.shortLabel[lang],
        subtitle: p.officialHost,
        href: getPortalPageHref(p.slug),
        portalLogoId: p.iconPortalId,
      });
    }
    for (const b of BLOG_POSTS) {
      items.push({
        id: `b:${b.slug}`,
        kind: 'blog',
        title: isHi ? b.titleHi : b.titleEn,
        subtitle: `${b.readMinutes} min · ${b.updatedISO}`,
        href: getBlogHref(b.slug),
      });
    }
    for (const c of CIRCULAR_INDEX) {
      items.push({
        id: `c:${c.id}`,
        kind: 'circular',
        title: c.title[lang],
        subtitle: c.orderNo || (isHi ? 'परिपत्र' : 'Circular'),
        href: getCircularHref(c.id),
      });
    }
    for (const g of GUIDE_INDEX) {
      items.push({
        id: `g:${g.slug}`,
        kind: 'guide',
        title: g.title[lang],
        subtitle: isHi ? 'विस्तृत गाइड' : 'Rule Guide',
        href: getGuideHref(g.slug),
      });
    }
    return items;
  }, [isHi, lang]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return corpus
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.href}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      })
      .slice(0, 8);
  }, [corpus, query]);

  const handleOpen = (hit: SearchHit) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      if (hit.tool) onOpenTool(hit.tool);
      else onNavigatePath?.(hit.href);
    }
  };

  if (minimal) {
    return (
      <div className="relative w-full">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isHi
                ? 'खोजें: MACP, DA, IPR, टाइम टेबल...'
                : 'Search: MACP, DA, IPR, Timetable...'
            }
            aria-label={isHi ? 'वेबसाइट में खोजें' : 'Search ShalaSahayak'}
            className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-9 text-sm font-medium text-[var(--text-primary)] shadow-[var(--tile-shadow)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isHi ? 'खोज साफ़ करें' : 'Clear search'}
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {query.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-80 overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl">
            {results.length === 0 ? (
              <div className="px-4 py-4 text-center text-xs text-[var(--text-muted)]">
                {isHi
                  ? `"${query}" से मेल खाने वाला कोई परिणाम नहीं मिला।`
                  : `No results found for "${query}".`}
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                {results.map((hit) => (
                  <li key={hit.id}>
                    <a
                      href={hit.href}
                      onClick={(e) => {
                        handleOpen(hit)(e);
                        setQuery('');
                      }}
                      className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-[var(--bg-subtle)]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-canvas)] ring-1 ring-[var(--border-subtle)]">
                        {hit.tool ? (
                          <RichTileSvg icon={hit.tool.icon} className="h-4.5 w-4.5" />
                        ) : hit.portalLogoId ? (
                          <OfficialPortalLogo portalId={hit.portalLogoId} className="h-4.5 w-4.5" />
                        ) : hit.kind === 'blog' || hit.kind === 'guide' ? (
                          <BookOpen className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                        ) : hit.kind === 'circular' ? (
                          <FileText className="h-4 w-4 text-amber-600" aria-hidden="true" />
                        ) : hit.kind === 'portal' ? (
                          <Globe className="h-4 w-4 text-sky-600" aria-hidden="true" />
                        ) : (
                          <Wrench className="h-4 w-4 text-slate-600" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1 text-left">
                        <p className="text-[13px] font-bold leading-snug text-[var(--text-primary)]">
                          <Highlight text={hit.title} query={query} />
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          <Highlight text={hit.subtitle} query={query} />
                        </p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="home-search-heading"
      className="flex h-full flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]"
    >
      <div className="mb-3 border-b border-[var(--border-subtle)] pb-2.5">
        <h2
          id="home-search-heading"
          className="text-base font-bold tracking-tight text-[var(--text-primary)]"
        >
          {isHi ? 'तुरंत खोजें (हिंदी व English)' : 'Instant Bilingual Search'}
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          {isHi
            ? 'कोई भी टूल, कैलकुलेटर, प्रपत्र, पोर्टल, परिपत्र या नियम गाइड खोजें'
            : 'Search across all tools, calculators, formats, portals, circulars & blogs'}
        </p>
      </div>

      {/* Live Search Input */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[var(--accent-primary)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isHi
              ? 'जैसे: MACP, DA 63%, टाइम टेबल, GA-55, IPR 2027...'
              : 'Try: MACP, DA 63%, Timetable, GA-55, IPR 2027...'
          }
          aria-label={isHi ? 'वेबसाइट में खोजें' : 'Search ShalaSahayak'}
          className="h-12 w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-11 pr-10 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={isHi ? 'खोज साफ़ करें' : 'Clear search'}
            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Quick Keyword Chips */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {POPULAR_CHIPS.map((chip) => (
          <button
            key={chip.q}
            type="button"
            onClick={() => setQuery(chip.q)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {isHi ? chip.labelHi : chip.labelEn}
          </button>
        ))}
      </div>

      {/* Live Results Panel */}
      <div className="mt-3 flex-1 overflow-y-auto">
        {!query.trim() ? (
          <div className="flex h-full min-h-[120px] flex-col items-center justify-center rounded-2xl bg-[var(--bg-canvas)]/65 p-4 text-center">
            <Search className="h-6 w-6 text-[var(--text-muted)] opacity-60" aria-hidden="true" />
            <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">
              {isHi
                ? 'ऊपर कोई भी शब्द टाइप करें — परिणाम तुरंत दिखेंगे।'
                : 'Start typing above to see instant matching tools, forms & guides.'}
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-canvas)]/65 p-5 text-center text-xs text-[var(--text-muted)]">
            {isHi
              ? `"${query}" से मेल खाने वाला कोई परिणाम नहीं मिला। दूसरा शब्द आज़माएँ।`
              : `No matching results for "${query}". Try another keyword.`}
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40">
            {results.map((hit) => (
              <li key={hit.id}>
                <a
                  href={hit.href}
                  onClick={handleOpen(hit)}
                  className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-[var(--bg-subtle)]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-2xs ring-1 ring-[#e7eaf1] dark:bg-slate-800 dark:ring-slate-700">
                    {hit.tool ? (
                      <RichTileSvg icon={hit.tool.icon} className="h-5 w-5" />
                    ) : hit.portalLogoId ? (
                      <OfficialPortalLogo portalId={hit.portalLogoId} className="h-5 w-5" />
                    ) : hit.kind === 'blog' || hit.kind === 'guide' ? (
                      <BookOpen className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                    ) : hit.kind === 'circular' ? (
                      <FileText className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    ) : hit.kind === 'portal' ? (
                      <Globe className="h-4 w-4 text-sky-600" aria-hidden="true" />
                    ) : (
                      <Wrench className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold leading-snug text-[var(--text-primary)]">
                      <Highlight text={hit.title} query={query} />
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      <Highlight text={hit.subtitle} query={query} />
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
