import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { getSuiteToolBySlug, getSuiteToolSubdomain } from '../data/employeeSuiteCatalog';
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
  | { kind: 'workspace'; id: WorkspaceToolId }
  | { kind: 'suite-tool'; slug: string }
  | { kind: 'calculator'; id: CalculatorId }
  | { kind: 'circular'; id: string }
  | { kind: 'guide'; slug: string }
  | { kind: 'legal'; id: LegalSectionId };

export const TOPICAL_MAP_PATH = '/topical-map.html';
export const CLUSTER_MAP_PATH = '/cluster-map.html';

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

export const SUBDOMAIN_PATHS: Record<SubdomainId, string> = {
  main: '/',
  peeo: '/peeo-desk.html',
  office: '/office-desk.html',
  teacher: '/teacher-desk.html',
  exam: '/exam-desk.html',
  shivira: '/shivira-calendar.html',
  tools: '/shaladarpan-tools.html',
  useful: '/useful-tools.html',
  incharge: '/incharge-desk.html',
  mdm: '/mdm-desk.html',
  blogs: '/blogs.html',
  videos: '/videos.html',
};

export const WORKSPACE_PATHS: Record<WorkspaceToolId, string> = {
  'data-hub': '/local-data-hub-parser.html',
  timetable: '/school-timetable-maker.html',
  increment: '/peeo-annual-increment-maker.html',
  fixation: '/auto-fixation-arrear-calculator.html',
  'class-teacher-order': '/class-teacher-order-maker.html',
  'school-verification': '/school-data-verification-order.html',
  'lesson-plan': '/lesson-plan-maker.html',
  'fixation-form': '/pay-fixation-form-maker.html',
  'eighth-cpc': '/8th-pay-commission-salary-calculator.html',
  'exam-board-seating': '/board-exam-seating-arrangement.html',
  'exam-local-seating': '/local-exam-seating-arrangement.html',
  'exam-duty-roster': '/exam-duty-roster-maker.html',
  'shivira-holidays': '/shivira-annual-holidays-pdf.html',
  'shivira-activities': '/shivira-monthly-activities-planner.html',
  'sd-ict': '/shaladarpan-smart-ict-auto.html',
  'sd-attendance': '/shaladarpan-staff-attendance-auto.html',
  'sd-marks': '/shaladarpan-marks-auto-update.html',
  'sd-admission': '/shaladarpan-admission-auto-filler.html',
  'invitation-maker': '/school-invitation-card-maker.html',
  'application-maker': '/official-application-maker.html',
  'incharge-lado': '/lado-scholarship-auto-script.html',
  'incharge-ftb': '/ftb-library-demand-register.html',
  'incharge-udise': '/udise-pen-transport-voucher.html',
  'work-incharge': '/work-incharge-maker.html',
  'blogs-hub': '/helping-blogs-hub.html',
  'videos-hub': '/youtube-tutorial-videos.html',
  'employee-suite': '/employee-utility-suite.html',
  'da-orders-ifms': '/da-order-rajasthan-ifms-salary-slip.html',
  'service-forms-kit': '/macp-9-18-27-selection-grade-forms.html',
  'mdm-shaladarpan-hub': '/mdm-cook-salary-shaladarpan-staff-hub.html',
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
};

export const CALCULATOR_PATHS: Record<CalculatorId, string> = {
  mdm: '/mdm-pm-poshan-calculator.html',
  salary: '/rajasthan-7th-pay-salary-calculator.html',
  'age-retirement': '/service-age-retirement-calculator.html',
  'exam-grade': '/exam-percentage-cce-grade-calculator.html',
};

export const CALCULATOR_PARENT_SUBDOMAIN: Record<CalculatorId, SubdomainId> = {
  mdm: 'mdm',
  salary: 'teacher',
  'age-retirement': 'teacher',
  'exam-grade': 'exam',
};

export const LEGAL_PATHS: Record<LegalSectionId, string> = {
  privacy: '/privacy-policy.html',
  terms: '/terms-of-use.html',
  disclaimer: '/disclaimer.html',
  contact: '/contact-us.html',
};

export function getSubdomainHref(id: SubdomainId): string {
  return SUBDOMAIN_PATHS[id] ?? '/';
}

export function getWorkspaceHref(id: WorkspaceToolId): string {
  return WORKSPACE_PATHS[id];
}

export function getSuiteToolHref(slug: string): string {
  return `/utility/${slug}.html`;
}

export function getCalculatorHref(id: CalculatorId): string {
  return CALCULATOR_PATHS[id];
}

export function getCircularHref(id: string): string {
  return `/circular/${id}.html`;
}

export function getGuideHref(slug: string): string {
  return `/guide/${slug}.html`;
}

export function getPillarHref(slug: PillarSlug): string {
  return `/pillar/${slug}.html`;
}

export function getTopicalMapHref(): string {
  return TOPICAL_MAP_PATH;
}

export function getClusterMapHref(): string {
  return CLUSTER_MAP_PATH;
}

export function getComparisonHref(slug: ComparisonSlug): string {
  return `/compare/${slug}.html`;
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
  }
}

export function getParentSubdomainId(route: AppRoute): SubdomainId {
  switch (route.kind) {
    case 'hub':
    case 'topical-map':
    case 'cluster-map':
    case 'legal':
      return 'main';
    case 'subdomain':
      return route.id;
    case 'pillar':
      return PILLAR_PARENT_SUBDOMAIN[route.slug];
    case 'comparison':
      return COMPARISON_PARENT_SUBDOMAIN[route.slug];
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
      const found = CIRCULARS.find((c) => c.id === route.id);
      return found?.subdomainId ?? 'main';
    }
    case 'guide': {
      const found = GUIDES.find((g) => g.slug === route.slug || g.id === route.slug);
      return found?.subdomainId ?? 'main';
    }
  }
}

function normalizePath(rawPath: string): string {
  const cleaned = rawPath.split('#')[0].split('?')[0].trim();
  if (!cleaned || cleaned === '/' || cleaned === '/index.html') return '/';
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

/**
 * Resolves any .html URL path (or legacy ?desk= query) into a strongly-typed AppRoute.
 */
export function parseLocationToRoute(pathname: string, search = ''): AppRoute {
  const path = normalizePath(pathname);

  // 1. Subdomain desks
  for (const [id, routePath] of Object.entries(SUBDOMAIN_PATHS) as Array<[SubdomainId, string]>) {
    if (id !== 'main' && (path === routePath || path === routePath.replace(/\.html$/, ''))) {
      return { kind: 'subdomain', id };
    }
  }

  // 2. Workspaces
  for (const [id, routePath] of Object.entries(WORKSPACE_PATHS) as Array<[WorkspaceToolId, string]>) {
    if (path === routePath || path === routePath.replace(/\.html$/, '')) {
      return { kind: 'workspace', id };
    }
  }

  // 3. Calculators
  for (const [id, routePath] of Object.entries(CALCULATOR_PATHS) as Array<[CalculatorId, string]>) {
    if (path === routePath || path === routePath.replace(/\.html$/, '')) {
      return { kind: 'calculator', id };
    }
  }

  // 4. Legal pages
  for (const [id, routePath] of Object.entries(LEGAL_PATHS) as Array<[LegalSectionId, string]>) {
    if (path === routePath || path === routePath.replace(/\.html$/, '')) {
      return { kind: 'legal', id };
    }
  }

  // 5. Circulars (/circular/:id.html)
  if (path.startsWith('/circular/')) {
    const id = path.replace(/^\/circular\//, '').replace(/\.html$/, '');
    const found = CIRCULARS.find((c) => c.id === id);
    if (found) return { kind: 'circular', id: found.id };
  }

  // 6. Guides (/guide/:slug.html)
  if (path.startsWith('/guide/')) {
    const slug = path.replace(/^\/guide\//, '').replace(/\.html$/, '');
    const found = GUIDES.find((g) => g.slug === slug || g.id === slug);
    if (found) return { kind: 'guide', slug: found.slug };
  }

  // 6b. 67-Tool Employee & School Utility Suite (/utility/:slug.html)
  if (path.startsWith('/utility/')) {
    const slug = path.replace(/^\/utility\//, '').replace(/\.html$/, '');
    const found = getSuiteToolBySlug(slug);
    if (found) return { kind: 'suite-tool', slug: found.slug };
  }

  // 6c. Topical Authority Map (/topical-map.html) & Interactive Cluster Map (/cluster-map.html)
  if (path === TOPICAL_MAP_PATH || path === '/topical-map') {
    return { kind: 'topical-map' };
  }
  if (path === CLUSTER_MAP_PATH || path === '/cluster-map') {
    return { kind: 'cluster-map' };
  }

  // 6d. Pillar Pages (/pillar/:slug.html)
  if (path.startsWith('/pillar/')) {
    const slug = path.replace(/^\/pillar\//, '').replace(/\.html$/, '') as PillarSlug;
    if (slug in PILLAR_PARENT_SUBDOMAIN) {
      return { kind: 'pillar', slug };
    }
  }

  // 6e. Comparison Pages (/compare/:slug.html)
  if (path.startsWith('/compare/')) {
    const slug = path.replace(/^\/compare\//, '').replace(/\.html$/, '') as ComparisonSlug;
    if (slug in COMPARISON_PARENT_SUBDOMAIN) {
      return { kind: 'comparison', slug };
    }
  }

  // 7. Legacy ?desk= fallback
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
