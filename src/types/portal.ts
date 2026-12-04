export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';

export interface BilingualText {
  en: string;
  hi: string;
}

export type SubdomainId =
  | 'main'
  | 'peeo'
  | 'exam'
  | 'teacher'
  | 'mdm'
  | 'udise'
  | 'tools'
  | 'shivira';

export type CalculatorId = 'mdm' | 'age-retirement' | 'salary' | 'exam-grade';

export type WorkspaceToolId = 'timetable' | 'increment' | 'fixation';

export type LegalSectionId = 'privacy' | 'terms' | 'contact' | 'disclaimer';

export type TileTone = 'emerald' | 'sky' | 'amber' | 'indigo' | 'rose' | 'teal' | 'orange';

export type TileIconKey =
  | 'school'
  | 'calendar'
  | 'graduation'
  | 'award'
  | 'utensils'
  | 'database'
  | 'wrench'
  | 'globe'
  | 'landmark'
  | 'wallet'
  | 'shield'
  | 'calculator'
  | 'clock'
  | 'percent'
  | 'briefcase'
  | 'bell'
  | 'book'
  | 'file-check'
  | 'bar-chart'
  | 'table'
  | 'trending-up'
  | 'file-spreadsheet';

export interface SubdomainWorkflow {
  id: string;
  title: BilingualText;
  description: BilingualText;
  icon: TileIconKey;
  tone: TileTone;
  actionType: 'calculator' | 'workspace' | 'guide' | 'external';
  targetId: string;
  targetUrl?: string;
}

export interface SubdomainConfig {
  id: SubdomainId;
  host: string;
  url: string;
  icon: TileIconKey;
  tone: TileTone;
  navLabel: BilingualText;
  title: BilingualText;
  tagline: BilingualText;
  summary: BilingualText;
  audience: BilingualText;
  featuredToolIds: CalculatorId[];
  officialPortalIds: string[];
  workflows: SubdomainWorkflow[];
  keywords: string[];
}

export interface QuickPortalItem {
  id: string;
  name: BilingualText;
  subtitle: BilingualText;
  hostDisplay: string;
  icon: TileIconKey;
  tone: TileTone;
  url?: string;
  type: 'external' | 'tool' | 'workspace';
  toolId?: CalculatorId;
  workspaceId?: WorkspaceToolId;
  subdomainId: SubdomainId;
  keywords: string[];
}

export interface CalculatorMeta {
  id: CalculatorId;
  subdomainId: SubdomainId;
  icon: TileIconKey;
  tone: TileTone;
  name: BilingualText;
  shortName: BilingualText;
  summary: BilingualText;
  ruleReference: BilingualText;
  keywords: string[];
}

export interface CircularItem {
  id: string;
  orderNo: string;
  dateISO: string;
  subdomainId: SubdomainId;
  department: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  keyPoints: {
    en: string[];
    hi: string[];
  };
  relatedToolId?: CalculatorId;
  officialPortalUrl?: string;
  officialPortalName?: BilingualText;
  keywords: string[];
}

export interface GuideStep {
  heading: BilingualText;
  detail: BilingualText;
}

export interface GuideItem {
  id: string;
  slug: string;
  subdomainId: SubdomainId;
  readMinutes: number;
  updatedISO: string;
  title: BilingualText;
  summary: BilingualText;
  steps: GuideStep[];
  checklist: {
    en: string[];
    hi: string[];
  };
  relatedToolId?: CalculatorId;
  officialPortalUrl?: string;
  officialPortalName?: BilingualText;
  keywords: string[];
}
