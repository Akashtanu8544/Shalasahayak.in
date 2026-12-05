import { useEffect, useState } from 'react';
import { AutomationScriptsWorkspace } from './components/AutomationScriptsWorkspace';
import { CalculatorDrawer } from './components/CalculatorDrawer';
import { DataHubWorkspace } from './components/DataHubWorkspace';
import { DocumentReaderDrawer, type ActiveDocument } from './components/DocumentReaderDrawer';
import { EighthCpcCalculator } from './components/EighthCpcCalculator';
import { ExamWorkspace } from './components/ExamWorkspace';
import { FixationArrearCalculator } from './components/FixationArrearCalculator';
import { Footer } from './components/Footer';
import { InchargeWorkspace } from './components/InchargeWorkspace';
import { IncrementMaker } from './components/IncrementMaker';
import { LegalDrawer } from './components/LegalDrawer';
import { MainHubView } from './components/MainHubView';
import { PeeoOrderMaker } from './components/PeeoOrderMaker';
import { ResourcesWorkspace } from './components/ResourcesWorkspace';
import { ShiviraWorkspace } from './components/ShiviraWorkspace';
import { SubdomainNav } from './components/SubdomainNav';
import { SubdomainView } from './components/SubdomainView';
import { TeacherToolsWorkspace } from './components/TeacherToolsWorkspace';
import { TimetableMaker } from './components/TimetableMaker';
import { TopBar } from './components/TopBar';
import { UsefulToolsWorkspace } from './components/UsefulToolsWorkspace';
import { SchoolDataProvider } from './context/SchoolDataContext';
import { getSubdomainById, SUBDOMAINS } from './data/subdomains';
import type {
  CalculatorId,
  Language,
  LegalSectionId,
  SubdomainId,
  ThemeMode,
  WorkspaceToolId,
} from './types/portal';
import { syncDocumentSeo } from './utils/seo';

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

function readInitialSubdomain(): SubdomainId {
  try {
    const params = new URLSearchParams(window.location.search);
    const desk = params.get('desk');
    if (desk && SUBDOMAINS.some((s) => s.id === desk)) {
      return desk as SubdomainId;
    }
  } catch {
    // Ignore URL parsing errors
  }
  return 'main';
}

function AppShell() {
  const [lang, setLang] = useState<Language>(readInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [activeSubdomainId, setActiveSubdomainId] = useState<SubdomainId>(readInitialSubdomain);
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceToolId | null>(null);
  const [activeCalculator, setActiveCalculator] = useState<CalculatorId | null>(null);
  const [activeDocument, setActiveDocument] = useState<ActiveDocument>(null);
  const [activeLegal, setActiveLegal] = useState<LegalSectionId | null>(null);

  const currentSubdomain = getSubdomainById(activeSubdomainId);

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

  useEffect(() => {
    try {
      localStorage.setItem('shalasahayak_lang', lang);
    } catch {
      // Ignore storage errors
    }
    syncDocumentSeo(currentSubdomain, lang);
  }, [currentSubdomain, lang]);

  const hasOpenOverlay = Boolean(activeCalculator || activeDocument || activeLegal);
  useEffect(() => {
    if (!hasOpenOverlay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [hasOpenOverlay]);

  const handleSelectSubdomain = (id: SubdomainId) => {
    setActiveWorkspace(null);
    setActiveSubdomainId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWorkspace = (id: WorkspaceToolId) => {
    setActiveCalculator(null);
    setActiveDocument(null);
    setActiveLegal(null);
    setActiveWorkspace(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeWorkspace = () => setActiveWorkspace(null);

  const renderWorkspace = () => {
    switch (activeWorkspace) {
      case 'data-hub':
        return <DataHubWorkspace lang={lang} onBack={closeWorkspace} />;
      case 'timetable':
        return <TimetableMaker lang={lang} onBack={closeWorkspace} />;
      case 'increment':
        return <IncrementMaker lang={lang} onBack={closeWorkspace} />;
      case 'fixation':
        return <FixationArrearCalculator lang={lang} onBack={closeWorkspace} />;
      case 'class-teacher-order':
      case 'school-verification':
        return (
          <PeeoOrderMaker
            key={activeWorkspace}
            lang={lang}
            initialTab={activeWorkspace === 'class-teacher-order' ? 'class-teacher' : 'verification'}
            onBack={closeWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'eighth-cpc':
        return (
          <EighthCpcCalculator
            lang={lang}
            onBack={closeWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'lesson-plan':
      case 'fixation-form':
        return (
          <TeacherToolsWorkspace
            key={activeWorkspace}
            lang={lang}
            initialTab={activeWorkspace}
            onBack={closeWorkspace}
            onOpenWorkspace={handleOpenWorkspace}
          />
        );
      case 'exam-board-seating':
      case 'exam-local-seating':
      case 'exam-duty-roster':
        return (
          <ExamWorkspace
            key={activeWorkspace}
            lang={lang}
            initialTab={
              activeWorkspace === 'exam-board-seating'
                ? 'board-seating'
                : activeWorkspace === 'exam-local-seating'
                  ? 'local-seating'
                  : 'duty-roster'
            }
            onBack={closeWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'shivira-holidays':
      case 'shivira-activities':
        return (
          <ShiviraWorkspace
            key={activeWorkspace}
            lang={lang}
            initialTab={activeWorkspace === 'shivira-holidays' ? 'holidays' : 'activities'}
            onBack={closeWorkspace}
          />
        );
      case 'sd-ict':
      case 'sd-attendance':
      case 'sd-marks':
      case 'sd-admission':
        return (
          <AutomationScriptsWorkspace
            key={activeWorkspace}
            lang={lang}
            initialTab={activeWorkspace}
            onBack={closeWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'invitation-maker':
      case 'application-maker':
        return (
          <UsefulToolsWorkspace
            key={activeWorkspace}
            lang={lang}
            initialTab={activeWorkspace}
            onBack={closeWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'incharge-lado':
      case 'incharge-ftb':
      case 'incharge-udise':
        return (
          <InchargeWorkspace
            key={activeWorkspace}
            lang={lang}
            initialTab={activeWorkspace}
            onBack={closeWorkspace}
            onOpenDataHub={() => handleOpenWorkspace('data-hub')}
          />
        );
      case 'blogs-hub':
      case 'videos-hub':
        return (
          <ResourcesWorkspace
            key={activeWorkspace}
            lang={lang}
            initialTab={activeWorkspace === 'blogs-hub' ? 'blogs' : 'videos'}
            onBack={closeWorkspace}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="honeycomb-canvas flex min-h-screen flex-col text-[var(--text-primary)]">
      <TopBar
        lang={lang}
        theme={theme}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onSelectSubdomain={handleSelectSubdomain}
        onOpenCalculator={(id) => {
          setActiveDocument(null);
          setActiveLegal(null);
          setActiveCalculator(id);
        }}
        onOpenWorkspace={handleOpenWorkspace}
        onOpenCircular={(item) => {
          setActiveCalculator(null);
          setActiveLegal(null);
          setActiveDocument({ type: 'circular', item });
        }}
        onOpenGuide={(item) => {
          setActiveCalculator(null);
          setActiveLegal(null);
          setActiveDocument({ type: 'guide', item });
        }}
      />

      <SubdomainNav
        activeSubdomain={activeSubdomainId}
        lang={lang}
        onSelectSubdomain={handleSelectSubdomain}
      />

      <main id="main-content" className="flex-1">
        {activeWorkspace ? (
          renderWorkspace()
        ) : activeSubdomainId === 'main' ? (
          <MainHubView
            lang={lang}
            onSelectSubdomain={handleSelectSubdomain}
            onOpenCalculator={(id) => setActiveCalculator(id)}
            onOpenWorkspace={handleOpenWorkspace}
            onOpenCircular={(item) => setActiveDocument({ type: 'circular', item })}
            onOpenGuide={(item) => setActiveDocument({ type: 'guide', item })}
          />
        ) : (
          <SubdomainView
            subdomain={currentSubdomain}
            lang={lang}
            onSelectSubdomain={handleSelectSubdomain}
            onOpenCalculator={(id) => setActiveCalculator(id)}
            onOpenWorkspace={handleOpenWorkspace}
            onOpenCircular={(item) => setActiveDocument({ type: 'circular', item })}
            onOpenGuide={(item) => setActiveDocument({ type: 'guide', item })}
          />
        )}
      </main>

      <Footer
        lang={lang}
        onSelectSubdomain={handleSelectSubdomain}
        onOpenWorkspace={handleOpenWorkspace}
        onOpenLegal={(section) => setActiveLegal(section)}
      />

      <CalculatorDrawer
        activeCalculator={activeCalculator}
        lang={lang}
        onSelectCalculator={(id) => setActiveCalculator(id)}
        onClose={() => setActiveCalculator(null)}
      />

      <DocumentReaderDrawer
        documentItem={activeDocument}
        lang={lang}
        onClose={() => setActiveDocument(null)}
        onOpenCalculator={(id) => setActiveCalculator(id)}
      />

      <LegalDrawer
        section={activeLegal}
        lang={lang}
        onSelectSection={(sec) => setActiveLegal(sec)}
        onClose={() => setActiveLegal(null)}
      />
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
