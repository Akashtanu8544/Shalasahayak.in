import { isValidBlogSlug, type BlogPostSlug } from '../data/blogPosts';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../data/contentIndex';
import {
  getSuiteToolBySlug,
  getSuiteToolSubdomain,
  LEGACY_SUITE_SLUG_REDIRECTS,
} from '../data/employeeSuiteCatalog';
import {
  getPortalPageHref,
  isValidPortalPageSlug,
  type PortalPageSlug,
} from '../data/portalPages';
import type {
  CalculatorId,
  ComparisonSlug,
  LegalSectionId,
  PillarSlug,
  SubdomainId,
  WorkspaceToolId,
} from '../types/portal';

export type AppRoute =
  | { kind: 'hub' }
  | { kind: 'subdomain'; id: Exclude<SubdomainId, 'main'> }
  | { kind: 'pillar'; slug: PillarSlug }
  | { kind: 'topical-map' }
  | { kind: 'cluster-map' }
  | { kind: 'comparison'; slug: ComparisonSlug }
  | { kind: 'blog'; slug: BlogPostSlug }
  | { kind: 'portals' }
  | { kind: 'apps' }
  | { kind: 'orders' }
  | { kind: 'profile' }
  | { kind: 'portal-guide'; slug: PortalPageSlug }
  | { kind: 'workspace'; id: WorkspaceToolId }
  | { kind: 'suite-tool'; slug: string }
  | { kind: 'calculator'; id: CalculatorId }
  | { kind: 'circular'; id: string }
  | { kind: 'guide'; slug: string }
  | { kind: 'legal'; id: LegalSectionId }
  | { kind: 'not-found'; path: string };

export const TOPICAL_MAP_PATH = '/topical-map';
export const CLUSTER_MAP_PATH = '/cluster-map';
export const PORTALS_PATH = '/portals';
export const APPS_PATH = '/apps';
export const ORDERS_PATH = '/orders';
export const PROFILE_PATH = '/profile';

export function getAppsHref(): string {
  return APPS_PATH;
}
export function getOrdersHref(): string {
  return ORDERS_PATH;
}
export function getProfileHref(): string {
  return PROFILE_PATH;
}

export const PILLAR_PARENT_SUBDOMAIN: Record<PillarSlug, Exclude<SubdomainId, 'main'>> = {
  'rajasthan-7th-8th-cpc-salary-arrear': 'teacher',
  'peeo-principal-school-administration': 'peeo',
  'ifms-ddo-salary-audit-accounts': 'office',
  'rbse-board-local-exam-management': 'exam',
  'shivira-panchang-academic-calendar': 'shivira',
  'shaladarpan-udise-digital-school-tools': 'tools',
  'student-welfare-mdm-schemes-rsr-rules': 'mdm',
};

export const PILLAR_SLUGS = Object.keys(PILLAR_PARENT_SUBDOMAIN) as PillarSlug[];

export const COMPARISON_PARENT_SUBDOMAIN: Record<ComparisonSlug, Exclude<SubdomainId, 'main'>> = {
  '7th-cpc-vs-8th-cpc-rajasthan': 'teacher',
  'ifms-3-vs-paymanager-rajasthan': 'office',
  'old-tax-regime-vs-new-tax-regime-rajasthan-teachers': 'teacher',
  'shalasahayak-vs-manual-excel-alternatives': 'peeo',
};

export const COMPARISON_SLUGS = Object.keys(COMPARISON_PARENT_SUBDOMAIN) as ComparisonSlug[];

/**
 * Low-quality, off-topic, thin, or duplicate zero-click utilities kept accessible for direct
 * visitors (or 301-redirected where an equivalent canonical exists) but excluded from sitemap.xml
 * and marked noindex, follow so Rajasthan school/teacher/IFMS topical authority stays concentrated.
 */
export const NOINDEX_SUITE_SLUGS = new Set<string>([
  'pm-fasal-bima-yojana-pmfby-portal-guidelines',
  'ras-test-series-syllabus-portal',
  'rajasthan-latest-govt-jobs-vacancies-portal',
  // Confirmed zero-click / duplicate / thin URLs from GSC performance audit
  '2-year-probation-confirmation-pay-fitting-rules',
  'excel-da-arrear-60-to-63-xlsx',
  'excel-macp-9-18-27-pay-fixation-xlsx',
  'excel-multi-month-salary-surrender-arrear-xlsx',
  'school-timetable-2-advanced-multi-faculty',
  '7th-cpc-pay-matrix-table-l1-to-l24',
  'pdf-utility-suite-merge-split-compress-100kb',
  'form-10e-income-tax-relief-section-89-1',
]);

export const NOINDEX_COMPARISON_SLUGS = new Set<ComparisonSlug>([
  'shalasahayak-vs-manual-excel-alternatives',
  'ifms-3-vs-paymanager-rajasthan',
  '7th-cpc-vs-8th-cpc-rajasthan',
]);

export const NOINDEX_SUBDOMAIN_IDS = new Set<SubdomainId>([
  'videos',
  'useful',
]);

export const NOINDEX_WORKSPACE_IDS = new Set<WorkspaceToolId>([
  'videos-hub',
  'blogs-hub',
]);

export function isNoindexRoute(route: AppRoute): boolean {
  if (route.kind === 'not-found') return true;
  if (route.kind === 'profile') return true;
  if (route.kind === 'topical-map' || route.kind === 'cluster-map') return true;
  if (route.kind === 'suite-tool' && NOINDEX_SUITE_SLUGS.has(route.slug)) return true;
  if (route.kind === 'comparison' && NOINDEX_COMPARISON_SLUGS.has(route.slug)) return true;
  if (route.kind === 'subdomain' && NOINDEX_SUBDOMAIN_IDS.has(route.id)) return true;
  if (route.kind === 'workspace' && NOINDEX_WORKSPACE_IDS.has(route.id)) return true;
  return false;
}

export const SUBDOMAIN_PATHS: Record<SubdomainId, string> = {
  main: '/',
  peeo: '/peeo-desk',
  office: '/office-desk',
  teacher: '/teacher-desk',
  exam: '/exam-desk',
  shivira: '/shivira-calendar',
  tools: '/shaladarpan-tools',
  useful: '/useful-tools',
  incharge: '/incharge-desk',
  mdm: '/mdm-desk',
  blogs: '/blogs',
  videos: '/videos',
};

export const WORKSPACE_PATHS: Record<WorkspaceToolId, string> = {
  'data-hub': '/local-data-hub-parser',
  timetable: '/school-timetable-maker',
  increment: '/peeo-annual-increment-maker',
  fixation: '/auto-fixation-arrear-calculator',
  'class-teacher-order': '/class-teacher-order-maker',
  'school-verification': '/school-data-verification-order',
  'lesson-plan': '/lesson-plan-maker',
  'fixation-form': '/pay-fixation-form-maker',
  'eighth-cpc': '/8th-pay-commission-salary-calculator',
  'exam-board-seating': '/board-exam-seating-arrangement',
  'exam-local-seating': '/local-exam-seating-arrangement',
  'exam-duty-roster': '/exam-duty-roster-maker',
  'shivira-holidays': '/shivira-annual-holidays-pdf',
  'shivira-activities': '/shivira-monthly-activities-planner',
  'sd-ict': '/shaladarpan-smart-ict-auto',
  'sd-attendance': '/shaladarpan-staff-attendance-auto',
  'sd-marks': '/shaladarpan-marks-auto-update',
  'sd-admission': '/shaladarpan-admission-auto-filler',
  'invitation-maker': '/school-invitation-card-maker',
  'application-maker': '/official-application-maker',
  'incharge-lado': '/lado-scholarship-auto-script',
  'incharge-ftb': '/ftb-library-demand-register',
  'incharge-udise': '/udise-pen-transport-voucher',
  'work-incharge': '/work-incharge-maker',
  'blogs-hub': '/helping-blogs-hub',
  'videos-hub': '/youtube-tutorial-videos',
  'employee-suite': '/employee-utility-suite',
  'da-orders-ifms': '/da-order-rajasthan-ifms-salary-slip',
  'service-forms-kit': '/macp-9-18-27-selection-grade-forms',
  'mdm-shaladarpan-hub': '/mdm-cook-salary-shaladarpan-staff-hub',
  'ddo-budget-tracker': '/ddo-budget-allotment-tracker',
  'form-pl-retirement': '/pl-retirement-encashment-order-maker',
  'form-pl-surrender': '/pl-surrender-order-maker',
  'form-surrender-arrear': '/surrender-arrear-difference-sheet',
  'form-acp-macp-fixation': '/acp-macp-pay-fixation-order-maker',
  'form-hindi-increment': '/hindi-annual-increment-order-maker',
  'form-hra-sanction': '/hra-sanction-order-maker',
  'form-first-bill-checklist': '/new-joinee-first-bill-checklist',
  'form-children-declaration': '/children-declaration-form',
  'form-medical-gazetted': '/medical-sickness-fitness-certificate',
  'form-divyang-conveyance': '/divyang-conveyance-allowance-form',
  'form-macp-option': '/macp-option-undertaking-form',
  'form-ccl-account': '/ccl-account-ledger-maker',
  'form-ccl-application': '/ccl-application-form-maker',
  'form-leave-sanction': '/leave-sanction-office-order-maker',
  'form-life-certificate': '/life-non-employment-certificate-maker',
  'form-ga-141': '/ga-141-continuous-service-certificate',
  'form-ga-90-absentee': '/ga-90-absentee-statement-maker',
  'form-sr-5-6-7': '/sr-5-6-7-unserviceable-store-register',
  'form-transport-voucher': '/transport-voucher-forms-uc-maker',
  'formats-hub': '/formats',
  'calculators-hub': '/calculators',
  'suggestions-hub': '/suggestions',
  'rte-age-calc': '/rte-admission-age-calculator',
  'pension-gratuity': '/rajasthan-pension-gratuity-calculator',
  'shivira-working-days': '/shivira-working-days-calculator',
  'promotion-fixation': '/promotion-pay-fixation-calculator',
  'tc-bonafide-maker': '/school-tc-bonafide-certificate-maker',
  'marksheet-register': '/local-exam-marksheet-register-maker',
  'hra-rate-checker': '/rajasthan-hra-rate-checker',
  'samagra-uc-maker': '/samagra-shiksha-uc-register-maker',
  'id-card-maker': '/employee-id-card-maker',
};

export const WORKSPACE_PARENT_SUBDOMAIN: Record<WorkspaceToolId, SubdomainId> = {
  'data-hub': 'useful',
  timetable: 'peeo',
  increment: 'peeo',
  fixation: 'teacher',
  'class-teacher-order': 'peeo',
  'school-verification': 'peeo',
  'lesson-plan': 'teacher',
  'fixation-form': 'teacher',
  'eighth-cpc': 'teacher',
  'exam-board-seating': 'exam',
  'exam-local-seating': 'exam',
  'exam-duty-roster': 'exam',
  'shivira-holidays': 'shivira',
  'shivira-activities': 'shivira',
  'sd-ict': 'tools',
  'sd-attendance': 'tools',
  'sd-marks': 'tools',
  'sd-admission': 'tools',
  'invitation-maker': 'useful',
  'application-maker': 'useful',
  'incharge-lado': 'incharge',
  'incharge-ftb': 'incharge',
  'incharge-udise': 'incharge',
  'work-incharge': 'incharge',
  'blogs-hub': 'blogs',
  'videos-hub': 'videos',
  'employee-suite': 'teacher',
  'da-orders-ifms': 'office',
  'service-forms-kit': 'teacher',
  'mdm-shaladarpan-hub': 'mdm',
  'ddo-budget-tracker': 'office',
  'form-pl-retirement': 'office',
  'form-pl-surrender': 'office',
  'form-surrender-arrear': 'office',
  'form-acp-macp-fixation': 'peeo',
  'form-hindi-increment': 'peeo',
  'form-hra-sanction': 'peeo',
  'form-first-bill-checklist': 'office',
  'form-children-declaration': 'teacher',
  'form-medical-gazetted': 'teacher',
  'form-divyang-conveyance': 'teacher',
  'form-macp-option': 'teacher',
  'form-ccl-account': 'office',
  'form-ccl-application': 'teacher',
  'form-leave-sanction': 'peeo',
  'form-life-certificate': 'useful',
  'form-ga-141': 'office',
  'form-ga-90-absentee': 'office',
  'form-sr-5-6-7': 'office',
  'form-transport-voucher': 'incharge',
  'formats-hub': 'office',
  'calculators-hub': 'teacher',
  'suggestions-hub': 'useful',
  'rte-age-calc': 'tools',
  'pension-gratuity': 'teacher',
  'shivira-working-days': 'shivira',
  'promotion-fixation': 'teacher',
  'tc-bonafide-maker': 'peeo',
  'marksheet-register': 'exam',
  'hra-rate-checker': 'teacher',
  'samagra-uc-maker': 'office',
  'id-card-maker': 'useful',
};

export const CALCULATOR_PATHS: Record<CalculatorId, string> = {
  mdm: '/mdm-pm-poshan-calculator',
  salary: '/rajasthan-7th-pay-salary-calculator',
  'age-retirement': '/service-age-retirement-calculator',
  'exam-grade': '/exam-percentage-cce-grade-calculator',
};

export const CALCULATOR_PARENT_SUBDOMAIN: Record<CalculatorId, SubdomainId> = {
  mdm: 'mdm',
  salary: 'teacher',
  'age-retirement': 'teacher',
  'exam-grade': 'exam',
};

export const LEGAL_PATHS: Record<LegalSectionId, string> = {
  about: '/about-us',
  privacy: '/privacy-policy',
  terms: '/terms-of-use',
  disclaimer: '/disclaimer',
  contact: '/contact-us',
};

export function getSubdomainHref(id: SubdomainId): string {
  return SUBDOMAIN_PATHS[id] ?? '/';
}

export function getWorkspaceHref(id: WorkspaceToolId): string {
  return WORKSPACE_PATHS[id];
}

export function getSuiteToolHref(slug: string): string {
  return `/utility/${slug}`;
}

export function getCalculatorHref(id: CalculatorId): string {
  return CALCULATOR_PATHS[id];
}

export function getCircularHref(id: string): string {
  return `/circular/${id}`;
}

export function getGuideHref(slug: string): string {
  return `/guide/${slug}`;
}

export function getPillarHref(slug: PillarSlug): string {
  return `/pillar/${slug}`;
}

export function getTopicalMapHref(): string {
  return TOPICAL_MAP_PATH;
}

export function getClusterMapHref(): string {
  return CLUSTER_MAP_PATH;
}

export function getComparisonHref(slug: ComparisonSlug): string {
  return `/compare/${slug}`;
}

export function getBlogHref(slug: BlogPostSlug): string {
  return `/blog/${slug}`;
}

export function getPortalsHref(): string {
  return PORTALS_PATH;
}

export function getLegalHref(id: LegalSectionId): string {
  return LEGAL_PATHS[id];
}

export function getRoutePath(route: AppRoute): string {
  switch (route.kind) {
    case 'hub':
      return '/';
    case 'subdomain':
      return SUBDOMAIN_PATHS[route.id];
    case 'pillar':
      return getPillarHref(route.slug);
    case 'topical-map':
      return TOPICAL_MAP_PATH;
    case 'cluster-map':
      return CLUSTER_MAP_PATH;
    case 'comparison':
      return getComparisonHref(route.slug);
    case 'blog':
      return getBlogHref(route.slug);
    case 'portals':
      return PORTALS_PATH;
    case 'apps':
      return APPS_PATH;
    case 'orders':
      return ORDERS_PATH;
    case 'profile':
      return PROFILE_PATH;
    case 'portal-guide':
      return getPortalPageHref(route.slug);
    case 'workspace':
      return WORKSPACE_PATHS[route.id];
    case 'suite-tool':
      return getSuiteToolHref(route.slug);
    case 'calculator':
      return CALCULATOR_PATHS[route.id];
    case 'circular':
      return getCircularHref(route.id);
    case 'guide':
      return getGuideHref(route.slug);
    case 'legal':
      return LEGAL_PATHS[route.id];
    case 'not-found':
      return route.path || '/404';
  }
}

export function getRouteKey(route: AppRoute): string {
  switch (route.kind) {
    case 'hub':
      return 'hub';
    case 'subdomain':
      return `subdomain:${route.id}`;
    case 'pillar':
      return `pillar:${route.slug}`;
    case 'topical-map':
      return 'topical-map';
    case 'cluster-map':
      return 'cluster-map';
    case 'comparison':
      return `comparison:${route.slug}`;
    case 'blog':
      return `blog:${route.slug}`;
    case 'portals':
      return 'portals';
    case 'apps':
      return 'apps';
    case 'orders':
      return 'orders';
    case 'profile':
      return 'profile';
    case 'portal-guide':
      return `portal-guide:${route.slug}`;
    case 'workspace':
      return `workspace:${route.id}`;
    case 'suite-tool':
      return `suite:${route.slug}`;
    case 'calculator':
      return `calculator:${route.id}`;
    case 'circular':
      return `circular:${route.id}`;
    case 'guide':
      return `guide:${route.slug}`;
    case 'legal':
      return `legal:${route.id}`;
    case 'not-found':
      return 'not-found';
  }
}

export function getParentSubdomainId(route: AppRoute): SubdomainId {
  switch (route.kind) {
    case 'hub':
    case 'topical-map':
    case 'cluster-map':
    case 'legal':
    case 'not-found':
      return 'main';
    case 'subdomain':
      return route.id;
    case 'pillar':
      return PILLAR_PARENT_SUBDOMAIN[route.slug];
    case 'comparison':
      return COMPARISON_PARENT_SUBDOMAIN[route.slug];
    case 'blog':
      return 'blogs';
    case 'portals':
    case 'apps':
    case 'orders':
    case 'profile':
    case 'portal-guide':
      return 'tools';
    case 'workspace':
      return WORKSPACE_PARENT_SUBDOMAIN[route.id];
    case 'suite-tool': {
      const tool = getSuiteToolBySlug(route.slug);
      if (!tool) return 'teacher';
      return getSuiteToolSubdomain(tool);
    }
    case 'calculator':
      return CALCULATOR_PARENT_SUBDOMAIN[route.id];
    case 'circular': {
      const found = CIRCULAR_INDEX.find((c) => c.id === route.id);
      return found?.subdomainId ?? 'main';
    }
    case 'guide': {
      const found = GUIDE_INDEX.find((g) => g.slug === route.slug || g.id === route.slug);
      return found?.subdomainId ?? 'main';
    }
  }
}

function normalizePath(rawPath: string): string {
  const cleaned = rawPath.split('#')[0].split('?')[0].trim();
  if (!cleaned || cleaned === '/' || cleaned === '/index.html') return '/';
  const withLeadingSlash = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return withLeadingSlash.length > 1 ? withLeadingSlash.replace(/\/+$/, '') : '/';
}

/**
 * Extracts an optional leading `/hi` or `/en` language prefix from a URL pathname.
 * Examples:
 *  - `/hi` -> `{ lang: 'hi', strippedPath: '/' }`
 *  - `/hi/shaladarpan-school-login` -> `{ lang: 'hi', strippedPath: '/shaladarpan-school-login' }`
 *  - `/en` -> `{ lang: 'en', strippedPath: '/' }`
 *  - `/shaladarpan-school-login` -> `{ lang: null, strippedPath: '/shaladarpan-school-login' }`
 */
export function extractLocaleFromPath(pathname: string): {
  lang: 'en' | 'hi' | null;
  strippedPath: string;
} {
  const norm = normalizePath(pathname);
  if (norm === '/hi' || norm === '/hi/') {
    return { lang: 'hi', strippedPath: '/' };
  }
  if (norm.startsWith('/hi/')) {
    return { lang: 'hi', strippedPath: norm.slice(3) || '/' };
  }
  if (norm === '/en' || norm === '/en/') {
    return { lang: 'en', strippedPath: '/' };
  }
  if (norm.startsWith('/en/')) {
    return { lang: 'en', strippedPath: norm.slice(3) || '/' };
  }
  return { lang: null, strippedPath: norm };
}

/**
 * Returns the canonical URL path for a given base path and language.
 * English uses clean root paths (`/`, `/slug`) to preserve existing search rankings;
 * Hindi uses dedicated `/hi` prefix (`/hi`, `/hi/slug`).
 */
export function getLocalizedPath(basePath: string, lang: 'en' | 'hi'): string {
  const clean = normalizePath(extractLocaleFromPath(basePath).strippedPath);
  if (lang === 'hi') {
    return clean === '/' ? '/hi' : `/hi${clean}`;
  }
  return clean;
}

/**
 * Returns the explicit prefixed URL path (`/en`, `/en/slug` or `/hi`, `/hi/slug`)
 * for interactive language switcher navigation and user-facing language links.
 */
export function getExplicitLocalePath(basePath: string, lang: 'en' | 'hi'): string {
  const clean = normalizePath(extractLocaleFromPath(basePath).strippedPath);
  if (lang === 'hi') {
    return clean === '/' ? '/hi' : `/hi${clean}`;
  }
  return clean === '/' ? '/en' : `/en${clean}`;
}

/**
 * Resolves any extensionless URL path (including `/hi/*`, `/en/*`, legacy `.html`, or `?desk=`)
 * into a strongly-typed AppRoute. Unknown paths resolve explicitly to `{ kind: 'not-found', path }`.
 */
export function parseLocationToRoute(pathname: string, search = ''): AppRoute {
  const rawPath = normalizePath(pathname);
  const { strippedPath } = extractLocaleFromPath(rawPath);
  const path = strippedPath === '/' ? '/' : strippedPath.replace(/\.html$/i, '');

  if (path === '/') {
    if (search) {
      try {
        const params = new URLSearchParams(search);
        const desk = params.get('desk') as SubdomainId | null;
        if (desk && desk !== 'main' && desk in SUBDOMAIN_PATHS) {
          return { kind: 'subdomain', id: desk };
        }
      } catch {
        // ignore invalid query
      }
    }
    return { kind: 'hub' };
  }

  // 1. Subdomain desks
  for (const [id, routePath] of Object.entries(SUBDOMAIN_PATHS) as Array<[SubdomainId, string]>) {
    if (id !== 'main' && path === routePath) {
      return { kind: 'subdomain', id };
    }
  }

  // 1b. Consolidated /helping-blogs-hub -> canonical /blogs editorial hub
  if (path === '/helping-blogs-hub') {
    return { kind: 'subdomain', id: 'blogs' };
  }

  // 2. Workspaces
  for (const [id, routePath] of Object.entries(WORKSPACE_PATHS) as Array<[WorkspaceToolId, string]>) {
    if (path === routePath) {
      return { kind: 'workspace', id };
    }
  }

  // 3. Calculators
  for (const [id, routePath] of Object.entries(CALCULATOR_PATHS) as Array<[CalculatorId, string]>) {
    if (path === routePath) {
      return { kind: 'calculator', id };
    }
  }

  // 4. Legal pages
  for (const [id, routePath] of Object.entries(LEGAL_PATHS) as Array<[LegalSectionId, string]>) {
    if (path === routePath) {
      return { kind: 'legal', id };
    }
  }

  // 5. Circulars (/circular/:id)
  if (path.startsWith('/circular/')) {
    const id = path.replace(/^\/circular\//, '');
    const found = CIRCULAR_INDEX.find((c) => c.id === id);
    if (found) return { kind: 'circular', id: found.id };
  }

  // 6. Guides (/guide/:slug)
  if (path.startsWith('/guide/')) {
    const slug = path.replace(/^\/guide\//, '');
    const found = GUIDE_INDEX.find((g) => g.slug === slug || g.id === slug);
    if (found) return { kind: 'guide', slug: found.slug };
  }

  // 6b. Unique Employee & School Utility Suite (/utility/:slug) + legacy duplicate slug redirects
  if (path.startsWith('/utility/')) {
    const slug = path.replace(/^\/utility\//, '');
    const found = getSuiteToolBySlug(slug);
    if (found) return { kind: 'suite-tool', slug: found.slug };
    const redirected = LEGACY_SUITE_SLUG_REDIRECTS[slug];
    if (redirected) {
      if (redirected.kind === 'suite') return { kind: 'suite-tool', slug: redirected.slug };
      if (redirected.kind === 'workspace') return { kind: 'workspace', id: redirected.id };
      if (redirected.kind === 'calculator') return { kind: 'calculator', id: redirected.id };
    }
  }

  // 6c. Topical Authority Map (/topical-map), Interactive Cluster Map (/cluster-map) & Standalone Portals (/portals)
  if (path === TOPICAL_MAP_PATH) {
    return { kind: 'topical-map' };
  }
  if (path === CLUSTER_MAP_PATH) {
    return { kind: 'cluster-map' };
  }
  if (path === PORTALS_PATH) {
    return { kind: 'portals' };
  }
  if (path === APPS_PATH) {
    return { kind: 'apps' };
  }
  if (path === ORDERS_PATH) {
    return { kind: 'orders' };
  }
  if (path === PROFILE_PATH) {
    return { kind: 'profile' };
  }

  // 6c-2. Dedicated SEO Portal Login Guide Pages (root clean slugs e.g. /shaladarpan-school-login)
  const rootSlugCandidate = path.replace(/^\/+/, '');
  if (!rootSlugCandidate.includes('/') && isValidPortalPageSlug(rootSlugCandidate)) {
    return { kind: 'portal-guide', slug: rootSlugCandidate };
  }

  // 6d. Pillar Pages (/pillar/:slug)
  if (path.startsWith('/pillar/')) {
    const slug = path.replace(/^\/pillar\//, '') as PillarSlug;
    if (slug in PILLAR_PARENT_SUBDOMAIN) {
      return { kind: 'pillar', slug };
    }
  }

  // 6e. Comparison Pages (/compare/:slug) and legacy /comparison/:slug alias
  if (path.startsWith('/compare/') || path.startsWith('/comparison/')) {
    const slug = path.replace(/^\/(?:compare|comparison)\//, '') as ComparisonSlug;
    if (slug in COMPARISON_PARENT_SUBDOMAIN) {
      return { kind: 'comparison', slug };
    }
  }

  // 6f. Editorial Blog Posts (/blog/:slug)
  if (path.startsWith('/blog/')) {
    const slug = path.replace(/^\/blog\//, '');
    if (isValidBlogSlug(slug)) {
      return { kind: 'blog', slug };
    }
  }

  return { kind: 'not-found', path: rawPath };
}

/**
 * Checks whether a pathname matches one of ShalaSahayak's canonical routes.
 */
export function isKnownIndexablePath(pathname: string): boolean {
  const route = parseLocationToRoute(pathname);
  return route.kind !== 'not-found';
}

/**
 * Legacy extensionless & .html paths from earlier versions of ShalaSahayak that still receive
 * search traffic and must permanently 301-redirect to their canonical destinations.
 */
export const LEGACY_EXACT_PATH_REDIRECTS: Record<string, string> = {
  '/shivira-panchang': '/shivira-calendar',
  '/shivira': '/shivira-calendar',
  '/peeo-tools': '/peeo-desk',
  '/peeo-tools/incharge-mapping': '/work-incharge-maker',
  '/peeo-tools/pramanikaran': '/school-data-verification-order',
  '/peeo-tools/satyapan': '/school-data-verification-order',
  '/peeo-timetable/generator': '/school-timetable-maker',
  '/peeo-apar/appraisal': '/peeo-desk',
  '/peeo-increment/calculator': '/peeo-annual-increment-maker',
  '/peeo-substitution/tracker': '/peeo-desk',
  '/annual-increment-calculator': '/peeo-annual-increment-maker',
  '/teacher/pti/kridashulk': '/teacher-desk',
  '/teacher-pti': '/teacher-desk',
  '/teacher-pti/sportsstock': '/teacher-desk',
  '/teacher-pti/ptgrading': '/teacher-desk',
  '/teacher-diary/lessonplanner': '/lesson-plan-maker',
  '/teacher-marksheet/greensheet': '/local-exam-marksheet-register-maker',
  '/teacher-anomaly/verification': '/auto-fixation-arrear-calculator',
  '/teacher-computer/equipmentstock': '/shaladarpan-smart-ict-auto',
  '/teacher-library/catalogue': '/ftb-library-demand-register',
  '/incharge-mdm/calculator': '/mdm-pm-poshan-calculator',
  '/incharge-exam/roster': '/exam-duty-roster-maker',
  '/incharge-dutyroster': '/exam-duty-roster-maker',
  '/incharge-scholarship/calculator': '/lado-scholarship-auto-script',
  '/incharge-portal': '/incharge-desk',
  '/incharge-portal/inspire/guidelines': '/incharge-desk',
  '/incharge-portal/inspire/nominations': '/incharge-desk',
  '/incharge-portal/inspire/youtube': '/videos',
  '/incharge-portal/udise/formats': '/udise-pen-transport-voucher',
  '/incharge-portal/udise/help': '/udise-pen-transport-voucher',
  '/incharge-portal/udise/student': '/udise-pen-transport-voucher',
  '/incharge-portal/udise/teacher': '/udise-pen-transport-voucher',
  '/incharge-qrcode': '/incharge-desk',
  '/incharge-elc': '/incharge-desk',
  '/incharge-inspire': '/incharge-desk',
  '/incharge-transport/voucher': '/transport-voucher-forms-uc-maker',
  '/useful-tools/8thpay': '/8th-pay-commission-salary-calculator',
  '/school-formats': '/formats',
  '/school-profile': '/local-data-hub-parser',
  '/student': '/pillar/student-welfare-mdm-schemes-rsr-rules',
  '/student/doubts': '/lesson-plan-maker',
  '/student/homework': '/lesson-plan-maker',
  '/quick': '/',
  '/contact': '/contact-us',
  '/terms': '/terms-of-use',
  '/terms-and-conditions': '/terms-of-use',
  '/help': '/contact-us',
  '/legal/privacy': '/privacy-policy',
  '/legal/terms': '/terms-of-use',
  '/legal/disclaimer': '/disclaimer',
  '/legal/contact': '/contact-us',
  '/legal/about': '/about-us',
  '/blog': '/blogs',
  '/helping-blogs-hub': '/blogs',
  '/portal': '/portals',
  '/portals-hub': '/portals',
  '/rajasthan-portals': '/portals',
  '/blog/shaladarpan-login-all-5-server-links-portal-guide': '/shaladarpan-school-login',
  '/blog/shaladarpan-staff-login-staff-window-guide': '/shaladarpan-staff-login',
  '/blog/shaladarpan-beneficiary-login-lado-scheme-portal': '/shaladarpan-beneficiary-portal-login',
  '/blog/rajasthan-sso-login-id-sipf-ifms-portal-guide': '/rajasthan-sso-login',
  '/blog/ifms-3-rajasthan-login-salary-slip-tax-declaration-guide': '/ifms-3-login',
  // Direct short-URL aliases to standalone indexed calculators, tools & hubs (preserves all indexed URLs)
  '/macp-calculators': '/utility/macp-acp-9-18-27-pay-matrix-calculator',
  '/macp-calculator': '/utility/macp-acp-9-18-27-pay-matrix-calculator',
  '/salary-calculator': '/rajasthan-7th-pay-salary-calculator',
  '/da-calculator': '/utility/da-arrear-calculator-60-to-63',
  '/da-arrear-calculator': '/utility/da-arrear-calculator-60-to-63',
  '/mdm-calculator': '/mdm-pm-poshan-calculator',
  '/8th-cpc-calculator': '/8th-pay-commission-salary-calculator',
  '/8th-pay-calculator': '/8th-pay-commission-salary-calculator',
  '/age-calculator': '/service-age-retirement-calculator',
  '/retirement-calculator': '/service-age-retirement-calculator',
  '/grade-calculator': '/exam-percentage-cce-grade-calculator',
  '/percentage-calculator': '/exam-percentage-cce-grade-calculator',
  '/rte-calculator': '/rte-admission-age-calculator',
  '/pension-calculator': '/rajasthan-pension-gratuity-calculator',
  '/hra-calculator': '/rajasthan-hra-rate-checker',
  '/promotion-calculator': '/promotion-pay-fixation-calculator',
  '/fixation-calculator': '/auto-fixation-arrear-calculator',
  '/seating-plan': '/board-exam-seating-arrangement',
  '/timetable': '/school-timetable-maker',
  '/increment-maker': '/peeo-annual-increment-maker',
  '/calculator': '/calculators',
  '/tools': '/formats',
  '/suggestion': '/suggestions',
  // Consolidated zero-click duplicate utility URLs -> click-earning canonical equivalents
  '/utility/2-year-probation-confirmation-pay-fitting-rules': '/utility/pay-fixation-confirmation-probation-trainee',
  '/utility/excel-da-arrear-60-to-63-xlsx': '/utility/da-arrear-calculator-60-to-63',
  '/utility/excel-macp-9-18-27-pay-fixation-xlsx': '/utility/macp-acp-9-18-27-pay-matrix-calculator',
  '/utility/excel-multi-month-salary-surrender-arrear-xlsx': '/surrender-arrear-difference-sheet',
  '/utility/school-timetable-2-advanced-multi-faculty': '/school-timetable-maker',
  '/utility/form-10e-income-tax-relief-section-89-1': '/blog/ifms-3-ga-55-download-income-tax-form-10e-guide',
};

/**
 * If a request hits a legacy `.html` URL (e.g. `/cluster-map.html`), a legacy `/comparison/:slug` URL,
 * a retired legacy path (e.g. `/shivira-panchang`), or a deduplicated legacy `/utility/<old-slug>` URL,
 * returns its canonical target path for a permanent 301 redirect. Otherwise returns null.
 */
export function getLegacyHtmlRedirectTarget(pathname: string): string | null {
  const cleaned = pathname.split('#')[0].split('?')[0].trim();
  const isHtmlRequest = /\.html$/i.test(cleaned);
  const { lang: prefixLang, strippedPath } = extractLocaleFromPath(
    isHtmlRequest ? cleaned.replace(/\.html$/i, '') : cleaned
  );
  const norm = normalizePath(strippedPath);

  if (isHtmlRequest && cleaned.toLowerCase() === '/index.html') {
    return '/';
  }
  if (norm in LEGACY_EXACT_PATH_REDIRECTS) {
    const dest = LEGACY_EXACT_PATH_REDIRECTS[norm];
    return prefixLang === 'hi' ? getLocalizedPath(dest, 'hi') : dest;
  }
  // Permanently consolidate duplicate /en and /en/* alias URLs to canonical root paths
  if (prefixLang === 'en') {
    const route = parseLocationToRoute(norm);
    if (route.kind === 'not-found') return norm;
    return getRoutePath(route);
  }
  if (isHtmlRequest) {
    const route = parseLocationToRoute(cleaned);
    if (route.kind === 'not-found') return null;
    const target = getRoutePath(route);
    return prefixLang === 'hi' ? getLocalizedPath(target, 'hi') : target;
  }
  if (norm.startsWith('/comparison/')) {
    const slug = norm.replace(/^\/comparison\//, '') as ComparisonSlug;
    if (slug in COMPARISON_PARENT_SUBDOMAIN) {
      return getComparisonHref(slug);
    }
  }
  if (norm.startsWith('/utility/')) {
    const slug = norm.replace(/^\/utility\//, '');
    if (slug in LEGACY_SUITE_SLUG_REDIRECTS) {
      const route = parseLocationToRoute(norm);
      if (route.kind !== 'not-found') {
        return getRoutePath(route);
      }
    }
  }
  return null;
}

/**
 * Helper to handle normal SPA click while preserving right-click, Ctrl/Cmd+click, and native <a> crawling.
 */
export function isPlainLeftClick(e: React.MouseEvent): boolean {
  return (
    e.button === 0 &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey &&
    !e.altKey
  );
}
