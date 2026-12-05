import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {getPageRichContent, getRouteBreadcrumb} from './src/data/pageSeoContent';
import {getRoutePath, type AppRoute} from './src/utils/routes';
import {
  DEFAULT_SITE_ORIGIN,
  buildLlmsTxt,
  buildRobotsTxt,
  buildRssXml,
  buildSitemapXml,
  getAllIndexableRoutes,
} from './src/utils/siteManifest';

const SITE_ORIGIN = DEFAULT_SITE_ORIGIN;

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
    /<link\s+rel="alternate"\s+hreflang="en-IN"[\s\S]*?\/>/i,
    `<link rel="alternate" hreflang="en-IN" href="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="hi-IN"[\s\S]*?\/>/i,
    `<link rel="alternate" hreflang="hi-IN" href="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="x-default"[\s\S]*?\/>/i,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}" />`,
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
      : rich.schemaType === 'Dataset'
        ? {
            '@context': 'https://schema.org',
            '@type': 'Dataset',
            name: title,
            url: canonicalUrl,
            dateModified: rich.updatedISO,
            inLanguage: ['en-IN', 'hi-IN'],
            description,
            isAccessibleForFree: true,
            creator: {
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
            /^\/([a-z0-9-]+|circular\/[a-z0-9-]+|guide\/[a-z0-9-]+|utility\/[a-z0-9-]+)\.html$/i.test(pathname)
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
      const allRoutes = getAllIndexableRoutes();

      for (const route of allRoutes) {
        const routePath = getRoutePath(route);
        const renderedHtml = buildStaticHtmlForRoute(templateHtml, route);

        if (routePath === '/') {
          fs.writeFileSync(indexHtmlPath, renderedHtml, 'utf-8');
        } else {
          const relativeFile = routePath.replace(/^\//, '');
          const outPath = path.join(distDir, relativeFile);
          fs.mkdirSync(path.dirname(outPath), {recursive: true});
          fs.writeFileSync(outPath, renderedHtml, 'utf-8');
        }
      }

      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemapXml(SITE_ORIGIN), 'utf-8');
      fs.writeFileSync(path.join(distDir, 'robots.txt'), buildRobotsTxt(SITE_ORIGIN), 'utf-8');
      fs.writeFileSync(path.join(distDir, 'rss.xml'), buildRssXml(SITE_ORIGIN), 'utf-8');
      fs.writeFileSync(path.join(distDir, 'llms.txt'), buildLlmsTxt(SITE_ORIGIN), 'utf-8');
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
