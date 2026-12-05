import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { SUITE_TOOLS } from '../data/employeeSuiteCatalog';
import { getPageRichContent } from '../data/pageSeoContent';
import type { CalculatorId, LegalSectionId, SubdomainId, WorkspaceToolId } from '../types/portal';
import {
  CALCULATOR_PATHS,
  LEGAL_PATHS,
  SUBDOMAIN_PATHS,
  WORKSPACE_PATHS,
  getRoutePath,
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
 * Any future subdomain, workspace, calculator, circular, guide, or legal route added to
 * routes.ts or circularsAndGuides.ts is automatically discovered and indexed everywhere
 * (static .html build, sitemap.xml, robots.txt, rss.xml, llms.txt, and IndexNow).
 */
export function getAllIndexableRoutes(): AppRoute[] {
  const routes: AppRoute[] = [{ kind: 'hub' }];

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
        : route.kind === 'subdomain'
          ? '0.9'
          : route.kind === 'workspace' || route.kind === 'calculator' || route.kind === 'suite-tool'
            ? '0.85'
            : route.kind === 'guide' || route.kind === 'circular'
              ? '0.8'
              : '0.5';
    const changefreq =
      route.kind === 'hub' || route.kind === 'subdomain' || route.kind === 'circular'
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
    '# ShalaSahayak — Open Indexing for Google, Bing, Yahoo, DuckDuckGo & AI Search',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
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
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildRssXml(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const routes = getAllIndexableRoutes().filter(
    (r) =>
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
    const pubDate = new Date(`${rich.updatedISO || '2026-12-04'}T00:00:00Z`).toUTCString();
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
    '    <title>ShalaSahayak — Rajasthan School Portals, Tools, Circulars &amp; Guides</title>',
    `    <link>${escapeXml(`${base}/`)}</link>`,
    `    <atom:link href="${escapeXml(`${base}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    '    <description>Latest Rajasthan Education Department calculators, PDF tools, circulars, and bilingual guides for teachers, school heads, and PEEOs.</description>',
    '    <language>en-in</language>',
    `    <lastBuildDate>${escapeXml(buildDate)}</lastBuildDate>`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

export function buildLlmsTxt(origin = DEFAULT_SITE_ORIGIN): string {
  const base = origin.replace(/\/+$/, '');
  const routes = getAllIndexableRoutes();
  const lines = [
    '# ShalaSahayak (शाला सहायक)',
    '',
    '> Independent bilingual (English & Hindi) utility portal for Rajasthan Education Department teachers, school heads, PEEOs, and staff.',
    '',
    `Sitemap: ${base}/sitemap.xml`,
    `RSS Feed: ${base}/rss.xml`,
    '',
    '## All Indexable Pages',
    '',
    ...routes.map((route) => {
      const routePath = getRoutePath(route);
      const rich = getPageRichContent(route);
      return `- [${rich.seoTitle.en}](${base}${routePath}): ${rich.seoDescription.en}`;
    }),
    '',
  ];
  return lines.join('\n');
}
