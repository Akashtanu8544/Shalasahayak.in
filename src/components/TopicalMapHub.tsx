import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  FileCode2,
  FileText,
  Globe,
  Layers,
  Network,
  Rss,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { COMPARISON_PAGES } from '../data/comparisons';
import {
  computeTopicalCoverage,
  getAllSpokesByPillar,
  getPillarSubdomainHost,
  PILLAR_TOPICS,
} from '../data/topicalMap';
import type { Language, PillarSlug } from '../types/portal';
import {
  getClusterMapHref,
  getComparisonHref,
  getPillarHref,
  getRoutePath,
  isPlainLeftClick,
} from '../utils/routes';
import { getAllIndexableRoutes } from '../utils/siteManifest';
import { Card } from './ui/Card';

interface TopicalMapHubProps {
  lang: Language;
  onNavigatePath: (href: string) => void;
}

const DISCOVERY_FILES = [
  {
    href: '/sitemap.xml',
    label: 'sitemap.xml',
    desc: {
      en: 'Complete XML sitemap with bilingual hreflang & image metadata',
      hi: 'द्विभाषी hreflang व इमेज मेटाडेटा सहित संपूर्ण XML साइटमैप',
    },
    icon: Globe,
  },
  {
    href: '/robots.txt',
    label: 'robots.txt',
    desc: {
      en: 'Search & AI crawler directives (Googlebot, OAI-SearchBot, ClaudeBot, PerplexityBot)',
      hi: 'सर्च व AI क्रॉलर नियम (Googlebot, OAI-SearchBot, ClaudeBot, PerplexityBot)',
    },
    icon: ShieldCheck,
  },
  {
    href: '/llms.txt',
    label: 'llms.txt',
    desc: {
      en: 'Structured Pillar-to-Cluster directory for AI assistants (llmstxt.org spec)',
      hi: 'AI सहायकों हेतु पिलर-क्लस्टर निर्देशिका (llmstxt.org मानक)',
    },
    icon: Bot,
  },
  {
    href: '/llms-full.txt',
    label: 'llms-full.txt',
    desc: {
      en: 'Full extractable Rajasthan Education knowledge & FAQ digest for GEO/AI answers',
      hi: 'GEO व AI उत्तरों हेतु संपूर्ण राजस्थान शिक्षा ज्ञान एवं FAQ फ़ाइल',
    },
    icon: FileText,
  },
  {
    href: '/ai-catalog.json',
    label: 'ai-catalog.json',
    desc: {
      en: 'Machine-readable JSON catalog of all 7 Pillars, Cluster URLs & coverage graph',
      hi: 'सभी 7 पिलर, क्लस्टर URL व कवरेज ग्राफ़ का मशीन-रीडेबल JSON कैटलॉग',
    },
    icon: FileCode2,
  },
  {
    href: '/rss.xml',
    label: 'rss.xml',
    desc: {
      en: 'Syndication feed for latest Rajasthan Finance Dept circulars & guides',
      hi: 'नवीनतम राजस्थान वित्त विभाग परिपत्र व गाइड RSS फ़ीड',
    },
    icon: Rss,
  },
];

export function TopicalMapHub({ lang, onNavigatePath }: TopicalMapHubProps) {
  const [selectedPillar, setSelectedPillar] = useState<'all' | PillarSlug>('all');
  const [query, setQuery] = useState('');

  const spokesByPillar = useMemo(() => getAllSpokesByPillar(), []);
  const allContentPaths = useMemo(
    () => getAllIndexableRoutes().map((r) => getRoutePath(r)),
    []
  );
  const coverage = useMemo(
    () => computeTopicalCoverage(allContentPaths),
    [allContentPaths]
  );

  const visiblePillars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PILLAR_TOPICS.filter((p) => {
      if (selectedPillar !== 'all' && p.slug !== selectedPillar) return false;
      if (!q) return true;
      const spokes = spokesByPillar[p.slug] ?? [];
      return (
        p.title.en.toLowerCase().includes(q) ||
        p.title.hi.toLowerCase().includes(q) ||
        p.primaryKeywords.some((k) => k.toLowerCase().includes(q)) ||
        spokes.some(
          (s) =>
            s.title.en.toLowerCase().includes(q) ||
            s.title.hi.toLowerCase().includes(q)
        )
      );
    });
  }, [selectedPillar, query, spokesByPillar]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 pb-4 sm:px-7 lg:px-10">
      {/* 1. Breadcrumb */}
      <nav
        aria-label={lang === 'hi' ? 'ब्रेडक्रंब' : 'Breadcrumb'}
        className="mb-4 flex items-center gap-1.5 text-xs text-[var(--text-muted)]"
      >
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-medium hover:text-[var(--accent-primary)]"
        >
          {lang === 'hi' ? 'मुख्य केंद्र' : 'Main Hub'}
        </a>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-semibold text-[var(--text-primary)]">
          {lang === 'hi' ? 'टॉपिकल अथॉरिटी मैप एवं कवरेज' : 'Topical Authority Map & Coverage'}
        </span>
      </nav>

      {/* 2. Hero & Coverage Summary */}
      <section className="welcome-pastel-card overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-indigo-700 dark:text-indigo-200">
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'hi' ? 'टॉपिकल अथॉरिटी आर्किटेक्चर' : 'Topical Authority Architecture'}
            </span>
            <h1 className="mt-2.5 text-xl font-bold tracking-tight text-[#1e1b4b] sm:text-3xl dark:text-white">
              {lang === 'hi'
                ? 'ShalaSahayak.in टॉपिकल मैप: 7 पिलर, क्लस्टर पृष्ठ एवं कवरेज'
                : 'ShalaSahayak.in Topical Map: 7 Authority Pillars, Clusters & Coverage'}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {lang === 'hi'
                ? 'राजस्थान के शिक्षकों, पीईईओ, प्रधानाचार्यों व राज्य कर्मचारियों के सभी टूल्स, कैलकुलेटर, परिपत्र और गाइड का पिलर-क्लस्टर मानचित्र—शून्य ऑर्फ़न पेज व पूर्ण आंतरिक लिंकिंग के साथ।'
                : 'Complete Pillar-to-Cluster content architecture mapping every Rajasthan school administration workspace, 7th/8th CPC calculator, IFMS audit tool, circular, and guide with zero orphan pages and shallow crawl depth.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href={getClusterMapHref()}
                onClick={(e) => handleLinkClick(e, getClusterMapHref())}
                className="nav-pill-active inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white transition-opacity hover:opacity-95"
              >
                <Network className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {lang === 'hi'
                    ? 'इंटरैक्टिव क्लस्टर मैप एवं लाइव SEO ऑडिट खोलें'
                    : 'Open Interactive Cluster Map & Live SEO Audit'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:min-w-[420px]">
            <div className="rounded-2xl border border-indigo-200/80 bg-white/85 p-3 text-center shadow-2xs dark:border-indigo-400/25 dark:bg-slate-900/60">
              <div className="font-mono-tabular text-xl font-bold text-indigo-700 dark:text-indigo-300">
                {coverage.totalPillars}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'पिलर हब' : 'Pillar Hubs'}
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-200/80 bg-white/85 p-3 text-center shadow-2xs dark:border-indigo-400/25 dark:bg-slate-900/60">
              <div className="font-mono-tabular text-xl font-bold text-[#1e1b4b] dark:text-white">
                {coverage.totalClusterSpokes}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'क्लस्टर पृष्ठ' : 'Cluster Pages'}
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-200/80 bg-white/85 p-3 text-center shadow-2xs dark:border-indigo-400/25 dark:bg-slate-900/60">
              <div className="font-mono-tabular text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {coverage.coveragePercent}%
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'रूट कवरेज' : 'Route Coverage'}
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-200/80 bg-white/85 p-3 text-center shadow-2xs dark:border-indigo-400/25 dark:bg-slate-900/60">
              <div className="font-mono-tabular text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {coverage.orphanCount}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'ऑर्फ़न पेज' : 'Orphan Pages'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Filter & Search Controls */}
      <Card padding="sm" className="mt-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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
                  ? 'पिलर, क्लस्टर टूल, DA, IFMS, RBSE या शिविरा खोजें...'
                  : 'Filter pillars, cluster tools, DA arrear, IFMS, RBSE, or Shivira...'
              }
              aria-label={lang === 'hi' ? 'टॉपिकल मैप खोजें' : 'Search topical map'}
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setSelectedPillar('all')}
              className={`rounded-lg border px-2.5 py-1 font-semibold transition-colors ${
                selectedPillar === 'all'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              {lang === 'hi' ? 'सभी 7 पिलर' : 'All 7 Pillars'}
            </button>
            {PILLAR_TOPICS.map((p) => {
              const active = selectedPillar === p.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedPillar(p.slug)}
                  className={`rounded-lg border px-2.5 py-1 font-semibold transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {p.number} · {p.shortTitle[lang]}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* 4. Complete Pillar-to-Cluster Authority Matrix */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {visiblePillars.map((pillar) => {
          const spokes = spokesByPillar[pillar.slug] ?? [];
          const pillarHref = getPillarHref(pillar.slug);
          const host = getPillarSubdomainHost(pillar);

          return (
            <Card key={pillar.slug} as="article" padding="lg" className="flex flex-col">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="font-mono-tabular uppercase tracking-wider text-[var(--accent-heritage)]">
                      {lang === 'hi' ? `पिलर ${pillar.number}` : `Pillar ${pillar.number}`}
                    </span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="font-mono-tabular text-[var(--text-muted)]">{host}</span>
                  </div>
                  <h2 className="mt-1 text-base font-bold leading-snug text-[var(--text-primary)] sm:text-lg">
                    <a
                      href={pillarHref}
                      onClick={(e) => handleLinkClick(e, pillarHref)}
                      className="hover:text-[var(--accent-primary)]"
                    >
                      {pillar.title[lang]}
                    </a>
                  </h2>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono-tabular text-xs font-bold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {spokes.length} {lang === 'hi' ? 'क्लस्टर' : 'Clusters'}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {pillar.heroSummary[lang]}
              </p>

              {/* Sub-Clusters & Direct Links */}
              <div className="mt-4 flex-1 space-y-3">
                {pillar.subClusters.map((sub) => {
                  const subSpokes = spokes.filter((s) => s.subClusterId === sub.id);
                  return (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold text-[var(--text-primary)]">
                          {sub.title[lang]}
                        </h3>
                        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                          {subSpokes.length}
                        </span>
                      </div>
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {subSpokes.slice(0, 6).map((spoke) => (
                          <li key={spoke.id}>
                            <a
                              href={spoke.href}
                              onClick={(e) => handleLinkClick(e, spoke.href)}
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                            >
                              <span>{spoke.title[lang]}</span>
                            </a>
                          </li>
                        ))}
                        {subSpokes.length > 6 && (
                          <li>
                            <a
                              href={`${pillarHref}#cluster-${sub.id}`}
                              onClick={(e) => handleLinkClick(e, pillarHref)}
                              className="inline-flex items-center rounded-md px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                            >
                              +{subSpokes.length - 6} {lang === 'hi' ? 'और' : 'more'}
                            </a>
                          </li>
                        )}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs">
                <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                  {pillarHref}
                </span>
                <a
                  href={pillarHref}
                  onClick={(e) => handleLinkClick(e, pillarHref)}
                  className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)] hover:underline"
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'hi' ? 'पूरा पिलर हब खोलें' : 'Open Complete Pillar Hub'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </Card>
          );
        })}
      </div>

      {/* 4b. Fair Comparison & Alternatives Guides */}
      <Card as="section" padding="lg" className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)] sm:text-lg">
              <Scale className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'निष्पक्ष तुलनात्मक गाइड (X vs Y एवं विकल्प विश्लेषण)'
                  : 'Fair Comparison & Alternatives Guides (X vs Y Matrix)'}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {lang === 'hi'
                ? 'राजस्थान वेतन आयोग, IFMS 3.0 बनाम पे-मैनेजर, आयकर व्यवस्था एवं विद्यालय ऑटोमेशन का भारित तुलना मैट्रिक्स।'
                : 'Source-cited weighted feature matrices for Rajasthan Pay Commission, IFMS 3.0 vs PayManager, Tax Regimes, and School Automation.'}
            </p>
          </div>
          <a
            href={getClusterMapHref()}
            onClick={(e) => handleLinkClick(e, getClusterMapHref())}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{lang === 'hi' ? 'क्लस्टर ग्राफ़ देखें' : 'View Cluster Graph'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMPARISON_PAGES.map((comp) => {
            const compHref = getComparisonHref(comp.slug);
            return (
              <a
                key={comp.slug}
                href={compHref}
                onClick={(e) => handleLinkClick(e, compHref)}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-all hover:border-[var(--accent-primary)]"
              >
                <div>
                  <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[var(--accent-heritage)]">
                    {comp.kind === 'vs'
                      ? lang === 'hi'
                        ? 'X बनाम Y तुलना'
                        : 'X vs Y Comparison'
                      : lang === 'hi'
                        ? 'विकल्प तुलना'
                        : 'Alternatives Matrix'}
                  </span>
                  <h3 className="mt-1 text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {comp.shortTitle[lang]}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {comp.seoDescription[lang]}
                  </p>
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>{lang === 'hi' ? 'मैट्रिक्स देखें' : 'Read Matrix'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </Card>

      {/* 5. Search Engine & AI Discovery Infrastructure */}
      <Card as="section" padding="lg" className="mt-7">
        <div className="border-b border-[var(--border-subtle)] pb-3.5">
          <h2 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">
            {lang === 'hi'
              ? 'सर्च इंजन, क्रॉलर एवं AI डिस्कवरी फ़ाइलें (SEO & GEO Endpoints)'
              : 'Search Engine, Crawler & AI Discovery Files (SEO & GEO Endpoints)'}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {lang === 'hi'
              ? 'सभी पिलर, क्लस्टर URL और द्विभाषी मेटाडेटा के साथ स्वतः अद्यतन होने वाली आधिकारिक डिस्कवरी फ़ाइलें।'
              : 'Live discovery files automatically synchronized with all 7 Pillars, cluster URLs, bilingual hreflang, and Schema.org structured data.'}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DISCOVERY_FILES.map((file) => {
            const Icon = file.icon;
            return (
              <a
                key={file.href}
                href={file.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-all hover:border-[var(--accent-primary)]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-mono-tabular text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    /{file.label}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {file.desc[lang]}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
