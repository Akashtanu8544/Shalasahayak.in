import type { Language } from '../types/portal';

export interface PageSeoMetadata {
  title: string;
  description: string;
  path: string;
  canonicalUrl: string;
  breadcrumb: Array<{ name: string; path: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  howToSteps?: Array<{ name: string; text: string }>;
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
 * Synchronizes <title>, meta description, canonical URL, OpenGraph, Twitter cards,
 * and Schema.org JSON-LD (BreadcrumbList, WebApplication/Article, HowTo, FAQPage)
 * for every individual .html page route.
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

  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[property="og:url"]', liveUrl);
  setMeta('meta[property="og:type"]', meta.schemaType === 'Article' ? 'article' : 'website');
  setMeta('meta[property="og:image"]', logoUrl);
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);
  setMeta('meta[name="twitter:image"]', logoUrl);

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

  // 2. Primary Page Schema (WebApplication / Article / CollectionPage)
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
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      author: {
        '@type': 'Organization',
        name: 'ShalaSahayak Editorial Desk',
      },
      publisher: {
        '@type': 'Organization',
        name: 'ShalaSahayak',
        url: SITE_ORIGIN,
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
    });
  }

  // 3. FAQPage Schema JSON-LD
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

  // 4. HowTo Schema JSON-LD for Step-by-Step Guide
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
