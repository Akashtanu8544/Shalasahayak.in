import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  getBlogCategoryMeta,
  getBlogPostBySlug,
  getBlogPostsForToolPath,
} from './src/data/blogPosts';
import {CIRCULARS, GUIDES} from './src/data/circularsAndGuides';
import {COMPARISON_PAGES, getComparisonBySlug} from './src/data/comparisons';
import {
  SHALADARPAN_SERVER_LINKS,
  STANDALONE_PORTALS_LIST,
} from './src/data/portalLinks';
import {
  getPortalGuideBySlug,
  getPortalPageHref,
  PORTAL_GUIDE_PAGES,
} from './src/data/portalPages';
import {buildDirectAnswerText, getPageRichContent, getRouteBreadcrumb} from './src/data/pageSeoContent';
import {getSsrReferenceTableForRoute} from './src/data/ssrReferenceTables';
import {
  getClusterSpokesForPillar,
  getInternalLinkContextForRoute,
  PILLAR_TOPICS,
} from './src/data/topicalMap';
import {UNIQUE_OFFICIAL_FORM_SEO} from './src/data/officialFormSeoUnique';
import {getClusterKeywordsForPath} from './src/data/seoKeywordGraph';
import {mergeRouteKeywords} from './src/data/trendingKeywords';
import type {LegalSectionId} from './src/types/portal';
import {
  getClusterMapHref,
  getComparisonHref,
  getLegacyHtmlRedirectTarget,
  getLegalHref,
  getLocalizedPath,
  getPillarHref,
  getRoutePath,
  getTopicalMapHref,
  getWorkspaceHref,
  isKnownIndexablePath,
  isNoindexRoute,
  NOINDEX_SUITE_SLUGS,
  type AppRoute,
} from './src/utils/routes';
import {
  BRAND_LOGO_PATH,
  DEFAULT_SITE_ORIGIN,
  INDEXNOW_HOSTED_KEYS,
  OG_IMAGE_PATH,
  buildAdsTxt,
  buildAiCatalogJson,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildRssXml,
  buildSitemapIndexXml,
  buildSitemapXml,
  getAllIndexableRoutes,
} from './src/utils/siteManifest';
import {
  buildToolInfographicSvg,
  getInfographicPath,
  getInfographicSlug,
  isStandaloneToolRoute,
} from './src/utils/toolInfographics';

const SITE_ORIGIN = DEFAULT_SITE_ORIGIN;
const ORG_ID = `${SITE_ORIGIN}/#organization`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const OG_IMAGE_URL = `${SITE_ORIGIN}${OG_IMAGE_PATH}`;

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

const LEGAL_SCHEMA_META: Record<
  LegalSectionId,
  {entities: string[]; keywords: string[]; audience: string}
> = {
  about: {
    entities: ['ShalaSahayak Editorial Desk', 'Rajasthan Education Utilities', 'Browser-Local Privacy'],
    keywords: ['about shalasahayak', 'editorial policy', 'rajasthan education tools'],
    audience: 'Rajasthan teachers, school principals, PEEOs, DDOs, and website visitors',
  },
  privacy: {
    entities: ['ShalaSahayak Privacy Policy', 'Client-Side Browser Processing', 'Google AdSense Cookie Disclosure'],
    keywords: ['privacy policy', 'google adsense cookies', 'zero upload browser privacy'],
    audience: 'ShalaSahayak visitors, educators, and privacy reviewers',
  },
  terms: {
    entities: ['ShalaSahayak Terms of Use', 'Educational Fair Use Policy', 'Official Circular Verification'],
    keywords: ['terms of use', 'educational reference policy', 'shalasahayak terms'],
    audience: 'ShalaSahayak users, school heads, and DDOs',
  },
  disclaimer: {
    entities: ['Independent Platform Disclaimer', 'Non-Affiliation Notice', 'Official Rajasthan Portals'],
    keywords: ['disclaimer', 'independent educational portal', 'shalasahayak disclaimer'],
    audience: 'ShalaSahayak visitors and Rajasthan Government employees',
  },
  contact: {
    entities: ['ShalaSahayak Editorial Support Desk', 'Corrections Policy', 'Educator Feedback'],
    keywords: ['contact shalasahayak', 'editorial corrections', 'support@shalasahayak.in'],
    audience: 'Rajasthan teachers, Principals, PEEOs, and partner inquiries',
  },
};

function stripHtmlWordCount(htmlFragment: string): number {
  const articleMatch = htmlFragment.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = htmlFragment.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const scope = articleMatch ? articleMatch[1] : mainMatch ? mainMatch[1] : htmlFragment;
  return scope
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, ' ')
    .replace(
      /<section\b[^>]*aria-label="(?:More Editorial Guides|Related Interactive Tools|Related ShalaSahayak Tools|Parent Pillar and Sibling Cluster Links|Supporting Rule Guides and Walkthroughs)"[^>]*>[\s\S]*?<\/section>/gi,
      ' ',
    )
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function resolveWorkflowDiagram(
  route: AppRoute,
  pillarSlug?: string,
): {src: string; alt: string} {
  const routePath = getRoutePath(route);
  if (
    pillarSlug === 'shaladarpan-udise-digital-school-tools' ||
    /krutidev|pdf-utility|photo-signature|qr-code|digital|shaladarpan|udise/i.test(routePath)
  ) {
    return {
      src: '/assets/preview-digital.svg',
      alt: 'ShalaSahayak digital font, PDF, and ShalaDarpan utility workflow diagram',
    };
  }
  if (
    pillarSlug === 'shivira-panchang-academic-calendar' ||
    pillarSlug === 'rbse-board-local-exam-management' ||
    /shivira|exam|seating|cce|marksheet|rte-admission/i.test(routePath)
  ) {
    return {
      src: '/assets/preview-shivira.svg',
      alt: 'ShalaSahayak Shivira Panchang 2026-27 and RBSE exam planning workflow diagram',
    };
  }
  if (
    pillarSlug === 'peeo-principal-school-administration' ||
    pillarSlug === 'student-welfare-mdm-schemes-rsr-rules' ||
    /peeo|timetable|tc-bonafide|mdm|samagra|school|rsr/i.test(routePath)
  ) {
    return {
      src: '/assets/preview-school.svg',
      alt: 'ShalaSahayak PEEO, Principal, and Rajasthan school administration workflow diagram',
    };
  }
  return {
    src: '/assets/preview-payroll.svg',
    alt: 'ShalaSahayak Rajasthan 7th/8th CPC salary, DA arrear 60% to 63%, and IFMS 3.0 audit workflow diagram',
  };
}

let cachedInfographicMap: Map<string, string> | null = null;

function buildInfographicSvgForRoute(route: AppRoute): {slug: string; svg: string} {
  const routePath = getRoutePath(route);
  const slug = getInfographicSlug(routePath);
  const rich = getPageRichContent(route);
  const linkCtx = getInternalLinkContextForRoute(route, 4);
  const uniqueFormKeywords =
    route.kind === 'workspace' && UNIQUE_OFFICIAL_FORM_SEO[route.id]
      ? UNIQUE_OFFICIAL_FORM_SEO[route.id].keywords
      : [];
  const keywords = mergeRouteKeywords(
    routePath,
    [...uniqueFormKeywords, ...getClusterKeywordsForPath(routePath)],
    linkCtx?.pillar.primaryKeywords ?? ['Rajasthan Teacher Utility', 'ShalaSahayak'],
    8,
  );
  const categoryLabelEn =
    route.kind === 'calculator'
      ? 'Interactive Calculator'
      : route.kind === 'workspace' && route.id.startsWith('form-')
        ? 'Official Format Maker'
        : linkCtx?.pillar.shortTitle.en || 'School Utility Tool';
  const categoryLabelHi =
    route.kind === 'calculator'
      ? 'कैलकुलेटर टूल'
      : route.kind === 'workspace' && route.id.startsWith('form-')
        ? 'सरकारी प्रपत्र'
        : linkCtx?.pillar.shortTitle.hi || 'स्कूल यूटिलिटी टूल';
  const svg = buildToolInfographicSvg({
    routePath,
    titleEn: rich.blogHeadline.en,
    titleHi: rich.blogHeadline.hi,
    subtitleEn: buildDirectAnswerText(rich, 'en'),
    categoryLabelEn,
    categoryLabelHi,
    keywords,
    logoDataUri: getBrandLogoDataUri(),
  });
  return {slug, svg};
}

let cachedBrandLogoDataUri: string | undefined;
function getBrandLogoDataUri(): string | undefined {
  if (cachedBrandLogoDataUri !== undefined) return cachedBrandLogoDataUri || undefined;
  try {
    const logoFile = path.resolve(process.cwd(), 'public/assets/aistudio/images_ed79f2c5.jpeg');
    if (fs.existsSync(logoFile)) {
      cachedBrandLogoDataUri = `data:image/jpeg;base64,${fs.readFileSync(logoFile).toString('base64')}`;
      return cachedBrandLogoDataUri;
    }
  } catch {
    // Fallback to absolute URL inside SVG generator
  }
  cachedBrandLogoDataUri = '';
  return undefined;
}

function getInfographicMap(): Map<string, string> {
  if (cachedInfographicMap) return cachedInfographicMap;
  const map = new Map<string, string>();
  for (const route of getAllIndexableRoutes()) {
    if (!isStandaloneToolRoute(route)) continue;
    const {slug, svg} = buildInfographicSvgForRoute(route);
    if (!map.has(slug)) {
      map.set(slug, svg);
    }
  }
  cachedInfographicMap = map;
  return map;
}

/**
 * Builds distinct, route-appropriate semantic HTML injected inside <div id="root">...</div>
 * at build time so search engines and AI crawlers see clean H1s, unique legal templates,
 * editorial author bylines, circular sources, full guide sections, and zero duplicate Quick Answer echoes.
 */
function localizeInternalHrefsForHindi(html: string): string {
  return html.replace(/href="(\/[^"]*)"/g, (full, rawHref: string) => {
    if (
      rawHref === '/hi' ||
      rawHref.startsWith('/hi/') ||
      rawHref === '/en' ||
      rawHref.startsWith('/en/') ||
      rawHref.startsWith('/assets/') ||
      rawHref.startsWith('/api/') ||
      rawHref.startsWith('/src/') ||
      /\.(xml|txt|json|webmanifest|pdf|png|jpe?g|webp|svg|ico|css|js)$/i.test(
        rawHref.split(/[?#]/)[0] || '',
      )
    ) {
      return full;
    }
    const [pathAndQuery, hash] = rawHref.split('#');
    const [onlyPath, query] = (pathAndQuery || '/').split('?');
    const localized = getLocalizedPath(onlyPath || '/', 'hi');
    const rebuilt = `${localized}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
    return `href="${rebuilt}"`;
  });
}

function buildPrerenderedRootHtml(
  route: AppRoute,
  crumbs: Array<{name: string; path: string}>,
  lang: 'en' | 'hi' = 'en',
): string {
  const isHi = lang === 'hi';
  const rich = getPageRichContent(route);
  const isLegal = route.kind === 'legal';
  const linkCtx = isLegal ? null : getInternalLinkContextForRoute(route, 6);
  const diagram = resolveWorkflowDiagram(route, linkCtx?.pillar.slug);
  const basePath = getRoutePath(route);
  const altLangPath = isHi ? getLocalizedPath(basePath, 'en') : getLocalizedPath(basePath, 'hi');
  const isToolPage = isStandaloneToolRoute(route);
  const diagramSrc = isToolPage ? getInfographicPath(basePath) : diagram.src;
  const diagramAlt = isToolPage
    ? `${rich.blogHeadline[lang]} — ShalaSahayak.in Visual Infographic (${isHi ? 'हिंदी व अंग्रेजी' : 'Bilingual EN/HI'})`
    : diagram.alt;
  const diagramW = isToolPage ? 1200 : 960;
  const diagramH = isToolPage ? 630 : 280;
  const diagramHtml = [
    '<figure style="margin:0 0 1.25rem;">',
    `<img src="${escapeHtml(diagramSrc)}" width="${diagramW}" height="${diagramH}" alt="${escapeHtml(diagramAlt)}" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:12px;border:1px solid #e2e8f0;" />`,
    '</figure>',
  ];

  const headerHtml = [
    '<header style="border-bottom:1px solid #d1d5db;padding-bottom:0.75rem;margin-bottom:1.25rem;display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;justify-content:space-between;">',
    `<a href="${isHi ? '/hi' : '/'}" style="display:inline-flex;align-items:center;gap:0.5rem;font-weight:700;font-size:1.1rem;color:#4338ca;text-decoration:none;"><img src="${BRAND_LOGO_PATH}" width="28" height="28" alt="ShalaSahayak" style="border-radius:6px;object-fit:contain;background:#fff;" /><span>ShalaSahayak.in (शाला सहायक)</span></a>`,
    `<nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:0.75rem;font-size:0.875rem;">` +
      `<a href="${escapeHtml(getWorkspaceHref('eighth-cpc'))}">${isHi ? '8वां वेतन कैलकुलेटर' : '8th CPC Calculator'}</a>` +
      `<a href="${escapeHtml(getWorkspaceHref('da-orders-ifms'))}">${isHi ? 'DA 60-63% व IFMS 3.0' : 'DA 60-63% &amp; IFMS 3.0'}</a>` +
      `<a href="${escapeHtml(getWorkspaceHref('service-forms-kit'))}">${isHi ? 'MACP व 9-18-27 प्रपत्र' : 'MACP &amp; 9-18-27 Forms'}</a>` +
      `<a href="${escapeHtml(getWorkspaceHref('timetable'))}">${isHi ? 'समय-सारणी' : 'Timetable Maker'}</a>` +
      `<a href="/blogs">${isHi ? 'ब्लॉग व नियम गाइड' : 'Blogs &amp; Rule Guides'}</a>` +
      `<a href="${escapeHtml(getWorkspaceHref('employee-suite'))}">${isHi ? '67+ कार्मिक टूल्स' : '67+ Employee Suite'}</a>` +
      `<a href="${escapeHtml(getTopicalMapHref())}">${isHi ? 'टॉपिकल मैप' : 'Topical Map'}</a>` +
      `<a href="${escapeHtml(altLangPath)}" data-lang-switch="true" style="font-weight:700;color:#4338ca;">${isHi ? 'English' : 'हिंदी'}</a>` +
      '</nav>',
    '</header>',
    `<nav aria-label="Breadcrumb" style="font-size:0.85rem;margin-bottom:1rem;">${crumbs
      .map((c) => `<a href="${escapeHtml(c.path || '/')}">${escapeHtml(c.name)}</a>`)
      .join(' / ')}</nav>`,
  ];

  let ssrVersion = '1.0.0.0.0';
  try {
    const versionJsonPath = path.resolve(__dirname, 'version.json');
    if (fs.existsSync(versionJsonPath)) {
      const parsed = JSON.parse(fs.readFileSync(versionJsonPath, 'utf-8')) as {version?: string};
      if (typeof parsed.version === 'string' && parsed.version.trim()) {
        ssrVersion = parsed.version.trim();
      }
    }
  } catch {
    // Keep fallback version
  }

  const footerHtml = [
    '<footer style="margin-top:2rem;border-top:1px solid #d1d5db;padding-top:1rem;font-size:0.85rem;">',
    `<p>${isHi ? 'शाला सहायक (ShalaSahayak.in) — राजस्थान के राजकीय शिक्षकों, प्रधानाचार्यों, PEEO और DDO के लिए स्वतंत्र द्विभाषी पोर्टल।' : 'ShalaSahayak.in — Independent bilingual utility portal for Rajasthan Government school teachers, Principals, PEEOs, and DDOs.'} ` +
      `<a href="${escapeHtml(getLegalHref('about'))}">${isHi ? 'हमारे बारे में' : 'About Us'}</a> · ` +
      `<a href="${escapeHtml(getLegalHref('privacy'))}">${isHi ? 'गोपनीयता नीति' : 'Privacy Policy'}</a> · ` +
      `<a href="${escapeHtml(getLegalHref('terms'))}">${isHi ? 'उपयोग की शर्तें' : 'Terms of Use'}</a> · ` +
      `<a href="${escapeHtml(getLegalHref('disclaimer'))}">${isHi ? 'अस्वीकरण' : 'Disclaimer'}</a> · ` +
      `<a href="${escapeHtml(getLegalHref('contact'))}">${isHi ? 'संपर्क करें' : 'Contact Us'}</a> · ` +
      `<span>v${escapeHtml(ssrVersion)}</span></p>`,
    '</footer>',
  ];

  const faqsHtml =
    rich.faqs.length > 0
      ? [
          `<section aria-label="${isHi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}">`,
          `<h2>${isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}</h2>`,
          ...rich.faqs.map(
            (f) =>
              `<div class="ss-faq-item"><h3>${escapeHtml(isHi ? f.question.hi : f.question.en)}</h3><p class="aeo-faq-answer">${escapeHtml(isHi ? f.answer.hi : f.answer.en)}</p></div>`,
          ),
          '</section>',
        ]
      : [];

  // 1. Dedicated Clean Legal / Policy Template (Zero Pillar-1 Salary Boilerplate, Zero Duplicate Quick Answer)
  if (isLegal) {
    const legalSectionsHtml = rich.steps.map((s, idx) => {
      const idAttr = route.id === 'about' && idx === 0 ? ' id="editorial-desk"' : '';
      return `<section${idAttr}><h2>${escapeHtml(s.heading[lang])}</h2><p>${escapeHtml(s.body[lang])}</p></section>`;
    });

    const legalNotesHtml =
      rich.rulesAndNotes[lang].length > 0
        ? [
            '<section aria-label="Policy and Contact Information">',
            `<h2>${isHi ? 'प्रमुख नीति व संपर्क विवरण' : 'Key Policy &amp; Contact Details'}</h2>`,
            '<ul>',
            ...rich.rulesAndNotes[lang].map((note) => `<li>${escapeHtml(note)}</li>`),
            '</ul>',
            '</section>',
          ]
        : [];

    const legalLinksHtml =
      rich.relatedLinks.length > 0
        ? [
            '<section aria-label="Trust and Policy Pages">',
            `<h2>${isHi ? 'नीति व संपादकीय पृष्ठ' : 'Policy &amp; Editorial Pages'}</h2>`,
            '<ul>',
            ...rich.relatedLinks.map(
              (link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label[lang])}</a></li>`,
            ),
            '</ul>',
            '</section>',
          ]
        : [];

    const legalMeta = LEGAL_SCHEMA_META[route.id];
    const legalSummaryTableHtml = [
      '<section aria-label="Document Overview Table" data-geo="reference-table">',
      `<h2>${isHi ? 'दस्तावेज़ सारांश व संपादकीय प्रशासन' : 'Document Summary &amp; Editorial Governance'}</h2>`,
      '<div style="overflow-x:auto;">',
      '<table style="width:100%;border-collapse:collapse;margin:0.5rem 0;">',
      `<thead><tr><th style="border:1px solid #cbd5e1;padding:0.45rem;text-align:left;background:#f8fafc;">${isHi ? 'विशेषता' : 'Attribute'}</th><th style="border:1px solid #cbd5e1;padding:0.45rem;text-align:left;background:#f8fafc;">${isHi ? 'विवरण' : 'Details'}</th></tr></thead>`,
      '<tbody>',
      `<tr><td style="border:1px solid #cbd5e1;padding:0.45rem;">${isHi ? 'दस्तावेज़' : 'Document'}</td><td style="border:1px solid #cbd5e1;padding:0.45rem;">${escapeHtml(rich.blogHeadline[lang])}</td></tr>`,
      `<tr><td style="border:1px solid #cbd5e1;padding:0.45rem;">${isHi ? 'दायरा' : 'Scope &amp; Audience'}</td><td style="border:1px solid #cbd5e1;padding:0.45rem;">${escapeHtml(legalMeta.audience)}</td></tr>`,
      `<tr><td style="border:1px solid #cbd5e1;padding:0.45rem;">${isHi ? 'डेटा प्रोसेसिंग' : 'Data Processing'}</td><td style="border:1px solid #cbd5e1;padding:0.45rem;">${isHi ? '100% ब्राउज़र-लोकल गणना (सर्वर पर कोई व्यक्तिगत डेटा संग्रहीत नहीं)' : '100% browser-local utility calculation (zero server storage of personal payroll/student records)'}</td></tr>`,
      `<tr><td style="border:1px solid #cbd5e1;padding:0.45rem;">${isHi ? 'संपर्क' : 'Editorial Contact'}</td><td style="border:1px solid #cbd5e1;padding:0.45rem;"><a href="mailto:support@shalasahayak.in">support@shalasahayak.in</a></td></tr>`,
      `<tr><td style="border:1px solid #cbd5e1;padding:0.45rem;">${isHi ? 'अंतिम अद्यतन' : 'Last Updated'}</td><td style="border:1px solid #cbd5e1;padding:0.45rem;"><time datetime="${escapeHtml(rich.updatedISO)}">${escapeHtml(rich.updatedISO)}</time></td></tr>`,
      '</tbody></table>',
      '</div>',
      '</section>',
    ];

    const legalOut = [
      '<div class="ss-prerender" style="max-width:960px;margin:0 auto;padding:1.5rem 1rem;font-family:\'Plus Jakarta Sans\',system-ui,sans-serif;line-height:1.65;">',
      ...headerHtml,
      '<main>',
      '<article>',
      `<h1 style="font-size:1.6rem;font-weight:700;margin-bottom:0.5rem;">${escapeHtml(rich.blogHeadline[lang])}</h1>`,
      `<p style="font-size:0.85rem;color:#475569;margin-bottom:1rem;">Published by <a rel="author" href="/about-us#editorial-desk">Dr. Rajeshwar Sharma · ShalaSahayak Editorial Desk</a> · Last updated <time datetime="${escapeHtml(rich.updatedISO)}">${escapeHtml(rich.updatedISO)}</time></p>`,
      ...rich.overviewParagraphs[lang].map((p) => `<p>${escapeHtml(p)}</p>`),
      ...legalSummaryTableHtml,
      ...legalSectionsHtml,
      ...legalNotesHtml,
      ...faqsHtml,
      ...legalLinksHtml,
      '</article>',
      '</main>',
      ...footerHtml,
      '</div>',
    ].join('\n');
    return isHi ? localizeInternalHrefsForHindi(legalOut) : legalOut;
  }

  // 1b. Dedicated Rule-Cited Editorial Blog Article Template (/blog/:slug)
  if (route.kind === 'blog') {
    const post = getBlogPostBySlug(route.slug) ?? BLOG_POSTS[0];
    const catMeta = getBlogCategoryMeta(post.category);
    const otherPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 4);
    const tableHtml = [
      '<section aria-label="Worked Reference Table">',
      `<h2>${escapeHtml(isHi ? post.referenceTable.captionHi : post.referenceTable.captionEn)}</h2>`,
      '<table style="width:100%;border-collapse:collapse;margin:0.75rem 0;">',
      `<thead><tr>${(isHi ? post.referenceTable.headersHi : post.referenceTable.headersEn).map((h) => `<th style="border:1px solid #cbd5e1;padding:0.4rem;text-align:left;">${escapeHtml(h)}</th>`).join('')}</tr></thead>`,
      '<tbody>',
      ...post.referenceTable.rows.map(
        (r) =>
          `<tr>${r.map((cell) => `<td style="border:1px solid #cbd5e1;padding:0.4rem;">${escapeHtml(cell)}</td>`).join('')}</tr>`,
      ),
      '</tbody></table>',
      '</section>',
    ];
    const sectionsHtml = post.sections.flatMap((sec) => [
      '<section>',
      `<h2>${escapeHtml(isHi ? sec.headingHi : sec.headingEn)}</h2>`,
      `<p>${escapeHtml(isHi ? sec.bodyHi : sec.bodyEn)}</p>`,
      ...((isHi ? sec.bulletsHi : sec.bulletsEn)?.length
        ? ['<ul>', ...(isHi ? sec.bulletsHi! : sec.bulletsEn!).map((b) => `<li>${escapeHtml(b)}</li>`), '</ul>']
        : []),
      '</section>',
    ]);
    const toolWorkflowHtml = [
      '<section aria-label="Related Interactive Tools">',
      `<h2>${isHi ? 'इस प्रक्रिया के लिए उपयोगी टूल्स' : 'Interactive Tools Used in This Workflow'}</h2>`,
      '<ul>',
      ...post.relatedTools.map(
        (t) =>
          `<li><a href="${escapeHtml(t.href)}">${escapeHtml(isHi ? t.titleHi : t.titleEn)}</a> — ${escapeHtml(isHi ? t.noteHi : t.noteEn)}</li>`,
      ),
      '</ul>',
      '</section>',
    ];
    const moreBlogsHtml = [
      '<section aria-label="More Editorial Guides">',
      `<h2>${isHi ? 'अन्य राजस्थान शिक्षा गाइड' : 'More Rajasthan Education Guides'}</h2>`,
      '<ul>',
      ...otherPosts.map((p) => `<li><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(isHi ? p.titleHi : p.titleEn)}</a></li>`),
      `<li><a href="/blogs">${isHi ? 'सभी राजस्थान शिक्षा ब्लॉग व नियम गाइड देखें' : 'Browse All Rajasthan Education Blogs &amp; Rule Guides'}</a></li>`,
      '</ul>',
      '</section>',
    ];

    const blogOut = [
      '<div class="ss-prerender" style="max-width:960px;margin:0 auto;padding:1.5rem 1rem;font-family:\'Plus Jakarta Sans\',system-ui,sans-serif;line-height:1.65;">',
      ...headerHtml,
      '<main>',
      '<article>',
      `<p style="font-size:0.82rem;font-weight:700;color:#4338ca;margin:0 0 0.35rem;">${escapeHtml(isHi ? catMeta.labelHi : catMeta.labelEn)} · ${post.readMinutes} ${isHi ? 'मिनट पढ़ें' : 'min read'}</p>`,
      `<h1 style="font-size:1.65rem;font-weight:700;margin:0 0 0.5rem;">${escapeHtml(isHi ? post.titleHi : post.titleEn)}</h1>`,
      `<p class="ss-byline" style="font-size:0.85rem;color:#475569;margin:0 0 0.9rem;">By <a rel="author" href="/about-us#editorial-desk">Dr. Rajeshwar Sharma</a> · Official Reference: ${escapeHtml(post.officialRef)} · Updated <time datetime="${escapeHtml(post.updatedISO)}">${escapeHtml(post.updatedISO)}</time></p>`,
      ...diagramHtml,
      `<section class="aeo-direct-answer" data-aeo="direct-answer" style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:0.9rem 1rem;margin-bottom:1rem;">`,
      `<p style="margin:0 0 0.4rem;"><strong>${isHi ? 'सारांश:' : 'Summary:'}</strong> ${escapeHtml(isHi ? post.metaDescriptionHi : post.metaDescriptionEn)}</p>`,
      `<p style="margin:0;"><a href="${escapeHtml(post.primaryTool.href)}" style="font-weight:700;color:#4338ca;">${escapeHtml(isHi ? post.primaryTool.titleHi : post.primaryTool.titleEn)} →</a> (${escapeHtml(isHi ? post.primaryTool.noteHi : post.primaryTool.noteEn)})</p>`,
      '</section>',
      ...(post.officialPdf
        ? [
            '<section aria-label="Official Circular PDF" style="background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:0.9rem 1rem;margin-bottom:1rem;">',
            `<p style="margin:0 0 0.35rem;"><strong>${escapeHtml(isHi ? post.officialPdf.titleHi : post.officialPdf.titleEn)}</strong></p>`,
            `<p style="margin:0 0 0.35rem;font-size:0.85rem;color:#78350f;">${escapeHtml(isHi ? post.officialPdf.metaHi : post.officialPdf.metaEn)}</p>`,
            `<p style="margin:0;"><a href="${escapeHtml(post.officialPdf.url)}" download style="font-weight:700;color:#111827;">${isHi ? 'आधिकारिक PDF डाउनलोड करें →' : 'Download Official Circular PDF →'}</a></p>`,
            '</section>',
          ]
        : []),
      ...(post.portalLauncher
        ? [
            '<section aria-label="Direct Official Portal Login Links">',
            `<h2>${escapeHtml(post.portalLauncher.groupTitle[lang])}</h2>`,
            '<ul>',
            ...post.portalLauncher.items.map(
              (item) =>
                `<li><a href="${escapeHtml(item.url)}" rel="noopener noreferrer">${escapeHtml(item.title[lang])}</a> — ${escapeHtml(item.subtitle[lang])}</li>`,
            ),
            '</ul>',
            ...(post.portalLauncher.showServerChecker
              ? [
                  `<h3>${isHi ? 'सभी 5 शालादर्पण सर्वर मिरर' : 'All 5 ShalaDarpan Server Mirrors'}</h3>`,
                  '<ul>',
                  ...SHALADARPAN_SERVER_LINKS.map(
                    (s) =>
                      `<li><a href="${escapeHtml(s.url)}" rel="noopener noreferrer">${escapeHtml(s.label[lang])}</a> — ${escapeHtml(s.subtitle[lang])}</li>`,
                  ),
                  '</ul>',
                ]
              : []),
            '</section>',
          ]
        : []),
      ...tableHtml,
      ...sectionsHtml,
      ...toolWorkflowHtml,
      ...faqsHtml,
      ...moreBlogsHtml,
      '</article>',
      '</main>',
      ...footerHtml,
      '</div>',
    ].join('\n');
    return isHi ? localizeInternalHrefsForHindi(blogOut) : blogOut;
  }

  // 1c. Dedicated Editorial Blog Hub Template (/blogs)
  if (route.kind === 'subdomain' && route.id === 'blogs') {
    const groupedHtml = BLOG_CATEGORIES.flatMap((cat) => {
      const catPosts = BLOG_POSTS.filter((p) => p.category === cat.id);
      if (catPosts.length === 0) return [];
      return [
        '<section>',
        `<h2>${escapeHtml(isHi ? cat.labelHi : cat.labelEn)} (${escapeHtml(isHi ? cat.labelEn : cat.labelHi)})</h2>`,
        '<ul>',
        ...catPosts.map(
          (p) =>
            `<li><a href="/blog/${escapeHtml(p.slug)}"><strong>${escapeHtml(isHi ? p.titleHi : p.titleEn)}</strong></a> — ${escapeHtml(isHi ? p.metaDescriptionHi : p.metaDescriptionEn)} (<a href="${escapeHtml(p.primaryTool.href)}">${escapeHtml(isHi ? p.primaryTool.titleHi : p.primaryTool.titleEn)}</a>)</li>`,
        ),
        '</ul>',
        '</section>',
      ];
    });
    const blogsHubOut = [
      '<div class="ss-prerender" style="max-width:960px;margin:0 auto;padding:1.5rem 1rem;font-family:\'Plus Jakarta Sans\',system-ui,sans-serif;line-height:1.65;">',
      ...headerHtml,
      '<main>',
      '<article>',
      `<h1 style="font-size:1.65rem;font-weight:700;margin-bottom:0.5rem;">${isHi ? 'राजस्थान शिक्षा ब्लॉग व नियम-आधारित गाइड' : 'Rajasthan Education Blogs &amp; Rule-Cited Guides'}</h1>`,
      `<p class="ss-byline" style="font-size:0.85rem;color:#475569;margin:0 0 0.9rem;">Published by <a rel="author" href="/about-us#editorial-desk">Dr. Rajeshwar Sharma · ShalaSahayak Editorial Desk</a> · Last verified <time datetime="${escapeHtml(rich.updatedISO)}">${escapeHtml(rich.updatedISO)}</time></p>`,
      ...diagramHtml,
      '<section class="aeo-direct-answer" data-aeo="direct-answer" aria-label="Summary" style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:0.9rem 1rem;margin-bottom:1rem;">',
      `<p style="margin:0 0 0.4rem;"><strong>${isHi ? 'संक्षिप्त सारांश:' : 'Quick Summary:'}</strong> ${escapeHtml(buildDirectAnswerText(rich, lang))}</p>`,
      `<p style="margin:0;font-size:0.92rem;"><strong>${isHi ? 'Quick Summary:' : 'संक्षिप्त सारांश:'}</strong> ${escapeHtml(buildDirectAnswerText(rich, isHi ? 'en' : 'hi'))}</p>`,
      '</section>',
      '<section aria-label="Rajasthan Education Blog Index Table">',
      `<h2>${isHi ? 'संपूर्ण राजस्थान शिक्षा ब्लॉग व नियम गाइड सूची' : 'Complete Rajasthan Education Blog &amp; Rule Guide Index'}</h2>`,
      '<table style="width:100%;border-collapse:collapse;margin:0.75rem 0;">',
      `<thead><tr><th style="border:1px solid #cbd5e1;padding:0.4rem;text-align:left;">${isHi ? 'गाइड विषय' : 'Guide Topic'}</th><th style="border:1px solid #cbd5e1;padding:0.4rem;text-align:left;">${isHi ? 'आधिकारिक नियम संदर्भ' : 'Official Rule Reference'}</th><th style="border:1px solid #cbd5e1;padding:0.4rem;text-align:left;">${isHi ? 'संबंधित टूल' : 'Companion Tool'}</th></tr></thead>`,
      '<tbody>',
      ...BLOG_POSTS.map(
        (p) =>
          `<tr><td style="border:1px solid #cbd5e1;padding:0.4rem;"><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(isHi ? p.titleHi : p.titleEn)}</a></td><td style="border:1px solid #cbd5e1;padding:0.4rem;">${escapeHtml(p.officialRef)}</td><td style="border:1px solid #cbd5e1;padding:0.4rem;"><a href="${escapeHtml(p.primaryTool.href)}">${escapeHtml(isHi ? p.primaryTool.titleHi : p.primaryTool.titleEn)}</a></td></tr>`,
      ),
      '</tbody></table>',
      '</section>',
      ...groupedHtml,
      '<section aria-label="Departmental Handbooks">',
      `<h2>${isHi ? 'विस्तृत विभागीय हैंडबुक व चेकलिस्ट' : 'Deep Departmental Handbooks &amp; Checklists'}</h2>`,
      '<ul>',
      ...GUIDES.map(
        (g) => `<li><a href="/guide/${escapeHtml(g.slug)}">${escapeHtml(g.title[lang])}</a> — ${escapeHtml(g.summary[lang])}</li>`,
      ),
      '</ul>',
      '</section>',
      ...faqsHtml,
      '</article>',
      '</main>',
      ...footerHtml,
      '</div>',
    ].join('\n');
    return isHi ? localizeInternalHrefsForHindi(blogsHubOut) : blogsHubOut;
  }

  const h1Text =
    route.kind === 'hub'
      ? isHi
        ? 'शाला सहायक — राजस्थान शिक्षक, IFMS 3.0 व शालादर्पण टूल्स'
        : 'ShalaSahayak — Rajasthan Teacher, IFMS 3.0 & ShalaDarpan Tools'
      : rich.blogHeadline[lang];
  const directAnswerEn = buildDirectAnswerText(rich, 'en');
  const directAnswerHi = buildDirectAnswerText(rich, 'hi');

  // Avoid echoing overviewParagraphs[0] verbatim right below the Quick Answer summary
  const remainingOverviewEn = rich.overviewParagraphs.en.filter((p, idx) => {
    if (idx !== 0) return true;
    const normP = p.replace(/\s+/g, ' ').trim();
    const normDa = directAnswerEn.replace(/\s+/g, ' ').trim();
    return normP !== normDa && !normP.startsWith(normDa.slice(0, 80));
  });
  const remainingOverviewHi = rich.overviewParagraphs.hi.filter((p, idx) => {
    if (idx !== 0) return true;
    const normP = p.replace(/\s+/g, ' ').trim();
    const normDa = directAnswerHi.replace(/\s+/g, ' ').trim();
    return normP !== normDa && !normP.startsWith(normDa.slice(0, 60));
  });

  const bylineHtml =
    route.kind === 'hub'
      ? []
      : [
          `<p class="ss-byline" style="font-size:0.85rem;color:#475569;margin:0 0 0.9rem;">Reviewed by <a rel="author" href="/about-us#editorial-desk">Dr. Rajeshwar Sharma · ShalaSahayak Editorial Desk</a> · Last verified <time datetime="${escapeHtml(rich.updatedISO)}">${escapeHtml(rich.updatedISO)}</time></p>`,
        ];

  // Route-kind-specific body modules (Circular source block, Guide deep sections, Comparison table)
  const circularSourceHtml =
    route.kind === 'circular'
      ? (() => {
          const circ = CIRCULARS.find((c) => c.id === route.id) ?? CIRCULARS[0];
          return [
            '<section aria-label="Official Circular Details">',
            '<h2>Official Order Reference &amp; Source Portal</h2>',
            `<p><strong>Department:</strong> ${escapeHtml(circ.department.en)} · <strong>Order No.:</strong> ${escapeHtml(circ.orderNo)} · <strong>Date:</strong> <time datetime="${escapeHtml(circ.dateISO)}">${escapeHtml(circ.dateISO)}</time></p>`,
            ...(circ.officialPortalUrl
              ? [
                  `<p>Official Portal Source: <a href="${escapeHtml(circ.officialPortalUrl)}" rel="noopener noreferrer">${escapeHtml(circ.officialPortalName?.en ?? circ.officialPortalUrl)}</a></p>`,
                ]
              : []),
            '</section>',
          ];
        })()
      : [];

  const guideDeepSectionsHtml =
    route.kind === 'guide'
      ? (() => {
          const guide = GUIDES.find((g) => g.slug === route.slug || g.id === route.slug);
          if (!guide) return [];
          const blocks: string[] = [];
          if (guide.statutoryRef) {
            blocks.push(`<p><strong>Statutory Reference:</strong> ${escapeHtml(guide.statutoryRef.en)}</p>`);
          }
          for (const sec of guide.sections ?? []) {
            blocks.push('<section>');
            blocks.push(`<h2>${escapeHtml(sec.heading.en)}</h2>`);
            for (const para of sec.paragraphs.en) {
              blocks.push(`<p>${escapeHtml(para)}</p>`);
            }
            if (sec.bullets && sec.bullets.en.length > 0) {
              blocks.push('<ul>');
              for (const b of sec.bullets.en) {
                blocks.push(`<li>${escapeHtml(b)}</li>`);
              }
              blocks.push('</ul>');
            }
            blocks.push('</section>');
          }
          if (guide.checklist.en.length > 0) {
            blocks.push('<section aria-label="Verification Checklist">');
            blocks.push('<h2>Verification Checklist</h2>');
            blocks.push('<ul>');
            for (const item of guide.checklist.en) {
              blocks.push(`<li>${escapeHtml(item)}</li>`);
            }
            blocks.push('</ul>');
            blocks.push('</section>');
          }
          if (guide.officialPortalUrl) {
            blocks.push(
              `<p>Official Reference Portal: <a href="${escapeHtml(guide.officialPortalUrl)}" rel="noopener noreferrer">${escapeHtml(guide.officialPortalName?.en ?? guide.officialPortalUrl)}</a></p>`,
            );
          }
          return blocks;
        })()
      : [];

  const portalLauncherHtml =
    route.kind === 'portals'
      ? [
          '<section aria-label="Official Rajasthan Portals Directory">',
          '<h2>High-Search Official Rajasthan Education &amp; Employee Portals</h2>',
          '<ul>',
          ...STANDALONE_PORTALS_LIST.map(
            (p) =>
              `<li><a href="${escapeHtml(p.url)}" rel="noopener noreferrer">${escapeHtml(p.name.en)}</a> (${escapeHtml(p.hostDisplay)}) — ${escapeHtml(p.subtitle.en)}${p.guideHref ? ` · <a href="${escapeHtml(p.guideHref)}">Login Guide</a>` : ''}</li>`,
          ),
          '</ul>',
          '<h2>Step-by-Step Portal Login Guides</h2>',
          '<ul>',
          ...PORTAL_GUIDE_PAGES.map(
            (pg) =>
              `<li><a href="${escapeHtml(getPortalPageHref(pg.slug))}">${escapeHtml(pg.shortLabel.en)} — ${escapeHtml(pg.officialHost)}</a></li>`,
          ),
          '</ul>',
          '<h2>All 5 ShalaDarpan Server Mirrors (Main + SD1–SD4)</h2>',
          '<ul>',
          ...SHALADARPAN_SERVER_LINKS.map(
            (s) =>
              `<li><a href="${escapeHtml(s.url)}" rel="noopener noreferrer">${escapeHtml(s.label.en)}</a> — ${escapeHtml(s.subtitle.en)}</li>`,
          ),
          '</ul>',
          '</section>',
        ]
      : route.kind === 'portal-guide'
        ? (() => {
            const pg = getPortalGuideBySlug(route.slug);
            if (!pg) return [];
            return [
              '<section aria-label="Direct Official Portal Links">',
              `<p><a href="${escapeHtml(pg.officialUrl)}" rel="noopener noreferrer"><strong>${escapeHtml(pg.primaryCtaLabel.en)} (${escapeHtml(pg.officialHost)})</strong></a> · <a href="/portals">Open All Portals Launcher App</a></p>`,
              '<h2>Quick Answers</h2>',
              '<ul>',
              ...pg.quickAnswers.map(
                (qa) =>
                  `<li><strong>${escapeHtml(qa.question.en)}:</strong> ${escapeHtml(qa.directAnswer.en)}</li>`,
              ),
              '</ul>',
              ...pg.sections.flatMap((sec) => [
                `<section id="${escapeHtml(sec.id)}">`,
                `<h2>${escapeHtml(sec.heading.en)}</h2>`,
                ...sec.paragraphs.en.map((para) => `<p>${escapeHtml(para)}</p>`),
                ...(sec.bullets?.en.length
                  ? ['<ul>', ...sec.bullets.en.map((b) => `<li>${escapeHtml(b)}</li>`), '</ul>']
                  : []),
                '</section>',
              ]),
              '<h2>Suggested Portal Login Pages</h2>',
              '<ul>',
              ...pg.suggestedSlugs.map((slug) => {
                const rel = getPortalGuideBySlug(slug);
                return rel
                  ? `<li><a href="${escapeHtml(getPortalPageHref(rel.slug))}">${escapeHtml(rel.shortLabel.en)}</a> — ${escapeHtml(rel.officialHost)}</li>`
                  : '';
              }),
              '</ul>',
              '</section>',
            ];
          })()
        : [];

  const comparisonTableHtml =
    route.kind === 'comparison'
      ? (() => {
          const comp = getComparisonBySlug(route.slug);
          return [
            '<section aria-label="Comparison Matrix">',
            `<h2>${escapeHtml(comp.optionA.name.en)} vs ${escapeHtml(comp.optionB.name.en)}</h2>`,
            `<p>${escapeHtml(comp.executiveVerdict.en)}</p>`,
            '<table>',
            `<thead><tr><th>Criterion</th><th>${escapeHtml(comp.optionA.name.en)}</th><th>${escapeHtml(comp.optionB.name.en)}</th></tr></thead>`,
            '<tbody>',
            ...comp.matrix.map(
              (row) =>
                `<tr><td>${escapeHtml(row.criterion.en)} (${row.weight}%)</td><td>${escapeHtml(row.optionAValue.en)} (${row.scoreA}/10)</td><td>${escapeHtml(row.optionBValue.en)} (${row.scoreB}/10)</td></tr>`,
            ),
            '</tbody></table>',
            `<p><a href="${escapeHtml(comp.primaryCta.href)}">${escapeHtml(comp.primaryCta.label.en)}</a> | <a href="${escapeHtml(comp.secondaryCta.href)}">${escapeHtml(comp.secondaryCta.label.en)}</a></p>`,
            '</section>',
          ];
        })()
      : [];

  const ssrRefTable = getSsrReferenceTableForRoute(route);
  const ssrRefTableHtml = ssrRefTable
    ? [
        '<section aria-label="Statutory Reference Table" data-geo="reference-table">',
        `<h2>${escapeHtml(ssrRefTable.captionEn)}</h2>`,
        `<p lang="hi" style="font-size:0.88rem;color:#475569;margin:0 0 0.5rem;">${escapeHtml(ssrRefTable.captionHi)}</p>`,
        '<div style="overflow-x:auto;">',
        '<table style="width:100%;border-collapse:collapse;margin:0.5rem 0;">',
        `<thead><tr>${ssrRefTable.headersEn.map((h) => `<th style="border:1px solid #cbd5e1;padding:0.45rem;text-align:left;background:#f8fafc;">${escapeHtml(h)}</th>`).join('')}</tr></thead>`,
        '<tbody>',
        ...ssrRefTable.rows.map(
          (r) =>
            `<tr>${r.map((cell) => `<td style="border:1px solid #cbd5e1;padding:0.45rem;">${escapeHtml(cell)}</td>`).join('')}</tr>`,
        ),
        '</tbody></table>',
        '</div>',
        `<p style="font-size:0.8rem;color:#475569;margin-top:0.35rem;">${escapeHtml(ssrRefTable.sourceNoteEn)}</p>`,
        '</section>',
      ]
    : [];

  const pillarClusterLinksHtml =
    route.kind === 'pillar'
      ? [
          '<section aria-label="Pillar Cluster Resources">',
          '<h2>All Cluster Pages in This Pillar</h2>',
          '<ul>',
          ...getClusterSpokesForPillar(route.slug).map(
            (s) =>
              `<li><a href="${escapeHtml(s.href)}">${escapeHtml(s.title.en)}</a> — ${escapeHtml(s.description.en)}</li>`,
          ),
          '</ul>',
          '</section>',
        ]
      : route.kind === 'topical-map' || route.kind === 'cluster-map' || route.kind === 'hub'
        ? [
            '<section aria-label="Authority Pillars and Comparison Guides">',
            '<h2>7 Rajasthan Education Authority Pillars &amp; Comparison Guides</h2>',
            '<ul>',
            ...PILLAR_TOPICS.map(
              (p) =>
                `<li><a href="${escapeHtml(getPillarHref(p.slug))}">${escapeHtml(p.title.en)}</a> — ${escapeHtml(p.heroSummary.en)}</li>`,
            ),
            ...COMPARISON_PAGES.map(
              (c) =>
                `<li><a href="${escapeHtml(getComparisonHref(c.slug))}">${escapeHtml(c.title.en)}</a> — ${escapeHtml(c.seoDescription.en)}</li>`,
            ),
            '</ul>',
            '</section>',
            '<section aria-label="Essential Forms, Circulars and Video Tutorials">',
            '<h2>Key School Forms, Departmental Circulars &amp; Video Tutorials</h2>',
            '<ul>',
            '<li><a href="/apps">ShalaSahayak Mobile App (PWA Download) &amp; Play Store Coming Soon</a></li>',
            '<li><a href="/portals">All Rajasthan Official Portals Launcher (ShalaDarpan, SSO, IFMS 3.0)</a></li>',
            '<li><a href="/youtube-tutorial-videos">Rajasthan Teacher Video Tutorials &amp; Step-by-Step Guides</a></li>',
            '<li><a href="/ccl-account-ledger-maker">CCL (730-Day Child Care Leave) Running Ledger Maker</a></li>',
            '<li><a href="/ga-90-absentee-statement-maker">GA-90 Monthly Absentee Statement Generator</a></li>',
            '<li><a href="/utility/pdf-macp-acp-application-ddo-checklist">MACP / ACP Application &amp; DDO Checklist PDF</a></li>',
            '<li><a href="/utility/docx-probation-confirmation-pay-fixation-proposal">Probation Confirmation &amp; Pay Fixation Proposal DOCX</a></li>',
            '<li><a href="/utility/docx-ddo-sanction-increment-relieving-templates">DDO Sanction, Increment &amp; Relieving Order Templates</a></li>',
            '<li><a href="/utility/docx-employee-leave-option-form-noc-formats">Employee Leave, Option Form &amp; NOC Templates</a></li>',
            '<li><a href="/utility/2-year-probation-confirmation-pay-fitting-rules">2-Year Probation Confirmation &amp; Pay Fitting Rules</a></li>',
            '<li><a href="/utility/macp-9-18-27-years-financial-upgradation-guide">MACP 9-18-27 Financial Upgradation Guide</a></li>',
            '<li><a href="/utility/income-tax-fy-2026-27-new-vs-old-regime-guide">Income Tax FY 2026-27 New vs Old Regime Guide</a></li>',
            '<li><a href="/circular/circ-mdm-rates-2025">PM POSHAN Mid-Day Meal Conversion Cost Rates Circular</a></li>',
            '<li><a href="/circular/circ-ifms-ddo-verify">IFMS 3.0 Monthly DDO Verification Circular</a></li>',
            '<li><a href="/circular/circ-udise-apaar-sync">UDISE+ &amp; APAAR / PEN Sync Circular</a></li>',
            '<li><a href="/videos">Video Guides &amp; Rajasthan Education Tutorials Hub</a></li>',
            '<li><a href="/leave-sanction-office-order-maker">Leave Sanction Office Order Maker (CL / PL / Medical)</a></li>',
            '<li><a href="/life-non-employment-certificate-maker">Life &amp; Non-Employment Certificate Maker</a></li>',
            '<li><a href="/ga-141-continuous-service-certificate">GA-141 Continuous Service Certificate Generator</a></li>',
            '<li><a href="/suggestions">Teacher Suggestions &amp; New Tool Requests</a></li>',
            '<li><a href="/rajasthan-hra-rate-checker">Rajasthan HRA Rate Checker (10% &amp; 20% Cities)</a></li>',
            '<li><a href="/utility/pay-fixation-confirmation-probation-trainee">2-Year Probation Confirmation &amp; Pay Fixation Calculator</a></li>',
            '<li><a href="/utility/sna-single-nodal-account-tracker">SNA Single Nodal Account &amp; Grant Compliance Tracker</a></li>',
            '<li><a href="/utility/ifms-3-shala-darpan-monthly-ddo-compliance-guide">IFMS 3.0 &amp; ShalaDarpan Monthly DDO Compliance Guide</a></li>',
            '<li><a href="/guide/ga-55-download-income-tax-fy-2026-27-old-vs-new-regime">GA-55 Download &amp; Income Tax FY 2026-27 Old vs New Regime Guide</a></li>',
            '<li><a href="/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide">Rajasthan Service Rules (RSR) 1951 Retirement, OPS &amp; Leave Guide</a></li>',
            '<li><a href="/cluster-map">SEO Cluster Map &amp; Trending Keyword Auto-Adder Tool</a></li>',
            '</ul>',
            '</section>',
          ]
        : linkCtx
          ? [
              '<section aria-label="Parent Pillar and Sibling Cluster Links">',
              `<h2>${isHi ? `संबंधित ${escapeHtml(linkCtx.pillar.shortTitle.hi)} संसाधन` : `Related ${escapeHtml(linkCtx.pillar.shortTitle.en)} Resources`}</h2>`,
              `<p>${isHi ? 'प्रमुख पिलर' : 'Topic Hub'}: <a href="${escapeHtml(linkCtx.pillarHref)}">${escapeHtml(linkCtx.pillar.title[lang])}</a> | <a href="${escapeHtml(getTopicalMapHref())}">${isHi ? 'संपूर्ण टॉपिकल मैप' : 'Full Topical Map'}</a> | <a href="${escapeHtml(getClusterMapHref())}">${isHi ? 'इंटरैक्टिव क्लस्टर मैप' : 'Interactive Cluster Map'}</a></p>`,
              '<ul>',
              ...linkCtx.siblings.map(
                (s) => `<li><a href="${escapeHtml(s.href)}">${escapeHtml(s.title[lang])}</a></li>`,
              ),
              '</ul>',
              '</section>',
            ]
          : [];

  const stepsSectionTitle = isHi
    ? route.kind === 'circular'
      ? 'प्रमुख कार्यवाही बिंदु व अनुपालन चरण'
      : route.kind === 'workspace' || route.kind === 'calculator' || route.kind === 'suite-tool'
        ? 'इस टूल का उपयोग कैसे करें'
        : route.kind === 'subdomain' || route.kind === 'pillar' || route.kind === 'hub'
          ? 'प्रमुख कार्यप्रवाह व शामिल टूल्स'
          : route.kind === 'comparison'
            ? 'निर्णय रूपरेखा व चयन मानदंड'
            : 'चरणबद्ध प्रक्रिया'
    : route.kind === 'circular'
      ? 'Key Action Points & Compliance Steps'
      : route.kind === 'workspace' || route.kind === 'calculator' || route.kind === 'suite-tool'
        ? 'How to Use This Tool'
        : route.kind === 'subdomain' || route.kind === 'pillar' || route.kind === 'hub'
          ? 'Key Workflows & Included Tools'
          : route.kind === 'comparison'
            ? 'Decision Framework & Selection Criteria'
            : 'Step-by-Step Procedure';

  const stepsHtml =
    rich.steps.length > 0
      ? [
          `<section aria-label="${escapeHtml(stepsSectionTitle)}">`,
          `<h2>${escapeHtml(stepsSectionTitle)}</h2>`,
          '<ol>',
          ...rich.steps.map(
            (s) => `<li><strong>${escapeHtml(s.heading[lang])}</strong>: ${escapeHtml(s.body[lang])}</li>`,
          ),
          '</ol>',
          '</section>',
        ]
      : [];

  const rulesHtml =
    rich.rulesAndNotes[lang].length > 0
      ? [
          `<section aria-label="${isHi ? 'विभागीय नियम व सत्यापन नोट्स' : 'Departmental Rules and Verification Notes'}">`,
          `<h2>${isHi ? 'राजस्थान विभागीय नियम व सत्यापन नोट्स' : 'Rajasthan Department Rules &amp; Verification Notes'}</h2>`,
          '<ul>',
          ...rich.rulesAndNotes[lang].map((note) => `<li>${escapeHtml(note)}</li>`),
          '</ul>',
          '</section>',
        ]
      : [];

  const relatedHtml =
    rich.relatedLinks.length > 0
      ? [
          `<section aria-label="${isHi ? 'संबंधित शाला सहायक टूल्स' : 'Related ShalaSahayak Tools'}">`,
          `<h2>${isHi ? 'संबंधित शाला सहायक टूल्स व पृष्ठ' : 'Related ShalaSahayak Tools &amp; Pages'}</h2>`,
          '<ul>',
          ...rich.relatedLinks.map(
            (link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label[lang])}</a></li>`,
          ),
          '</ul>',
          '</section>',
        ]
      : [];

  const supportingBlogsHtml = (() => {
    if (
      route.kind !== 'workspace' &&
      route.kind !== 'suite-tool' &&
      route.kind !== 'calculator' &&
      route.kind !== 'comparison'
    ) {
      return [];
    }
    const matched = getBlogPostsForToolPath(getRoutePath(route), 3);
    if (matched.length === 0) return [];
    return [
      `<section aria-label="${isHi ? 'संबंधित नियम गाइड व ब्लॉग' : 'Supporting Rule Guides and Walkthroughs'}">`,
      `<h2>${isHi ? 'संबंधित नियम गाइड व विस्तृत लेख' : 'Supporting Rule Guides &amp; Walkthroughs'}</h2>`,
      '<ul>',
      ...matched.map(
        (post) =>
          `<li><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(isHi ? post.titleHi : post.titleEn)}</a> — ${escapeHtml(post.officialRef)}</li>`,
      ),
      '</ul>',
      '</section>',
    ];
  })();

  return isHi ? localizeInternalHrefsForHindi(
    [
      '<div class="ss-prerender" style="max-width:960px;margin:0 auto;padding:1.5rem 1rem;font-family:\'Plus Jakarta Sans\',system-ui,sans-serif;line-height:1.65;">',
      ...headerHtml,
      '<main>',
      '<article>',
      `<h1 style="font-size:1.6rem;font-weight:700;margin-bottom:0.5rem;">${escapeHtml(h1Text)}</h1>`,
      ...bylineHtml,
      ...diagramHtml,
      '<section class="aeo-direct-answer" data-aeo="direct-answer" aria-label="संक्षिप्त सारांश" style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:0.9rem 1rem;margin-bottom:1rem;">',
      `<p style="margin:0;"><strong>संक्षिप्त सारांश:</strong> ${escapeHtml(directAnswerHi)}</p>`,
      '</section>',
      ...(linkCtx
        ? [
            '<section data-geo="facts" aria-label="प्रमुख तथ्य व नियम संदर्भ" style="margin-bottom:1rem;">',
            '<dl style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.5rem;font-size:0.88rem;">',
            `<div><dt style="font-weight:700;">अधिकार क्षेत्र व नियम</dt><dd style="margin:0;">${escapeHtml(
              route.kind === 'workspace' &&
                [
                  'form-children-declaration',
                  'form-medical-gazetted',
                  'form-ccl-account',
                  'form-ccl-application',
                  'form-life-certificate',
                ].includes(route.id)
                ? 'Rajasthan Service Rules (RSR) 1951 · DOP व वित्त विभाग नियम'
                : linkCtx.pillar.statutoryEntities.slice(0, 3).join(' · '),
            )}</dd></div>`,
            `<div><dt style="font-weight:700;">उपयोगकर्ता वर्ग</dt><dd style="margin:0;">${escapeHtml(linkCtx.pillar.targetAudience.hi)}</dd></div>`,
            `<div><dt style="font-weight:700;">डेटा गोपनीयता</dt><dd style="margin:0;">100% ब्राउज़र-लोकल गणना (सर्वर पर कोई डेटा अपलोड नहीं)</dd></div>`,
            `<div><dt style="font-weight:700;">अंतिम सत्यापन</dt><dd style="margin:0;"><time datetime="${escapeHtml(rich.updatedISO)}">${escapeHtml(rich.updatedISO)}</time> (हिंदी / EN)</dd></div>`,
            '</dl>',
            '</section>',
          ]
        : []),
      ...remainingOverviewHi.map((p) => `<p>${escapeHtml(p)}</p>`),
      ...circularSourceHtml,
      ...portalLauncherHtml,
      ...guideDeepSectionsHtml,
      ...comparisonTableHtml,
      ...ssrRefTableHtml,
      ...stepsHtml,
      ...faqsHtml,
      ...rulesHtml,
      ...supportingBlogsHtml,
      ...pillarClusterLinksHtml,
      ...relatedHtml,
      '</article>',
      '</main>',
      ...footerHtml,
      '</div>',
    ].join('\n'),
  ) : [
    '<div class="ss-prerender" style="max-width:960px;margin:0 auto;padding:1.5rem 1rem;font-family:\'Plus Jakarta Sans\',system-ui,sans-serif;line-height:1.65;">',
    ...headerHtml,
    '<main>',
    '<article>',
    `<h1 style="font-size:1.6rem;font-weight:700;margin-bottom:0.5rem;">${escapeHtml(h1Text)}</h1>`,
    ...bylineHtml,
    ...diagramHtml,
    '<section class="aeo-direct-answer" data-aeo="direct-answer" aria-label="Summary" style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:0.9rem 1rem;margin-bottom:1rem;">',
    `<p style="margin:0 0 0.4rem;"><strong>Quick Summary:</strong> ${escapeHtml(directAnswerEn)}</p>`,
    `<p lang="hi" style="margin:0;font-size:0.92rem;"><strong>संक्षिप्त सारांश:</strong> ${escapeHtml(directAnswerHi)}</p>`,
    '</section>',
    ...(linkCtx
      ? [
          '<section data-geo="facts" aria-label="Key Facts and Statutory Reference" style="margin-bottom:1rem;">',
          '<dl style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.5rem;font-size:0.88rem;">',
          `<div><dt style="font-weight:700;">Jurisdiction &amp; Authority</dt><dd style="margin:0;">${escapeHtml(
            route.kind === 'workspace' &&
              [
                'form-children-declaration',
                'form-medical-gazetted',
                'form-ccl-account',
                'form-ccl-application',
                'form-life-certificate',
              ].includes(route.id)
              ? 'Rajasthan Service Rules (RSR) 1951 · DOP & Finance Department Norms'
              : linkCtx.pillar.statutoryEntities.slice(0, 3).join(' · '),
          )}</dd></div>`,
          `<div><dt style="font-weight:700;">Target Audience</dt><dd style="margin:0;">${escapeHtml(linkCtx.pillar.targetAudience.en)}</dd></div>`,
          `<div><dt style="font-weight:700;">Data Privacy</dt><dd style="margin:0;">100% Client-Side Browser Computation (Zero Server PII Storage)</dd></div>`,
          `<div><dt style="font-weight:700;">Last Verified</dt><dd style="margin:0;"><time datetime="${escapeHtml(rich.updatedISO)}">${escapeHtml(rich.updatedISO)}</time> (Bilingual EN/HI)</dd></div>`,
          '</dl>',
          '</section>',
        ]
      : []),
    ...remainingOverviewEn.map((p) => `<p>${escapeHtml(p)}</p>`),
    ...remainingOverviewHi.map((p) => `<p lang="hi">${escapeHtml(p)}</p>`),
    ...circularSourceHtml,
    ...portalLauncherHtml,
    ...guideDeepSectionsHtml,
    ...comparisonTableHtml,
    ...ssrRefTableHtml,
    ...stepsHtml,
    ...faqsHtml,
    ...rulesHtml,
    ...supportingBlogsHtml,
    ...pillarClusterLinksHtml,
    ...relatedHtml,
    '</article>',
    '</main>',
    ...footerHtml,
    '</div>',
  ].join('\n');
}

function buildStaticHtmlForRoute(
  templateHtml: string,
  route: AppRoute,
  lang: 'en' | 'hi' = 'en',
): string {
  const isHi = lang === 'hi';
  const baseRoutePath = getRoutePath(route);
  const enPath = getLocalizedPath(baseRoutePath, 'en');
  const hiPath = getLocalizedPath(baseRoutePath, 'hi');
  const enCanonicalUrl = `${SITE_ORIGIN}${enPath}`;
  const hiCanonicalUrl = `${SITE_ORIGIN}${hiPath}`;
  const canonicalUrl = isHi ? hiCanonicalUrl : enCanonicalUrl;
  const routePath = baseRoutePath;
  const rich = getPageRichContent(route);
  const crumbs = getRouteBreadcrumb(route, lang).map((c) => ({
    ...c,
    path: getLocalizedPath(c.path, lang),
  }));
  const isLegal = route.kind === 'legal';
  const noindex = isNoindexRoute(route);
  const linkCtx = isLegal ? null : getInternalLinkContextForRoute(route, 6);

  const title = rich.seoTitle[lang];
  const description = rich.seoDescription[lang];
  const ogType = rich.schemaType === 'Article' ? 'article' : 'website';

  const prerenderedRoot = buildPrerenderedRootHtml(route, crumbs, lang);
  const wordCount = stripHtmlWordCount(prerenderedRoot);

  let html = templateHtml;
  html = html.replace(/<html\s+lang="[^"]*"/i, `<html lang="${isHi ? 'hi-IN' : 'en-IN'}"`);
  html = html.replace(
    /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:locale" content="${isHi ? 'hi_IN' : 'en_IN'}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:locale:alternate"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:locale:alternate" content="${isHi ? 'en_IN' : 'hi_IN'}" />`,
  );

  // Keep Organization + WebSite JSON-LD on homepage ONLY; inner pages link via @id
  if (route.kind !== 'hub') {
    html = html.replace(
      /\s*<script type="application\/ld\+json" id="ld-organization">[\s\S]*?<\/script>/i,
      '',
    );
    html = html.replace(
      /\s*<script type="application\/ld\+json" id="ld-website">[\s\S]*?<\/script>/i,
      '',
    );
  }

  if (noindex) {
    html = html.replace(
      /<meta\s+name="robots"[\s\S]*?\/>/i,
      '<meta name="robots" content="noindex, follow" />',
    );
    html = html.replace(
      /<meta\s+name="googlebot"[\s\S]*?\/>/i,
      '<meta name="googlebot" content="noindex, follow" />',
    );
    html = html.replace(
      /<meta\s+name="bingbot"[\s\S]*?\/>/i,
      '<meta name="bingbot" content="noindex, follow" />',
    );
    html = html.replace(
      /\s*<script[^>]*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[\s\S]*?<\/script>/i,
      '',
    );
  }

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

  const legalMeta = isLegal ? LEGAL_SCHEMA_META[route.id] : null;
  const RSR_SERVICE_FORM_IDS = new Set([
    'form-children-declaration',
    'form-medical-gazetted',
    'form-ccl-account',
    'form-ccl-application',
    'form-life-certificate',
  ]);
  const isRsrServiceForm = route.kind === 'workspace' && RSR_SERVICE_FORM_IDS.has(route.id);
  const aboutEntities = (
    legalMeta
      ? legalMeta.entities
      : isRsrServiceForm
        ? [
            'Rajasthan Service Rules (RSR) 1951',
            'Department of Personnel (DOP) Rajasthan',
            'Finance Department Rajasthan',
            'Service Book & DDO Compliance',
          ]
        : linkCtx!.pillar.statutoryEntities.slice(0, 6)
  ).map((entity) => ({
    '@type': 'Thing',
    name: entity,
  }));
  const uniqueFormKeywords =
    route.kind === 'workspace' && UNIQUE_OFFICIAL_FORM_SEO[route.id]
      ? UNIQUE_OFFICIAL_FORM_SEO[route.id].keywords
      : [];
  const routeKeywords = legalMeta
    ? legalMeta.keywords
    : mergeRouteKeywords(
        routePath,
        [...uniqueFormKeywords, ...getClusterKeywordsForPath(routePath)],
        linkCtx!.pillar.primaryKeywords,
        14,
      );
  const keywordsStr = routeKeywords.join(', ');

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

  const hasSpeakableSelectors = prerenderedRoot.includes('aeo-direct-answer');
  const speakableSpec = {
    '@type': 'SpeakableSpecification',
    cssSelector: ['h1', '.aeo-direct-answer', '.aeo-faq-answer'],
  };
  const educationalAudience = {
    '@type': 'EducationalAudience',
    educationalRole: legalMeta
      ? legalMeta.audience
      : 'teacher, school principal, PEEO, DDO, Rajasthan government employee',
  };

  const isToolInfographicRoute = !noindex && isStandaloneToolRoute(route);
  const toolInfographicUrl = isToolInfographicRoute
    ? `${SITE_ORIGIN}${getInfographicPath(routePath)}`
    : null;

  const pageSchema =
    rich.schemaType === 'WebApplication'
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          '@id': `${canonicalUrl}#webapp`,
          name: title,
          url: canonicalUrl,
          dateModified: rich.updatedISO,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'All',
          isAccessibleForFree: true,
          inLanguage: isHi ? 'hi-IN' : 'en-IN',
          description,
          ...(toolInfographicUrl ? {image: toolInfographicUrl} : {}),
          audience: educationalAudience,
          about: aboutEntities,
          keywords: keywordsStr,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'INR',
          },
          isPartOf: {'@id': WEBSITE_ID},
          publisher: {'@id': ORG_ID},
        }
      : rich.schemaType === 'Dataset'
        ? {
            '@context': 'https://schema.org',
            '@type': 'Dataset',
            '@id': `${canonicalUrl}#dataset`,
            name: title,
            url: canonicalUrl,
            dateModified: rich.updatedISO,
            inLanguage: isHi ? 'hi-IN' : 'en-IN',
            description,
            isAccessibleForFree: true,
            about: aboutEntities,
            keywords: keywordsStr,
            spatialCoverage: 'Rajasthan, India',
            license: 'https://creativecommons.org/licenses/by-nc/4.0/',
            creator: {'@id': ORG_ID},
            isPartOf: {'@id': WEBSITE_ID},
          }
        : rich.schemaType === 'Article'
          ? {
              '@context': 'https://schema.org',
              '@type': 'Article',
              '@id': `${canonicalUrl}#article`,
              headline: title,
              url: canonicalUrl,
              image: OG_IMAGE_URL,
              isAccessibleForFree: true,
              datePublished: rich.updatedISO,
              dateModified: rich.updatedISO,
              wordCount,
              inLanguage: isHi ? 'hi-IN' : 'en-IN',
              description,
              ...(hasSpeakableSelectors ? {speakable: speakableSpec} : {}),
              audience: educationalAudience,
              about: aboutEntities,
              keywords: keywordsStr,
              author: {
                '@type': 'Person',
                '@id': `${SITE_ORIGIN}/about-us#author-rajeshwar-sharma`,
                honorificPrefix: 'Dr.',
                name: 'Dr. Rajeshwar Sharma',
                jobTitle: 'Senior Rajasthan Education & DDO Payroll Analyst',
                description:
                  'Independent Rajasthan education administration & payroll reviewer specializing in RCS (Revised Pay) Rules 2017, RSR 1951, IFMS 3.0 DDO billing, and ShalaDarpan compliance.',
                knowsAbout: [
                  'Rajasthan Civil Services (Revised Pay) Rules 2017',
                  'Rajasthan Service Rules (RSR) 1951',
                  'IFMS 3.0 & PayManager DDO Payroll',
                  'ShalaDarpan & Shivira Academic Administration',
                ],
                url: `${SITE_ORIGIN}/about-us#editorial-desk`,
                worksFor: {'@id': ORG_ID},
              },
              publisher: {'@id': ORG_ID},
              isPartOf: {'@id': WEBSITE_ID},
            }
          : {
              '@context': 'https://schema.org',
              '@type': rich.schemaType,
              '@id': `${canonicalUrl}#webpage`,
              name: title,
              url: canonicalUrl,
              dateModified: rich.updatedISO,
              isAccessibleForFree: true,
              inLanguage: isHi ? 'hi-IN' : 'en-IN',
              description,
              audience: educationalAudience,
              about: aboutEntities,
              keywords: keywordsStr,
              isPartOf: {'@id': WEBSITE_ID},
              publisher: {'@id': ORG_ID},
            };

  const extraHeadTags: string[] = [];

  if (!noindex) {
    extraHeadTags.push(
      `<meta name="keywords" content="${escapeHtml(keywordsStr)}" />`,
      `<link rel="alternate" hreflang="en-IN" href="${escapeHtml(enCanonicalUrl)}" />`,
      `<link rel="alternate" hreflang="hi-IN" href="${escapeHtml(hiCanonicalUrl)}" />`,
      `<link rel="alternate" hreflang="x-default" href="${escapeHtml(enCanonicalUrl)}" />`,
    );
  }

  // Only emit OpenGraph article:* meta tags on pages with og:type="article"
  if (ogType === 'article' && linkCtx && !noindex) {
    extraHeadTags.push(
      `<meta property="article:section" content="${escapeHtml(linkCtx.pillar.shortTitle.en)}" />`,
      `<meta property="article:modified_time" content="${escapeHtml(rich.updatedISO)}T00:00:00+05:30" />`,
    );
  }

  if (route.kind === 'portals') {
    extraHeadTags.push(
      '<link rel="manifest" href="/portals-manifest.webmanifest" />',
    );
  }

  if (route.kind === 'apps') {
    extraHeadTags.push(
      '<link rel="manifest" href="/manifest.webmanifest" />',
    );
    if (!noindex) {
      const mobileAppSchema = {
        '@context': 'https://schema.org',
        '@type': 'MobileApplication',
        '@id': `${canonicalUrl}#mobile-app`,
        name: isHi ? 'शाला सहायक मोबाइल ऐप (PWA)' : 'ShalaSahayak Mobile App (PWA)',
        operatingSystem: 'Android, iOS, Windows, macOS',
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'Government School Management & Teacher Utility',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'INR',
        },
        url: canonicalUrl,
        installUrl: canonicalUrl,
        description,
        inLanguage: isHi ? 'hi-IN' : 'en-IN',
        publisher: { '@id': ORG_ID },
        featureList: [
          '100% Free Offline-Ready Progressive Web App (PWA)',
          'Daily MDM & Bal Gopal 4-Number Entry & Stock Register',
          'DA, MACP, Pay Fixation & 8th CPC Salary Calculators',
          '19 Official Rajasthan Service Forms & Print-Ready PDFs',
          'Private Device-Only Local Storage with Backup & Restore',
        ],
      };
      extraHeadTags.push(
        `<script type="application/ld+json" id="ld-mobile-app">${safeJsonLd(mobileAppSchema)}</script>`,
      );
    }
  }

  if (!noindex) {
    extraHeadTags.push(
      `<script type="application/ld+json" id="ld-page-schema">${safeJsonLd(pageSchema)}</script>`,
    );
    if (toolInfographicUrl) {
      const imageObjectSchema = {
        '@context': 'https://schema.org',
        '@type': 'ImageObject',
        '@id': `${canonicalUrl}#infographic`,
        name: `${rich.blogHeadline[lang]} — Infographic`,
        caption: `${rich.blogHeadline[lang]} — Free Bilingual Visual Guide & Workflow Infographic on ShalaSahayak.in`,
        description,
        contentUrl: toolInfographicUrl,
        url: toolInfographicUrl,
        thumbnailUrl: toolInfographicUrl,
        encodingFormat: 'image/svg+xml',
        width: 1200,
        height: 630,
        inLanguage: isHi ? 'hi-IN' : 'en-IN',
        representativeOfPage: true,
        isAccessibleForFree: true,
        creator: {'@id': ORG_ID},
        copyrightNotice: '© ShalaSahayak.in',
        creditText: 'ShalaSahayak.in',
      };
      extraHeadTags.push(
        `<script type="application/ld+json" id="ld-tool-infographic">${safeJsonLd(imageObjectSchema)}</script>`,
      );
    }
  }

  // Emit ItemList JSON-LD for Pillar Pages, Topical Map Hub, and Semantic Cluster Map
  if (!noindex && route.kind === 'pillar') {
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
  } else if (!noindex && route.kind === 'topical-map') {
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
  } else if (!noindex && route.kind === 'cluster-map') {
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
  }

  // Emit FAQPage JSON-LD (Question & Answer rich snippet schema) for all blog & Article pages with visible FAQs
  if (!noindex && (route.kind === 'blog' || rich.schemaType === 'Article')) {
    const rawFaqs =
      route.kind === 'blog'
        ? (getBlogPostBySlug(route.slug) ?? BLOG_POSTS[0]).faqs.map((f) => ({
            question: (isHi ? f.qHi : f.qEn).trim(),
            answer: (isHi ? f.aHi : f.aEn).trim(),
          }))
        : rich.faqs.map((f) => ({
            question: (isHi ? f.question.hi : f.question.en).trim(),
            answer: (isHi ? f.answer.hi : f.answer.en).trim(),
          }));

    const validFaqs = rawFaqs.filter(
      (item) => item.question.length > 0 && item.answer.length > 0,
    );

    if (validFaqs.length > 0) {
      const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        inLanguage: isHi ? 'hi-IN' : 'en-IN',
        mainEntity: validFaqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      };
      extraHeadTags.push(
        `<script type="application/ld+json" id="ld-faq">${safeJsonLd(faqSchema)}</script>`,
      );
    }
  }

  if (extraHeadTags.length > 0) {
    html = html.replace('</head>', `    ${extraHeadTags.join('\n    ')}\n  </head>`);
  }

  html = html.replace('<div id="root"></div>', `<div id="root">\n${prerenderedRoot}\n    </div>`);
  return html;
}

/**
 * Generates a dedicated static 404.html (used natively by Cloudflare Pages and Express
 * to return real HTTP 404 Not Found with noindex instead of soft-404ing to 200 index.html).
 */
function buildStatic404Html(templateHtml: string): string {
  let html = templateHtml;
  const title = '404 — Page Not Found | ShalaSahayak';
  const description =
    'The requested ShalaSahayak page could not be found. Browse Rajasthan teacher calculators, DA arrear sheets, IFMS 3.0 tools, and Shivira guides.';

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/>/i,
    '<meta name="robots" content="noindex, nofollow" />',
  );
  html = html.replace(
    /<meta\s+name="googlebot"[\s\S]*?\/>/i,
    '<meta name="googlebot" content="noindex, nofollow" />',
  );
  html = html.replace(
    /<meta\s+name="bingbot"[\s\S]*?\/>/i,
    '<meta name="bingbot" content="noindex, nofollow" />',
  );
  html = html.replace(
    /\s*<script[^>]*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[\s\S]*?<\/script>/i,
    '',
  );
  html = html.replace(
    /\s*<script type="application\/ld\+json" id="ld-organization">[\s\S]*?<\/script>/i,
    '',
  );
  html = html.replace(
    /\s*<script type="application\/ld\+json" id="ld-website">[\s\S]*?<\/script>/i,
    '',
  );
  html = html.replace(
    /\s*<script type="application\/ld\+json" id="ld-breadcrumb">[\s\S]*?<\/script>/i,
    '',
  );

  const notFoundBody = [
    '<main style="max-width:720px;margin:4rem auto;padding:2rem;font-family:\'Plus Jakarta Sans\',system-ui,sans-serif;line-height:1.6;">',
    `<p style="display:flex;align-items:center;gap:0.5rem;font-weight:700;color:#4338ca;letter-spacing:0.06em;text-transform:uppercase;font-size:0.8rem;"><img src="${BRAND_LOGO_PATH}" width="24" height="24" alt="ShalaSahayak" style="border-radius:5px;object-fit:contain;background:#fff;" /><span>HTTP 404 · ShalaSahayak.in</span></p>`,
    '<h1 style="font-size:1.85rem;font-weight:700;margin:0.5rem 0 1rem;">Page Not Found (पृष्ठ उपलब्ध नहीं है)</h1>',
    '<p>The page you requested does not exist or has moved to a clean extensionless URL. Use the links below to continue to ShalaSahayak Rajasthan Education tools.</p>',
    '<ul style="margin-top:1.25rem;line-height:2;">',
    '<li><a href="/">ShalaSahayak Main Hub (मुख्य केंद्र)</a></li>',
    `<li><a href="${escapeHtml(getWorkspaceHref('eighth-cpc'))}">8th Pay Commission Salary Calculator</a></li>`,
    `<li><a href="${escapeHtml(getWorkspaceHref('da-orders-ifms'))}">DA Order (60%→63%) &amp; IFMS 3.0 Salary Slip Guide</a></li>`,
    `<li><a href="${escapeHtml(getWorkspaceHref('employee-suite'))}">67+ Rajasthan Employee &amp; School Utility Suite</a></li>`,
    `<li><a href="${escapeHtml(getTopicalMapHref())}">Topical Authority Map (All 7 Pillars)</a></li>`,
    '</ul>',
    '</main>',
  ].join('\n');

  html = html.replace('<div id="root"></div>', `<div id="root">\n${notFoundBody}\n    </div>`);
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
  req: {method?: string; url?: string},
  res: {
    statusCode: number;
    setHeader: (name: string, value: string | number) => void;
    end: (chunk?: string) => void;
  },
): boolean {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !req.url) return false;
  const [pathname] = req.url.split('?');

  if (pathname === '/sitemap.xml') {
    sendDiscoveryResponse(
      req.method,
      res,
      'application/xml; charset=utf-8',
      buildSitemapXml(SITE_ORIGIN),
    );
    return true;
  }
  if (pathname === '/sitemap_index.xml') {
    sendDiscoveryResponse(
      req.method,
      res,
      'application/xml; charset=utf-8',
      buildSitemapIndexXml(SITE_ORIGIN),
    );
    return true;
  }
  if (pathname === '/rss.xml') {
    sendDiscoveryResponse(
      req.method,
      res,
      'application/rss+xml; charset=utf-8',
      buildRssXml(SITE_ORIGIN),
    );
    return true;
  }
  if (pathname === '/robots.txt') {
    sendDiscoveryResponse(
      req.method,
      res,
      'text/plain; charset=utf-8',
      buildRobotsTxt(SITE_ORIGIN),
    );
    return true;
  }
  if (pathname === '/llms.txt') {
    sendDiscoveryResponse(
      req.method,
      res,
      'text/plain; charset=utf-8',
      buildLlmsTxt(SITE_ORIGIN),
    );
    return true;
  }
  if (pathname === '/llms-full.txt') {
    sendDiscoveryResponse(
      req.method,
      res,
      'text/plain; charset=utf-8',
      buildLlmsFullTxt(SITE_ORIGIN),
    );
    return true;
  }
  if (pathname === '/ads.txt') {
    sendDiscoveryResponse(
      req.method,
      res,
      'text/plain; charset=utf-8',
      buildAdsTxt(),
    );
    return true;
  }
  if (pathname === '/ai-catalog.json') {
    sendDiscoveryResponse(
      req.method,
      res,
      'application/json; charset=utf-8',
      buildAiCatalogJson(SITE_ORIGIN),
    );
    return true;
  }
  if (pathname && pathname.startsWith('/infographics/') && pathname.endsWith('.svg')) {
    const slug = pathname.slice('/infographics/'.length, -'.svg'.length);
    const svg = getInfographicMap().get(slug);
    if (svg) {
      sendDiscoveryResponse(
        req.method,
        res,
        'image/svg+xml; charset=utf-8',
        svg,
      );
      return true;
    }
  }
  for (const keyToken of INDEXNOW_HOSTED_KEYS) {
    if (pathname === `/${keyToken}.txt`) {
      sendDiscoveryResponse(req.method, res, 'text/plain; charset=utf-8', keyToken);
      return true;
    }
  }
  if (pathname && /^\/.*\.(xml|webmanifest)$/i.test(pathname)) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end(req.method === 'HEAD' ? undefined : 'Not Found');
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

        if ((req.method === 'GET' || req.method === 'HEAD') && req.url) {
          const [pathname, query] = req.url.split('?');
          if (pathname) {
            // Permanent 301 redirect from legacy .html routes to extensionless canonical URLs
            const redirectTarget = getLegacyHtmlRedirectTarget(pathname);
            if (redirectTarget) {
              res.statusCode = 301;
              res.setHeader('Location', query ? `${redirectTarget}?${query}` : redirectTarget);
              res.end();
              return;
            }
          }
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (handleDiscoveryEndpoint(req, res)) return;

        if ((req.method === 'GET' || req.method === 'HEAD') && req.url) {
          const [pathname, query] = req.url.split('?');
          if (pathname) {
            const redirectTarget = getLegacyHtmlRedirectTarget(pathname);
            if (redirectTarget) {
              res.statusCode = 301;
              res.setHeader('Location', query ? `${redirectTarget}?${query}` : redirectTarget);
              res.end();
              return;
            }
            // Return true HTTP 404 for unknown paths on preview server
            if (
              !pathname.startsWith('/assets/') &&
              !pathname.startsWith('/api/') &&
              !isKnownIndexablePath(pathname) &&
              !/\.(css|js|png|jpe?g|webp|gif|svg|ico|woff2?|map|pdf)$/i.test(pathname)
            ) {
              const dist404 = path.resolve(__dirname, 'dist/404.html');
              res.statusCode = 404;
              if (fs.existsSync(dist404) && !/\.[a-z0-9]{1,8}$/i.test(pathname)) {
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.end(req.method === 'HEAD' ? undefined : fs.readFileSync(dist404, 'utf-8'));
              } else {
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end(req.method === 'HEAD' ? undefined : 'Not Found');
              }
              return;
            }
          }
        }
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
      const indexableRoutes = getAllIndexableRoutes();
      const noindexRoutes: AppRoute[] = Array.from(NOINDEX_SUITE_SLUGS).map((slug) => ({
        kind: 'suite-tool',
        slug,
      }));
      const allRoutesToRender: AppRoute[] = [...indexableRoutes, ...noindexRoutes];

      for (const route of allRoutesToRender) {
        const routePath = getRoutePath(route);
        const enHtml = buildStaticHtmlForRoute(templateHtml, route, 'en');
        const hiHtml = buildStaticHtmlForRoute(templateHtml, route, 'hi');

        if (routePath === '/') {
          // Canonical English root
          fs.writeFileSync(indexHtmlPath, enHtml, 'utf-8');
          // Dedicated Hindi canonical landing page (/hi)
          fs.writeFileSync(path.join(distDir, 'hi.html'), hiHtml, 'utf-8');
          // HTTP 200 English alias (/en) canonicalizing to root /
          fs.writeFileSync(path.join(distDir, 'en.html'), enHtml, 'utf-8');
        } else {
          const cleanRel = routePath.replace(/^\//, '');
          // Canonical English page (/<route>)
          const outEnPath = path.join(distDir, `${cleanRel}.html`);
          fs.mkdirSync(path.dirname(outEnPath), {recursive: true});
          fs.writeFileSync(outEnPath, enHtml, 'utf-8');

          // Dedicated Hindi canonical page (/hi/<route>)
          const outHiPath = path.join(distDir, 'hi', `${cleanRel}.html`);
          fs.mkdirSync(path.dirname(outHiPath), {recursive: true});
          fs.writeFileSync(outHiPath, hiHtml, 'utf-8');

          // HTTP 200 English alias (/en/<route>) canonicalizing to /<route>
          const outEnAliasPath = path.join(distDir, 'en', `${cleanRel}.html`);
          fs.mkdirSync(path.dirname(outEnAliasPath), {recursive: true});
          fs.writeFileSync(outEnAliasPath, enHtml, 'utf-8');
        }
      }

      // Emit real static dist/404.html (disables Cloudflare Pages SPA 200 soft-404 fallback)
      fs.writeFileSync(path.join(distDir, '404.html'), buildStatic404Html(templateHtml), 'utf-8');

      const generatedFiles: Record<string, string> = {
        'sitemap.xml': buildSitemapXml(SITE_ORIGIN),
        'sitemap_index.xml': buildSitemapIndexXml(SITE_ORIGIN),
        'robots.txt': buildRobotsTxt(SITE_ORIGIN),
        'ads.txt': buildAdsTxt(),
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

      // Emit unique per-tool infographic SVGs into dist/infographics/ for Google Image Search
      const infographicsDir = path.join(distDir, 'infographics');
      fs.mkdirSync(infographicsDir, {recursive: true});
      for (const [slug, svg] of getInfographicMap().entries()) {
        fs.writeFileSync(path.join(infographicsDir, `${slug}.svg`), svg, 'utf-8');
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
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
                return 'vendor-react';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('docx') || id.includes('jszip') || id.includes('xlsx')) {
                return 'vendor-office';
              }
              return undefined;
            }
            if (
              id.includes('/src/utils/routes') ||
              id.includes('/src/utils/siteConstants') ||
              id.includes('/src/data/portalsAndTools') ||
              id.includes('/src/data/subdomains') ||
              id.includes('/src/data/toolDirectory') ||
              id.includes('/src/data/contentIndex') ||
              id.includes('/src/data/i18n')
            ) {
              return 'app-core';
            }
            if (id.includes('/src/data/employeeSuiteCatalog')) {
              return 'data-suite-catalog';
            }
            if (id.includes('/src/data/blogPosts')) {
              return 'data-blogs';
            }
            if (
              id.includes('/src/data/pageSeoContent') ||
              id.includes('/src/data/seoKeywordGraph')
            ) {
              return 'data-seo-content';
            }
            if (
              id.includes('/src/data/deepGuidesPayFinance') ||
              id.includes('/src/data/deepGuidesRulesTax') ||
              id.includes('/src/data/deepGuidesSchoolAdmin') ||
              id.includes('/src/data/circularsAndGuides')
            ) {
              return 'data-deep-guides';
            }
            if (id.includes('/src/data/topicalMap') || id.includes('/src/data/comparisons')) {
              return 'data-topical-map';
            }
            return undefined;
          },
        },
      },
    },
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
