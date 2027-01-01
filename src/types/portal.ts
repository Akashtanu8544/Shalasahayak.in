export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';

export interface BilingualText {
  en: string;
  hi: string;
}

export type SubdomainId =
  | 'main'
  | 'peeo'
  | 'office'
  | 'teacher'
  | 'exam'
  | 'shivira'
  | 'tools'
  | 'useful'
  | 'incharge'
  | 'mdm'
  | 'blogs'
  | 'videos';

export type PillarSlug =
  | 'rajasthan-7th-8th-cpc-salary-arrear'
  | 'peeo-principal-school-administration'
  | 'ifms-ddo-salary-audit-accounts'
  | 'rbse-board-local-exam-management'
  | 'shivira-panchang-academic-calendar'
  | 'shaladarpan-udise-digital-school-tools'
  | 'student-welfare-mdm-schemes-rsr-rules';

export type ComparisonSlug =
  | '7th-cpc-vs-8th-cpc-rajasthan'
  | 'ifms-3-vs-paymanager-rajasthan'
  | 'old-tax-regime-vs-new-tax-regime-rajasthan-teachers'
  | 'shalasahayak-vs-manual-excel-alternatives';

export type CalculatorId = 'mdm' | 'age-retirement' | 'salary' | 'exam-grade';

export type WorkspaceToolId =
  | 'data-hub'
  | 'timetable'
  | 'increment'
  | 'fixation'
  | 'class-teacher-order'
  | 'school-verification'
  | 'lesson-plan'
  | 'fixation-form'
  | 'eighth-cpc'
  | 'exam-board-seating'
  | 'exam-local-seating'
  | 'exam-duty-roster'
  | 'shivira-holidays'
  | 'shivira-activities'
  | 'sd-ict'
  | 'sd-attendance'
  | 'sd-marks'
  | 'sd-admission'
  | 'invitation-maker'
  | 'application-maker'
  | 'incharge-lado'
  | 'incharge-ftb'
  | 'incharge-udise'
  | 'work-incharge'
  | 'blogs-hub'
  | 'videos-hub'
  | 'employee-suite'
  | 'da-orders-ifms'
  | 'service-forms-kit'
  | 'mdm-shaladarpan-hub'
  | 'ddo-budget-tracker'
  | 'form-pl-retirement'
  | 'form-pl-surrender'
  | 'form-surrender-arrear'
  | 'form-acp-macp-fixation'
  | 'form-hindi-increment'
  | 'form-hra-sanction'
  | 'form-first-bill-checklist'
  | 'form-children-declaration'
  | 'form-medical-gazetted'
  | 'form-divyang-conveyance'
  | 'form-macp-option'
  | 'form-ccl-account'
  | 'form-ccl-application'
  | 'form-leave-sanction'
  | 'form-life-certificate'
  | 'form-ga-141'
  | 'form-ga-90-absentee'
  | 'form-sr-5-6-7'
  | 'form-transport-voucher'
  | 'formats-hub'
  | 'calculators-hub'
  | 'suggestions-hub'
  | 'rte-age-calc'
  | 'pension-gratuity'
  | 'shivira-working-days'
  | 'promotion-fixation'
  | 'tc-bonafide-maker'
  | 'marksheet-register'
  | 'hra-rate-checker'
  | 'samagra-uc-maker'
  | 'id-card-maker';

export type LegalSectionId = 'about' | 'privacy' | 'terms' | 'contact' | 'disclaimer';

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
  | 'file-spreadsheet'
  | 'youtube'
  | 'mail'
  | 'sparkles'
  | 'users'
  | 'bus'
  | 'cpu'
  | 'settings'
  | 'message-square';

/**
 * Local Employee Record (imported from Excel / CSV / JSON).
 * Missing fields MUST remain undefined / empty string — never auto-fabricated.
 */
export interface ImportedEmployee {
  id: string;
  empId: string;
  name: string;
  post: string;
  subject: string;
  payLevel: string;
  basicPay: string;
  joiningDate: string;
  dob: string;
  school: string;
  mobile: string;
  gpfPran: string;
  status: string;
}

/**
 * Local Student Record (imported from Excel / CSV / JSON).
 * Missing fields MUST remain empty string — never auto-fabricated.
 */
export interface ImportedStudent {
  id: string;
  srNo: string;
  rollNo: string;
  name: string;
  className: string;
  section: string;
  fatherName: string;
  motherName: string;
  dob: string;
  gender: string;
  category: string;
  penAadhaar: string;
  distanceKm: string;
}

export interface SchoolProfile {
  schoolName: string;
  peeoName: string;
  udiseCode: string;
  block: string;
  district: string;
  session: string;
  accountMode?: 'individual' | 'school';
  userName?: string;
  designation?: string;
  subject?: string;
  empId?: string;
  mobile?: string;
  email?: string;
  profileCompleted?: boolean;
}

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

export interface GuideSection {
  id: string;
  heading: BilingualText;
  paragraphs: {
    en: string[];
    hi: string[];
  };
  bullets?: {
    en: string[];
    hi: string[];
  };
  tip?: BilingualText;
}

export interface GuideReferenceTable {
  caption: BilingualText;
  headers: {
    en: string[];
    hi: string[];
  };
  rows: {
    en: string[][];
    hi: string[][];
  };
}

export interface GuideFaq {
  question: BilingualText;
  answer: BilingualText;
}

export interface GuidePairedLink {
  label: BilingualText;
  href: string;
}

export type GuideCategory =
  | 'salary-da'
  | 'ifms-ddo'
  | 'shaladarpan-udise'
  | 'shivira-mdm'
  | 'rsr-leave-exam';

export interface GuideItem {
  id: string;
  slug: string;
  subdomainId: SubdomainId;
  readMinutes: number;
  updatedISO: string;
  title: BilingualText;
  summary: BilingualText;
  category?: GuideCategory;
  statutoryRef?: BilingualText;
  introParagraphs?: {
    en: string[];
    hi: string[];
  };
  sections?: GuideSection[];
  referenceTable?: GuideReferenceTable;
  steps: GuideStep[];
  checklist: {
    en: string[];
    hi: string[];
  };
  faqs?: GuideFaq[];
  pairedLinks?: GuidePairedLink[];
  relatedToolId?: CalculatorId;
  officialPortalUrl?: string;
  officialPortalName?: BilingualText;
  keywords: string[];
}
