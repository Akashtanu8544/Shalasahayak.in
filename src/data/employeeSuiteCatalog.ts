import type { BilingualText, SubdomainId, WorkspaceToolId } from '../types/portal';

export type SuiteSectionId =
  | 'arrear'
  | 'fixation'
  | 'increment'
  | 'orders'
  | 'documents'
  | 'deductions'
  | 'salary-ref'
  | 'audit'
  | 'school'
  | 'shivira'
  | 'blogs'
  | 'other';

export type SuiteFormatBadge =
  | 'CALC'
  | 'ORDER'
  | 'XLSX'
  | 'PDF'
  | 'DOCX'
  | 'SLAB'
  | 'AUDIT'
  | 'GUIDE'
  | 'PORTAL'
  | 'TOOL';

export type SuiteEngineKind =
  | 'da-arrear'
  | 'fixation-orders'
  | 'docs-generator'
  | 'slabs-salary'
  | 'audit'
  | 'school-tools'
  | 'shivira-2627'
  | 'blog-guide'
  | 'other-tools'
  | 'existing-workspace';

export interface SuiteSectionMeta {
  id: SuiteSectionId;
  anchorId: string;
  number: string;
  title: BilingualText;
  subtitle: BilingualText;
  shortLabel: BilingualText;
}

export interface SuiteToolItem {
  id: string;
  slug: string;
  sectionId: SuiteSectionId;
  title: BilingualText;
  description: BilingualText;
  format: SuiteFormatBadge;
  topRank?: 1 | 2 | 3;
  engine: SuiteEngineKind;
  preset: string;
  existingWorkspaceId?: WorkspaceToolId;
  keywords: string[];
}

export const SUITE_SECTIONS: SuiteSectionMeta[] = [
  {
    id: 'arrear',
    anchorId: 'section-arrear',
    number: '01',
    title: { en: 'DA Arrear & Salary Arrear', hi: 'महंगाई भत्ता व वेतन एरियर' },
    subtitle: {
      en: '60→63% & 58→60% DA arrear sheets, multi-month salary difference, PL surrender arrear & GA-55 tax form',
      hi: '60→63% व 58→60% डीए एरियर शीट, बहु-मासिक वेतन अंतर, PL समर्पण एरियर व GA-55 आयकर प्रपत्र',
    },
    shortLabel: { en: 'DA & Arrear', hi: 'डीए व एरियर' },
  },
  {
    id: 'fixation',
    anchorId: 'section-fixation',
    number: '02',
    title: { en: 'Pay Fixation & MACP (9/18/27 Yrs)', hi: 'वेतन स्थिरीकरण एवं MACP / ACP' },
    subtitle: {
      en: '2-year Probation Confirmation Cell-1 fitting and MACP/ACP (9/18/27 & 10/20/30 yrs) Pay Matrix calculator',
      hi: '2-वर्ष परिवीक्षा स्थायीकरण सेल-1 फ़िटिंग एवं MACP/ACP (9/18/27 व 10/20/30 वर्ष) पे-मैट्रिक्स कैलकुलेटर',
    },
    shortLabel: { en: 'Fixation & MACP', hi: 'फ़िक्सेशन व MACP' },
  },
  {
    id: 'increment',
    anchorId: 'section-increment',
    number: '03',
    title: { en: 'Annual Increment & Service Orders', hi: 'वार्षिक वेतन वृद्धि एवं सेवा आदेश' },
    subtitle: {
      en: '1st July 3% vertical Pay Matrix annual increment office order & batch staff schedule',
      hi: '1 जुलाई 3% वार्षिक वेतन वृद्धि कार्यालय आदेश एवं सामूहिक स्टाफ़ अनुसूची',
    },
    shortLabel: { en: 'Increment', hi: 'वेतन वृद्धि' },
  },
  {
    id: 'orders',
    anchorId: 'section-orders',
    number: '04',
    title: { en: 'Government Office Orders & Circulars', hi: 'राजकीय कार्यालय आदेश एवं परिपत्र' },
    subtitle: {
      en: 'Ready-to-print HRA sanction (Y/Z), 15-day PL surrender encashment, and superannuation relieving orders',
      hi: 'HRA स्वीकृति (Y/Z), 15-दिवसीय PL समर्पण नकदीकरण एवं सेवानिवृत्ति कार्यमुक्ति कार्यालय आदेश',
    },
    shortLabel: { en: 'Govt Orders', hi: 'राजकीय आदेश' },
  },
  {
    id: 'documents',
    anchorId: 'section-documents',
    number: '05',
    title: { en: 'Excel Sheets, PDFs & Word Documents', hi: 'एक्सेल शीट्स, पीडीएफ एवं वर्ड डॉक्यूमेंट्स' },
    subtitle: {
      en: 'Client-side generated .XLSX workbooks, official .PDF compendiums, and editable .DOCX office templates',
      hi: 'ब्राउज़र में तैयार .XLSX एक्सेल शीट्स, आधिकारिक .PDF संग्रह एवं संपादन योग्य .DOCX प्रारूप',
    },
    shortLabel: { en: 'XLSX / PDF / DOC', hi: 'एक्सेल/PDF/वर्ड' },
  },
  {
    id: 'deductions',
    anchorId: 'section-deductions',
    number: '06',
    title: { en: 'Sansthapan & Deductions', hi: 'संस्थापन व कटौती स्लैब' },
    subtitle: {
      en: 'RGHS, GPF, GPF Probation, State Insurance (SI), GIS/GPA slabs & full 7th CPC Pay Matrix (L-1 to L-24)',
      hi: 'RGHS, GPF, परिवीक्षा GPF, राज्य बीमा (SI), GIS/GPA स्लैब एवं संपूर्ण 7वां पे-मैट्रिक्स (L-1 से L-24)',
    },
    shortLabel: { en: 'Slabs & Matrix', hi: 'कटौती स्लैब' },
  },
  {
    id: 'salary-ref',
    anchorId: 'section-salary-ref',
    number: '07',
    title: { en: 'Salary & Pay Reference', hi: 'वेतन गणना व पे-मैट्रिक्स' },
    subtitle: {
      en: 'Live Rajasthan Employee Salary Calculator (60%/63% DA), 8th CPC estimator, Departments directory & Probation Pay',
      hi: 'लाइव राजस्थान कर्मचारी वेतन कैलकुलेटर (60%/63% DA), 8वां वेतन आयोग, विभाग निर्देशिका व परिवीक्षा वेतन',
    },
    shortLabel: { en: 'Salary & 8th CPC', hi: 'वेतन व 8th CPC' },
  },
  {
    id: 'audit',
    anchorId: 'section-audit',
    number: '08',
    title: { en: 'Salary Audit Tools', hi: 'वेतन ऑडिट टूल्स' },
    subtitle: {
      en: 'Verify GA-55, IFMS Innersheet, IFMS Payslip, RGHS, GPF, SI (March) & GIS/GPA (April) deductions automatically',
      hi: 'GA-55, IFMS इनरशीट, पे-स्लिप, RGHS, GPF, SI (मार्च) व GIS/GPA (अप्रैल) कटौती त्रुटि जांच',
    },
    shortLabel: { en: 'Salary Audits', hi: 'वेतन ऑडिट' },
  },
  {
    id: 'school',
    anchorId: 'section-school',
    number: '09',
    title: { en: 'School Utilities', hi: 'विद्यालय उपयोगी टूल्स' },
    subtitle: {
      en: 'GA-55 Vetan Draw tax form, Exam Seating, SNA Samagra Shiksha Tracker & Shivira School Timetables',
      hi: 'GA-55 वेतन ड्रॉ आयकर प्रपत्र, परीक्षा बैठक व्यवस्था, SNA समग्र शिक्षा ट्रैकर व शिविरा समय-सारणी',
    },
    shortLabel: { en: 'School Tools', hi: 'विद्यालय टूल्स' },
  },
  {
    id: 'shivira',
    anchorId: 'section-shivira',
    number: '10',
    title: { en: 'Shivira Panchang (Month-Wise)', hi: 'शिविरा पंचांग (माहवार)' },
    subtitle: {
      en: 'Complete 12-month Academic Calendar Portal (July 2026 – June 2027) with timings, holidays, No-Bag Day & SD tasks',
      hi: 'संपूर्ण 12-माह शैक्षणिक पंचांग (जुलाई 2026 – जून 2027): समय, अवकाश, नो-बैग डे व शाला दर्पण कार्य',
    },
    shortLabel: { en: 'Shivira 26-27', hi: 'शिविरा 26-27' },
  },
  {
    id: 'blogs',
    anchorId: 'section-blogs',
    number: '11',
    title: { en: 'Blog Posts & Scheme Guides', hi: 'ब्लॉग लेख, सरकारी योजनाएं व भर्ती पोर्टल' },
    subtitle: {
      en: '11 in-depth guides on OPS vs NPS/UPS, PMFBY, RSR 1951, Govt Jobs, 63% DA Arrear, MACP, RGHS & Income Tax',
      hi: 'OPS बनाम NPS/UPS, PMFBY, RSR 1951, सरकारी भर्ती, 63% डीए एरियर, MACP, RGHS व आयकर पर 11 विस्तृत गाइड',
    },
    shortLabel: { en: 'Guides & Schemes', hi: 'ब्लॉग व योजनाएं' },
  },
  {
    id: 'other',
    anchorId: 'section-other',
    number: '12',
    title: { en: 'Other Utilities & Rules', hi: 'अन्य उपयोगी सेवाएं व परीक्षा पोर्टल' },
    subtitle: {
      en: 'Krutidev 010 <-> Unicode converter, Client-side PDF Utility Suite (<100KB), RAS Syllabus/Tests & Service Helpers',
      hi: 'कृतिदेव 010 <-> यूनिकोड कन्वर्टर, PDF यूटिलिटी सूट (<100KB), RAS टेस्ट सीरीज़ व सेवा सहायक टूल्स',
    },
    shortLabel: { en: 'Krutidev & PDF', hi: 'कृतिदेव व PDF' },
  },
];

/**
 * Exact 67 Utilities across all 12 Sections (9 + 2 + 1 + 3 + 10 + 6 + 6 + 8 + 5 + 1 + 11 + 5 = 67)
 */
export const SUITE_TOOLS: SuiteToolItem[] = [
  // ================= SECTION 01: DA Arrear & Salary Arrear (9) =================
  {
    id: 'da-60-63',
    slug: 'da-arrear-calculator-60-to-63',
    sectionId: 'arrear',
    topRank: 1,
    format: 'CALC',
    engine: 'da-arrear',
    preset: 'da-60-63',
    title: { en: 'DA Arrear Calculator 60 to 63%', hi: 'डीए एरियर कैलकुलेटर 60% से 63%' },
    description: {
      en: 'Active FD Order 3% Dearness Allowance hike calculation, monthly cash/GPF breakup & printable bill copy.',
      hi: 'सक्रिय वित्त विभाग आदेश 3% महंगाई भत्ता वृद्धि गणना, मासिक नकद/GPF विवरण व प्रिंट योग्य बिल प्रति।',
    },
    keywords: ['da', '60 to 63', '63%', 'arrear', 'dearness allowance', 'fd order', 'डीए', 'एरियर'],
  },
  {
    id: 'da-58-60',
    slug: 'da-arrear-calculator-58-to-60',
    sectionId: 'arrear',
    topRank: 2,
    format: 'CALC',
    engine: 'da-arrear',
    preset: 'da-58-60',
    title: { en: 'DA Arrear Calculator 58 to 60%', hi: 'डीए एरियर कैलकुलेटर 58% से 60%' },
    description: {
      en: '2% DA arrear monthly breakup with GPF-2004 / GPF-SAB credit & cash payable calculation.',
      hi: '2% डीए एरियर का मासिक विवरण एवं GPF-2004 / GPF-SAB अंतरण व नकद भुगतान गणना।',
    },
    keywords: ['da', '58 to 60', '60%', 'arrear', 'gpf', 'डीए'],
  },
  {
    id: 'da-50-63-master',
    slug: 'da-arrear-sheet-50-to-63',
    sectionId: 'arrear',
    topRank: 3,
    format: 'CALC',
    engine: 'da-arrear',
    preset: 'da-50-63',
    title: { en: 'DA Arrear Calculation Sheet 50 to 63%', hi: 'मास्टर डीए एरियर गणना शीट (50% से 63%)' },
    description: {
      en: 'Master retroactive DA arrear progression table across 50%, 53%, 55%, 58%, 60% & 63% slabs.',
      hi: '50%, 53%, 55%, 58%, 60% व 63% सभी स्लैब्स की मास्टर पूर्वव्यापी डीए एरियर तालिका।',
    },
    keywords: ['master da', '50 to 63', 'retro', 'progression', 'sheet', 'डीए'],
  },
  {
    id: 'school-arrear-order-1',
    slug: 'school-salary-arrear-order-format-1',
    sectionId: 'arrear',
    format: 'ORDER',
    engine: 'da-arrear',
    preset: 'order-format-1',
    title: { en: 'School Salary Arrear Order (Format 1)', hi: 'विद्यालय वेतन एरियर स्वीकृति आदेश (प्रारूप-1)' },
    description: {
      en: 'Draft official DDO/PEEO sanction order for school salary arrears under Rajasthan Service Rules (RSR).',
      hi: 'राजस्थान सेवा नियम (RSR) के अंतर्गत विद्यालय वेतन एरियर का आधिकारिक डीडीओ/पीईईओ स्वीकृति आदेश।',
    },
    keywords: ['arrear order', 'format 1', 'rsr', 'ddo', 'sanction', 'वेतन एरियर आदेश'],
  },
  {
    id: 'school-arrear-order-2',
    slug: 'school-salary-arrear-order-format-2',
    sectionId: 'arrear',
    format: 'ORDER',
    engine: 'da-arrear',
    preset: 'order-format-2',
    title: { en: 'School Salary Arrear Order (Format 2)', hi: 'विद्यालय वेतन एरियर कार्यालय आदेश (प्रारूप-2)' },
    description: {
      en: 'Ready-to-print tabular school salary arrear sanction order with endorsement & treasury bill copy.',
      hi: 'पृष्ठांकन व कोषागार बिल प्रति सहित प्रिंट-तैयार सारणीबद्ध विद्यालय वेतन एरियर आदेश।',
    },
    keywords: ['arrear order', 'format 2', 'tabular', 'treasury', 'bill', 'वेतन एरियर'],
  },
  {
    id: 'salary-arrear-multimonth',
    slug: 'salary-arrear-calculator-multi-month',
    sectionId: 'arrear',
    format: 'CALC',
    engine: 'da-arrear',
    preset: 'multi-month',
    title: { en: 'Salary Arrear Calculator (Multi-Month)', hi: 'बहु-मासिक वेतन एरियर कैलकुलेटर' },
    description: {
      en: 'Month-by-month Due vs Drawn Basic Pay, DA, HRA, deductions (GPF/SI/RGHS) & net difference statement.',
      hi: 'माह-वार देय बनाम आहरित मूल वेतन, डीए, एचआरए, कटौतियाँ व शुद्ध एरियर अंतर विवरण।',
    },
    keywords: ['multi month', 'due drawn', 'salary arrear', 'hra', 'deductions', 'देय आहरित'],
  },
  {
    id: 'general-da-arrear',
    slug: 'general-da-arrear-calculator',
    sectionId: 'arrear',
    format: 'CALC',
    engine: 'da-arrear',
    preset: 'general-da',
    title: { en: 'General DA Arrear Calculator', hi: 'सामान्य डीए एरियर कैलकुलेटर (कस्टम दर)' },
    description: {
      en: 'Custom start/end DA % and custom month count across any fiscal period with instant Excel & PDF export.',
      hi: 'किसी भी वित्तीय अवधि हेतु मनचाही प्रारंभिक व संशोधित डीए दर पर त्वरित एरियर गणना।',
    },
    keywords: ['general da', 'custom da', 'arrear calculator', 'कस्टम डीए'],
  },
  {
    id: 'surrender-arrear-pl',
    slug: 'surrender-arrear-difference-15-day-pl',
    sectionId: 'arrear',
    format: 'CALC',
    engine: 'da-arrear',
    preset: 'pl-surrender-arrear',
    title: { en: 'Surrender Arrear Difference (15-Day PL)', hi: '15-दिवसीय पीएल समर्पण एरियर अंतर कैलकुलेटर' },
    description: {
      en: 'Calculate 15-day Privilege Leave (PL) surrender encashment arrear difference due to retroactive DA hike.',
      hi: 'पूर्वव्यापी डीए वृद्धि के कारण 15 दिन के उपार्जित अवकाश (PL) समर्पण का अंतर एरियर निकालें।',
    },
    keywords: ['surrender', '15 day pl', 'pl arrear', 'encashment', 'समर्पण एरियर'],
  },
  {
    id: 'ga55-income-tax',
    slug: 'ga-55-income-tax-calculation-form',
    sectionId: 'arrear',
    format: 'CALC',
    engine: 'da-arrear',
    preset: 'ga55-tax',
    title: { en: 'GA-55 Income Tax Calculation Form', hi: 'GA-55 आयकर गणना प्रपत्र (FY 2026-27)' },
    description: {
      en: '12-month GA-55 salary sheet with 80C, 80D, standard deduction & New vs Old Tax Regime comparison.',
      hi: '12-मासिक GA-55 वेतन विवरण, धारा 80C/80D, मानक कटौती एवं नई बनाम पुरानी कर व्यवस्था तुलना।',
    },
    keywords: ['ga-55', 'ga55', 'income tax', '80c', '80d', 'new regime', 'आयकर गणना'],
  },

  // ================= SECTION 02: Pay Fixation & MACP (2) =================
  {
    id: 'probation-confirmation-fitting',
    slug: 'pay-fixation-confirmation-probation-trainee',
    sectionId: 'fixation',
    topRank: 1,
    format: 'CALC',
    engine: 'fixation-orders',
    preset: 'probation-fixation',
    title: { en: 'Pay Fixation & Confirmation Fitting (Probation Trainee)', hi: 'परिवीक्षा स्थायीकरण व वेतन स्थिरीकरण (Probation)' },
    description: {
      en: '2-year Probation Trainee confirmation placement at Cell-1 of Level L-1 to L-24 with printable fitting order.',
      hi: '2 वर्ष परिवीक्षा पूर्ण होने पर पे-लेवल (L-1 से L-24) के सेल-1 पर स्थिरीकरण व स्थायीकरण आदेश।',
    },
    keywords: ['probation', 'confirmation', 'cell 1', 'fixation', 'परिवीक्षा', 'स्थिरीकरण'],
  },
  {
    id: 'macp-9-18-27',
    slug: 'macp-acp-9-18-27-pay-matrix-calculator',
    sectionId: 'fixation',
    topRank: 2,
    format: 'CALC',
    engine: 'fixation-orders',
    preset: 'macp-calculator',
    title: { en: 'MACP / ACP (9/18/27 Yrs) Pay Matrix Stage Calculator', hi: 'MACP / ACP (9/18/27 वर्ष) पे-मैट्रिक्स कैलकुलेटर' },
    description: {
      en: 'Step 1 cell down in current level then fix at equal/next higher cell in upgraded level (9/18/27 & 10/20/30 yrs).',
      hi: '9, 18, 27 एवं 10, 20, 30 वर्ष सेवा पर एक नोशनल वृद्धि के पश्चात उच्च स्तर में सटीक वेतन निर्धारण।',
    },
    keywords: ['macp', 'acp', '9 18 27', '10 20 30', 'pay fixation', 'upgradation', 'चयनित वेतनमान'],
  },

  // ================= SECTION 03: Annual Increment & Service Orders (1) =================
  {
    id: 'annual-increment-1-july',
    slug: 'annual-increment-order-generator-1st-july',
    sectionId: 'increment',
    topRank: 1,
    format: 'ORDER',
    engine: 'existing-workspace',
    preset: 'increment',
    existingWorkspaceId: 'increment',
    title: { en: 'Annual Increment Order Generator (1st July)', hi: 'वार्षिक वेतन वृद्धि आदेश जनरेटर (1 जुलाई)' },
    description: {
      en: '3% vertical Pay Matrix annual increment office order for staff with ≥6 months qualifying service.',
      hi: 'न्यूनतम 6 माह सेवा पूर्ण करने वाले कार्मिकों का 1 जुलाई 3% वार्षिक वेतन वृद्धि कार्यालय आदेश।',
    },
    keywords: ['increment', '1st july', '3%', 'annual increment', 'order', 'वार्षिक वेतन वृद्धि'],
  },

  // ================= SECTION 04: Government Office Orders & Circulars (3) =================
  {
    id: 'hra-sanction-order',
    slug: 'hra-sanction-office-order-generator',
    sectionId: 'orders',
    topRank: 1,
    format: 'ORDER',
    engine: 'fixation-orders',
    preset: 'hra-order',
    title: { en: 'HRA Sanction Office Order Generator', hi: 'HRA स्वीकृति कार्यालय आदेश जनरेटर' },
    description: {
      en: 'Generate official HRA sanction orders for Y-category (20%) & Z-category (10%) city classification updates.',
      hi: 'Y-श्रेणी (20%) एवं Z-श्रेणी (10%) शहर वर्गीकरण के अनुसार मकान किराया भत्ता स्वीकृति आदेश।',
    },
    keywords: ['hra', 'sanction order', 'y city', 'z city', '20%', '10%', 'मकान किराया भत्ता'],
  },
  {
    id: 'pl-surrender-order',
    slug: 'pl-surrender-sanction-office-order',
    sectionId: 'orders',
    topRank: 2,
    format: 'ORDER',
    engine: 'fixation-orders',
    preset: 'pl-order',
    title: { en: '15-Day PL Surrender Sanction Office Order', hi: '15-दिवसीय पीएल समर्पण स्वीकृति आदेश' },
    description: {
      en: 'Annual 15-day Privilege Leave (PL) surrender encashment office order with Basic + DA calculation.',
      hi: 'वार्षिक 15 दिवस उपार्जित अवकाश (PL) समर्पण एवं नकद भुगतान स्वीकृति कार्यालय आदेश।',
    },
    keywords: ['pl surrender', '15 day', 'encashment', 'privilege leave', 'office order', 'पीएल समर्पण'],
  },
  {
    id: 'superannuation-relieving-order',
    slug: 'superannuation-retirement-relieving-order',
    sectionId: 'orders',
    topRank: 3,
    format: 'ORDER',
    engine: 'fixation-orders',
    preset: 'retirement-order',
    title: { en: 'Superannuation, Retirement & Relieving Order', hi: 'अधिवार्षिकी सेवानिवृत्ति एवं कार्यमुक्ति आदेश' },
    description: {
      en: 'Official 60-year retirement & relieving office order with service history, charge handover & no-dues clauses.',
      hi: 'सेवा विवरण, चार्ज हस्तांतरण एवं अदेय (No-Dues) प्रमाण-पत्र सहित सेवानिवृत्ति कार्यमुक्ति आदेश।',
    },
    keywords: ['retirement', 'superannuation', 'relieving order', 'no dues', 'सेवानिवृत्ति', 'कार्यमुक्ति'],
  },

  // ================= SECTION 05: Excel Sheets, PDFs & Word Documents (10) =================
  {
    id: 'xlsx-da-60-63',
    slug: 'excel-da-arrear-60-to-63-xlsx',
    sectionId: 'documents',
    topRank: 1,
    format: 'XLSX',
    engine: 'docs-generator',
    preset: 'xlsx-da-60-63',
    title: { en: 'DA Arrear Calculation Excel Sheet (60% to 63%) [.XLSX]', hi: 'डीए एरियर गणना एक्सेल शीट (60% से 63%) [.XLSX]' },
    description: {
      en: 'Auto-formulated working .XLSX workbook for 60%→63% DA arrear bills across multiple staff members.',
      hi: 'स्टाफ़ के 60% से 63% डीए एरियर बिल हेतु फ़ॉर्मूला-युक्त .XLSX एक्सेल वर्कबुक डाउनलोड करें।',
    },
    keywords: ['excel', 'xlsx', 'da arrear', '60 to 63', 'workbook', 'एक्सेल'],
  },
  {
    id: 'xlsx-ga55-tax',
    slug: 'excel-ga-55-income-tax-fy-2026-27-xlsx',
    sectionId: 'documents',
    topRank: 2,
    format: 'XLSX',
    engine: 'docs-generator',
    preset: 'xlsx-ga55-tax',
    title: { en: 'GA-55 & Income Tax Master Excel Workbook FY 2026-27 [.XLSX]', hi: 'GA-55 व आयकर मास्टर एक्सेल वर्कबुक FY 2026-27 [.XLSX]' },
    description: {
      en: 'Complete 12-month GA-55 + New/Old Regime Income Tax computation workbook generated directly in browser.',
      hi: '12-मासिक GA-55 व नई/पुरानी आयकर गणना मास्टर .XLSX वर्कबुक तुरंत डाउनलोड करें।',
    },
    keywords: ['excel', 'xlsx', 'ga-55', 'income tax', '2026-27', 'आयकर'],
  },
  {
    id: 'xlsx-macp-fixation',
    slug: 'excel-macp-9-18-27-pay-fixation-xlsx',
    sectionId: 'documents',
    topRank: 3,
    format: 'XLSX',
    engine: 'docs-generator',
    preset: 'xlsx-macp-fixation',
    title: { en: 'MACP (9/18/27 Yrs) & Pay Fixation Automated Excel Sheet [.XLSX]', hi: 'MACP (9/18/27 वर्ष) व वेतन स्थिरीकरण एक्सेल शीट [.XLSX]' },
    description: {
      en: 'Downloadable .XLSX sheet with L-1 to L-24 Pay Matrix reference, probation fitting & MACP stage tables.',
      hi: 'L-1 से L-24 पे-मैट्रिक्स, परिवीक्षा फ़िटिंग व MACP गणना सहित स्वचालित .XLSX शीट।',
    },
    keywords: ['excel', 'xlsx', 'macp', 'fixation', '9 18 27', 'स्थिरीकरण'],
  },
  {
    id: 'xlsx-multimonth-surrender',
    slug: 'excel-multi-month-salary-surrender-arrear-xlsx',
    sectionId: 'documents',
    format: 'XLSX',
    engine: 'docs-generator',
    preset: 'xlsx-multimonth-surrender',
    title: { en: 'Multi-Month Salary & Surrender Arrear Excel Sheet [.XLSX]', hi: 'बहु-मासिक वेतन व समर्पण एरियर एक्सेल शीट [.XLSX]' },
    description: {
      en: 'Due/Drawn multi-month salary difference and 15-day PL surrender arrear Excel sheet generator.',
      hi: 'देय-आहरित बहु-मासिक वेतन अंतर एवं 15-दिवसीय पीएल समर्पण एरियर .XLSX शीट।',
    },
    keywords: ['excel', 'xlsx', 'salary arrear', 'surrender', 'due drawn'],
  },
  {
    id: 'pdf-pay-matrix-l1-l24',
    slug: 'pdf-rajasthan-7th-cpc-pay-matrix-l1-l24',
    sectionId: 'documents',
    format: 'PDF',
    engine: 'docs-generator',
    preset: 'pdf-pay-matrix',
    title: { en: 'Rajasthan 7th CPC Official Pay Matrix Table (L-1 to L-24) [.PDF]', hi: 'राजस्थान 7वां वेतन आयोग आधिकारिक पे-मैट्रिक्स (L-1 से L-24) [.PDF]' },
    description: {
      en: 'Printable A4 landscape Pay Matrix compendium covering all 24 Rajasthan Pay Levels with Grade Pay & probation pay.',
      hi: 'सभी 24 पे-लेवल, ग्रेड-पे एवं परिवीक्षा वेतन सहित प्रिंट योग्य A4 पे-मैट्रिक्स PDF।',
    },
    keywords: ['pdf', 'pay matrix', 'l1 to l24', '7th cpc', 'पे-मैट्रिक्स'],
  },
  {
    id: 'pdf-macp-checklist',
    slug: 'pdf-macp-acp-application-ddo-checklist',
    sectionId: 'documents',
    format: 'PDF',
    engine: 'docs-generator',
    preset: 'pdf-macp-checklist',
    title: { en: 'MACP / ACP Application & DDO Verification Check-List [.PDF]', hi: 'MACP / ACP आवेदन एवं डीडीओ सत्यापन चेक-लिस्ट [.PDF]' },
    description: {
      en: 'Official 14-point DDO / PEEO document checklist & employee application proforma for 9/18/27 year ACP/MACP.',
      hi: '9/18/27 वर्षीय ACP/MACP हेतु 14-बिंदु डीडीओ/पीईईओ सत्यापन चेक-लिस्ट व आवेदन प्रपत्र PDF।',
    },
    keywords: ['pdf', 'macp', 'acp', 'checklist', 'ddo', 'प्रपत्र'],
  },
  {
    id: 'pdf-statutory-slabs',
    slug: 'pdf-rghs-gpf-si-gpa-deduction-slabs-compendium',
    sectionId: 'documents',
    format: 'PDF',
    engine: 'docs-generator',
    preset: 'pdf-statutory-slabs',
    title: { en: 'RGHS, GPF, SI & GPA Statutory Deduction Slabs Compendium [.PDF]', hi: 'RGHS, GPF, SI व GPA वैधानिक कटौती स्लैब संग्रह [.PDF]' },
    description: {
      en: 'Single-page office wall chart PDF of current Rajasthan RGHS, GPF, SI & GIS/GPA deduction slabs.',
      hi: 'राजस्थान कर्मचारियों की RGHS, GPF, SI व GIS/GPA वर्तमान कटौती दरों का कार्यालय चार्ट PDF।',
    },
    keywords: ['pdf', 'rghs', 'gpf', 'si', 'gpa', 'slabs', 'कटौती'],
  },
  {
    id: 'docx-probation-confirmation',
    slug: 'docx-probation-confirmation-pay-fixation-proposal',
    sectionId: 'documents',
    format: 'DOCX',
    engine: 'docs-generator',
    preset: 'docx-probation-proposal',
    title: { en: 'Probation Confirmation & Pay Fixation Proposal Format [.DOCX]', hi: 'परिवीक्षा स्थायीकरण व वेतन स्थिरीकरण प्रस्ताव प्रारूप [.DOCX]' },
    description: {
      en: 'Editable Word document template for 2-year probation confirmation proposal, satisfactory service certificate & Cell-1 fixation.',
      hi: '2-वर्ष परिवीक्षा संतोषजनक सेवा प्रमाण-पत्र एवं सेल-1 स्थिरीकरण प्रस्ताव का संपादन योग्य Word प्रारूप।',
    },
    keywords: ['docx', 'word', 'probation', 'confirmation', 'proposal', 'प्रस्ताव'],
  },
  {
    id: 'docx-ddo-orders-pack',
    slug: 'docx-ddo-sanction-increment-relieving-templates',
    sectionId: 'documents',
    format: 'DOCX',
    engine: 'docs-generator',
    preset: 'docx-ddo-orders',
    title: { en: 'DDO Sanction, Increment & Relieving Office Order Templates [.DOCX]', hi: 'डीडीओ स्वीकृति, वेतन वृद्धि व कार्यमुक्ति आदेश टेम्पलेट [.DOCX]' },
    description: {
      en: 'Ready-to-edit Word bundle containing HRA sanction, 1st July increment, PL surrender & relieving office orders.',
      hi: 'HRA, 1 जुलाई वेतन वृद्धि, पीएल समर्पण व कार्यमुक्ति आदेशों का संपादन योग्य Word पैक।',
    },
    keywords: ['docx', 'word', 'ddo', 'increment', 'relieving', 'templates'],
  },
  {
    id: 'docx-leave-option-noc',
    slug: 'docx-employee-leave-option-form-noc-formats',
    sectionId: 'documents',
    format: 'DOCX',
    engine: 'docs-generator',
    preset: 'docx-leave-noc',
    title: { en: 'Employee Leave Application, Option Form & NOC Formats [.DOCX]', hi: 'कार्मिक अवकाश प्रार्थना-पत्र, विकल्प प्रपत्र व NOC प्रारूप [.DOCX]' },
    description: {
      en: 'Editable Word templates for CL/PL/CCL leave, pay fixation option form, and passport/exam/higher study NOC.',
      hi: 'CL/PL/CCL अवकाश, वेतन स्थिरीकरण विकल्प प्रपत्र एवं परीक्षा/उच्च अध्ययन NOC के Word प्रारूप।',
    },
    keywords: ['docx', 'word', 'leave', 'option form', 'noc', 'प्रार्थना-पत्र'],
  },

  // ================= SECTION 06: Sansthapan & Deductions (6) =================
  {
    id: 'slab-rghs',
    slug: 'rghs-subscription-slabs-rajasthan',
    sectionId: 'deductions',
    topRank: 1,
    format: 'SLAB',
    engine: 'slabs-salary',
    preset: 'slab-rghs',
    title: { en: 'RGHS Subscription Slabs', hi: 'RGHS मासिक अंशदान स्लैब' },
    description: {
      en: 'Official monthly RGHS deduction slabs (₹220, ₹330, ₹440, ₹875) by Basic Pay with instant lookup.',
      hi: 'मूल वेतन के अनुसार आधिकारिक RGHS मासिक कटौती स्लैब (₹220, ₹330, ₹440, ₹875)।',
    },
    keywords: ['rghs', 'slab', '220', '330', '440', '875', 'आरजीएचएस'],
  },
  {
    id: 'slab-gpf',
    slug: 'gpf-deduction-slabs-rajasthan',
    sectionId: 'deductions',
    topRank: 2,
    format: 'SLAB',
    engine: 'slabs-salary',
    preset: 'slab-gpf',
    title: { en: 'GPF Deduction Slabs', hi: 'GPF (सामान्य प्रावधायी निधि) कटौती स्लैब' },
    description: {
      en: 'Minimum mandatory GPF / GPF-2004 monthly deduction slabs starting from ₹1,450 up to ₹4,800+.',
      hi: '₹1,450 से प्रारंभ होकर ₹4,800+ तक की न्यूनतम अनिवार्य GPF / GPF-2004 मासिक कटौती तालिका।',
    },
    keywords: ['gpf', 'gpf-2004', 'deduction', 'slab', '1450', 'जीपीएफ'],
  },
  {
    id: 'slab-gpf-probation',
    slug: 'gpf-probation-trainee-rules',
    sectionId: 'deductions',
    topRank: 3,
    format: 'SLAB',
    engine: 'slabs-salary',
    preset: 'slab-gpf-probation',
    title: { en: 'GPF Probation / Trainee Rules', hi: 'परिवीक्षाधीन कार्मिक GPF कटौती नियम' },
    description: {
      en: 'OPS GPF-SAB deduction slabs and rules applicable during 2-year probation trainee fixed remuneration.',
      hi: '2-वर्ष परिवीक्षा काल में नियत पारिश्रमिक पर लागू OPS GPF-SAB कटौती स्लैब व नियम।',
    },
    keywords: ['gpf probation', 'trainee', 'gpf-sab', 'ops', 'परिवीक्षा जीपीएफ'],
  },
  {
    id: 'slab-si',
    slug: 'state-insurance-si-premium-slabs',
    sectionId: 'deductions',
    format: 'SLAB',
    engine: 'slabs-salary',
    preset: 'slab-si',
    title: { en: 'State Insurance (SI) Premium Slabs', hi: 'राज्य बीमा (SI) मासिक प्रीमियम स्लैब' },
    description: {
      en: '₹800, ₹1,200, ₹2,200, ₹3,000 & ₹5,000 standard SI slabs plus March 2-stage enhancement up to ₹7,000.',
      hi: '₹800 से ₹5,000 मानक राज्य बीमा स्लैब एवं मार्च माह में ₹7,000 तक की अतिरिक्त बढ़ोतरी विकल्प।',
    },
    keywords: ['si', 'state insurance', 'sipf', 'march', '7000', 'राज्य बीमा'],
  },
  {
    id: 'slab-gis-gpa',
    slug: 'gis-gpa-accident-insurance-table',
    sectionId: 'deductions',
    format: 'SLAB',
    engine: 'slabs-salary',
    preset: 'slab-gpa',
    title: { en: 'GIS / GPA Accident Insurance Table', hi: 'GIS / GPA सामूहिक दुर्घटना बीमा तालिका' },
    description: {
      en: 'Annual April GPA deduction options (₹350 / ₹700 / ₹1,400 / ₹2,100) and ₹5L–₹30L accidental insurance cover.',
      hi: 'अप्रैल वेतन से वार्षिक GPA कटौती विकल्प (₹350 / ₹700 / ₹1400 / ₹2100) एवं ₹5–30 लाख बीमा कवर।',
    },
    keywords: ['gis', 'gpa', 'accident insurance', 'april', '350', '700', '1400', '2100', 'दुर्घटना बीमा'],
  },
  {
    id: 'pay-matrix-l1-l24',
    slug: '7th-cpc-pay-matrix-table-l1-to-l24',
    sectionId: 'deductions',
    format: 'SLAB',
    engine: 'slabs-salary',
    preset: 'pay-matrix-full',
    title: { en: '7th CPC Pay Matrix Table (L-1 to L-24)', hi: '7वां वेतन आयोग पे-मैट्रिक्स तालिका (L-1 से L-24)' },
    description: {
      en: 'Interactive searchable Rajasthan 7th CPC Pay Matrix for all 24 Pay Levels (L-1 to L-24) with 40 vertical cells.',
      hi: 'राजस्थान 7वें वेतन आयोग के सभी 24 पे-लेवल (L-1 से L-24) व 40 सेल्स की इंटरैक्टिव तालिका।',
    },
    keywords: ['pay matrix', 'l1', 'l24', '7th cpc', 'cells', 'grade pay', 'पे-मैट्रिक्स'],
  },

  // ================= SECTION 07: Salary & Pay Reference (6) =================
  {
    id: 'live-salary-calc',
    slug: 'rajasthan-govt-employee-salary-calculator',
    sectionId: 'salary-ref',
    topRank: 1,
    format: 'CALC',
    engine: 'slabs-salary',
    preset: 'live-salary',
    title: { en: 'Rajasthan Govt Employee Salary Calculator', hi: 'राजस्थान राजकीय कर्मचारी वेतन कैलकुलेटर' },
    description: {
      en: 'Instant Gross & Net In-Hand Salary with DA 60%/63%, HRA 20%/10% (or 18%/9%), auto RGHS, GPF & SI slabs.',
      hi: 'DA 60%/63%, HRA 20%/10%, स्वतः RGHS, GPF व SI कटौती सहित सकल एवं शुद्ध वेतन गणना।',
    },
    keywords: ['salary calculator', 'net salary', '63% da', 'hra', 'in hand', 'वेतन कैलकुलेटर'],
  },
  {
    id: 'eighth-cpc-suite-calc',
    slug: '8th-pay-commission-salary-pension-calculator',
    sectionId: 'salary-ref',
    topRank: 2,
    format: 'CALC',
    engine: 'slabs-salary',
    preset: 'eighth-cpc-quick',
    title: { en: '8th Pay Commission Calculator', hi: '8वां वेतन आयोग वेतन व पेंशन कैलकुलेटर' },
    description: {
      en: 'Projected 8th CPC Basic Pay, Net Salary & 50% OPS Pension estimator across 1.92x to 2.86x fitment factors.',
      hi: '1.92x से 2.86x फ़िटमेंट फ़ैक्टर पर संभावित 8वां वेतन आयोग मूल वेतन व 50% पेंशन अनुमान।',
    },
    keywords: ['8th pay', '8th cpc', 'fitment factor', '1.92', '2.86', 'pension', '8वां वेतन आयोग'],
  },
  {
    id: 'departments-posts-dir',
    slug: 'rajasthan-departments-posts-pay-level-directory',
    sectionId: 'salary-ref',
    topRank: 3,
    format: 'PORTAL',
    engine: 'slabs-salary',
    preset: 'departments-directory',
    title: { en: 'Departments & Posts Directory', hi: 'राजस्थान विभाग एवं पद पे-लेवल निर्देशिका' },
    description: {
      en: 'Searchable Rajasthan state departments, school/education cadres & designations mapped to Pay Levels L-1 to L-24.',
      hi: 'राजस्थान के प्रमुख विभागों, शिक्षा संवर्ग व पदों का पे-लेवल (L-1 से L-24) व ग्रेड-पे विवरण।',
    },
    keywords: ['departments', 'posts', 'designation', 'pay level', 'cadre', 'विभाग निर्देशिका'],
  },
  {
    id: 'probation-fixed-remuneration',
    slug: 'fixed-remuneration-probation-trainee-l1-l24',
    sectionId: 'salary-ref',
    format: 'SLAB',
    engine: 'slabs-salary',
    preset: 'probation-remuneration',
    title: { en: 'Fixed Remuneration (Probation Trainee)', hi: 'नियत पारिश्रमिक तालिका (परिवीक्षाधीन कार्मिक)' },
    description: {
      en: 'Complete 2-year probation trainee fixed monthly pay, GPF/RGHS net in-hand chart across L-1 to L-24.',
      hi: 'L-1 से L-24 तक 2-वर्ष परिवीक्षा काल का नियत पारिश्रमिक एवं GPF/RGHS पश्चात शुद्ध वेतन चार्ट।',
    },
    keywords: ['probation', 'fixed pay', 'remuneration', '2 year', 'नियत पारिश्रमिक'],
  },
  {
    id: 'slabs-deductions-summary',
    slug: 'slabs-deductions-summary-guide',
    sectionId: 'salary-ref',
    format: 'GUIDE',
    engine: 'slabs-salary',
    preset: 'slabs-summary',
    title: { en: 'Slabs & Deductions Summary Guide', hi: 'समस्त कटौती स्लैब त्वरित संदर्भ गाइड' },
    description: {
      en: 'Side-by-side interactive lookup of RGHS, GPF, SI, GIS/GPA & HRA rates for any selected Basic Pay.',
      hi: 'किसी भी मूल वेतन हेतु RGHS, GPF, SI, GPA व HRA की एकीकृत त्वरित जाँच तालिका।',
    },
    keywords: ['summary guide', 'deductions', 'all slabs', 'quick lookup'],
  },
  {
    id: 'probation-gpf-guide',
    slug: 'probation-trainee-gpf-contribution-guide',
    sectionId: 'salary-ref',
    format: 'GUIDE',
    engine: 'slabs-salary',
    preset: 'probation-gpf-guide',
    title: { en: 'Probation Trainee GPF Contribution Guide', hi: 'परिवीक्षा कार्मिक GPF अंशदान एवं पासबुक गाइड' },
    description: {
      en: 'Rules for GPF-SAB deduction during probation, SIPF portal ledger check & post-confirmation regular GPF shift.',
      hi: 'परिवीक्षा में GPF-SAB कटौती, SIPF पोर्टल लेज़र सत्यापन व स्थायीकरण बाद नियमित GPF नियम।',
    },
    keywords: ['probation gpf', 'sipf', 'gpf-sab', 'ops', 'जीपीएफ गाइड'],
  },

  // ================= SECTION 08: Salary Audit Tools (8) =================
  {
    id: 'audit-ga55',
    slug: 'salary-audit-ga-55',
    sectionId: 'audit',
    topRank: 1,
    format: 'AUDIT',
    engine: 'audit',
    preset: 'audit-ga55',
    title: { en: 'Salary Audit – GA-55', hi: 'वेतन ऑडिट – GA-55 वार्षिक जाँच' },
    description: {
      en: 'Detect Basic, DA, HRA, RGHS, GPF, SI & GPA discrepancies in annual GA-55 salary records automatically.',
      hi: 'वार्षिक GA-55 वेतन विवरण में मूल वेतन, DA, HRA, RGHS, GPF, SI व GPA त्रुटियों की स्वतः जाँच।',
    },
    keywords: ['audit', 'ga-55', 'mismatch', 'salary audit', 'ऑडिट'],
  },
  {
    id: 'audit-ifms-innersheet',
    slug: 'ifms-innersheet-audit',
    sectionId: 'audit',
    topRank: 2,
    format: 'AUDIT',
    engine: 'audit',
    preset: 'audit-innersheet',
    title: { en: 'IFMS Innersheet Audit', hi: 'IFMS 3.0 इनरशीट वेतन बिल ऑडिट' },
    description: {
      en: 'DDO pre-submission audit for IFMS 3.0 monthly salary innersheet rows against Rajasthan statutory rules.',
      hi: 'बिल लॉक करने से पूर्व IFMS 3.0 मासिक वेतन इनरशीट का वैधानिक नियमों से मिलान।',
    },
    keywords: ['ifms', 'innersheet', 'audit', 'ddo', 'bill verification', 'इनरशीट'],
  },
  {
    id: 'audit-ifms-payslip',
    slug: 'ifms-payslip-audit',
    sectionId: 'audit',
    topRank: 3,
    format: 'AUDIT',
    engine: 'audit',
    preset: 'audit-payslip',
    title: { en: 'IFMS Payslip Audit', hi: 'IFMS 3.0 व्यक्तिगत पे-स्लिप ऑडिट' },
    description: {
      en: 'Enter your monthly IFMS 3.0 payslip figures to flag any under/over payment in DA, HRA or deductions.',
      hi: 'अपनी मासिक IFMS 3.0 पे-स्लिप प्रविष्ट कर DA, HRA व कटौतियों की विसंगति तुरंत पकड़ें।',
    },
    keywords: ['payslip', 'ifms', 'audit', 'salary check', 'पे-स्लिप'],
  },
  {
    id: 'audit-rghs',
    slug: 'rghs-subscription-audit',
    sectionId: 'audit',
    format: 'AUDIT',
    engine: 'audit',
    preset: 'audit-rghs',
    title: { en: 'RGHS Subscription (Audit)', hi: 'RGHS अंशदान ऑडिट जाँच' },
    description: {
      en: 'Verify if actual monthly RGHS deduction matches statutory Basic Pay slab (₹220 / ₹330 / ₹440 / ₹875).',
      hi: 'जांचें कि वास्तविक RGHS कटौती मूल वेतन स्लैब (₹220/₹330/₹440/₹875) के अनुरूप है या नहीं।',
    },
    keywords: ['rghs audit', 'subscription', '220', '330', '440', '875'],
  },
  {
    id: 'audit-gpf',
    slug: 'gpf-deduction-audit',
    sectionId: 'audit',
    format: 'AUDIT',
    engine: 'audit',
    preset: 'audit-gpf',
    title: { en: 'GPF Deduction (Audit)', hi: 'GPF न्यूनतम कटौती ऑडिट जाँच' },
    description: {
      en: 'Check whether monthly GPF / GPF-2004 deduction satisfies minimum slab requirement for your Basic Pay.',
      hi: 'मूल वेतन के अनुसार न्यूनतम अनिवार्य GPF / GPF-2004 कटौती का सत्यापन करें।',
    },
    keywords: ['gpf audit', 'minimum gpf', 'gpf-2004'],
  },
  {
    id: 'audit-gpf-probation',
    slug: 'gpf-probation-audit',
    sectionId: 'audit',
    format: 'AUDIT',
    engine: 'audit',
    preset: 'audit-gpf-probation',
    title: { en: 'GPF Probation Audit', hi: 'परिवीक्षा GPF-SAB ऑडिट जाँच' },
    description: {
      en: 'Audit 2-year probation trainee GPF-SAB deduction against Level fixed remuneration.',
      hi: '2-वर्ष परिवीक्षा काल में नियत पारिश्रमिक के विरुद्ध GPF-SAB कटौती का ऑडिट।',
    },
    keywords: ['gpf probation audit', 'trainee audit', 'gpf-sab'],
  },
  {
    id: 'audit-si-march',
    slug: 'si-premium-march-slab-audit',
    sectionId: 'audit',
    format: 'AUDIT',
    engine: 'audit',
    preset: 'audit-si',
    title: { en: 'SI Premium (Audit)', hi: 'राज्य बीमा (SI) मार्च स्लैब ऑडिट' },
    description: {
      en: 'Audit State Insurance monthly deduction & verify mandatory March slab revision / further contract enhancement.',
      hi: 'मार्च माह में अनिवार्य राज्य बीमा (SI) स्लैब संशोधन व अधिकतम बढ़ोतरी की जाँच करें।',
    },
    keywords: ['si audit', 'march slab', 'state insurance', 'sipf', 'मार्च स्लैब'],
  },
  {
    id: 'audit-gis-gpa-april',
    slug: 'gis-gpa-april-deduction-audit',
    sectionId: 'audit',
    format: 'AUDIT',
    engine: 'audit',
    preset: 'audit-gpa',
    title: { en: 'GIS / GPA (Audit)', hi: 'GIS / GPA अप्रैल वार्षिक कटौती ऑडिट' },
    description: {
      en: 'Verify April salary annual GPA deduction (₹350 / ₹700 / ₹1,400 / ₹2,100) and proposal compliance.',
      hi: 'अप्रैल वेतन बिल में वार्षिक GPA कटौती (₹350/₹700/₹1400/₹2100) व प्रपोज़ल मिलान जाँच।',
    },
    keywords: ['gpa audit', 'gis audit', 'april', '350', '700', '1400', '2100'],
  },

  // ================= SECTION 09: School Utilities (5) =================
  {
    id: 'school-ga55-vetan',
    slug: 'ga-55-to-vetan-draw-income-tax-form',
    sectionId: 'school',
    topRank: 1,
    format: 'CALC',
    engine: 'da-arrear',
    preset: 'ga55-tax',
    title: { en: 'GA-55 to Vetan Draw – आयकर गणना प्रपत्र', hi: 'GA-55 से वेतन ड्रॉ – आयकर गणना प्रपत्र' },
    description: {
      en: 'Convert monthly school Vetan Draw / GA-55 totals into printable FY 2026-27 Income Tax statement.',
      hi: 'विद्यालय वेतन ड्रॉ व GA-55 से सीधे प्रिंट योग्य FY 2026-27 आयकर गणना प्रपत्र बनाएं।',
    },
    keywords: ['vetan draw', 'ga-55', 'income tax', 'school tax', 'वेतन ड्रॉ'],
  },
  {
    id: 'school-seating-gen',
    slug: 'school-exam-seating-arrangement-generator',
    sectionId: 'school',
    topRank: 2,
    format: 'TOOL',
    engine: 'existing-workspace',
    preset: 'exam-board-seating',
    existingWorkspaceId: 'exam-board-seating',
    title: { en: 'Seating Arrangement Generator', hi: 'परीक्षा बैठक व्यवस्था जनरेटर' },
    description: {
      en: 'Exam roll number room-wise slips, zig-zag seating grid & printable room door notice charts.',
      hi: 'रोल नंबर कक्ष-वार पर्चियां, ज़िग-ज़ैग बैठक चार्ट एवं परीक्षा कक्ष द्वार नोटिस PDF।',
    },
    keywords: ['seating arrangement', 'exam', 'roll number', 'room chart', 'बैठक व्यवस्था'],
  },
  {
    id: 'school-sna-tracker',
    slug: 'sna-single-nodal-account-tracker',
    sectionId: 'school',
    topRank: 3,
    format: 'TOOL',
    engine: 'school-tools',
    preset: 'sna-tracker',
    title: { en: 'SNA (Single Nodal Account) Tracker', hi: 'SNA (सिंगल नोडल अकाउंट) समग्र शिक्षा ट्रैकर' },
    description: {
      en: 'Track Samagra Shiksha composite school grants, component limits, PFMS/SNA vouchers & utilization balance.',
      hi: 'समग्र शिक्षा कंपोजिट ग्रांट, घटकवार सीमा, वाउचर व्यय एवं उपयोगिता प्रमाण-पत्र (UC) ट्रैकर।',
    },
    keywords: ['sna', 'single nodal account', 'samagra shiksha', 'grant', 'pfms', 'समग्र शिक्षा'],
  },
  {
    id: 'school-timetable-1',
    slug: 'school-timetable-generator-shivira',
    sectionId: 'school',
    format: 'TOOL',
    engine: 'existing-workspace',
    preset: 'timetable',
    existingWorkspaceId: 'timetable',
    title: { en: 'School Timetable Generator', hi: 'विद्यालय समय-सारणी जनरेटर (शिविरा नियम)' },
    description: {
      en: 'Clash-free teacher-wise, class-wise & school-wise timetable under Rajasthan Shivira hard-subject-first rules.',
      hi: 'राजस्थान शिविरा नियमों (कठिन विषय पहले, कक्षाध्यापक प्रथम कालांश) पर स्वचालित समय-सारणी।',
    },
    keywords: ['timetable', 'shivira', 'school schedule', 'समय-सारणी'],
  },
  {
    id: 'school-timetable-2-adv',
    slug: 'school-timetable-2-advanced-multi-faculty',
    sectionId: 'school',
    format: 'TOOL',
    engine: 'school-tools',
    preset: 'timetable-advanced',
    title: { en: 'School Timetable 2 (Advanced)', hi: 'विद्यालय समय-सारणी 2 (उच्च माध्यमिक बहु-संकाय)' },
    description: {
      en: 'Multi-faculty Secondary & Senior Secondary (Arts, Science, Commerce + Labs) clash-free timetable builder.',
      hi: 'उच्च माध्यमिक विद्यालयों (कला, विज्ञान, वाणिज्य व प्रैक्टिकल लैब) हेतु उन्नत समय-सारणी मेकर।',
    },
    keywords: ['timetable 2', 'advanced timetable', 'science arts commerce', 'senior secondary', 'बहु-संकाय'],
  },

  // ================= SECTION 10: Shivira Panchang (1) =================
  {
    id: 'shivira-panchang-2627',
    slug: 'shivira-panchang-academic-calendar-2026-27',
    sectionId: 'shivira',
    topRank: 1,
    format: 'PORTAL',
    engine: 'shivira-2627',
    preset: 'shivira-portal',
    title: { en: 'Shivira Panchang (Academic Calendar Portal)', hi: 'शिविरा पंचांग 2026–27 (माहवार शैक्षणिक पोर्टल)' },
    description: {
      en: 'Interactive 12-month calendar (July 2026–June 2027) with Summer/Winter timings, holidays, exams, No-Bag Day & SD tasks.',
      hi: 'जुलाई 2026 से जून 2027 तक सभी 12 माह का कार्यदिवस, ग्रीष्म/शीतकालीन समय, अवकाश व नो-बैग डे पोर्टल।',
    },
    keywords: ['shivira', 'panchang', '2026-27', 'calendar', 'holidays', 'no bag day', 'शिविरा पंचांग'],
  },

  // ================= SECTION 11: Blog Posts & Scheme Guides (11) =================
  {
    id: 'guide-ops-nps-ups',
    slug: 'rajasthan-pension-scheme-ops-vs-nps-ups-guide',
    sectionId: 'blogs',
    topRank: 1,
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'ops-nps-ups',
    title: { en: 'Rajasthan Pension Scheme (OPS vs NPS / UPS) Guide', hi: 'राजस्थान पेंशन योजना (OPS बनाम NPS / UPS) संपूर्ण गाइड' },
    description: {
      en: 'Detailed comparison of Rajasthan Old Pension Scheme (OPS), NPS corpus rules, Unified Pension Scheme & GPF-2004.',
      hi: 'राजस्थान पुरानी पेंशन योजना (OPS), NPS एवं UPS की पात्रता, 50% पेंशन गणना व GPF-2004 तुलना।',
    },
    keywords: ['ops', 'nps', 'ups', 'pension', 'rajasthan pension', 'पेंशन योजना'],
  },
  {
    id: 'guide-pmfby',
    slug: 'pm-fasal-bima-yojana-pmfby-portal-guidelines',
    sectionId: 'blogs',
    topRank: 2,
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'pmfby',
    title: { en: 'PM Fasal Bima Yojana (PMFBY) Portal & Guidelines', hi: 'प्रधानमंत्री फसल बीमा योजना (PMFBY) पोर्टल व दिशा-निर्देश' },
    description: {
      en: 'Kharif/Rabi premium rates (2% / 1.5% / 5%), claim intimation within 72 hours & official Rajasthan crop insurance links.',
      hi: 'खरीफ/रबी प्रीमियम दरें (2%/1.5%/5%), 72 घंटे में फसल खराबा सूचना व आधिकारिक क्लेम प्रक्रिया।',
    },
    keywords: ['pmfby', 'fasal bima', 'crop insurance', 'kharif', 'rabi', 'फसल बीमा'],
  },
  {
    id: 'guide-rsr-1951',
    slug: 'rajasthan-service-rules-rsr-1951-guide',
    sectionId: 'blogs',
    topRank: 3,
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'rsr-1951',
    title: { en: 'Rajasthan Service Rules (RSR) 1951 Guide & Compendium', hi: 'राजस्थान सेवा नियम (RSR) 1951 संपूर्ण संदर्भ गाइड' },
    description: {
      en: 'Key RSR rules on probation, joining time, CL/PL/HPL/CCL/Maternity leave, lien, foreign service & superannuation.',
      hi: 'परिवीक्षा, कार्यग्रहण काल, CL/PL/HPL/CCL/मातृत्व अवकाश, लियन व सेवानिवृत्ति संबंधी प्रमुख RSR नियम।',
    },
    keywords: ['rsr', '1951', 'service rules', 'leave rules', 'ccl', 'pl', 'राजस्थान सेवा नियम'],
  },
  {
    id: 'guide-raj-jobs',
    slug: 'rajasthan-latest-govt-jobs-vacancies-portal',
    sectionId: 'blogs',
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'raj-jobs',
    title: { en: 'Rajasthan Latest Govt Jobs & Vacancies Portal', hi: 'राजस्थान नवीनतम सरकारी भर्तियाँ एवं परीक्षा पोर्टल' },
    description: {
      en: 'Direct verified links & exam calendar overview for RPSC (RAS, 1st/2nd Grade), RSSB (REET, LDC, Patwari) & Education recruitments.',
      hi: 'RPSC (RAS, ग्रेड-1/2), RSSB (REET, LDC, पटवारी) व शिक्षा विभाग भर्तियों के आधिकारिक लिंक व कैलेंडर।',
    },
    keywords: ['jobs', 'vacancies', 'rpsc', 'rssb', 'reet', 'bharti', 'सरकारी भर्ती'],
  },
  {
    id: 'guide-ops-gpf-rules',
    slug: 'ops-gpf-deduction-advance-withdrawal-rules',
    sectionId: 'blogs',
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'ops-gpf-rules',
    title: { en: 'OPS GPF Deduction & Advance Withdrawal Rules', hi: 'OPS GPF कटौती एवं अस्थायी/स्थायी आहरण नियम' },
    description: {
      en: 'GPF interest rate, temporary advance vs part-final withdrawal eligibility on SIPF New portal & DDO approval steps.',
      hi: 'GPF ब्याज दर, SIPF पोर्टल पर अस्थायी अग्रिम व आंशिक अंतिम आहरण पात्रता व डीडीओ स्वीकृति।',
    },
    keywords: ['ops gpf', 'withdrawal', 'advance', 'sipf', 'interest', 'जीपीएफ आहरण'],
  },
  {
    id: 'guide-63-da-arrear',
    slug: '63-percent-da-arrear-calculation-bill-guide',
    sectionId: 'blogs',
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'da-63-guide',
    title: { en: '63% DA Arrear Calculation & Bill Submission Guide', hi: '63% डीए एरियर गणना एवं IFMS 3.0 बिल प्रक्रिया गाइड' },
    description: {
      en: 'Step-by-step DDO guide for 60%→63% DA arrear bill generation on IFMS 3.0, GPF-2004 credit & treasury e-Sign.',
      hi: 'IFMS 3.0 पर 60%→63% डीए एरियर बिल तैयार करने, GPF-2004 समायोजन व कोषागार ई-साइन की विधि।',
    },
    keywords: ['63% da', 'arrear bill', 'ifms 3.0', 'ddo', 'डीए बिल'],
  },
  {
    id: 'guide-probation-rules',
    slug: '2-year-probation-confirmation-pay-fitting-rules',
    sectionId: 'blogs',
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'probation-rules-guide',
    title: { en: '2-Year Probation Confirmation & Pay Fitting Rules', hi: '2-वर्ष परिवीक्षा स्थायीकरण व वेतन फ़िटिंग नियम गाइड' },
    description: {
      en: 'Complete rules for leave limits (30 days EOL impact), police/character verification, Cell-1 fixation & arrears.',
      hi: 'परिवीक्षा में अवकाश सीमा (30 दिन EOL प्रभाव), स्थायीकरण प्रस्ताव, सेल-1 स्थिरीकरण व एरियर नियम।',
    },
    keywords: ['probation rules', '2 year', 'confirmation', 'eol', 'cell 1', 'परिवीक्षा नियम'],
  },
  {
    id: 'guide-macp-rules',
    slug: 'macp-9-18-27-years-financial-upgradation-guide',
    sectionId: 'blogs',
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'macp-rules-guide',
    title: { en: 'MACP 9, 18, 27 Years Financial Upgradation Guide', hi: 'MACP 9, 18, 27 वर्षीय वित्तीय उन्नयन संपूर्ण गाइड' },
    description: {
      en: 'Rajasthan FD MACP/ACP eligibility, APAR grading requirements, notional increment fixation & option date strategy.',
      hi: '9/18/27 व 10/20/30 वर्ष MACP पात्रता, APAR ग्रेडिंग, नोशनल इंक्रीमेंट व विकल्प तिथि रणनीति।',
    },
    keywords: ['macp guide', '9 18 27', 'acp', 'apar', 'financial upgradation'],
  },
  {
    id: 'guide-rghs-opd-ipd',
    slug: 'rghs-opd-ipd-limits-empanelled-hospitals-guide',
    sectionId: 'blogs',
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'rghs-guide',
    title: { en: 'RGHS OPD & IPD Limits & Empanelled Hospitals Guide', hi: 'RGHS OPD/IPD सीमा एवं अनुबंधित अस्पताल गाइड' },
    description: {
      en: 'Cashless IPD coverage, annual OPD pharmacy wallet limit, TID generation & Jan Aadhaar family member mapping.',
      hi: 'कैशलेस IPD सुविधा, वार्षिक OPD दवा सीमा, TID जनरेशन व जन-आधार परिवार सदस्य मैपिंग।',
    },
    keywords: ['rghs', 'opd', 'ipd', 'hospital', 'tid', 'cashless', 'आरजीएचएस'],
  },
  {
    id: 'guide-income-tax-2627',
    slug: 'income-tax-fy-2026-27-new-vs-old-regime-guide',
    sectionId: 'blogs',
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'income-tax-2627',
    title: { en: 'Income Tax FY 2026-27: New vs Old Regime Guide', hi: 'आयकर FY 2026-27: नई बनाम पुरानी कर व्यवस्था गाइड' },
    description: {
      en: 'Updated FY 2026-27 (AY 2027-28) slabs, ₹75,000 standard deduction, Section 87A rebate & break-even deduction table.',
      hi: 'FY 2026-27 स्लैब, ₹75,000 मानक कटौती, धारा 87A छूट एवं नई बनाम पुरानी कर प्रणाली ब्रेक-ईवन चार्ट।',
    },
    keywords: ['income tax', '2026-27', 'new regime', 'old regime', '87a', 'आयकर'],
  },
  {
    id: 'guide-ifms-sd-compliance',
    slug: 'ifms-3-shala-darpan-monthly-ddo-compliance-guide',
    sectionId: 'blogs',
    format: 'GUIDE',
    engine: 'blog-guide',
    preset: 'ifms-sd-compliance',
    title: { en: 'IFMS 3.0 & Shala Darpan Monthly DDO Compliance Guide', hi: 'IFMS 3.0 व शाला दर्पण मासिक डीडीओ अनुपालन गाइड' },
    description: {
      en: 'Month-end DDO calendar covering auto-salary bill check, staff attendance lock, MDM UC & UDISE+ verification.',
      hi: 'मासिक ऑटो-सैलरी बिल जाँच, कार्मिक उपस्थिति लॉक, MDM उपयोगिता व UDISE+ सत्यापन कैलेंडर।',
    },
    keywords: ['ifms 3.0', 'shala darpan', 'ddo', 'monthly compliance', 'डीडीओ गाइड'],
  },

  // ================= SECTION 12: Other Utilities & Rules (5) =================
  {
    id: 'util-krutidev',
    slug: 'krutidev-010-to-unicode-mangal-converter',
    sectionId: 'other',
    topRank: 1,
    format: 'TOOL',
    engine: 'other-tools',
    preset: 'krutidev',
    title: { en: 'Krutidev Font Tool', hi: 'कृतिदेव 010 <-> यूनिकोड (मंगल) फ़ॉन्ट कन्वर्टर' },
    description: {
      en: 'Instant bidirectional Krutidev 010 <-> Unicode / Mangal / Noto Sans Devanagari converter for Rajasthan office orders.',
      hi: 'राजस्थान कार्यालय आदेशों हेतु त्वरित द्वि-दिशात्मक कृतिदेव 010 <-> यूनिकोड / मंगल कन्वर्टर।',
    },
    keywords: ['krutidev', 'unicode', 'mangal', 'hindi font', 'converter', 'कृतिदेव', 'यूनिकोड'],
  },
  {
    id: 'util-pdf-suite',
    slug: 'pdf-utility-suite-merge-split-compress-100kb',
    sectionId: 'other',
    topRank: 2,
    format: 'TOOL',
    engine: 'other-tools',
    preset: 'pdf-suite',
    title: { en: 'PDF Utility Suite', hi: 'PDF यूटिलिटी सूट (मर्ज, स्प्लिट व <100KB कम्प्रेशन)' },
    description: {
      en: '100% browser-local PDF merge, page split & image/PDF compress under 100KB for Shala Darpan & SSO uploads.',
      hi: 'शाला दर्पण व SSO अपलोड हेतु ब्राउज़र में सुरक्षित PDF मर्ज, स्प्लिट एवं <100KB कम्प्रेशन टूल।',
    },
    keywords: ['pdf merge', 'pdf split', 'compress', '100kb', 'shala darpan pdf', 'पीडीएफ'],
  },
  {
    id: 'util-ras-portal',
    slug: 'ras-test-series-syllabus-portal',
    sectionId: 'other',
    topRank: 3,
    format: 'PORTAL',
    engine: 'other-tools',
    preset: 'ras-portal',
    title: { en: 'RAS Test Series & Syllabus Portal', hi: 'RAS प्री/मेन्स टेस्ट सीरीज़ एवं पाठ्यक्रम पोर्टल' },
    description: {
      en: 'Interactive RPSC RAS Prelims & Mains syllabus tracker + Rajasthan GK, Economy & Polity timed practice test.',
      hi: 'RPSC RAS प्री व मेन्स पाठ्यक्रम ट्रैकर तथा राजस्थान GK, राजव्यवस्था व अर्थव्यवस्था अभ्यास टेस्ट।',
    },
    keywords: ['ras', 'rpsc', 'syllabus', 'test series', 'rajasthan gk', 'आरएएस'],
  },
  {
    id: 'util-leave-ccl-calc',
    slug: 'rsr-leave-account-pl-ccl-calculator',
    sectionId: 'other',
    format: 'CALC',
    engine: 'other-tools',
    preset: 'leave-calculator',
    title: { en: 'RSR Leave Account (PL / HPL / CCL) Calculator', hi: 'RSR अवकाश लेखा (PL / HPL / CCL) कैलकुलेटर' },
    description: {
      en: 'Compute 15+15 half-yearly PL credit (max 300 cap), HPL/Commuted leave balance & 730-day Child Care Leave (CCL) tracker.',
      hi: 'छमाही 15+15 PL जमा (अधिकतम 300 सीमा), HPL/रूपांतरित अवकाश व 730-दिवसीय CCL शेष गणना।',
    },
    keywords: ['leave calculator', 'pl', 'hpl', 'ccl', '730 days', 'rsr', 'अवकाश लेखा'],
  },
  {
    id: 'util-photo-sign-resizer',
    slug: 'shala-darpan-sso-photo-signature-resizer',
    sectionId: 'other',
    format: 'TOOL',
    engine: 'other-tools',
    preset: 'photo-resizer',
    title: { en: 'Shala Darpan / SSO Photo & Signature Resizer', hi: 'शाला दर्पण / SSO फ़ोटो व हस्ताक्षर रीसाइज़र (<50KB)' },
    description: {
      en: 'Client-side JPG/PNG resize & compress to exact KB limits (20KB / 50KB / 100KB) for student & employee portals.',
      hi: 'विद्यार्थी व कार्मिक पोर्टल अपलोड हेतु फ़ोटो व हस्ताक्षर को सटीक 20KB/50KB/100KB में बदलें।',
    },
    keywords: ['photo resizer', 'signature', '50kb', '20kb', 'sso', 'shala darpan', 'फ़ोटो रीसाइज़'],
  },
];

export type UtilitySubdomainId = Exclude<SubdomainId, 'main'>;

/**
 * Explicit utility-based distribution of all 67 Employee & School Suite tools
 * across ShalaSahayak's subdomain desks:
 * - peeo (8): PEEO / Principal orders, increments & timetables
 * - office (19): Office / DDO Excel/PDF/DOCX packs, Salary Audits & SNA
 * - teacher (23): Teacher DA/Salary Arrears, Fixation, MACP, Slabs & Leave
 * - exam (2): Exam Seating Arrangement & RAS Test Portal
 * - shivira (1): Shivira Panchang 2026–27 Calendar
 * - tools (3): Krutidev Converter, PDF Suite & Photo/Sign Resizer
 * - blogs (11): Scheme & Rule Guides (OPS/NPS/UPS, RSR, PMFBY, Tax, etc.)
 */
export const SUITE_TOOL_SUBDOMAIN_MAP: Record<string, UtilitySubdomainId> = {
  // PEEO / Principal (8)
  'school-arrear-order-1': 'peeo',
  'school-arrear-order-2': 'peeo',
  'annual-increment-1-july': 'peeo',
  'hra-sanction-order': 'peeo',
  'pl-surrender-order': 'peeo',
  'superannuation-relieving-order': 'peeo',
  'school-timetable-1': 'peeo',
  'school-timetable-2-adv': 'peeo',

  // Office / DDO / Accounts & Audits (19)
  'xlsx-da-60-63': 'office',
  'xlsx-ga55-tax': 'office',
  'xlsx-macp-fixation': 'office',
  'xlsx-multimonth-surrender': 'office',
  'pdf-pay-matrix-l1-l24': 'office',
  'pdf-macp-checklist': 'office',
  'pdf-statutory-slabs': 'office',
  'docx-probation-confirmation': 'office',
  'docx-ddo-orders-pack': 'office',
  'docx-leave-option-noc': 'office',
  'audit-ga55': 'office',
  'audit-ifms-innersheet': 'office',
  'audit-ifms-payslip': 'office',
  'audit-rghs': 'office',
  'audit-gpf': 'office',
  'audit-gpf-probation': 'office',
  'audit-si-march': 'office',
  'audit-gis-gpa-april': 'office',
  'school-sna-tracker': 'office',

  // Teacher / Salary / Fixation / MACP / Slabs (23)
  'da-60-63': 'teacher',
  'da-58-60': 'teacher',
  'da-50-63-master': 'teacher',
  'salary-arrear-multimonth': 'teacher',
  'general-da-arrear': 'teacher',
  'surrender-arrear-pl': 'teacher',
  'ga55-income-tax': 'teacher',
  'probation-confirmation-fitting': 'teacher',
  'macp-9-18-27': 'teacher',
  'slab-rghs': 'teacher',
  'slab-gpf': 'teacher',
  'slab-gpf-probation': 'teacher',
  'slab-si': 'teacher',
  'slab-gis-gpa': 'teacher',
  'pay-matrix-l1-l24': 'teacher',
  'live-salary-calc': 'teacher',
  'eighth-cpc-suite-calc': 'teacher',
  'departments-posts-dir': 'teacher',
  'probation-fixed-remuneration': 'teacher',
  'slabs-deductions-summary': 'teacher',
  'probation-gpf-guide': 'teacher',
  'school-ga55-vetan': 'teacher',
  'util-leave-ccl-calc': 'teacher',

  // Exam (2)
  'school-seating-gen': 'exam',
  'util-ras-portal': 'exam',

  // Shivira (1)
  'shivira-panchang-2627': 'shivira',

  // Digital Utility Tools (3)
  'util-krutidev': 'tools',
  'util-pdf-suite': 'tools',
  'util-photo-sign-resizer': 'tools',

  // Blogs & Scheme Guides (11)
  'guide-ops-nps-ups': 'blogs',
  'guide-pmfby': 'blogs',
  'guide-rsr-1951': 'blogs',
  'guide-raj-jobs': 'blogs',
  'guide-ops-gpf-rules': 'blogs',
  'guide-63-da-arrear': 'blogs',
  'guide-probation-rules': 'blogs',
  'guide-macp-rules': 'blogs',
  'guide-rghs-opd-ipd': 'blogs',
  'guide-income-tax-2627': 'blogs',
  'guide-ifms-sd-compliance': 'blogs',
};

export function getSuiteToolSubdomain(tool: SuiteToolItem): UtilitySubdomainId {
  return SUITE_TOOL_SUBDOMAIN_MAP[tool.id] ?? 'teacher';
}

export function getSuiteToolsBySubdomain(subdomainId: SubdomainId): SuiteToolItem[] {
  if (subdomainId === 'main') return SUITE_TOOLS;
  return SUITE_TOOLS.filter((t) => getSuiteToolSubdomain(t) === subdomainId);
}

export function getSuiteToolCountsBySubdomain(): Record<UtilitySubdomainId, number> {
  const counts: Record<UtilitySubdomainId, number> = {
    peeo: 0,
    office: 0,
    teacher: 0,
    exam: 0,
    shivira: 0,
    tools: 0,
    useful: 0,
    incharge: 0,
    mdm: 0,
    blogs: 0,
    videos: 0,
  };
  for (const tool of SUITE_TOOLS) {
    const dest = getSuiteToolSubdomain(tool);
    counts[dest] = (counts[dest] ?? 0) + 1;
  }
  return counts;
}

export function getSuiteToolBySlug(slug: string): SuiteToolItem | undefined {
  return SUITE_TOOLS.find((t) => t.slug === slug || t.id === slug);
}

export function getSuiteSectionById(id: SuiteSectionId): SuiteSectionMeta {
  return SUITE_SECTIONS.find((s) => s.id === id) ?? SUITE_SECTIONS[0];
}

// =============================================================================
// SHIVIRA PANCHANG 2026–27 (All 12 Months: July 2026 – June 2027)
// =============================================================================
export interface ShiviraMonthPlan {
  id: string;
  monthIndex: number; // 0..11 academic order
  monthName: BilingualText;
  year: number;
  workingDays: number;
  season: 'summer' | 'winter';
  schoolTiming: BilingualText;
  holidaysAndJayantis: { en: string[]; hi: string[] };
  examsAndAssessments: { en: string[]; hi: string[] };
  noBagDayThemes: { en: string[]; hi: string[] };
  shalaDarpanTasks: { en: string[]; hi: string[] };
}

export const SHIVIRA_PANCHANG_2026_27: ShiviraMonthPlan[] = [
  {
    id: 'jul-2026',
    monthIndex: 0,
    monthName: { en: 'July 2026', hi: 'जुलाई 2026' },
    year: 2026,
    workingDays: 25,
    season: 'summer',
    schoolTiming: { en: '7:30 AM – 1:00 PM (Summer Shift)', hi: 'प्रातः 7:30 – दोपहर 1:00 बजे (ग्रीष्मकालीन समय)' },
    holidaysAndJayantis: {
      en: ['1 Jul — Session Reopening & Praveshotsav Phase-II', '29 Jul — Guru Purnima Celebration', '4 Sundays'],
      hi: ['1 जुलाई — नवीन सत्र प्रारंभ एवं प्रवेशोत्सव द्वितीय चरण', '29 जुलाई — गुरु पूर्णिमा उत्सव', '4 रविवार'],
    },
    examsAndAssessments: {
      en: ['Baseline Assessment (RKSMBK) for Classes 3–8', 'Class-wise bridge workbook distribution'],
      hi: ['कक्षा 3–8 हेतु RKSMBK बेसलाइन आकलन', 'कार्यपुस्तिका वितरण एवं स्तर निर्धारण'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Rajasthan Ko Pehchano', 'Sat 2: Bhasha Kaushal Vikas', 'Sat 3: Khelega Rajasthan Badhega Rajasthan', 'Sat 4: Main Vaigyanik Banunga'],
      hi: ['शनि-1: राजस्थान को पहचानो', 'शनि-2: भाषा कौशल विकास', 'शनि-3: खेलेगा राजस्थान बढ़ेगा राजस्थान', 'शनि-4: मैं वैज्ञानिक बनूँगा'],
    },
    shalaDarpanTasks: {
      en: ['New admissions & TC verification', 'Free Textbook (FTB) distribution lock', '1st July Annual Increment update on IFMS 3.0'],
      hi: ['नवीन प्रवेश एवं टीसी सत्यापन', 'निःशुल्क पाठ्यपुस्तक (FTB) वितरण लॉक', 'IFMS 3.0 पर 1 जुलाई वार्षिक वेतन वृद्धि'],
    },
  },
  {
    id: 'aug-2026',
    monthIndex: 1,
    monthName: { en: 'August 2026', hi: 'अगस्त 2026' },
    year: 2026,
    workingDays: 23,
    season: 'summer',
    schoolTiming: { en: '7:30 AM – 1:00 PM (Summer Shift)', hi: 'प्रातः 7:30 – दोपहर 1:00 बजे (ग्रीष्मकालीन समय)' },
    holidaysAndJayantis: {
      en: ['9 Aug — World Tribal Day', '15 Aug — Independence Day Celebration', '28 Aug — Raksha Bandhan (Holiday)', '5 Sundays'],
      hi: ['9 अगस्त — विश्व आदिवासी दिवस', '15 अगस्त — स्वतंत्रता दिवस समारोह', '28 अगस्त — रक्षाबंधन अवकाश', '5 रविवार'],
    },
    examsAndAssessments: {
      en: ['First Formative Test (Pratham Parakh) — 20–22 Aug', 'RBSE Board Exam Form submission begins'],
      hi: ['प्रथम परख (First Test) — 20–22 अगस्त', 'बोर्ड परीक्षा आवेदन प्रक्रिया प्रारंभ'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Patriotic Quiz & Har Ghar Tiranga', 'Sat 2: Bal Sabha & PTM', 'Sat 3: Eco-Club Plantation Drive', 'Sat 4: Craft & Clay Art'],
      hi: ['शनि-1: देशभक्ति प्रश्नोत्तरी व तिरंगा अभियान', 'शनि-2: बाल सभा एवं पीटीएम', 'शनि-3: इको-क्लब वृक्षारोपण', 'शनि-4: क्राफ्ट व मृत्तिका कला'],
    },
    shalaDarpanTasks: {
      en: ['First Test marks entry on Shala Darpan', 'Scholarship (Pre-Matric / Lado) Aadhaar-Jan Aadhaar seeding', 'UDISE+ Student Progression module'],
      hi: ['प्रथम परख अंक प्रविष्टि', 'छात्रवृत्ति व लाडो प्रोत्साहन हेतु जन-आधार सत्यापन', 'UDISE+ विद्यार्थी प्रोग्रेशन'],
    },
  },
  {
    id: 'sep-2026',
    monthIndex: 2,
    monthName: { en: 'September 2026', hi: 'सितम्बर 2026' },
    year: 2026,
    workingDays: 24,
    season: 'summer',
    schoolTiming: { en: '7:30 AM – 1:00 PM (Summer Shift)', hi: 'प्रातः 7:30 – दोपहर 1:00 बजे (ग्रीष्मकालीन समय)' },
    holidaysAndJayantis: {
      en: ['4 Sep — Janmashtami (Holiday)', '5 Sep — Teachers Day (Dr. Radhakrishnan Jayanti)', '14 Sep — Hindi Diwas', '21 Sep — Ramdev Jayanti / Teja Dashami'],
      hi: ['4 सितम्बर — श्रीकृष्ण जन्माष्टमी अवकाश', '5 सितम्बर — शिक्षक दिवस', '14 सितम्बर — हिंदी दिवस', '21 सितम्बर — रामदेव जयंती / तेजा दशमी'],
    },
    examsAndAssessments: {
      en: ['District & Block Level School Sports Tournaments', 'RKSMBK SA-1 preparation & remediation'],
      hi: ['ब्लॉक व जिला स्तरीय विद्यालय खेलकूद प्रतियोगिताएँ', 'RKSMBK आकलन-1 तैयारी'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Hindi Kavita & Essay Fest', 'Sat 2: Sports & Yoga Day', 'Sat 3: Science Model Exhibition', 'Sat 4: Bal Sansad Session'],
      hi: ['शनि-1: हिंदी कविता व निबंध उत्सव', 'शनि-2: खेलकूद व योग दिवस', 'शनि-3: विज्ञान मॉडल प्रदर्शनी', 'शनि-4: बाल संसद बैठक'],
    },
    shalaDarpanTasks: {
      en: ['30 Sep Enrollment Cutoff Lock (UDISE+ & Shala Darpan)', 'Free Uniform / Transport Voucher verification', 'SMC / SDMC quarterly meeting upload'],
      hi: ['30 सितम्बर अंतिम नामांकन लॉक', 'निःशुल्क यूनिफॉर्म व ट्रांसपोर्ट वाउचर सत्यापन', 'SMC/SDMC त्रैमासिक बैठक अपलोड'],
    },
  },
  {
    id: 'oct-2026',
    monthIndex: 3,
    monthName: { en: 'October 2026', hi: 'अक्टूबर 2026' },
    year: 2026,
    workingDays: 19,
    season: 'winter',
    schoolTiming: { en: '10:00 AM – 4:00 PM (Winter Shift from 1 Oct)', hi: 'प्रातः 10:00 – सायं 4:00 बजे (1 अक्टूबर से शीतकालीन समय)' },
    holidaysAndJayantis: {
      en: ['2 Oct — Gandhi & Shastri Jayanti', '20 Oct — Dussehra (Vijayadashami)', '29 Oct onwards — Mid-Term (Diwali) Break begins'],
      hi: ['2 अक्टूबर — गांधी एवं शास्त्री जयंती', '20 अक्टूबर — विजयादशमी (दशहरा)', '29 अक्टूबर से — मध्यावधि (दीपावली) अवकाश प्रारंभ'],
    },
    examsAndAssessments: {
      en: ['Second Formative Test (Dwitiya Parakh) — 14–16 Oct', 'RKSMBK Assessment-1'],
      hi: ['द्वितीय परख (Second Test) — 14–16 अक्टूबर', 'RKSMBK प्रथम आकलन'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Swachhata Pakhwada & Gandhi Darshan', 'Sat 2: PTM & Second Test Review', 'Sat 3: Festival Diya & Rangoli Craft'],
      hi: ['शनि-1: स्वच्छता पखवाड़ा व गांधी दर्शन', 'शनि-2: पीटीएम व द्वितीय परख समीक्षा', 'शनि-3: दीपावली दीप व रंगोली कला'],
    },
    shalaDarpanTasks: {
      en: ['Winter shift timing & staff attendance sync', 'Second Test marks lock', 'Half-yearly MDM / SNA expenditure entry'],
      hi: ['शीतकालीन समय व कार्मिक उपस्थिति मिलान', 'द्वितीय परख अंक लॉक', 'अर्धवार्षिक MDM व SNA व्यय प्रविष्टि'],
    },
  },
  {
    id: 'nov-2026',
    monthIndex: 4,
    monthName: { en: 'November 2026', hi: 'नवम्बर 2026' },
    year: 2026,
    workingDays: 17,
    season: 'winter',
    schoolTiming: { en: '10:00 AM – 4:00 PM (Winter Shift)', hi: 'प्रातः 10:00 – सायं 4:00 बजे (शीतकालीन समय)' },
    holidaysAndJayantis: {
      en: ['1–10 Nov — Diwali Mid-Term Vacation', '14 Nov — Children Day (Bal Diwas)', '24 Nov — Guru Nanak Jayanti (Holiday)', '26 Nov — Constitution Day'],
      hi: ['1–10 नवम्बर — दीपावली मध्यावधि अवकाश', '14 नवम्बर — बाल दिवस मेला', '24 नवम्बर — गुरु नानक जयंती अवकाश', '26 नवम्बर — संविधान दिवस'],
    },
    examsAndAssessments: {
      en: ['Half-Yearly Exam Blueprint & Question Paper Preparation', 'State Talent Search / NMMS Exam'],
      hi: ['अर्धवार्षिक परीक्षा प्रश्न-पत्र निर्माण व समय-सारणी', 'NMMS छात्रवृत्ति परीक्षा'],
    },
    noBagDayThemes: {
      en: ['Sat 2: Bal Mela & Entrepreneurship Stall', 'Sat 3: Career Guidance & Kishori Mela', 'Sat 4: Constitutional Preamble & Quiz'],
      hi: ['शनि-2: बाल मेला एवं स्वावलंबन स्टॉल', 'शनि-3: कॅरियर मार्गदर्शन व किशोरी मेला', 'शनि-4: संविधान उद्देशिका व प्रश्नोत्तरी'],
    },
    shalaDarpanTasks: {
      en: ['Half-yearly exam roll numbers & seating setup', 'UDISE+ Teacher & Facility DCF certification', 'Scholarship final verification'],
      hi: ['अर्धवार्षिक परीक्षा रोल नंबर व बैठक प्लान', 'UDISE+ शिक्षक व सुविधा प्रपत्र प्रमाणन', 'छात्रवृत्ति अंतिम सत्यापन'],
    },
  },
  {
    id: 'dec-2026',
    monthIndex: 5,
    monthName: { en: 'December 2026', hi: 'दिसम्बर 2026' },
    year: 2026,
    workingDays: 20,
    season: 'winter',
    schoolTiming: { en: '10:00 AM – 4:00 PM (Winter Shift)', hi: 'प्रातः 10:00 – सायं 4:00 बजे (शीतकालीन समय)' },
    holidaysAndJayantis: {
      en: ['25 Dec – 31 Dec — Winter Vacation (Sheetkalin Avkash)', '4 Sundays'],
      hi: ['25 दिसम्बर – 31 दिसम्बर — शीतकालीन अवकाश', '4 रविवार'],
    },
    examsAndAssessments: {
      en: ['Half-Yearly Examinations (Classes 1–12) — 11–23 Dec', 'RKSMBK Assessment-2'],
      hi: ['अर्धवार्षिक परीक्षाएँ (कक्षा 1–12) — 11–23 दिसम्बर', 'RKSMBK द्वितीय आकलन'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Exam Stress-Free Prep & Reading Marathon', 'Sat 2: Winter Health & Nutrition Awareness'],
      hi: ['शनि-1: तनावमुक्त परीक्षा तैयारी व पठन अभियान', 'शनि-2: शीतकालीन स्वास्थ्य व पोषण जागरूकता'],
    },
    shalaDarpanTasks: {
      en: ['Half-yearly marks upload & holistic report card prep', 'Teacher Winter Training / NISHTHA registration', 'Income Tax GA-55 interim projection'],
      hi: ['अर्धवार्षिक अंक प्रविष्टि व प्रगति पत्र', 'शीतकालीन शिक्षक प्रशिक्षण पंजीकरण', 'GA-55 आयकर अग्रिम आकलन'],
    },
  },
  {
    id: 'jan-2027',
    monthIndex: 6,
    monthName: { en: 'January 2027', hi: 'जनवरी 2027' },
    year: 2027,
    workingDays: 21,
    season: 'winter',
    schoolTiming: { en: '10:00 AM – 4:00 PM (Winter Shift)', hi: 'प्रातः 10:00 – सायं 4:00 बजे (शीतकालीन समय)' },
    holidaysAndJayantis: {
      en: ['1–5 Jan — Winter Vacation continues', '12 Jan — Swami Vivekananda Jayanti (Career Day)', '14 Jan — Makar Sankranti', '26 Jan — Republic Day Celebration'],
      hi: ['1–5 जनवरी — शीतकालीन अवकाश शेष', '12 जनवरी — स्वामी विवेकानंद जयंती (कॅरियर दिवस)', '14 जनवरी — मकर संक्रांति', '26 जनवरी — गणतंत्र दिवस समारोह'],
    },
    examsAndAssessments: {
      en: ['RBSE Class 12 Practical Examinations begin', 'Pre-Board Mock Tests for Classes 10 & 12'],
      hi: ['RBSE कक्षा 12 प्रायोगिक परीक्षाएँ प्रारंभ', 'कक्षा 10 व 12 प्री-बोर्ड अभ्यास परीक्षा'],
    },
    noBagDayThemes: {
      en: ['Sat 2: Career Day & Alumni Talk', 'Sat 3: Surya Namaskar & Road Safety Week', 'Sat 4: Republic Day Cultural Rehearsal'],
      hi: ['शनि-2: कॅरियर डे व पूर्व छात्र संवाद', 'शनि-3: सूर्य नमस्कार व सड़क सुरक्षा सप्ताह', 'शनि-4: गणतंत्र दिवस सांस्कृतिक अभ्यास'],
    },
    shalaDarpanTasks: {
      en: ['Board sessional (Satrank) marks verification', 'Annual Function (Vaarshikotsav) PEEO reporting', 'GA-55 final Income Tax deduction setup for Feb salary'],
      hi: ['बोर्ड सत्रांक (Sessional) सत्यापन', 'वार्षिकोत्सव व भामाशाह सम्मान रिपोर्ट', 'फरवरी वेतन हेतु अंतिम आयकर कटौती निर्धारण'],
    },
  },
  {
    id: 'feb-2027',
    monthIndex: 7,
    monthName: { en: 'February 2027', hi: 'फरवरी 2027' },
    year: 2027,
    workingDays: 22,
    season: 'winter',
    schoolTiming: { en: '10:00 AM – 4:00 PM (Winter Shift)', hi: 'प्रातः 10:00 – सायं 4:00 बजे (शीतकालीन समय)' },
    holidaysAndJayantis: {
      en: ['11 Feb — Basant Panchami / Gargi Puraskar Ceremony', '26 Feb — Mahashivratri (Holiday)', '4 Sundays'],
      hi: ['11 फरवरी — बसंत पंचमी एवं गार्गी पुरस्कार समारोह', '26 फरवरी — महाशिवरात्रि अवकाश', '4 रविवार'],
    },
    examsAndAssessments: {
      en: ['Third Formative Test (Tritiya Parakh) — 15–17 Feb', 'RBSE Class 10 & 12 Board Exams commence late Feb'],
      hi: ['तृतीय परख (Third Test) — 15–17 फरवरी', 'RBSE कक्षा 10 व 12 बोर्ड परीक्षा प्रारंभ'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Board Exam Revision Clinics', 'Sat 2: Basant Cultural & Saraswati Vandana', 'Sat 3: PTM & Remedial Review'],
      hi: ['शनि-1: बोर्ड परीक्षा पुनरावृत्ति शिविर', 'शनि-2: बसंत उत्सव व सरस्वती वंदना', 'शनि-3: पीटीएम व उपचारात्मक समीक्षा'],
    },
    shalaDarpanTasks: {
      en: ['Board Admit Card download & distribution', 'Third Test marks entry', 'Final FY 2026-27 Income Tax deduction & SNA grant utilization'],
      hi: ['बोर्ड प्रवेश-पत्र डाउनलोड व वितरण', 'तृतीय परख अंक प्रविष्टि', 'वित्तीय वर्ष 2026-27 अंतिम आयकर व SNA व्यय'],
    },
  },
  {
    id: 'mar-2027',
    monthIndex: 8,
    monthName: { en: 'March 2027', hi: 'मार्च 2027' },
    year: 2027,
    workingDays: 23,
    season: 'winter',
    schoolTiming: { en: '10:00 AM – 4:00 PM (Winter Shift ends 31 Mar)', hi: 'प्रातः 10:00 – सायं 4:00 बजे (31 मार्च तक शीतकालीन)' },
    holidaysAndJayantis: {
      en: ['21–22 Mar — Holika Dahan & Dhulandi (Holi Holidays)', '30 Mar — Rajasthan Diwas Celebration', '4 Sundays'],
      hi: ['21–22 मार्च — होलिका दहन व धुलंडी अवकाश', '30 मार्च — राजस्थान दिवस समारोह', '4 रविवार'],
    },
    examsAndAssessments: {
      en: ['RBSE Class 10, 12, 8 & 5 Board Examinations', 'Invigilation Duty & Flying Squad coordination'],
      hi: ['RBSE कक्षा 10, 12, 8 व 5 बोर्ड परीक्षाएँ', 'वीक्षक ड्यूटी व उड़नदस्ता समन्वय'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Rajasthan Heritage & Folk Culture', 'Sat 2: Reading Festival', 'Sat 4: Rajasthan Diwas Exhibition'],
      hi: ['शनि-1: राजस्थान विरासत व लोक संस्कृति', 'शनि-2: पठन उत्सव', 'शनि-4: राजस्थान दिवस प्रदर्शनी'],
    },
    shalaDarpanTasks: {
      en: ['Mandatory March SI (State Insurance) Slab revision on SIPF/IFMS 3.0', 'Financial Year closing — SNA & MDM Utilization Certificates (UC)', 'New session FTB demand lock'],
      hi: ['मार्च वेतन में अनिवार्य राज्य बीमा (SI) स्लैब संशोधन', 'वित्तीय वर्ष समापन — SNA व MDM उपयोगिता प्रमाण-पत्र', 'आगामी सत्र FTB मांग लॉक'],
    },
  },
  {
    id: 'apr-2027',
    monthIndex: 9,
    monthName: { en: 'April 2027', hi: 'अप्रैल 2027' },
    year: 2027,
    workingDays: 22,
    season: 'summer',
    schoolTiming: { en: '7:30 AM – 1:00 PM (Summer Shift from 1 Apr)', hi: 'प्रातः 7:30 – दोपहर 1:00 बजे (1 अप्रैल से ग्रीष्मकालीन समय)' },
    holidaysAndJayantis: {
      en: ['14 Apr — Dr. B.R. Ambedkar Jayanti (Holiday)', '16 Apr — Ram Navami (Holiday)', '20 Apr — Mahavir Jayanti (Holiday)', '4 Sundays'],
      hi: ['14 अप्रैल — डॉ. भीमराव अम्बेडकर जयंती अवकाश', '16 अप्रैल — रामनवमी अवकाश', '20 अप्रैल — महावीर जयंती अवकाश', '4 रविवार'],
    },
    examsAndAssessments: {
      en: ['Local Annual Examinations (Classes 1–4, 6–7, 9 & 11) — 17–28 Apr', 'RKSMBK Assessment-3'],
      hi: ['स्थानीय वार्षिक परीक्षाएँ (कक्षा 1–4, 6–7, 9 व 11) — 17–28 अप्रैल', 'RKSMBK तृतीय आकलन'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Summer Water Conservation & Bird Feeders', 'Sat 2: Exam Readiness & Confidence Workshop'],
      hi: ['शनि-1: जल संरक्षण व परिंडा अभियान', 'शनि-2: परीक्षा तैयारी व आत्मविश्वास कार्यशाला'],
    },
    shalaDarpanTasks: {
      en: ['Mandatory April Annual GPA (₹350/₹700/₹1400/₹2100) deduction check on IFMS 3.0', 'Local exam marks upload & result compilation', 'APAR submission window opens'],
      hi: ['अप्रैल वेतन में अनिवार्य वार्षिक GPA कटौती सत्यापन', 'स्थानीय परीक्षा अंक प्रविष्टि व परिणाम संकलन', 'वार्षिक APAR पोर्टल प्रक्रिया'],
    },
  },
  {
    id: 'may-2027',
    monthIndex: 10,
    monthName: { en: 'May 2027', hi: 'मई 2027' },
    year: 2027,
    workingDays: 13,
    season: 'summer',
    schoolTiming: { en: '7:30 AM – 1:00 PM (Summer Shift till 16 May)', hi: 'प्रातः 7:30 – दोपहर 1:00 बजे (16 मई तक ग्रीष्मकालीन)' },
    holidaysAndJayantis: {
      en: ['1 May — New Session 2027-28 Praveshotsav Phase-I', '17 May onwards — Summer Vacation (Greeshmkalin Avkash)'],
      hi: ['1 मई — नवीन सत्र 2027-28 प्रवेशोत्सव प्रथम चरण', '17 मई से — ग्रीष्मकालीन अवकाश प्रारंभ'],
    },
    examsAndAssessments: {
      en: ['Annual Result Declaration & Green Sheet Verification — 1 May', 'Supplementary Exam preparation'],
      hi: ['वार्षिक परीक्षा परिणाम घोषणा व ग्रीन शीट सत्यापन — 1 मई', 'पूरक परीक्षा तैयारी'],
    },
    noBagDayThemes: {
      en: ['Sat 1: Result Celebration & Parent Felicitation', 'Sat 2: Summer Reading & Hobby Kit'],
      hi: ['शनि-1: परिणाम उत्सव व अभिभावक सम्मान', 'शनि-2: ग्रीष्मकालीन पठन व अभिरुचि किट'],
    },
    shalaDarpanTasks: {
      en: ['Class Promotion (Kramonnati) on Shala Darpan', 'APAR Online Filling on Staff Window', 'Household survey & dropout tracking'],
      hi: ['शाला दर्पण पर विद्यार्थी क्रमोन्नति', 'स्टाफ़ विंडो पर ऑनलाइन APAR प्रविष्टि', 'हाउसहोल्ड सर्वे व अनामांकित चिन्हींकरण'],
    },
  },
  {
    id: 'jun-2027',
    monthIndex: 11,
    monthName: { en: 'June 2027', hi: 'जून 2027' },
    year: 2027,
    workingDays: 5,
    season: 'summer',
    schoolTiming: { en: 'Summer Vacation (School Office reopens 24 Jun for Praveshotsav)', hi: 'ग्रीष्मकालीन अवकाश (प्रवेशोत्सव हेतु 24 जून से कार्यालय)' },
    holidaysAndJayantis: {
      en: ['1–23 Jun — Summer Vacation', '5 Jun — World Environment Day', '21 Jun — International Yoga Day (School Assembly)'],
      hi: ['1–23 जून — ग्रीष्मकालीन अवकाश', '5 जून — विश्व पर्यावरण दिवस', '21 जून — अंतर्राष्ट्रीय योग दिवस (विद्यालय आयोजन)'],
    },
    examsAndAssessments: {
      en: ['RBSE Class 10 & 12 Result Analysis & Supplementary Forms', 'New Academic Session Timetable Drafting'],
      hi: ['RBSE बोर्ड परिणाम विश्लेषण व पूरक आवेदन', 'नवीन सत्र समय-सारणी निर्माण'],
    },
    noBagDayThemes: {
      en: ['21 Jun Special: Yoga & Wellness Camp', 'Sat 4: School Campus Cleaning & Readiness'],
      hi: ['21 जून विशेष: योग एवं स्वास्थ्य शिविर', 'शनि-4: विद्यालय परिसर स्वच्छता व तैयारी'],
    },
    shalaDarpanTasks: {
      en: ['1st July Annual Increment list verification on IFMS 3.0', 'FTB Nodal book receipt & class distribution plan', 'Praveshotsav Phase-II enrollment entries'],
      hi: ['1 जुलाई वार्षिक वेतन वृद्धि सूची सत्यापन', 'नोडल केंद्र से पाठ्यपुस्तक प्राप्ति व वितरण योजना', 'प्रवेशोत्सव द्वितीय चरण प्रविष्टि'],
    },
  },
];

// =============================================================================
// RAJASTHAN DEPARTMENTS & POSTS DIRECTORY (L-1 to L-24)
// =============================================================================
export interface DeptPostEntry {
  department: BilingualText;
  post: BilingualText;
  level: string;
  gradePay: number;
  entryPay: number;
  probationPay: number;
}

export const RAJASTHAN_DEPT_POSTS: DeptPostEntry[] = [
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Class IV / Peon', hi: 'चतुर्थ श्रेणी कर्मचारी' }, level: 'L-1', gradePay: 1700, entryPay: 17700, probationPay: 12400 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Junior Assistant (LDC)', hi: 'कनिष्ठ सहायक (LDC)' }, level: 'L-5', gradePay: 2400, entryPay: 20800, probationPay: 14600 },
  { department: { en: 'Panchayati Raj', hi: 'पंचायती राज विभाग' }, post: { en: 'Village Development Officer (VDO)', hi: 'ग्राम विकास अधिकारी (VDO)' }, level: 'L-6', gradePay: 2400, entryPay: 21500, probationPay: 15100 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Senior Assistant (UDC) / Lab Assistant', hi: 'वरिष्ठ सहायक (UDC) / प्रयोगशाला सहायक' }, level: 'L-8', gradePay: 2800, entryPay: 26300, probationPay: 18500 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Basic Computer Instructor (BCI)', hi: 'बेसिक कंप्यूटर अनुदेशक' }, level: 'L-8', gradePay: 2800, entryPay: 26300, probationPay: 18500 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Teacher Grade III (Level-1 & Level-2)', hi: 'तृतीय श्रेणी अध्यापक (L-1 व L-2)' }, level: 'L-10', gradePay: 3600, entryPay: 33800, probationPay: 23700 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'PTI Grade III / Librarian Grade III / Senior Computer Instructor', hi: 'पीटीआई ग्रेड-III / पुस्तकालयाध्यक्ष / वरिष्ठ कंप्यूटर अनुदेशक' }, level: 'L-10', gradePay: 3600, entryPay: 33800, probationPay: 23700 },
  { department: { en: 'Finance / Treasury', hi: 'वित्त एवं कोष विभाग' }, post: { en: 'Junior Accountant / TRA', hi: 'कनिष्ठ लेखाकार / तहसील राजस्व लेखाकार' }, level: 'L-10', gradePay: 3600, entryPay: 33800, probationPay: 23700 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Senior Teacher (Grade II)', hi: 'वरिष्ठ अध्यापक (ग्रेड-II)' }, level: 'L-11', gradePay: 4200, entryPay: 37800, probationPay: 26500 },
  { department: { en: 'Home / Police', hi: 'गृह / पुलिस विभाग' }, post: { en: 'Sub-Inspector (Police)', hi: 'उप-निरीक्षक (पुलिस)' }, level: 'L-11', gradePay: 4200, entryPay: 37800, probationPay: 26500 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'School Lecturer (Grade I / PGT)', hi: 'स्कूल व्याख्याता (प्रथम श्रेणी)' }, level: 'L-12', gradePay: 4800, entryPay: 44300, probationPay: 31100 },
  { department: { en: 'Revenue Department', hi: 'राजस्व विभाग' }, post: { en: 'Naib Tehsildar / Tehsildar (RTS)', hi: 'नायब तहसीलदार / तहसीलदार (RTS)' }, level: 'L-12', gradePay: 4800, entryPay: 44300, probationPay: 31100 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Vice Principal / Secondary Headmaster', hi: 'उप-प्रधानाचार्य / माध्यमिक प्रधानाध्यापक' }, level: 'L-14', gradePay: 5400, entryPay: 56100, probationPay: 39300 },
  { department: { en: 'Personnel (DOP)', hi: 'कार्मिक विभाग (DOP)' }, post: { en: 'RAS / RPS / RAcS (Junior Scale)', hi: 'आरएएस / आरपीएस / लेखा सेवा (कनिष्ठ)' }, level: 'L-14', gradePay: 5400, entryPay: 56100, probationPay: 39300 },
  { department: { en: 'Medical & Health', hi: 'चिकित्सा एवं स्वास्थ्य विभाग' }, post: { en: 'Medical Officer (MO)', hi: 'चिकित्सा अधिकारी (MO)' }, level: 'L-14', gradePay: 5400, entryPay: 56100, probationPay: 39300 },
  { department: { en: 'Higher Education', hi: 'उच्च शिक्षा विभाग' }, post: { en: 'Assistant Professor (College)', hi: 'सहायक आचार्य (महाविद्यालय)' }, level: 'L-15', gradePay: 6000, entryPay: 61500, probationPay: 43100 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Principal / PEEO / CBEO / DEO', hi: 'प्रधानाचार्य / पीईईओ / सीबीईओ / डीईओ' }, level: 'L-16', gradePay: 6600, entryPay: 67300, probationPay: 47500 },
  { department: { en: 'School Education', hi: 'स्कूल शिक्षा विभाग' }, post: { en: 'Chief District Education Officer (CDEO)', hi: 'मुख्य जिला शिक्षा अधिकारी (CDEO)' }, level: 'L-18', gradePay: 7200, entryPay: 74800, probationPay: 52400 },
  { department: { en: 'Personnel (DOP)', hi: 'कार्मिक विभाग' }, post: { en: 'RAS Selection Scale / Joint Director', hi: 'आरएएस चयनित वेतनमान / संयुक्त निदेशक' }, level: 'L-19', gradePay: 7600, entryPay: 79900, probationPay: 56000 },
  { department: { en: 'Personnel (DOP)', hi: 'कार्मिक विभाग' }, post: { en: 'RAS Super Time Scale / Additional Director', hi: 'आरएएस सुपर टाइम स्केल / अतिरिक्त निदेशक' }, level: 'L-21', gradePay: 8700, entryPay: 118500, probationPay: 83000 },
  { department: { en: 'State Secretariat', hi: 'राज्य शासन सचिवालय' }, post: { en: 'Apex State Service / Head of Department', hi: 'सर्वोच्च राज्य सेवा / प्रमुख विभागाध्यक्ष' }, level: 'L-24', gradePay: 10000, entryPay: 144200, probationPay: 101000 },
];

// =============================================================================
// 11 COMPREHENSIVE BILINGUAL BLOG & SCHEME GUIDES (SECTION 11)
// =============================================================================
export interface SuiteBlogArticle {
  preset: string;
  updatedISO: string;
  readMinutes: number;
  category: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  highlights: { en: string[]; hi: string[] };
  sections: Array<{
    heading: BilingualText;
    body: BilingualText;
  }>;
  officialLinks: Array<{ label: BilingualText; url: string }>;
}

export const SUITE_BLOG_ARTICLES: Record<string, SuiteBlogArticle> = {
  'ops-nps-ups': {
    preset: 'ops-nps-ups',
    updatedISO: '2026-12-04',
    readMinutes: 6,
    category: { en: 'Pension & Retirement', hi: 'पेंशन एवं सेवानिवृत्ति' },
    title: {
      en: 'Rajasthan Pension Scheme (OPS vs NPS / UPS) Complete Comparison Guide',
      hi: 'राजस्थान पेंशन योजना (OPS बनाम NPS / UPS) संपूर्ण तुलनात्मक गाइड',
    },
    summary: {
      en: 'Understand how Rajasthan Old Pension Scheme (OPS) guarantees 50% of last Basic Pay + Dearness Relief, how GPF-2004 works, and how OPS compares with NPS & Unified Pension Scheme (UPS).',
      hi: 'राजस्थान पुरानी पेंशन योजना (OPS) में अंतिम मूल वेतन का 50% + महंगाई राहत, GPF-2004 खाता तथा NPS व UPS से विस्तृत तुलना।',
    },
    highlights: {
      en: ['OPS: Guaranteed 50% of Last Basic Pay + DR (after 28 yrs full service)', 'GPF-2004: Zero market risk with notified annual compound interest', 'Family Pension & Commutation benefits under Rajasthan Civil Services (Pension) Rules 1996'],
      hi: ['OPS: अंतिम मूल वेतन का 50% गारंटीड पेंशन + महंगाई राहत', 'GPF-2004: शून्य बाजार जोखिम एवं सरकार द्वारा घोषित चक्रवृद्धि ब्याज', 'राजस्थान सिविल सेवा (पेंशन) नियम 1996 के तहत पारिवारिक पेंशन व कम्यूटेशन'],
    },
    sections: [
      {
        heading: { en: '1. Rajasthan Old Pension Scheme (OPS) Key Benefits', hi: '1. राजस्थान पुरानी पेंशन योजना (OPS) के प्रमुख लाभ' },
        body: {
          en: 'Under Rajasthan Finance Department notifications, state employees appointed on or after 1 January 2004 were restored to the Old Pension Scheme (OPS). Employees contribute monthly to their GPF-2004 account according to Basic Pay slabs instead of market-linked 10% NPS deductions. On retirement, pension is fixed at 50% of last drawn Basic Pay (for qualifying service) with twice-yearly Dearness Relief (DR) hikes matching active DA.',
          hi: 'राजस्थान वित्त विभाग के आदेशानुसार 1 जनवरी 2004 एवं उसके बाद नियुक्त राज्य कर्मियों को पुरानी पेंशन योजना (OPS) का लाभ दिया गया है। इसमें बाजार आधारित 10% NPS कटौती के स्थान पर मूल वेतन स्लैब के अनुसार GPF-2004 में मासिक अंशदान जमा होता है। सेवानिवृत्ति पर अंतिम मूल वेतन का 50% पेंशन एवं वर्ष में दो बार महंगाई राहत (DR) मिलती है।',
        },
      },
      {
        heading: { en: '2. OPS vs NPS vs Central UPS — Quick Matrix', hi: '2. OPS बनाम NPS बनाम केंद्रीय UPS — त्वरित तुलना' },
        body: {
          en: 'While NPS depends on NSDL equity/debt annuity returns without guaranteed inflation-indexed pension, and Central UPS requires 10% employee contribution with 25-year service for 50% of last 12 months average pay, Rajasthan OPS preserves GPF ownership (withdrawable as tax-free lump sum at retirement) plus assured 50% of last drawn Basic Pay and full DCRG gratuity up to ₹20–25 Lakh.',
          hi: 'जहाँ NPS बाजार आधारित वार्षिकी पर निर्भर है और केंद्रीय UPS में 10% कर्मचारी अंशदान लिया जाता है, वहीं राजस्थान OPS में GPF-2004 की संपूर्ण राशि ब्याज सहित कर-मुक्त मिलती है तथा अंतिम मूल वेतन का 50% सुनिश्चित पेंशन व ग्रेच्युटी (DCRG) का लाभ मिलता है।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'SIPF Rajasthan Portal (GPF-2004 Ledger)', hi: 'SIPF राजस्थान पोर्टल (GPF-2004 लेज़र)' }, url: 'https://sipfportal.rajasthan.gov.in' },
      { label: { en: 'Rajasthan Finance Department Rules', hi: 'राजस्थान वित्त विभाग नियम' }, url: 'https://finance.rajasthan.gov.in' },
    ],
  },
  pmfby: {
    preset: 'pmfby',
    updatedISO: '2026-12-04',
    readMinutes: 5,
    category: { en: 'Central / State Scheme', hi: 'सरकारी योजना' },
    title: { en: 'PM Fasal Bima Yojana (PMFBY) Portal, Premium Rates & Claim Guide', hi: 'प्रधानमंत्री फसल बीमा योजना (PMFBY) पोर्टल, प्रीमियम व क्लेम गाइड' },
    summary: {
      en: 'Complete reference for Rajasthan farmers & school community awareness: Kharif 2%, Rabi 1.5%, Commercial/Horticultural 5% farmer premium cap and 72-hour crop loss claim process.',
      hi: 'राजस्थान के किसानों व ग्रामीण जागरूकता हेतु खरीफ 2%, रबी 1.5%, वाणिज्यिक फसल 5% प्रीमियम दर तथा 72 घंटे में खराबा सूचना प्रक्रिया।',
    },
    highlights: {
      en: ['Kharif Crops: Max 2.0% farmer premium share', 'Rabi Crops: Max 1.5% farmer premium share', '72-Hour Loss Intimation via Crop Insurance App or Helpline 14447'],
      hi: ['खरीफ फसलें: अधिकतम 2.0% कृषक प्रीमियम', 'रबी फसलें: अधिकतम 1.5% कृषक प्रीमियम', '72 घंटे के भीतर क्रॉप इंश्योरेंस ऐप या हेल्पलाइन 14447 पर सूचना'],
    },
    sections: [
      {
        heading: { en: '1. Eligibility & Enrollment via e-Mitra / Bank / PMFBY Portal', hi: '1. पात्रता एवं ई-मित्र / बैंक / PMFBY पोर्टल से पंजीकरण' },
        body: {
          en: 'Both loanee (KCC) and non-loanee farmers cultivating notified crops in Rajasthan tehsils can enroll voluntarily before the season cut-off date (typically 31 July for Kharif and 31 December for Rabi). Required documents include Jamabandi copy, sowing certificate, Aadhaar, and active bank passbook.',
          hi: 'राजस्थान की अधिसूचित तहसीलों में ऋणी (KCC) व गैर-ऋणी दोनों किसान खरीफ हेतु 31 जुलाई तथा रबी हेतु 31 दिसम्बर की कट-ऑफ तिथि से पूर्व ई-मित्र या बैंक से बीमा करवा सकते हैं। जमाबंदी, बुवाई प्रमाण-पत्र, आधार व बैंक पासबुक आवश्यक हैं।',
        },
      },
      {
        heading: { en: '2. Localized Calamity & Post-Harvest Claim Settlement', hi: '2. स्थानीय आपदा व कटाई उपरांत क्लेम प्रक्रिया' },
        body: {
          en: 'In case of hailstorm, inundation, unseasonal rain, or cyclone damage within 14 days of harvest, intimate loss within 72 hours using the Krishi Rakshak Helpline 14447 or PMFBY portal. Claims are credited directly to Aadhaar-seeded bank accounts via DBT.',
          hi: 'ओलावृष्टि, जलभराव या कटाई के 14 दिन के भीतर बेमौसम वर्षा से नुकसान होने पर 72 घंटे के अंदर हेल्पलाइन 14447 या PMFBY पोर्टल पर सूचना दें। स्वीकृत क्लेम सीधे आधार-सीडेड बैंक खाते में DBT द्वारा आता है।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'PMFBY Official National Portal', hi: 'PMFBY आधिकारिक राष्ट्रीय पोर्टल' }, url: 'https://pmfby.gov.in' },
      { label: { en: 'Rajasthan Agriculture Department', hi: 'राजस्थान कृषि विभाग पोर्टल' }, url: 'https://agriculture.rajasthan.gov.in' },
    ],
  },
  'rsr-1951': {
    preset: 'rsr-1951',
    updatedISO: '2026-12-04',
    readMinutes: 7,
    category: { en: 'Service Rules', hi: 'सेवा नियम' },
    title: { en: 'Rajasthan Service Rules (RSR) 1951 — Essential Rules Compendium', hi: 'राजस्थान सेवा नियम (RSR) 1951 — प्रमुख नियमों का सार संग्रह' },
    summary: {
      en: 'Quick reference to the most frequently used Rajasthan Service Rules (RSR 1951) for teachers, principals, PEEOs, and ministerial staff.',
      hi: 'शिक्षकों, प्रधानाचार्यों, पीईईओ व मंत्रालयिक कर्मियों के लिए सर्वाधिक उपयोगी राजस्थान सेवा नियम (RSR 1951) का त्वरित संदर्भ।',
    },
    highlights: {
      en: ['Rule 23A / 122A: Probation Trainee service & leave rules', 'Rule 91–103C: PL (15+15, max 300), HPL, Commuted, Maternity (180d), Paternity (15d) & CCL (730d)', 'Rule 56: Superannuation at end of birth-month on attaining age 60 (1st day born retires previous month-end)'],
      hi: ['नियम 23A / 122A: परिवीक्षाधीन प्रशिक्षणार्थी सेवा व अवकाश नियम', 'नियम 91–103C: PL (15+15, सीमा 300), HPL, मातृत्व (180 दिन), पितृत्व (15 दिन) व CCL (730 दिन)', 'नियम 56: 60 वर्ष पूर्ण होने के माह के अंतिम दिन सेवानिवृत्ति (1 तारीख को जन्म पर पूर्व माह अंत)'],
    },
    sections: [
      {
        heading: { en: '1. Leave Entitlements under RSR Chapter XI', hi: '1. RSR अध्याय XI के अंतर्गत अवकाश पात्रता' },
        body: {
          en: 'Regular employees earn 15 Casual Leaves (CL) per calendar year (15+15 PL for non-vacational staff; vacational school teachers earn PL during non-vacation duty/detention plus 20 HPL per year). Female employees are entitled to 180 days Maternity Leave (up to 2 surviving children) and 730 days Child Care Leave (CCL) across entire service for children below 18 years.',
          hi: 'नियमित कार्मिकों को प्रति कैलेंडर वर्ष 15 आकस्मिक अवकाश (CL) मिलते हैं। महिला कार्मिकों को 180 दिवस मातृत्व अवकाश एवं संपूर्ण सेवाकाल में 18 वर्ष से कम आयु की संतान हेतु अधिकतम 730 दिवस चाइल्ड केयर लीव (CCL) देय है।',
        },
      },
      {
        heading: { en: '2. Joining Time, Lien & Pay Protection', hi: '2. कार्यग्रहण काल (Joining Time), लियन व वेतन संरक्षण' },
        body: {
          en: 'On public-interest transfer to a new headquarters, joining time ranges from 10 to 15 days based on distance (1 day within same municipal limit). Permanent employees appointed through proper channel to another state post retain 2-year lien and pay protection under RSR Rule 24/26.',
          hi: 'जनहित में स्थानांतरण पर दूरी के अनुसार 10 से 15 दिवस का कार्यग्रहण काल देय होता है। उचित माध्यम से अन्य राज्य सेवा में चयनित स्थायी कार्मिक को RSR नियम 24/26 के तहत 2 वर्ष का लियन व वेतन संरक्षण प्राप्त होता है।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'Finance Dept RSR Rules Archive', hi: 'वित्त विभाग RSR नियम संग्रह' }, url: 'https://finance.rajasthan.gov.in' },
    ],
  },
  'raj-jobs': {
    preset: 'raj-jobs',
    updatedISO: '2026-12-04',
    readMinutes: 4,
    category: { en: 'Recruitment & Exams', hi: 'सरकारी भर्ती एवं परीक्षा' },
    title: { en: 'Rajasthan Latest Govt Jobs, RPSC & RSSB Vacancies Portal Guide', hi: 'राजस्थान नवीनतम सरकारी भर्तियाँ — RPSC व RSSB परीक्षा पोर्टल' },
    summary: {
      en: 'Official portals, One-Time Registration (OTR) via SSO Rajasthan, and major education & administrative recruitment pipelines.',
      hi: 'SSO राजस्थान के माध्यम से One-Time Registration (OTR), RPSC एवं RSSB की प्रमुख शिक्षा व प्रशासनिक भर्तियों के आधिकारिक लिंक।',
    },
    highlights: {
      en: ['Single SSO OTR covers all RPSC & RSSB recruitment forms', 'RPSC: RAS, School Lecturer (1st Grade), Senior Teacher (2nd Grade), Assistant Professor', 'RSSB: REET Mains (3rd Grade Teacher), LDC, Patwari, VDO, Computer Instructor'],
      hi: ['एकल SSO OTR से सभी RPSC व RSSB भर्ती आवेदन संभव', 'RPSC: RAS, स्कूल व्याख्याता (प्रथम श्रेणी), वरिष्ठ अध्यापक (द्वितीय श्रेणी)', 'RSSB: रीट मुख्य परीक्षा (तृतीय श्रेणी), LDC, पटवारी, VDO, कंप्यूटर अनुदेशक'],
    },
    sections: [
      {
        heading: { en: '1. How to Complete SSO One-Time Registration (OTR)', hi: '1. SSO पर One-Time Registration (OTR) कैसे करें' },
        body: {
          en: 'Log in to sso.rajasthan.gov.in, open Recruitment Portal, verify Jan Aadhaar or Aadhaar details once, pay the one-time OTR fee, and all subsequent RPSC/RSSB applications auto-fill without repeated exam fees.',
          hi: 'sso.rajasthan.gov.in पर लॉगिन कर Recruitment Portal खोलें, आधार/जन-आधार से OTR सत्यापित करें और एकमुश्त शुल्क जमा करें। इसके बाद सभी RPSC/RSSB आवेदन स्वतः भर जाते हैं।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'RPSC Ajmer Official Portal', hi: 'RPSC अजमेर आधिकारिक पोर्टल' }, url: 'https://rpsc.rajasthan.gov.in' },
      { label: { en: 'RSSB Jaipur Official Portal', hi: 'RSSB जयपुर आधिकारिक पोर्टल' }, url: 'https://rssb.rajasthan.gov.in' },
      { label: { en: 'SSO Rajasthan Recruitment Portal', hi: 'SSO राजस्थान रिक्रूटमेंट पोर्टल' }, url: 'https://sso.rajasthan.gov.in' },
    ],
  },
  'ops-gpf-rules': {
    preset: 'ops-gpf-rules',
    updatedISO: '2026-12-04',
    readMinutes: 5,
    category: { en: 'GPF & SIPF', hi: 'GPF एवं SIPF' },
    title: { en: 'OPS GPF Deduction, Interest & Advance Withdrawal Rules', hi: 'OPS GPF कटौती, ब्याज एवं आहरण (Advance/Withdrawal) नियम' },
    summary: {
      en: 'Understand Rajasthan GPF / GPF-2004 minimum deduction slabs, online withdrawal rules on SIPF New portal, and missing credit resolution.',
      hi: 'राजस्थान GPF / GPF-2004 न्यूनतम कटौती स्लैब, SIPF न्यू पोर्टल पर ऑनलाइन आहरण नियम तथा मिसिंग क्रेडिट सुधार विधि।',
    },
    highlights: {
      en: ['Minimum monthly deduction scales from ₹1,450 (Basic ≤₹23,100) to ₹4,800+ (Basic >₹72,000)', 'Up to 75% non-refundable part-final withdrawal allowed for housing, marriage, or medical needs (subject to service rules)', 'Check TV Number & GA-55 ledger annually on SIPF New Portal'],
      hi: ['न्यूनतम मासिक कटौती ₹1,450 से प्रारंभ होकर ₹4,800+ तक', 'आवास, विवाह व चिकित्सा हेतु नियमानुसार आंशिक अंतिम आहरण उपलब्ध', 'SIPF न्यू पोर्टल पर प्रतिवर्ष TV नंबर व लेज़र मिलान अवश्य करें'],
    },
    sections: [
      {
        heading: { en: '1. Online GPF Withdrawal Steps on SSO / SIPF New', hi: '1. SSO / SIPF न्यू पोर्टल पर ऑनलाइन GPF आहरण प्रक्रिया' },
        body: {
          en: 'Sign in via SSO → SIPF New → GPF / GPF-2004 → Apply Withdrawal. Verify bank IFSC and Jan Aadhaar, choose purpose (Housing / Education / Marriage / Medical), upload supporting document, and submit via Aadhaar OTP for DDO forwarding.',
          hi: 'SSO से लॉगिन कर SIPF New → GPF / GPF-2004 → Apply Withdrawal पर जाएँ। बैंक खाता जांचें, कारण चुनें, दस्तावेज़ अपलोड करें व आधार OTP से डीडीओ को अग्रेषित करें।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'SIPF New Portal (via SSO)', hi: 'SIPF न्यू पोर्टल (SSO द्वारा)' }, url: 'https://sso.rajasthan.gov.in' },
    ],
  },
  'da-63-guide': {
    preset: 'da-63-guide',
    updatedISO: '2026-12-04',
    readMinutes: 5,
    category: { en: 'DA Arrear & IFMS 3.0', hi: 'डीए एरियर व IFMS 3.0' },
    title: { en: '63% DA Arrear Calculation & IFMS 3.0 Bill Submission Guide', hi: '63% डीए एरियर गणना एवं IFMS 3.0 बिल प्रक्रिया गाइड' },
    summary: {
      en: 'Exact step-by-step guide for Rajasthan DDOs & employees on computing 3% DA arrear (60% → 63%), GPF-2004 deposit vs cash payment, and IFMS 3.0 bill submission.',
      hi: '60% से 63% (3% वृद्धि) डीए एरियर गणना, GPF-2004 जमा बनाम नकद भुगतान तथा IFMS 3.0 पर बिल बनाने की संपूर्ण विधि।',
    },
    highlights: {
      en: ['Formula: Math.round(Basic × 63%) − Math.round(Basic × 60%) per arrear month', 'Verify Basic Pay change if 1st July increment falls inside the arrear period', 'Attach signed due-drawn arrear sheet & sanction order before Treasury e-Sign'],
      hi: ['सूत्र: Math.round(मूल वेतन × 63%) − Math.round(मूल वेतन × 60%) प्रति माह', 'यदि एरियर अवधि में 1 जुलाई वेतन वृद्धि आती है तो संशोधित मूल वेतन अवश्य जांचें', 'कोषागार ई-साइन से पूर्व हस्ताक्षरित देय-आहरित शीट संलग्न करें'],
    },
    sections: [
      {
        heading: { en: '1. Generating DA Arrear Bill on IFMS 3.0', hi: '1. IFMS 3.0 पर डीए एरियर बिल कैसे बनाएँ' },
        body: {
          en: 'Open IFMS 3.0 DDO Role → Disbursement Engine → Employee Management → Bills → DA Arrear Bill. Select Pay Commission (7th), arrear period, and DA rate (60% to 63%), run Process, verify every employee row against ShalaSahayak DA Arrear Sheet, upload office order, and e-Sign to Treasury.',
          hi: 'IFMS 3.0 डीडीओ लॉगिन में Disbursement Engine → Bills → DA Arrear Bill खोलें। अवधि व दर (60% से 63%) चुनें, शाला सहायक शीट से हर कार्मिक का मिलान करें, आदेश अपलोड कर कोषागार को ई-साइन भेजें।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'IFMS 3.0 Rajasthan Portal', hi: 'IFMS 3.0 राजस्थान पोर्टल' }, url: 'https://ifms.rajasthan.gov.in' },
    ],
  },
  'probation-rules-guide': {
    preset: 'probation-rules-guide',
    updatedISO: '2026-12-04',
    readMinutes: 5,
    category: { en: 'Probation & Fixation', hi: 'परिवीक्षा एवं स्थिरीकरण' },
    title: { en: '2-Year Probation Confirmation & Pay Fitting Rules in Rajasthan', hi: 'राजस्थान में 2-वर्ष परिवीक्षा स्थायीकरण व वेतन फ़िटिंग नियम' },
    summary: {
      en: 'Everything probation trainees need before completing 2 years: 30-day EOL threshold, satisfactory service report, Cell-1 placement, and arrear filing.',
      hi: '2 वर्ष परिवीक्षा पूर्ण होने से पूर्व आवश्यक नियम: 30 दिन EOL सीमा, संतोषजनक सेवा रिपोर्ट, सेल-1 स्थिरीकरण व एरियर।',
    },
    highlights: {
      en: ['Probation duration: 2 years on fixed remuneration (no DA/HRA during probation)', 'EOL up to 30 days does not extend probation; beyond 30 days extends probation day-for-day', 'Confirmation places pay at Cell-1 of post Level (e.g. L-10 = ₹33,800) with full DA & HRA'],
      hi: ['परिवीक्षा अवधि: 2 वर्ष नियत पारिश्रमिक पर (परिवीक्षा में DA/HRA देय नहीं)', '30 दिन तक का असाधारण अवकाश (EOL) परिवीक्षा नहीं बढ़ाता; उससे अधिक पर उतने दिन बढ़ती है', 'स्थायीकरण पर पद के पे-लेवल के सेल-1 (जैसे L-10 = ₹33,800) पर वेतन निर्धारण'],
    },
    sections: [
      {
        heading: { en: '1. Documents Required for Confirmation Proposal', hi: '1. स्थायीकरण प्रस्ताव हेतु आवश्यक दस्तावेज़' },
        body: {
          en: 'Submit appointment order, joining report, police & medical verification certificates, 2-year leave details certified by PEEO/Principal, satisfactory work performance certificate, and Shala Darpan service entry print to the Appointing Authority (DEO / Joint Director) 1 month before completion.',
          hi: 'नियुक्ति आदेश, कार्यग्रहण रिपोर्ट, पुलिस व मेडिकल सत्यापन, पीईईओ/प्रधानाचार्य प्रमाणित 2-वर्ष अवकाश विवरण तथा संतोषजनक कार्य प्रमाण-पत्र नियुक्ति अधिकारी (DEO/संयुक्त निदेशक) को 1 माह पूर्व प्रेषित करें।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'Shala Darpan Staff Window', hi: 'शाला दर्पण स्टाफ़ विंडो' }, url: 'https://rajshaladarpan.rajasthan.gov.in' },
    ],
  },
  'macp-rules-guide': {
    preset: 'macp-rules-guide',
    updatedISO: '2026-12-04',
    readMinutes: 6,
    category: { en: 'MACP / ACP', hi: 'MACP / ACP उन्नयन' },
    title: { en: 'MACP 9, 18, 27 Years Financial Upgradation Complete Guide', hi: 'MACP 9, 18, 27 वर्षीय वित्तीय उन्नयन (चयनित वेतनमान) गाइड' },
    summary: {
      en: 'How Rajasthan MACP/ACP works on completing 9, 18, 27 (and 10, 20, 30 for State Service) years of regular service, plus Pay Matrix cell fixation math.',
      hi: '9, 18, 27 (तथा राज्य सेवा हेतु 10, 20, 30) वर्ष सेवा पूर्ण होने पर MACP/ACP पात्रता एवं पे-मैट्रिक्स स्थिरीकरण गणित।',
    },
    highlights: {
      en: ['Fixation Rule: 1 notional vertical increment in existing Level, then equal or immediate next higher cell in upgraded Level', 'Subordinate / Ministerial / Class IV: 9, 18, 27 years | State Service: 10, 20, 30 years', 'Option Date: Employees can opt for fixation from date of eligibility OR date of next annual increment (1st July)'],
      hi: ['स्थिरीकरण नियम: वर्तमान लेवल में 1 नोशनल वृद्धि, फिर उच्च लेवल में समान या अगला उच्च सेल', 'अधीनस्थ/मंत्रालयिक/चतुर्थ श्रेणी: 9, 18, 27 वर्ष | राज्य सेवा: 10, 20, 30 वर्ष', 'विकल्प तिथि: पात्रता तिथि या आगामी 1 जुलाई वेतन वृद्धि तिथि से स्थिरीकरण का विकल्प'],
    },
    sections: [
      {
        heading: { en: '1. APAR & Service Book Verification Checklist', hi: '1. APAR एवं सेवा पुस्तिका सत्यापन चेक-लिस्ट' },
        body: {
          en: 'Ensure last 7 years APARs are completed without adverse remarks, no pending CCA disciplinary proceedings, child declaration (post-01.06.2002 norm), and continuous regular service entry in the Service Book before forwarding MACP proposal.',
          hi: 'पिछले 7 वर्षों के पूर्ण APAR, कोई लंबित CCA जांच नहीं होने का प्रमाण-पत्र, संतान संबंधी घोषणा-पत्र (01.06.2002 नियम) एवं अद्यतन सेवा पुस्तिका के साथ MACP प्रस्ताव भेजें।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'Rajasthan Finance Dept Pay Rules', hi: 'राजस्थान वित्त विभाग वेतन नियम' }, url: 'https://finance.rajasthan.gov.in' },
    ],
  },
  'rghs-guide': {
    preset: 'rghs-guide',
    updatedISO: '2026-12-04',
    readMinutes: 5,
    category: { en: 'Health & RGHS', hi: 'स्वास्थ्य एवं RGHS' },
    title: { en: 'RGHS OPD & IPD Limits, Card Download & Empanelled Hospitals Guide', hi: 'RGHS OPD/IPD सीमा, ई-कार्ड व अनुबंधित अस्पताल गाइड' },
    summary: {
      en: 'Navigate Rajasthan Government Health Scheme (RGHS) cashless IPD treatment, OPD medicine wallet, TID generation, and monthly deduction slabs.',
      hi: 'राजस्थान गवर्नमेंट हेल्थ स्कीम (RGHS) में कैशलेस IPD उपचार, OPD दवा सीमा, TID जनरेशन एवं मासिक कटौती स्लैब की पूरी जानकारी।',
    },
    highlights: {
      en: ['Cashless IPD treatment across Rajasthan government & empanelled private hospitals', 'Monthly deduction: ₹220 / ₹330 / ₹440 / ₹875 based on Basic Pay', 'Always verify Jan Aadhaar family member details & employee category on RGHS SSO portal'],
      hi: ['राजकीय एवं अनुबंधित निजी अस्पतालों में कैशलेस IPD उपचार सुविधा', 'मासिक कटौती: मूल वेतन के अनुसार ₹220 / ₹330 / ₹440 / ₹875', 'RGHS SSO पोर्टल पर जन-आधार परिवार विवरण व श्रेणी अद्यतन रखें'],
    },
    sections: [
      {
        heading: { en: '1. Using RGHS for OPD Medicines & Cashless IPD', hi: '1. OPD दवा एवं कैशलेस IPD हेतु RGHS का उपयोग' },
        body: {
          en: 'Show your RGHS e-Card at the empanelled hospital desk to generate a Prescription TID. Present the TID at any empanelled RGHS pharmacy or Confed store for cashless medicines. For planned IPD admission, carry RGHS card and Aadhaar for pre-authorization approval.',
          hi: 'अनुबंधित अस्पताल में RGHS ई-कार्ड दिखाकर प्रिस्क्रिप्शन TID बनवाएँ और अनुबंधित मेडिकल स्टोर/कॉनफेड से कैशलेस दवा प्राप्त करें। IPD भर्ती हेतु पूर्व-अनुमति (Pre-Auth) अस्पताल डेस्क से ऑनलाइन होती है।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'RGHS Official Portal', hi: 'RGHS आधिकारिक पोर्टल' }, url: 'https://rghs.rajasthan.gov.in' },
    ],
  },
  'income-tax-2627': {
    preset: 'income-tax-2627',
    updatedISO: '2026-12-04',
    readMinutes: 6,
    category: { en: 'Income Tax', hi: 'आयकर (FY 2026-27)' },
    title: { en: 'Income Tax FY 2026-27 (AY 2027-28): New vs Old Regime Guide for Employees', hi: 'आयकर FY 2026-27 (AY 2027-28): नई बनाम पुरानी कर व्यवस्था गाइड' },
    summary: {
      en: 'Compare New Tax Regime (₹75,000 standard deduction & higher Section 87A rebate threshold) against Old Regime (HRA, 80C, 80D, Home Loan 24b) for Rajasthan salaried employees.',
      hi: 'राजस्थान वेतनभोगी कर्मचारियों के लिए नई कर व्यवस्था (₹75,000 मानक कटौती व धारा 87A छूट) बनाम पुरानी व्यवस्था (HRA, 80C, 80D, होम लोन) तुलना।',
    },
    highlights: {
      en: ['New Regime: ₹75,000 Standard Deduction + simplified progressive slabs + enhanced Sec 87A rebate', 'Old Regime: Useful only when total exemptions (HRA + 80C ₹1.5L + 80D + Home Loan ₹2L) cross break-even', '4% Health & Education Cess applies on tax payable after rebate'],
      hi: ['नई व्यवस्था: ₹75,000 मानक कटौती + सरल स्लैब + बढ़ी हुई धारा 87A छूट', 'पुरानी व्यवस्था: केवल तभी लाभकारी जब कुल छूट (HRA + 80C + 80D + होम लोन) ब्रेक-ईवन से अधिक हो', 'देय कर पर 4% स्वास्थ्य एवं शिक्षा उपकर लागू'],
    },
    sections: [
      {
        heading: { en: '1. Preparing GA-55 & Submitting Regime Option to DDO', hi: '1. GA-55 तैयार करना एवं डीडीओ को कर विकल्प देना' },
        body: {
          en: 'Download your annual GA-55 from IFMS 3.0 / PayManager or compute it inside ShalaSahayak GA-55 Income Tax Form. Submit signed investment proofs (GPF, SI, LIC, Tuition Fee, Home Loan certificate) to your PEEO/DDO by January so final TDS is balanced in the February salary bill.',
          hi: 'IFMS 3.0 से GA-55 डाउनलोड करें या शाला सहायक GA-55 आयकर प्रपत्र में गणना करें। जनवरी तक GPF, SI, LIC व होम लोन प्रमाण-पत्र डीडीओ को दें ताकि फरवरी वेतन में अंतिम TDS समायोजित हो सके।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'Income Tax India e-Filing Portal', hi: 'आयकर भारत ई-फाइलिंग पोर्टल' }, url: 'https://www.incometax.gov.in' },
    ],
  },
  'ifms-sd-compliance': {
    preset: 'ifms-sd-compliance',
    updatedISO: '2026-12-04',
    readMinutes: 5,
    category: { en: 'DDO & School Ops', hi: 'डीडीओ एवं विद्यालय कार्य' },
    title: { en: 'IFMS 3.0 & Shala Darpan Monthly DDO Compliance Checklist', hi: 'IFMS 3.0 व शाला दर्पण मासिक डीडीओ अनुपालन चेक-लिस्ट' },
    summary: {
      en: 'A practical month-by-month checklist for Rajasthan PEEOs, Principals, and UDC/LDC clerks covering IFMS 3.0 auto-salary, Shala Darpan locks, and SNA grants.',
      hi: 'राजस्थान पीईईओ, प्रधानाचार्यों व लिपिकों हेतु IFMS 3.0 ऑटो-सैलरी, शाला दर्पण लॉक व SNA ग्रांट की मासिक चेक-लिस्ट।',
    },
    highlights: {
      en: ['1st–5th: Lock monthly MDM report, staff attendance & Shala Darpan daily data', '15th–20th: Audit IFMS 3.0 auto-generated salary innersheet for DA, HRA, RGHS, GPF & SI', 'March / April / July: Mandatory SI revision (Mar), Annual GPA (Apr) & Annual Increment (Jul)'],
      hi: ['1–5 तारीख: मासिक MDM रिपोर्ट, कार्मिक उपस्थिति व शाला दर्पण डेटा लॉक', '15–20 तारीख: IFMS 3.0 ऑटो-सैलरी इनरशीट में DA, HRA, RGHS, GPF व SI का ऑडिट', 'मार्च/अप्रैल/जुलाई: अनिवार्य SI संशोधन (मार्च), वार्षिक GPA (अप्रैल) व वेतन वृद्धि (जुलाई)'],
    },
    sections: [
      {
        heading: { en: '1. Zero-Objection Treasury Bill Discipline', hi: '1. शून्य-आपत्ति कोषागार बिल अनुशासन' },
        body: {
          en: 'Before the 20th of every month, run your salary innersheet through ShalaSahayak Salary Audit tools to catch wrong RGHS slabs after July increment, missed March SI enhancements, or un-updated HRA rates after transfer.',
          hi: 'प्रत्येक माह की 20 तारीख से पहले शाला सहायक वेतन ऑडिट टूल से इनरशीट जांचें ताकि जुलाई वृद्धि के बाद बदले RGHS स्लैब, मार्च SI या स्थानांतरण पर HRA त्रुटि पहले ही ठीक हो सके।',
        },
      },
    ],
    officialLinks: [
      { label: { en: 'IFMS 3.0 Portal', hi: 'IFMS 3.0 पोर्टल' }, url: 'https://ifms.rajasthan.gov.in' },
      { label: { en: 'Shala Darpan Rajasthan', hi: 'शाला दर्पण राजस्थान' }, url: 'https://rajshaladarpan.rajasthan.gov.in' },
    ],
  },
};

// =============================================================================
// RAS SYLLABUS & PRACTICE QUIZ DATA (SECTION 12)
// =============================================================================
export interface RasQuestion {
  id: string;
  topic: BilingualText;
  question: BilingualText;
  options: { en: string[]; hi: string[] };
  correctIndex: number;
  explanation: BilingualText;
}

export const RAS_PRACTICE_QUESTIONS: RasQuestion[] = [
  {
    id: 'ras-q1',
    topic: { en: 'Rajasthan History & Culture', hi: 'राजस्थान इतिहास एवं संस्कृति' },
    question: {
      en: 'Which ruler of Mewar constructed the Kirti Stambh (Vijay Stambh) at Chittorgarh Fort in commemoration of the victory over Malwa?',
      hi: 'मालवा विजय के उपलक्ष्य में चित्तौड़गढ़ दुर्ग में विजय स्तंभ (कीर्ति स्तंभ) का निर्माण मेवाड़ के किस शासक ने करवाया था?',
    },
    options: {
      en: ['Maharana Pratap', 'Maharana Kumbha', 'Maharana Sanga', 'Rana Hammir'],
      hi: ['महाराणा प्रताप', 'महाराणा कुम्भा', 'महाराणा सांगा', 'राणा हम्मीर'],
    },
    correctIndex: 1,
    explanation: {
      en: 'Maharana Kumbha built the 9-storey Vijay Stambh (1440–1448 CE) dedicated to Lord Vishnu after defeating Mahmud Khilji of Malwa at the Battle of Sarangpur.',
      hi: 'महाराणा कुम्भा ने सारंगपुर युद्ध में मालवा के महमूद खिलजी पर विजय के उपलक्ष्य में 9-मंजिला विजय स्तंभ (1440–1448 ई.) का निर्माण करवाया।',
    },
  },
  {
    id: 'ras-q2',
    topic: { en: 'Rajasthan Polity & Administration', hi: 'राजस्थान राजव्यवस्था एवं प्रशासन' },
    question: {
      en: 'Under which Article of the Indian Constitution is the Rajasthan Public Service Commission (RPSC) established?',
      hi: 'भारतीय संविधान के किस अनुच्छेद के अंतर्गत राजस्थान लोक सेवा आयोग (RPSC) की स्थापना का प्रावधान है?',
    },
    options: {
      en: ['Article 280', 'Article 315', 'Article 324', 'Article 352'],
      hi: ['अनुच्छेद 280', 'अनुच्छेद 315', 'अनुच्छेद 324', 'अनुच्छेद 352'],
    },
    correctIndex: 1,
    explanation: {
      en: 'Article 315 mandates Public Service Commissions for the Union and for each State. RPSC headquarters is located in Ajmer.',
      hi: 'अनुच्छेद 315 संघ व प्रत्येक राज्य के लिए लोक सेवा आयोग का प्रावधान करता है। RPSC का मुख्यालय अजमेर में स्थित है।',
    },
  },
  {
    id: 'ras-q3',
    topic: { en: 'Rajasthan Geography', hi: 'राजस्थान भूगोल' },
    question: {
      en: 'Which is the highest peak of the Aravalli Mountain Range in Rajasthan?',
      hi: 'राजस्थान में अरावली पर्वतमाला की सबसे ऊँची चोटी कौन-सी है?',
    },
    options: {
      en: ['Ser (1597 m)', 'Guru Shikhar (1722 m)', 'Dilwara (1442 m)', 'Jarga (1431 m)'],
      hi: ['सेर (1597 मी.)', 'गुरु शिखर (1722 मी.)', 'देलवाड़ा (1442 मी.)', 'जरगा (1431 मी.)'],
    },
    correctIndex: 1,
    explanation: {
      en: 'Guru Shikhar in Mount Abu (Sirohi district) stands at 1,722 metres above sea level and is the highest peak in the Aravalli range.',
      hi: 'सिरोही जिले के माउंट आबू में स्थित गुरु शिखर (1,722 मीटर) अरावली पर्वतमाला की सर्वोच्च चोटी है।',
    },
  },
  {
    id: 'ras-q4',
    topic: { en: 'Rajasthan Economy', hi: 'राजस्थान अर्थव्यवस्था' },
    question: {
      en: 'Which city in Rajasthan is NOT classified under the Y-Category (20% HRA) cities for Rajasthan Government employees?',
      hi: 'राजस्थान राजकीय कर्मचारियों के लिए इनमें से कौन-सा शहर Y-श्रेणी (20% HRA) शहरों में शामिल नहीं है?',
    },
    options: {
      en: ['Jaipur', 'Jodhpur', 'Udaipur', 'Bikaner'],
      hi: ['जयपुर', 'जोधपुर', 'उदयपुर', 'बीकानेर'],
    },
    correctIndex: 2,
    explanation: {
      en: 'The five Y-Category cities in Rajasthan for HRA are Jaipur, Jodhpur, Kota, Bikaner, and Ajmer. Udaipur falls under Z-Category (10% HRA).',
      hi: 'राजस्थान में HRA हेतु पाँच Y-श्रेणी शहर जयपुर, जोधपुर, कोटा, बीकानेर और अजमेर हैं। उदयपुर Z-श्रेणी (10% HRA) में आता है।',
    },
  },
  {
    id: 'ras-q5',
    topic: { en: 'Science & Environment', hi: 'विज्ञान एवं पर्यावरण' },
    question: {
      en: 'Keoladeo National Park (a UNESCO World Heritage Site) is located in which district of Rajasthan?',
      hi: 'यूनेस्को विश्व धरोहर स्थल केवलादेव राष्ट्रीय उद्यान राजस्थान के किस जिले में स्थित है?',
    },
    options: {
      en: ['Sawai Madhopur', 'Bharatpur', 'Alwar', 'Jaisalmer'],
      hi: ['सवाई माधोपुर', 'भरतपुर', 'अलवर', 'जैसलमेर'],
    },
    correctIndex: 1,
    explanation: {
      en: 'Keoladeo Ghana National Park in Bharatpur is a Ramsar wetland and UNESCO World Heritage Site famous for migratory birds.',
      hi: 'भरतपुर स्थित केवलादेव घना राष्ट्रीय उद्यान एक रामसर आर्द्रभूमि एवं यूनेस्को विश्व धरोहर स्थल है।',
    },
  },
];
