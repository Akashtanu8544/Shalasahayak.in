import { BLOG_POSTS, getBlogPostBySlug, type BlogCategoryId } from './blogPosts';
import { CIRCULARS, GUIDES } from './circularsAndGuides';
import { OFFICIAL_FORM_CATALOG } from '../utils/officialFormPrint';
import { COMPARISON_PAGES, getComparisonBySlug } from './comparisons';
import {
  getSuiteToolBySlug,
  getSuiteToolSubdomain,
  SUITE_TOOLS,
} from './employeeSuiteCatalog';
import { getPortalPageHref, PORTAL_GUIDE_PAGES } from './portalPages';
import { CALCULATORS } from './portalsAndTools';
import { getSubdomainById, SUBDOMAINS } from './subdomains';
import type {
  BilingualText,
  CalculatorId,
  PillarSlug,
  SubdomainId,
  WorkspaceToolId,
} from '../types/portal';
import {
  APPS_PATH,
  ORDERS_PATH,
  PORTALS_PATH,
  getBlogHref,
  getCalculatorHref,
  getCircularHref,
  getComparisonHref,
  getGuideHref,
  getPillarHref,
  getRoutePath,
  getSubdomainHref,
  getSuiteToolHref,
  getWorkspaceHref,
  NOINDEX_SUITE_SLUGS,
  type AppRoute,
} from '../utils/routes';

export type ClusterSpokeType =
  | 'desk'
  | 'workspace'
  | 'calculator'
  | 'utility'
  | 'guide'
  | 'circular'
  | 'comparison';

export interface ClusterSpokeLink {
  id: string;
  href: string;
  type: ClusterSpokeType;
  subClusterId: string;
  title: BilingualText;
  description: BilingualText;
  badge: string;
  searchIntent: 'transactional' | 'informational' | 'navigational';
}

export interface SubClusterGroup {
  id: string;
  title: BilingualText;
  description: BilingualText;
}

export interface PillarDefinition {
  slug: PillarSlug;
  primarySubdomain: Exclude<SubdomainId, 'main'>;
  number: string;
  title: BilingualText;
  shortTitle: BilingualText;
  seoTitle: BilingualText;
  seoDescription: BilingualText;
  heroSummary: BilingualText;
  targetAudience: BilingualText;
  primaryKeywords: string[];
  statutoryEntities: string[];
  adjacentPillars: PillarSlug[];
  subClusters: SubClusterGroup[];
  faqs: Array<{ question: BilingualText; answer: BilingualText }>;
  updatedISO: string;
}

export interface TopicalCoverageStats {
  totalPillars: number;
  totalClusterSpokes: number;
  uniqueMappedPaths: number;
  orphanCount: number;
  coveragePercent: number;
  bidirectionalLinksCount: number;
  pillarBreakdown: Array<{
    slug: PillarSlug;
    shortTitle: BilingualText;
    spokeCount: number;
    subClusterCount: number;
    primarySubdomain: Exclude<SubdomainId, 'main'>;
  }>;
}

/**
 * 7 Comprehensive Pillar Topics structuring ShalaSahayak.in's Topical Authority Architecture.
 * Every subdomain desk, workspace, calculator, 67-suite tool, guide, and circular connects
 * bidirectionally to its authoritative Pillar Hub (0 orphan pages, crawl depth <= 2).
 */
export const PILLAR_TOPICS: PillarDefinition[] = [
  {
    slug: 'rajasthan-7th-8th-cpc-salary-arrear',
    primarySubdomain: 'teacher',
    number: '01',
    title: {
      en: 'Rajasthan 7th & 8th CPC Salary, DA Arrear (60→63%) & Pay Matrix Pillar',
      hi: 'राजस्थान 7वां व 8वां वेतन आयोग, DA एरियर (60→63%) एवं पे-मैट्रिक्स पिलर',
    },
    shortTitle: { en: 'Salary, DA & Pay Matrix', hi: 'वेतन, DA व पे-मैट्रिक्स' },
    seoTitle: {
      en: 'Rajasthan 7th & 8th CPC Salary, DA Arrear (60→63%) & Pay Matrix Hub | ShalaSahayak',
      hi: 'राजस्थान 7वां-8वां वेतन, DA एरियर (60→63%) व पे-मैट्रिक्स संपूर्ण हब | शाला सहायक',
    },
    seoDescription: {
      en: 'Complete topical pillar for Rajasthan Govt employees & teachers: 60 to 63% DA Arrear sheets, Pay Matrix L-1 to L-24, Probation Fixation, MACP 9/18/27, 8th CPC calculator & statutory slabs.',
      hi: 'राजस्थान शिक्षकों व राज्य कर्मचारियों का संपूर्ण वेतन हब: DA 60→63% एरियर शीट, पे-मैट्रिक्स L-1 से L-24, परिवीक्षा स्थिरीकरण, MACP 9/18/27, 8वां वेतन व कटौती स्लैब।',
    },
    heroSummary: {
      en: 'Authoritative hub uniting Rajasthan Finance Department DA arrear calculations (50% to 63%), 7th CPC Pay Matrix stages, Probation Confirmation fitting, MACP (9/18/27), GA-55 income tax, RGHS/GPF/SI/GIS slabs, and 8th Pay Commission projections.',
      hi: 'राजस्थान वित्त विभाग के DA एरियर (50% से 63%), 7वां वेतन आयोग पे-मैट्रिक्स, परिवीक्षा स्थायीकरण, MACP (9/18/27), GA-55 आयकर, RGHS/GPF/SI/GIS स्लैब और 8वें वेतन आयोग का संपूर्ण केंद्र।',
    },
    targetAudience: {
      en: 'Rajasthan Govt Teachers, Lecturers, Senior Teachers & State Employees',
      hi: 'राजस्थान राजकीय शिक्षक, व्याख्याता, वरिष्ठ अध्यापक व राज्य कर्मचारी',
    },
    primaryKeywords: [
      'Rajasthan DA Arrear 60 to 63%',
      'Rajasthan 7th CPC Pay Matrix L1 to L24',
      '8th Pay Commission Salary Calculator Rajasthan',
      'Probation Confirmation Pay Fixation',
      'MACP 9 18 27 Pay Scale Calculator',
      'RGHS GPF SI GIS Slab Rajasthan',
    ],
    statutoryEntities: [
      'Rajasthan Civil Services (Revised Pay) Rules, 2017',
      'Rajasthan Finance Department DA Orders',
      'OPS / GPF / RGHS / SI Statutory Slabs',
      'IFMS 3.0 & PayManager Salary Matrix',
    ],
    adjacentPillars: [
      'ifms-ddo-salary-audit-accounts',
      'peeo-principal-school-administration',
      'student-welfare-mdm-schemes-rsr-rules',
    ],
    subClusters: [
      {
        id: 'arrear-calcs',
        title: { en: 'DA & Salary Arrear Calculators', hi: 'DA एवं वेतन एरियर कैलकुलेटर' },
        description: {
          en: '60→63%, 58→60%, 50→63% master DA arrear sheets, multi-month salary arrears & PL surrender differences.',
          hi: '60→63%, 58→60%, 50→63% मास्टर डीए एरियर शीट, बहु-मासिक वेतन अंतर व PL समर्पण एरियर।',
        },
      },
      {
        id: 'fixation-cpc',
        title: { en: 'Pay Fixation, MACP & 7th/8th CPC', hi: 'वेतन स्थिरीकरण, MACP एवं 7th/8th CPC' },
        description: {
          en: 'Probation confirmation fitting, MACP 9/18/27 progression, 7th & 8th CPC fitment calculators, and GA-55 tax forms.',
          hi: 'परिवीक्षा स्थायीकरण, MACP 9/18/27, 7th व 8th CPC कैलकुलेटर एवं GA-55 आयकर प्रपत्र।',
        },
      },
      {
        id: 'slabs-guides',
        title: { en: 'Statutory Slabs & Pension / Rule Guides', hi: 'वैधानिक कटौती स्लैब एवं नियम गाइड' },
        description: {
          en: 'RGHS, GPF, SI, GIS/GPA rate charts, Pay Matrix L-1–L-24 reference, and OPS/NPS/UPS guides.',
          hi: 'RGHS, GPF, SI, GIS/GPA दरें, पे-मैट्रिक्स L-1–L-24 व OPS/NPS/UPS विस्तृत गाइड।',
        },
      },
    ],
    faqs: [
      {
        question: {
          en: 'Which Rajasthan Finance Department rules govern DA Arrear and Pay Fixation here?',
          hi: 'यहाँ DA एरियर और वेतन स्थिरीकरण किन राजस्थान वित्त विभाग नियमों पर आधारित हैं?',
        },
        answer: {
          en: 'All calculators follow the Rajasthan Civil Services (Revised Pay) Rules 2017 Pay Matrix (Levels L-1 to L-24), Finance Department DA revision orders up to 63%, and standard GPF/RGHS/SI slab tables.',
          hi: 'सभी कैलकुलेटर राजस्थान सिविल सेवा (संशोधित वेतन) नियम 2017 पे-मैट्रिक्स (L-1 से L-24), 63% तक के वित्त विभाग DA आदेश और मानक GPF/RGHS/SI स्लैब पर आधारित हैं।',
        },
      },
      {
        question: {
          en: 'Can I generate bilingual English and Hindi PDF arrear sheets from these cluster tools?',
          hi: 'क्या इन क्लस्टर टूल्स से हिंदी और अंग्रेज़ी दोनों में PDF एरियर शीट बनती है?',
        },
        answer: {
          en: 'Yes. Every calculator and form inside this pillar provides live PDF preview before download and adapts automatically to the selected website language (English or Hindi Devanagari).',
          hi: 'हाँ। इस पिलर के प्रत्येक कैलकुलेटर व प्रपत्र में डाउनलोड से पहले लाइव PDF प्रीव्यू मिलता है और वेबसाइट की भाषा अनुसार हिंदी या अंग्रेज़ी PDF तैयार होती है।',
        },
      },
    ],
    updatedISO: '2026-12-08',
  },
  {
    slug: 'peeo-principal-school-administration',
    primarySubdomain: 'peeo',
    number: '02',
    title: {
      en: 'PEEO, Principal & School Office Administration Pillar',
      hi: 'पीईईओ, प्रधानाचार्य एवं विद्यालय कार्यालय प्रशासन पिलर',
    },
    shortTitle: { en: 'PEEO & School Admin', hi: 'पीईईओ व प्रशासन' },
    seoTitle: {
      en: 'PEEO & Principal School Administration Tools, Timetable & Orders | ShalaSahayak',
      hi: 'पीईईओ व प्रधानाचार्य कार्यालय आदेश, समय-सारणी व कार्य विभाजन हब | शाला सहायक',
    },
    seoDescription: {
      en: 'Complete Rajasthan PEEO & Principal workflow pillar: 8-period Timetable Maker, Shivira Work Incharge Maker, 1st July Increment Orders, HRA/PL/Relieving Orders & Local Data Hub.',
      hi: 'राजस्थान पीईईओ व प्रधानाचार्य का संपूर्ण हब: 8-कालांश समय-सारणी, शिविरा कार्य प्रभारी मेकर, 1 जुलाई वेतन वृद्धि आदेश, HRA/PL आदेश व लोकल डेटाबेस पार्सर।',
    },
    heroSummary: {
      en: 'Central governance pillar for Rajasthan PEEOs, Principals, and Headmasters—combining clash-free 8-period Timetable generation, Shivira Work Incharge allocation, 1st July Annual Increment orders, Class Teacher allotments, and official sanction orders.',
      hi: 'राजस्थान के पीईईओ, प्रधानाचार्यों व संस्थाप्रधानों हेतु संपूर्ण प्रशासनिक पिलर—8-कालांश समय-सारणी, शिविरा कार्य प्रभारी आदेश, 1 जुलाई वेतन वृद्धि, कक्षाध्यापक नियुक्ति व राजकीय स्वीकृति आदेश।',
    },
    targetAudience: {
      en: 'PEEOs, Principals, Vice Principals & Headmasters (Rajasthan Govt Schools)',
      hi: 'पीईईओ, प्रधानाचार्य, उप-प्रधानाचार्य एवं संस्थाप्रधान',
    },
    primaryKeywords: [
      'Rajasthan School Timetable Maker 8 Period',
      'Work Incharge Maker Shivira',
      'PEEO Annual Increment Order 1 July',
      'Class Teacher Allotment Order PDF',
      'School Salary Arrear Sanction Order',
      'HRA PL Surrender Relieving Order Rajasthan',
    ],
    statutoryEntities: [
      'PEEO (Panchayat Elementary Education Officer) Norms',
      'Rajasthan Shivira Academic Timetable Rules',
      'RSR 1951 Annual Increment & Sanction Rules',
    ],
    adjacentPillars: [
      'ifms-ddo-salary-audit-accounts',
      'shivira-panchang-academic-calendar',
      'rajasthan-7th-8th-cpc-salary-arrear',
    ],
    subClusters: [
      {
        id: 'scheduling-staff',
        title: { en: 'Timetable, Work Incharge & Staff Allocation', hi: 'समय-सारणी, कार्य प्रभारी एवं स्टाफ़ आवंटन' },
        description: {
          en: 'Zero-clash 8-period timetables (1–5, 6–8, 9–12 Arts/Science), Shivira Work Incharge distribution with JSON backup & Class Teacher orders.',
          hi: '8-कालांश समय-सारणी (1–5, 6–8, 9–12), शिविरा कार्य प्रभारी विभाजन (JSON बैकअप सहित) एवं कक्षाध्यापक आदेश।',
        },
      },
      {
        id: 'office-orders',
        title: { en: 'PEEO Increment & Official Sanction Orders', hi: 'वेतन वृद्धि एवं राजकीय स्वीकृति आदेश' },
        description: {
          en: '1st July increment orders, arrear sanction formats 1 & 2, HRA, 15-day PL surrender, and superannuation relieving orders.',
          hi: '1 जुलाई वेतन वृद्धि आदेश, एरियर स्वीकृति प्रपत्र 1 व 2, HRA, 15-दिन PL समर्पण एवं सेवानिवृत्ति कार्यमुक्ति आदेश।',
        },
      },
      {
        id: 'peeo-data-guides',
        title: { en: 'School Data Hub, Verification & Circulars', hi: 'लोकल डेटा हब, सत्यापन एवं परिपत्र' },
        description: {
          en: 'Browser-local Excel/CSV staff & student parser, school data verification orders, and PEEO departmental circulars.',
          hi: 'ब्राउज़र-आधारित एक्सेल/CSV स्टाफ़-विद्यार्थी पार्सर, विद्यालय डेटा सत्यापन आदेश व पीईईओ परिपत्र।',
        },
      },
    ],
    faqs: [
      {
        question: {
          en: 'How does the Local Data Hub connect with PEEO Timetable, Increment, and Work Incharge Makers?',
          hi: 'लोकल डेटा हब समय-सारणी, वेतन वृद्धि और कार्य प्रभारी मेकर से कैसे जुड़ता है?',
        },
        answer: {
          en: 'Import your ShalaDarpan Format-3A employee Excel/CSV once into the Local Data Hub; all PEEO tools automatically pull employee names, posts, pay levels, and subjects locally without uploading anything to external servers.',
          hi: 'शाला दर्पण प्रपत्र-3A एक्सेल/CSV एक बार लोकल डेटा हब में इम्पोर्ट करें; सभी पीईईओ टूल्स स्वतः कार्मिक नाम, पद, पे-लेवल व विषय लोकल रूप से लोड कर लेते हैं।',
        },
      },
      {
        question: {
          en: 'Can I save and reuse Work Incharge and Timetable configurations across sessions?',
          hi: 'क्या मैं कार्य प्रभारी और समय-सारणी सेटिंग को अगले सत्र हेतु सुरक्षित कर सकता हूँ?',
        },
        answer: {
          en: 'Yes. Work Incharge Maker supports local browser session snapshots plus portable JSON export/import, and both tools export editable DOCX and print-ready bilingual PDFs.',
          hi: 'हाँ। कार्य प्रभारी मेकर में लोकल सत्र स्नैपशॉट तथा JSON एक्सपोर्ट/इम्पोर्ट सुविधा है, और दोनों टूल्स से एडिटेबल DOCX व हिंदी/अंग्रेज़ी PDF बनती है।',
        },
      },
    ],
    updatedISO: '2026-12-08',
  },
  {
    slug: 'ifms-ddo-salary-audit-accounts',
    primarySubdomain: 'office',
    number: '03',
    title: {
      en: 'IFMS 3.0, DDO Accounts, Salary Audits & SNA Grant Pillar',
      hi: 'IFMS 3.0, डीडीओ लेखा, वेतन ऑडिट एवं SNA ग्रांट पिलर',
    },
    shortTitle: { en: 'Office, DDO & Audits', hi: 'कार्यालय, डीडीओ व ऑडिट' },
    seoTitle: {
      en: 'IFMS 3.0 Salary Audits (GA-55, RGHS, GPF, SI, GIS), DDO Templates & SNA | ShalaSahayak',
      hi: 'IFMS 3.0 वेतन ऑडिट (GA-55, RGHS, GPF, SI, GIS), डीडीओ टेम्पलेट व SNA हब | शाला सहायक',
    },
    seoDescription: {
      en: 'Complete Rajasthan DDO & Office Staff pillar: 8 Salary Audit tools (GA-55, IFMS Inner Sheet, RGHS, GPF, March SI, April GIS), 10 XLSX/PDF/DOCX packs & SNA Composite Grant Tracker.',
      hi: 'राजस्थान डीडीओ व कार्यालय स्टाफ़ का संपूर्ण हब: 8 वेतन ऑडिट टूल्स (GA-55, IFMS इनरशीट, RGHS, GPF, SI, GIS), 10 XLSX/PDF/DOCX पैक व SNA ग्रांट ट्रैकर।',
    },
    heroSummary: {
      en: 'Dedicated audit and accounts hub for Rajasthan DDOs, UDCs, LDCs, and establishment clerks—covering all 8 IFMS 3.0 statutory audits, 10 client-side Excel/PDF/Word DDO template packs, and Samagra Shiksha SNA grant compliance.',
      hi: 'राजस्थान के डीडीओ, वरिष्ठ/कनिष्ठ सहायकों एवं लेखा प्रभारियों हेतु समर्पित केंद्र—सभी 8 IFMS 3.0 वेतन ऑडिट, 10 एक्सेल/PDF/वर्ड पैक व समग्र शिक्षा SNA ग्रांट ट्रैकर।',
    },
    targetAudience: {
      en: 'DDOs, Senior/Junior Assistants (UDC/LDC), Accounts & Establishment Clerks',
      hi: 'डीडीओ, वरिष्ठ/कनिष्ठ सहायक एवं संस्थापन लेखा प्रभारी',
    },
    primaryKeywords: [
      'IFMS 3.0 Salary Audit Rajasthan',
      'GA-55 Verification Audit Sheet',
      'RGHS GPF SI GIS Deduction Audit',
      'DDO Excel PDF DOCX Templates Rajasthan',
      'Samagra Shiksha SNA Grant Tracker',
    ],
    statutoryEntities: [
      'IFMS 3.0 Rajasthan Treasury & DDO Portal',
      'GA-55 Annual Salary Statement',
      'Samagra Shiksha SNA / PFMS Composite Grant',
    ],
    adjacentPillars: [
      'rajasthan-7th-8th-cpc-salary-arrear',
      'peeo-principal-school-administration',
      'shaladarpan-udise-digital-school-tools',
    ],
    subClusters: [
      {
        id: 'salary-audits',
        title: { en: '8 IFMS 3.0 Statutory Salary Audit Tools', hi: '8 IFMS 3.0 वैधानिक वेतन ऑडिट टूल्स' },
        description: {
          en: 'GA-55 audit, IFMS inner sheet & payslip check, RGHS, GPF, Probation GPF, March SI & April GIS/GPA verification.',
          hi: 'GA-55, IFMS इनरशीट व पे-स्लिप जांच, RGHS, GPF, परिवीक्षा GPF, मार्च SI एवं अप्रैल GIS/GPA ऑडिट।',
        },
      },
      {
        id: 'ddo-templates',
        title: { en: '10 Excel (.XLSX), PDF & Word (.DOCX) Packs', hi: '10 एक्सेल (.XLSX), PDF एवं वर्ड (.DOCX) पैक' },
        description: {
          en: 'Instant browser-generated DA arrear workbooks, GA-55 tax sheets, MACP checklists, Pay Matrix PDFs & editable DDO Word orders.',
          hi: 'ब्राउज़र में तैयार DA एरियर एक्सेल, GA-55 टैक्स शीट, MACP चेकलिस्ट, पे-मैट्रिक्स PDF व एडिटेबल वर्ड आदेश पैक।',
        },
      },
      {
        id: 'sna-compliance',
        title: { en: 'SNA Grant Tracker & IFMS Compliance Guides', hi: 'SNA ग्रांट ट्रैकर एवं IFMS अनुपालन गाइड' },
        description: {
          en: 'Samagra Shiksha SNA expenditure tracking, utilization certificates, and monthly DDO bill verification checklists.',
          hi: 'समग्र शिक्षा SNA व्यय ट्रैकिंग, उपयोगिता प्रमाण-पत्र एवं मासिक डीडीओ बिल सत्यापन चेकलिस्ट।',
        },
      },
    ],
    faqs: [
      {
        question: {
          en: 'Why are March SI and April GIS/GPA audits highlighted separately?',
          hi: 'मार्च SI और अप्रैल GIS/GPA ऑडिट अलग से क्यों दिए गए हैं?',
        },
        answer: {
          en: 'Under Rajasthan state employee deduction schedules, State Insurance (SI) further-contract/slab revisions take effect in March salary bills while Group Insurance (GIS/GPA) annual premium deductions are audited in April bills.',
          hi: 'राजस्थान राज्य कर्मचारी कटौती नियमों के अनुसार राज्य बीमा (SI) स्लैब परिवर्तन मार्च वेतन बिल में तथा सामूहिक दुर्घटना बीमा (GIS/GPA) वार्षिक कटौती अप्रैल बिल में ऑडिट की जाती है।',
        },
      },
    ],
    updatedISO: '2026-12-08',
  },
  {
    slug: 'rbse-board-local-exam-management',
    primarySubdomain: 'exam',
    number: '04',
    title: {
      en: 'RBSE Board, Local Exam Seating, Invigilation & Grading Pillar',
      hi: 'आरबीएसई बोर्ड, स्थानीय परीक्षा बैठक, वीक्षक ड्यूटी एवं ग्रेडिंग पिलर',
    },
    shortTitle: { en: 'Exam & Seating', hi: 'परीक्षा व बैठक प्लान' },
    seoTitle: {
      en: 'RBSE Board & Local Exam Seating Plan, Duty Roster & CCE Grade Hub | ShalaSahayak',
      hi: 'आरबीएसई बोर्ड व स्थानीय परीक्षा बैठक व्यवस्था, ड्यूटी रोस्टर व ग्रेड हब | शाला सहायक',
    },
    seoDescription: {
      en: 'Complete Rajasthan school exam pillar: RBSE anti-copying zig-zag seating plans, local two-class shared bench charts, invigilator duty rosters, CCE percentage/grade calculator & marks guides.',
      hi: 'राजस्थान विद्यालय परीक्षा का संपूर्ण हब: आरबीएसई ज़िग-ज़ैग बोर्ड बैठक प्लान, स्थानीय संयुक्त बेंच चार्ट, वीक्षक ड्यूटी रोस्टर व सीसीई ग्रेड कैलकुलेटर।',
    },
    heroSummary: {
      en: 'End-to-end examination management hub for Rajasthan schools—automating RBSE 10th/12th and 5th/8th board seating plans, local exam shared-bench charts, zero-clash invigilator rosters, and CCE percentage/grade sheets.',
      hi: 'राजस्थान विद्यालयों हेतु संपूर्ण परीक्षा प्रबंधन केंद्र—आरबीएसई 10वीं/12वीं व 5वीं/8वीं बोर्ड बैठक प्लान, स्थानीय परीक्षा सीटिंग चार्ट, वीक्षक रोस्टर व सीसीई ग्रेडिंग।',
    },
    targetAudience: {
      en: 'Exam In-charges, Center Superintendents & Class Teachers',
      hi: 'परीक्षा प्रभारी, केंद्राधीक्षक एवं कक्षाध्यापक',
    },
    primaryKeywords: [
      'RBSE Board Exam Seating Plan Generator',
      'Local Exam Shared Bench Seating Chart PDF',
      'Invigilator Duty Roster Maker Rajasthan',
      'CCE Percentage Grade Calculator',
      'ShalaDarpan Exam Marks Entry Guide',
    ],
    statutoryEntities: [
      'RBSE Ajmer Board Examination Guidelines',
      'DIET 5th & 8th Board Assessment Norms',
      'ShalaDarpan Half-Yearly & Annual Marks Module',
    ],
    adjacentPillars: [
      'shivira-panchang-academic-calendar',
      'peeo-principal-school-administration',
      'shaladarpan-udise-digital-school-tools',
    ],
    subClusters: [
      {
        id: 'seating-rosters',
        title: { en: 'Seating Plans & Invigilation Rosters', hi: 'बैठक व्यवस्था एवं वीक्षक ड्यूटी रोस्टर' },
        description: {
          en: 'Board zig-zag seating, local two-class seating charts, room summaries, and clash-free invigilator/reliever rosters.',
          hi: 'बोर्ड ज़िग-ज़ैग सीटिंग, स्थानीय दो-कक्षा बैठक चार्ट, कक्ष सारांश एवं वीक्षक/रिलीवर ड्यूटी रोस्टर।',
        },
      },
      {
        id: 'grading-prep',
        title: { en: 'CCE Grading, Marks Entry & RAS Practice', hi: 'सीसीई ग्रेडिंग, अंक प्रविष्टि एवं RAS अभ्यास' },
        description: {
          en: 'Percentage/CCE grade calculator, ShalaDarpan sessional marks guides, and Rajasthan RAS syllabus/quiz practice.',
          hi: 'प्रतिशत/सीसीई ग्रेड कैलकुलेटर, शाला दर्पण सत्रांक गाइड एवं RAS पाठ्यक्रम अभ्यास।',
        },
      },
    ],
    faqs: [
      {
        question: {
          en: 'Does the Board Seating tool prevent same-class students from sitting adjacent?',
          hi: 'क्या बोर्ड बैठक टूल एक ही कक्षा के विद्यार्थियों को पास-पास बैठने से रोकता है?',
        },
        answer: {
          en: 'Yes. The Board Seating generator interleaves alternate classes/subjects in zig-zag columns and exports printable room-wise door slips and master seating charts.',
          hi: 'हाँ। बोर्ड बैठक मेकर अलग-अलग कक्षाओं/विषयों को ज़िग-ज़ैग क्रम में व्यवस्थित करता है और कक्षवार डोर-स्लिप व मास्टर चार्ट PDF बनाता है।',
        },
      },
    ],
    updatedISO: '2026-12-08',
  },
  {
    slug: 'shivira-panchang-academic-calendar',
    primarySubdomain: 'shivira',
    number: '05',
    title: {
      en: 'Shivira Panchang 2026–27, Holidays, No-Bag-Day & Events Pillar',
      hi: 'शिविरा पंचांग 2026–27, अवकाश, नो-बैग-डे एवं गतिविधियाँ पिलर',
    },
    shortTitle: { en: 'Shivira Panchang 26–27', hi: 'शिविरा पंचांग 26–27' },
    seoTitle: {
      en: 'Rajasthan Shivira Panchang 2026–27 Holidays, No-Bag-Day & Planner | ShalaSahayak',
      hi: 'राजस्थान शिविरा पंचांग 2026–27 अवकाश कैलेंडर, नो-बैग-डे व प्लानर | शाला सहायक',
    },
    seoDescription: {
      en: 'Complete Rajasthan Shivira Panchang 2026–27 pillar: all 12 academic months, summer/winter shift timings, annual holidays + Sundays PDF, Saturday No-Bag-Day themes & monthly planners.',
      hi: 'राजस्थान शिविरा पंचांग 2026–27 का संपूर्ण हब: सभी 12 शैक्षणिक माह, ग्रीष्म/शीतकालीन समय, वार्षिक अवकाश + रविवार PDF एवं शनिवार नो-बैग-डे थीम।',
    },
    heroSummary: {
      en: 'Complete Rajasthan Education Directorate Shivira Panchang 2026–27 knowledge hub—covering month-by-month working days, gazetted holidays, Diwali & winter vacations, Saturday No-Bag-Day themes, PTM dates, and lesson planning.',
      hi: 'माध्यमिक शिक्षा निदेशालय बीकानेर के शिविरा पंचांग 2026–27 का संपूर्ण केंद्र—माहवार कार्यदिवस, अवकाश, दीपावली/शीतकालीन अवकाश, शनिवार नो-बैग-डे थीम व पाठ योजना।',
    },
    targetAudience: {
      en: 'School Heads, Activity In-charges, Teachers & Parents in Rajasthan',
      hi: 'संस्थाप्रधान, सह-शैक्षणिक प्रभारी, शिक्षक एवं अभिभावक',
    },
    primaryKeywords: [
      'Shivira Panchang 2026 27 Rajasthan PDF',
      'Rajasthan School Annual Holidays List Sundays',
      'Saturday No Bag Day Themes Rajasthan',
      'Summer Winter School Timing Rajasthan',
    ],
    statutoryEntities: [
      'Directorate of Secondary Education Bikaner (Shivira)',
      'Rajasthan Saturday No-Bag-Day 5-Theme Framework',
      'Mega PTM & Praveshotsav Schedule',
    ],
    adjacentPillars: [
      'peeo-principal-school-administration',
      'rbse-board-local-exam-management',
      'student-welfare-mdm-schemes-rsr-rules',
    ],
    subClusters: [
      {
        id: 'shivira-calendar',
        title: { en: 'Shivira 2026–27 Calendar & Holiday PDFs', hi: 'शिविरा 2026–27 कैलेंडर व अवकाश PDF' },
        description: {
          en: 'Interactive 12-month Shivira Panchang 2026–27, full-year holidays + Sundays PDF, and monthly school activity calendars.',
          hi: '12-माह इंटरैक्टिव शिविरा पंचांग 2026–27, वार्षिक अवकाश + रविवार PDF व मासिक गतिविधि प्लानर।',
        },
      },
      {
        id: 'shivira-guides',
        title: { en: 'School Timing Circulars & Academic Guides', hi: 'विद्यालय समय परिपत्र एवं शैक्षणिक गाइड' },
        description: {
          en: 'Summer/winter shift timing orders, No-Bag-Day documentation guides, and annual academic schedules.',
          hi: 'ग्रीष्म/शीतकालीन विद्यालय समय आदेश, नो-बैग-डे अभिलेख गाइड व वार्षिक शैक्षणिक कैलेंडर।',
        },
      },
    ],
    faqs: [
      {
        question: {
          en: 'When do Summer and Winter school shift timings switch in Rajasthan Shivira Panchang?',
          hi: 'राजस्थान शिविरा पंचांग में ग्रीष्मकालीन और शीतकालीन विद्यालय समय कब बदलता है?',
        },
        answer: {
          en: 'Per standard Shivira guidelines, Summer Shift runs from 1 April to 30 September (7:30 AM – 1:00 PM) and Winter Shift runs from 1 October to 31 March (10:00 AM – 4:00 PM), subject to Directorate/Collector orders.',
          hi: 'मानक शिविरा निर्देशों के अनुसार ग्रीष्मकालीन समय 1 अप्रैल से 30 सितम्बर (प्रातः 7:30 – दोपहर 1:00) और शीतकालीन समय 1 अक्टूबर से 31 मार्च (प्रातः 10:00 – सायं 4:00) रहता है।',
        },
      },
    ],
    updatedISO: '2026-12-08',
  },
  {
    slug: 'shaladarpan-udise-digital-school-tools',
    primarySubdomain: 'tools',
    number: '06',
    title: {
      en: 'ShalaDarpan, UDISE+, Krutidev & School PDF Automation Pillar',
      hi: 'शाला दर्पण, UDISE+, कृतिदेव एवं विद्यालय PDF ऑटोमेशन पिलर',
    },
    shortTitle: { en: 'ShalaDarpan & PDF Tools', hi: 'शाला दर्पण व PDF टूल्स' },
    seoTitle: {
      en: 'ShalaDarpan Tools, Krutidev to Unicode, PDF <100KB & Photo Resizer | ShalaSahayak',
      hi: 'शाला दर्पण टूल्स, कृतिदेव-यूनिकोड, PDF <100KB व फ़ोटो रीसाइज़र हब | शाला सहायक',
    },
    seoDescription: {
      en: 'Client-side Rajasthan school digital tools pillar: ShalaDarpan Smart ICT, Attendance, Marks & Admission helpers, Krutidev 010 <-> Mangal converter, PDF Suite (<100KB), Photo/Sign Resizer & Video Guides.',
      hi: 'राजस्थान विद्यालय डिजिटल टूल्स हब: शाला दर्पण ICT, उपस्थिति, अंक व प्रवेश टूल, कृतिदेव-मंगल कन्वर्टर, PDF सूट (<100KB), फ़ोटो/हस्ताक्षर रीसाइज़र व वीडियो गाइड।',
    },
    heroSummary: {
      en: 'Privacy-first digital productivity suite for Rajasthan school computer operators and portal in-charges—featuring ShalaDarpan module assistants, Krutidev 010 <-> Unicode Mangal conversion, offline PDF merge/split/compress (<100KB), SSO photo/signature resizing, and office letter/invitation makers.',
      hi: 'शाला दर्पण पोर्टल व कंप्यूटर प्रभारियों हेतु गोपनीयता-आधारित डिजिटल सूट—शाला दर्पण मॉड्यूल सहायक, कृतिदेव-यूनिकोड कन्वर्टर, ऑफ़लाइन PDF मर्ज/कंप्रेस (<100KB), SSO फ़ोटो रीसाइज़र व पत्र/आमंत्रण मेकर।',
    },
    targetAudience: {
      en: 'ShalaDarpan In-charges, Computer Instructors, ICT Lab & Office Operators',
      hi: 'शाला दर्पण प्रभारी, कंप्यूटर अनुदेशक, ICT लैब व कार्यालय ऑपरेटर',
    },
    primaryKeywords: [
      'ShalaDarpan Automation Tools Rajasthan',
      'Krutidev 010 to Unicode Mangal Converter',
      'PDF Compress under 100KB ShalaDarpan',
      'SSO Photo Signature Resizer 50KB',
      'School Application & Invitation Maker Hindi',
    ],
    statutoryEntities: [
      'RajShalaDarpan NIC Rajasthan Portal',
      'Rajasthan SSO / SIPF Document Upload Specs',
      'Hindi Krutidev 010 & Unicode Mangal Standards',
    ],
    adjacentPillars: [
      'ifms-ddo-salary-audit-accounts',
      'peeo-principal-school-administration',
      'student-welfare-mdm-schemes-rsr-rules',
    ],
    subClusters: [
      {
        id: 'sd-modules',
        title: { en: 'ShalaDarpan Module Assistants', hi: 'शाला दर्पण मॉड्यूल सहायक' },
        description: {
          en: 'Smart ICT lab logs, daily staff attendance helpers, marks update workflows, and new admission auto-fillers.',
          hi: 'स्मार्ट ICT लैब, दैनिक स्टाफ़ उपस्थिति, परीक्षा अंक अपडेट एवं नया प्रवेश ऑटो-फ़िलर।',
        },
      },
      {
        id: 'font-pdf-image',
        title: { en: 'Krutidev, PDF Suite & Photo/Sign Utilities', hi: 'कृतिदेव, PDF सूट एवं फ़ोटो/हस्ताक्षर टूल्स' },
        description: {
          en: '100% browser-local Krutidev <-> Unicode converter, PDF merge/split/compress (<100KB), and 20KB/50KB photo-signature resizer.',
          hi: '100% ब्राउज़र-लोकल कृतिदेव-यूनिकोड कन्वर्टर, PDF मर्ज/स्प्लिट/कंप्रेस (<100KB) एवं 20KB/50KB फ़ोटो रीसाइज़र।',
        },
      },
      {
        id: 'letters-videos',
        title: { en: 'Office Letters, Invitations & Video Tutorials', hi: 'कार्यालय पत्र, आमंत्रण कार्ड एवं वीडियो ट्यूटोरियल' },
        description: {
          en: 'Bilingual official application maker, school event invitation cards, useful desk tools, and step-by-step video walkthroughs.',
          hi: 'द्विभाषी आधिकारिक प्रार्थना-पत्र मेकर, विद्यालय आमंत्रण कार्ड, उपयोगी टूल्स व वीडियो ट्यूटोरियल।',
        },
      },
    ],
    faqs: [
      {
        question: {
          en: 'Are uploaded PDFs or employee photos ever sent to a remote server when compressing or resizing?',
          hi: 'क्या PDF कंप्रेस या फ़ोटो रीसाइज़ करते समय फ़ाइल किसी बाहरी सर्वर पर अपलोड होती है?',
        },
        answer: {
          en: 'Never. Every PDF merge/split/compress, photo/signature resize, and Krutidev conversion executes strictly inside your device browser memory.',
          hi: 'बिल्कुल नहीं। प्रत्येक PDF मर्ज/कंप्रेस, फ़ोटो रीसाइज़ और कृतिदेव रूपांतरण केवल आपके ब्राउज़र में ही स्थानीय रूप से होता है।',
        },
      },
    ],
    updatedISO: '2026-12-08',
  },
  {
    slug: 'student-welfare-mdm-schemes-rsr-rules',
    primarySubdomain: 'mdm',
    number: '07',
    title: {
      en: 'PM POSHAN MDM, Student Welfare Schemes & RSR 1951 Rules Pillar',
      hi: 'पीएम पोषण MDM, छात्र कल्याण योजनाएं एवं RSR 1951 नियम पिलर',
    },
    shortTitle: { en: 'MDM, Schemes & RSR', hi: 'MDM, योजनाएं व RSR' },
    seoTitle: {
      en: 'PM POSHAN MDM Calculator, Lado Protsahan, FTB, UDISE+ & RSR Rules | ShalaSahayak',
      hi: 'पीएम पोषण MDM कैलकुलेटर, लाडो प्रोत्साहन, FTB, UDISE+ व RSR नियम हब | शाला सहायक',
    },
    seoDescription: {
      en: 'Complete Rajasthan school welfare & rules pillar: PM POSHAN MDM & Bal Gopal milk calculator, Lado Protsahan & scholarships, Free Textbook (FTB), UDISE+ PEN/Transport Voucher & RSR 1951 guides.',
      hi: 'राजस्थान छात्र कल्याण व सेवा नियम हब: पीएम पोषण MDM व बाल गोपाल कैलकुलेटर, लाडो प्रोत्साहन व छात्रवृत्ति, FTB, UDISE+ PEN/ट्रांसपोर्ट वाउचर व RSR 1951 गाइड।',
    },
    heroSummary: {
      en: 'Unified hub for Rajasthan school scheme in-charges and employees—covering PM POSHAN Mid-Day Meal conversion cost & grain calculations, Bal Gopal milk powder norms, Lado Protsahan, Free Textbooks, UDISE+ APAAR/PEN, Transport Vouchers, and Rajasthan Service Rules (RSR 1951).',
      hi: 'राजस्थान विद्यालय योजना प्रभारियों व कर्मचारियों का एकीकृत केंद्र—पीएम पोषण MDM कन्वर्जन व खाद्यान्न गणना, बाल गोपाल दूध, लाडो प्रोत्साहन, FTB, UDISE+ APAAR/PEN, ट्रांसपोर्ट वाउचर व RSR 1951 नियम।',
    },
    targetAudience: {
      en: 'MDM In-charges, Scholarship/FTB/UDISE In-charges & State Employees',
      hi: 'MDM प्रभारी, छात्रवृत्ति/FTB/UDISE प्रभारी एवं राज्य कर्मचारी',
    },
    primaryKeywords: [
      'PM POSHAN MDM Calculator Rajasthan',
      'Bal Gopal Milk Powder Calculator',
      'Lado Protsahan Yojana School Portal',
      'Free Textbook FTB Register Rajasthan',
      'UDISE Plus PEN Transport Voucher',
      'Rajasthan Service Rules RSR 1951 Guide',
    ],
    statutoryEntities: [
      'PM POSHAN (Mid-Day Meal) Rajasthan Norms',
      'Panna Dhai Bal Gopal Yojana',
      'UDISE+ Student Progression & APAAR ID',
      'Rajasthan Service Rules (RSR) 1951',
    ],
    adjacentPillars: [
      'rajasthan-7th-8th-cpc-salary-arrear',
      'peeo-principal-school-administration',
      'shivira-panchang-academic-calendar',
    ],
    subClusters: [
      {
        id: 'mdm-poshan',
        title: { en: 'PM POSHAN MDM & Bal Gopal Milk', hi: 'पीएम पोषण MDM एवं बाल गोपाल दूध' },
        description: {
          en: 'Primary (1–5) & Upper Primary (6–8) cooking cost, wheat/rice grain weight, milk powder & monthly register PDF.',
          hi: 'प्राथमिक (1–5) व उच्च प्राथमिक (6–8) कन्वर्जन राशि, खाद्यान्न, दूध पाउडर व मासिक रजिस्टर PDF।',
        },
      },
      {
        id: 'student-schemes',
        title: { en: 'Lado Protsahan, FTB, UDISE+ & Transport Voucher', hi: 'लाडो प्रोत्साहन, FTB, UDISE+ एवं ट्रांसपोर्ट वाउचर' },
        description: {
          en: 'Scholarship & Lado Protsahan verification, Free Textbook demand/distribution register, and UDISE+ PEN/distance eligibility.',
          hi: 'छात्रवृत्ति व लाडो प्रोत्साहन सत्यापन, निःशुल्क पाठ्यपुस्तक (FTB) रजिस्टर व UDISE+ PEN/दूरी पात्रता।',
        },
      },
      {
        id: 'rsr-scheme-guides',
        title: { en: 'RSR 1951, PMFBY & Rajasthan Scheme Guides', hi: 'RSR 1951, PMFBY एवं राजस्थान योजना गाइड' },
        description: {
          en: 'Authoritative bilingual guides on Rajasthan Service Rules 1951, PMFBY crop insurance, state jobs & departmental blogs.',
          hi: 'राजस्थान सेवा नियम 1951, PMFBY फसल बीमा, राज्य भर्ती व विभागीय ब्लॉग गाइड।',
        },
      },
    ],
    faqs: [
      {
        question: {
          en: 'Does the MDM calculator support both Primary (Classes 1–5) and Upper Primary (Classes 6–8)?',
          hi: 'क्या MDM कैलकुलेटर प्राथमिक (1–5) और उच्च प्राथमिक (6–8) दोनों की गणना करता है?',
        },
        answer: {
          en: 'Yes. It calculates separate per-student grain norms (100g Primary / 150g Upper Primary), editable latest conversion cost rates, Bal Gopal milk powder grams, and exports a clean monthly PDF sheet.',
          hi: 'हाँ। यह प्राथमिक (100 ग्राम) व उच्च प्राथमिक (150 ग्राम) खाद्यान्न, अद्यतन कन्वर्जन दर, बाल गोपाल दूध पाउडर ग्राम और मासिक PDF शीट तैयार करता है।',
        },
      },
    ],
    updatedISO: '2026-12-08',
  },
];

export function getPillarBySlug(slug: PillarSlug): PillarDefinition {
  return PILLAR_TOPICS.find((p) => p.slug === slug) ?? PILLAR_TOPICS[0];
}

const WORKSPACE_TO_PILLAR: Record<WorkspaceToolId, { pillar: PillarSlug; subClusterId: string }> = {
  fixation: { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'arrear-calcs' },
  'fixation-form': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  'eighth-cpc': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  'lesson-plan': { pillar: 'shivira-panchang-academic-calendar', subClusterId: 'shivira-calendar' },
  'employee-suite': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'arrear-calcs' },
  timetable: { pillar: 'peeo-principal-school-administration', subClusterId: 'scheduling-staff' },
  'work-incharge': { pillar: 'peeo-principal-school-administration', subClusterId: 'scheduling-staff' },
  increment: { pillar: 'peeo-principal-school-administration', subClusterId: 'office-orders' },
  'class-teacher-order': { pillar: 'peeo-principal-school-administration', subClusterId: 'scheduling-staff' },
  'school-verification': { pillar: 'peeo-principal-school-administration', subClusterId: 'peeo-data-guides' },
  'data-hub': { pillar: 'peeo-principal-school-administration', subClusterId: 'peeo-data-guides' },
  'exam-board-seating': { pillar: 'rbse-board-local-exam-management', subClusterId: 'seating-rosters' },
  'exam-local-seating': { pillar: 'rbse-board-local-exam-management', subClusterId: 'seating-rosters' },
  'exam-duty-roster': { pillar: 'rbse-board-local-exam-management', subClusterId: 'seating-rosters' },
  'shivira-holidays': { pillar: 'shivira-panchang-academic-calendar', subClusterId: 'shivira-calendar' },
  'shivira-activities': { pillar: 'shivira-panchang-academic-calendar', subClusterId: 'shivira-calendar' },
  'sd-ict': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
  'sd-attendance': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
  'sd-marks': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
  'sd-admission': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
  'invitation-maker': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'letters-videos' },
  'application-maker': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'letters-videos' },
  'videos-hub': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'letters-videos' },
  'incharge-lado': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'student-schemes' },
  'incharge-ftb': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'student-schemes' },
  'incharge-udise': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'student-schemes' },
  'blogs-hub': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'rsr-scheme-guides' },
  'da-orders-ifms': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  'service-forms-kit': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  'mdm-shaladarpan-hub': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'mdm-poshan' },
  'ddo-budget-tracker': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  'form-pl-retirement': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  'form-pl-surrender': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  'form-surrender-arrear': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'arrear-calcs' },
  'form-acp-macp-fixation': { pillar: 'peeo-principal-school-administration', subClusterId: 'office-orders' },
  'form-hindi-increment': { pillar: 'peeo-principal-school-administration', subClusterId: 'office-orders' },
  'form-hra-sanction': { pillar: 'peeo-principal-school-administration', subClusterId: 'office-orders' },
  'form-first-bill-checklist': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  'form-children-declaration': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'rsr-scheme-guides' },
  'form-medical-gazetted': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'rsr-scheme-guides' },
  'form-divyang-conveyance': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'slabs-guides' },
  'form-macp-option': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  'form-ccl-account': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'rsr-scheme-guides' },
  'form-ccl-application': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'rsr-scheme-guides' },
  'form-leave-sanction': { pillar: 'peeo-principal-school-administration', subClusterId: 'office-orders' },
  'form-life-certificate': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'rsr-scheme-guides' },
  'form-ga-141': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  'form-ga-90-absentee': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  'form-sr-5-6-7': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  'form-transport-voucher': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'student-schemes' },
  'formats-hub': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'ddo-templates' },
  'calculators-hub': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'arrear-calcs' },
  'suggestions-hub': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'letters-videos' },
  'rte-age-calc': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
  'pension-gratuity': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  'shivira-working-days': { pillar: 'shivira-panchang-academic-calendar', subClusterId: 'shivira-calendar' },
  'promotion-fixation': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  'tc-bonafide-maker': { pillar: 'peeo-principal-school-administration', subClusterId: 'office-orders' },
  'marksheet-register': { pillar: 'rbse-board-local-exam-management', subClusterId: 'grading-prep' },
  'hra-rate-checker': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'slabs-guides' },
  'samagra-uc-maker': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'sna-compliance' },
  'id-card-maker': { pillar: 'peeo-principal-school-administration', subClusterId: 'office-orders' },
};

const CALCULATOR_TO_PILLAR: Record<CalculatorId, { pillar: PillarSlug; subClusterId: string }> = {
  salary: { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  'age-retirement': { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  'exam-grade': { pillar: 'rbse-board-local-exam-management', subClusterId: 'grading-prep' },
  mdm: { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'mdm-poshan' },
};

const SUBDOMAIN_TO_PILLAR: Record<Exclude<SubdomainId, 'main'>, { pillar: PillarSlug; subClusterId: string }> = {
  teacher: { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' },
  peeo: { pillar: 'peeo-principal-school-administration', subClusterId: 'scheduling-staff' },
  office: { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
  exam: { pillar: 'rbse-board-local-exam-management', subClusterId: 'seating-rosters' },
  shivira: { pillar: 'shivira-panchang-academic-calendar', subClusterId: 'shivira-calendar' },
  tools: { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
  useful: { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'letters-videos' },
  videos: { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'letters-videos' },
  incharge: { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'student-schemes' },
  mdm: { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'mdm-poshan' },
  blogs: { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'rsr-scheme-guides' },
};

const WORKSPACE_LABELS: Record<WorkspaceToolId, { title: BilingualText; description: BilingualText }> = {
  'data-hub': {
    title: { en: 'Local Data Hub & Excel/CSV Parser', hi: 'लोकल डेटाबेस हब एवं एक्सेल/CSV पार्सर' },
    description: { en: 'Import school employee & student rosters once locally for all tools.', hi: 'सभी टूल्स हेतु कार्मिक व विद्यार्थी डेटा एक बार लोकल इम्पोर्ट करें।' },
  },
  timetable: {
    title: { en: 'School Time Table Maker (8 Periods)', hi: 'विद्यालय समय-सारणी मेकर (8 कालांश)' },
    description: { en: 'Rajasthan rules 1–5, 6–8, 9–12 Arts/Science timetable PDF & DOCX.', hi: 'राजस्थान नियम 1–5, 6–8, 9–12 कला/विज्ञान समय-सारणी PDF व DOCX।' },
  },
  increment: {
    title: { en: 'PEEO Annual Increment Order (1st July)', hi: 'पीईईओ वार्षिक वेतन वृद्धि आदेश (1 जुलाई)' },
    description: { en: 'Batch 3% Pay Matrix increment order generator with PDF export.', hi: 'सामूहिक 3% पे-मैट्रिक्स वेतन वृद्धि कार्यालय आदेश PDF।' },
  },
  fixation: {
    title: { en: 'Auto Fixation & Arrear Calculator', hi: 'ऑटो स्थिरीकरण व एरियर कैलकुलेटर' },
    description: { en: 'Due/Drawn monthly fixation arrear calculation sheet PDF.', hi: 'मासिक देय-आहरित वेतन स्थिरीकरण एरियर शीट PDF।' },
  },
  'class-teacher-order': {
    title: { en: 'Class Teacher Allotment Order Maker', hi: 'कक्षाध्यापक नियुक्ति आदेश मेकर' },
    description: { en: 'Generate official class teacher assignment office orders.', hi: 'आधिकारिक कक्षाध्यापक नियुक्ति कार्यालय आदेश PDF।' },
  },
  'school-verification': {
    title: { en: 'School Data Verification Order', hi: 'विद्यालय डेटा सत्यापन आदेश' },
    description: { en: 'Staff, enrollment & PEN certification order for PEEO submission.', hi: 'स्टाफ़, नामांकन व PEN सत्यापन आदेश पीईईओ हेतु।' },
  },
  'lesson-plan': {
    title: { en: '5E Daily Lesson Plan Maker', hi: '5E दैनिक पाठ योजना मेकर' },
    description: { en: 'Create Rajasthan classroom 5E lesson plans with PDF download.', hi: 'कक्षावार 5E दैनिक पाठ योजना निर्माण व PDF डाउनलोड।' },
  },
  'fixation-form': {
    title: { en: 'Pay Fixation Form Maker (Probation/ACP)', hi: 'वेतन स्थिरीकरण प्रपत्र मेकर (परिवीक्षा/ACP)' },
    description: { en: 'Official Probation, MACP & DPC pay fixation proforma PDF.', hi: 'आधिकारिक परिवीक्षा, MACP व DPC स्थिरीकरण प्रपत्र PDF।' },
  },
  'eighth-cpc': {
    title: { en: '8th Pay Commission Salary Calculator', hi: '8वां वेतन आयोग वेतन कैलकुलेटर' },
    description: { en: 'Compare 7th vs 8th CPC projected basic & net pay (1.92x–3.00x).', hi: '7वें बनाम 8वें वेतन आयोग फ़िटमेंट व शुद्ध वेतन तुलना।' },
  },
  'exam-board-seating': {
    title: { en: 'Board Exam Zig-Zag Seating Plan', hi: 'बोर्ड परीक्षा ज़िग-ज़ैग बैठक व्यवस्था' },
    description: { en: 'Anti-copying RBSE board room seating chart & door slips PDF.', hi: 'आरबीएसई बोर्ड कक्ष बैठक प्लान व डोर-स्लिप PDF।' },
  },
  'exam-local-seating': {
    title: { en: 'Local Exam Shared-Bench Seating Plan', hi: 'स्थानीय परीक्षा संयुक्त बेंच बैठक प्लान' },
    description: { en: 'Two-class shared bench examination seating chart PDF.', hi: 'दो कक्षा संयुक्त बेंच परीक्षा बैठक चार्ट PDF।' },
  },
  'exam-duty-roster': {
    title: { en: 'Exam Invigilator Duty Roster Maker', hi: 'परीक्षा वीक्षक ड्यूटी रोस्टर मेकर' },
    description: { en: 'Clash-free invigilator and reliever duty schedule order PDF.', hi: 'स्वचालित वीक्षक व रिलीवर ड्यूटी रोस्टर आदेश PDF।' },
  },
  'shivira-holidays': {
    title: { en: 'Shivira Annual Holidays + Sundays PDF', hi: 'शिविरा वार्षिक अवकाश + रविवार PDF' },
    description: { en: 'Full-year Rajasthan school holidays & vacation reference PDF.', hi: 'संपूर्ण सत्र राजस्थान विद्यालय अवकाश सूची PDF।' },
  },
  'shivira-activities': {
    title: { en: 'Shivira Monthly Activities & No-Bag-Day', hi: 'शिविरा मासिक गतिविधियाँ व नो-बैग-डे' },
    description: { en: 'Month-by-month Saturday No-Bag-Day & school event planner.', hi: 'माहवार शनिवार नो-बैग-डे व विद्यालय कार्यक्रम प्लानर।' },
  },
  'sd-ict': {
    title: { en: 'ShalaDarpan Smart ICT Auto Helper', hi: 'शाला दर्पण स्मार्ट ICT सहायक' },
    description: { en: 'Structured ICT lab entry & smart class reporting workflow.', hi: 'स्मार्ट ICT लैब व ई-कंटेंट रिपोर्टिंग सहायक।' },
  },
  'sd-attendance': {
    title: { en: 'ShalaDarpan Staff Attendance Helper', hi: 'शाला दर्पण स्टाफ़ उपस्थिति सहायक' },
    description: { en: 'Fast daily staff attendance checklist & portal sync helper.', hi: 'दैनिक स्टाफ़ उपस्थिति चेकलिस्ट व पोर्टल सहायक।' },
  },
  'sd-marks': {
    title: { en: 'ShalaDarpan Exam Marks Auto Update', hi: 'शाला दर्पण परीक्षा अंक अपडेट सहायक' },
    description: { en: 'Subject-wise marks verification & ShalaDarpan upload sheet.', hi: 'विषयवार अंक सत्यापन व शाला दर्पण प्रविष्टि शीट।' },
  },
  'sd-admission': {
    title: { en: 'ShalaDarpan New Admission Auto Filler', hi: 'शाला दर्पण नया प्रवेश ऑटो-फ़िलर' },
    description: { en: 'Streamlined student admission data prep & SR register checklist.', hi: 'नया प्रवेश डेटा तैयारी व एस.आर. रजिस्टर चेकलिस्ट।' },
  },
  'invitation-maker': {
    title: { en: 'School Invitation Card Maker', hi: 'विद्यालय आमंत्रण पत्र मेकर' },
    description: { en: 'Design Annual Day, PTM & Republic Day school invitations.', hi: 'वार्षिकोत्सव, PTM व राष्ट्रीय पर्व आमंत्रण कार्ड मेकर।' },
  },
  'application-maker': {
    title: { en: 'Official Application & Order Maker', hi: 'आधिकारिक प्रार्थना-पत्र एवं आदेश मेकर' },
    description: { en: 'Ready-to-print bilingual CL/PL/Medical/NOC applications PDF.', hi: 'सीएल/पीएल/मेडिकल/NOC हिंदी-अंग्रेज़ी प्रार्थना-पत्र PDF।' },
  },
  'incharge-lado': {
    title: { en: 'Lado Protsahan & Scholarship Helper', hi: 'लाडो प्रोत्साहन एवं छात्रवृत्ति सहायक' },
    description: { en: 'Girl child welfare & scholarship verification checklist.', hi: 'बालिका प्रोत्साहन एवं छात्रवृत्ति सत्यापन सहायक।' },
  },
  'incharge-ftb': {
    title: { en: 'FTB Free Textbook & Library Register', hi: 'निःशुल्क पाठ्यपुस्तक (FTB) एवं पुस्तकालय रजिस्टर' },
    description: { en: 'Class-wise textbook demand lock & distribution register PDF.', hi: 'कक्षावार पाठ्यपुस्तक मांग लॉक व वितरण पंजिका PDF।' },
  },
  'incharge-udise': {
    title: { en: 'UDISE+ PEN & Transport Voucher Helper', hi: 'UDISE+ PEN एवं ट्रांसपोर्ट वाउचर सहायक' },
    description: { en: 'Student progression, APAAR/PEN & 1/2/5 km voucher eligibility.', hi: 'विद्यार्थी प्रोग्रेशन, APAAR/PEN व दूरी पात्रता टूल।' },
  },
  'work-incharge': {
    title: { en: 'Work Incharge Maker (Shivira + JSON)', hi: 'कार्य प्रभारी मेकर (शिविरा + JSON)' },
    description: { en: 'Map staff to Shivira duties, add charges & export JSON/PDF/DOCX.', hi: 'शिविरा अनुसार स्टाफ़ कार्य विभाजन व JSON/PDF/DOCX निर्यात।' },
  },
  'blogs-hub': {
    title: { en: 'Rajasthan Education Helping Blogs Hub', hi: 'राजस्थान शिक्षा सहायक ब्लॉग केंद्र' },
    description: { en: 'Curated bilingual articles on Rajasthan school rules & schemes.', hi: 'राजस्थान विद्यालय नियमों व योजनाओं पर विस्तृत लेख।' },
  },
  'videos-hub': {
    title: { en: 'YouTube Tutorial Videos Hub', hi: 'यूट्यूब ट्यूटोरियल वीडियो केंद्र' },
    description: { en: 'Step-by-step video walkthroughs for ShalaDarpan & IFMS 3.0.', hi: 'शाला दर्पण व IFMS 3.0 के चरणबद्ध वीडियो ट्यूटोरियल।' },
  },
  'employee-suite': {
    title: { en: 'Master Employee & School Utility Index', hi: 'संपूर्ण कर्मचारी एवं विद्यालय यूटिलिटी इंडेक्स' },
    description: { en: 'Searchable master directory of all unique salary, audit, order & rule tools.', hi: 'सभी विशिष्ट वेतन, ऑडिट, आदेश एवं नियम टूल्स की खोज-योग्य सूची।' },
  },
  'da-orders-ifms': {
    title: { en: 'DA Order Tracker (58→60→63%) & IFMS 3.0 Slip Guide', hi: 'राजस्थान DA आदेश (58→60→63%) व IFMS 3.0 वेतन पर्ची गाइड' },
    description: { en: 'Finance Dept DA 60% to 63% & 58% to 60% arrear breakdown plus IFMS 3.0 / PayManager PDF download steps.', hi: 'वित्त विभाग DA 60→63% व 58→60% एरियर गणना और IFMS 3.0 / पे-मैनेजर सैलरी स्लिप डाउनलोड गाइड।' },
  },
  'service-forms-kit': {
    title: { en: 'MACP Option Form (English) & 9-18-27 Selection Grade (Hindi) PDF Kit', hi: 'MACP ऑप्शन फॉर्म (अंग्रेज़ी) व 9-18-27 चयनित वेतनमान (हिंदी) PDF किट' },
    description: { en: 'Fillable printable MACP Option Form, 9-18-27 Selection Grade proforma & Option-I vs Option-II loss checker.', hi: 'भरने-योग्य MACP ऑप्शन फॉर्म, 9-18-27 चयनित वेतनमान हिंदी प्रपत्र व स्थिरीकरण हानि जांच टूल।' },
  },
  'mdm-shaladarpan-hub': {
    title: { en: 'MDM Cook Salary 2026 Order, In-Charge Register & Shala Darpan Staff Hub', hi: 'मिड डे मील कुक मानदेय 2026 आदेश, प्रभारी रजिस्टर व शाला दर्पण स्टाफ़ हब' },
    description: { en: '2026 MDM Cook-cum-Helper honorarium PDF generator, MDM In-charge duties & Shala Darpan Staff Window guide.', hi: '2026 मिड डे मील कुक मानदेय PDF, प्रभारी का नाम/पंजिका व शाला दर्पण स्टाफ़ लॉगिन मार्गदर्शिका।' },
  },
  'ddo-budget-tracker': {
    title: { en: 'DDO Budget Allotment & Expenditure Tracker (Rajasthan 2202/SNA)', hi: 'डीडीओ बजट आवंटन एवं व्यय ट्रैकर (राजस्थान 2202/SNA)' },
    description: { en: 'Track Rajasthan 2202 Education, Salary, DA, HRA, CSG, MDM & Transport Voucher allotments, bill vouchers & remaining grants with XLSX/PDF export.', hi: 'राजस्थान शिक्षा विभाग 2202, वेतन, DA, HRA, CSG, MDM व ट्रांसपोर्ट वाउचर बजट आवंटन, बिल व्यय व शेष ग्रांट ट्रैकर (XLSX/PDF)।' },
  },
  'formats-hub': {
    title: { en: 'All Official Formats & Printable Orders Hub', hi: 'समस्त आधिकारिक राजकीय फ़ॉर्मेट्स एवं आदेश' },
    description: { en: 'All 19 automated Rajasthan Govt PDF proformas, office orders, fixation forms, and DOCX/XLSX templates in icon mode.', hi: 'राजस्थान सरकार के सभी 19 स्वचालित PDF प्रपत्र, कार्यालय आदेश व टेम्पलेट्स एक स्थान पर।' },
  },
  'calculators-hub': {
    title: { en: 'All Rajasthan Education & Salary Calculators Hub', hi: 'समस्त वेतन, एरियर एवं विद्यालय कैलकुलेटर' },
    description: { en: '7th & 8th CPC Salary, DA 60→63% Arrear, GA-55 Tax, Probation, MACP, MDM PM POSHAN, Age/Retirement & Exam Grade calculators.', hi: '7वां व 8वां वेतन आयोग, DA 60→63% एरियर, GA-55 आयकर, प्रोबेशन, MACP, MDM, आयु/सेवानिवृत्ति व ग्रेड कैलकुलेटर।' },
  },
  'suggestions-hub': {
    title: { en: 'Teacher Suggestions, Feedback & Tool Requests', hi: 'शिक्षक सुझाव, प्रतिक्रिया एवं नए टूल अनुरोध' },
    description: { en: 'Share suggestions, request new Rajasthan Education formats or calculators, and connect with fellow school staff.', hi: 'नए प्रपत्र या टूल का सुझाव दें और राजस्थान शिक्षा समुदाय के साथ अपने विचार साझा करें।' },
  },
  'rte-age-calc': {
    title: { en: 'Rajasthan RTE 25% Admission Age Calculator', hi: 'राजस्थान RTE 25% प्रवेश आयु कैलकुलेटर' },
    description: { en: 'Check exact child DOB eligibility for PP3+, PP4+, PP5+ & Class 1 on rajpsp.nic.in with PDF report.', hi: 'PP3+, PP4+, PP5+ व कक्षा 1 हेतु सटीक RTE 25% आयु पात्रता गणना एवं PDF।' },
  },
  'pension-gratuity': {
    title: { en: 'Rajasthan OPS Pension, DCRG Gratuity & Commutation Calculator', hi: 'राजस्थान OPS पेंशन, DCRG ग्रेच्युटी व कम्यूटेशन कैलकुलेटर' },
    description: { en: 'Calculate 50% OPS Basic Pension (28 yrs), 40% Commutation, ₹25L DCRG Gratuity & 300-day PL encashment PDF.', hi: '28 वर्ष सेवा पर 50% OPS पेंशन, 40% कम्यूटेशन, ₹25 लाख DCRG व 300 दिन PL नकदीकरण PDF।' },
  },
  'shivira-working-days': {
    title: { en: 'Shivira Panchang Working Days & Teaching Hours Counter', hi: 'शिविरा पंचांग कार्य दिवस एवं शिक्षण घंटे काउंटर' },
    description: { en: 'Month-by-month 2026–27 working days counter with RTE 200/220 days & 800/1000 hours audit PDF.', hi: 'माहवार 2026–27 कार्य दिवस व RTE 200/220 दिवस शिक्षण घंटे सत्यापन PDF।' },
  },
  'promotion-fixation': {
    title: { en: 'RSR Promotion / Transfer Pay Fixation Calculator (Rule 24/26)', hi: 'RSR पदोन्नति वेतन स्थिरीकरण कैलकुलेटर (नियम 24/26)' },
    description: { en: 'Compare Promotion Date Option-I vs 1st July DNI Option-II Pay Matrix fixation & ACP overlap rules.', hi: 'पदोन्नति तिथि विकल्प-I बनाम 1 जुलाई DNI विकल्प-II पे-मैट्रिक्स स्थिरीकरण तुलना।' },
  },
  'tc-bonafide-maker': {
    title: { en: 'School Transfer Certificate (TC) & Bonafide PDF Maker', hi: 'विद्यालय स्थानांतरण (TC) एवं बोनाफाइड प्रमाण-पत्र मेकर' },
    description: { en: 'Generate bilingual printable TC, Bonafide, Character & DOB certificates with SR, UDISE+ & PEN/APAAR fields.', hi: 'SR, UDISE+ व PEN/APAAR सहित द्विभाषी TC, बोनाफाइड, चरित्र व जन्म तिथि प्रमाण-पत्र PDF।' },
  },
  'marksheet-register': {
    title: { en: 'CCE / Local Exam Class Marksheet & Result Register Maker', hi: 'CCE / स्थानीय परीक्षा कक्षा मार्कशीट व परिणाम रजिस्टर मेकर' },
    description: { en: 'Bulk CSV/Excel student marks to printable class result register, grades, rank & individual marksheet PDFs.', hi: 'बल्क CSV अंकों से कक्षा परिणाम रजिस्टर, CCE ग्रेड, रैंक व विद्यार्थी मार्कशीट PDF।' },
  },
  'hra-rate-checker': {
    title: { en: 'Rajasthan HRA City Category & DA-Linked Slab Checker (10% / 20%)', hi: 'राजस्थान HRA शहर श्रेणी व DA स्लैब चेकर (10% / 20%)' },
    description: { en: 'Check Y-class 20% vs Z-class 10% HRA across Rajasthan cities after 50% DA revision with PDF slip.', hi: '50% DA के बाद राजस्थान के Y-श्रेणी (20%) व Z-श्रेणी (10%) शहरों की HRA गणना।' },
  },
  'samagra-uc-maker': {
    title: { en: 'Samagra Shiksha Composite Grant & PFMS/SNA UC Maker', hi: 'समग्र शिक्षा कम्पोजिट ग्रांट व PFMS/SNA UC रजिस्टर मेकर' },
    description: { en: 'Auto enrollment slab (₹10k–₹1L), mandatory 10% Swachhta audit, SNA Cashbook & GFR-12A UC PDF.', hi: 'नामांकन स्लैब, 10% स्वच्छता ऑडिट, SNA कैशबुक व GFR-12A उपयोगिता प्रमाण-पत्र PDF।' },
  },
  'id-card-maker': {
    title: { en: 'Rajasthan Government Employee ID Card Maker (Photo & Privacy)', hi: 'राजस्थान सरकार कर्मचारी पहचान पत्र (ID Card) मेकर' },
    description: { en: 'Create printable Rajasthan Govt Employee ID Cards with photo, unique card number, hide-details privacy toggles, PNG download & instant sharing.', hi: 'फ़ोटो, यूनिक कार्ड नंबर, विवरण छुपाने के विकल्प व Shalasahayak.in फ़ूटर के साथ राजस्थान सरकार कर्मचारी ID कार्ड बनाएँ।' },
  },
  ...(Object.fromEntries(
    OFFICIAL_FORM_CATALOG.map((entry) => [
      entry.id,
      { title: entry.title, description: entry.description },
    ])
  ) as Record<Exclude<WorkspaceToolId, 'data-hub' | 'timetable' | 'increment' | 'fixation' | 'class-teacher-order' | 'school-verification' | 'lesson-plan' | 'fixation-form' | 'eighth-cpc' | 'exam-board-seating' | 'exam-local-seating' | 'exam-duty-roster' | 'shivira-holidays' | 'shivira-activities' | 'sd-ict' | 'sd-attendance' | 'sd-marks' | 'sd-admission' | 'invitation-maker' | 'application-maker' | 'incharge-lado' | 'incharge-ftb' | 'incharge-udise' | 'work-incharge' | 'blogs-hub' | 'videos-hub' | 'employee-suite' | 'da-orders-ifms' | 'service-forms-kit' | 'mdm-shaladarpan-hub' | 'ddo-budget-tracker' | 'formats-hub' | 'calculators-hub' | 'suggestions-hub' | 'rte-age-calc' | 'pension-gratuity' | 'shivira-working-days' | 'promotion-fixation' | 'tc-bonafide-maker' | 'marksheet-register' | 'hra-rate-checker' | 'samagra-uc-maker' | 'id-card-maker'>, { title: BilingualText; description: BilingualText }>),
};

function mapSuiteToolToPillar(toolId: string): { pillar: PillarSlug; subClusterId: string } {
  const tool = SUITE_TOOLS.find((t) => t.id === toolId);
  if (!tool) {
    return { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'arrear-calcs' };
  }
  const sub = getSuiteToolSubdomain(tool);
  if (sub === 'peeo') {
    if (tool.sectionId === 'school') {
      return { pillar: 'peeo-principal-school-administration', subClusterId: 'scheduling-staff' };
    }
    return { pillar: 'peeo-principal-school-administration', subClusterId: 'office-orders' };
  }
  if (sub === 'office') {
    if (tool.sectionId === 'audit') {
      return { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' };
    }
    if (tool.sectionId === 'documents') {
      return { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'ddo-templates' };
    }
    return { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'sna-compliance' };
  }
  if (sub === 'teacher') {
    if (tool.sectionId === 'arrear') {
      return { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'arrear-calcs' };
    }
    if (tool.sectionId === 'fixation' || tool.sectionId === 'salary-ref' || tool.sectionId === 'school') {
      return { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'fixation-cpc' };
    }
    return { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'slabs-guides' };
  }
  if (sub === 'exam') {
    return {
      pillar: 'rbse-board-local-exam-management',
      subClusterId: 'grading-prep',
    };
  }
  if (sub === 'shivira') {
    return { pillar: 'shivira-panchang-academic-calendar', subClusterId: 'shivira-calendar' };
  }
  if (sub === 'tools') {
    return { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'font-pdf-image' };
  }
  // Blogs & Scheme Guides distributed semantically by actual subject matter!
  if (tool.id === 'guide-ifms-sd-compliance') {
    return { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'sna-compliance' };
  }
  if (tool.id === 'guide-pmfby' || tool.id === 'guide-rsr-1951' || tool.id === 'guide-raj-jobs') {
    return { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'rsr-scheme-guides' };
  }
  return { pillar: 'rajasthan-7th-8th-cpc-salary-arrear', subClusterId: 'slabs-guides' };
}

let cachedSpokesByPillar: Record<PillarSlug, ClusterSpokeLink[]> | null = null;

/**
 * Builds the complete Pillar -> Cluster Spoke graph covering 100% of ShalaSahayak's
 * subdomain desks, workspaces, calculators, 67 suite tools, guides, and circulars.
 */
export function getAllSpokesByPillar(): Record<PillarSlug, ClusterSpokeLink[]> {
  if (cachedSpokesByPillar) return cachedSpokesByPillar;

  const map: Record<PillarSlug, ClusterSpokeLink[]> = {
    'rajasthan-7th-8th-cpc-salary-arrear': [],
    'peeo-principal-school-administration': [],
    'ifms-ddo-salary-audit-accounts': [],
    'rbse-board-local-exam-management': [],
    'shivira-panchang-academic-calendar': [],
    'shaladarpan-udise-digital-school-tools': [],
    'student-welfare-mdm-schemes-rsr-rules': [],
  };

  // 1. Subdomain desks
  for (const desk of SUBDOMAINS) {
    if (desk.id === 'main') continue;
    const target = SUBDOMAIN_TO_PILLAR[desk.id];
    map[target.pillar].push({
      id: `desk-${desk.id}`,
      href: getSubdomainHref(desk.id),
      type: 'desk',
      subClusterId: target.subClusterId,
      title: desk.title,
      description: desk.tagline,
      badge: desk.id.toUpperCase(),
      searchIntent: 'navigational',
    });
  }

  // 2. Interactive Workspaces (skip consolidated blogs-hub duplicate)
  for (const [id, target] of Object.entries(WORKSPACE_TO_PILLAR) as Array<
    [WorkspaceToolId, { pillar: PillarSlug; subClusterId: string }]
  >) {
    if (id === 'blogs-hub') continue;
    const meta = WORKSPACE_LABELS[id];
    map[target.pillar].push({
      id: `ws-${id}`,
      href: getWorkspaceHref(id),
      type: 'workspace',
      subClusterId: target.subClusterId,
      title: meta.title,
      description: meta.description,
      badge: 'APP',
      searchIntent: 'transactional',
    });
  }

  // 3. Built-in Calculators
  for (const calc of CALCULATORS) {
    const target = CALCULATOR_TO_PILLAR[calc.id];
    map[target.pillar].push({
      id: `calc-${calc.id}`,
      href: getCalculatorHref(calc.id),
      type: 'calculator',
      subClusterId: target.subClusterId,
      title: calc.name,
      description: calc.summary,
      badge: 'CALC',
      searchIntent: 'transactional',
    });
  }

  // 4. All Indexable Employee & School Suite Tools (exclude off-topic noindex routes)
  for (const tool of SUITE_TOOLS) {
    if (NOINDEX_SUITE_SLUGS.has(tool.slug)) continue;
    const target = mapSuiteToolToPillar(tool.id);
    map[target.pillar].push({
      id: `suite-${tool.id}`,
      href: getSuiteToolHref(tool.slug),
      type: 'utility',
      subClusterId: target.subClusterId,
      title: tool.title,
      description: tool.description,
      badge: tool.format,
      searchIntent: tool.format === 'GUIDE' ? 'informational' : 'transactional',
    });
  }

  // 5. Editorial Guides
  for (const guide of GUIDES) {
    const sub = guide.subdomainId === 'main' ? 'peeo' : guide.subdomainId;
    const target = SUBDOMAIN_TO_PILLAR[sub];
    const lastSubCluster =
      getPillarBySlug(target.pillar).subClusters[
        getPillarBySlug(target.pillar).subClusters.length - 1
      ]?.id ?? target.subClusterId;
    map[target.pillar].push({
      id: `guide-${guide.id}`,
      href: getGuideHref(guide.slug),
      type: 'guide',
      subClusterId: lastSubCluster,
      title: guide.title,
      description: guide.summary,
      badge: 'GUIDE',
      searchIntent: 'informational',
    });
  }

  // 6. Departmental Circulars
  for (const circ of CIRCULARS) {
    const sub = circ.subdomainId === 'main' ? 'peeo' : circ.subdomainId;
    const target = SUBDOMAIN_TO_PILLAR[sub];
    const lastSubCluster =
      getPillarBySlug(target.pillar).subClusters[
        getPillarBySlug(target.pillar).subClusters.length - 1
      ]?.id ?? target.subClusterId;
    map[target.pillar].push({
      id: `circ-${circ.id}`,
      href: getCircularHref(circ.id),
      type: 'circular',
      subClusterId: lastSubCluster,
      title: circ.title,
      description: circ.summary,
      badge: 'ORDER',
      searchIntent: 'informational',
    });
  }

  // 7. Comparison Pages (X vs Y & Alternatives)
  for (const comp of COMPARISON_PAGES) {
    const pillar = getPillarBySlug(comp.parentPillar);
    const firstSubCluster = pillar.subClusters[0]?.id ?? 'general';
    map[comp.parentPillar].push({
      id: `comp-${comp.slug}`,
      href: getComparisonHref(comp.slug),
      type: 'comparison',
      subClusterId: firstSubCluster,
      title: comp.title,
      description: comp.executiveVerdict,
      badge: comp.kind === 'vs' ? 'VS' : 'ALT',
      searchIntent: 'informational',
    });
  }

  // 8. Editorial Rule-Cited Blog Guides (/blog/:slug)
  const BLOG_CATEGORY_TO_PILLAR: Record<BlogCategoryId, PillarSlug> = {
    'salary-da': 'rajasthan-7th-8th-cpc-salary-arrear',
    'ifms-tax': 'ifms-ddo-salary-audit-accounts',
    'shaladarpan-udise': 'shaladarpan-udise-digital-school-tools',
    'peeo-orders': 'peeo-principal-school-administration',
    'shivira-exams': 'shivira-panchang-academic-calendar',
    'mdm-rsr': 'student-welfare-mdm-schemes-rsr-rules',
  };
  for (const post of BLOG_POSTS) {
    const pillarSlug = BLOG_CATEGORY_TO_PILLAR[post.category];
    const pillar = getPillarBySlug(pillarSlug);
    const lastSubCluster = pillar.subClusters[pillar.subClusters.length - 1]?.id ?? 'general';
    map[pillarSlug].push({
      id: `blog-${post.slug}`,
      href: getBlogHref(post.slug),
      type: 'guide',
      subClusterId: lastSubCluster,
      title: { en: post.titleEn, hi: post.titleHi },
      description: { en: post.metaDescriptionEn, hi: post.metaDescriptionHi },
      badge: 'BLOG',
      searchIntent: 'informational',
    });
  }

  // 9. Core Platform Hubs (/portals, /apps, /orders) & All 16 Dedicated Rajasthan Portal Guide Pages
  map['shaladarpan-udise-digital-school-tools'].push(
    {
      id: 'hub-portals',
      href: PORTALS_PATH,
      type: 'desk',
      subClusterId: 'sd-modules',
      title: { en: 'All Rajasthan Official Portals Launcher', hi: 'राजस्थान आधिकारिक पोर्टल लॉन्चर' },
      description: {
        en: 'One-tap mobile launcher for ShalaDarpan (SD1–SD5), Staff Window, Beneficiary, SSO, IFMS 3.0, PayManager, UDISE+ & RGHS.',
        hi: 'शाला दर्पण (SD1–SD5), स्टाफ विंडो, बेनिफिशियरी, SSO, IFMS 3.0, पे-मैनेजर, UDISE+ व RGHS हेतु एक-टैप लॉन्चर।',
      },
      badge: 'HUB',
      searchIntent: 'navigational',
    },
    {
      id: 'hub-apps',
      href: APPS_PATH,
      type: 'workspace',
      subClusterId: 'font-pdf-image',
      title: { en: 'ShalaSahayak Mobile App (PWA Install)', hi: 'शाला सहायक मोबाइल ऐप (PWA इंस्टॉल)' },
      description: {
        en: 'Install ShalaSahayak offline-ready progressive web app on Android, iOS or desktop for instant calculator & MDM access.',
        hi: 'तुरंत कैलकुलेटर व MDM उपयोग के लिए Android, iOS या डेस्कटॉप पर शाला सहायक PWA ऐप इंस्टॉल करें।',
      },
      badge: 'APP',
      searchIntent: 'transactional',
    },
    {
      id: 'hub-orders',
      href: ORDERS_PATH,
      type: 'circular',
      subClusterId: 'sd-modules',
      title: { en: 'Rajasthan Education Orders Hub (2025–2027)', hi: 'राजस्थान शिक्षा विभाग आदेश केंद्र (2025–2027)' },
      description: {
        en: 'Latest official circulars and orders aggregated from ShalaDarpan, Education Sector, Schemes, PayManager, DSE & RajPSP.',
        hi: 'शाला दर्पण, एजुकेशन सेक्टर, विभागीय योजनाएं, पे-मैनेजर, शिक्षा विभाग व RajPSP के नवीनतम आदेश।',
      },
      badge: 'ORDERS',
      searchIntent: 'informational',
    }
  );

  const PORTAL_GUIDE_PILLAR_MAP: Record<string, { pillar: PillarSlug; subClusterId: string }> = {
    'shaladarpan-school-login': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'shaladarpan-staff-login': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'shaladarpan-beneficiary-portal-login': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'rajasthan-school-search': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'shaladarpan-student-portal-login': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'udise-plus-login': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'rajpsp-private-school-login': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'gyan-sankalp-portal': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'diksha-rajasthan-portal': { pillar: 'shaladarpan-udise-digital-school-tools', subClusterId: 'sd-modules' },
    'rajasthan-sso-login': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'sna-compliance' },
    'ifms-3-login': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'sna-compliance' },
    'paymanager-login': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'sna-compliance' },
    'rghs-login': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'salary-audits' },
    'rajkaj-login': { pillar: 'ifms-ddo-salary-audit-accounts', subClusterId: 'sna-compliance' },
    'pm-poshan-mdm-portal': { pillar: 'student-welfare-mdm-schemes-rsr-rules', subClusterId: 'mdm-poshan' },
    'rbse-board-login': { pillar: 'rbse-board-local-exam-management', subClusterId: 'grading-prep' },
  };
  for (const pg of PORTAL_GUIDE_PAGES) {
    const dest = PORTAL_GUIDE_PILLAR_MAP[pg.slug] ?? {
      pillar: 'shaladarpan-udise-digital-school-tools' as PillarSlug,
      subClusterId: 'sd-modules',
    };
    map[dest.pillar].push({
      id: `pg-${pg.slug}`,
      href: getPortalPageHref(pg.slug),
      type: 'guide',
      subClusterId: dest.subClusterId,
      title: pg.shortLabel,
      description: { en: pg.metaDescriptionEn, hi: pg.metaDescriptionHi },
      badge: 'PORTAL',
      searchIntent: 'navigational',
    });
  }

  cachedSpokesByPillar = map;
  return map;
}

export function getClusterSpokesForPillar(slug: PillarSlug): ClusterSpokeLink[] {
  return getAllSpokesByPillar()[slug] ?? [];
}

const BLOG_CAT_PILLAR_LOOKUP: Record<BlogCategoryId, PillarSlug> = {
  'salary-da': 'rajasthan-7th-8th-cpc-salary-arrear',
  'ifms-tax': 'ifms-ddo-salary-audit-accounts',
  'shaladarpan-udise': 'shaladarpan-udise-digital-school-tools',
  'peeo-orders': 'peeo-principal-school-administration',
  'shivira-exams': 'shivira-panchang-academic-calendar',
  'mdm-rsr': 'student-welfare-mdm-schemes-rsr-rules',
};

/**
 * Resolves the authoritative parent Pillar for ANY AppRoute so every page can
 * render accurate upward (Pillar) and lateral (Sibling Cluster) internal links.
 */
export function getPillarForRoute(route: AppRoute): PillarDefinition {
  switch (route.kind) {
    case 'pillar':
      return getPillarBySlug(route.slug);
    case 'comparison':
      return getPillarBySlug(getComparisonBySlug(route.slug).parentPillar);
    case 'blog': {
      const post = getBlogPostBySlug(route.slug);
      return getPillarBySlug(post ? BLOG_CAT_PILLAR_LOOKUP[post.category] : 'student-welfare-mdm-schemes-rsr-rules');
    }
    case 'subdomain':
      return getPillarBySlug(SUBDOMAIN_TO_PILLAR[route.id].pillar);
    case 'portals':
    case 'apps':
    case 'orders':
    case 'profile':
    case 'portal-guide':
      return getPillarBySlug('shaladarpan-udise-digital-school-tools');
    case 'workspace':
      return getPillarBySlug(WORKSPACE_TO_PILLAR[route.id].pillar);
    case 'calculator':
      return getPillarBySlug(CALCULATOR_TO_PILLAR[route.id].pillar);
    case 'suite-tool': {
      const tool = getSuiteToolBySlug(route.slug);
      return getPillarBySlug(tool ? mapSuiteToolToPillar(tool.id).pillar : 'rajasthan-7th-8th-cpc-salary-arrear');
    }
    case 'guide': {
      const found = GUIDES.find((g) => g.slug === route.slug || g.id === route.slug);
      const sub = found && found.subdomainId !== 'main' ? found.subdomainId : 'peeo';
      return getPillarBySlug(SUBDOMAIN_TO_PILLAR[sub].pillar);
    }
    case 'circular': {
      const found = CIRCULARS.find((c) => c.id === route.id);
      const sub = found && found.subdomainId !== 'main' ? found.subdomainId : 'peeo';
      return getPillarBySlug(SUBDOMAIN_TO_PILLAR[sub].pillar);
    }
    case 'hub':
    case 'topical-map':
    case 'cluster-map':
    case 'legal':
    case 'not-found':
      return PILLAR_TOPICS[0];
  }
}

/**
 * Returns contextual sibling cluster links (excluding the current page) + parent Pillar info
 * for automatic bidirectional internal linking on every single route.
 */
export function getInternalLinkContextForRoute(
  route: AppRoute,
  maxSiblings = 6
): {
  pillar: PillarDefinition;
  pillarHref: string;
  siblings: ClusterSpokeLink[];
  adjacentPillars: PillarDefinition[];
} {
  const currentPath = getRoutePath(route);
  const pillar = getPillarForRoute(route);
  const allSpokes = getClusterSpokesForPillar(pillar.slug).filter(
    (s) => s.href !== currentPath
  );

  // Prioritize diverse spoke types (workspace/calculator/utility + guide/circular)
  const prioritized = [
    ...allSpokes.filter((s) => s.type === 'workspace' || s.type === 'calculator').slice(0, 2),
    ...allSpokes.filter((s) => s.type === 'utility').slice(0, 2),
    ...allSpokes.filter((s) => s.type === 'guide' || s.type === 'circular').slice(0, 2),
    ...allSpokes,
  ];

  const seen = new Set<string>();
  const siblings: ClusterSpokeLink[] = [];
  for (const item of prioritized) {
    if (seen.has(item.href)) continue;
    seen.add(item.href);
    siblings.push(item);
    if (siblings.length >= maxSiblings) break;
  }

  const adjacentPillars = pillar.adjacentPillars.map(getPillarBySlug);

  return {
    pillar,
    pillarHref: getPillarHref(pillar.slug),
    siblings,
    adjacentPillars,
  };
}

/**
 * Computes real-time Topical Coverage & Orphan Audit across every indexable content URL.
 */
export function computeTopicalCoverage(allContentPaths: string[]): TopicalCoverageStats {
  const spokesByPillar = getAllSpokesByPillar();
  const mappedPaths = new Set<string>();

  const pillarBreakdown = PILLAR_TOPICS.map((pillar) => {
    const spokes = spokesByPillar[pillar.slug] ?? [];
    spokes.forEach((s) => mappedPaths.add(s.href));
    mappedPaths.add(getPillarHref(pillar.slug));
    return {
      slug: pillar.slug,
      shortTitle: pillar.shortTitle,
      spokeCount: spokes.length,
      subClusterCount: pillar.subClusters.length,
      primarySubdomain: pillar.primarySubdomain,
    };
  });

  // Hub, Topical Map, Cluster Map & Legal utility pages are navigational root/compliance pages, not topical orphans
  const nonOrphanSystemPaths = new Set<string>([
    '/',
    '/topical-map',
    '/cluster-map',
    '/about-us',
    '/privacy-policy',
    '/terms-of-use',
    '/disclaimer',
    '/contact-us',
  ]);

  let orphanCount = 0;
  for (const p of allContentPaths) {
    if (!mappedPaths.has(p) && !nonOrphanSystemPaths.has(p)) {
      orphanCount += 1;
    }
  }

  const totalClusterSpokes = pillarBreakdown.reduce((sum, item) => sum + item.spokeCount, 0);
  const evaluableCount = Math.max(
    1,
    allContentPaths.filter((p) => !nonOrphanSystemPaths.has(p)).length
  );
  const coveragePercent = Math.round(((evaluableCount - orphanCount) / evaluableCount) * 100);

  // Each cluster spoke links UP to its Pillar + DOWN from its Pillar + 6 lateral sibling links
  const bidirectionalLinksCount = totalClusterSpokes * 8 + PILLAR_TOPICS.length * 4;

  return {
    totalPillars: PILLAR_TOPICS.length,
    totalClusterSpokes,
    uniqueMappedPaths: mappedPaths.size,
    orphanCount,
    coveragePercent,
    bidirectionalLinksCount,
    pillarBreakdown,
  };
}

export function getPillarSubdomainHost(pillar: PillarDefinition): string {
  return getSubdomainById(pillar.primarySubdomain).host;
}
