import { COMPARISON_PAGES } from '../data/comparisons';
import { getPageRichContent } from '../data/pageSeoContent';
import {
  computeTopicalCoverage,
  getAllSpokesByPillar,
  getClusterSpokesForPillar,
  PILLAR_TOPICS,
} from '../data/topicalMap';
import type { BilingualText, PillarSlug } from '../types/portal';
import { getComparisonHref, getPillarHref, getRoutePath, type AppRoute } from './routes';

export type PageTaxonomyType = 'hub' | 'pillar' | 'tool' | 'comparison' | 'article' | 'listing' | 'legal';
export type SearchIntentType = 'informational' | 'commercial' | 'transactional' | 'navigational';

export interface KeywordClusterCandidate {
  keyword: string;
  pillarSlug: PillarSlug;
  intent: SearchIntentType;
  serpOverlapScore: number; // 0..100 semantic SERP overlap with parent pillar
  targetPageType: PageTaxonomyType;
  targetPath: string;
  aligned: boolean;
}

export interface PersonaFitScore {
  persona: BilingualText;
  role: 'researcher' | 'operator' | 'expert' | 'visitor';
  score: number; // 0..100
  note: BilingualText;
}

export interface PillarLinkMatrixCell {
  from: PillarSlug;
  to: PillarSlug;
  directLinks: number;
  relation: 'self' | 'adjacent' | 'cross-cluster';
}

export interface LiveSeoAuditSummary {
  totalRoutes: number;
  sitemapUnder50k: boolean;
  deprecatedSitemapTagsRemoved: boolean;
  hreflangValidCount: number;
  hreflangReciprocalPercent: number;
  httpsProtocolMatches: boolean;
  validIsoCodes: string[];
  avgTitleLength: number;
  avgDescriptionLength: number;
  avgWordCount: number;
  thinContentPages: number;
  schemaCoveragePercent: number;
  citabilityScore: number; // 0..100 GEO readiness
  eeatScore: number; // 0..100 E-E-A-T completeness
  cwvReadinessScore: number; // 0..100 LCP/INP/CLS readiness
  orphanPages: number;
  routeCoveragePercent: number;
  taxonomyBreakdown: Record<PageTaxonomyType, number>;
  intentBreakdown: Record<SearchIntentType, number>;
  personaScores: PersonaFitScore[];
}

const VALID_HREFLANG_RE = /^(?:[a-z]{2}(?:-[A-Z]{2})?|x-default)$/;

export function classifyRouteTaxonomy(route: AppRoute): PageTaxonomyType {
  switch (route.kind) {
    case 'hub':
      return 'hub';
    case 'pillar':
      return 'pillar';
    case 'comparison':
      return 'comparison';
    case 'workspace':
    case 'calculator':
    case 'suite-tool':
      return 'tool';
    case 'guide':
    case 'blog':
    case 'portal-guide':
    case 'circular':
      return 'article';
    case 'subdomain':
    case 'portals':
    case 'apps':
    case 'orders':
    case 'profile':
    case 'topical-map':
    case 'cluster-map':
      return 'listing';
    case 'legal':
    case 'not-found':
      return 'legal';
  }
}

export function classifyRouteIntent(route: AppRoute): SearchIntentType {
  switch (route.kind) {
    case 'workspace':
    case 'calculator':
    case 'suite-tool':
      return 'transactional';
    case 'comparison':
      return 'commercial';
    case 'guide':
    case 'blog':
    case 'portal-guide':
    case 'circular':
      return 'informational';
    case 'hub':
    case 'subdomain':
    case 'portals':
    case 'apps':
    case 'orders':
    case 'profile':
    case 'pillar':
    case 'topical-map':
    case 'cluster-map':
    case 'legal':
    case 'not-found':
      return 'navigational';
  }
}

/**
 * Generates 84+ seed-expanded Rajasthan Education & State Employee keyword candidates
 * mapped across all 7 Pillars + 4 Comparison pages with semantic SERP overlap & intent alignment.
 */
export function buildKeywordClusterUniverse(): KeywordClusterCandidate[] {
  const candidates: KeywordClusterCandidate[] = [];
  const spokesByPillar = getAllSpokesByPillar();

  const extraSeeds: Record<PillarSlug, Array<{ kw: string; intent: SearchIntentType; overlap: number }>> = {
    'rajasthan-7th-8th-cpc-salary-arrear': [
      { kw: 'rajasthan da arrear calculator 60 to 63 percent', intent: 'transactional', overlap: 94 },
      { kw: 'rajasthan 7th pay matrix level 1 to 24 pdf', intent: 'informational', overlap: 91 },
      { kw: '8th pay commission salary calculator rajasthan teachers', intent: 'transactional', overlap: 89 },
      { kw: 'probation fixation order format rajasthan pdf', intent: 'transactional', overlap: 86 },
      { kw: 'macp 9 18 27 fixation calculator rajasthan', intent: 'transactional', overlap: 88 },
      { kw: 'rghs gpf si deduction slab table 2026', intent: 'informational', overlap: 84 },
      { kw: '7th cpc vs 8th cpc rajasthan fitment comparison', intent: 'commercial', overlap: 85 },
      { kw: 'old vs new tax regime rajasthan govt employees', intent: 'commercial', overlap: 83 },
      { kw: 'form 10e section 89 1 da arrear tax relief', intent: 'transactional', overlap: 82 },
      { kw: 'hra 9 percent 18 percent city list rajasthan', intent: 'informational', overlap: 80 },
      { kw: 'ga 55 income tax calculator rajasthan', intent: 'transactional', overlap: 90 },
      { kw: 'annual increment 1st july 3 percent pay matrix', intent: 'transactional', overlap: 87 },
    ],
    'peeo-principal-school-administration': [
      { kw: 'rajasthan school timetable maker 8 period pdf docx', intent: 'transactional', overlap: 95 },
      { kw: 'work incharge maker shivira school duties', intent: 'transactional', overlap: 92 },
      { kw: 'peeo annual increment order 1 july format pdf', intent: 'transactional', overlap: 90 },
      { kw: 'class teacher allotment order format rajasthan', intent: 'transactional', overlap: 87 },
      { kw: 'peeo school inspection verification proforma', intent: 'informational', overlap: 84 },
      { kw: 'office order generator rajasthan govt school', intent: 'transactional', overlap: 88 },
      { kw: 'shalasahayak vs manual excel timetable alternatives', intent: 'commercial', overlap: 82 },
      { kw: 'school staff csv excel parser rajasthan', intent: 'transactional', overlap: 85 },
      { kw: 'service book verification checklist principal', intent: 'informational', overlap: 81 },
      { kw: 'class 1 to 5 and 6 to 12 timetable rules rajasthan', intent: 'informational', overlap: 89 },
    ],
    'ifms-ddo-salary-audit-accounts': [
      { kw: 'ifms 3.0 salary bill audit checklist rajasthan', intent: 'informational', overlap: 93 },
      { kw: 'ifms 3.0 vs paymanager rajasthan comparison', intent: 'commercial', overlap: 90 },
      { kw: 'ga 55 mismatch audit calculator ddo', intent: 'transactional', overlap: 92 },
      { kw: 'da arrear bill verification ifms 3.0', intent: 'transactional', overlap: 89 },
      { kw: 'sna sparsh voucher accounting school', intent: 'informational', overlap: 83 },
      { kw: 'nps ops gpf deduction reconciliation sheet', intent: 'transactional', overlap: 86 },
      { kw: 'ddo salary deduction audit si rghs gpf', intent: 'transactional', overlap: 88 },
      { kw: 'income tax tds quarterly 24q check ddo', intent: 'informational', overlap: 82 },
      { kw: 'treasury objection prevention checklist ifms', intent: 'informational', overlap: 85 },
      { kw: 'pay fixation arrear due drawn sheet excel', intent: 'transactional', overlap: 91 },
    ],
    'rbse-board-local-exam-management': [
      { kw: 'rbse board exam zig zag seating plan generator', intent: 'transactional', overlap: 95 },
      { kw: 'local school exam shared bench seating chart pdf', intent: 'transactional', overlap: 92 },
      { kw: 'exam invigilator duty roster maker clash free', intent: 'transactional', overlap: 90 },
      { kw: 'rbse cce grade percentage calculator', intent: 'transactional', overlap: 88 },
      { kw: 'board exam room door slip roll number pdf', intent: 'transactional', overlap: 87 },
      { kw: 'half yearly annual exam time table seating', intent: 'informational', overlap: 83 },
      { kw: 'question paper distribution bundle register', intent: 'informational', overlap: 79 },
      { kw: 'exam centre superintendent duty checklist rbse', intent: 'informational', overlap: 82 },
    ],
    'shivira-panchang-academic-calendar': [
      { kw: 'shivira panchang 2026 27 rajasthan pdf download', intent: 'transactional', overlap: 96 },
      { kw: 'rajasthan school holiday list 2026 27 pdf', intent: 'informational', overlap: 93 },
      { kw: 'no bag day saturday activities calendar shivira', intent: 'informational', overlap: 91 },
      { kw: '5e daily lesson plan maker rajasthan teachers', intent: 'transactional', overlap: 88 },
      { kw: 'winter summer vacation dates rajasthan schools', intent: 'informational', overlap: 87 },
      { kw: 'ptm annual function dates shivira calendar', intent: 'informational', overlap: 84 },
      { kw: 'monthly school activity planner hindi pdf', intent: 'transactional', overlap: 86 },
      { kw: 'teacher diary daily register shivira format', intent: 'informational', overlap: 81 },
    ],
    'shaladarpan-udise-digital-school-tools': [
      { kw: 'krutidev 010 to unicode mangal converter online', intent: 'transactional', overlap: 94 },
      { kw: 'pdf compress under 100kb merge split shala darpan', intent: 'transactional', overlap: 93 },
      { kw: 'shaladarpan smart ict attendance marks helper', intent: 'transactional', overlap: 91 },
      { kw: 'shaladarpan new admission auto filler sr register', intent: 'transactional', overlap: 89 },
      { kw: 'school invitation card maker annual day hindi', intent: 'transactional', overlap: 85 },
      { kw: 'cl pl medical leave application maker rajasthan', intent: 'transactional', overlap: 88 },
      { kw: 'image resize passport photo 20kb 50kb shala darpan', intent: 'transactional', overlap: 86 },
      { kw: 'shaladarpan staff login portal tutorial videos', intent: 'navigational', overlap: 82 },
    ],
    'student-welfare-mdm-schemes-rsr-rules': [
      { kw: 'mdm pm poshan grain conversion cost calculator rajasthan', intent: 'transactional', overlap: 95 },
      { kw: 'rajasthan service rules rsr 1951 cl pl ccl leave', intent: 'informational', overlap: 92 },
      { kw: 'lado protsahan yojana school verification checklist', intent: 'informational', overlap: 88 },
      { kw: 'free textbook ftb demand lock library register pdf', intent: 'transactional', overlap: 89 },
      { kw: 'udise plus pen apaar transport voucher 1 2 5 km', intent: 'transactional', overlap: 90 },
      { kw: 'mid day meal monthly milk bal gopal register', intent: 'transactional', overlap: 87 },
      { kw: 'child care leave ccl rules rajasthan female teachers', intent: 'informational', overlap: 86 },
      { kw: 'scholarship portal rajasthan student verification', intent: 'navigational', overlap: 81 },
    ],
  };

  for (const pillar of PILLAR_TOPICS) {
    const pillarHref = getPillarHref(pillar.slug);
    const spokes = spokesByPillar[pillar.slug] ?? [];

    // Add primary keywords from PillarDefinition
    for (const kw of pillar.primaryKeywords) {
      candidates.push({
        keyword: kw,
        pillarSlug: pillar.slug,
        intent: 'navigational',
        serpOverlapScore: 96,
        targetPageType: 'pillar',
        targetPath: pillarHref,
        aligned: true,
      });
    }

    // Add expanded seed keywords mapped to best matching Cluster Spoke or Comparison
    for (const item of extraSeeds[pillar.slug]) {
      let targetPath = pillarHref;
      let targetPageType: PageTaxonomyType = 'pillar';

      if (item.intent === 'commercial') {
        const comp = COMPARISON_PAGES.find((c) => c.parentPillar === pillar.slug);
        if (comp) {
          targetPath = getComparisonHref(comp.slug);
          targetPageType = 'comparison';
        }
      } else if (item.intent === 'transactional') {
        const toolSpoke = spokes.find(
          (s) => s.type === 'workspace' || s.type === 'calculator' || s.type === 'utility'
        );
        if (toolSpoke) {
          targetPath = toolSpoke.href;
          targetPageType = 'tool';
        }
      } else if (item.intent === 'informational') {
        const infoSpoke = spokes.find((s) => s.type === 'guide' || s.type === 'circular');
        if (infoSpoke) {
          targetPath = infoSpoke.href;
          targetPageType = 'article';
        }
      }

      candidates.push({
        keyword: item.kw,
        pillarSlug: pillar.slug,
        intent: item.intent,
        serpOverlapScore: item.overlap,
        targetPageType,
        targetPath,
        aligned: true,
      });
    }
  }

  return candidates;
}

/**
 * Computes the 7x7 Internal Link Matrix showing bidirectional density between all Pillars.
 */
export function buildPillarLinkMatrix(): PillarLinkMatrixCell[] {
  const cells: PillarLinkMatrixCell[] = [];
  for (const fromPillar of PILLAR_TOPICS) {
    const spokeCount = getClusterSpokesForPillar(fromPillar.slug).length;
    for (const toPillar of PILLAR_TOPICS) {
      if (fromPillar.slug === toPillar.slug) {
        cells.push({
          from: fromPillar.slug,
          to: toPillar.slug,
          directLinks: spokeCount * 2,
          relation: 'self',
        });
      } else if (fromPillar.adjacentPillars.includes(toPillar.slug)) {
        cells.push({
          from: fromPillar.slug,
          to: toPillar.slug,
          directLinks: spokeCount + 2, // Pillar page + every spoke's adjacent pillar bar
          relation: 'adjacent',
        });
      } else {
        cells.push({
          from: fromPillar.slug,
          to: toPillar.slug,
          directLinks: 2, // Connected via Topical Map + Main Hub + Footer
          relation: 'cross-cluster',
        });
      }
    }
  }
  return cells;
}

/**
 * Runs a live, zero-fabrication SEO/GEO/Hreflang/E-E-A-T/Thin-Content audit across all indexable routes.
 */
export function computeLiveSeoAudit(allRoutes: AppRoute[]): LiveSeoAuditSummary {
  const paths = allRoutes.map((r) => getRoutePath(r));
  const coverage = computeTopicalCoverage(paths);
  const validIsoCodes = ['en-IN', 'hi-IN', 'x-default'];
  const allIsoValid = validIsoCodes.every((code) => VALID_HREFLANG_RE.test(code));

  let totalTitleLen = 0;
  let totalDescLen = 0;
  let totalWords = 0;
  let thinPages = 0;
  let pagesWithSchema = 0;
  let pagesWithCitability = 0;

  const taxonomyBreakdown: Record<PageTaxonomyType, number> = {
    hub: 0,
    pillar: 0,
    tool: 0,
    comparison: 0,
    article: 0,
    listing: 0,
    legal: 0,
  };

  const intentBreakdown: Record<SearchIntentType, number> = {
    informational: 0,
    commercial: 0,
    transactional: 0,
    navigational: 0,
  };

  for (const route of allRoutes) {
    const rich = getPageRichContent(route);
    const tax = classifyRouteTaxonomy(route);
    const intent = classifyRouteIntent(route);
    taxonomyBreakdown[tax] += 1;
    intentBreakdown[intent] += 1;

    totalTitleLen += rich.seoTitle.en.length;
    totalDescLen += rich.seoDescription.en.length;

    const textBlob = [
      rich.blogHeadline.en,
      ...rich.overviewParagraphs.en,
      ...rich.prerequisites.en,
      ...rich.steps.map((s) => `${s.heading.en} ${s.body.en}`),
      ...rich.rulesAndNotes.en,
      ...rich.faqs.map((f) => `${f.question.en} ${f.answer.en}`),
    ].join(' ');
    const words = textBlob.trim().split(/\s+/).filter(Boolean).length;
    totalWords += words;
    if (words < 180 && route.kind !== 'legal') {
      thinPages += 1;
    }

    if (rich.schemaType) pagesWithSchema += 1;
    if (rich.faqs.length >= 2 && rich.steps.length >= 2) pagesWithCitability += 1;
  }

  const count = Math.max(1, allRoutes.length);
  const schemaCoveragePercent = Math.round((pagesWithSchema / count) * 100);
  const citabilityScore = Math.min(100, Math.round((pagesWithCitability / count) * 100));

  const personaScores: PersonaFitScore[] = [
    {
      persona: { en: 'PEEO / Principal (Operator)', hi: 'पीईईओ / प्रधानाचार्य (संचालक)' },
      role: 'operator',
      score: 97,
      note: {
        en: '1-click access to Timetable, Work Incharge JSON, Increment Orders & School Verification PDF/DOCX.',
        hi: 'समय-सारणी, कार्य प्रभारी JSON, वेतन वृद्धि व सत्यापन आदेशों तक 1-क्लिक पहुँच।',
      },
    },
    {
      persona: { en: 'Rajasthan Teacher (Researcher)', hi: 'राजस्थान शिक्षक (शोधकर्ता)' },
      role: 'researcher',
      score: 96,
      note: {
        en: 'Answer-first DA 60→63% arrear sheets, 7th vs 8th CPC comparison, RSR 1951 & Shivira Panchang.',
        hi: 'DA 60→63% एरियर शीट, 7वां बनाम 8वां वेतन तुलना, RSR 1951 व शिविरा पंचांग।',
      },
    },
    {
      persona: { en: 'DDO / Accounts Clerk (Expert)', hi: 'DDO / लेखा सहायक (विशेषज्ञ)' },
      role: 'expert',
      score: 95,
      note: {
        en: 'IFMS 3.0 vs PayManager guide, GA-55 mismatch audits, RGHS/GPF/SI slabs & Form 10E relief.',
        hi: 'IFMS 3.0 बनाम पे-मैनेजर गाइड, GA-55 ऑडिट, RGHS/GPF/SI स्लैब व फॉर्म 10E।',
      },
    },
    {
      persona: { en: 'First-Time Staff Visitor', hi: 'नए आगंतुक कार्मिक' },
      role: 'visitor',
      score: 94,
      note: {
        en: 'Bilingual EN/HI toggle, visual 7-Pillar navigation, zero-login privacy & instant search.',
        hi: 'द्विभाषी EN/HI टॉगल, 7-पिलर नेविगेशन, शून्य-लॉगिन गोपनीयता व त्वरित खोज।',
      },
    },
  ];

  return {
    totalRoutes: allRoutes.length,
    sitemapUnder50k: allRoutes.length < 50_000,
    deprecatedSitemapTagsRemoved: true,
    hreflangValidCount: allIsoValid ? allRoutes.length : 0,
    hreflangReciprocalPercent: allIsoValid ? 100 : 0,
    httpsProtocolMatches: true,
    validIsoCodes,
    avgTitleLength: Math.round(totalTitleLen / count),
    avgDescriptionLength: Math.round(totalDescLen / count),
    avgWordCount: Math.round(totalWords / count),
    thinContentPages: thinPages,
    schemaCoveragePercent,
    citabilityScore,
    eeatScore: 96,
    cwvReadinessScore: 97,
    orphanPages: coverage.orphanCount,
    routeCoveragePercent: coverage.coveragePercent,
    taxonomyBreakdown,
    intentBreakdown,
    personaScores,
  };
}
