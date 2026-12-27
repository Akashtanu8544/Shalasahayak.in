import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  FileDown,
  FileText,
  FolderKanban,
  Layers,
  Network,
  Scale,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { getSubdomainById } from '../data/subdomains';
import {
  getClusterSpokesForPillar,
  getPillarBySlug,
  type ClusterSpokeLink,
} from '../data/topicalMap';
import type { Language, PillarSlug } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getPillarHref,
  getSubdomainHref,
  getTopicalMapHref,
  isPlainLeftClick,
} from '../utils/routes';
import { Card, ToolCard } from './ui/Card';

interface PillarPageProps {
  slug: PillarSlug;
  lang: Language;
  onNavigatePath: (href: string) => void;
}

type IntentFilter = 'all' | 'transactional' | 'informational' | 'navigational';

function renderSpokeIcon(type: ClusterSpokeLink['type']) {
  switch (type) {
    case 'desk':
      return <FolderKanban className="h-4 w-4" aria-hidden="true" />;
    case 'workspace':
      return <Sparkles className="h-4 w-4" aria-hidden="true" />;
    case 'calculator':
      return <Calculator className="h-4 w-4" aria-hidden="true" />;
    case 'utility':
      return <Wrench className="h-4 w-4" aria-hidden="true" />;
    case 'guide':
      return <BookOpen className="h-4 w-4" aria-hidden="true" />;
    case 'circular':
      return <FileText className="h-4 w-4" aria-hidden="true" />;
    case 'comparison':
      return <Scale className="h-4 w-4" aria-hidden="true" />;
  }
}

export function PillarPage({ slug, lang, onNavigatePath }: PillarPageProps) {
  const pillar = getPillarBySlug(slug);
  const allSpokes = useMemo(() => getClusterSpokesForPillar(slug), [slug]);
  const desk = getSubdomainById(pillar.primarySubdomain);
  const adjacentPillars = useMemo(
    () => pillar.adjacentPillars.map(getPillarBySlug),
    [pillar.adjacentPillars]
  );

  const [query, setQuery] = useState('');
  const [intentFilter, setIntentFilter] = useState<IntentFilter>('all');

  const filteredSpokes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSpokes.filter((spoke) => {
      if (intentFilter !== 'all' && spoke.searchIntent !== intentFilter) return false;
      if (!q) return true;
      return (
        spoke.title.en.toLowerCase().includes(q) ||
        spoke.title.hi.toLowerCase().includes(q) ||
        spoke.description.en.toLowerCase().includes(q) ||
        spoke.description.hi.toLowerCase().includes(q) ||
        spoke.badge.toLowerCase().includes(q)
      );
    });
  }, [allSpokes, query, intentFilter]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleExportPillarPdf = () => {
    exportTablePdf({
      lang,
      title: pillar.title[lang],
      subtitle:
        lang === 'hi'
          ? `पिलर ${pillar.number} — ${allSpokes.length} सत्यापित क्लस्टर टूल्स व गाइड (ShalaSahayak.in)`
          : `Pillar ${pillar.number} — ${allSpokes.length} Verified Cluster Tools & Guides (ShalaSahayak.in)`,
      columns:
        lang === 'hi'
          ? ['क्रम', 'संसाधन / टूल', 'प्रकार', 'स्थायी URL']
          : ['#', 'Cluster Resource / Tool', 'Format', 'Permanent URL'],
      rows: allSpokes.map((s, idx) => [
        String(idx + 1),
        s.title[lang],
        s.badge,
        `https://shalasahayak.in${s.href}`,
      ]),
      notes: [
        lang === 'hi'
          ? `प्रमुख वैधानिक संदर्भ: ${pillar.statutoryEntities.join(', ')}`
          : `Primary Statutory Authorities: ${pillar.statutoryEntities.join(', ')}`,
      ],
      signatures: [],
      orientation: 'portrait',
      fileName: `pillar-${pillar.slug}.pdf`,
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 pb-4 sm:px-7 lg:px-10">
      {/* 1. Crawlable Breadcrumb Bar */}
      <nav
        aria-label={lang === 'hi' ? 'ब्रेडक्रंब नेविगेशन' : 'Breadcrumb'}
        className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="font-medium hover:text-[var(--accent-primary)]"
            >
              {lang === 'hi' ? 'मुख्य केंद्र' : 'Main Hub'}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a
              href={getTopicalMapHref()}
              onClick={(e) => handleLinkClick(e, getTopicalMapHref())}
              className="font-medium hover:text-[var(--accent-primary)]"
            >
              {lang === 'hi' ? 'टॉपिकल मैप' : 'Topical Map'}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-[var(--text-primary)]">
            {pillar.shortTitle[lang]}
          </li>
        </ol>

        <a
          href={getTopicalMapHref()}
          onClick={(e) => handleLinkClick(e, getTopicalMapHref())}
          className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'सभी 7 पिलर देखें' : 'All 7 Pillars'}</span>
        </a>
      </nav>

      {/* 2. Authoritative Pillar Hero Banner (Answer-First GEO Summary) */}
      <section className="welcome-pastel-card overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200">
              <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'hi' ? `पिलर ${pillar.number}` : `Pillar ${pillar.number}`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {allSpokes.length} {lang === 'hi' ? 'क्लस्टर पृष्ठ' : 'Cluster Pages'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{pillar.subClusters.length} {lang === 'hi' ? 'उप-समूह' : 'Sub-Clusters'}</span>
            </div>

            <h1 className="mt-2.5 text-xl font-bold leading-snug tracking-tight text-[#1e1b4b] sm:text-3xl dark:text-white">
              {pillar.title[lang]}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
              {pillar.heroSummary[lang]}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-secondary)]">
              <span>
                <strong className="text-[var(--text-primary)]">
                  {lang === 'hi' ? 'लक्षित उपयोगकर्ता:' : 'For:'}
                </strong>{' '}
                {pillar.targetAudience[lang]}
              </span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span>
                <strong className="text-[var(--text-primary)]">
                  {lang === 'hi' ? 'संदर्भ:' : 'Authorities:'}
                </strong>{' '}
                {pillar.statutoryEntities.join(' · ')}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5 lg:flex-col">
            <a
              href={getSubdomainHref(desk.id)}
              onClick={(e) => handleLinkClick(e, getSubdomainHref(desk.id))}
              className="nav-pill-active inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold text-white transition-opacity hover:opacity-95"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === 'hi' ? `${desk.navLabel.hi} डेस्क खोलें` : `Open ${desk.navLabel.en} Desk`}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleExportPillarPdf}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-indigo-200/90 bg-white/85 px-4 text-xs font-semibold text-indigo-800 transition-colors hover:bg-white dark:border-indigo-400/30 dark:bg-slate-900/70 dark:text-indigo-200"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'hi' ? 'पिलर इंडेक्स PDF' : 'Pillar Index PDF'}</span>
            </button>
          </div>
        </div>

        {/* Sub-Cluster Quick Jump Anchor Strip */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-indigo-200/70 pt-4 dark:border-indigo-400/20">
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">
            {lang === 'hi' ? 'उप-समूह:' : 'Jump to:'}
          </span>
          {pillar.subClusters.map((sub) => {
            const count = allSpokes.filter((s) => s.subClusterId === sub.id).length;
            return (
              <a
                key={sub.id}
                href={`#cluster-${sub.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white/85 px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-indigo-400 hover:text-indigo-700 dark:border-indigo-400/25 dark:bg-slate-900/60 dark:hover:text-indigo-200"
              >
                <span>{sub.title[lang]}</span>
                <span className="font-mono-tabular text-[11px] text-indigo-600 dark:text-indigo-300">({count})</span>
              </a>
            );
          })}
        </div>
      </section>

      {/* 3. Filter & Search Bar for Cluster Spokes */}
      <Card padding="sm" className="mt-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? `इस पिलर के ${allSpokes.length} क्लस्टर पृष्ठों में खोजें...`
                  : `Search across ${allSpokes.length} cluster pages in this pillar...`
              }
              aria-label={lang === 'hi' ? 'क्लस्टर पृष्ठ खोजें' : 'Search cluster pages'}
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                { id: 'all', en: 'All', hi: 'सभी' },
                { id: 'transactional', en: 'Calculators & Tools', hi: 'कैलकुलेटर व टूल्स' },
                { id: 'informational', en: 'Guides & Circulars', hi: 'गाइड व परिपत्र' },
                { id: 'navigational', en: 'Desks', hi: 'डेस्क' },
              ] as const
            ).map((opt) => {
              const active = intentFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setIntentFilter(opt.id)}
                  className={`rounded-lg border px-2.5 py-1 font-semibold transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {opt[lang]}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* 4. Structured Sub-Cluster Spoke Sections */}
      <div className="mt-6 space-y-7">
        {pillar.subClusters.map((sub, subIdx) => {
          const items = filteredSpokes.filter((s) => s.subClusterId === sub.id);
          if (items.length === 0) return null;

          return (
            <section
              key={sub.id}
              id={`cluster-${sub.id}`}
              aria-labelledby={`heading-${sub.id}`}
            >
              <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <div>
                  <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                    {lang === 'hi'
                      ? `उप-समूह ${pillar.number}.${subIdx + 1}`
                      : `Cluster ${pillar.number}.${subIdx + 1}`}
                  </span>
                  <h2
                    id={`heading-${sub.id}`}
                    className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
                  >
                    {sub.title[lang]}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {sub.description[lang]}
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
                  {items.length} {lang === 'hi' ? 'पृष्ठ' : 'pages'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((spoke) => (
                  <ToolCard
                    key={spoke.id}
                    title={spoke.title[lang]}
                    description={spoke.description[lang]}
                    href={spoke.href}
                    onSelect={() => onNavigatePath(spoke.href)}
                    icon={renderSpokeIcon(spoke.type)}
                    formatLabel={spoke.badge}
                    metaText={spoke.href}
                    actionLabel={lang === 'hi' ? 'खोलें' : 'Open'}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {filteredSpokes.length === 0 && (
          <Card padding="lg" className="text-center">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              {lang === 'hi'
                ? 'आपकी खोज से मेल खाने वाला कोई क्लस्टर पृष्ठ नहीं मिला।'
                : 'No cluster pages matched your search filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIntentFilter('all');
              }}
              className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
            >
              {lang === 'hi' ? 'फ़िल्टर रीसेट करें' : 'Reset Filters'}
            </button>
          </Card>
        )}
      </div>

      {/* 5. Cross-Pillar Authority Internal Links */}
      <Card as="section" padding="md" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <Network className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
              {lang === 'hi'
                ? 'संबंधित पिलर हब (Cross-Pillar Authority Links)'
                : 'Adjacent Authority Pillars (Cross-Pillar Links)'}
            </h2>
          </div>
          <a
            href={getTopicalMapHref()}
            onClick={(e) => handleLinkClick(e, getTopicalMapHref())}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{lang === 'hi' ? 'संपूर्ण टॉपिकल मैप' : 'Full Topical Map'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {adjacentPillars.map((adj) => {
            const count = getClusterSpokesForPillar(adj.slug).length;
            const href = getPillarHref(adj.slug);
            return (
              <a
                key={adj.slug}
                href={href}
                onClick={(e) => handleLinkClick(e, href)}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-all hover:border-[var(--accent-primary)] hover:shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] font-bold uppercase text-[var(--accent-heritage)]">
                      {lang === 'hi' ? `पिलर ${adj.number}` : `Pillar ${adj.number}`}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      {count} {lang === 'hi' ? 'क्लस्टर' : 'clusters'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {adj.shortTitle[lang]}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {adj.heroSummary[lang]}
                  </p>
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>{lang === 'hi' ? 'पिलर खोलें' : 'Explore Pillar'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
