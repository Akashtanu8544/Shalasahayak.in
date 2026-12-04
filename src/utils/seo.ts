import type { Language, SubdomainConfig } from '../types/portal';

/**
 * Synchronizes document title, meta description, canonical URL, OpenGraph tags,
 * and BreadcrumbList JSON-LD whenever the active subdomain or language changes.
 */
export function syncDocumentSeo(subdomain: SubdomainConfig, lang: Language): void {
  const isMain = subdomain.id === 'main';
  const title = isMain
    ? lang === 'hi'
      ? 'शाला सहायक – राजस्थान विद्यालय पोर्टल, कैलकुलेटर और गाइड'
      : 'ShalaSahayak – Rajasthan School Portals, Tools & Guides'
    : lang === 'hi'
      ? `${subdomain.title.hi} – शाला सहायक`
      : `${subdomain.title.en} – ShalaSahayak`;

  const description = isMain
    ? lang === 'hi'
      ? 'राजस्थान के शिक्षकों, संस्थाप्रधानों व पीईईओ के लिए शांत और तेज़ केंद्र — शाला दर्पण, IFMS 3.0, PayManager, एमडीएम कैलकुलेटर, परिपत्र और गाइड।'
      : 'Calm, fast home base for Rajasthan teachers, school heads, and PEEOs. Access ShalaDarpan, IFMS 3.0, PayManager, MDM calculators, circulars, and guides.'
    : subdomain.summary[lang];

  document.title = title;
  document.documentElement.lang = lang;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.content = content;
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[property="og:url"]', subdomain.url);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);

  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.href = subdomain.url;
  }

  // Update BreadcrumbList JSON-LD dynamically
  const breadcrumbEl = document.getElementById('ld-breadcrumb');
  if (breadcrumbEl) {
    const items = [
      {
        '@type': 'ListItem',
        position: 1,
        name: lang === 'hi' ? 'मुख्य केंद्र' : 'Main Hub',
        item: 'https://shalasahayak.in/',
      },
    ];

    if (!isMain) {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: subdomain.navLabel[lang],
        item: subdomain.url,
      });
    }

    breadcrumbEl.textContent = JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items,
      },
      null,
      2
    );
  }
}
