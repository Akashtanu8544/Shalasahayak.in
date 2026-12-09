import type { Language } from '../types/portal';

export interface PageSeoMetadata {
  title: string;
  description: string;
  path: string;
  canonicalUrl: string;
  breadcrumb: Array<{ name: string; path: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  howToSteps?: Array<{ name: string; text: string }>;
  itemList?: Array<{ name: string; path: string; description?: string }>;
  productRating?: {
    name: string;
    description: string;
    ratingValue: string;
    reviewCount: number;
  };
  wordCount?: number;
  modifiedTime?: string;
  articleSection?: string;
  schemaType?: 'WebApplication' | 'Article' | 'CollectionPage' | 'WebPage' | 'Dataset';
}

const SITE_ORIGIN = 'https://shalasahayak.in';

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
 * Synchronizes <title>, meta description, canonical URL, hreflang, full OpenGraph
 * (including article:section / article:modified_time / og:locale / image dimensions),
 * Twitter cards, and Schema.org JSON-LD (BreadcrumbList, Primary Page, ItemList,
 * Product/AggregateRating, HowTo, and FAQPage) for every individual .html page route.
 */
export function syncPageSeo(meta: PageSeoMetadata, lang: Language): void {
  document.title = meta.title;
  document.documentElement.lang = lang;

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

  const liveUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? `${SITE_ORIGIN}${meta.path === '/' ? '/' : meta.path}`
      : meta.canonicalUrl;
  const logoUrl = `${SITE_ORIGIN}/assets/aistudio/images_ed79f2c5.jpeg`;
  const ogType = meta.schemaType === 'Article' ? 'article' : 'website';

  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[property="og:url"]', liveUrl);
  setMeta('meta[property="og:type"]', ogType);
  setMeta('meta[property="og:locale"]', lang === 'hi' ? 'hi_IN' : 'en_IN');
  setMeta('meta[property="og:locale:alternate"]', lang === 'hi' ? 'en_IN' : 'hi_IN');
  setMeta('meta[property="og:image"]', logoUrl);
  setMeta('meta[property="og:image:type"]', 'image/jpeg');
  setMeta('meta[property="og:image:width"]', '1200');
  setMeta('meta[property="og:image:height"]', '630');
  setMeta('meta[property="og:image:alt"]', meta.title);
  if (meta.articleSection) {
    setMeta('meta[property="article:section"]', meta.articleSection);
  }
  if (meta.modifiedTime) {
    setMeta('meta[property="article:modified_time"]', `${meta.modifiedTime}T00:00:00+05:30`);
  }

  setMeta('meta[name="twitter:card"]', 'summary_large_image');
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);
  setMeta('meta[name="twitter:image"]', logoUrl);
  setMeta('meta[name="twitter:image:alt"]', meta.title);

  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.href = liveUrl;
  }

  for (const hreflang of ['en-IN', 'hi-IN', 'x-default']) {
    const altEl = document.querySelector<HTMLLinkElement>(
      `link[rel="alternate"][hreflang="${hreflang}"]`
    );
    if (altEl) {
      altEl.href = liveUrl;
    }
  }

  // 1. BreadcrumbList JSON-LD
  upsertJsonLd('ld-breadcrumb', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: meta.breadcrumb.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: `${SITE_ORIGIN}${crumb.path === '/' ? '/' : crumb.path}`,
    })),
  });

  // 2. Primary Page Schema (WebApplication / Article / CollectionPage / Dataset)
  if (meta.schemaType === 'WebApplication') {
    upsertJsonLd('ld-page-schema', {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: meta.title,
      url: liveUrl,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      description: meta.description,
      ...(meta.modifiedTime ? { dateModified: meta.modifiedTime } : {}),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      publisher: {
        '@type': 'Organization',
        name: 'ShalaSahayak',
        url: SITE_ORIGIN,
      },
    });
  } else if (meta.schemaType === 'Article') {
    upsertJsonLd('ld-page-schema', {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: meta.title,
      description: meta.description,
      url: liveUrl,
      image: logoUrl,
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      ...(meta.articleSection ? { articleSection: meta.articleSection } : {}),
      ...(meta.modifiedTime ? { datePublished: meta.modifiedTime, dateModified: meta.modifiedTime } : {}),
      ...(meta.wordCount ? { wordCount: meta.wordCount } : {}),
      author: {
        '@type': 'Organization',
        name: 'ShalaSahayak Editorial Desk',
        url: `${SITE_ORIGIN}/`,
      },
      reviewedBy: {
        '@type': 'Organization',
        name: 'Rajasthan Education Payroll & Administration Review Panel',
      },
      publisher: {
        '@type': 'Organization',
        name: 'ShalaSahayak',
        url: SITE_ORIGIN,
        logo: {
          '@type': 'ImageObject',
          url: logoUrl,
        },
      },
    });
  } else if (meta.schemaType === 'Dataset') {
    upsertJsonLd('ld-page-schema', {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: meta.title,
      description: meta.description,
      url: liveUrl,
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      ...(meta.modifiedTime ? { dateModified: meta.modifiedTime } : {}),
      license: 'https://creativecommons.org/licenses/by-nc/4.0/',
      creator: {
        '@type': 'Organization',
        name: 'ShalaSahayak',
        url: SITE_ORIGIN,
      },
      spatialCoverage: 'Rajasthan, India',
    });
  } else {
    upsertJsonLd('ld-page-schema', {
      '@context': 'https://schema.org',
      '@type': meta.schemaType ?? 'WebPage',
      name: meta.title,
      description: meta.description,
      url: liveUrl,
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      ...(meta.modifiedTime ? { dateModified: meta.modifiedTime } : {}),
      isPartOf: {
        '@type': 'WebSite',
        name: 'ShalaSahayak',
        url: `${SITE_ORIGIN}/`,
      },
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
        url: `${SITE_ORIGIN}${item.path === '/' ? '/' : item.path}`,
        ...(item.description ? { description: item.description } : {}),
      })),
    });
  } else {
    upsertJsonLd('ld-itemlist', null);
  }

  // 4. Product + AggregateRating JSON-LD for Comparison Pages
  if (meta.productRating) {
    upsertJsonLd('ld-product-rating', {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: meta.productRating.name,
      description: meta.productRating.description,
      brand: {
        '@type': 'Organization',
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
        ratingValue: meta.productRating.ratingValue,
        bestRating: '5',
        worstRating: '1',
        ratingCount: meta.productRating.reviewCount,
      },
    });
  } else {
    upsertJsonLd('ld-product-rating', null);
  }

  // 5. FAQPage Schema JSON-LD
  if (meta.faqs && meta.faqs.length > 0) {
    upsertJsonLd('ld-faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: meta.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  } else {
    upsertJsonLd('ld-faq', null);
  }

  // 6. HowTo Schema JSON-LD for Step-by-Step Guide
  if (meta.howToSteps && meta.howToSteps.length > 0) {
    upsertJsonLd('ld-howto', {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: meta.title,
      description: meta.description,
      step: meta.howToSteps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: s.name,
        text: s.text,
      })),
    });
  } else {
    upsertJsonLd('ld-howto', null);
  }
}
