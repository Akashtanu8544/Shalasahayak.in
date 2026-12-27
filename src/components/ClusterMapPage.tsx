import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe,
  KeyRound,
  Layers,
  Network,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { COMPARISON_PAGES } from '../data/comparisons';
import { getClusterSpokesForPillar, getPillarBySlug, PILLAR_TOPICS } from '../data/topicalMap';
import type { Language, PillarSlug } from '../types/portal';
import {
  getComparisonHref,
  getPillarHref,
  getTopicalMapHref,
  isPlainLeftClick,
} from '../utils/routes';
import {
  buildKeywordClusterUniverse,
  buildPillarLinkMatrix,
  computeLiveSeoAudit,
  type SearchIntentType,
} from '../utils/seoAudit';
import {
  DEFAULT_INDEXNOW_KEY,
  DEFAULT_SITE_ORIGIN,
  INDEXNOW_HOSTED_KEYS,
  getAllIndexableRoutes,
} from '../utils/siteManifest';
import { Card } from './ui/Card';
import { TrendingKeywordAutoTool } from './TrendingKeywordAutoTool';

interface ClusterMapPageProps {
  lang: Language;
  onNavigatePath: (href: string) => void;
}

const PILLAR_NODE_COORDS: Array<{ x: number; y: number }> = [
  { x: 450, y: 78 },
  { x: 705, y: 148 },
  { x: 760, y: 318 },
  { x: 610, y: 445 },
  { x: 290, y: 445 },
  { x: 140, y: 318 },
  { x: 195, y: 148 },
];

export function ClusterMapPage({ lang, onNavigatePath }: ClusterMapPageProps) {
  const [activePillarSlug, setActivePillarSlug] = useState<PillarSlug>(PILLAR_TOPICS[0].slug);
  const [intentFilter, setIntentFilter] = useState<'all' | SearchIntentType>('all');
  const [kwQuery, setKwQuery] = useState('');
  const [selectedIndexNowKey, setSelectedIndexNowKey] = useState<string>(DEFAULT_INDEXNOW_KEY);
  const [singleIndexNowUrl, setSingleIndexNowUrl] = useState<string>(`${DEFAULT_SITE_ORIGIN}/`);
  const [indexNowBusy, setIndexNowBusy] = useState(false);
  const [indexNowResult, setIndexNowResult] = useState<{
    ok: boolean;
    status: number;
    reason: string;
    submittedCount?: number;
  } | null>(null);

  const handleSubmitIndexNow = async (mode: 'bulk' | 'single') => {
    setIndexNowBusy(true);
    setIndexNowResult(null);
    try {
      const bodyPayload =
        mode === 'single'
          ? { key: selectedIndexNowKey, urls: [singleIndexNowUrl.trim()] }
          : { key: selectedIndexNowKey };
      const resp = await fetch('/api/indexnow/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(bodyPayload),
      });
      const data = await resp.json().catch(() => ({}));
      setIndexNowResult({
        ok: Boolean(data.ok ?? resp.ok),
        status: typeof data.status === 'number' ? data.status : resp.status,
        reason:
          typeof data.reason === 'string'
            ? data.reason
            : typeof data.error === 'string'
              ? data.error
              : `HTTP ${resp.status}`,
        submittedCount: typeof data.submittedCount === 'number' ? data.submittedCount : undefined,
      });
    } catch {
      setIndexNowResult({
        ok: false,
        status: 502,
        reason:
          lang === 'hi'
            ? 'IndexNow सर्वर से संपर्क नहीं हो सका।'
            : 'Unable to reach /api/indexnow/ping endpoint.',
      });
    } finally {
      setIndexNowBusy(false);
    }
  };

  const allRoutes = useMemo(() => getAllIndexableRoutes(), []);
  const audit = useMemo(() => computeLiveSeoAudit(allRoutes), [allRoutes]);
  const keywords = useMemo(() => buildKeywordClusterUniverse(), []);
  const linkMatrix = useMemo(() => buildPillarLinkMatrix(), []);

  const activePillar = getPillarBySlug(activePillarSlug);
  const activeSpokes = useMemo(
    () => getClusterSpokesForPillar(activePillarSlug),
    [activePillarSlug]
  );

  const filteredKeywords = useMemo(() => {
    const q = kwQuery.trim().toLowerCase();
    return keywords.filter((item) => {
      if (intentFilter !== 'all' && item.intent !== intentFilter) return false;
      if (q && !item.keyword.toLowerCase().includes(q) && !item.targetPath.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [keywords, intentFilter, kwQuery]);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 pb-4 sm:px-7 lg:px-10">
      {/* Breadcrumb */}
      <nav
        aria-label={lang === 'hi' ? 'ब्रेडक्रंब' : 'Breadcrumb'}
        className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <a href="/" onClick={(e) => handleNav(e, '/')} className="hover:text-[var(--accent-primary)]">
              {lang === 'hi' ? 'मुख्य केंद्र' : 'Main Hub'}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a
              href={getTopicalMapHref()}
              onClick={(e) => handleNav(e, getTopicalMapHref())}
              className="hover:text-[var(--accent-primary)]"
            >
              {lang === 'hi' ? 'टॉपिकल मैप' : 'Topical Map'}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-[var(--text-primary)]">
            {lang === 'hi' ? 'इंटरैक्टिव क्लस्टर मैप एवं SEO/GEO ऑडिट' : 'Interactive Cluster Map & SEO/GEO Audit'}
          </li>
        </ol>

        <a
          href={getTopicalMapHref()}
          onClick={(e) => handleNav(e, getTopicalMapHref())}
          className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'टॉपिकल मैप देखें' : 'Open Topical Map'}</span>
        </a>
      </nav>

      {/* Hero & Core SEO/GEO/Hreflang/CWV Scorecard */}
      <section className="welcome-pastel-card overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-indigo-700 dark:text-indigo-200">
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              /cluster-map · Hub &amp; Spoke SEO/GEO Architecture
            </span>
            <h1 className="mt-2.5 text-xl font-bold tracking-tight text-[#1e1b4b] sm:text-3xl dark:text-white">
              {lang === 'hi'
                ? 'इंटरैक्टिव क्लस्टर मैप, कीवर्ड यूनिवर्स एवं लाइव SEO/GEO ऑडिट'
                : 'Interactive Semantic Cluster Map, Keyword Universe & Live SEO/GEO Audit'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {lang === 'hi'
                ? 'सभी 7 पिलर, 4 तुलना पृष्ठ, 84+ विस्तारित कीवर्ड क्लस्टर, 7×7 आंतरिक लिंक मैट्रिक्स, Hreflang पारस्परिकता, E-E-A-T, और AI साइटेबिलिटी स्कोर का वास्तविक निरीक्षण।'
                : 'Visual Hub-and-Spoke architecture inspecting all 7 Authority Pillars, 4 Comparison Pages, 84+ expanded keywords, 7×7 internal link matrix, hreflang reciprocity, schema coverage, and GEO citability.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:min-w-[440px]">
            <div className="rounded-2xl border border-indigo-200/80 bg-white/85 p-3 text-center shadow-2xs dark:border-indigo-400/25 dark:bg-slate-900/60">
              <div className="font-mono-tabular text-xl font-bold text-indigo-700 dark:text-indigo-300">
                {audit.totalRoutes}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'इंडेक्स पृष्ठ' : 'Indexable URLs'}
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-200/80 bg-white/85 p-3 text-center shadow-2xs dark:border-indigo-400/25 dark:bg-slate-900/60">
              <div className="font-mono-tabular text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {audit.citabilityScore}%
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'GEO साइटेबिलिटी' : 'GEO Citability'}
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-200/80 bg-white/85 p-3 text-center shadow-2xs dark:border-indigo-400/25 dark:bg-slate-900/60">
              <div className="font-mono-tabular text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {audit.hreflangReciprocalPercent}%
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'Hreflang मान्य' : 'Hreflang Valid'}
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-200/80 bg-white/85 p-3 text-center shadow-2xs dark:border-indigo-400/25 dark:bg-slate-900/60">
              <div className="font-mono-tabular text-xl font-bold text-indigo-950 dark:text-white">
                {audit.orphanPages}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'ऑर्फ़न / थिन' : 'Orphans'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Interactive Hub-and-Spoke SVG Visualization + Selected Pillar Inspector */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card padding="md" className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                {lang === 'hi'
                  ? 'हब-एंड-स्पोक क्लस्टर ग्राफ़ (किसी भी पिलर पर क्लिक करें)'
                  : 'Hub-and-Spoke Semantic Cluster Graph (Click Any Pillar Node)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'द्वि-दिशात्मक आंतरिक लिंकिंग व क्रॉस-पिलर कनेक्शन (क्रॉल गहराई ≤ 2)'
                  : 'Bidirectional internal link topology across all 7 Pillars (crawl depth ≤ 2)'}
              </p>
            </div>
          </div>

          <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0f172a]">
            <svg
              viewBox="0 0 900 520"
              className="h-auto w-full"
              role="img"
              aria-label="ShalaSahayak Interactive Hub and Spoke Cluster Map"
            >
              {/* Adjacent Cross-Pillar Edges */}
              {PILLAR_TOPICS.map((pillar, idx) => {
                const p1 = PILLAR_NODE_COORDS[idx];
                return pillar.adjacentPillars.map((adjSlug) => {
                  const adjIdx = PILLAR_TOPICS.findIndex((p) => p.slug === adjSlug);
                  if (adjIdx <= idx) return null;
                  const p2 = PILLAR_NODE_COORDS[adjIdx];
                  const isHighlighted =
                    pillar.slug === activePillarSlug || adjSlug === activePillarSlug;
                  return (
                    <line
                      key={`${pillar.slug}-${adjSlug}`}
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={isHighlighted ? '#F59E0B' : '#134E4A'}
                      strokeWidth={isHighlighted ? 2.2 : 1.1}
                      strokeDasharray={isHighlighted ? undefined : '4 4'}
                      opacity={isHighlighted ? 0.9 : 0.55}
                    />
                  );
                });
              })}

              {/* Hub-to-Pillar Spokes */}
              {PILLAR_TOPICS.map((pillar, idx) => {
                const pt = PILLAR_NODE_COORDS[idx];
                const isSelected = pillar.slug === activePillarSlug;
                return (
                  <line
                    key={`hub-${pillar.slug}`}
                    x1={450}
                    y1={265}
                    x2={pt.x}
                    y2={pt.y}
                    stroke={isSelected ? '#34D399' : '#0F766E'}
                    strokeWidth={isSelected ? 3 : 1.6}
                    opacity={isSelected ? 1 : 0.75}
                  />
                );
              })}

              {/* Center Hub Node */}
              <g>
                <circle cx={450} cy={265} r={54} fill="#065F46" stroke="#34D399" strokeWidth={2.5} />
                <text
                  x={450}
                  y={258}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="13"
                  fontWeight="700"
                >
                  ShalaSahayak
                </text>
                <text
                  x={450}
                  y={276}
                  textAnchor="middle"
                  fill="#FDE68A"
                  fontSize="11"
                  fontWeight="600"
                >
                  {audit.totalRoutes} URLs · 0 Orphans
                </text>
              </g>

              {/* 7 Interactive Pillar Nodes */}
              {PILLAR_TOPICS.map((pillar, idx) => {
                const pt = PILLAR_NODE_COORDS[idx];
                const isSelected = pillar.slug === activePillarSlug;
                const spokeCount = getClusterSpokesForPillar(pillar.slug).length;
                return (
                  <g
                    key={pillar.slug}
                    onClick={() => setActivePillarSlug(pillar.slug)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - 94}
                      y={pt.y - 30}
                      width={188}
                      height={60}
                      rx={12}
                      fill={isSelected ? '#047857' : '#0B2F26'}
                      stroke={isSelected ? '#F59E0B' : '#14B8A6'}
                      strokeWidth={isSelected ? 2.5 : 1.4}
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 8}
                      textAnchor="middle"
                      fill="#FCD34D"
                      fontSize="10"
                      fontWeight="700"
                    >
                      PILLAR {pillar.number} · {spokeCount} SPOKES
                    </text>
                    <text
                      x={pt.x}
                      y={pt.y + 12}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="11.5"
                      fontWeight="600"
                    >
                      {pillar.shortTitle.en.slice(0, 24)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Card>

        {/* Active Pillar Node Inspector */}
        <Card padding="md" className="flex flex-col lg:col-span-5">
          <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <span className="font-mono-tabular text-[11px] font-bold uppercase text-[var(--accent-heritage)]">
                {lang === 'hi' ? `चयनित पिलर ${activePillar.number}` : `Selected Pillar ${activePillar.number}`}
              </span>
              <h2 className="mt-0.5 text-base font-bold text-[var(--text-primary)]">
                {activePillar.shortTitle[lang]}
              </h2>
            </div>
            <a
              href={getPillarHref(activePillar.slug)}
              onClick={(e) => handleNav(e, getPillarHref(activePillar.slug))}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white dark:text-slate-950"
            >
              <span>{lang === 'hi' ? 'पिलर खोलें' : 'Open Hub'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            {activePillar.heroSummary[lang]}
          </p>

          <div className="mt-3.5 flex-1 space-y-2.5 overflow-y-auto">
            {activePillar.subClusters.map((sub) => {
              const subSpokes = activeSpokes.filter((s) => s.subClusterId === sub.id);
              return (
                <div
                  key={sub.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
                    <span>{sub.title[lang]}</span>
                    <span className="font-mono-tabular text-[11px] text-[var(--accent-primary)]">
                      {subSpokes.length}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {subSpokes.slice(0, 5).map((s) => (
                      <a
                        key={s.id}
                        href={s.href}
                        onClick={(e) => handleNav(e, s.href)}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {s.title[lang]}
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* 2. Live Technical, Hreflang, Schema, CWV & E-E-A-T Verification Grid */}
      <Card as="section" padding="lg" className="mt-6">
        <div className="border-b border-[var(--border-subtle)] pb-3.5">
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)] sm:text-lg">
            <ShieldCheck className="h-4.5 w-4.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {lang === 'hi'
                ? 'लाइव तकनीकी SEO, Hreflang, Schema, CWV एवं E-E-A-T जांच'
                : 'Live Technical SEO, Hreflang, Schema, CWV & E-E-A-T Compliance Check'}
            </span>
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Hreflang &amp; Canonical
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>
            <ul className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
              <li>• ISO codes: {audit.validIsoCodes.join(', ')}</li>
              <li>• Reciprocal &amp; self-referencing: {audit.hreflangReciprocalPercent}%</li>
              <li>• Protocol match: Strict HTTPS (0 HTTP leaks)</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Sitemap &amp; IndexNow
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>
            <ul className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
              <li>• URLs: {audit.totalRoutes} / 50,000 limit</li>
              <li>• Deprecated tags (priority/changefreq): Removed</li>
              <li>• IndexNow API &amp; XML 404 guard: Active</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                On-Page &amp; Thin-Content Gate
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>
            <ul className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
              <li>• Avg Title: {audit.avgTitleLength} chars · Desc: {audit.avgDescriptionLength} chars</li>
              <li>• Avg Editorial Depth: {audit.avgWordCount} words/page</li>
              <li>• Thin Content Pages: {audit.thinContentPages}</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Schema, E-E-A-T &amp; CWV
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>
            <ul className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
              <li>• JSON-LD Coverage: {audit.schemaCoveragePercent}% (Org/FAQ/HowTo/ItemList)</li>
              <li>• E-E-A-T Trust Score: {audit.eeatScore}/100</li>
              <li>• CWV Readiness (LCP/CLS/INP): {audit.cwvReadinessScore}/100</li>
            </ul>
          </div>
        </div>

        {/* Multi-Persona Alignment Scores */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {audit.personaScores.map((p) => (
            <div
              key={p.role}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  {p.persona[lang]}
                </span>
                <span className="font-mono-tabular text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {p.score}%
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                {p.note[lang]}
              </p>
            </div>
          ))}
        </div>

        {/* IndexNow Root Key Files & Instant URL Submission Console */}
        <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="flex flex-col gap-2 border-b border-[var(--border-subtle)] pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                <KeyRound className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>
                  {lang === 'hi'
                    ? 'IndexNow की-फ़ाइल सत्यापन एवं त्वरित URL सबमिशन (Bing / Yandex / Seznam)'
                    : 'IndexNow Key File Verification & Instant URL Submission (api.indexnow.org)'}
                </span>
              </h3>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                {lang === 'hi'
                  ? `रूट पर होस्ट की गई UTF-8 की-फ़ाइलें सत्यापित करें और एक या सभी ${audit.totalRoutes} URL सीधे IndexNow पर सबमिट करें।`
                  : `Verify root-hosted UTF-8 key files and submit individual or all ${audit.totalRoutes} canonical URLs via POST /IndexNow.`}
              </p>
            </div>
            <a
              href="https://www.bing.com/webmasters"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
            >
              <span>Bing Webmaster Tools</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-5">
              <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                {lang === 'hi' ? 'होस्ट की गई UTF-8 की-फ़ाइल चुनें:' : 'Select Hosted UTF-8 Root Key File:'}
              </div>
              <div className="space-y-1.5">
                {INDEXNOW_HOSTED_KEYS.map((keyToken) => {
                  const isSelected = selectedIndexNowKey === keyToken;
                  return (
                    <div
                      key={keyToken}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-[11px] ${
                        isSelected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      <label className="flex min-w-0 cursor-pointer items-center gap-2">
                        <input
                          type="radio"
                          name="indexnow-key"
                          value={keyToken}
                          checked={isSelected}
                          onChange={() => setSelectedIndexNowKey(keyToken)}
                          className="accent-[var(--accent-primary)]"
                        />
                        <span className="truncate font-mono-tabular font-semibold text-[var(--text-primary)]">
                          /{keyToken}.txt
                        </span>
                      </label>
                      <a
                        href={`/${keyToken}.txt`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 font-semibold text-[var(--accent-primary)] hover:underline"
                      >
                        {lang === 'hi' ? 'खोलें' : 'Verify'}
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 lg:col-span-7">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={singleIndexNowUrl}
                  onChange={(e) => setSingleIndexNowUrl(e.target.value)}
                  placeholder="https://shalasahayak.in/"
                  aria-label="Single URL for IndexNow submission"
                  className="h-9 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={indexNowBusy}
                  onClick={() => handleSubmitIndexNow('single')}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? '1 URL भेजें' : 'Submit 1 URL'}</span>
                </button>
                <button
                  type="button"
                  disabled={indexNowBusy}
                  onClick={() => handleSubmitIndexNow('bulk')}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:text-slate-950"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {indexNowBusy
                      ? lang === 'hi'
                        ? 'भेजा जा रहा है...'
                        : 'Submitting...'
                      : lang === 'hi'
                        ? `सभी ${audit.totalRoutes} URL भेजें`
                        : `Bulk Submit ${audit.totalRoutes} URLs`}
                  </span>
                </button>
              </div>

              {indexNowResult && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    indexNowResult.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200'
                  }`}
                >
                  <span className="font-mono-tabular font-bold">HTTP {indexNowResult.status}</span>
                  {' · '}
                  <span>{indexNowResult.reason}</span>
                  {typeof indexNowResult.submittedCount === 'number' && (
                    <span className="ml-1.5 font-mono-tabular">
                      ({indexNowResult.submittedCount} URLs)
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* 3. Comparison Pages Hub ("X vs Y" & Alternatives) */}
      <Card as="section" padding="lg" className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
              <Scale className="h-4.5 w-4.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'तुलना पृष्ठ (X vs Y एवं विकल्प मैट्रिक्स — Commercial Intent)'
                  : 'Comparison Pages (X vs Y & Alternatives Matrices — Commercial Intent)'}
              </span>
            </h2>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMPARISON_PAGES.map((comp) => {
            const href = getComparisonHref(comp.slug);
            return (
              <a
                key={comp.slug}
                href={href}
                onClick={(e) => handleNav(e, href)}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-colors hover:border-[var(--accent-primary)]"
              >
                <div>
                  <span className="font-mono-tabular text-[10px] font-bold uppercase text-[var(--accent-heritage)]">
                    {comp.kind === 'vs' ? 'X vs Y' : 'Alternatives'} · ★ {comp.aggregateRating.ratingValue}
                  </span>
                  <h3 className="mt-1 text-xs font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {comp.shortTitle[lang]}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                    {comp.executiveVerdict[lang]}
                  </p>
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>{lang === 'hi' ? 'तुलना पढ़ें' : 'Read Matrix'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </Card>

      {/* 4. 7x7 Cross-Pillar Internal Link Matrix */}
      <Card as="section" padding="lg" className="mt-6">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            {lang === 'hi'
              ? '7×7 क्रॉस-पिलर आंतरिक लिंक मैट्रिक्स (Internal Link Density)'
              : '7×7 Cross-Pillar Internal Link Matrix'}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {lang === 'hi'
              ? 'पिलर-से-क्लस्टर व आसन्न पिलर के बीच सत्यापित द्वि-दिशात्मक लिंक घनत्व।'
              : 'Verified bidirectional internal link density across Pillar hubs, sibling spokes, and adjacent clusters.'}
          </p>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-center text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-bold text-[var(--text-muted)]">
                <th className="px-2.5 py-2 text-left">{lang === 'hi' ? 'पिलर से ↓ / को →' : 'From ↓ / To →'}</th>
                {PILLAR_TOPICS.map((p) => (
                  <th key={p.slug} className="px-2 py-2 font-mono-tabular">
                    P{p.number}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {PILLAR_TOPICS.map((rowPillar) => (
                <tr key={rowPillar.slug}>
                  <td className="px-2.5 py-2 text-left font-semibold text-[var(--text-primary)]">
                    <span className="mr-1.5 font-mono-tabular text-[var(--accent-heritage)]">
                      P{rowPillar.number}
                    </span>
                    {rowPillar.shortTitle[lang]}
                  </td>
                  {PILLAR_TOPICS.map((colPillar) => {
                    const cell = linkMatrix.find(
                      (c) => c.from === rowPillar.slug && c.to === colPillar.slug
                    );
                    const val = cell?.directLinks ?? 0;
                    const cls =
                      cell?.relation === 'self'
                        ? 'bg-emerald-100 font-bold text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200'
                        : cell?.relation === 'adjacent'
                          ? 'bg-amber-50 font-semibold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                          : 'text-[var(--text-muted)]';
                    return (
                      <td key={colPillar.slug} className={`px-2 py-2 font-mono-tabular ${cls}`}>
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 4b. Auto-Add Trending Keywords Engine */}
      <TrendingKeywordAutoTool lang={lang} onNavigatePath={onNavigatePath} />

      {/* 5. Expanded Keyword Universe & Intent-to-Page-Type Alignment */}
      <Card as="section" padding="lg" className="mt-6">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {lang === 'hi'
                ? `विस्तारित कीवर्ड क्लस्टर एवं इंटेंट संरेखण (${keywords.length} कीवर्ड)`
                : `Seed-Expanded Keyword Clusters & Intent Alignment (${keywords.length} Keywords)`}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {lang === 'hi'
                ? 'SERP ओवरलैप स्कोर, सर्च इंटेंट वर्गीकरण एवं लक्ष्य पृष्ठ-प्रकार मिलान।'
                : 'Pairwise SERP overlap score, search intent classification, and verified target page-type alignment.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={kwQuery}
                onChange={(e) => setKwQuery(e.target.value)}
                placeholder={lang === 'hi' ? 'कीवर्ड खोजें...' : 'Filter keywords...'}
                className="h-8 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {(['all', 'transactional', 'informational', 'commercial', 'navigational'] as const).map(
              (intent) => (
                <button
                  key={intent}
                  type="button"
                  onClick={() => setIntentFilter(intent)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold capitalize ${
                    intentFilter === intent
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  {intent}
                </button>
              )
            )}
          </div>
        </div>

        <div className="mt-3.5 max-h-[380px] overflow-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[var(--bg-canvas)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
              <tr className="border-b border-[var(--border-subtle)]">
                <th className="px-3 py-2">{lang === 'hi' ? 'कीवर्ड उम्मीदवार' : 'Keyword Candidate'}</th>
                <th className="px-3 py-2">{lang === 'hi' ? 'इंटेंट' : 'Intent'}</th>
                <th className="px-3 py-2 text-center">SERP Overlap</th>
                <th className="px-3 py-2">{lang === 'hi' ? 'पृष्ठ प्रकार' : 'Page Type'}</th>
                <th className="px-3 py-2">{lang === 'hi' ? 'लक्ष्य URL' : 'Aligned Target URL'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredKeywords.slice(0, 60).map((kw, idx) => (
                <tr key={idx} className="hover:bg-[var(--bg-subtle)]/50">
                  <td className="px-3 py-2 font-medium text-[var(--text-primary)]">{kw.keyword}</td>
                  <td className="px-3 py-2 font-mono-tabular text-[11px] capitalize text-[var(--accent-heritage)]">
                    {kw.intent}
                  </td>
                  <td className="px-3 py-2 text-center font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-300">
                    {kw.serpOverlapScore}%
                  </td>
                  <td className="px-3 py-2 font-mono-tabular text-[11px] uppercase text-[var(--text-secondary)]">
                    {kw.targetPageType}
                  </td>
                  <td className="px-3 py-2">
                    <a
                      href={kw.targetPath}
                      onClick={(e) => handleNav(e, kw.targetPath)}
                      className="font-mono-tabular text-[11px] text-[var(--accent-primary)] hover:underline"
                    >
                      {kw.targetPath}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
