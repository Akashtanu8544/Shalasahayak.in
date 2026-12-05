import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {CIRCULARS, GUIDES} from './src/data/circularsAndGuides';
import {getPageRichContent, getRouteBreadcrumb} from './src/data/pageSeoContent';
import type {CalculatorId, LegalSectionId, SubdomainId, WorkspaceToolId} from './src/types/portal';
import {
  CALCULATOR_PATHS,
  LEGAL_PATHS,
  SUBDOMAIN_PATHS,
  WORKSPACE_PATHS,
  getRoutePath,
  type AppRoute,
} from './src/utils/routes';

const SITE_ORIGIN = 'https://shalasahayak.in';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonLd(payload: unknown): string {
  return JSON.stringify(payload).replace(/<\/script>/gi, '<\\/script>');
}

function getAllRoutes(): AppRoute[] {
  const routes: AppRoute[] = [{kind: 'hub'}];

  for (const id of Object.keys(SUBDOMAIN_PATHS) as SubdomainId[]) {
    if (id !== 'main') {
      routes.push({kind: 'subdomain', id});
    }
  }
  for (const id of Object.keys(WORKSPACE_PATHS) as WorkspaceToolId[]) {
    routes.push({kind: 'workspace', id});
  }
  for (const id of Object.keys(CALCULATOR_PATHS) as CalculatorId[]) {
    routes.push({kind: 'calculator', id});
  }
  for (const circular of CIRCULARS) {
    routes.push({kind: 'circular', id: circular.id});
  }
  for (const guide of GUIDES) {
    routes.push({kind: 'guide', slug: guide.slug});
  }
  for (const id of Object.keys(LEGAL_PATHS) as LegalSectionId[]) {
    routes.push({kind: 'legal', id});
  }

  return routes;
}

function buildStaticHtmlForRoute(templateHtml: string, route: AppRoute): string {
  const routePath = getRoutePath(route);
  const canonicalUrl = `${SITE_ORIGIN}${routePath}`;
  const rich = getPageRichContent(route);
  const crumbs = getRouteBreadcrumb(route, 'en');

  const title = rich.seoTitle.en;
  const description = rich.seoDescription.en;

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: c.name,
      item: `${SITE_ORIGIN}${c.path}`,
    })),
  };

  html = html.replace(
    /<script type="application\/ld\+json" id="ld-breadcrumb">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json" id="ld-breadcrumb">${safeJsonLd(breadcrumbSchema)}</script>`,
  );

  const pageSchema =
    rich.schemaType === 'WebApplication'
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: title,
          url: canonicalUrl,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'All',
          inLanguage: ['en-IN', 'hi-IN'],
          description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'INR',
          },
          publisher: {
            '@type': 'Organization',
            name: 'ShalaSahayak',
            url: `${SITE_ORIGIN}/`,
          },
        }
      : {
          '@context': 'https://schema.org',
          '@type': rich.schemaType,
          headline: title,
          name: title,
          url: canonicalUrl,
          dateModified: rich.updatedISO,
          inLanguage: ['en-IN', 'hi-IN'],
          description,
          publisher: {
            '@type': 'Organization',
            name: 'ShalaSahayak',
            url: `${SITE_ORIGIN}/`,
          },
        };

  const extraSchemas: string[] = [
    `<script type="application/ld+json" id="ld-page-schema">${safeJsonLd(pageSchema)}</script>`,
  ];

  if (rich.faqs.length > 0) {
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: rich.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question.en,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer.en,
        },
      })),
    };
    extraSchemas.push(
      `<script type="application/ld+json" id="ld-faq">${safeJsonLd(faqSchema)}</script>`,
    );
  }

  if (rich.steps.length > 0) {
    const howToSchema = {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: rich.blogHeadline.en,
      description,
      step: rich.steps.map((step, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: step.heading.en,
        text: step.body.en,
      })),
    };
    extraSchemas.push(
      `<script type="application/ld+json" id="ld-howto">${safeJsonLd(howToSchema)}</script>`,
    );
  }

  html = html.replace('</head>', `    ${extraSchemas.join('\n    ')}\n  </head>`);

  const noscriptBody = [
    '<noscript>',
    '<main style="max-width:860px;margin:2rem auto;padding:1.5rem;font-family:sans-serif;line-height:1.6;">',
    `<nav aria-label="Breadcrumb">${crumbs
      .map((c) => `<a href="${escapeHtml(c.path || '/')}">${escapeHtml(c.name)}</a>`)
      .join(' / ')}</nav>`,
    `<h1>${escapeHtml(rich.blogHeadline.en)} — ${escapeHtml(rich.blogHeadline.hi)}</h1>`,
    `<p>${escapeHtml(description)}</p>`,
    ...rich.overviewParagraphs.en.map((p) => `<p>${escapeHtml(p)}</p>`),
    ...rich.overviewParagraphs.hi.map((p) => `<p lang="hi">${escapeHtml(p)}</p>`),
    '<h2>Step-by-Step Guide</h2>',
    '<ol>',
    ...rich.steps.map(
      (s) =>
        `<li><strong>${escapeHtml(s.heading.en)}</strong>: ${escapeHtml(s.body.en)}</li>`,
    ),
    '</ol>',
    '<h2>Frequently Asked Questions</h2>',
    '<dl>',
    ...rich.faqs.map(
      (f) => `<dt><strong>${escapeHtml(f.question.en)}</strong></dt><dd>${escapeHtml(f.answer.en)}</dd>`,
    ),
    '</dl>',
    '<h2>Related ShalaSahayak Tools &amp; Pages</h2>',
    '<ul>',
    ...rich.relatedLinks.map(
      (link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label.en)}</a></li>`,
    ),
    '</ul>',
    '</main>',
    '</noscript>',
  ].join('\n');

  html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${noscriptBody}`);
  return html;
}

function shalasahayakStaticHtmlPlugin(): Plugin {
  return {
    name: 'shalasahayak-static-html-pages',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.method === 'GET' && req.url) {
          const [pathname, query] = req.url.split('?');
          if (
            pathname &&
            pathname !== '/index.html' &&
            /^\/([a-z0-9-]+|circular\/[a-z0-9-]+|guide\/[a-z0-9-]+)\.html$/i.test(pathname)
          ) {
            req.url = query ? `/index.html?${query}` : '/index.html';
          }
        }
        next();
      });
    },
    closeBundle(error?: Error): void {
      if (error) return;
      const distDir = path.resolve(__dirname, 'dist');
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;

      const templateHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
      const allRoutes = getAllRoutes();
      const sitemapUrls: string[] = [];
      const todayISO = new Date().toISOString().slice(0, 10);

      for (const route of allRoutes) {
        const routePath = getRoutePath(route);
        const rich = getPageRichContent(route);
        const renderedHtml = buildStaticHtmlForRoute(templateHtml, route);

        if (routePath === '/') {
          fs.writeFileSync(indexHtmlPath, renderedHtml, 'utf-8');
        } else {
          const relativeFile = routePath.replace(/^\//, '');
          const outPath = path.join(distDir, relativeFile);
          fs.mkdirSync(path.dirname(outPath), {recursive: true});
          fs.writeFileSync(outPath, renderedHtml, 'utf-8');
        }

        const priority =
          route.kind === 'hub'
            ? '1.0'
            : route.kind === 'subdomain'
              ? '0.9'
              : route.kind === 'workspace' || route.kind === 'calculator'
                ? '0.85'
                : route.kind === 'guide' || route.kind === 'circular'
                  ? '0.8'
                  : '0.5';
        const changefreq =
          route.kind === 'hub' || route.kind === 'subdomain' || route.kind === 'circular'
            ? 'weekly'
            : 'monthly';

        sitemapUrls.push(
          [
            '  <url>',
            `    <loc>${escapeHtml(`${SITE_ORIGIN}${routePath}`)}</loc>`,
            `    <lastmod>${escapeHtml(rich.updatedISO || todayISO)}</lastmod>`,
            `    <changefreq>${changefreq}</changefreq>`,
            `    <priority>${priority}</priority>`,
            '  </url>',
          ].join('\n'),
        );
      }

      const sitemapXml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...sitemapUrls,
        '</urlset>',
        '',
      ].join('\n');
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

      const robotsTxt = [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
        '',
      ].join('\n');
      fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      shalasahayakStaticHtmlPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
