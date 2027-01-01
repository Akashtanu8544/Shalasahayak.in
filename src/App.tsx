import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { GlobalAutoSaveBridge } from './components/GlobalAutoSaveBridge';
import { Footer, Header, InnerPageHero, StandaloneToolLayout, type PrimaryNavId } from './components/layout';
import { isStandaloneToolRoute } from './utils/toolInfographics';
import { MainHubView } from './components/MainHubView';
import { MasterBackupModal } from './components/MasterBackupModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { DATA_RESTORED_EVENT } from './utils/masterBackup';
import { SchoolDataProvider } from './context/SchoolDataContext';
import { UserPrefsProvider, useUserPrefs } from './context/UserPrefsContext';
import { getPortalGuideBySlug } from './data/portalPages';
import { getSubdomainById } from './data/subdomains';
import type { UnifiedToolItem } from './data/toolDirectory';
import type {
  CalculatorId,
  CircularItem,
  GuideItem,
  Language,
  LegalSectionId,
  SubdomainId,
  ThemeMode,
  WorkspaceToolId,
} from './types/portal';
import {
  extractLocaleFromPath,
  getComparisonHref,
  getLocalizedPath,
  getParentSubdomainId,
  getPillarHref,
  getRouteKey,
  getRoutePath,
  getTopicalMapHref,
  getWorkspaceHref,
  isNoindexRoute,
  isPlainLeftClick,
  parseLocationToRoute,
  type AppRoute,
} from './utils/routes';

const CookieConsentBanner = lazy(() =>
  import('./components/CookieConsentBanner').then((m) => ({ default: m.CookieConsentBanner }))
);
const SmartInternalLinksStrip = lazy(() =>
  import('./components/SmartInternalLinksStrip').then((m) => ({ default: m.SmartInternalLinksStrip }))
);
const PdfPreviewModal = lazy(() =>
  import('./components/PdfPreviewModal').then((m) => ({ default: m.PdfPreviewModal }))
);

// Route-level code splitting for heavy interactive workspaces & pages
const AutomationScriptsWorkspace = lazy(() =>
  import('./components/AutomationScriptsWorkspace').then((m) => ({ default: m.AutomationScriptsWorkspace }))
);
const CalculatorPage = lazy(() =>
  import('./components/CalculatorPage').then((m) => ({ default: m.CalculatorPage }))
);
const CategoryHubWorkspace = lazy(() =>
  import('./components/CategoryHubWorkspace').then((m) => ({ default: m.CategoryHubWorkspace }))
);
const ClusterMapPage = lazy(() =>
  import('./components/ClusterMapPage').then((m) => ({ default: m.ClusterMapPage }))
);
const ComparisonPage = lazy(() =>
  import('./components/ComparisonPage').then((m) => ({ default: m.ComparisonPage }))
);
const DaOrdersIfmsHub = lazy(() =>
  import('./components/DaOrdersIfmsHub').then((m) => ({ default: m.DaOrdersIfmsHub }))
);
const DataHubWorkspace = lazy(() =>
  import('./components/DataHubWorkspace').then((m) => ({ default: m.DataHubWorkspace }))
);
const DocumentReaderPage = lazy(() =>
  import('./components/DocumentReaderPage').then((m) => ({ default: m.DocumentReaderPage }))
);
const EighthCpcCalculator = lazy(() =>
  import('./components/EighthCpcCalculator').then((m) => ({ default: m.EighthCpcCalculator }))
);
const EmployeeUtilitySuite = lazy(() =>
  import('./components/EmployeeUtilitySuite').then((m) => ({ default: m.EmployeeUtilitySuite }))
);
const ExamWorkspace = lazy(() =>
  import('./components/ExamWorkspace').then((m) => ({ default: m.ExamWorkspace }))
);
const FixationArrearCalculator = lazy(() =>
  import('./components/FixationArrearCalculator').then((m) => ({ default: m.FixationArrearCalculator }))
);
const InchargeWorkspace = lazy(() =>
  import('./components/InchargeWorkspace').then((m) => ({ default: m.InchargeWorkspace }))
);
const IncrementMaker = lazy(() =>
  import('./components/IncrementMaker').then((m) => ({ default: m.IncrementMaker }))
);
const LegalPage = lazy(() =>
  import('./components/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const MdmShalaDarpanHub = lazy(() =>
  import('./components/MdmShalaDarpanHub').then((m) => ({ default: m.MdmShalaDarpanHub }))
);
const PeeoOrderMaker = lazy(() =>
  import('./components/PeeoOrderMaker').then((m) => ({ default: m.PeeoOrderMaker }))
);
const PillarPage = lazy(() =>
  import('./components/PillarPage').then((m) => ({ default: m.PillarPage }))
);
const ResourcesWorkspace = lazy(() =>
  import('./components/ResourcesWorkspace').then((m) => ({ default: m.ResourcesWorkspace }))
);
const ServiceFormsKit = lazy(() =>
  import('./components/ServiceFormsKit').then((m) => ({ default: m.ServiceFormsKit }))
);
const ShiviraWorkspace = lazy(() =>
  import('./components/ShiviraWorkspace').then((m) => ({ default: m.ShiviraWorkspace }))
);
const PortalGuidePage = lazy(() =>
  import('./components/PortalGuidePage').then((m) => ({ default: m.PortalGuidePage }))
);
const AppsPage = lazy(() =>
  import('./components/AppsPage').then((m) => ({ default: m.AppsPage }))
);
const IdCardMaker = lazy(() =>
  import('./components/IdCardMaker').then((m) => ({ default: m.IdCardMaker }))
);
const OrdersPage = lazy(() =>
  import('./components/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const ProfilePage = lazy(() =>
  import('./components/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const StandalonePortalsPage = lazy(() =>
  import('./components/StandalonePortalsPage').then((m) => ({ default: m.StandalonePortalsPage }))
);
const SubdomainView = lazy(() =>
  import('./components/SubdomainView').then((m) => ({ default: m.SubdomainView }))
);
const TeacherToolsWorkspace = lazy(() =>
  import('./components/TeacherToolsWorkspace').then((m) => ({ default: m.TeacherToolsWorkspace }))
);
const TimetableMaker = lazy(() =>
  import('./components/TimetableMaker').then((m) => ({ default: m.TimetableMaker }))
);
const TopicalMapHub = lazy(() =>
  import('./components/TopicalMapHub').then((m) => ({ default: m.TopicalMapHub }))
);
const UsefulToolsWorkspace = lazy(() =>
  import('./components/UsefulToolsWorkspace').then((m) => ({ default: m.UsefulToolsWorkspace }))
);
const WorkInchargeMaker = lazy(() =>
  import('./components/WorkInchargeMaker').then((m) => ({ default: m.WorkInchargeMaker }))
);
const DdoBudgetTracker = lazy(() =>
  import('./components/DdoBudgetTracker').then((m) => ({ default: m.DdoBudgetTracker }))
);
const FinancePayFormsWorkspace = lazy(() =>
  import('./components/forms/FinancePayFormsWorkspace').then((m) => ({ default: m.FinancePayFormsWorkspace }))
);
const LeaveServiceFormsWorkspace = lazy(() =>
  import('./components/forms/LeaveServiceFormsWorkspace').then((m) => ({ default: m.LeaveServiceFormsWorkspace }))
);
const StoreTransportFormsWorkspace = lazy(() =>
  import('./components/forms/StoreTransportFormsWorkspace').then((m) => ({ default: m.StoreTransportFormsWorkspace }))
);
const Form10eReliefCalculator = lazy(() =>
  import('./components/tools/TaxReliefCalculators').then((m) => ({ default: m.Form10eReliefCalculator }))
);
const Ga55OldVsNewTaxCalculator = lazy(() =>
  import('./components/tools/TaxReliefCalculators').then((m) => ({ default: m.Ga55OldVsNewTaxCalculator }))
);
const RteAdmissionAgeCalculator = lazy(() =>
  import('./components/tools/ServicePayCalculators').then((m) => ({ default: m.RteAdmissionAgeCalculator }))
);
const PensionGratuityCalculator = lazy(() =>
  import('./components/tools/ServicePayCalculators').then((m) => ({ default: m.PensionGratuityCalculator }))
);
const ShiviraWorkingDaysCalculator = lazy(() =>
  import('./components/tools/ServicePayCalculators').then((m) => ({ default: m.ShiviraWorkingDaysCalculator }))
);
const PromotionPayFixationCalculator = lazy(() =>
  import('./components/tools/ServicePayCalculators').then((m) => ({ default: m.PromotionPayFixationCalculator }))
);
const TcBonafideCertificateMaker = lazy(() =>
  import('./components/tools/SchoolCertificatesAndMarks').then((m) => ({ default: m.TcBonafideCertificateMaker }))
);
const LocalExamMarksheetMaker = lazy(() =>
  import('./components/tools/SchoolCertificatesAndMarks').then((m) => ({ default: m.LocalExamMarksheetMaker }))
);
const HraRateChecker = lazy(() =>
  import('./components/tools/HraAndSamagraTools').then((m) => ({ default: m.HraRateChecker }))
);
const SamagraShikshaUcMaker = lazy(() =>
  import('./components/tools/HraAndSamagraTools').then((m) => ({ default: m.SamagraShikshaUcMaker }))
);
const BlogArticlePage = lazy(() =>
  import('./components/BlogArticlePage').then((m) => ({ default: m.BlogArticlePage }))
);
const BlogsEditorialHub = lazy(() =>
  import('./components/BlogsEditorialHub').then((m) => ({ default: m.BlogsEditorialHub }))
);

/**
 * First load defaults to English ('en') to match pre-rendered en-IN SSR HTML, titles,
 * meta descriptions, and JSON-LD 1:1 for crawlers. Users can toggle Hindi ('hi') anytime.
 */
function readInitialLanguage(): Language {
  if (typeof window !== 'undefined') {
    const { lang: urlLang } = extractLocaleFromPath(window.location.pathname);
    if (urlLang === 'hi' || urlLang === 'en') return urlLang;
  }
  try {
    const saved = localStorage.getItem('shalasahayak_lang');
    if (saved === 'hi' || saved === 'en') return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'en';
}

function readInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

function readInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return { kind: 'hub' };
  return parseLocationToRoute(window.location.pathname, window.location.search);
}

function readQueryParamQ(): string {
  if (typeof window === 'undefined') return '';
  try {
    return new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
  } catch {
    return '';
  }
}

function WorkspaceLoadingFallback({ lang }: { lang: Language }) {
  return (
    <div className="mx-auto w-full max-w-full px-4 py-12 sm:px-7 lg:px-10">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--tile-shadow)]">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[var(--accent-primary)] border-t-transparent" />
        <p className="mt-3 text-sm font-medium text-[var(--text-secondary)]">
          {lang === 'hi' ? 'कार्यक्षेत्र लोड हो रहा है…' : 'Loading workspace…'}
        </p>
      </div>
    </div>
  );
}

function AppShell() {
  const [lang, setLang] = useState<Language>(readInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [route, setRoute] = useState<AppRoute>(readInitialRoute);
  const [urlSearchQuery, setUrlSearchQuery] = useState<string>(readQueryParamQ);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [restoreRevision, setRestoreRevision] = useState(0);
  const { recordToolUse } = useUserPrefs();

  useEffect(() => {
    const onDataRestored = () => setRestoreRevision((prev) => prev + 1);
    window.addEventListener(DATA_RESTORED_EVENT, onDataRestored);
    return () => window.removeEventListener(DATA_RESTORED_EVENT, onDataRestored);
  }, []);

  const activeSubdomainId = getParentSubdomainId(route);

  const navigateToRoute = useCallback(
    (nextRoute: AppRoute) => {
      // Automatically record tool usage for Recently Used & Most Used fallback strip
      if (
        nextRoute.kind === 'workspace' &&
        nextRoute.id !== 'formats-hub' &&
        nextRoute.id !== 'calculators-hub' &&
        nextRoute.id !== 'suggestions-hub' &&
        nextRoute.id !== 'employee-suite'
      ) {
        recordToolUse(`ws:${nextRoute.id}`);
      } else if (nextRoute.kind === 'suite-tool') {
        recordToolUse(`suite:${nextRoute.slug}`);
      } else if (nextRoute.kind === 'calculator') {
        recordToolUse(`calc:${nextRoute.id}`);
      }

      const baseNextPath = getRoutePath(nextRoute);
      const nextPath = lang === 'hi' ? getLocalizedPath(baseNextPath, 'hi') : baseNextPath;
      setRoute(nextRoute);
      setUrlSearchQuery('');
      if (typeof window !== 'undefined' && (window.location.pathname !== nextPath || window.location.search)) {
        try {
          window.history.pushState({ route: nextRoute, lang }, '', nextPath);
        } catch {
          // Ignore history restrictions in sandboxed environments
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [lang, recordToolUse]
  );

  const handleSwitchLanguage = useCallback(
    (nextLang: Language) => {
      setLang(nextLang);
      const basePath = getRoutePath(route);
      const nextPath = getLocalizedPath(basePath, nextLang);
      if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
        try {
          window.history.pushState({ route, lang: nextLang }, '', `${nextPath}${window.location.search}`);
        } catch {
          // Ignore sandboxed history restrictions
        }
      }
    },
    [route]
  );

  const navigateToPath = useCallback(
    (href: string) => {
      const hashIdx = href.indexOf('#');
      const pathPart = hashIdx >= 0 ? href.slice(0, hashIdx) || '/' : href;
      const hashId = hashIdx >= 0 ? href.slice(hashIdx + 1) : '';
      const { lang: targetLocale } = extractLocaleFromPath(pathPart);
      const parsed = parseLocationToRoute(pathPart);
      if (targetLocale === 'hi' || targetLocale === 'en') {
        setLang(targetLocale);
        const targetPath = getLocalizedPath(getRoutePath(parsed), targetLocale);
        setRoute(parsed);
        setUrlSearchQuery('');
        if (typeof window !== 'undefined') {
          try {
            window.history.pushState({ route: parsed, lang: targetLocale }, '', hashId ? `${targetPath}#${hashId}` : targetPath);
          } catch {
            // Ignore sandboxed history restrictions
          }
        }
        if (hashId) {
          window.setTimeout(() => {
            document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 120);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      navigateToRoute(parsed);
      if (hashId && typeof window !== 'undefined') {
        try {
          const curPath =
            lang === 'hi' ? getLocalizedPath(getRoutePath(parsed), 'hi') : getRoutePath(parsed);
          window.history.replaceState({ route: parsed, lang }, '', `${curPath}#${hashId}`);
        } catch {
          // Ignore sandboxed history restrictions
        }
        window.setTimeout(() => {
          const target = document.getElementById(hashId);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 120);
      }
    },
    [lang, navigateToRoute]
  );

  // Normalize legacy .html, /en/* aliases, or deduplicated /utility/* address bar paths while preserving /hi
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (route.kind !== 'not-found') {
      const canonicalBase = getRoutePath(route);
      const { lang: prefixLang } = extractLocaleFromPath(window.location.pathname);
      const desiredPath =
        prefixLang === 'hi'
          ? getLocalizedPath(canonicalBase, 'hi')
          : canonicalBase;
      if (window.location.pathname !== desiredPath) {
        try {
          window.history.replaceState({ route, lang }, '', `${desiredPath}${window.location.search}`);
        } catch {
          // Ignore history restrictions
        }
      }
    }
  }, [lang, route]);

  // Listen for browser Back/Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const { lang: urlLang } = extractLocaleFromPath(window.location.pathname);
      if (urlLang === 'hi' || urlLang === 'en') {
        setLang(urlLang);
      }
      setRoute(parseLocationToRoute(window.location.pathname, window.location.search));
      setUrlSearchQuery(readQueryParamQ());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Theme sync
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('shalasahayak_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const [deferredReady, setDeferredReady] = useState(false);

  // Defer below-the-fold SEO bundle & secondary widgets until browser finishes initial paint
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(() => setDeferredReady(true), { timeout: 600 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setDeferredReady(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  // Language & full per-page SEO + clean JSON-LD sync (loaded asynchronously to never block slow networks)
  useEffect(() => {
    try {
      localStorage.setItem('shalasahayak_lang', lang);
    } catch {
      // Ignore storage errors
    }

    let cancelled = false;
    const runSeoSync = async () => {
      const [
        { getPageRichContent, getRouteBreadcrumb },
        { getClusterSpokesForPillar, getPillarForRoute, PILLAR_TOPICS },
        { COMPARISON_PAGES },
        {
          getGscIntentFaqsForRoute,
          getSemanticInterlinksForRoute,
          getSeoEntitiesForRoute,
          getSeoKeywordsForRoute,
        },
        { syncPageSeo },
      ] = await Promise.all([
        import('./data/pageSeoContent'),
        import('./data/topicalMap'),
        import('./data/comparisons'),
        import('./data/seoKeywordGraph'),
        import('./utils/seo'),
      ]);

      if (cancelled) return;

      const rich = getPageRichContent(route);
      const basePath = getRoutePath(route);
      const localizedPath = getLocalizedPath(basePath, lang);
      const breadcrumb = getRouteBreadcrumb(route, lang).map((c) => ({
        ...c,
        path: getLocalizedPath(c.path, lang),
      }));
      const isLegal = route.kind === 'legal';
      const parentPillar = route.kind !== 'not-found' && !isLegal ? getPillarForRoute(route) : null;

      const itemList =
        route.kind === 'pillar'
          ? getClusterSpokesForPillar(route.slug).map((spoke) => ({
              name: spoke.title[lang],
              path: getLocalizedPath(spoke.href, lang),
              description: spoke.description[lang],
            }))
          : route.kind === 'topical-map'
            ? PILLAR_TOPICS.map((p) => ({
                name: p.title[lang],
                path: getLocalizedPath(getPillarHref(p.slug), lang),
                description: p.heroSummary[lang],
              }))
            : route.kind === 'cluster-map'
              ? [
                  ...PILLAR_TOPICS.map((p) => ({
                    name: p.title[lang],
                    path: getLocalizedPath(getPillarHref(p.slug), lang),
                    description: p.heroSummary[lang],
                  })),
                  ...COMPARISON_PAGES.map((c) => ({
                    name: c.title[lang],
                    path: getLocalizedPath(getComparisonHref(c.slug), lang),
                    description: c.seoDescription[lang],
                  })),
                ]
              : undefined;

      const wordCount = [
        rich.blogHeadline[lang],
        ...rich.overviewParagraphs[lang],
        ...rich.steps.flatMap((s) => [s.heading[lang], s.body[lang]]),
        ...rich.faqs.flatMap((f) => [f.question[lang], f.answer[lang]]),
        ...rich.rulesAndNotes[lang],
      ]
        .join(' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

      const legalMetaBySection: Record<
        LegalSectionId,
        { entities: string[]; keywords: string[] }
      > = {
        about: {
          entities: ['ShalaSahayak Editorial Desk', 'Rajasthan Education Utilities', 'Browser-Local Privacy'],
          keywords: ['about shalasahayak', 'editorial policy', 'rajasthan teacher tools'],
        },
        privacy: {
          entities: ['ShalaSahayak Privacy Policy', 'Client-Side Browser Processing', 'Google AdSense Cookie Disclosure'],
          keywords: ['privacy policy', 'google adsense cookies', 'zero upload browser privacy'],
        },
        terms: {
          entities: ['ShalaSahayak Terms of Use', 'Educational Fair Use Policy', 'Official Circular Verification'],
          keywords: ['terms of use', 'educational reference policy', 'shalasahayak terms'],
        },
        disclaimer: {
          entities: ['Independent Platform Disclaimer', 'Non-Affiliation Notice', 'Official Rajasthan Government Portals'],
          keywords: ['disclaimer', 'unofficial portal notice', 'shalasahayak disclaimer'],
        },
        contact: {
          entities: ['ShalaSahayak Editorial Support Desk', 'Corrections Policy', 'Rajasthan Educator Feedback'],
          keywords: ['contact shalasahayak', 'editorial corrections', 'support@shalasahayak.in'],
        },
      };

      const gscKeywords = isLegal ? legalMetaBySection[route.id].keywords : getSeoKeywordsForRoute(route);
      const gscEntities = isLegal ? legalMetaBySection[route.id].entities : getSeoEntitiesForRoute(route);
      const interlinkUrls = isLegal
        ? []
        : getSemanticInterlinksForRoute(route, 8).map((item) => getLocalizedPath(item.href, lang));
      const gscFaqs = isLegal ? [] : getGscIntentFaqsForRoute(route);
      const seenFaqQuestions = new Set(rich.faqs.map((f) => f.question.en.toLowerCase()));
      const combinedFaqs = [
        ...rich.faqs,
        ...gscFaqs.filter((f) => !seenFaqQuestions.has(f.question.en.toLowerCase())),
      ];

      const hasSearchParam = route.kind === 'hub' && Boolean(urlSearchQuery);
      const robotsMode =
        route.kind === 'not-found'
          ? 'noindex-nofollow'
          : hasSearchParam || isNoindexRoute(route)
            ? 'noindex-follow'
            : 'index';

      syncPageSeo(
        {
          title: rich.seoTitle[lang],
          description: rich.seoDescription[lang],
          path: localizedPath,
          canonicalUrl: `https://shalasahayak.in${localizedPath === '/' ? '/' : localizedPath}`,
          breadcrumb,
          schemaType: rich.schemaType,
          modifiedTime: rich.updatedISO || '2026-12-11',
          articleSection: parentPillar?.shortTitle[lang],
          aboutEntities: Array.from(
            new Set([...gscEntities, ...(parentPillar?.statutoryEntities ?? [])])
          ).slice(0, 6),
          keywords: Array.from(
            new Set([...gscKeywords, ...(parentPillar?.primaryKeywords ?? [])])
          ).slice(0, 12),
          relatedToolUrls: interlinkUrls,
          itemList,
          wordCount,
          noindex: robotsMode !== 'index',
          robotsMode,
          faqs:
            robotsMode === 'index'
              ? combinedFaqs.map((f) => ({
                  question: f.question[lang],
                  answer: f.answer[lang],
                }))
              : undefined,
        },
        lang
      );
    };

    const timer = window.setTimeout(() => {
      void runSeoSync();
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [route, lang, urlSearchQuery]);

  // Scoped PWA Installability: ONLY /portals registers the manifest & service worker
  useEffect(() => {
    const existing = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (route.kind === 'portals') {
      if (!existing) {
        const link = document.createElement('link');
        link.rel = 'manifest';
        link.href = '/portals-manifest.webmanifest';
        document.head.appendChild(link);
      } else if (existing.getAttribute('href') !== '/portals-manifest.webmanifest') {
        existing.href = '/portals-manifest.webmanifest';
      }
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .register('/portals-sw.js', { scope: '/portals' })
          .catch(() => undefined);
      }
    } else if (existing) {
      existing.remove();
    }
  }, [route.kind]);

  const handleSelectSubdomain = useCallback(
    (id: SubdomainId) => {
      if (id === 'main') {
        navigateToRoute({ kind: 'hub' });
      } else {
        navigateToRoute({ kind: 'subdomain', id });
      }
    },
    [navigateToRoute]
  );

  const handleOpenWorkspace = useCallback(
    (id: WorkspaceToolId) => {
      navigateToRoute({ kind: 'workspace', id });
    },
    [navigateToRoute]
  );

  const handleOpenSuiteTool = useCallback(
    (slug: string) => {
      navigateToRoute({ kind: 'suite-tool', slug });
    },
    [navigateToRoute]
  );

  const handleOpenCalculator = useCallback(
    (id: CalculatorId) => {
      navigateToRoute({ kind: 'calculator', id });
    },
    [navigateToRoute]
  );

  const handleOpenUnifiedTool = useCallback(
    (tool: UnifiedToolItem) => {
      if (tool.kind === 'workspace') {
        handleOpenWorkspace(tool.targetId as WorkspaceToolId);
      } else if (tool.kind === 'suite') {
        handleOpenSuiteTool(tool.targetId);
      } else {
        handleOpenCalculator(tool.targetId as CalculatorId);
      }
    },
    [handleOpenCalculator, handleOpenSuiteTool, handleOpenWorkspace]
  );

  const handleOpenCircular = useCallback(
    (item: CircularItem) => {
      navigateToRoute({ kind: 'circular', id: item.id });
    },
    [navigateToRoute]
  );

  const handleOpenGuide = useCallback(
    (item: GuideItem) => {
      navigateToRoute({ kind: 'guide', slug: item.slug });
    },
    [navigateToRoute]
  );

  const handleOpenLegal = useCallback(
    (section: LegalSectionId) => {
      navigateToRoute({ kind: 'legal', id: section });
    },
    [navigateToRoute]
  );

  const handleBackFromWorkspace = useCallback(() => {
    if (activeSubdomainId !== 'main') {
      navigateToRoute({ kind: 'subdomain', id: activeSubdomainId });
    } else {
      navigateToRoute({ kind: 'hub' });
    }
  }, [activeSubdomainId, navigateToRoute]);

  const handleClearSearchQuery = useCallback(() => {
    setUrlSearchQuery('');
    if (typeof window !== 'undefined' && window.location.search) {
      try {
        window.history.replaceState({ route }, '', window.location.pathname);
      } catch {
        // Ignore history restrictions
      }
    }
  }, [route]);

  const renderWorkspace = (workspaceId: WorkspaceToolId) => {
    switch (workspaceId) {
      case 'formats-hub':
      case 'calculators-hub':
      case 'suggestions-hub':
        return (
          <CategoryHubWorkspace
            key={workspaceId}
            hubKind={workspaceId}
            lang={lang}
            onBack={() => navigateToRoute({ kind: 'hub' })}
            onOpenTool={handleOpenUnifiedTool}
          />
        );
      case 'data-hub':
        return <DataHubWorkspace lang={lang} onBack={handleBackFromWorkspace} />;
      case 'timetable':
        return (
          <TimetableMaker
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'increment':
        return <IncrementMaker lang={lang} onBack={handleBackFromWorkspace} />;
      case 'fixation':
        return <FixationArrearCalculator lang={lang} onBack={handleBackFromWorkspace} />;
      case 'class-teacher-order':
      case 'school-verification':
        return (
          <PeeoOrderMaker
            key={workspaceId}
            lang={lang}
            initialTab={workspaceId === 'class-teacher-order' ? 'class-teacher' : 'verification'}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'eighth-cpc':
        return (
          <EighthCpcCalculator
            lang={lang}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
            onNavigatePath={navigateToPath}
          />
        );
      case 'lesson-plan':
      case 'fixation-form':
        return (
          <TeacherToolsWorkspace
            key={workspaceId}
            lang={lang}
            initialTab={workspaceId}
            onBack={handleBackFromWorkspace}
            onOpenWorkspace={handleOpenWorkspace}
          />
        );
      case 'exam-board-seating':
      case 'exam-local-seating':
      case 'exam-duty-roster':
        return (
          <ExamWorkspace
            key={workspaceId}
            lang={lang}
            initialTab={
              workspaceId === 'exam-board-seating'
                ? 'board-seating'
                : workspaceId === 'exam-local-seating'
                  ? 'local-seating'
                  : 'duty-roster'
            }
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'shivira-holidays':
      case 'shivira-activities':
        return (
          <ShiviraWorkspace
            key={workspaceId}
            lang={lang}
            initialTab={workspaceId === 'shivira-holidays' ? 'holidays' : 'activities'}
            onBack={handleBackFromWorkspace}
          />
        );
      case 'sd-ict':
      case 'sd-attendance':
      case 'sd-marks':
      case 'sd-admission':
        return (
          <AutomationScriptsWorkspace
            key={workspaceId}
            lang={lang}
            initialTab={workspaceId}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'invitation-maker':
      case 'application-maker':
        return (
          <UsefulToolsWorkspace
            key={workspaceId}
            lang={lang}
            initialTab={workspaceId}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'incharge-lado':
      case 'incharge-ftb':
      case 'incharge-udise':
        return (
          <InchargeWorkspace
            key={workspaceId}
            lang={lang}
            initialTab={workspaceId}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'work-incharge':
        return (
          <WorkInchargeMaker
            lang={lang}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'blogs-hub':
        return <BlogsEditorialHub lang={lang} onNavigatePath={navigateToPath} />;
      case 'videos-hub':
        return (
          <ResourcesWorkspace
            key={workspaceId}
            lang={lang}
            initialTab="videos"
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'employee-suite':
        return (
          <EmployeeUtilitySuite
            lang={lang}
            onBackToHub={() => navigateToRoute({ kind: 'hub' })}
            onOpenSuiteTool={handleOpenSuiteTool}
            onCloseSuiteTool={() => handleOpenWorkspace('employee-suite')}
            onOpenExistingWorkspace={handleOpenWorkspace}
          />
        );
      case 'da-orders-ifms':
        return (
          <DaOrdersIfmsHub
            lang={lang}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
            onNavigatePath={navigateToPath}
          />
        );
      case 'service-forms-kit':
        return (
          <ServiceFormsKit
            lang={lang}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
            onNavigatePath={navigateToPath}
          />
        );
      case 'mdm-shaladarpan-hub':
        return (
          <MdmShalaDarpanHub
            lang={lang}
            onBack={handleBackFromWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
            onNavigatePath={navigateToPath}
          />
        );
      case 'ddo-budget-tracker':
        return <DdoBudgetTracker lang={lang} onBack={handleBackFromWorkspace} />;
      case 'form-pl-retirement':
      case 'form-pl-surrender':
      case 'form-surrender-arrear':
      case 'form-acp-macp-fixation':
      case 'form-hindi-increment':
      case 'form-hra-sanction':
      case 'form-first-bill-checklist':
        return (
          <FinancePayFormsWorkspace
            key={workspaceId}
            formId={workspaceId}
            lang={lang}
            onBack={handleBackFromWorkspace}
          />
        );
      case 'form-children-declaration':
      case 'form-medical-gazetted':
      case 'form-divyang-conveyance':
      case 'form-macp-option':
      case 'form-ccl-account':
      case 'form-ccl-application':
      case 'form-leave-sanction':
      case 'form-life-certificate':
      case 'form-ga-141':
      case 'form-ga-90-absentee':
        return (
          <LeaveServiceFormsWorkspace
            key={workspaceId}
            formId={workspaceId}
            lang={lang}
            onBack={handleBackFromWorkspace}
          />
        );
      case 'form-sr-5-6-7':
      case 'form-transport-voucher':
        return (
          <StoreTransportFormsWorkspace
            key={workspaceId}
            formId={workspaceId}
            lang={lang}
            onBack={handleBackFromWorkspace}
          />
        );
      case 'rte-age-calc':
        return (
          <RteAdmissionAgeCalculator
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'pension-gratuity':
        return (
          <PensionGratuityCalculator
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'shivira-working-days':
        return (
          <ShiviraWorkingDaysCalculator
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'promotion-fixation':
        return (
          <PromotionPayFixationCalculator
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'tc-bonafide-maker':
        return (
          <TcBonafideCertificateMaker
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'marksheet-register':
        return (
          <LocalExamMarksheetMaker
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'hra-rate-checker':
        return (
          <HraRateChecker
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'samagra-uc-maker':
        return (
          <SamagraShikshaUcMaker
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
      case 'id-card-maker':
        return (
          <IdCardMaker
            lang={lang}
            onBack={handleBackFromWorkspace}
            onNavigatePath={navigateToPath}
          />
        );
    }
  };

  const renderNotFoundPage = (missingPath: string) => (
    <div className="mx-auto w-full max-w-[920px] px-4 py-12 sm:px-7 lg:px-10">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--tile-shadow)] sm:p-10">
        <span className="inline-flex items-center rounded-md bg-[var(--accent-primary)]/12 px-2.5 py-1 font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
          HTTP 404 · NOT FOUND
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {lang === 'hi' ? 'पृष्ठ उपलब्ध नहीं मिला (404)' : 'Page Not Found (404)'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {lang === 'hi'
            ? `लिंक "${missingPath}" शाला सहायक पर उपलब्ध नहीं है। कृपया नीचे दिए गए प्रमुख टूल्स या मुख्य केंद्र पर जाएँ।`
            : `The path "${missingPath}" does not match an active ShalaSahayak page. Jump back to the Main Hub or open one of our core Rajasthan Education utilities below.`}
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <a
            href="/"
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                navigateToRoute({ kind: 'hub' });
              }
            }}
            className="inline-flex h-10 items-center rounded-xl bg-[var(--accent-primary)] px-4 text-sm font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            {lang === 'hi' ? 'मुख्य केंद्र पर जाएँ' : 'Go to Main Hub'}
          </a>
          <a
            href={getWorkspaceHref('formats-hub')}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                handleOpenWorkspace('formats-hub');
              }
            }}
            className="inline-flex h-10 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {lang === 'hi' ? 'फ़ॉर्मेट्स हब' : 'Formats Hub'}
          </a>
          <a
            href={getTopicalMapHref()}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                navigateToRoute({ kind: 'topical-map' });
              }
            }}
            className="inline-flex h-10 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {lang === 'hi' ? 'टॉपिकल मैप' : 'Topical Map'}
          </a>
        </div>
      </div>
    </div>
  );

  const renderPrimaryPage = () => {
    switch (route.kind) {
      case 'hub':
        return (
          <MainHubView
            lang={lang}
            searchQuery={urlSearchQuery}
            onClearSearchQuery={handleClearSearchQuery}
            onSelectSubdomain={handleSelectSubdomain}
            onOpenCalculator={handleOpenCalculator}
            onOpenWorkspace={handleOpenWorkspace}
            onOpenSuiteTool={handleOpenSuiteTool}
            onNavigatePath={navigateToPath}
            onOpenBackupModal={() => setBackupModalOpen(true)}
          />
        );
      case 'subdomain':
        if (route.id === 'blogs') {
          return <BlogsEditorialHub lang={lang} onNavigatePath={navigateToPath} />;
        }
        return (
          <SubdomainView
            subdomain={getSubdomainById(route.id)}
            lang={lang}
            onSelectSubdomain={handleSelectSubdomain}
            onOpenCalculator={handleOpenCalculator}
            onOpenWorkspace={handleOpenWorkspace}
            onOpenSuiteTool={handleOpenSuiteTool}
            onOpenCircular={handleOpenCircular}
            onOpenGuide={handleOpenGuide}
          />
        );
      case 'workspace':
        return renderWorkspace(route.id);
      case 'suite-tool':
        if (route.slug === 'form-10e-income-tax-relief-section-89-1') {
          return (
            <Form10eReliefCalculator
              lang={lang}
              onBack={() => handleSelectSubdomain(activeSubdomainId)}
              onNavigatePath={navigateToPath}
            />
          );
        }
        if (route.slug === 'ga-55-income-tax-calculator-old-vs-new-regime') {
          return (
            <Ga55OldVsNewTaxCalculator
              lang={lang}
              onBack={() => handleSelectSubdomain(activeSubdomainId)}
              onNavigatePath={navigateToPath}
            />
          );
        }
        return (
          <EmployeeUtilitySuite
            lang={lang}
            activeToolSlug={route.slug}
            onBackToHub={() => navigateToRoute({ kind: 'hub' })}
            onOpenSuiteTool={handleOpenSuiteTool}
            onCloseSuiteTool={() => handleSelectSubdomain(activeSubdomainId)}
            onOpenExistingWorkspace={handleOpenWorkspace}
          />
        );
      case 'calculator':
        return (
          <CalculatorPage
            activeCalculator={route.id}
            lang={lang}
            onSelectCalculator={handleOpenCalculator}
            onNavigatePath={navigateToPath}
          />
        );
      case 'circular':
        return (
          <DocumentReaderPage
            circularId={route.id}
            lang={lang}
            onNavigatePath={navigateToPath}
            onOpenCalculator={handleOpenCalculator}
          />
        );
      case 'guide':
        return (
          <DocumentReaderPage
            guideSlug={route.slug}
            lang={lang}
            onNavigatePath={navigateToPath}
            onOpenCalculator={handleOpenCalculator}
          />
        );
      case 'pillar':
        return (
          <PillarPage
            slug={route.slug}
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      case 'topical-map':
        return (
          <TopicalMapHub
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      case 'cluster-map':
        return (
          <ClusterMapPage
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      case 'comparison':
        return (
          <ComparisonPage
            slug={route.slug}
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      case 'blog':
        return (
          <BlogArticlePage
            slug={route.slug}
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      case 'portals':
        return (
          <StandalonePortalsPage
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      case 'apps':
        return (
          <AppsPage
            lang={lang}
            onNavigatePath={navigateToPath}
            onOpenBackupModal={() => setBackupModalOpen(true)}
          />
        );
      case 'orders':
        return (
          <OrdersPage
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      case 'profile':
        return (
          <ProfilePage
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      case 'portal-guide': {
        const portalPage = getPortalGuideBySlug(route.slug);
        if (!portalPage) return renderNotFoundPage(getRoutePath(route));
        return (
          <PortalGuidePage
            page={portalPage}
            lang={lang}
            onNavigatePath={navigateToPath}
          />
        );
      }
      case 'legal':
        return (
          <LegalPage
            section={route.id}
            lang={lang}
            onSelectSection={handleOpenLegal}
            onNavigatePath={navigateToPath}
          />
        );
      case 'not-found':
        return renderNotFoundPage(route.path);
    }
  };

  const activeNavId: PrimaryNavId = (() => {
    if (route.kind === 'hub') return 'home';
    if (route.kind === 'portals' || route.kind === 'portal-guide') return 'portals';
    if (route.kind === 'apps') return 'apps';
    if (route.kind === 'orders') return 'orders';
    if (route.kind === 'profile') return 'profile';
    if (route.kind === 'calculator') return 'calculators';
    if (route.kind === 'workspace') {
      if (
        route.id === 'calculators-hub' ||
        route.id === 'eighth-cpc' ||
        route.id === 'fixation'
      ) {
        return 'calculators';
      }
      if (
        route.id === 'formats-hub' ||
        route.id === 'service-forms-kit' ||
        route.id.startsWith('form-')
      ) {
        return 'formats';
      }
    }
    if (activeSubdomainId === 'blogs' || route.kind === 'blog') return 'blogs';
    if (activeSubdomainId === 'shivira') return 'shivira';
    if (activeSubdomainId === 'office') return 'office';
    if (activeSubdomainId === 'teacher') return 'teacher';
    return 'other';
  })();

  const isIndependentTool = isStandaloneToolRoute(route);

  return (
    <div className="honeycomb-canvas flex min-h-screen w-full flex-col text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
      >
        {lang === 'hi' ? 'मुख्य सामग्री पर जाएँ' : 'Skip to main content'}
      </a>
      <GlobalAutoSaveBridge routeKey={getRouteKey(route)} />

      {route.kind === 'hub' ? (
        <Header
          lang={lang}
          theme={theme}
          isHub
          activeNavId={activeNavId}
          initialSearchQuery={urlSearchQuery}
          onToggleLang={() => handleSwitchLanguage(lang === 'en' ? 'hi' : 'en')}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          onSelectSubdomain={handleSelectSubdomain}
          onOpenCalculator={handleOpenCalculator}
          onOpenWorkspace={handleOpenWorkspace}
          onOpenSuiteTool={handleOpenSuiteTool}
          onNavigatePath={navigateToPath}
          onOpenBackupModal={() => setBackupModalOpen(true)}
        />
      ) : isIndependentTool ? null : (
        <InnerPageHero
          route={route}
          lang={lang}
          theme={theme}
          onToggleLang={() => handleSwitchLanguage(lang === 'en' ? 'hi' : 'en')}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          onSelectSubdomain={handleSelectSubdomain}
          onOpenTool={(tool: UnifiedToolItem) => {
            if (tool.kind === 'workspace') {
              handleOpenWorkspace(tool.targetId as WorkspaceToolId);
            } else if (tool.kind === 'suite') {
              handleOpenSuiteTool(tool.targetId);
            } else {
              handleOpenCalculator(tool.targetId as CalculatorId);
            }
          }}
          onNavigatePath={navigateToPath}
        />
      )}

      {isIndependentTool ? (
        <div key={restoreRevision} className="flex-1 w-full">
          <Suspense fallback={<WorkspaceLoadingFallback lang={lang} />}>
            <StandaloneToolLayout
              route={route}
              lang={lang}
              theme={theme}
              onToggleLang={() => handleSwitchLanguage(lang === 'en' ? 'hi' : 'en')}
              onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              onNavigatePath={navigateToPath}
            >
              {renderPrimaryPage()}
            </StandaloneToolLayout>
          </Suspense>
        </div>
      ) : (
        <>
          {(route.kind === 'blog' || route.kind === 'guide' || route.kind === 'circular') && (
            <ScrollProgressBar routeKey={getRouteKey(route)} lang={lang} />
          )}

          <main key={restoreRevision} id="main-content" className="flex-1 w-full">
            <Suspense fallback={<WorkspaceLoadingFallback lang={lang} />}>
              {renderPrimaryPage()}
            </Suspense>

            {route.kind !== 'not-found' &&
              route.kind !== 'hub' &&
              route.kind !== 'profile' &&
              !(route.kind === 'workspace' && route.id === 'calculators-hub') && (
                <Suspense fallback={null}>
                  <SmartInternalLinksStrip
                    route={route}
                    lang={lang}
                    onNavigatePath={navigateToPath}
                    onSwitchLanguage={handleSwitchLanguage}
                    hideShare={route.kind === 'blog'}
                  />
                </Suspense>
              )}
          </main>
        </>
      )}

      <div className="defer-paint w-full">
        <Footer
          lang={lang}
          onSelectSubdomain={handleSelectSubdomain}
          onOpenWorkspace={handleOpenWorkspace}
          onOpenLegal={handleOpenLegal}
          onNavigatePath={navigateToPath}
          onSwitchLanguage={handleSwitchLanguage}
        />
      </div>

      <MasterBackupModal
        open={backupModalOpen}
        lang={lang}
        onClose={() => setBackupModalOpen(false)}
      />

      {deferredReady && (
        <Suspense fallback={null}>
          <PdfPreviewModal siteLang={lang} />
          <CookieConsentBanner lang={lang} onOpenLegal={handleOpenLegal} />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SchoolDataProvider>
      <UserPrefsProvider>
        <AppShell />
      </UserPrefsProvider>
    </SchoolDataProvider>
  );
}
