import type { BilingualText } from '../types/portal';
import type { PortalLauncherCardItem } from './portalLinks';

export type BlogCategoryId =
  | 'salary-da'
  | 'ifms-tax'
  | 'shaladarpan-udise'
  | 'peeo-orders'
  | 'shivira-exams'
  | 'mdm-rsr';

export type BlogPostSlug =
  | 'rajasthan-da-arrear-60-to-63-ifms-3-bill-process'
  | 'ifms-3-ga-55-download-income-tax-form-10e-guide'
  | 'rajasthan-8th-pay-commission-teacher-salary-fitment-table'
  | 'rajasthan-rte-admission-2026-27-age-limit-documents-guide'
  | '1st-july-annual-increment-ifms-3-order-peeo-checklist'
  | 'rajasthan-teacher-retirement-pension-dcrg-pl-encashment-guide'
  | 'macp-9-18-27-option-form-pay-fixation-rules-rajasthan'
  | 'shivira-panchang-2026-27-working-days-holidays-no-bag-day'
  | 'pm-poshan-mdm-rajasthan-cooking-cost-2026-register-guide'
  | 'shaladarpan-udise-plus-apaar-pen-krutidev-unicode-workflow'
  | 'rajasthan-teacher-apar-online-rajkaj-channel-list-2026'
  | 'rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide';

export interface BlogCategoryMeta {
  id: BlogCategoryId;
  labelEn: string;
  labelHi: string;
}

export const BLOG_CATEGORIES: BlogCategoryMeta[] = [
  { id: 'salary-da', labelEn: 'Salary & Arrears', labelHi: 'वेतन एवं एरियर' },
  { id: 'ifms-tax', labelEn: 'IFMS 3.0 & Tax', labelHi: 'IFMS 3.0 एवं आयकर' },
  { id: 'shaladarpan-udise', labelEn: 'ShalaDarpan & UDISE+', labelHi: 'शाला दर्पण एवं UDISE+' },
  { id: 'peeo-orders', labelEn: 'PEEO & School Orders', labelHi: 'PEEO एवं विद्यालय आदेश' },
  { id: 'shivira-exams', labelEn: 'Shivira & Exams', labelHi: 'शिविरा एवं परीक्षा' },
  { id: 'mdm-rsr', labelEn: 'MDM & RSR Rules', labelHi: 'MDM एवं RSR नियम' },
];

export interface BlogToolLink {
  href: string;
  titleEn: string;
  titleHi: string;
  noteEn: string;
  noteHi: string;
}

export interface BlogSection {
  headingEn: string;
  headingHi: string;
  bodyEn: string;
  bodyHi: string;
  bulletsEn?: string[];
  bulletsHi?: string[];
}

export interface BlogPost {
  slug: BlogPostSlug;
  category: BlogCategoryId;
  seoTitleEn: string; // <= 45 chars so with " | ShalaSahayak" it stays 50-60 chars
  titleEn: string;
  titleHi: string;
  metaDescriptionEn: string;
  metaDescriptionHi: string;
  officialRef: string;
  updatedISO: string;
  readMinutes: number;
  keywords: string[];
  tldr?: {
    effectiveDateEn: string;
    effectiveDateHi: string;
    keyRuleEn: string;
    keyRuleHi: string;
    applicabilityEn: string;
    applicabilityHi: string;
  };
  officialPdf?: {
    url: string;
    titleEn: string;
    titleHi: string;
    metaEn: string;
    metaHi: string;
  };
  portalLauncher?: {
    groupTitle: BilingualText;
    showServerChecker?: boolean;
    items: PortalLauncherCardItem[];
  };
  primaryTool: BlogToolLink;
  relatedTools: BlogToolLink[];
  referenceTable: {
    captionEn: string;
    captionHi: string;
    headersEn: string[];
    headersHi: string[];
    rows: string[][];
  };
  sections: BlogSection[];
  faqs: Array<{ qEn: string; qHi: string; aEn: string; aHi: string }>;
}

export const BLOG_POSTS_PART_1: BlogPost[] = [
  {
    slug: 'rajasthan-da-arrear-60-to-63-ifms-3-bill-process',
    category: 'salary-da',
    seoTitleEn: 'Rajasthan DA Arrear 60% to 63% IFMS 3.0',
    titleEn: 'Rajasthan DA Arrear 60% to 63%: IFMS 3.0 Bill Process & GPF Credit Rules',
    titleHi: 'राजस्थान DA एरियर 60% से 63%: IFMS 3.0 बिल प्रक्रिया एवं GPF जमा नियम',
    metaDescriptionEn: 'Step-by-step Rajasthan 60% to 63% DA arrear calculation for L-10, L-11, L-12 teachers with IFMS 3.0 DDO bill workflow and GPF-2004 credit rules.',
    metaDescriptionHi: 'राजस्थान शिक्षकों (L-10, L-11, L-12) के लिए 60% से 63% DA एरियर गणना, IFMS 3.0 DDO बिल प्रक्रिया और GPF-2004 जमा नियम।',
    officialRef: 'Rajasthan Finance Dept Order No. F.6(3)FD/Rules/2017 (7th CPC DA Revision)',
    updatedISO: '2026-10-18',
    readMinutes: 7,
    keywords: ['Rajasthan DA arrear 60 to 63', 'IFMS 3.0 DA arrear bill', 'GPF 2004 DA arrear credit', 'Rajasthan teacher DA 63 percent'],
    primaryTool: {
      href: '/utility/da-arrear-calculator-60-to-63',
      titleEn: 'Open 60% to 63% DA Arrear Calculator',
      titleHi: '60% से 63% DA एरियर कैलकुलेटर खोलें',
      noteEn: 'Compute month-by-month L-1 to L-24 DA arrears with instant A4 PDF export.',
      noteHi: 'माहवार L-1 से L-24 DA एरियर की सटीक गणना करें और A4 PDF डाउनलोड करें।',
    },
    relatedTools: [
      { href: '/utility/da-arrear-calculator-60-to-63', titleEn: 'Rajasthan DA Arrear Calculator (60% → 63%)', titleHi: 'DA एरियर कैलकुलेटर (60% → 63%)', noteEn: 'Month-by-month due vs drawn breakdown', noteHi: 'माहवार देय बनाम आहरित विवरण' },
      { href: '/rajasthan-7th-pay-salary-calculator', titleEn: 'Rajasthan 7th CPC Salary Calculator', titleHi: 'राजस्थान 7वां वेतनमान सैलरी कैलकुलेटर', noteEn: 'Full Gross, GPF, SI, RGHS & Net Pay', noteHi: 'सकल वेतन, GPF, SI, RGHS व शुद्ध वेतन' },
      { href: '/rajasthan-hra-rate-checker', titleEn: 'Rajasthan HRA City Rate Checker (10% / 20%)', titleHi: 'राजस्थान HRA शहर श्रेणी चेकर', noteEn: 'Verify Y-class 20% vs Z-class 10% HRA', noteHi: 'Y-श्रेणी 20% बनाम Z-श्रेणी 10% HRA जाँचें' },
      { href: '/da-order-rajasthan-ifms-salary-slip', titleEn: 'DA Orders & IFMS 3.0 Bill Hub', titleHi: 'DA आदेश एवं IFMS 3.0 हब', noteEn: 'Latest FD orders & treasury checklists', noteHi: 'नवीनतम वित्त आदेश व कोषालय चेकलिस्ट' },
    ],
    referenceTable: {
      captionEn: 'Worked 3% DA Arrear Table (60% → 63%) Across Key Rajasthan Teacher Pay Cells (4 Months)',
      captionHi: 'प्रमुख राजस्थान शिक्षक पे-लेवल हेतु 3% DA एरियर (60% → 63%) तालिका (4 माह)',
      headersEn: ['Pay Level & Post', 'Basic Pay (₹)', '60% Drawn DA', '63% Due DA', 'Monthly Diff (+3%)', '4-Month Arrear'],
      headersHi: ['पे-लेवल व पद', 'मूल वेतन (₹)', '60% आहरित DA', '63% देय DA', 'मासिक अंतर (+3%)', '4 माह का एरियर'],
      rows: [
        ['L-10 Teacher Gr-III (Cell 5)', '₹38,100', '₹22,860', '₹24,003', '₹1,143', '₹4,572'],
        ['L-10 Teacher Gr-III (Cell 8)', '₹41,600', '₹24,960', '₹26,208', '₹1,248', '₹4,992'],
        ['L-11 Sr. Teacher Gr-II (Cell 10)', '₹49,300', '₹29,580', '₹31,059', '₹1,479', '₹5,916'],
        ['L-12 School Lecturer (Cell 10)', '₹57,800', '₹34,680', '₹36,414', '₹1,734', '₹6,936'],
        ['L-16 Principal / PEEO (Cell 12)', '₹93,100', '₹55,860', '₹58,653', '₹2,793', '₹11,172'],
      ],
    },
    sections: [
      {
        headingEn: '1. Exact Formula for 60% to 63% Rajasthan DA Arrear',
        headingHi: '1. 60% से 63% राजस्थान DA एरियर का सटीक सूत्र',
        bodyEn: 'Under Rajasthan Finance Department Order F.6(3)FD/Rules/2017, Dearness Allowance is rounded to the nearest whole rupee each month independently for Drawn DA (60%) and Due DA (63%). Because independent rounding can vary by ₹1 compared to calculating a flat 3%, DDOs on IFMS 3.0 verify Drawn DA = round(Basic × 0.60) and Due DA = round(Basic × 0.63) month by month—especially when a teacher received a 1st July annual increment or MACP fixation mid-period.',
        bodyHi: 'राजस्थान वित्त विभाग आदेश F.6(3)FD/Rules/2017 के अनुसार प्रत्येक माह का आहरित DA (60%) एवं देय DA (63%) निकटतम पूर्ण रुपये में अलग-अलग राउंड किया जाता है। यदि अवधि के बीच 1 जुलाई की वार्षिक वेतनवृद्धि या MACP लगा हो, तो प्रत्येक माह के मूल वेतन पर अलग-अलग अंतर निकाला जाता है।',
      },
      {
        headingEn: '2. Cash Payment vs GPF-2004 / GPF Account Credit Rule',
        headingHi: '2. नकद भुगतान बनाम GPF / GPF-2004 खाते में जमा नियम',
        bodyEn: 'Rajasthan Finance Department DA orders clearly split the effective arrear window: arrears for the initial notified months are credited directly into the employee’s GPF account (for pre-2004 OPS appointees) or GPF-2004 account (for post-2004 OPS-restored staff), while cash disbursement starts from the salary month notified in the order. Employees who retired before bill generation receive 100% of their DA arrear in cash.',
        bodyHi: 'वित्त विभाग के आदेशानुसार प्रारंभिक माहों की DA एरियर राशि कार्मिक के GPF (2004 से पूर्व नियुक्त) या GPF-2004 खाते में जमा होती है, जबकि निर्धारित माह से नकद वेतन में बढ़ी हुई 63% दर जुड़ती है। सेवानिवृत्त कार्मिकों को संपूर्ण एरियर नकद देय होता है।',
        bulletsEn: [
          'Pre-01.01.2004 appointees: Arrear credited to existing GPF Account via IFMS 3.0 deduction schedule.',
          'Post-01.01.2004 appointees (OPS): Arrear credited to GPF-2004 ledger; verify SIPF portal passbook after TV number generation.',
          'Probationer trainees drawing fixed remuneration are not eligible for DA arrears during the 2-year probation period.',
        ],
        bulletsHi: [
          '01.01.2004 से पूर्व नियुक्त कार्मिकों का एरियर सामान्य GPF खाते में जमा होता है।',
          '01.01.2004 के बाद नियुक्त (OPS) कार्मिकों का एरियर GPF-2004 खाते में जमा होता है; TV नंबर जारी होने के बाद SIPF पोर्टल पर मिलान करें।',
          'परिवीक्षा काल (Probation) में नियत वेतन प्राप्त कार्मिकों को DA एरियर देय नहीं होता।',
        ],
      },
      {
        headingEn: '3. IFMS 3.0 DDO Step-by-Step DA Arrear Bill Checklist',
        headingHi: '3. IFMS 3.0 पर DDO द्वारा DA एरियर बिल तैयार करने की प्रक्रिया',
        bodyEn: 'Before forwarding the auto-processed DA arrear bill to the Treasury on IFMS 3.0, PEEO and DDO offices should audit three critical fields to avoid Treasury objection memos:',
        bodyHi: 'IFMS 3.0 पर कोषालय (Treasury) को DA एरियर बिल फॉरवर्ड करने से पूर्व PEEO/DDO कार्यालय को निम्न तीन बिंदुओं की अनिवार्य जाँच करनी चाहिए:',
        bulletsEn: [
          'Open Employee Disbursement Engine → Bills → Arrear Bills → DA Arrear and select the exact Bill Group & Pay Month range.',
          'Cross-check employees who joined on transfer mid-quarter: ensure Due-Drawn matches their LPC from the previous DDO.',
          'Verify Budget Head availability (2202-01/02) and e-Sign both Outer Sheet and GPF Schedule before Treasury submission.',
        ],
        bulletsHi: [
          'IFMS 3.0 → Disbursement Engine → Bills → Arrear Bills → DA Arrear में जाकर सही बिल ग्रुप व माह अवधि चुनें।',
          'स्थानांतरण होकर आए कार्मिकों की LPC से पूर्व आहरित वेतन का मिलान करें ताकि डबल-क्लेम आपत्ति न आए।',
          'बजट मद (2202) की उपलब्धता जाँचकर आउटर शीट व GPF शेड्यूल पर DSC / e-Sign करें।',
        ],
      },
    ],
    faqs: [
      {
        qEn: 'Is Rajasthan 60% to 63% DA arrear credited to GPF taxable under Income Tax?',
        qHi: 'क्या GPF-2004 में जमा हुआ DA एरियर आयकर के दायरे में आता है?',
        aEn: 'Yes. DA arrear credited to GPF/GPF-2004 is included in Gross Salary in GA-55. Under Old Regime, the GPF credit counts toward your Section 80C limit (₹1.50 Lakh).',
        aHi: 'हाँ, GPF/GPF-2004 में जमा DA एरियर GA-55 में सकल वेतन में जुड़ता है और पुरानी कर व्यवस्था में धारा 80C की ₹1.50 लाख सीमा में शामिल होता है।',
      },
      {
        qEn: 'Does 63% DA trigger another HRA revision in Rajasthan?',
        qHi: 'क्या 63% DA होने पर राजस्थान में HRA पुनः बढ़ेगा?',
        aEn: 'No. Rajasthan HRA revised from 9%/18% to 10%/20% when DA crossed 50%. The next HRA slab threshold triggers only when DA reaches 100% under 7th CPC rules.',
        aHi: 'नहीं, 50% DA पार होने पर HRA पहले ही 9%/18% से बढ़कर 10%/20% हो चुका है। अगला संशोधन 100% DA पर प्रस्तावित है।',
      },
    ],
  },
  {
    slug: 'ifms-3-ga-55-download-income-tax-form-10e-guide',
    category: 'ifms-tax',
    seoTitleEn: 'IFMS 3.0 GA-55 Download & Form 10E Guide',
    titleEn: 'IFMS 3.0 GA-55 Download, FY 2026-27 Income Tax & Form 10E Arrear Relief',
    titleHi: 'IFMS 3.0 से GA-55 डाउनलोड, FY 2026-27 आयकर गणना एवं फॉर्म 10E राहत गाइड',
    metaDescriptionEn: 'Download GA-55 annual salary statement from IFMS 3.0 ESS, compare FY 2026-27 Old vs New Tax Regime, and claim Section 89(1) arrear relief via Form 10E.',
    metaDescriptionHi: 'IFMS 3.0 ESS से GA-55 वार्षिक वेतन विवरण डाउनलोड करें, FY 2026-27 ओल्ड बनाम न्यू रिजीम तुलना करें व फॉर्म 10E से धारा 89(1) राहत लें।',
    officialRef: 'Income Tax Act 1961 (Sec 115BAC, Sec 89(1), Rule 21AA) & Rajasthan Treasury IFMS 3.0 ESS',
    updatedISO: '2026-10-18',
    readMinutes: 8,
    keywords: ['IFMS 3.0 GA-55 download', 'Rajasthan teacher income tax 2026-27', 'Form 10E Section 89(1) arrear relief', 'Old vs New tax regime Rajasthan'],
    primaryTool: {
      href: '/utility/ga-55-income-tax-calculator-old-vs-new-regime',
      titleEn: 'Open GA-55 Old vs New Tax Calculator (FY 2026-27)',
      titleHi: 'GA-55 ओल्ड बनाम न्यू आयकर कैलकुलेटर खोलें',
      noteEn: 'Enter your GA-55 figures and instantly compare New vs Old Regime savings with PDF sheet.',
      noteHi: 'अपने GA-55 आंकड़े भरकर ओल्ड व न्यू रिजीम की तुलना करें और PDF शीट निकालें।',
    },
    relatedTools: [
      { href: '/utility/ga-55-income-tax-calculator-old-vs-new-regime', titleEn: 'GA-55 Income Tax Calculator (FY 2026-27)', titleHi: 'GA-55 आयकर कैलकुलेटर (FY 2026-27)', noteEn: 'Budget 2025/26 slabs + ₹75k Std Deduction', noteHi: '₹75,000 मानक कटौती व 12L रिबेट सहित' },
      { href: '/utility/form-10e-income-tax-relief-section-89-1', titleEn: 'Form 10E & Section 89(1) Arrear Relief Calculator', titleHi: 'फॉर्म 10E एवं धारा 89(1) राहत कैलकुलेटर', noteEn: 'Multi-FY Table-A Annexure-I worksheet', noteHi: 'पूर्व वित्तीय वर्षों का Table-A विभाजन' },
      { href: '/compare/old-tax-regime-vs-new-tax-regime-rajasthan-teachers', titleEn: 'Old vs New Tax Regime Comparison Matrix', titleHi: 'ओल्ड बनाम न्यू रिजीम विस्तृत तुलना', noteEn: 'Break-even deduction chart for L-10 to L-16', noteHi: 'L-10 से L-16 के लिए ब्रेक-ईवन तालिका' },
      { href: '/utility/da-arrear-calculator-60-to-63', titleEn: 'DA Arrear Calculator', titleHi: 'DA एरियर कैलकुलेटर', noteEn: 'Verify arrear totals before filling Form 10E', noteHi: 'फॉर्म 10E हेतु एरियर राशि सत्यापित करें' },
    ],
    referenceTable: {
      captionEn: 'FY 2026-27 (AY 2027-28) New Regime u/s 115BAC vs Old Regime Break-Even for Rajasthan Teachers',
      captionHi: 'FY 2026-27 (AY 2027-28) राजस्थान शिक्षकों हेतु न्यू बनाम ओल्ड रिजीम तुलना',
      headersEn: ['Annual Gross Salary', 'New Regime Tax (₹75k Std Ded)', 'Old Regime Tax (₹2.5L Ded)', 'Old Regime Tax (₹4.5L Ded)', 'Better Regime'],
      headersHi: ['वार्षिक सकल वेतन', 'न्यू रिजीम कर (₹75k कटौती)', 'ओल्ड रिजीम (₹2.5L कटौती)', 'ओल्ड रिजीम (₹4.5L कटौती)', 'बेहतर विकल्प'],
      rows: [
        ['₹9,00,000 (L-10)', '₹0 (87A Rebate)', '₹33,800', '₹0', 'New Regime'],
        ['₹11,50,000 (L-11)', '₹0 (87A Rebate)', '₹85,800', '₹44,200', 'New Regime'],
        ['₹12,75,000 (L-12)', '₹0 (87A Rebate)', '₹1,14,400', '₹70,200', 'New Regime'],
        ['₹15,00,000 (L-14)', '₹97,500', '₹1,84,600', '₹1,22,200', 'New Regime'],
        ['₹18,50,000 (L-16)', '₹1,63,800', '₹2,93,800', '₹2,31,400', 'New Regime'],
      ],
    },
    sections: [
      {
        headingEn: '1. How to Download GA-55 From IFMS 3.0 ESS Portal',
        headingHi: '1. IFMS 3.0 ESS पोर्टल से GA-55 वार्षिक विवरण कैसे डाउनलोड करें',
        bodyEn: 'Every Rajasthan Government employee can download their official GA-55 (March-to-February salary & deduction ledger) directly without waiting for the DDO clerk:',
        bodyHi: 'प्रत्येक राजस्थान राज्य कार्मिक बिना किसी देरी के अपनी SSO ID के माध्यम से IFMS 3.0 ESS से आधिकारिक GA-55 स्टेटमेंट डाउनलोड कर सकता है:',
        bulletsEn: [
          'Log in to sso.rajasthan.gov.in → click IFMS 3.0 → select Employee Self Service (ESS).',
          'Navigate to Reports → GA-55 Employee Pay Detail Report → choose Financial Year 2026-27.',
          'Cross-check 12 monthly salary rows plus any DA arrear, Surrender (PL), or Festival Bonus rows against Form 26AS / AIS.',
        ],
        bulletsHi: [
          'sso.rajasthan.gov.in पर लॉगिन करें → IFMS 3.0 चुनें → Employee Self Service (ESS) खोलें।',
          'Reports → GA-55 Employee Pay Detail Report में जाकर वित्तीय वर्ष 2026-27 चुनें और PDF डाउनलोड करें।',
          '12 माह के वेतन के साथ-साथ DA एरियर, PL सरेंडर व बोनस की प्रविष्टियों का AIS / Form 26AS से मिलान करें।',
        ],
      },
      {
        headingEn: '2. Why Most Rajasthan Teachers Save More Under FY 2026-27 New Regime',
        headingHi: '2. FY 2026-27 में अधिकांश राजस्थान शिक्षकों के लिए नई कर व्यवस्था क्यों लाभदायक है',
        bodyEn: 'Under the revised Section 115BAC slabs effective for FY 2026-27, salaried employees receive a ₹75,000 Standard Deduction plus full Section 87A rebate up to ₹12,00,000 Net Taxable Income—making Gross Salary up to ₹12,75,000 completely tax-free without locking funds in tax-saving schemes. Only employees with ₹4.5 Lakh+ in combined Old Regime deductions (HRA + ₹1.5L 80C + ₹2L Home Loan Sec 24b + 80D) should test Old Regime in our side-by-side calculator.',
        bodyHi: 'FY 2026-27 की संशोधित नई कर व्यवस्था में ₹75,000 मानक कटौती और ₹12,00,000 कर योग्य आय तक धारा 87A की पूर्ण छूट मिलने से ₹12,75,000 तक सकल वेतन पूरी तरह कर-मुक्त हो जाता है। अतः अधिकांश L-10, L-11 व L-12 शिक्षकों का आयकर शून्य हो जाता है।',
      },
      {
        headingEn: '3. Filing Form 10E Online for Pay Fixation & DA Arrears (Section 89(1))',
        headingHi: '3. वेतन स्थिरीकरण व DA एरियर पर धारा 89(1) राहत हेतु फॉर्म 10E प्रक्रिया',
        bodyEn: 'When a lump-sum ACP/MACP fixation or multi-year DA arrear pushes your FY 2026-27 taxable income above ₹12,00,000 (breaking the 87A rebate cliff or jumping into a higher slab), Section 89(1) lets you spread those arrears back across the earlier financial years they actually belonged to. Always prepare Table-A Annexure-I in our Form 10E Calculator first, then submit Form 10E online under e-File → Income Tax Forms on incometax.gov.in BEFORE submitting your ITR.',
        bodyHi: 'यदि किसी वर्ष ACP/MACP या पुराने वेतन स्थिरीकरण का एकमुश्त एरियर मिलने से आपकी आय ₹12 लाख स्लैब से ऊपर चली जाती है, तो धारा 89(1) राहत के लिए ITR भरने से पूर्व e-Filing पोर्टल पर फॉर्म 10E (Annexure-I) ऑनलाइन सबमिट करना अनिवार्य है।',
      },
    ],
    faqs: [
      {
        qEn: 'Is Form 10E relief available if I choose the New Tax Regime?',
        qHi: 'क्या नई कर व्यवस्था चुनने पर भी धारा 89(1) फॉर्म 10E राहत मिलती है?',
        aEn: 'Yes. Section 89(1) arrear relief is fully allowed under both the New Tax Regime (115BAC) and the Old Tax Regime.',
        aHi: 'जी हाँ, धारा 89(1) के अंतर्गत एरियर कर राहत नई और पुरानी दोनों कर व्यवस्थाओं में समान रूप से अनुमन्य है।',
      },
      {
        qEn: 'What if I claim Section 89(1) in ITR without filing Form 10E?',
        qHi: 'यदि फॉर्म 10E भरे बिना ITR में धारा 89(1) राहत लिख दी जाए तो क्या होगा?',
        aEn: 'Income Tax CPC automatically disallows the relief under Section 143(1) intimation and raises a tax demand until Form 10E is filed and rectified.',
        aHi: 'बिना ऑनलाइन फॉर्म 10E सबमिट किए CPC धारा 143(1) में राहत अस्वीकार कर बकाया टैक्स डिमांड भेज देता है।',
      },
    ],
  },
  {
    slug: 'rajasthan-8th-pay-commission-teacher-salary-fitment-table',
    category: 'salary-da',
    seoTitleEn: 'Rajasthan 8th Pay Commission Teacher Table',
    titleEn: 'Rajasthan 8th Pay Commission Teacher Salary Fitment Table (L-10, L-11, L-12)',
    titleHi: 'राजस्थान 8वां वेतन आयोग शिक्षक वेतन फिटमेंट तालिका (L-10, L-11, L-12)',
    metaDescriptionEn: 'Projected Rajasthan 8th CPC salary matrix for Grade III (L-10), Senior Teacher (L-11), Lecturer (L-12) & Principal (L-16) across 1.92x, 2.08x, and 2.28x fitment factors.',
    metaDescriptionHi: 'राजस्थान तृतीय श्रेणी (L-10), वरिष्ठ अध्यापक (L-11), व्याख्याता (L-12) व प्रधानाचार्य (L-16) हेतु 8वें वेतन आयोग की अनुमानित फिटमेंट वेतन तालिका।',
    officialRef: '8th Central Pay Commission Terms of Reference & Rajasthan 7th CPC Pay Matrix Benchmark',
    updatedISO: '2026-10-18',
    readMinutes: 6,
    keywords: ['Rajasthan 8th pay commission teacher salary', '8th CPC fitment factor Rajasthan', 'L-10 L-11 L-12 8th pay matrix', 'Rajasthan teacher expected salary 2026'],
    primaryTool: {
      href: '/8th-pay-commission-salary-calculator',
      titleEn: 'Open 8th CPC Rajasthan Salary Estimator',
      titleHi: '8वां वेतन आयोग राजस्थान कैलकुलेटर खोलें',
      noteEn: 'Test 1.92x, 2.08x, 2.28x, or 2.86x fitment scenarios across L-1 to L-24.',
      noteHi: 'L-1 से L-24 के लिए विभिन्न फिटमेंट फैक्टर के अनुसार अनुमानित वेतन देखें।',
    },
    relatedTools: [
      { href: '/8th-pay-commission-salary-calculator', titleEn: '8th CPC Rajasthan Salary Calculator', titleHi: '8वां वेतन आयोग सैलरी कैलकुलेटर', noteEn: 'Interactive fitment factor comparison', noteHi: 'इंटरैक्टिव फिटमेंट फैक्टर तुलना' },
      { href: '/rajasthan-7th-pay-salary-calculator', titleEn: 'Current 7th CPC Rajasthan Salary Calculator', titleHi: 'वर्तमान 7वां वेतनमान सैलरी कैलकुलेटर', noteEn: 'Compare active 63% DA in-hand pay', noteHi: 'वर्तमान 63% DA इन-हैंड वेतन तुलना' },
      { href: '/promotion-pay-fixation-calculator', titleEn: 'RSR Promotion Pay Fixation Calculator', titleHi: 'RSR पदोन्नति वेतन स्थिरीकरण कैलकुलेटर', noteEn: 'Rule 24/26 Level jump & DNI Option', noteHi: 'नियम 24/26 लेवल जंप व DNI विकल्प' },
      { href: '/rajasthan-pension-gratuity-calculator', titleEn: 'OPS Pension & Gratuity Calculator', titleHi: 'OPS पेंशन एवं ग्रेच्युटी कैलकुलेटर', noteEn: 'See how higher basic lifts OPS pension', noteHi: 'उच्च मूल वेतन पर OPS पेंशन गणना' },
    ],
    referenceTable: {
      captionEn: 'Illustrative Rajasthan Teacher Entry Basic Pay Projection Under 8th CPC Fitment Scenarios',
      captionHi: '8वें वेतन आयोग के विभिन्न फिटमेंट फैक्टर पर राजस्थान शिक्षक प्रारंभिक मूल वेतन अनुमान',
      headersEn: ['Pay Level & Post', '7th CPC Entry Basic', '1.92x Fitment', '2.08x Fitment', '2.28x Fitment'],
      headersHi: ['पे-लेवल व पद', '7वां CPC मूल वेतन', '1.92x फिटमेंट', '2.08x फिटमेंट', '2.28x फिटमेंट'],
      rows: [
        ['L-10 Teacher Gr-III (L1/L2)', '₹33,800', '₹64,900', '₹70,300', '₹77,100'],
        ['L-11 Sr. Teacher Gr-II', '₹37,800', '₹72,600', '₹78,600', '₹86,200'],
        ['L-12 School Lecturer (PGT)', '₹44,300', '₹85,100', '₹92,100', '₹1,01,000'],
        ['L-14 Vice Principal / HM', '₹56,100', '₹1,07,700', '₹1,16,700', '₹1,27,900'],
        ['L-16 Principal / PEEO', '₹67,300', '₹1,29,200', '₹1,40,000', '₹1,53,400'],
      ],
    },
    sections: [
      {
        headingEn: '1. Understanding Fitment Factor vs Real Take-Home Salary Hike',
        headingHi: '1. फिटमेंट फैक्टर बनाम वास्तविक इन-हैंड वेतन वृद्धि को समझें',
        bodyEn: 'Many viral charts confuse a 2.08x fitment factor with a "108% salary hike." In reality, when a new Pay Commission resets Dearness Allowance (DA) from 60%–63% back to 0%, the fitment factor first absorbs the existing DA (1.60–1.63) and then adds a real net basic pay increase of roughly 18%–35%. For example, an L-10 teacher at ₹33,800 Basic + 63% DA (₹55,094 total) moving to ₹70,300 Basic at 0% DA gains ~27.6% in net Basic+DA before revised HRA.',
        bodyHi: 'अक्सर 2.08x फिटमेंट फैक्टर को वेतन दोगुना मान लिया जाता है, जबकि नए वेतन आयोग में वर्तमान 60%–63% DA शून्य (0%) होकर मूल वेतन में समाहित हो जाता है। वास्तविक शुद्ध वृद्धि (Net Real Hike) लगभग 18% से 35% के बीच रहती है।',
      },
      {
        headingEn: '2. Rajasthan State Adoption Timeline & Notional vs Cash Benefit',
        headingHi: '2. राजस्थान राज्य में 8वां वेतन आयोग लागू होने की प्रक्रिया',
        bodyEn: 'Historically, Rajasthan State Pay Committees (such as the Samant Committee during 7th CPC) align Rajasthan Revised Pay Rules with Central Pay Commission recommendations after Finance Department budget assessment. Teachers should watch two specific clauses: the effective notional date (typically 1st January) and the cash benefit commencement date notified by Rajasthan Finance Department.',
        bodyHi: 'पूर्व वेतन आयोगों की भाँति राजस्थान वित्त विभाग केंद्रीय अनुशंसाओं के पश्चात् राज्य वेतन समिति की रिपोर्ट के आधार पर संशोधित वेतनमान नियम लागू करता है, जिसमें नोशनल तिथि एवं नकद परिलाभ तिथि अलग-अलग अधिसूचित की जा सकती है।',
      },
      {
        headingEn: '3. Impact on OPS Pensioners, DCRG Cap & RGHS/GPF Slabs',
        headingHi: '3. OPS पेंशनर्स, DCRG सीमा व GPF/RGHS स्लैब पर प्रभाव',
        bodyEn: 'Because Rajasthan follows the Old Pension Scheme (OPS), any upward revision in Basic Pay directly multiplies Basic Pension (50% of revised Basic) and Commutation corpus for employees retiring after the effective date. GPF minimum subscription slabs and RGHS contribution brackets are revised separately by Rajasthan Finance Department notifications.',
        bodyHi: 'राजस्थान में पुरानी पेंशन योजना (OPS) लागू होने के कारण मूल वेतन में वृद्धि का सीधा लाभ 50% मूल पेंशन, कम्यूटेशन व PL नकदीकरण पर भी मिलता है।',
      },
    ],
    faqs: [
      {
        qEn: 'Is the 8th CPC fitment factor officially notified for Rajasthan yet?',
        qHi: 'क्या राजस्थान के लिए 8वें वेतन आयोग का फिटमेंट फैक्टर आधिकारिक रूप से तय हो गया है?',
        aEn: 'No. All fitment tables (1.92x, 2.08x, 2.28x) are analytical projections based on current 60%–63% DA merger math until the Pay Commission submits its final report and Rajasthan Finance Department issues Revised Pay Rules.',
        aHi: 'नहीं, जब तक वेतन आयोग की अंतिम रिपोर्ट व राजस्थान वित्त विभाग की अधिसूचना जारी न हो जाए, तब तक ये गणनाएँ अनुमानित (Projected) हैं।',
      },
    ],
  },
  {
    slug: 'rajasthan-rte-admission-2026-27-age-limit-documents-guide',
    category: 'shaladarpan-udise',
    seoTitleEn: 'Rajasthan RTE 2026-27 Age & Docs Guide',
    titleEn: 'Rajasthan RTE 25% Admission 2026-27: Age Limit, Cut-Off Date & Documents',
    titleHi: 'राजस्थान RTE 25% प्रवेश 2026-27: आयु सीमा, कट-ऑफ तिथि एवं दस्तावेज़ गाइड',
    metaDescriptionEn: 'Check exact Rajasthan RTE 25% free admission age eligibility for PP3+, PP4+, PP5+ & Class 1 on rajpsp.nic.in with income limit, catchment rule, and document checklist.',
    metaDescriptionHi: 'राजस्थान RTE 25% निःशुल्क प्रवेश (PP3+, PP4+, PP5+ व कक्षा 1) हेतु सटीक आयु सीमा, आय सीमा, कैचमेंट नियम व दस्तावेज़ सूची।',
    officialRef: 'Directorate of Elementary Education Bikaner — Rajasthan RTE 25% Admission Guidelines (rajpsp.nic.in)',
    updatedISO: '2026-10-18',
    readMinutes: 6,
    keywords: ['Rajasthan RTE admission 2026-27 age limit', 'RTE Rajasthan PP3+ age calculator', 'rajpsp.nic.in RTE documents', 'RTE 25 percent admission Rajasthan'],
    primaryTool: {
      href: '/rte-admission-age-calculator',
      titleEn: 'Check Child RTE Age Eligibility Instantly',
      titleHi: 'बालक की RTE आयु पात्रता तुरंत जाँचें',
      noteEn: 'Calculate exact Years-Months-Days as on cut-off date & export Eligibility PDF.',
      noteHi: 'कट-ऑफ तिथि पर सटीक वर्ष-माह-दिन निकालें और पात्रता PDF डाउनलोड करें।',
    },
    relatedTools: [
      { href: '/rte-admission-age-calculator', titleEn: 'Rajasthan RTE 25% Age Calculator', titleHi: 'राजस्थान RTE 25% आयु कैलकुलेटर', noteEn: 'PP3+, PP4+, PP5+ & Class 1 matrix', noteHi: 'PP3+ से कक्षा 1 पात्रता तालिका' },
      { href: '/school-tc-bonafide-certificate-maker', titleEn: 'School TC & Bonafide PDF Maker', titleHi: 'TC व बोनाफाइड प्रमाण-पत्र मेकर', noteEn: 'Generate bilingual Study/DOB certificates', noteHi: 'द्विभाषी जन्म तिथि व अध्ययन प्रमाण-पत्र' },
      { href: '/shivira-working-days-calculator', titleEn: 'Shivira Working Days & RTE Hours Counter', titleHi: 'शिविरा कार्य दिवस व RTE घंटे काउंटर', noteEn: 'Verify 200/220 RTE instructional days', noteHi: 'RTE 200/220 शिक्षण दिवस सत्यापन' },
    ],
    referenceTable: {
      captionEn: 'Rajasthan RTE 25% Entry Class Age Bands (As on Notified Cut-Off Date)',
      captionHi: 'राजस्थान RTE 25% प्रवेश कक्षा हेतु निर्धारित आयु सीमा (कट-ऑफ तिथि अनुसार)',
      headersEn: ['Entry Class', 'Minimum Age', 'Maximum Age (Strict)', 'Portal Category'],
      headersHi: ['प्रवेश कक्षा', 'न्यूनतम आयु', 'अधिकतम आयु (सीमा)', 'पोर्टल श्रेणी'],
      rows: [
        ['PP3+ (Nursery)', '3 Years 0 Days', 'Less than 4 Years', 'Pre-Primary Entry'],
        ['PP4+ (LKG)', '4 Years 0 Days', 'Less than 5 Years', 'Pre-Primary Entry'],
        ['PP5+ (UKG)', '5 Years 0 Days', 'Less than 6 Years', 'Pre-Primary Entry'],
        ['Class 1 (NEP 2020)', '6 Years 0 Days', 'Less than 7 Years', 'Primary Entry'],
      ],
    },
    sections: [
      {
        headingEn: '1. Rajasthan RTE 25% Age Cut-Off & Entry Class Rules',
        headingHi: '1. राजस्थान RTE 25% आयु कट-ऑफ एवं प्रवेश कक्षा नियम',
        bodyEn: 'Every admission cycle, the Directorate of Elementary Education (Bikaner) publishes the official RTE 25% time-frame on the Private School Portal (rajpsp.nic.in). A child must meet the exact lower and upper age boundary for the school’s notified entry class (PP3+ or Class 1) on the cut-off date (usually 31 March or 31 July as per the session notification). Even a 1-day mismatch causes automatic rejection during document verification.',
        bodyHi: 'प्रारंभिक शिक्षा निदेशालय बीकानेर प्रतिवर्ष rajpsp.nic.in पोर्टल पर RTE 25% प्रवेश कैलेंडर जारी करता है। प्रवेश हेतु बालक की आयु निर्धारित कट-ऑफ तिथि पर PP3+ (3–4 वर्ष) या कक्षा 1 (6–7 वर्ष) की सटीक सीमा में होनी चाहिए।',
      },
      {
        headingEn: '2. Disadvantaged Group vs Weaker Section Income Limit (₹2.50 Lakh)',
        headingHi: '2. असुविधाग्रस्त समूह एवं दुर्बल वर्ग (₹2.50 लाख आय सीमा)',
        bodyEn: 'Under Rajasthan RTE rules, families apply under either Disadvantaged Group (SC, ST, Orphan, HIV/Cancer affected, War Widow child, BPL, or OBC/MBC with annual income <= ₹2.50 Lakh) OR Weaker Section (any category with annual parental income <= ₹2.50 Lakh). Always upload a current, signed income certificate in the latest prescribed Rajasthan format.',
        bodyHi: 'असुविधाग्रस्त समूह (SC/ST/अनाथ/युद्ध विधवा/BPL/OBC-MBC <= ₹2.50 लाख) अथवा दुर्बल वर्ग (सभी वर्ग जिनकी वार्षिक पारिवारिक आय ₹2.50 लाख या कम है) के अभिभावक अधिकतम 5 विद्यालयों का ऑनलाइन चयन कर सकते हैं।',
      },
      {
        headingEn: '3. Catchment Area (Ward / Gram Panchayat) Priority & Online Lottery',
        headingHi: '3. कैचमेंट एरिया (वार्ड / ग्राम पंचायत) प्राथमिकता व ऑनलाइन लॉटरी',
        bodyEn: 'Parents can choose up to 5 private schools within their Ward (Urban) or Gram Panchayat (Rural) catchment area. Proof of residence (Jan Aadhaar, Ration Card, Voter ID, or Electricity/Water Bill) must match the school’s catchment boundary so that the online lottery preference order remains valid at school reporting.',
        bodyHi: 'शहरी क्षेत्र में समान वार्ड तथा ग्रामीण क्षेत्र में समान ग्राम पंचायत के विद्यालयों को प्राथमिकता दी जाती है। ऑनलाइन लॉटरी के बाद मूल दस्तावेजों का विद्यालय स्तर पर भौतिक सत्यापन अनिवार्य है।',
      },
    ],
    faqs: [
      {
        qEn: 'Can a 5-year-old child apply for Class 1 under Rajasthan RTE?',
        qHi: 'क्या 5 वर्ष का बच्चा राजस्थान RTE में कक्षा 1 के लिए आवेदन कर सकता है?',
        aEn: 'Under NEP 2020 norms adopted by Rajasthan, Class 1 requires 6+ years (under 7 years). A 5-year-old child is eligible for PP5+ (UKG) wherever offered as entry class.',
        aHi: 'NEP 2020 के तहत कक्षा 1 हेतु न्यूनतम 6 वर्ष आयु अनिवार्य है; 5 वर्ष के बालक PP5+ (UKG) हेतु पात्र होते हैं।',
      },
    ],
  },
  {
    slug: '1st-july-annual-increment-ifms-3-order-peeo-checklist',
    category: 'peeo-orders',
    seoTitleEn: '1st July Increment Order & IFMS Checklist',
    titleEn: '1st July Annual Increment Order: IFMS 3.0 Auto-Process & PEEO Checklist',
    titleHi: '1 जुलाई वार्षिक वेतनवृद्धि आदेश: IFMS 3.0 प्रक्रिया एवं PEEO चेकलिस्ट',
    metaDescriptionEn: 'Generate Rajasthan 1st July Annual Increment orders for PEEO schools, verify 6-month qualifying service & EOL rules, and audit IFMS 3.0 auto-increment.',
    metaDescriptionHi: 'PEEO विद्यालयों हेतु 1 जुलाई वार्षिक वेतनवृद्धि आदेश बनाएँ, 6 माह अर्हकारी सेवा व EOL नियम जाँचें तथा IFMS 3.0 ऑटो-इन्क्रीमेंट सत्यापित करें।',
    officialRef: 'Rajasthan Civil Services (Revised Pay) Rules 2017 — Rule 14 (Date of Next Increment: 1st July)',
    updatedISO: '2026-10-18',
    readMinutes: 6,
    keywords: ['1st July annual increment Rajasthan', 'PEEO increment order maker', 'IFMS 3.0 annual increment checklist', 'RSR Rule 14 increment eligibility'],
    primaryTool: {
      href: '/peeo-annual-increment-maker',
      titleEn: 'Open PEEO 1st July Increment Order Maker',
      titleHi: 'PEEO 1 जुलाई वेतनवृद्धि आदेश मेकर खोलें',
      noteEn: 'Generate bulk multi-staff Rajasthan Pay Matrix increment orders & PDF.',
      noteHi: 'एक क्लिक में संपूर्ण स्टाफ का 1 जुलाई वेतनवृद्धि आदेश एवं PDF बनाएँ।',
    },
    relatedTools: [
      { href: '/peeo-annual-increment-maker', titleEn: 'PEEO Increment Order Maker', titleHi: 'PEEO वार्षिक वेतनवृद्धि मेकर', noteEn: 'Auto L-1 to L-24 next Pay Matrix cell', noteHi: 'ऑटोमैटिक अगला पे-मैट्रिक्स सेल' },
      { href: '/promotion-pay-fixation-calculator', titleEn: 'RSR Promotion Pay Fixation (DNI Option)', titleHi: 'RSR पदोन्नति स्थिरीकरण (DNI विकल्प)', noteEn: 'Check Option-II 1st July DNI impact', noteHi: '1 जुलाई DNI विकल्प-II की तुलना' },
      { href: '/auto-fixation-arrear-calculator', titleEn: 'Pay Fixation & Arrear Sheet Maker', titleHi: 'वेतन स्थिरीकरण एरियर शीट मेकर', noteEn: 'Generate Service Book fixation sheets', noteHi: 'सर्विस बुक स्थिरीकरण पत्रक' },
      { href: '/hindi-annual-increment-order-maker', titleEn: 'Hindi Annual Increment Order Format', titleHi: 'वार्षिक वेतनवृद्धि हिंदी आदेश फॉर्मेट', noteEn: 'Official printable office order', noteHi: 'कार्यालय आदेश प्रिंट फॉर्मेट' },
    ],
    referenceTable: {
      captionEn: '1st July Annual Increment Eligibility Matrix Under Rajasthan Revised Pay Rules 2017',
      captionHi: 'राजस्थान संशोधित वेतन नियम 2017 के तहत 1 जुलाई वेतनवृद्धि पात्रता तालिका',
      headersEn: ['Service Situation', '6-Month Rule Met?', '1st July Increment Status'],
      headersHi: ['सेवा परिस्थिति', '6 माह सेवा पूर्ण?', '1 जुलाई वेतनवृद्धि स्थिति'],
      rows: [
        ['Regular employee continuous duty (Jul–Jun)', 'Yes (12 Months)', 'Admissible — 1 cell vertically down'],
        ['Confirmed after Probation on or before 1st Jan', 'Yes (>= 6 Months)', 'Admissible on 1st July'],
        ['Confirmed after Probation on 15th Feb', 'No (< 6 Months)', 'Deferred to 1st July of NEXT year'],
        ['Extraordinary Leave (EOL) without medical cert', 'Postponed by EOL days', 'Shifted if qualifying service < 6 months'],
        ['Under Suspension / Penalty of Withholding', 'Stopped per order', 'Hold until departmental review order'],
      ],
    },
    sections: [
      {
        headingEn: '1. Uniform 1st July Increment Rule & 6-Month Qualifying Service',
        headingHi: '1. एकसमान 1 जुलाई वेतनवृद्धि एवं 6 माह अर्हकारी सेवा नियम',
        bodyEn: 'Under Rule 14 of Rajasthan Revised Pay Rules 2017, all regular state employees receive a single uniform Date of Next Increment (DNI) on 1st July each year—provided they have completed at least 6 months of qualifying duty in the current Pay Matrix cell between 2nd July and 1st July. Each increment moves the employee exactly one cell vertically down (~3%, rounded to nearest ₹100) within the same Pay Level.',
        bodyHi: 'राजस्थान संशोधित वेतन नियम 2017 के नियम 14 के अनुसार सभी नियमित कार्मिकों की वार्षिक वेतनवृद्धि 1 जुलाई को देय होती है, बशर्ते उन्होंने उस पे-सेल में कम से कम 6 माह की अर्हकारी सेवा पूर्ण की हो।',
      },
      {
        headingEn: '2. Auditing IFMS 3.0 Auto-Increment Before July Salary Freeze',
        headingHi: '2. जुलाई वेतन बिल से पूर्व IFMS 3.0 ऑटो-इन्क्रीमेंट सत्यापन',
        bodyEn: 'Even though IFMS 3.0 automatically proposes annual increments in late June, PEEOs and DDOs must audit every staff member’s proposed Basic Pay before auto-salary processing:',
        bodyHi: 'IFMS 3.0 पर जून के अंतिम सप्ताह में ऑटो-इन्क्रीमेंट प्रस्तावित होने के बाद भी PEEO/DDO को जुलाई वेतन लॉक होने से पूर्व निम्न जाँच अनिवार्यतः करनी चाहिए:',
        bulletsEn: [
          'Verify newly confirmed teachers (post-2-year probation): check confirmation date strictly against the 6-month cutoff.',
          'Hold increment manually on IFMS 3.0 for staff on unauthorized absence, EOL without medical grounds, or CCA penalty.',
          'Issue signed PEEO/Principal Office Order in Hindi/English and paste verified entries into every employee’s Service Book.',
        ],
        bulletsHi: [
          'स्थायीकरण (Probation Confirmation) प्राप्त नए शिक्षकों की स्थायीकरण तिथि से 6 माह की अवधि जाँचें।',
          'अवैतनिक अवकाश (EOL) या अनुशासनात्मक दंड वाले कार्मिकों का इन्क्रीमेंट IFMS 3.0 पर रोकें।',
          'हस्ताक्षरित कार्यालय आदेश जारी कर प्रत्येक कार्मिक की सेवा पुस्तिका (Service Book) में इंद्राज करवाएँ।',
        ],
      },
    ],
    faqs: [
      {
        qEn: 'Does a teacher retiring on 30th June get the notional 1st July increment for pension?',
        qHi: 'क्या 30 जून को सेवानिवृत्त होने वाले शिक्षक को पेंशन हेतु 1 जुलाई की नोशनल वेतनवृद्धि मिलती है?',
        aEn: 'Following Supreme Court and Rajasthan Finance Department clarifications, employees completing 12 full months of service up to 30th June are eligible for one notional increment strictly for pension calculation (not for gratuity/PL unless notified).',
        aHi: 'सुप्रीम कोर्ट व वित्त विभाग के निर्देशानुसार 30 जून को पूरे 12 माह सेवा पूर्ण कर सेवानिवृत्त होने वाले कार्मिकों को पेंशन गणना हेतु एक नोशनल इन्क्रीमेंट का लाभ देय है।',
      },
    ],
  },
];
