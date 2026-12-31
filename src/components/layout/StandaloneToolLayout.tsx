import { lazy, Suspense, useMemo, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Calendar,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  Home,
  IdCard,
  Lightbulb,
  Wrench,
} from 'lucide-react';
import { getBlogPostsForToolPath } from '../../data/blogPosts';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../../data/contentIndex';
import {
  getPortalGuideBySlug,
  getPortalPageHref,
  type PortalPageSlug,
} from '../../data/portalPages';
import { getSemanticInterlinksForRoute } from '../../data/seoKeywordGraph';
import { getInternalLinkContextForRoute } from '../../data/topicalMap';
import type { Language } from '../../types/portal';
import {
  getBlogHref,
  getCircularHref,
  getGuideHref,
  getLocalizedPath,
  getPortalsHref,
  getRoutePath,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
  type AppRoute,
} from '../../utils/routes';
import { TELEGRAM_GROUP_URL } from '../../utils/siteConstants';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { Telegram3DIcon } from '../SocialShareBar';

const PageSeoContentSection = lazy(() =>
  import('../PageSeoContentSection').then((m) => ({ default: m.PageSeoContentSection }))
);

interface StandaloneToolLayoutProps {
  route: AppRoute;
  lang: Language;
  onNavigatePath: (href: string) => void;
  children: ReactNode;
}

/**
 * Picks 3 domain-relevant Rajasthan Government Portal Guide pages for the right sidebar
 * (e.g. MACP/Salary/DA/Tax -> IFMS 3.0, PayManager, ShalaDarpan Staff Window).
 */
function pickContextualPortalSlugs(routePath: string): PortalPageSlug[] {
  const p = routePath.toLowerCase();

  if (/(macp|acp|salary|fixation|da-|arrear|8th-pay|increment|hra|pl-|gpf|si-|rghs|ga-55|form-10e|pension|gratuity|pay-matrix|ddo|budget|bill|first-bill|divyang|surrender)/.test(p)) {
    return ['ifms-3-login', 'paymanager-login', 'shaladarpan-staff-login'];
  }
  if (/(mdm|poshan|cook|bal-gopal|ration)/.test(p)) {
    return ['pm-poshan-mdm-portal', 'shaladarpan-school-login', 'udise-plus-login'];
  }
  if (/(exam|seating|marksheet|cce|grade|percentage|duty-roster|rbse)/.test(p)) {
    return ['rbse-board-login', 'shaladarpan-school-login', 'shaladarpan-student-portal-login'];
  }
  if (/(lado|scholarship|udise|pen-|apaar|rte-|beneficiary|transport)/.test(p)) {
    return ['shaladarpan-beneficiary-portal-login', 'udise-plus-login', 'shaladarpan-school-login'];
  }
  if (/(shivira|holiday|working-days|activit|leave|ccl|medical)/.test(p)) {
    return ['shaladarpan-staff-login', 'shaladarpan-school-login', 'rajkaj-login'];
  }
  return ['shaladarpan-school-login', 'shaladarpan-staff-login', 'rajasthan-sso-login'];
}

/**
 * Standalone layout wrapper for every individual Calculator, Tool & Utility page.
 * Renders:
 * - Main Left Column: the interactive tool + its complete bilingual guide/rules/FAQ below.
 * - Sticky Right Sidebar: 3 contextual Official Portals (+ direct portal page links),
 *   related tools & calculators, related blogs/guides/circulars, and standalone hub links.
 */
export function StandaloneToolLayout({
  route,
  lang,
  onNavigatePath,
  children,
}: StandaloneToolLayoutProps) {
  const isHi = lang === 'hi';
  const basePath = getRoutePath(route);
  const toHref = (target: string) => getLocalizedPath(target, lang);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  // 1. Exactly 3 contextual official portals for this tool
  const portals = useMemo(() => {
    const slugs = pickContextualPortalSlugs(basePath);
    return slugs
      .map((s) => getPortalGuideBySlug(s))
      .filter((pg): pg is NonNullable<typeof pg> => Boolean(pg));
  }, [basePath]);

  // 2. Related tools & calculators (deduped)
  const relatedTools = useMemo(() => {
    const interlinks = getSemanticInterlinksForRoute(route, 6);
    const context = getInternalLinkContextForRoute(route, 6);
    const out: Array<{ href: string; label: string }> = [];
    const seen = new Set<string>([basePath]);

    for (const item of interlinks) {
      if (seen.has(item.href)) continue;
      seen.add(item.href);
      out.push({ href: item.href, label: item.anchor[lang] });
      if (out.length >= 6) break;
    }
    if (out.length < 6 && context) {
      for (const sib of context.siblings) {
        if (seen.has(sib.href)) continue;
        seen.add(sib.href);
        out.push({ href: sib.href, label: sib.title[lang] });
        if (out.length >= 6) break;
      }
    }
    return out;
  }, [basePath, lang, route]);

  // 3. Related blogs + fallback guides/circulars
  const relatedGuides = useMemo(() => {
    const blogs = getBlogPostsForToolPath(basePath, 3).map((post) => ({
      href: getBlogHref(post.slug),
      title: isHi ? post.titleHi : post.titleEn,
      tag: isHi ? 'ब्लॉग' : 'Blog',
      isCircular: false,
    }));

    const pLow = basePath.toLowerCase();
    const matchedGuide = GUIDE_INDEX.find((g) =>
      g.keywords.some((kw) => pLow.includes(kw.toLowerCase().split(' ')[0]))
    );
    const matchedCircular = CIRCULAR_INDEX.find((c) =>
      c.keywords.some((kw) => pLow.includes(kw.toLowerCase().split(' ')[0]))
    );

    const extras: typeof blogs = [];
    if (matchedGuide) {
      extras.push({
        href: getGuideHref(matchedGuide.slug),
        title: matchedGuide.title[lang],
        tag: isHi ? 'गाइड' : 'Guide',
        isCircular: false,
      });
    }
    if (matchedCircular) {
      extras.push({
        href: getCircularHref(matchedCircular.id),
        title: matchedCircular.title[lang],
        tag: isHi ? 'परिपत्र' : 'Circular',
        isCircular: true,
      });
    }

    const seen = new Set<string>();
    return [...blogs, ...extras]
      .filter((item) => {
        if (seen.has(item.href)) return false;
        seen.add(item.href);
        return true;
      })
      .slice(0, 4);
  }, [basePath, isHi, lang]);

  const hubLinks = [
    { href: '/', label: isHi ? 'होम' : 'Home', icon: Home, external: false },
    { href: getWorkspaceHref('formats-hub'), label: isHi ? 'सभी टूल्स' : 'Tools', icon: Wrench, external: false },
    { href: getWorkspaceHref('calculators-hub'), label: isHi ? 'कैलकुलेटर' : 'Calculators', icon: Calculator, external: false },
    { href: getSubdomainHref('shivira'), label: isHi ? 'शिविरा' : 'Shivira', icon: Calendar, external: false },
    { href: getPortalsHref(), label: isHi ? 'पोर्टल' : 'Portals', icon: Globe, external: false },
    { href: getSubdomainHref('blogs'), label: isHi ? 'ब्लॉग्स' : 'Blogs', icon: BookOpen, external: false },
    { href: getWorkspaceHref('suggestions-hub'), label: isHi ? 'सुझाव' : 'Suggestions', icon: Lightbulb, external: false },
    { href: '/contributor', label: isHi ? 'योगदानकर्ता' : 'Contributor', icon: IdCard, external: true },
  ];

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-0">
        {/* Main Standalone Tool Column + Complete Guide */}
        <div className="min-w-0 flex-1">
          {children}

          {/* Complete Bilingual Guide, Rules & FAQs below the interactive tool */}
          <Suspense fallback={null}>
            <div className="px-3 pt-4 sm:px-7 lg:pr-2 lg:pl-10">
              <PageSeoContentSection
                route={route}
                lang={lang}
                onNavigatePath={onNavigatePath}
              />
            </div>
          </Suspense>
        </div>

        {/* Sticky Right Contextual Sidebar — 3 Portals, Related Tools, Blogs & Standalone Hubs */}
        <aside
          aria-label={isHi ? 'संबंधित पोर्टल, टूल्स एवं गाइड' : 'Related portals, tools, and guides'}
          className="w-full px-3 pb-2 sm:px-7 lg:sticky lg:top-20 lg:w-[310px] lg:shrink-0 lg:py-8 lg:pl-3 lg:pr-8 xl:w-[330px] xl:pr-10"
        >
          <div className="space-y-4">
            {/* 1. 3 Contextual Official Portals + direct standalone Portal guide links */}
            {portals.length > 0 && (
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                  <h2 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                    <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{isHi ? 'संबंधित आधिकारिक पोर्टल' : 'Official Portals (Quick Access)'}</span>
                  </h2>
                  <a
                    href={toHref(getPortalsHref())}
                    onClick={(e) => handleNav(e, toHref(getPortalsHref()))}
                    className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    {isHi ? 'सभी →' : 'All →'}
                  </a>
                </div>

                <ul className="mt-2.5 space-y-2">
                  {portals.map((pg) => {
                    const guideHref = toHref(getPortalPageHref(pg.slug));
                    return (
                      <li
                        key={pg.slug}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 transition-colors hover:border-[#a8c3f9] dark:hover:border-indigo-700/60"
                      >
                        <a
                          href={guideHref}
                          onClick={(e) => handleNav(e, guideHref)}
                          className="flex min-w-0 flex-1 items-center gap-2.5"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-2xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700">
                            <OfficialPortalLogo portalId={pg.iconPortalId} className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                              {pg.shortLabel[lang]}
                            </p>
                            <p className="truncate text-[10.5px] text-[var(--text-muted)]">
                              {isHi ? 'लॉगिन गाइड व लिंक' : 'Login guide & link'}
                            </p>
                          </div>
                        </a>
                        <a
                          href={pg.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={isHi ? `${pg.shortLabel.hi} आधिकारिक साइट खोलें` : `Open official ${pg.shortLabel.en}`}
                          aria-label={isHi ? `${pg.shortLabel.hi} खोलें` : `Open ${pg.shortLabel.en}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--accent-primary)] ring-1 ring-slate-200/80 transition-colors hover:bg-[#e8efff] dark:bg-slate-800 dark:ring-slate-700 dark:hover:bg-slate-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* 1b. Official Telegram Channel Card */}
            <a
              href={TELEGRAM_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-2.5 rounded-2xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-white to-indigo-50/70 p-3.5 shadow-[var(--tile-shadow)] transition-all hover:-translate-y-0.5 hover:border-sky-300 dark:border-sky-500/30 dark:from-sky-950/50 dark:via-[#141c33] dark:to-indigo-950/40"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Telegram3DIcon className="h-9 w-9 shrink-0 transition-transform group-hover:scale-105" />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-extrabold text-[var(--text-primary)]">
                    {isHi ? 'Telegram चैनल से जुड़ें' : 'Join Telegram Channel'}
                  </span>
                  <span className="block truncate text-[10.5px] font-medium text-sky-700 dark:text-sky-300">
                    t.me/shalasahayakin · {isHi ? 'नए आदेश व अपडेट' : 'Instant updates'}
                  </span>
                </span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-sky-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-sky-300"
                aria-hidden="true"
              />
            </a>

            {/* 2. Related Calculators & Tools */}
            {relatedTools.length > 0 && (
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                  <h2 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                    <Compass className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{isHi ? 'संबंधित टूल्स व कैलकुलेटर' : 'Related Tools & Calculators'}</span>
                  </h2>
                </div>

                <ul className="mt-2.5 space-y-1">
                  {relatedTools.map((item) => {
                    const href = toHref(item.href);
                    return (
                      <li key={item.href}>
                        <a
                          href={href}
                          onClick={(e) => handleNav(e, href)}
                          className="group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[#e8efff]/70 hover:text-[var(--accent-primary)] dark:hover:bg-slate-800"
                        >
                          <span className="line-clamp-2 leading-snug">{item.label}</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 shrink-0 opacity-45 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* 3. Related Blogs, Rule Guides & Circulars */}
            {relatedGuides.length > 0 && (
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                  <h2 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                    <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{isHi ? 'संबंधित ब्लॉग्स एवं गाइड' : 'Related Blogs & Guides'}</span>
                  </h2>
                  <a
                    href={toHref(getSubdomainHref('blogs'))}
                    onClick={(e) => handleNav(e, toHref(getSubdomainHref('blogs')))}
                    className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    {isHi ? 'सभी →' : 'All →'}
                  </a>
                </div>

                <ul className="mt-2.5 space-y-2">
                  {relatedGuides.map((g) => {
                    const href = toHref(g.href);
                    return (
                      <li key={g.href}>
                        <a
                          href={href}
                          onClick={(e) => handleNav(e, href)}
                          className="group flex items-start gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-[var(--bg-canvas)]"
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#e8efff] text-[var(--accent-primary)] dark:bg-indigo-950/60 dark:text-indigo-300">
                            {g.isCircular ? (
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-xs font-medium leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                              {g.title}
                            </p>
                            <span className="mt-0.5 inline-block text-[10px] font-semibold text-[var(--text-muted)]">
                              {g.tag}
                            </span>
                          </div>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* 4. Standalone Site Directory (interlinked hubs) */}
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
              <h2 className="border-b border-[var(--border-subtle)] pb-2 text-xs font-bold text-[var(--text-primary)]">
                {isHi ? 'अन्य मुख्य पेज' : 'Explore Standalone Pages'}
              </h2>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                {hubLinks.map((hub) => {
                  const Icon = hub.icon;
                  const href = hub.external ? hub.href : toHref(hub.href);
                  return (
                    <a
                      key={hub.href}
                      href={href}
                      onClick={(e) => {
                        if (!hub.external) handleNav(e, href);
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-[var(--bg-canvas)] px-2.5 py-2 text-[11.5px] font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[#e8efff] hover:text-[var(--accent-primary)] dark:hover:bg-slate-800"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                      <span className="truncate">{hub.label}</span>
                    </a>
                  );
                })}
              </div>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}
