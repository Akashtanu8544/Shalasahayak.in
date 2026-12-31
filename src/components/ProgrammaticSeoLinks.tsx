import { ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';
import { PORTAL_GUIDE_PAGES, getPortalPageHref } from '../data/portalPages';
import { ALL_UNIFIED_TOOLS, getCalculatorTools, getFormatTools } from '../data/toolDirectory';
import { PILLAR_TOPICS } from '../data/topicalMap';
import type { Language } from '../types/portal';
import {
  getAppsHref,
  getBlogHref,
  getClusterMapHref,
  getPillarHref,
  getPortalsHref,
  getSubdomainHref,
  getTopicalMapHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';

interface ProgrammaticSeoLinksProps {
  lang: Language;
  onNavigatePath?: (href: string) => void;
}

/**
 * Clean, crawlable Programmatic Internal SEO Link Directory ("Link Equity Mesh"):
 * Connects every major Rajasthan school tool, calculator, official format, portal login guide,
 * pillar hub, and latest blog within 2 clicks from the homepage using descriptive bilingual anchors.
 */
export function ProgrammaticSeoLinks({ lang, onNavigatePath }: ProgrammaticSeoLinksProps) {
  const isHi = lang === 'hi';
  const calcs = getCalculatorTools().slice(0, 12);
  const formats = getFormatTools().slice(0, 12);
  const topBlogs = BLOG_POSTS.slice(0, 8);
  const topPortals = PORTAL_GUIDE_PAGES.slice(0, 10);

  const handleNav = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e) && onNavigatePath) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <section
      aria-labelledby="seo-directory-heading"
      className="mt-12 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h2 id="seo-directory-heading" className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {isHi
              ? 'सम्पूर्ण राजस्थान शिक्षक संसाधन एवं इंटरनल लिंक डायरेक्टरी'
              : 'Complete Rajasthan Education Tool & Guide Directory'}
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {isHi
              ? `${ALL_UNIFIED_TOOLS.length}+ सक्रिय टूल्स, ${BLOG_POSTS.length}+ नियम गाइड व ${PORTAL_GUIDE_PAGES.length}+ आधिकारिक पोर्टल — सभी एक ही स्थान पर त्वरित लिंक।`
              : `Direct index links to ${ALL_UNIFIED_TOOLS.length}+ tools, ${BLOG_POSTS.length}+ bilingual rule guides, and ${PORTAL_GUIDE_PAGES.length}+ Rajasthan portals.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <a
            href={getTopicalMapHref()}
            onClick={handleNav(getTopicalMapHref())}
            className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? 'टॉपिकल अथॉरिटी मैप' : 'Topical Map'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={getClusterMapHref()}
            onClick={handleNav(getClusterMapHref())}
            className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? 'क्लस्टर मैप' : 'Cluster Map'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Column 1: Calculators */}
        <div>
          <h3 className="mb-2.5 text-sm font-bold text-[var(--text-primary)]">
            <a
              href={getWorkspaceHref('calculators-hub')}
              onClick={handleNav(getWorkspaceHref('calculators-hub'))}
              className="hover:text-[var(--accent-primary)]"
            >
              {isHi ? 'ऑनलाइन कैलकुलेटर' : 'Calculators'}
            </a>
          </h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {calcs.map((c) => (
              <li key={c.key}>
                <a
                  href={c.href}
                  onClick={handleNav(c.href)}
                  className="hover:text-[var(--accent-primary)] hover:underline"
                >
                  {c.shortTitle[lang]} — {c.title[lang]}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 2: Official Formats & Tools */}
        <div>
          <h3 className="mb-2.5 text-sm font-bold text-[var(--text-primary)]">
            <a
              href={getWorkspaceHref('formats-hub')}
              onClick={handleNav(getWorkspaceHref('formats-hub'))}
              className="hover:text-[var(--accent-primary)]"
            >
              {isHi ? 'सरकारी प्रपत्र एवं टूल्स' : 'Official Formats & Tools'}
            </a>
          </h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {formats.map((f) => (
              <li key={f.key}>
                <a
                  href={f.href}
                  onClick={handleNav(f.href)}
                  className="hover:text-[var(--accent-primary)] hover:underline"
                >
                  {f.shortTitle[lang]} — {f.title[lang]}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Official Portals & Core Hubs */}
        <div>
          <h3 className="mb-2.5 text-sm font-bold text-[var(--text-primary)]">
            <a
              href={getPortalsHref()}
              onClick={handleNav(getPortalsHref())}
              className="hover:text-[var(--accent-primary)]"
            >
              {isHi ? 'आधिकारिक पोर्टल व मोबाइल ऐप' : 'Official Portals & Hubs'}
            </a>
          </h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <li>
              <a
                href={getAppsHref()}
                onClick={handleNav(getAppsHref())}
                className="font-semibold text-[var(--accent-primary)] hover:underline"
              >
                {isHi ? 'शाला सहायक मोबाइल ऐप (PWA / Play Store)' : 'ShalaSahayak Mobile App (PWA & Android)'}
              </a>
            </li>
            {topPortals.map((p) => (
              <li key={p.slug}>
                <a
                  href={getPortalPageHref(p.slug)}
                  onClick={handleNav(getPortalPageHref(p.slug))}
                  className="hover:text-[var(--accent-primary)] hover:underline"
                >
                  {p.shortLabel[lang]} ({p.officialHost})
                </a>
              </li>
            ))}
            <li>
              <a
                href="/contributor"
                onClick={handleNav('/contributor')}
                className="hover:text-[var(--accent-primary)] hover:underline"
              >
                {isHi ? 'Contributor बनें — आजीवन कमाई' : 'Become a Contributor'}
              </a>
            </li>
          </ul>
        </div>

        {/* Column 4: Authority Pillars & Latest Blogs */}
        <div>
          <h3 className="mb-2.5 text-sm font-bold text-[var(--text-primary)]">
            <a
              href={getSubdomainHref('blogs')}
              onClick={handleNav(getSubdomainHref('blogs'))}
              className="hover:text-[var(--accent-primary)]"
            >
              {isHi ? 'नियम पिलर एवं नवीनतम ब्लॉग' : 'Rule Pillars & Blogs'}
            </a>
          </h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {PILLAR_TOPICS.slice(0, 5).map((p) => (
              <li key={p.slug}>
                <a
                  href={getPillarHref(p.slug)}
                  onClick={handleNav(getPillarHref(p.slug))}
                  className="font-medium hover:text-[var(--accent-primary)] hover:underline"
                >
                  {p.shortTitle[lang]}
                </a>
              </li>
            ))}
            {topBlogs.map((b) => (
              <li key={b.slug}>
                <a
                  href={getBlogHref(b.slug)}
                  onClick={handleNav(getBlogHref(b.slug))}
                  className="hover:text-[var(--accent-primary)] hover:underline"
                >
                  {isHi ? b.titleHi : b.titleEn}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
