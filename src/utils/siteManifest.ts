import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { SUITE_TOOLS } from '../data/employeeSuiteCatalog';
import { getPageRichContent } from '../data/pageSeoContent';
import {
  computeTopicalCoverage,
  getAllSpokesByPillar,
  getClusterSpokesForPillar,
  PILLAR_TOPICS,
} from '../data/topicalMap';
import type { CalculatorId, LegalSectionId, SubdomainId, WorkspaceToolId } from '../types/portal';
import {
  CALCULATOR_PATHS,
  LEGAL_PATHS,
  PILLAR_SLUGS,
  SUBDOMAIN_PATHS,
  WORKSPACE_PATHS,
  getPillarHref,
  getRoutePath,
  getTopicalMapHref,
  type AppRoute,
} from './routes';

export const DEFAULT_SITE_ORIGIN = 'https://shalasahayak.in';
export const BRAND_LOGO_PATH = '/assets/aistudio/images_ed79f2c5.jpeg';

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Single Source of Truth route discovery.
 * Every hub, topical map, pillar page, subdomain desk, workspace, calculator,
 * 67-suite tool, circular, guide, and legal page is discovered automatically for
 * static .html pre-rendering, sitemap.xml, robots.txt, rss.xml, llms.txt,
 * llms-full.txt, and ai-catalog.json.
 */
export function getAllIndexableRoutes(): AppRoute[] {
  const routes: AppRoute[] = [{ kind: 'hub' }, { kind: 'topical-map' }];

  for (const slug of PILLAR_SLUGS) {
    routes.push({ kind: 'pillar', slug });
  }
  for (const id of Object.keys(SUBDOMAIN_PATHS) as SubdomainId[]) {
    if (id !== 'main') {
      routes.push({ kind: 'subdomain', id });
    }
  }
  for (const id of Object.keys(WORKSPACE_PATHS) as WorkspaceToolId[]) {
    routes.push({ kind: 'workspace', id });
  }
  for (const id of Object.keys(CALCULATOR_PATHS) as CalculatorId[]) {
    routes.push({ kind: 'calculator', id });
  }
  for (const tool of SUITE_TOOLS) {
    routes.push({ kind: 'suite-tool', slug: tool.slug });
  }
  for (const circular of CIRCULARS) {
    routes.push({ kind: 'circular', id: circular.id });
  }
  for (const guide of GUIDES) {
    routes.push({ kind: 'guide', slug: guide.slug });
  }
  for (const id of Object.keys(LEGAL_PATHS) as LegalSectionId[]) {
    routes.push({ kind: 'legal', id });
  }

  return routes;
}

export function buildSitemapXml(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const routes = getAllIndexableRoutes();
  const todayISO = new Date().toISOString().slice(0, 10);
  const logoUrl = `${base}${BRAND_LOGO_PATH}`;

  const urls = routes.map((route) => {
    const routePath = getRoutePath(route);
    const loc = `${base}${routePath}`;
    const rich = getPageRichContent(route);
    const priority =
      route.kind === 'hub'
        ? '1.0'
        : route.kind === 'pillar'
          ? '0.95'
          : route.kind === 'topical-map' || route.kind === 'subdomain'
            ? '0.9'
            : route.kind === 'workspace' || route.kind === 'calculator' || route.kind === 'suite-tool'
              ? '0.85'
              : route.kind === 'guide' || route.kind === 'circular'
                ? '0.8'
                : '0.5';
    const changefreq =
      route.kind === 'hub' ||
      route.kind === 'pillar' ||
      route.kind === 'topical-map' ||
      route.kind === 'subdomain' ||
      route.kind === 'circular'
        ? 'weekly'
        : 'monthly';

    return [
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>`,
      `    <xhtml:link rel="alternate" hreflang="en-IN" href="${escapeXml(loc)}" />`,
      `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${escapeXml(loc)}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(loc)}" />`,
      `    <lastmod>${escapeXml(rich.updatedISO || todayISO)}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      '    <image:image>',
      `      <image:loc>${escapeXml(logoUrl)}</image:loc>`,
      `      <image:title>${escapeXml(rich.seoTitle.en)}</image:title>`,
      '    </image:image>',
      '  </url>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildRobotsTxt(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  return [
    '# ShalaSahayak.in — Search Engine & AI Discovery Robots Directives',
    '# Explicitly permits classic search crawlers and AI answer/retrieval engines.',
    'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    '# Traditional Search Engines',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    'User-agent: DuckDuckBot',
    'Allow: /',
    '',
    'User-agent: Applebot',
    'Allow: /',
    '',
    '# AI Search & Generative Engine Crawlers (GEO / Answer Surface Visibility)',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    '# Sitemaps & AI Discovery Manifests',
    `Sitemap: ${base}/sitemap.xml`,
    `# LLMs-Txt: ${base}/llms.txt`,
    `# LLMs-Full: ${base}/llms-full.txt`,
    `# AI-Catalog: ${base}/ai-catalog.json`,
    '',
  ].join('\n');
}

export function buildRssXml(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const routes = getAllIndexableRoutes().filter(
    (r) =>
      r.kind === 'pillar' ||
      r.kind === 'guide' ||
      r.kind === 'circular' ||
      r.kind === 'workspace' ||
      r.kind === 'suite-tool' ||
      r.kind === 'calculator'
  );
  const buildDate = new Date().toUTCString();

  const items = routes.map((route) => {
    const path = getRoutePath(route);
    const link = `${base}${path}`;
    const rich = getPageRichContent(route);
    const pubDate = new Date(`${rich.updatedISO || '2026-04-25'}T00:00:00Z`).toUTCString();
    return [
      '    <item>',
      `      <title>${escapeXml(rich.seoTitle.en)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <description>${escapeXml(rich.seoDescription.en)}</description>`,
      `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
      '    </item>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>ShalaSahayak — Rajasthan School Portals, Pillars, Tools, Circulars &amp; Guides</title>',
    `    <link>${escapeXml(`${base}/`)}</link>`,
    `    <atom:link href="${escapeXml(`${base}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    '    <description>Latest Rajasthan Education Department calculators, 7th &amp; 8th CPC DA arrear sheets, PEEO PDF makers, circulars, and bilingual guides.</description>',
    '    <language>en-in</language>',
    `    <lastBuildDate>${escapeXml(buildDate)}</lastBuildDate>`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

/**
 * Structured llmstxt.org compliant directory organized by ShalaSahayak's
 * 7 Pillar Hubs -> Cluster Spokes architecture.
 */
export function buildLlmsTxt(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const allRoutes = getAllIndexableRoutes();
  const coverage = computeTopicalCoverage(allRoutes.map((r) => getRoutePath(r)));

  const lines: string[] = [
    '# ShalaSahayak.in (शाला सहायक)',
    '',
    '> Independent bilingual (English & Hindi) utility portal for Rajasthan Government school teachers, principals, PEEOs, DDOs, and state employees covering 7th/8th CPC salary, DA Arrear (60%→63%), IFMS 3.0 audits, ShalaDarpan, RBSE exams, Shivira Panchang 2026–27, MDM, and RSR 1951 rules.',
    '',
    `- **Canonical Origin**: ${base}/`,
    `- **Topical Architecture**: ${coverage.totalPillars} Authority Pillars · ${coverage.totalClusterSpokes} Cluster Pages · ${coverage.coveragePercent}% Route Coverage · ${coverage.orphanCount} Orphan Pages`,
    `- **Privacy Model**: 100% client-side browser computation (zero employee or student data uploaded to external servers).`,
    '',
    '## Discovery & Machine-Readable Endpoints',
    '',
    `- [Topical Authority Map & Coverage Hub](${base}${getTopicalMapHref()}): Complete 7-Pillar visual map, cluster breakdown, and route coverage audit.`,
    `- [Full AI Knowledge Digest (llms-full.txt)](${base}/llms-full.txt): Complete answer-first pillar summaries, Rajasthan rule references, and FAQs.`,
    `- [Structured JSON Catalog (ai-catalog.json)](${base}/ai-catalog.json): Machine-readable Pillar-Cluster graph with search intents and URLs.`,
    `- [XML Sitemap](${base}/sitemap.xml): All ${allRoutes.length} indexable URLs with bilingual en-IN / hi-IN hreflang.`,
    `- [RSS Feed](${base}/rss.xml): Latest circulars, guides, and utility updates.`,
    '',
    '## Authority Pillars (Topical Hubs)',
    '',
    ...PILLAR_TOPICS.map(
      (p) =>
        `- [Pillar ${p.number}: ${p.title.en}](${base}${getPillarHref(p.slug)}): ${p.heroSummary.en}`
    ),
    '',
  ];

  for (const pillar of PILLAR_TOPICS) {
    const spokes = getClusterSpokesForPillar(pillar.slug);
    lines.push(`## Pillar ${pillar.number}: ${pillar.shortTitle.en}`);
    lines.push('');
    lines.push(`- Pillar Hub: ${base}${getPillarHref(pillar.slug)}`);
    lines.push(`- Entities: ${pillar.statutoryEntities.join(', ')}`);
    lines.push('');
    for (const spoke of spokes) {
      lines.push(`- [${spoke.title.en}](${base}${spoke.href}): ${spoke.description.en}`);
    }
    lines.push('');
  }

  lines.push('## Optional / Legal & Policy Pages');
  lines.push('');
  for (const id of Object.keys(LEGAL_PATHS) as LegalSectionId[]) {
    const path = LEGAL_PATHS[id];
    const rich = getPageRichContent({ kind: 'legal', id });
    lines.push(`- [${rich.seoTitle.en}](${base}${path}): ${rich.seoDescription.en}`);
  }
  lines.push('');

  return lines.join('\n');
}

/**
 * Full AI-extractable knowledge digest (`llms-full.txt`) following FLOW / GEO best practices:
 * answer-first Pillar overviews, statutory authorities, sub-cluster mappings, and verified FAQs.
 */
export function buildLlmsFullTxt(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const allRoutes = getAllIndexableRoutes();
  const coverage = computeTopicalCoverage(allRoutes.map((r) => getRoutePath(r)));

  const lines: string[] = [
    '# ShalaSahayak.in — Complete AI Knowledge & Topical Authority Digest (llms-full.txt)',
    '',
    '> Authoritative bilingual reference for Rajasthan Education Department schools, PEEOs, Principals, DDOs, teachers, and state government employees.',
    '',
    `Origin: ${base}/`,
    `Topical Map: ${base}${getTopicalMapHref()}`,
    `Total Indexable Pages: ${allRoutes.length}`,
    `Pillars: ${coverage.totalPillars} | Cluster Spokes: ${coverage.totalClusterSpokes} | Coverage: ${coverage.coveragePercent}% | Orphans: ${coverage.orphanCount}`,
    '',
    '---',
    '',
  ];

  for (const pillar of PILLAR_TOPICS) {
    const spokes = getClusterSpokesForPillar(pillar.slug);
    lines.push(`## Pillar ${pillar.number}: ${pillar.title.en}`);
    lines.push(`Hindi Title: ${pillar.title.hi}`);
    lines.push(`Canonical URL: ${base}${getPillarHref(pillar.slug)}`);
    lines.push(`Target Audience: ${pillar.targetAudience.en}`);
    lines.push(`Statutory Entities & Rules: ${pillar.statutoryEntities.join(', ')}`);
    lines.push(`Primary Keywords: ${pillar.primaryKeywords.join(', ')}`);
    lines.push(`Last Updated: ${pillar.updatedISO}`);
    lines.push('');
    lines.push('### Summary');
    lines.push(pillar.heroSummary.en);
    lines.push('');
    lines.push('### Sub-Clusters & Linked Tools');
    for (const sub of pillar.subClusters) {
      const subSpokes = spokes.filter((s) => s.subClusterId === sub.id);
      lines.push(`#### ${sub.title.en} (${subSpokes.length})`);
      lines.push(sub.description.en);
      for (const s of subSpokes) {
        lines.push(`- [${s.title.en}](${base}${s.href}) [${s.badge} | ${s.searchIntent}]: ${s.description.en}`);
      }
      lines.push('');
    }
    if (pillar.faqs.length > 0) {
      lines.push('### Frequently Asked Questions');
      for (const faq of pillar.faqs) {
        lines.push(`- **Q: ${faq.question.en}**`);
        lines.push(`  A: ${faq.answer.en}`);
      }
      lines.push('');
    }
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Machine-readable JSON catalog (`ai-catalog.json`) exposing the entire Pillar-Cluster graph,
 * coverage statistics, and discovery endpoints for AI agents and SEO audit pipelines.
 */
export function buildAiCatalogJson(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const allRoutes = getAllIndexableRoutes();
  const spokesByPillar = getAllSpokesByPillar();
  const coverage = computeTopicalCoverage(allRoutes.map((r) => getRoutePath(r)));

  const payload = {
    schemaVersion: '1.0',
    site: {
      name: 'ShalaSahayak',
      alternateName: 'शाला सहायक',
      origin: base,
      languages: ['en-IN', 'hi-IN'],
      region: 'Rajasthan, India',
      description:
        'Independent bilingual utility portal for Rajasthan Government teachers, school heads, PEEOs, DDOs, and state employees.',
    },
    discovery: {
      topicalMap: `${base}${getTopicalMapHref()}`,
      sitemap: `${base}/sitemap.xml`,
      robots: `${base}/robots.txt`,
      llmsTxt: `${base}/llms.txt`,
      llmsFullTxt: `${base}/llms-full.txt`,
      rss: `${base}/rss.xml`,
    },
    coverage: {
      totalIndexableRoutes: allRoutes.length,
      totalPillars: coverage.totalPillars,
      totalClusterSpokes: coverage.totalClusterSpokes,
      coveragePercent: coverage.coveragePercent,
      orphanCount: coverage.orphanCount,
      bidirectionalLinksCount: coverage.bidirectionalLinksCount,
    },
    pillars: PILLAR_TOPICS.map((pillar) => {
      const spokes = spokesByPillar[pillar.slug] ?? [];
      return {
        number: pillar.number,
        slug: pillar.slug,
        url: `${base}${getPillarHref(pillar.slug)}`,
        title: pillar.title,
        shortTitle: pillar.shortTitle,
        summary: pillar.heroSummary,
        targetAudience: pillar.targetAudience,
        statutoryEntities: pillar.statutoryEntities,
        primaryKeywords: pillar.primaryKeywords,
        adjacentPillars: pillar.adjacentPillars.map((slug) => `${base}${getPillarHref(slug)}`),
        updatedISO: pillar.updatedISO,
        subClusters: pillar.subClusters.map((sub) => ({
          id: sub.id,
          title: sub.title,
          description: sub.description,
          spokes: spokes
            .filter((s) => s.subClusterId === sub.id)
            .map((s) => ({
              id: s.id,
              url: `${base}${s.href}`,
              type: s.type,
              badge: s.badge,
              searchIntent: s.searchIntent,
              title: s.title,
              description: s.description,
            })),
        })),
      };
    }),
  };

  return JSON.stringify(payload, null, 2);
}
