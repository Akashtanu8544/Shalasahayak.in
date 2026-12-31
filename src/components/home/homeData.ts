import { BLOG_POSTS, type BlogPost } from '../../data/blogPosts';
import { PORTAL_GUIDE_PAGES, type PortalGuidePage } from '../../data/portalPages';
import {
  ALL_UNIFIED_TOOLS,
  getCalculatorTools,
  getFormatTools,
  getToolByKey,
  type UnifiedToolItem,
} from '../../data/toolDirectory';
import type { CalculatorId, Language, SubdomainId, WorkspaceToolId } from '../../types/portal';

export interface HomePortalStripItem {
  id: string;
  portalLogoId: string;
  labelEn: string;
  labelHi: string;
  shortEn: string;
  shortHi: string;
  host: string;
  url: string;
  guideSlug?: string;
}

/**
 * Complete strip of Rajasthan's most-used & most-searched official education/finance portals.
 * Shown directly on both Desktop and Mobile home screens (with official emblems).
 */
export const MOST_USED_PORTAL_STRIP: HomePortalStripItem[] = [
  {
    id: 'shaladarpan-school',
    portalLogoId: 'shaladarpan',
    labelEn: 'ShalaDarpan School',
    labelHi: 'शालादर्पण स्कूल',
    shortEn: 'ShalaDarpan',
    shortHi: 'शालादर्पण',
    host: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/Default.aspx',
    guideSlug: 'shaladarpan-school-login',
  },
  {
    id: 'staff-window',
    portalLogoId: 'staff-window',
    labelEn: 'Staff Window',
    labelHi: 'स्टाफ विंडो',
    shortEn: 'Staff',
    shortHi: 'स्टाफ',
    host: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
    guideSlug: 'shaladarpan-staff-login',
  },
  {
    id: 'beneficiary-login',
    portalLogoId: 'beneficiary-login',
    labelEn: 'Beneficiary / Lado',
    labelHi: 'बेनिफिशियरी / लाडो',
    shortEn: 'Beneficiary',
    shortHi: 'लाडो DBT',
    host: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/BSP/Home/DBT_CommonLogin.aspx',
    guideSlug: 'shaladarpan-beneficiary-portal-login',
  },
  {
    id: 'udise-plus',
    portalLogoId: 'udise-plus',
    labelEn: 'UDISE+ Portal',
    labelHi: 'UDISE+ पोर्टल',
    shortEn: 'UDISE+',
    shortHi: 'UDISE+',
    host: 'udiseplus.gov.in',
    url: 'https://udiseplus.gov.in',
    guideSlug: 'udise-plus-login',
  },
  {
    id: 'sso-raj',
    portalLogoId: 'sso-sipf',
    labelEn: 'SSO / SIPF',
    labelHi: 'SSO / SIPF',
    shortEn: 'SSO',
    shortHi: 'SSO',
    host: 'sso.rajasthan.gov.in',
    url: 'https://sso.rajasthan.gov.in',
    guideSlug: 'rajasthan-sso-login',
  },
  {
    id: 'ifms-3',
    portalLogoId: 'ifms3',
    labelEn: 'IFMS 3.0',
    labelHi: 'IFMS 3.0',
    shortEn: 'IFMS 3.0',
    shortHi: 'IFMS',
    host: 'ifms.rajasthan.gov.in',
    url: 'https://ifms.rajasthan.gov.in',
    guideSlug: 'ifms-3-login',
  },
  {
    id: 'paymanager',
    portalLogoId: 'paymanager',
    labelEn: 'PayManager',
    labelHi: 'पे-मैनेजर',
    shortEn: 'PayMgr',
    shortHi: 'पे-मैनेजर',
    host: 'paymanager.rajasthan.gov.in',
    url: 'https://paymanager.rajasthan.gov.in',
    guideSlug: 'paymanager-login',
  },
  {
    id: 'rghs',
    portalLogoId: 'rghs',
    labelEn: 'RGHS Portal',
    labelHi: 'RGHS पोर्टल',
    shortEn: 'RGHS',
    shortHi: 'RGHS',
    host: 'rghs.rajasthan.gov.in',
    url: 'https://rghs.rajasthan.gov.in',
    guideSlug: 'rghs-login',
  },
  {
    id: 'rbse',
    portalLogoId: 'rbse',
    labelEn: 'RBSE Board',
    labelHi: 'RBSE बोर्ड',
    shortEn: 'RBSE',
    shortHi: 'RBSE',
    host: 'rajeduboard.rajasthan.gov.in',
    url: 'https://rajeduboard.rajasthan.gov.in',
    guideSlug: 'rbse-board-login',
  },
  {
    id: 'pm-poshan',
    portalLogoId: 'pm-poshan',
    labelEn: 'PM POSHAN / MDM',
    labelHi: 'PM पोषण / MDM',
    shortEn: 'MDM',
    shortHi: 'MDM',
    host: 'pmposhan.education.gov.in',
    url: 'https://pmposhan.education.gov.in',
    guideSlug: 'pm-poshan-mdm-portal',
  },
  {
    id: 'rajkaj',
    portalLogoId: 'rajkaj',
    labelEn: 'RajKaj / APAR',
    labelHi: 'राजकाज / APAR',
    shortEn: 'RajKaj',
    shortHi: 'राजकाज',
    host: 'rajkaj.rajasthan.gov.in',
    url: 'https://rajkaj.rajasthan.gov.in',
    guideSlug: 'rajkaj-login',
  },
];

// Curated most-viewed Rajasthan defaults used to top up each Top-5 section alongside user usage history
const DEFAULT_TOP_TOOL_KEYS: string[] = [
  'ws:timetable',
  'ws:increment',
  'ws:form-macp-option',
  'ws:form-ccl-application',
  'ws:tc-bonafide-maker',
];

const DEFAULT_TOP_CALC_KEYS: string[] = [
  'suite:da-arrear-calculator-60-to-63',
  'suite:macp-acp-9-18-27-pay-matrix-calculator',
  'suite:ga-55-income-tax-calculator-old-vs-new-regime',
  'ws:eighth-cpc',
  'calc:mdm',
];

const DEFAULT_TOP_BLOG_SLUGS: string[] = [
  'rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide',
  'rajasthan-da-arrear-60-to-63-ifms-3-bill-process',
  'macp-9-18-27-option-form-pay-fixation-rules-rajasthan',
  'ifms-3-ga-55-download-income-tax-form-10e-guide',
  'shivira-panchang-2026-27-working-days-holidays-no-bag-day',
];

const DEFAULT_TOP_PORTAL_SLUGS: string[] = [
  'shaladarpan-school-login',
  'shaladarpan-staff-login',
  'ifms-3-login',
  'udise-plus-login',
  'rajasthan-sso-login',
];

/**
 * Returns strictly the 5 most-viewed Tools (personalized from local usage history + curated defaults).
 */
export function getTop5Tools(recentKeys: string[]): UnifiedToolItem[] {
  const result: UnifiedToolItem[] = [];
  const seen = new Set<string>();
  const isToolCandidate = (t: UnifiedToolItem | undefined): t is UnifiedToolItem =>
    Boolean(t && !t.isCalculator && t.primaryCategory !== 'calculators-hub' && t.primaryCategory !== 'blogs' && t.primaryCategory !== 'videos' && t.primaryCategory !== 'data-hub');

  for (const key of recentKeys) {
    const t = getToolByKey(key);
    if (isToolCandidate(t) && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === 5) return result;
    }
  }
  for (const key of DEFAULT_TOP_TOOL_KEYS) {
    const t = getToolByKey(key);
    if (isToolCandidate(t) && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === 5) return result;
    }
  }
  for (const t of [...getFormatTools(), ...ALL_UNIFIED_TOOLS]) {
    if (isToolCandidate(t) && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === 5) return result;
    }
  }
  return result.slice(0, 5);
}

/**
 * Returns strictly the 5 most-viewed Calculators (personalized from local usage history + curated defaults).
 */
export function getTop5Calculators(recentKeys: string[]): UnifiedToolItem[] {
  const result: UnifiedToolItem[] = [];
  const seen = new Set<string>();
  const isCalcCandidate = (t: UnifiedToolItem | undefined): t is UnifiedToolItem =>
    Boolean(t && (t.isCalculator || t.primaryCategory === 'calculators-hub'));

  for (const key of recentKeys) {
    const t = getToolByKey(key);
    if (isCalcCandidate(t) && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === 5) return result;
    }
  }
  for (const key of DEFAULT_TOP_CALC_KEYS) {
    const t = getToolByKey(key);
    if (isCalcCandidate(t) && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === 5) return result;
    }
  }
  for (const t of getCalculatorTools()) {
    if (!seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === 5) return result;
    }
  }
  return result.slice(0, 5);
}

export function getTop5Blogs(): BlogPost[] {
  const bySlug = new Map<string, BlogPost>(BLOG_POSTS.map((p) => [p.slug, p]));
  const result: BlogPost[] = [];
  const seen = new Set<string>();
  for (const slug of DEFAULT_TOP_BLOG_SLUGS) {
    const post = bySlug.get(slug);
    if (post && !seen.has(post.slug)) {
      seen.add(post.slug);
      result.push(post);
    }
  }
  for (const post of BLOG_POSTS) {
    if (result.length === 5) break;
    if (!seen.has(post.slug)) {
      seen.add(post.slug);
      result.push(post);
    }
  }
  return result.slice(0, 5);
}

export function getTop5Portals(): PortalGuidePage[] {
  const bySlug = new Map<string, PortalGuidePage>(PORTAL_GUIDE_PAGES.map((p) => [p.slug, p]));
  const result: PortalGuidePage[] = [];
  const seen = new Set<string>();
  for (const slug of DEFAULT_TOP_PORTAL_SLUGS) {
    const page = bySlug.get(slug);
    if (page && !seen.has(page.slug)) {
      seen.add(page.slug);
      result.push(page);
    }
  }
  for (const page of PORTAL_GUIDE_PAGES) {
    if (result.length === 5) break;
    if (!seen.has(page.slug)) {
      seen.add(page.slug);
      result.push(page);
    }
  }
  return result.slice(0, 5);
}

const DEFAULT_TOP_FORMAT_KEYS: string[] = [
  'ws:form-macp-option',
  'ws:form-ccl-application',
  'ws:form-leave-sanction',
  'ws:form-ga-141',
  'ws:form-ga-90-absentee',
  'ws:form-children-declaration',
];

const DEFAULT_EXTENDED_TOOL_KEYS: string[] = [
  'ws:timetable',
  'ws:increment',
  'ws:tc-bonafide-maker',
  'ws:work-incharge',
  'ws:marksheet-register',
  'ws:application-maker',
  'ws:exam-board-seating',
  'ws:shivira-holidays',
];

export function getTop8Tools(recentKeys: string[]): UnifiedToolItem[] {
  const result: UnifiedToolItem[] = [];
  const seen = new Set<string>();
  const isToolCandidate = (t: UnifiedToolItem | undefined): t is UnifiedToolItem =>
    Boolean(t && !t.isCalculator && t.primaryCategory !== 'calculators-hub' && t.primaryCategory !== 'blogs' && t.primaryCategory !== 'videos' && t.primaryCategory !== 'data-hub');

  for (const key of [...recentKeys, ...DEFAULT_EXTENDED_TOOL_KEYS, ...DEFAULT_TOP_TOOL_KEYS]) {
    const t = getToolByKey(key);
    if (isToolCandidate(t) && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === 8) return result;
    }
  }
  for (const t of [...getFormatTools(), ...ALL_UNIFIED_TOOLS]) {
    if (isToolCandidate(t) && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === 8) return result;
    }
  }
  return result.slice(0, 8);
}

export function getTopCalculators(recentKeys: string[], limit = 6): UnifiedToolItem[] {
  const result: UnifiedToolItem[] = [];
  const seen = new Set<string>();
  const isCalcCandidate = (t: UnifiedToolItem | undefined): t is UnifiedToolItem =>
    Boolean(t && (t.isCalculator || t.primaryCategory === 'calculators-hub'));

  for (const key of [...recentKeys, ...DEFAULT_TOP_CALC_KEYS]) {
    const t = getToolByKey(key);
    if (isCalcCandidate(t) && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === limit) return result;
    }
  }
  for (const t of getCalculatorTools()) {
    if (!seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === limit) return result;
    }
  }
  return result.slice(0, limit);
}

export function getTopFormats(recentKeys: string[], limit = 6): UnifiedToolItem[] {
  const result: UnifiedToolItem[] = [];
  const seen = new Set<string>();
  const formats = getFormatTools();
  const byKey = new Map(formats.map((f) => [f.key, f]));

  for (const key of [...recentKeys, ...DEFAULT_TOP_FORMAT_KEYS]) {
    const t = byKey.get(key) ?? getToolByKey(key);
    if (t && !t.isCalculator && t.key.startsWith('ws:form-') && !seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === limit) return result;
    }
  }
  for (const t of formats) {
    if (!seen.has(t.key)) {
      seen.add(t.key);
      result.push(t);
      if (result.length === limit) return result;
    }
  }
  return result.slice(0, limit);
}

export function getTopBlogs(limit = 6): BlogPost[] {
  const bySlug = new Map<string, BlogPost>(BLOG_POSTS.map((p) => [p.slug, p]));
  const result: BlogPost[] = [];
  const seen = new Set<string>();
  for (const slug of DEFAULT_TOP_BLOG_SLUGS) {
    const post = bySlug.get(slug);
    if (post && !seen.has(post.slug)) {
      seen.add(post.slug);
      result.push(post);
      if (result.length === limit) return result;
    }
  }
  for (const post of BLOG_POSTS) {
    if (result.length === limit) break;
    if (!seen.has(post.slug)) {
      seen.add(post.slug);
      result.push(post);
    }
  }
  return result.slice(0, limit);
}

export interface HomeViewSharedProps {
  lang: Language;
  teacherName: string;
  displayTeacherName: string;
  onSaveTeacherName: (name: string) => void;
  totalToolsCount: number;
  totalCalcsCount: number;
  totalFormatsCount: number;
  totalBlogsCount: number;
  totalPortalsCount: number;
  top5Tools: UnifiedToolItem[];
  top8Tools: UnifiedToolItem[];
  top5Calculators: UnifiedToolItem[];
  top6Calculators: UnifiedToolItem[];
  top6Formats: UnifiedToolItem[];
  top5Blogs: BlogPost[];
  top6Blogs: BlogPost[];
  top5Portals: PortalGuidePage[];
  isPinned: (key: string) => boolean;
  onTogglePin: (key: string) => void;
  onOpenTool: (tool: UnifiedToolItem) => void;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onNavigatePath?: (href: string) => void;
  onOpenBackupModal?: () => void;
}
