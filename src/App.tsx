import { useCallback, useEffect, useState } from 'react';
import { AutomationScriptsWorkspace } from './components/AutomationScriptsWorkspace';
import { CalculatorPage } from './components/CalculatorPage';
import { ClusterMapPage } from './components/ClusterMapPage';
import { ComparisonPage } from './components/ComparisonPage';
import { DaOrdersIfmsHub } from './components/DaOrdersIfmsHub';
import { DataHubWorkspace } from './components/DataHubWorkspace';
import { DocumentReaderPage } from './components/DocumentReaderPage';
import { EighthCpcCalculator } from './components/EighthCpcCalculator';
import { EmployeeUtilitySuite } from './components/EmployeeUtilitySuite';
import { ExamWorkspace } from './components/ExamWorkspace';
import { FixationArrearCalculator } from './components/FixationArrearCalculator';
import { InchargeWorkspace } from './components/InchargeWorkspace';
import { IncrementMaker } from './components/IncrementMaker';
import { Footer, Header } from './components/layout';
import { LegalPage } from './components/LegalPage';
import { MainHubView } from './components/MainHubView';
import { MdmShalaDarpanHub } from './components/MdmShalaDarpanHub';
import { PageSeoContentSection } from './components/PageSeoContentSection';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { PeeoOrderMaker } from './components/PeeoOrderMaker';
import { PillarPage } from './components/PillarPage';
import { ResourcesWorkspace } from './components/ResourcesWorkspace';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { ServiceFormsKit } from './components/ServiceFormsKit';
import { ShiviraWorkspace } from './components/ShiviraWorkspace';
import { SubdomainNav } from './components/SubdomainNav';
import { SubdomainView } from './components/SubdomainView';
import { TeacherToolsWorkspace } from './components/TeacherToolsWorkspace';
import { TimetableMaker } from './components/TimetableMaker';
import { TopicalMapHub } from './components/TopicalMapHub';
import { UsefulToolsWorkspace } from './components/UsefulToolsWorkspace';
import { WorkInchargeMaker } from './components/WorkInchargeMaker';
import { SchoolDataProvider } from './context/SchoolDataContext';
import { CIRCULARS, GUIDES } from './data/circularsAndGuides';
import { COMPARISON_PAGES, getComparisonBySlug } from './data/comparisons';
import { getPageRichContent, getRouteBreadcrumb } from './data/pageSeoContent';
import { getSubdomainById } from './data/subdomains';
import {
  getClusterSpokesForPillar,
  getPillarForRoute,
  PILLAR_TOPICS,
} from './data/topicalMap';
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
  getComparisonHref,
  getParentSubdomainId,
  getPillarHref,
  getRouteKey,
  getRoutePath,
  parseLocationToRoute,
  type AppRoute,
} from './utils/routes';
import { syncPageSeo } from './utils/seo';

function readInitialLanguage(): Language {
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

function AppShell() {
  const [lang, setLang] = useState<Language>(readInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [route, setRoute] = useState<AppRoute>(readInitialRoute);

  const activeSubdomainId = getParentSubdomainId(route);

  const navigateToRoute = useCallback((nextRoute: AppRoute) => {
    const nextPath = getRoutePath(nextRoute);
    setRoute(nextRoute);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      try {
        window.history.pushState({ route: nextRoute }, '', nextPath);
      } catch {
        // Ignore history restrictions in sandboxed environments
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToPath = useCallback(
    (href: string) => {
      const parsed = parseLocationToRoute(href);
      navigateToRoute(parsed);
    },
    [navigateToRoute]
  );

  // Listen for browser Back/Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseLocationToRoute(window.location.pathname, window.location.search));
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

  // Language & full per-page SEO + JSON-LD sync (WebApplication/Article + BreadcrumbList + FAQPage + HowTo)
  useEffect(() => {
    try {
      localStorage.setItem('shalasahayak_lang', lang);
    } catch {
      // Ignore storage errors
    }

    const rich = getPageRichContent(route);
    const path = getRoutePath(route);
    const breadcrumb = getRouteBreadcrumb(route, lang);
    const parentPillar = getPillarForRoute(route);

    const itemList =
      route.kind === 'pillar'
        ? getClusterSpokesForPillar(route.slug).map((spoke) => ({
            name: spoke.title[lang],
            path: spoke.href,
            description: spoke.description[lang],
          }))
        : route.kind === 'topical-map'
          ? PILLAR_TOPICS.map((p) => ({
              name: p.title[lang],
              path: getPillarHref(p.slug),
              description: p.heroSummary[lang],
            }))
          : route.kind === 'cluster-map'
            ? [
                ...PILLAR_TOPICS.map((p) => ({
                  name: p.title[lang],
                  path: getPillarHref(p.slug),
                  description: p.heroSummary[lang],
                })),
                ...COMPARISON_PAGES.map((c) => ({
                  name: c.title[lang],
                  path: getComparisonHref(c.slug),
                  description: c.seoDescription[lang],
                })),
              ]
            : undefined;

    const comparisonData =
      route.kind === 'comparison' ? getComparisonBySlug(route.slug) : undefined;
    const productRating = comparisonData
      ? {
          name: comparisonData.title[lang],
          description: comparisonData.seoDescription[lang],
          ratingValue: comparisonData.aggregateRating.ratingValue,
          reviewCount: comparisonData.aggregateRating.reviewCount,
        }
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

    syncPageSeo(
      {
        title: rich.seoTitle[lang],
        description: rich.seoDescription[lang],
        path,
        canonicalUrl: `https://shalasahayak.in${path === '/' ? '/' : path}`,
        breadcrumb,
        schemaType: rich.schemaType,
        modifiedTime: rich.updatedISO,
        articleSection: parentPillar.shortTitle[lang],
        itemList,
        productRating,
        wordCount,
        faqs: rich.faqs.map((f) => ({
          question: f.question[lang],
          answer: f.answer[lang],
        })),
        howToSteps: rich.steps.map((s) => ({
          name: s.heading[lang],
          text: s.body[lang],
        })),
      },
      lang
    );
  }, [route, lang]);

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

  const renderWorkspace = (workspaceId: WorkspaceToolId) => {
    switch (workspaceId) {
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
      case 'videos-hub':
        return (
          <ResourcesWorkspace
            key={workspaceId}
            lang={lang}
            initialTab={workspaceId === 'blogs-hub' ? 'blogs' : 'videos'}
            onBack={handleBackFromWorkspace}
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
    }
  };

  const renderPrimaryPage = () => {
    switch (route.kind) {
      case 'hub':
        return (
          <MainHubView
            lang={lang}
            onSelectSubdomain={handleSelectSubdomain}
            onOpenCalculator={handleOpenCalculator}
            onOpenWorkspace={handleOpenWorkspace}
            onOpenSuiteTool={handleOpenSuiteTool}
            onOpenCircular={handleOpenCircular}
            onOpenGuide={handleOpenGuide}
            onNavigatePath={navigateToPath}
          />
        );
      case 'subdomain':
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
      case 'circular': {
        const item = CIRCULARS.find((c) => c.id === route.id) ?? CIRCULARS[0];
        return (
          <DocumentReaderPage
            documentItem={{ type: 'circular', item }}
            lang={lang}
            onNavigatePath={navigateToPath}
            onOpenCalculator={handleOpenCalculator}
          />
        );
      }
      case 'guide': {
        const item = GUIDES.find((g) => g.slug === route.slug || g.id === route.slug) ?? GUIDES[0];
        return (
          <DocumentReaderPage
            documentItem={{ type: 'guide', item }}
            lang={lang}
            onNavigatePath={navigateToPath}
            onOpenCalculator={handleOpenCalculator}
          />
        );
      }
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
      case 'legal':
        return (
          <LegalPage
            section={route.id}
            lang={lang}
            onSelectSection={handleOpenLegal}
            onNavigatePath={navigateToPath}
          />
        );
    }
  };

  return (
    <div className="honeycomb-canvas flex min-h-screen flex-col text-[var(--text-primary)]">
      <ScrollProgressBar routeKey={getRouteKey(route)} lang={lang} />
      <Header
        lang={lang}
        theme={theme}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onSelectSubdomain={handleSelectSubdomain}
        onOpenCalculator={handleOpenCalculator}
        onOpenWorkspace={handleOpenWorkspace}
        onOpenSuiteTool={handleOpenSuiteTool}
        onOpenCircular={handleOpenCircular}
        onOpenGuide={handleOpenGuide}
        activeSubdomainHost={
          activeSubdomainId !== 'main' ? getSubdomainById(activeSubdomainId).host : undefined
        }
      />

      <SubdomainNav
        activeSubdomain={activeSubdomainId}
        lang={lang}
        onSelectSubdomain={handleSelectSubdomain}
      />

      <main id="main-content" className="flex-1">
        {renderPrimaryPage()}

        {/* Every single .html page renders Permalink, Suggestions/Comments, FAQ & Complete Step-by-Step Blog below */}
        <PageSeoContentSection
          route={route}
          lang={lang}
          onNavigatePath={navigateToPath}
        />
      </main>

      <Footer
        lang={lang}
        onSelectSubdomain={handleSelectSubdomain}
        onOpenWorkspace={handleOpenWorkspace}
        onOpenLegal={handleOpenLegal}
        onNavigatePath={navigateToPath}
      />

      <PdfPreviewModal siteLang={lang} />
    </div>
  );
}

export default function App() {
  return (
    <SchoolDataProvider>
      <AppShell />
    </SchoolDataProvider>
  );
}
