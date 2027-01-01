import type { Language } from '../types/portal';
import { extractLocaleFromPath, getLocalizedPath } from './routes';
import { BRAND_LOGO_PATH, SOCIAL_PROFILES } from './siteConstants';

export interface PageSeoMetadata {
  title: string;
  description: string;
  path: string;
  canonicalUrl: string;
  breadcrumb: Array<{ name: string; path: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  itemList?: Array<{ name: string; path: string; description?: string }>;
  aboutEntities?: string[];
  keywords?: string[];
  relatedToolUrls?: string[];
  wordCount?: number;
  modifiedTime?: string;
  articleSection?: string;
  schemaType?: 'WebApplication' | 'Article' | 'CollectionPage' | 'WebPage' | 'Dataset';
  noindex?: boolean;
  robotsMode?: 'index' | 'noindex-follow' | 'noindex-nofollow';
}

const SITE_ORIGIN = 'https://shalasahayak.in';
const ORG_ID = `${SITE_ORIGIN}/#organization`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const OG_IMAGE_URL = `${SITE_ORIGIN}/assets/og-shalasahayak-1200x630.jpg`;
const LOGO_URL = `${SITE_ORIGIN}${BRAND_LOGO_PATH}`;

const SPEAKABLE_SPEC = {
  '@type': 'SpeakableSpecification',
  cssSelector: ['h1', '.aeo-direct-answer', '.aeo-faq-answer'],
};

const EDUCATIONAL_AUDIENCE = {
  '@type': 'EducationalAudience',
  educationalRole: 'teacher, school principal, PEEO, DDO, Rajasthan government employee',
};

function upsertJsonLd(id: string, payload: Record<string, unknown> | null): void {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!payload) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.id = id;
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(payload, null, 2);
}

/**
 * Builds clean top-level Organization JSON-LD (with 192x192 PNG logo, sameAs & E-E-A-T policies)
 * for the homepage ONLY.
 */
function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'ShalaSahayak',
    alternateName: 'शाला सहायक',
    description:
      'Independent bilingual Rajasthan Education Department utility portal providing 100% browser-side 7th/8th CPC salary, DA arrear (60%–63%), IFMS 3.0, ShalaDarpan, RBSE exam, Shivira, and MDM calculators and official formats.',
    url: `${SITE_ORIGIN}/`,
    sameAs: SOCIAL_PROFILES.map((profile) => profile.url),
    mainEntityOfPage: `${SITE_ORIGIN}/about-us#editorial-desk`,
    publishingPrinciples: `${SITE_ORIGIN}/disclaimer`,
    correctionsPolicy: `${SITE_ORIGIN}/contact-us`,
    knowsLanguage: ['en-IN', 'hi-IN'],
    logo: {
      '@type': 'ImageObject',
      url: LOGO_URL,
      width: 554,
      height: 554,
    },
    areaServed: {
      '@type': 'State',
      name: 'Rajasthan',
      containedInPlace: {
        '@type': 'Country',
        name: 'India',
      },
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'editorial support',
      email: 'support@shalasahayak.in',
      availableLanguage: ['English', 'Hindi'],
    },
    knowsAbout: [
      'ShalaDarpan Staff Window & Beneficiary Portal',
      'Shivira Panchang 2026-27 Rajasthan',
      'IFMS 3.0 Rajasthan Salary Slip & PayManager',
      'Rajasthan DA Order 60% to 63% & Arrear Sheet',
      'Rajasthan 7th & 8th Pay Commission Calculator',
      'RGHS OPD/IPD Limit, GPF 2004 & SI Deduction Slabs',
      'GA-55 Income Tax Calculation Form Rajasthan',
      'MACP 9-18-27 Pay Fixation Rules Rajasthan',
      'PM POSHAN Mid-Day Meal Cooking Cost 2026 Rajasthan',
      'Rajasthan Service Rules (RSR) 1951 & OPS vs NPS vs UPS',
      'RBSE Board Exam Seating Plan & CCE Grading',
    ],
  };
}

/**
 * Builds clean top-level WebSite JSON-LD for the homepage ONLY (without broken SearchAction).
 */
function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_ORIGIN}/`,
    name: 'ShalaSahayak',
    alternateName: 'शाला सहायक',
    description:
      'Independent bilingual utility hub for Rajasthan Education Department teachers, Principals, PEEOs, DDOs, and staff.',
    inLanguage: ['en-IN', 'hi-IN'],
    publisher: {
      '@id': ORG_ID,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_ORIGIN}/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Synchronizes <title>, meta description, robots, canonical URL, hreflang, OpenGraph (1200x630),
 * Twitter cards, and clean Schema.org JSON-LD (linked @id Organization/WebSite on `/` only,
 * BreadcrumbList, Primary Page with SpeakableSpecification & about entities, ItemList, and visible FAQPage).
 */
export function syncPageSeo(meta: PageSeoMetadata, lang: Language): void {
  document.title = meta.title;
  document.documentElement.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  document.documentElement.classList.toggle('lang-hi', lang === 'hi');

  const setMeta = (selector: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el && selector.startsWith('meta[')) {
      el = document.createElement('meta');
      const attrMatch = selector.match(/meta\[(name|property)="([^"]+)"\]/);
      if (attrMatch) {
        el.setAttribute(attrMatch[1], attrMatch[2]);
        document.head.appendChild(el);
      }
    }
    if (el) el.content = content;
  };

  const removeMeta = (selector: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.remove();
  };

  const rawCleanPath = meta.path === '/' ? '/' : meta.path.replace(/\.html$/i, '');
  const basePath = extractLocaleFromPath(rawCleanPath).strippedPath || '/';
  const enPath = basePath;
  const hiPath = getLocalizedPath(basePath, 'hi');
  const enUrl = `${SITE_ORIGIN}${enPath}`;
  const hiUrl = `${SITE_ORIGIN}${hiPath}`;
  const liveUrl = lang === 'hi' ? hiUrl : enUrl;
  const ogType = meta.schemaType === 'Article' ? 'article' : 'website';
  const effectiveRobotsMode =
    meta.robotsMode ?? (meta.noindex ? 'noindex-nofollow' : 'index');
  const isNoindex = effectiveRobotsMode !== 'index';
  const robotsValue =
    effectiveRobotsMode === 'noindex-nofollow'
      ? 'noindex, nofollow'
      : effectiveRobotsMode === 'noindex-follow'
        ? 'noindex, follow'
        : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  setMeta('meta[name="robots"]', robotsValue);
  setMeta('meta[name="googlebot"]', robotsValue);
  setMeta('meta[name="bingbot"]', robotsValue);
  setMeta('meta[name="description"]', meta.description);
  removeMeta('meta[name="keywords"]');

  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[property="og:url"]', liveUrl);
  setMeta('meta[property="og:type"]', ogType);
  setMeta('meta[property="og:locale"]', lang === 'hi' ? 'hi_IN' : 'en_IN');
  setMeta('meta[property="og:locale:alternate"]', lang === 'hi' ? 'en_IN' : 'hi_IN');
  setMeta('meta[property="og:image"]', OG_IMAGE_URL);
  setMeta('meta[property="og:image:type"]', 'image/jpeg');
  setMeta('meta[property="og:image:width"]', '1200');
  setMeta('meta[property="og:image:height"]', '630');
  setMeta('meta[property="og:image:alt"]', meta.title);

  // Only emit OpenGraph article:* tags when og:type is 'article'
  if (ogType === 'article' && !isNoindex) {
    if (meta.articleSection) {
      setMeta('meta[property="article:section"]', meta.articleSection);
    } else {
      removeMeta('meta[property="article:section"]');
    }
    if (meta.modifiedTime) {
      setMeta('meta[property="article:modified_time"]', `${meta.modifiedTime}T00:00:00+05:30`);
    } else {
      removeMeta('meta[property="article:modified_time"]');
    }
  } else {
    removeMeta('meta[property="article:section"]');
    removeMeta('meta[property="article:modified_time"]');
  }

  setMeta('meta[name="twitter:card"]', 'summary_large_image');
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);
  setMeta('meta[name="twitter:image"]', OG_IMAGE_URL);
  setMeta('meta[name="twitter:image:alt"]', meta.title);

  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.href = liveUrl;
  }

  // Reciprocal bilingual hreflang tags (en-IN, hi-IN, x-default)
  const upsertHreflang = (hreflang: string, href: string | null) => {
    const selector = `link[rel="alternate"][hreflang="${hreflang}"]`;
    let el = document.querySelector<HTMLLinkElement>(selector);
    if (!href) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('link');
      el.rel = 'alternate';
      el.hreflang = hreflang;
      document.head.appendChild(el);
    }
    el.href = href;
  };
  if (isNoindex) {
    upsertHreflang('en-IN', null);
    upsertHreflang('hi-IN', null);
    upsertHreflang('x-default', null);
  } else {
    upsertHreflang('en-IN', enUrl);
    upsertHreflang('hi-IN', hiUrl);
    upsertHreflang('x-default', enUrl);
  }

  // Remove any legacy deprecated script IDs if present
  upsertJsonLd('ld-howto', null);
  upsertJsonLd('ld-product-rating', null);
  upsertJsonLd('ld-graph', null);
  upsertJsonLd('ld-faq', null);

  // 0. Root Organization + WebSite JSON-LD on homepage ONLY
  if (basePath === '/' && !isNoindex) {
    upsertJsonLd('ld-organization', buildOrganizationSchema());
    upsertJsonLd('ld-website', buildWebSiteSchema());
  } else {
    upsertJsonLd('ld-organization', null);
    upsertJsonLd('ld-website', null);
  }

  if (isNoindex) {
    upsertJsonLd('ld-breadcrumb', null);
    upsertJsonLd('ld-page-schema', null);
    upsertJsonLd('ld-itemlist', null);
    return;
  }

  // 1. BreadcrumbList JSON-LD
  upsertJsonLd('ld-breadcrumb', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: meta.breadcrumb.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: `${SITE_ORIGIN}${crumb.path === '/' ? '/' : crumb.path.replace(/\.html$/i, '')}`,
    })),
  });

  const aboutNodes =
    meta.aboutEntities && meta.aboutEntities.length > 0
      ? meta.aboutEntities.slice(0, 6).map((entity) => ({ '@type': 'Thing', name: entity }))
      : undefined;
  const keywordsStr =
    meta.keywords && meta.keywords.length > 0 ? meta.keywords.slice(0, 12).join(', ') : undefined;
  const relatedUrls =
    meta.relatedToolUrls && meta.relatedToolUrls.length > 0
      ? meta.relatedToolUrls.slice(0, 8).map((u) => (u.startsWith('http') ? u : `${SITE_ORIGIN}${u}`))
      : undefined;

  // 2. Primary Page Schema (linked to #organization & #website via @id + GEO entities + AEO Speakable)
  if (meta.schemaType === 'WebApplication') {
    upsertJsonLd('ld-page-schema', {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      '@id': `${liveUrl}#webapp`,
      name: meta.title,
      url: liveUrl,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      isAccessibleForFree: true,
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      description: meta.description,
      audience: EDUCATIONAL_AUDIENCE,
      ...(aboutNodes ? { about: aboutNodes } : {}),
      ...(keywordsStr ? { keywords: keywordsStr } : {}),
      ...(relatedUrls
        ? {
            isRelatedTo: relatedUrls.map((url) => ({
              '@type': 'WebApplication',
              url,
            })),
          }
        : {}),
      ...(meta.modifiedTime ? { dateModified: meta.modifiedTime } : {}),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      isPartOf: { '@id': WEBSITE_ID },
      publisher: { '@id': ORG_ID },
    });
  } else if (meta.schemaType === 'Article') {
    upsertJsonLd('ld-page-schema', {
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': `${liveUrl}#article`,
      headline: meta.title,
      description: meta.description,
      url: liveUrl,
      image: OG_IMAGE_URL,
      isAccessibleForFree: true,
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      speakable: SPEAKABLE_SPEC,
      audience: EDUCATIONAL_AUDIENCE,
      ...(aboutNodes ? { about: aboutNodes } : {}),
      ...(keywordsStr ? { keywords: keywordsStr } : {}),
      ...(meta.articleSection ? { articleSection: meta.articleSection } : {}),
      ...(meta.modifiedTime ? { datePublished: meta.modifiedTime, dateModified: meta.modifiedTime } : {}),
      ...(meta.wordCount ? { wordCount: meta.wordCount } : {}),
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
        worksFor: { '@id': ORG_ID },
      },
      publisher: { '@id': ORG_ID },
      isPartOf: { '@id': WEBSITE_ID },
    });
  } else if (meta.schemaType === 'Dataset') {
    upsertJsonLd('ld-page-schema', {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      '@id': `${liveUrl}#dataset`,
      name: meta.title,
      description: meta.description,
      url: liveUrl,
      isAccessibleForFree: true,
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      ...(aboutNodes ? { about: aboutNodes } : {}),
      ...(keywordsStr ? { keywords: keywordsStr } : {}),
      ...(meta.modifiedTime ? { dateModified: meta.modifiedTime } : {}),
      license: 'https://creativecommons.org/licenses/by-nc/4.0/',
      creator: { '@id': ORG_ID },
      isPartOf: { '@id': WEBSITE_ID },
      spatialCoverage: 'Rajasthan, India',
    });
  } else {
    upsertJsonLd('ld-page-schema', {
      '@context': 'https://schema.org',
      '@type': meta.schemaType ?? 'WebPage',
      '@id': `${liveUrl}#webpage`,
      name: meta.title,
      description: meta.description,
      url: liveUrl,
      isAccessibleForFree: true,
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      audience: EDUCATIONAL_AUDIENCE,
      ...(aboutNodes ? { about: aboutNodes } : {}),
      ...(keywordsStr ? { keywords: keywordsStr } : {}),
      ...(relatedUrls ? { relatedLink: relatedUrls } : {}),
      ...(meta.modifiedTime ? { dateModified: meta.modifiedTime } : {}),
      isPartOf: { '@id': WEBSITE_ID },
      publisher: { '@id': ORG_ID },
    });
  }

  // 3. ItemList JSON-LD for Pillar Pages, Topical Map & Cluster Map
  if (meta.itemList && meta.itemList.length > 0) {
    upsertJsonLd('ld-itemlist', {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: meta.title,
      numberOfItems: meta.itemList.length,
      itemListElement: meta.itemList.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        url: `${SITE_ORIGIN}${item.path === '/' ? '/' : item.path.replace(/\.html$/i, '')}`,
        ...(item.description ? { description: item.description } : {}),
      })),
    });
  } else {
    upsertJsonLd('ld-itemlist', null);
  }

  // Preserve FAQPage JSON-LD on Article/blog routes (managed by BlogArticlePage & SSR pre-render)
  if (meta.schemaType !== 'Article') {
    upsertJsonLd('ld-faq', null);
  }
}
