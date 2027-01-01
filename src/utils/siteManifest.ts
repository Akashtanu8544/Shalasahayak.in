import { BLOG_POSTS } from '../data/blogPosts';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { COMPARISON_PAGES } from '../data/comparisons';
import { SUITE_TOOLS } from '../data/employeeSuiteCatalog';
import { getPortalPageHref, PORTAL_GUIDE_PAGES } from '../data/portalPages';
import { buildDirectAnswerText, getPageRichContent } from '../data/pageSeoContent';
import {
  computeTopicalCoverage,
  getAllSpokesByPillar,
  getClusterSpokesForPillar,
  PILLAR_TOPICS,
} from '../data/topicalMap';
import type { CalculatorId, LegalSectionId, SubdomainId, WorkspaceToolId } from '../types/portal';
import {
  CALCULATOR_PATHS,
  COMPARISON_SLUGS,
  LEGAL_PATHS,
  PILLAR_SLUGS,
  SUBDOMAIN_PATHS,
  WORKSPACE_PATHS,
  getCalculatorHref,
  getClusterMapHref,
  getLegalHref,
  getLocalizedPath,
  getPillarHref,
  getRoutePath,
  getTopicalMapHref,
  getWorkspaceHref,
  isNoindexRoute,
  LEGACY_EXACT_PATH_REDIRECTS,
  type AppRoute,
} from './routes';

import {
  ADSENSE_CLIENT_ID,
  ADSENSE_PUBLISHER_ID,
  BRAND_LOGO_PATH,
  DEFAULT_SITE_ORIGIN,
  OG_IMAGE_PATH,
} from './siteConstants';
import { getInfographicPath, isStandaloneToolRoute } from './toolInfographics';

export {
  ADSENSE_CLIENT_ID,
  ADSENSE_PUBLISHER_ID,
  BRAND_LOGO_PATH,
  DEFAULT_SITE_ORIGIN,
  OG_IMAGE_PATH,
};

/**
 * Generates standard IAB Tech Lab ads.txt for Google AdSense publisher verification.
 */
export function buildAdsTxt(): string {
  return `google.com, ${ADSENSE_PUBLISHER_ID}, DIRECT, f08c47fec0942fa0\n`;
}

export function escapeXml(value: string): string {
  return value
    // Strip illegal XML 1.0 control characters before entity-escaping
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Normalizes an origin + route path into a strict RFC 3986 percent-encoded extensionless URL
 * suitable for XML <loc>, <xhtml:link href>, and <image:loc> elements.
 */
export function encodeSitemapUrl(origin: string, routePath: string): string {
  const base = origin.trim().replace(/\/+$/, '');
  const trimmedPath = routePath.trim();
  if (!trimmedPath || trimmedPath === '/') {
    return `${base}/`;
  }
  const normalizedSegments = trimmedPath
    .replace(/^\/+/, '')
    .split('/')
    .filter((segment) => segment.length > 0)
    .map((segment) => {
      try {
        return encodeURIComponent(decodeURIComponent(segment));
      } catch {
        return encodeURIComponent(segment);
      }
    });
  return `${base}/${normalizedSegments.join('/')}`;
}

const W3C_DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/;

function normalizeW3cDate(value: string | undefined, fallbackISO: string): string {
  const trimmed = (value ?? '').trim();
  return W3C_DATE_RE.test(trimmed) ? trimmed : fallbackISO;
}

/**
 * Single Source of Truth route discovery.
 * Every hub, topical map, cluster map, pillar page, comparison guide, subdomain desk,
 * workspace, calculator, 67-suite tool, circular, guide, and legal page is discovered
 * automatically for static pre-rendering, sitemap.xml, sitemap_index.xml, robots.txt,
 * rss.xml, llms.txt, llms-full.txt, and ai-catalog.json.
 */
export function getAllIndexableRoutes(): AppRoute[] {
  const routes: AppRoute[] = [
    { kind: 'hub' },
    { kind: 'portals' },
    { kind: 'apps' },
    { kind: 'orders' },
    { kind: 'profile' },
    { kind: 'topical-map' },
    { kind: 'cluster-map' },
  ];

  for (const page of PORTAL_GUIDE_PAGES) {
    routes.push({ kind: 'portal-guide', slug: page.slug });
  }

  for (const slug of PILLAR_SLUGS) {
    routes.push({ kind: 'pillar', slug });
  }
  for (const slug of COMPARISON_SLUGS) {
    routes.push({ kind: 'comparison', slug });
  }
  for (const id of Object.keys(SUBDOMAIN_PATHS) as SubdomainId[]) {
    if (id !== 'main') {
      routes.push({ kind: 'subdomain', id });
    }
  }
  for (const id of Object.keys(WORKSPACE_PATHS) as WorkspaceToolId[]) {
    // /helping-blogs-hub is consolidated via 301 into canonical /blogs
    if (id === 'blogs-hub') continue;
    routes.push({ kind: 'workspace', id });
  }
  for (const id of Object.keys(CALCULATOR_PATHS) as CalculatorId[]) {
    routes.push({ kind: 'calculator', id });
  }
  for (const tool of SUITE_TOOLS) {
    routes.push({ kind: 'suite-tool', slug: tool.slug });
  }
  for (const post of BLOG_POSTS) {
    routes.push({ kind: 'blog', slug: post.slug });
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

  return routes.filter(
    (route) => !isNoindexRoute(route) && !(getRoutePath(route) in LEGACY_EXACT_PATH_REDIRECTS)
  );
}

const MAX_URLS_PER_SITEMAP = 50_000;

export function buildSitemapXml(origin = DEFAULT_SITE_ORIGIN): string {
  const routes = getAllIndexableRoutes();
  const todayISO = new Date().toISOString().slice(0, 10);
  const ogImageUrl = encodeSitemapUrl(origin, OG_IMAGE_PATH);
  const seenLocs = new Set<string>();

  const urls: string[] = [];
  for (const route of routes) {
    if (urls.length >= MAX_URLS_PER_SITEMAP) break;
    const basePath = getRoutePath(route);
    const enLoc = encodeSitemapUrl(origin, getLocalizedPath(basePath, 'en'));
    const hiLoc = encodeSitemapUrl(origin, getLocalizedPath(basePath, 'hi'));
    const rich = getPageRichContent(route);
    const lastmod = normalizeW3cDate(rich.updatedISO, todayISO);
    const escapedEn = escapeXml(enLoc);
    const escapedHi = escapeXml(hiLoc);

    const alternateLinks = [
      `    <xhtml:link rel="alternate" hreflang="en-IN" href="${escapedEn}" />`,
      `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${escapedHi}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapedEn}" />`,
    ];

    const infographicXml = isStandaloneToolRoute(route)
      ? [
          '    <image:image>',
          `      <image:loc>${escapeXml(encodeSitemapUrl(origin, getInfographicPath(basePath)))}</image:loc>`,
          '    </image:image>',
        ]
      : [];

    if (!seenLocs.has(enLoc)) {
      seenLocs.add(enLoc);
      urls.push(
        [
          '  <url>',
          `    <loc>${escapedEn}</loc>`,
          `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
          ...alternateLinks,
          '    <image:image>',
          `      <image:loc>${escapeXml(ogImageUrl)}</image:loc>`,
          '    </image:image>',
          ...infographicXml,
          '  </url>',
        ].join('\n')
      );
    }

    if (urls.length < MAX_URLS_PER_SITEMAP && !seenLocs.has(hiLoc)) {
      seenLocs.add(hiLoc);
      urls.push(
        [
          '  <url>',
          `    <loc>${escapedHi}</loc>`,
          `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
          ...alternateLinks,
          '    <image:image>',
          `      <image:loc>${escapeXml(ogImageUrl)}</image:loc>`,
          '    </image:image>',
          ...infographicXml,
          '  </url>',
        ].join('\n')
      );
    }
  }

  // Standalone Contributor Program page (/contributor & /hi/contributor)
  const contributorEnLoc = encodeSitemapUrl(origin, '/contributor');
  const contributorHiLoc = encodeSitemapUrl(origin, '/hi/contributor');
  const contributorOgUrl = encodeSitemapUrl(origin, '/assets/contributor-og-1200x630.jpg');
  const escapedContribEn = escapeXml(contributorEnLoc);
  const escapedContribHi = escapeXml(contributorHiLoc);
  const contribAlternates = [
    `    <xhtml:link rel="alternate" hreflang="en-IN" href="${escapedContribEn}" />`,
    `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${escapedContribHi}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapedContribEn}" />`,
  ];
  for (const loc of [contributorEnLoc, contributorHiLoc]) {
    if (urls.length < MAX_URLS_PER_SITEMAP && !seenLocs.has(loc)) {
      seenLocs.add(loc);
      urls.push(
        [
          '  <url>',
          `    <loc>${escapeXml(loc)}</loc>`,
          `    <lastmod>${escapeXml(todayISO)}</lastmod>`,
          ...contribAlternates,
          '    <image:image>',
          `      <image:loc>${escapeXml(contributorOgUrl)}</image:loc>`,
          '    </image:image>',
          '  </url>',
        ].join('\n')
      );
    }
  }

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

export const DEFAULT_INDEXNOW_KEY = '9c40a8e7418f47c88668a5e2845a569a';

export const INDEXNOW_HOSTED_KEYS = [
  '9c40a8e7418f47c88668a5e2845a569a',
  '1981280bd828442486feb0ae14a491b8',
  '8a28f48581e642f2ae9392240e64320e',
  '23cde8770e4748f08638244d409454d7',
] as const;

export function buildIndexNowPayload(
  origin = DEFAULT_SITE_ORIGIN,
  key = DEFAULT_INDEXNOW_KEY,
  customUrls?: string[],
  keyLocationOverride?: string
) {
  const parsed = new URL(origin);
  const urlList =
    customUrls && customUrls.length > 0
      ? Array.from(new Set(customUrls)).slice(0, 10_000)
      : getAllIndexableRoutes()
          .slice(0, 10_000)
          .map((r) => encodeSitemapUrl(origin, getRoutePath(r)));

  const keyLocation = keyLocationOverride?.trim()
    ? keyLocationOverride.trim()
    : encodeSitemapUrl(origin, `/${key}.txt`);

  return {
    host: parsed.host,
    key,
    keyLocation,
    urlList,
  };
}

export function buildSitemapIndexXml(origin = DEFAULT_SITE_ORIGIN): string {
  const todayISO = new Date().toISOString().slice(0, 10);
  const sitemapLoc = encodeSitemapUrl(origin, '/sitemap.xml');

  // Derive authentic latest lastmod from the actual route catalog
  let latestISO = '';
  for (const route of getAllIndexableRoutes()) {
    const candidate = normalizeW3cDate(getPageRichContent(route).updatedISO, '');
    if (candidate && candidate > latestISO) {
      latestISO = candidate;
    }
  }
  const lastmod = latestISO || todayISO;

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <sitemap>',
    `    <loc>${escapeXml(sitemapLoc)}</loc>`,
    `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
    '  </sitemap>',
    '</sitemapindex>',
    '',
  ].join('\n');
}

export function buildRobotsTxt(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  return [
    '# ShalaSahayak.in — Search Engine & AI Discovery Robots Directives',
    '# Explicitly permits classic search crawlers and AI answer/retrieval engines.',
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    '# Traditional Search & AdSense Verification Crawlers',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Mediapartners-Google',
    'Allow: /',
    '',
    'User-agent: AdsBot-Google',
    'Allow: /',
    '',
    'User-agent: Google-Adstxt',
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
    'User-agent: Claude-SearchBot',
    'Allow: /',
    '',
    'User-agent: Claude-User',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Perplexity-User',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: Applebot-Extended',
    'Allow: /',
    '',
    'User-agent: Meta-ExternalAgent',
    'Allow: /',
    '',
    'User-agent: Amazonbot',
    'Allow: /',
    '',
    'User-agent: MistralAI-User',
    'Allow: /',
    '',
    'User-agent: DuckAssistBot',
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
      r.kind === 'blog' ||
      r.kind === 'portal-guide' ||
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
    const pubDate = new Date(`${rich.updatedISO || '2026-12-14'}T00:00:00Z`).toUTCString();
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
 * 7 Pillar Hubs -> Cluster Spokes architecture (100% clean extensionless URLs).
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
    `- [Standalone Installable Rajasthan Portals App (/portals)](${base}/portals): One-tap mobile launcher for ShalaDarpan (SD1–SD4), Staff Window, Beneficiary, SSO, IFMS 3.0, PayManager, UDISE+ & RGHS.`,
    `- [Interactive Cluster Map & Live SEO/GEO Audit](${base}${getClusterMapHref()}): Visual Hub-and-Spoke SVG graph, 84+ expanded keyword clusters, and 7x7 internal link matrix.`,
    `- [Full AI Knowledge Digest (llms-full.txt)](${base}/llms-full.txt): Complete answer-first pillar summaries, Rajasthan rule references, and FAQs.`,
    `- [Structured JSON Catalog (ai-catalog.json)](${base}/ai-catalog.json): Machine-readable Pillar-Cluster graph with search intents and URLs.`,
    `- [XML Sitemap](${base}/sitemap.xml): All ${allRoutes.length} indexable extensionless canonical URLs.`,
    `- [RSS Feed](${base}/rss.xml): Latest circulars, guides, and utility updates.`,
    `- [Contributor Program (/contributor)](${base}/contributor): Educator invitation page to suggest practical daily school tools for lifetime 100% revenue share.`,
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

  lines.push('## Dedicated Rajasthan Portal Login Guides');
  lines.push('');
  for (const pg of PORTAL_GUIDE_PAGES) {
    lines.push(`- [${pg.shortLabel.en}](${base}${getPortalPageHref(pg.slug)}): ${pg.metaDescriptionEn} (Official: ${pg.officialUrl})`);
  }
  lines.push('');

  lines.push('## Editorial Rule Guides & Tool Walkthroughs (/blogs)');
  lines.push('');
  for (const post of BLOG_POSTS) {
    lines.push(`- [${post.titleEn}](${base}/blog/${post.slug}): ${post.metaDescriptionEn} (Primary Tool: ${base}${post.primaryTool.href})`);
  }
  lines.push('');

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

interface VerifiedQuickAnswer {
  id: string;
  topic: string;
  question: string;
  answer: string;
  authority: string;
  routePath: string;
}

const VERIFIED_RAJASTHAN_FACTS: VerifiedQuickAnswer[] = [
  {
    id: 'da-60-to-63',
    topic: 'Rajasthan DA Rate & Arrear (60% to 63%)',
    question: 'How is Rajasthan Government DA arrear calculated when DA increases from 60% to 63%?',
    answer:
      'Under Rajasthan 7th Pay Commission rules, a 3% DA hike (60% to 63%) adds 3% of Basic Pay per arrear month. For employees appointed before 01-01-2004 (GPF/OPS) or post-2004 (GPF-2004), arrear credit follows Finance Department order rules with monthly Due vs Drawn breakup and cash/GPF split.',
    authority: 'Finance Department (Rules Division), Government of Rajasthan',
    routePath: '/utility/da-arrear-calculator-60-to-63',
  },
  {
    id: '8th-cpc-rajasthan',
    topic: 'Rajasthan 8th Pay Commission Teacher Salary Projection',
    question: 'How do Rajasthan 3rd Grade (Level-10) and 2nd Grade (Level-11) teachers estimate 8th CPC salary?',
    answer:
      'Select your 7th CPC Pay Level (L-10 for 3rd Grade Teacher, L-11 for 2nd Grade Senior Teacher, L-12 for School Lecturer) and current Basic Pay, then apply projected fitment factors (1.92x to 2.86x) with applicable HRA (9% or 18%) and DA reset modeling.',
    authority: 'Rajasthan Civil Services (Revised Pay) Framework',
    routePath: getWorkspaceHref('eighth-cpc'),
  },
  {
    id: 'hra-rajasthan',
    topic: 'Rajasthan HRA Rates (9% vs 18%)',
    question: 'What are the HRA rates for Rajasthan Government employees under 7th CPC?',
    answer:
      'Rajasthan Government employees receive 18% HRA in Y-class cities (Jaipur, Jodhpur, Kota, Bikaner, Ajmer) and 9% HRA in all other Z-class towns and rural postings, calculated on Basic Pay in the applicable Pay Matrix cell.',
    authority: 'Finance Department Rajasthan HRA Rules',
    routePath: getCalculatorHref('salary'),
  },
  {
    id: 'ifms-salary-slip',
    topic: 'IFMS 3.0 & PayManager Salary Slip Download',
    question: 'How do Rajasthan employees download monthly salary slips and GA-55 from IFMS 3.0?',
    answer:
      'Sign in via Rajasthan SSO (sso.rajasthan.gov.in), open IFMS 3.0 ESS (Employee Self Service), navigate to Employee Corner > Salary Slip or GA-55 Annual Statement, select the financial year/month, and verify Basic Pay, DA, HRA, RGHS, SI, and GPF deductions against Finance Department slabs.',
    authority: 'Treasury & Accounts Department, IFMS 3.0 Rajasthan',
    routePath: getWorkspaceHref('da-orders-ifms'),
  },
  {
    id: 'macp-9-18-27',
    topic: 'MACP & 9-18-27 Selection Grade Rules',
    question: 'What is the difference between 9-18-27 ACP and MACP option forms in Rajasthan?',
    answer:
      'Rajasthan state employees completing 9, 18, and 27 years of regular service receive financial upgradation under ACP/MACP rules. Submitting the signed MACP / 9-18-27 Option Form with service-book verification ensures timely pay fixation without DDO audit objections.',
    authority: 'Rajasthan Civil Services (Revised Pay) Rules & DSE Bikaner',
    routePath: getWorkspaceHref('service-forms-kit'),
  },
  {
    id: 'rsr-1951-leaves',
    topic: 'RSR 1951 Leave Entitlements (CL, PL, CCL)',
    question: 'How many Casual Leaves (CL), Privilege Leaves (PL), and Child Care Leaves (CCL) apply to Rajasthan teachers?',
    answer:
      'Under Rajasthan Service Rules (RSR) 1951, regular teachers receive 15 Casual Leaves (CL) per academic session, Privilege Leave (PL) earned per departmental vacation/non-vacation norms, and female employees are eligible for up to 730 days of Child Care Leave (CCL) across service subject to sanctioning rules.',
    authority: 'Rajasthan Service Rules (RSR) 1951',
    routePath: getPillarHref('student-welfare-mdm-schemes-rsr-rules'),
  },
  {
    id: 'shivira-2026-27',
    topic: 'Shivira Panchang 2026-27 Academic Calendar',
    question: 'What does the Rajasthan Shivira Panchang 2026-27 cover for government schools?',
    answer:
      'Shivira Panchang issued by the Directorate of Secondary Education (Bikaner) governs Rajasthan school working days, mid-term/winter/summer vacations, Saturday No-Bag-Day activities, PTM schedules, test dates, and annual celebration schedules.',
    authority: 'Directorate of Secondary Education, Bikaner (Rajasthan)',
    routePath: getWorkspaceHref('shivira-holidays'),
  },
  {
    id: 'rbse-seating',
    topic: 'RBSE Board & Local Exam Seating Plan',
    question: 'How should schools generate clash-free RBSE Board and Local Exam seating plans?',
    answer:
      'RBSE Board examinations use Zig-Zag single-student or alternating subject roll-number seating across rooms with printable room door slips, while local school exams pair two different classes per bench to prevent adjacent copying.',
    authority: 'Board of Secondary Education, Rajasthan (RBSE Ajmer)',
    routePath: getWorkspaceHref('exam-board-seating'),
  },
  {
    id: 'mdm-pm-poshan',
    topic: 'PM POSHAN / Mid-Day Meal (MDM) Rajasthan Calculator',
    question: 'What are the per-student foodgrain norms under PM POSHAN (MDM) in Rajasthan schools?',
    answer:
      'Under PM POSHAN norms, primary classes (1–5) receive 100 grams of foodgrain per student per day and upper-primary classes (6–8) receive 150 grams per student per day, alongside notified per-child conversion cost and Bal Gopal milk allocations.',
    authority: 'Mid-Day Meal Commissionerate, Rajasthan (PM POSHAN)',
    routePath: getWorkspaceHref('mdm-shaladarpan-hub'),
  },
  {
    id: 'privacy-model',
    topic: 'ShalaSahayak Zero-Upload Client-Side Privacy Model',
    question: 'Does ShalaSahayak upload teacher salary data, employee IDs, or student lists to external servers?',
    answer:
      'No. All calculators, PDF/DOCX order generators, CSV/Excel parsers, and ShalaDarpan staging tools on ShalaSahayak.in execute 100% locally inside the user browser with zero server-side storage of employee or student PII.',
    authority: 'ShalaSahayak Privacy Architecture',
    routePath: getLegalHref('privacy'),
  },
];

/**
 * Full AI-extractable knowledge digest (`llms-full.txt`) following FLOW / AIO / GEO / AEO best practices:
 * verified quick-reference facts, comparison verdicts, answer-first Pillar overviews, statutory authorities,
 * sub-cluster mappings, and verified FAQs.
 */
export function buildLlmsFullTxt(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const allRoutes = getAllIndexableRoutes();
  const coverage = computeTopicalCoverage(allRoutes.map((r) => getRoutePath(r)));

  const lines: string[] = [
    '# ShalaSahayak.in — Complete AI Knowledge & Topical Authority Digest (llms-full.txt)',
    '',
    '> Authoritative bilingual (English & Hindi) utility portal and reference hub for Rajasthan Education Department schools, PEEOs, Principals, DDOs, teachers, and state government employees.',
    '',
    `Origin: ${base}/`,
    `Topical Map: ${base}${getTopicalMapHref()}`,
    `Interactive Cluster Map & Audit: ${base}${getClusterMapHref()}`,
    `Total Indexable Pages: ${allRoutes.length}`,
    `Pillars: ${coverage.totalPillars} | Cluster Spokes: ${coverage.totalClusterSpokes} | Coverage: ${coverage.coveragePercent}% | Orphans: ${coverage.orphanCount}`,
    'Privacy Guarantee: 100% browser-local computation (zero employee or student PII uploaded to any server).',
    '',
    '---',
    '',
    '## Verified Rajasthan Education & Pay Reference Facts (2026–27 Quick Answers)',
    '',
    ...VERIFIED_RAJASTHAN_FACTS.flatMap((fact) => [
      `### ${fact.topic}`,
      `- **Question**: ${fact.question}`,
      `- **Direct Answer**: ${fact.answer}`,
      `- **Authority**: ${fact.authority}`,
      `- **Canonical Source**: ${base}${fact.routePath}`,
      '',
    ]),
    '---',
    '',
    '## Official Workflow & Policy Comparisons (Executive Verdicts)',
    '',
    ...COMPARISON_PAGES.flatMap((comp) => [
      `### ${comp.title.en}`,
      `- **Canonical URL**: ${base}/compare/${comp.slug}`,
      `- **Executive Verdict**: ${comp.executiveVerdict.en}`,
      '',
    ]),
    '---',
    '',
    '## Editorial Rule-Cited Blog Guides (/blogs)',
    '',
    ...BLOG_POSTS.flatMap((post) => [
      `### ${post.titleEn}`,
      `- **Canonical URL**: ${base}/blog/${post.slug}`,
      `- **Official Reference**: ${post.officialRef}`,
      `- **Primary Tool**: ${base}${post.primaryTool.href}`,
      `- **Summary**: ${post.metaDescriptionEn}`,
      '',
    ]),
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
 * Machine-readable JSON catalog (`ai-catalog.json`, v2.0) exposing the entire Entity Graph,
 * verified quick answers, Pillar-Cluster taxonomy, coverage statistics, and all 175+ canonical routes
 * for AI agents, retrieval engines (AIO/GEO/AEO), and SEO audit pipelines.
 */
export function buildAiCatalogJson(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const allRoutes = getAllIndexableRoutes();
  const spokesByPillar = getAllSpokesByPillar();
  const coverage = computeTopicalCoverage(allRoutes.map((r) => getRoutePath(r)));

  const payload = {
    schemaVersion: '2.0',
    generatedISO: new Date().toISOString().slice(0, 10),
    site: {
      name: 'ShalaSahayak',
      alternateName: 'शाला सहायक',
      origin: base,
      languages: ['en-IN', 'hi-IN'],
      region: 'Rajasthan, India',
      privacyModel: '100% client-side browser computation (zero PII server uploads)',
      description:
        'Independent bilingual utility portal for Rajasthan Government teachers, school heads, PEEOs, DDOs, and state employees.',
    },
    entityGraph: {
      organizationId: `${base}/#organization`,
      websiteId: `${base}/#website`,
      aboutPage: `${base}${getLegalHref('about')}`,
      publishingPrinciples: `${base}${getLegalHref('disclaimer')}`,
      correctionsPolicy: `${base}${getLegalHref('contact')}`,
      statutoryAuthorities: [
        'Finance Department (Rules Division), Government of Rajasthan',
        'Directorate of Secondary Education, Bikaner (Rajasthan)',
        'Treasury & Accounts Department — IFMS 3.0 Rajasthan',
        'ShalaDarpan Portal — School Education Rajasthan',
        'Board of Secondary Education, Rajasthan (RBSE Ajmer)',
        'Mid-Day Meal Commissionerate, Rajasthan (PM POSHAN)',
        'Rajasthan Service Rules (RSR) 1951',
      ],
    },
    discovery: {
      topicalMap: `${base}${getTopicalMapHref()}`,
      clusterMap: `${base}${getClusterMapHref()}`,
      sitemap: `${base}/sitemap.xml`,
      sitemapIndex: `${base}/sitemap_index.xml`,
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
    verifiedQuickAnswers: VERIFIED_RAJASTHAN_FACTS.map((f) => ({
      id: f.id,
      topic: f.topic,
      question: f.question,
      answer: f.answer,
      authority: f.authority,
      canonicalUrl: `${base}${f.routePath}`,
    })),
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
    routes: allRoutes.map((route) => {
      const routePath = getRoutePath(route);
      const rich = getPageRichContent(route);
      return {
        url: `${base}${routePath}`,
        kind: route.kind,
        title: rich.seoTitle.en,
        description: rich.seoDescription.en,
        directAnswer: buildDirectAnswerText(rich, 'en'),
        schemaType: rich.schemaType,
        faqCount: rich.faqs.length,
        updatedISO: rich.updatedISO,
      };
    }),
  };

  return JSON.stringify(payload, null, 2);
}
