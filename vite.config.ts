import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {COMPARISON_PAGES, getComparisonBySlug} from './src/data/comparisons';
import {getPageRichContent, getRouteBreadcrumb} from './src/data/pageSeoContent';
import {
  getClusterSpokesForPillar,
  getInternalLinkContextForRoute,
  PILLAR_TOPICS,
} from './src/data/topicalMap';
import {
  getClusterMapHref,
  getComparisonHref,
  getPillarHref,
  getRoutePath,
  getTopicalMapHref,
  type AppRoute,
} from './src/utils/routes';
import {
  DEFAULT_SITE_ORIGIN,
  INDEXNOW_HOSTED_KEYS,
  buildAiCatalogJson,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildRssXml,
  buildSitemapIndexXml,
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
  const linkCtx = getInternalLinkContextForRoute(route, 6);

  const title = rich.seoTitle.en;
  const description = rich.seoDescription.en;
  const ogType = rich.schemaType === 'Article' ? 'article' : 'website';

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
    /<meta\s+property="og:type"[\s\S]*?\/>/i,
    `<meta property="og:type" content="${ogType}" />`,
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
    /<meta\s+property="og:image:alt"[\s\S]*?\/>/i,
    `<meta property="og:image:alt" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"[\s\S]*?\/>/i,
    `<meta name="twitter:image:alt" content="${escapeHtml(title)}" />`,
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

  const wordCount = [
    rich.blogHeadline.en,
    ...rich.overviewParagraphs.en,
    ...rich.steps.flatMap((s) => [s.heading.en, s.body.en]),
    ...rich.faqs.flatMap((f) => [f.question.en, f.answer.en]),
    ...rich.rulesAndNotes.en,
  ]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const pageSchema =
    rich.schemaType === 'WebApplication'
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: title,
          url: canonicalUrl,
          dateModified: rich.updatedISO,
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
            datePublished: rich.updatedISO,
            dateModified: rich.updatedISO,
            wordCount,
            inLanguage: ['en-IN', 'hi-IN'],
            description,
            author: {
              '@type': 'Organization',
              name: 'ShalaSahayak Editorial & Rajasthan Education Desk',
              url: `${SITE_ORIGIN}/`,
            },
            reviewedBy: {
              '@type': 'Organization',
              name: 'ShalaSahayak Rajasthan Education & Payroll Review Desk',
              url: `${SITE_ORIGIN}/`,
            },
            publisher: {
              '@type': 'Organization',
              name: 'ShalaSahayak',
              url: `${SITE_ORIGIN}/`,
            },
          };

  const extraHeadTags: string[] = [
    `<meta property="article:section" content="${escapeHtml(linkCtx.pillar.shortTitle.en)}" />`,
    `<meta property="article:modified_time" content="${escapeHtml(rich.updatedISO)}T00:00:00+05:30" />`,
    `<script type="application/ld+json" id="ld-page-schema">${safeJsonLd(pageSchema)}</script>`,
  ];

  // Emit ItemList JSON-LD for Pillar Pages, Topical Map Hub, and Semantic Cluster Map
  if (route.kind === 'pillar') {
    const spokes = getClusterSpokesForPillar(route.slug);
    const itemListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: title,
      numberOfItems: spokes.length,
      itemListElement: spokes.map((spoke, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: spoke.title.en,
        url: `${SITE_ORIGIN}${spoke.href}`,
        description: spoke.description.en,
      })),
    };
    extraHeadTags.push(
      `<script type="application/ld+json" id="ld-itemlist">${safeJsonLd(itemListSchema)}</script>`,
    );
  } else if (route.kind === 'topical-map') {
    const itemListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: title,
      numberOfItems: PILLAR_TOPICS.length,
      itemListElement: PILLAR_TOPICS.map((pillar, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: pillar.title.en,
        url: `${SITE_ORIGIN}${getPillarHref(pillar.slug)}`,
        description: pillar.heroSummary.en,
      })),
    };
    extraHeadTags.push(
      `<script type="application/ld+json" id="ld-itemlist">${safeJsonLd(itemListSchema)}</script>`,
    );
  } else if (route.kind === 'cluster-map') {
    const combinedItems = [
      ...PILLAR_TOPICS.map((pillar) => ({
        name: pillar.title.en,
        url: `${SITE_ORIGIN}${getPillarHref(pillar.slug)}`,
        description: pillar.heroSummary.en,
      })),
      ...COMPARISON_PAGES.map((comp) => ({
        name: comp.title.en,
        url: `${SITE_ORIGIN}${getComparisonHref(comp.slug)}`,
        description: comp.seoDescription.en,
      })),
    ];
    const itemListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: title,
      numberOfItems: combinedItems.length,
      itemListElement: combinedItems.map((entry, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: entry.name,
        url: entry.url,
        description: entry.description,
      })),
    };
    extraHeadTags.push(
      `<script type="application/ld+json" id="ld-itemlist">${safeJsonLd(itemListSchema)}</script>`,
    );
  } else if (route.kind === 'comparison') {
    const comp = getComparisonBySlug(route.slug);
    const productRatingSchema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: comp.title.en,
      description: comp.seoDescription.en,
      url: canonicalUrl,
      brand: {
        '@type': 'Brand',
        name: 'ShalaSahayak',
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: comp.aggregateRating.ratingValue,
        bestRating: '5',
        worstRating: '1',
        reviewCount: comp.aggregateRating.reviewCount,
      },
    };
    extraHeadTags.push(
      `<script type="application/ld+json" id="ld-product-rating">${safeJsonLd(productRatingSchema)}</script>`,
    );
  }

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
    extraHeadTags.push(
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
    extraHeadTags.push(
      `<script type="application/ld+json" id="ld-howto">${safeJsonLd(howToSchema)}</script>`,
    );
  }

  html = html.replace('</head>', `    ${extraHeadTags.join('\n    ')}\n  </head>`);

  const pillarClusterLinksHtml =
    route.kind === 'pillar'
      ? [
          '<h2>All Cluster Pages in This Pillar</h2>',
          '<ul>',
          ...getClusterSpokesForPillar(route.slug).map(
            (s) => `<li><a href="${escapeHtml(s.href)}">${escapeHtml(s.title.en)}</a> — ${escapeHtml(s.description.en)}</li>`,
          ),
          '</ul>',
        ]
      : route.kind === 'topical-map' || route.kind === 'cluster-map'
        ? [
            '<h2>All 7 Authority Pillars &amp; Comparison Guides</h2>',
            '<ul>',
            ...PILLAR_TOPICS.map(
              (p) =>
                `<li><a href="${escapeHtml(getPillarHref(p.slug))}">${escapeHtml(p.title.en)}</a></li>`,
            ),
            ...COMPARISON_PAGES.map(
              (c) =>
                `<li><a href="${escapeHtml(getComparisonHref(c.slug))}">${escapeHtml(c.title.en)}</a></li>`,
            ),
            '</ul>',
          ]
        : [
            `<h2>Parent Pillar &amp; Sibling Cluster Links (${escapeHtml(linkCtx.pillar.shortTitle.en)})</h2>`,
            `<p>Parent Pillar: <a href="${escapeHtml(linkCtx.pillarHref)}">${escapeHtml(linkCtx.pillar.title.en)}</a> | <a href="${escapeHtml(getTopicalMapHref())}">Full Topical Map</a> | <a href="${escapeHtml(getClusterMapHref())}">Interactive Cluster Map</a></p>`,
            '<ul>',
            ...linkCtx.siblings.map(
              (s) => `<li><a href="${escapeHtml(s.href)}">${escapeHtml(s.title.en)}</a></li>`,
            ),
            '</ul>',
          ];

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
    ...pillarClusterLinksHtml,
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

function sendDiscoveryResponse(
  method: string | undefined,
  res: {
    statusCode: number;
    setHeader: (name: string, value: string | number) => void;
    end: (chunk?: string) => void;
  },
  contentType: string,
  body: string,
): void {
  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('Content-Length', Buffer.byteLength(body, 'utf-8'));
  res.end(method === 'HEAD' ? undefined : body);
}

function handleDiscoveryEndpoint(
  req: { method?: string; url?: string },
  res: {
    statusCode: number;
    setHeader: (name: string, value: string | number) => void;
    end: (chunk?: string) => void;
  },
): boolean {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !req.url) return false;
  const [pathname] = req.url.split('?');

  if (pathname === '/sitemap.xml') {
    sendDiscoveryResponse(req.method, res, 'application/xml; charset=utf-8', buildSitemapXml(SITE_ORIGIN));
    return true;
  }
  if (pathname === '/sitemap_index.xml') {
    sendDiscoveryResponse(req.method, res, 'application/xml; charset=utf-8', buildSitemapIndexXml(SITE_ORIGIN));
    return true;
  }
  if (pathname === '/rss.xml') {
    sendDiscoveryResponse(req.method, res, 'application/rss+xml; charset=utf-8', buildRssXml(SITE_ORIGIN));
    return true;
  }
  if (pathname === '/robots.txt') {
    sendDiscoveryResponse(req.method, res, 'text/plain; charset=utf-8', buildRobotsTxt(SITE_ORIGIN));
    return true;
  }
  if (pathname === '/llms.txt') {
    sendDiscoveryResponse(req.method, res, 'text/plain; charset=utf-8', buildLlmsTxt(SITE_ORIGIN));
    return true;
  }
  if (pathname === '/llms-full.txt') {
    sendDiscoveryResponse(req.method, res, 'text/plain; charset=utf-8', buildLlmsFullTxt(SITE_ORIGIN));
    return true;
  }
  if (pathname === '/ai-catalog.json') {
    sendDiscoveryResponse(req.method, res, 'application/json; charset=utf-8', buildAiCatalogJson(SITE_ORIGIN));
    return true;
  }
  for (const keyToken of INDEXNOW_HOSTED_KEYS) {
    if (pathname === `/${keyToken}.txt`) {
      sendDiscoveryResponse(req.method, res, 'text/plain; charset=utf-8', keyToken);
      return true;
    }
  }
  if (pathname && /^\/.*\.xml$/i.test(pathname)) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end(req.method === 'HEAD' ? undefined : 'XML resource not found');
    return true;
  }

  return false;
}

function shalasahayakStaticHtmlPlugin(): Plugin {
  return {
    name: 'shalasahayak-static-html-pages',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (handleDiscoveryEndpoint(req, res)) return;

        if (req.method === 'GET' && req.url) {
          const [pathname, query] = req.url.split('?');
          if (
            pathname &&
            pathname !== '/index.html' &&
            /^\/([a-z0-9-]+|pillar\/[a-z0-9-]+|compare\/[a-z0-9-]+|circular\/[a-z0-9-]+|guide\/[a-z0-9-]+|utility\/[a-z0-9-]+)\.html$/i.test(pathname)
          ) {
            req.url = query ? `/index.html?${query}` : '/index.html';
          }
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (handleDiscoveryEndpoint(req, res)) return;
        next();
      });
    },
    closeBundle(error?: Error): void {
      if (error) return;
      const distDir = path.resolve(__dirname, 'dist');
      const publicDir = path.resolve(__dirname, 'public');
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

      const generatedFiles: Record<string, string> = {
        'sitemap.xml': buildSitemapXml(SITE_ORIGIN),
        'sitemap_index.xml': buildSitemapIndexXml(SITE_ORIGIN),
        'robots.txt': buildRobotsTxt(SITE_ORIGIN),
        'rss.xml': buildRssXml(SITE_ORIGIN),
        'llms.txt': buildLlmsTxt(SITE_ORIGIN),
        'llms-full.txt': buildLlmsFullTxt(SITE_ORIGIN),
        'ai-catalog.json': buildAiCatalogJson(SITE_ORIGIN),
      };
      for (const keyToken of INDEXNOW_HOSTED_KEYS) {
        generatedFiles[`${keyToken}.txt`] = keyToken;
      }

      for (const [fileName, content] of Object.entries(generatedFiles)) {
        fs.writeFileSync(path.join(distDir, fileName), content, 'utf-8');
        if (fs.existsSync(publicDir)) {
          fs.writeFileSync(path.join(publicDir, fileName), content, 'utf-8');
        }
      }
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
