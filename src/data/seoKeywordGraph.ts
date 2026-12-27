import type { BilingualText } from '../types/portal';
import { getRoutePath, type AppRoute } from '../utils/routes';

export interface SemanticInterlink {
  href: string;
  anchor: BilingualText;
  clusterLabel: BilingualText;
}

export interface GscIntentFaq {
  question: BilingualText;
  answer: BilingualText;
}

interface SeoClusterDefinition {
  id: string;
  label: BilingualText;
  /** Verified live paths belonging to this search-intent cluster */
  paths: string[];
  /** Curated high-intent Rajasthan GSC search terms (clean, natural, zero spam) */
  keywords: string[];
  /** Authoritative Schema.org Thing entities for Google Knowledge Graph */
  entities: string[];
  /** Primary interlink cards pointing into this cluster from other tools */
  primaryLinks: Array<{ href: string; anchor: BilingualText }>;
  /** Adjacent clusters for strong cross-cluster topical PageRank flow */
  neighborClusters: string[];
  /** High-CTR factual Q&A matching top real Google searches */
  faqs: GscIntentFaq[];
}

export const SEO_CLUSTERS: SeoClusterDefinition[] = [
  {
    id: 'shaladarpan-staff-beneficiary',
    label: { en: 'ShalaDarpan & Portals', hi: 'शाला दर्पण व पोर्टल' },
    paths: [
      '/portals',
      '/shaladarpan-school-login',
      '/shaladarpan-staff-login',
      '/shaladarpan-beneficiary-portal-login',
      '/rajasthan-school-search',
      '/shaladarpan-student-portal-login',
      '/shaladarpan-tools',
      '/local-data-hub-parser',
      '/shaladarpan-smart-ict-auto',
      '/shaladarpan-staff-attendance-auto',
      '/shaladarpan-marks-auto-update',
      '/shaladarpan-admission-auto-filler',
      '/lado-scholarship-auto-script',
      '/ftb-library-demand-register',
      '/udise-pen-transport-voucher',
      '/utility/shala-darpan-sso-photo-signature-resizer',
      '/utility/ifms-3-shala-darpan-monthly-ddo-compliance-guide',
      '/guide/shala-darpan-staff-window-beneficiary-lado-udise-guide',
      '/pillar/shaladarpan-udise-digital-school-tools',
    ],
    keywords: [
      'shala darpan staff window',
      'shala darpan school login sd4',
      'shala darpan school login sd 1',
      'shala darpan sd3',
      'shala darpan school login beneficiary',
      'sd bsp portal',
      'bsp portal school login',
      'shala darpan bsp portal',
      'shala darpan scholarship portal',
      'staff window login rajasthan',
      'staff login new',
      'rajshaladarpan rajasthan gov in',
      'rajasthan teacher sso login',
      'beneficiary portal shala darpan',
      'lado beneficiary search portal',
      'udise progression module 2026-27',
      'shala darpan employee search by name',
      'ftb distribution demand register',
      'shala darpan sr number',
      'शाला दर्पण स्टाफ कॉर्नर लॉगिन',
    ],
    entities: [
      'ShalaDarpan Staff Window Rajasthan',
      'ShalaDarpan Beneficiary Scheme Portal',
      'Lado Protsahan Yojana Portal Rajasthan',
      'UDISE+ Student Progression Module 2026-27',
    ],
    primaryLinks: [
      {
        href: '/mdm-cook-salary-shaladarpan-staff-hub',
        anchor: {
          en: 'ShalaDarpan Staff Window, Beneficiary & MDM Hub',
          hi: 'शाला दर्पण स्टाफ विंडो, बेनिफिशियरी व MDM हब',
        },
      },
      {
        href: '/lado-scholarship-auto-script',
        anchor: {
          en: 'Lado Beneficiary Portal & Scholarship Helper',
          hi: 'लाडो बेनिफिशियरी पोर्टल एवं छात्रवृत्ति हेल्पर',
        },
      },
      {
        href: '/udise-pen-transport-voucher',
        anchor: {
          en: 'UDISE+ Student Progression Module 2026-27 & PEN',
          hi: 'UDISE+ स्टूडेंट प्रोग्रेशन मॉड्यूल 2026-27 व PEN',
        },
      },
      {
        href: '/local-data-hub-parser',
        anchor: {
          en: 'ShalaDarpan Employee Search & Local Data Hub',
          hi: 'शाला दर्पण कार्मिक व विद्यार्थी डेटाबेस हब',
        },
      },
    ],
    neighborClusters: ['shivira-panchang', 'mdm-poshan-transport', 'ifms-ddo-bills'],
    faqs: [
      {
        question: {
          en: 'How do Rajasthan teachers log in to ShalaDarpan Staff Window and Beneficiary Portal?',
          hi: 'राजस्थान के शिक्षक शाला दर्पण स्टाफ विंडो और बेनिफिशियरी पोर्टल पर लॉगिन कैसे करें?',
        },
        answer: {
          en: 'Teachers can open ShalaDarpan Staff Window (Staff Corner) using their 7-digit Staff NIC-SD ID for online CL/PL leave apply, APAR, and attendance, while schools use ShalaDarpan School Login and Beneficiary Scheme Portal for Lado Yojana, scholarship, and FTB verification. Direct quick-access links are available in the top portal bar on every non-calculator page.',
          hi: 'शिक्षक अपने स्टाफ NIC-SD आईडी से शाला दर्पण स्टाफ विंडो (Staff Corner) पर ऑनलाइन CL/PL आवेदन व APAR भर सकते हैं, तथा विद्यालय शाला दर्पण स्कूल लॉगिन व बेनिफिशियरी स्कीम पोर्टल से लाडो योजना, छात्रवृत्ति व FTB सत्यापन करते हैं। ऊपर त्वरित पोर्टल पट्टी में सीधे लिंक दिए गए हैं।',
        },
      },
    ],
  },
  {
    id: 'shivira-panchang',
    label: { en: 'Shivira Panchang 2026-27', hi: 'शिविरा पंचांग 2026-27' },
    paths: [
      '/shivira-calendar',
      '/shivira-annual-holidays-pdf',
      '/shivira-monthly-activities-planner',
      '/utility/shivira-panchang-academic-calendar-2026-27',
      '/guide/shivira-panchang-2026-27-december-sheetkalin-avkash-guide',
      '/pillar/shivira-panchang-academic-calendar',
    ],
    keywords: [
      'shivira december 2026',
      'shivira panchang 2026 27 pdf',
      'shivira december 2026 calendar',
      'shivira calendar january 2027',
      'sheetkalin avkash 2026 rajasthan',
      'शिविरा पंचांग 2026 27 राजस्थान',
      'राजस्थान शिक्षा विभाग शिविरा पंचांग 2026 27',
      'shivira panchang 2026 27 october',
      'garmi ki chhutiyan kab padegi',
      'school shivira panchang 2026-27',
    ],
    entities: [
      'Rajasthan Education Department Shivira Panchang 2026-27',
      'Sheetkalin Avkash 2026 Rajasthan',
      'Directorate of Secondary Education Bikaner Calendar',
    ],
    primaryLinks: [
      {
        href: '/utility/shivira-panchang-academic-calendar-2026-27',
        anchor: {
          en: 'Shivira Panchang 2026-27 Calendar (Dec 2026 & Jan 2027 PDF)',
          hi: 'शिविरा पंचांग 2026-27 कैलेंडर (दिसंबर 2026 व जनवरी 2027 PDF)',
        },
      },
      {
        href: '/shivira-annual-holidays-pdf',
        anchor: {
          en: 'Sheetkalin Avkash 2026 & Shivira Annual Holidays PDF',
          hi: 'शीतकालीन अवकाश 2026 व शिविरा वार्षिक अवकाश सूची PDF',
        },
      },
      {
        href: '/shivira-monthly-activities-planner',
        anchor: {
          en: 'Shivira Monthly Activities & No-Bag-Day Saturday Planner',
          hi: 'शिविरा मासिक उत्सव, PTM व नो-बैग-डे शनिवार प्लानर',
        },
      },
    ],
    neighborClusters: ['timetable-peeo-admin', 'rbse-exam-cce', 'shaladarpan-staff-beneficiary'],
    faqs: [
      {
        question: {
          en: 'When is Sheetkalin Avkash (Winter Vacation) in Rajasthan Shivira Panchang December 2026?',
          hi: 'शिविरा पंचांग दिसंबर 2026 के अनुसार राजस्थान में शीतकालीन अवकाश (Sheetkalin Avkash) कब है?',
        },
        answer: {
          en: 'As per the Rajasthan Education Department Shivira Panchang 2026-27, Winter Vacation (Sheetkalin Avkash) is scheduled in late December (typically 25 December 2026 to 05 January 2027, subject to Bikaner Directorate notifications), alongside Half-Yearly Examinations in December and PTM/Utsav dates.',
          hi: 'राजस्थान शिक्षा विभाग शिविरा पंचांग 2026-27 के अनुसार शीतकालीन अवकाश (Sheetkalin Avkash) दिसंबर के अंतिम सप्ताह (सामान्यतः 25 दिसंबर 2026 से 05 जनवरी 2027, निदेशालय बीकानेर आदेशानुसार) तथा अर्धवार्षिक परीक्षाएँ दिसंबर माह में निर्धारित रहती हैं।',
        },
      },
    ],
  },
  {
    id: 'ifms-ddo-bills',
    label: { en: 'IFMS 3.0 & DDO Office', hi: 'IFMS 3.0 व DDO कार्यालय' },
    paths: [
      '/rajasthan-sso-login',
      '/ifms-3-login',
      '/paymanager-login',
      '/rghs-login',
      '/rajkaj-login',
      '/office-desk',
      '/da-order-rajasthan-ifms-salary-slip',
      '/ddo-budget-allotment-tracker',
      '/new-joinee-first-bill-checklist',
      '/ga-90-absentee-statement-maker',
      '/ga-141-continuous-service-certificate',
      '/sr-5-6-7-unserviceable-store-register',
      '/utility/sna-single-nodal-account-tracker',
      '/utility/docx-ddo-sanction-increment-relieving-templates',
      '/compare/ifms-3-vs-paymanager-rajasthan',
      '/guide/ifms-3-rajasthan-salary-slip-bill-status-guide',
      '/pillar/ifms-ddo-salary-audit-accounts',
    ],
    keywords: [
      'ifms 3.0 rajasthan',
      'ifms 3.0 salary slip rajasthan pdf download',
      'ifms 3.0 paymanager salary slip',
      'ifms 3.0 salary status rajasthan',
      'ifms bill status rajasthan',
      'treasury bill status check rajasthan',
      'sso ifms 3.0 login',
      'ddo wise expenditure report',
      'ddo utility rajasthan',
      'ga 90 absentee statement',
    ],
    entities: [
      'IFMS 3.0 Government of Rajasthan',
      'PayManager Rajasthan Treasury',
      'DDO Budget Allotment & Expenditure Tracker',
      'Rajasthan Finance Department',
    ],
    primaryLinks: [
      {
        href: '/da-order-rajasthan-ifms-salary-slip',
        anchor: {
          en: 'IFMS 3.0 Salary Slip, Bill Status & DA 60%–63% Orders PDF',
          hi: 'IFMS 3.0 सैलरी स्लिप, बिल स्टेटस व DA 60%–63% आदेश PDF',
        },
      },
      {
        href: '/ddo-budget-allotment-tracker',
        anchor: {
          en: 'DDO Budget Allotment & Expenditure Tracker (IFMS 3.0)',
          hi: 'DDO बजट आवंटन एवं व्यय ट्रैकर (IFMS 3.0 मद-वार)',
        },
      },
      {
        href: '/new-joinee-first-bill-checklist',
        anchor: {
          en: 'New Joinee First Salary Bill 24-Point DDO Checklist',
          hi: 'नव-नियुक्त कार्मिक प्रथम वेतन बिल 24-बिंदु चैक लिस्ट',
        },
      },
      {
        href: '/compare/ifms-3-vs-paymanager-rajasthan',
        anchor: {
          en: 'IFMS 3.0 vs PayManager Rajasthan Complete Guide',
          hi: 'IFMS 3.0 बनाम पे-मैनेजर राजस्थान तुलना गाइड',
        },
      },
    ],
    neighborClusters: ['da-arrear-60-63', 'ga55-income-tax', 'rghs-gpf-si-slabs'],
    faqs: [
      {
        question: {
          en: 'How to download IFMS 3.0 Rajasthan salary slip PDF and check treasury bill status?',
          hi: 'IFMS 3.0 राजस्थान से सैलरी स्लिप PDF कैसे डाउनलोड करें और बिल स्टेटस कैसे चेक करें?',
        },
        answer: {
          en: 'Log in via Rajasthan SSO (sso.rajasthan.gov.in), open the IFMS 3.0 ESS (Employee Self Service) tile, navigate to Employee Reports → Salary Slip (Month/Year) to download the PDF, or use Bill Status / Treasury Payment Verification under DDO Login for monthly salary and arrear bills.',
          hi: 'राजस्थान SSO (sso.rajasthan.gov.in) पर लॉगिन कर IFMS 3.0 → ESS (Employee Self Service) → Employee Reports → Salary Slip से माह-वार वेतन पर्ची PDF डाउनलोड करें। बिल व ट्रेजरी भुगतान की स्थिति DDO लॉगिन के Bill Status से जाँची जा सकती है।',
        },
      },
    ],
  },
  {
    id: 'da-arrear-60-63',
    label: { en: 'DA Order 60–63% & Arrear', hi: 'DA आदेश 60–63% व एरियर' },
    paths: [
      '/utility/da-arrear-calculator-60-to-63',
      '/utility/da-arrear-sheet-50-to-63',
      '/utility/excel-da-arrear-60-to-63-xlsx',
      '/utility/63-percent-da-arrear-calculation-bill-guide',
      '/utility/school-salary-arrear-order-format-1',
      '/auto-fixation-arrear-calculator',
      '/surrender-arrear-difference-sheet',
      '/utility/excel-multi-month-salary-surrender-arrear-xlsx',
      '/guide/da-order-60-to-63-rajasthan-arrear-calculation-guide',
      '/pillar/rajasthan-7th-8th-cpc-salary-arrear',
    ],
    keywords: [
      'da order 60 to 63 rajasthan pdf',
      'da 63 percent order rajasthan government',
      'da arrear order 60 to 63 rajasthan',
      'da order 58 to 60 rajasthan pdf',
      'da calculation sheet pdf',
      'auto arrear calculation sheet 2026',
      'due drawn statement calculator',
      'da arrear sheet 60 to 63',
      'current da in rajasthan',
      'arrear salary calculation sheet',
    ],
    entities: [
      'Rajasthan DA Order 60% to 63%',
      'Rajasthan DA Order 58% to 60%',
      'Due-Drawn DA Arrear Calculation Sheet',
      'Rajasthan Finance Department DA Notification',
    ],
    primaryLinks: [
      {
        href: '/utility/da-arrear-calculator-60-to-63',
        anchor: {
          en: 'DA Arrear Calculator 60% to 63% (Auto Due-Drawn Sheet)',
          hi: 'DA एरियर कैलकुलेटर 60% से 63% (स्वतः देय-आहरित शीट)',
        },
      },
      {
        href: '/utility/da-arrear-sheet-50-to-63',
        anchor: {
          en: 'Master DA Arrear Sheet 50%–58%–60%–63% PDF & Excel',
          hi: 'मास्टर DA एरियर शीट 50%–58%–60%–63% PDF व Excel',
        },
      },
      {
        href: '/auto-fixation-arrear-calculator',
        anchor: {
          en: 'Auto Fixation & Multi-Month Due-Drawn Arrear Sheet',
          hi: 'ऑटो फिक्सेशन एवं बहु-मासिक Due-Drawn एरियर शीट',
        },
      },
      {
        href: '/surrender-arrear-difference-sheet',
        anchor: {
          en: 'Surrender DA Arrear Difference Sheet Calculator',
          hi: 'सरेंडर DA एरियर अंतर शीट कैलकुलेटर',
        },
      },
    ],
    neighborClusters: ['ifms-ddo-bills', '8th-cpc-teacher-salary', 'macp-fixation-orders'],
    faqs: [
      {
        question: {
          en: 'How is Rajasthan DA Arrear (58% to 60% and 60% to 63%) calculated and credited?',
          hi: 'राजस्थान में DA एरियर (58% से 60% व 60% से 63%) की गणना और जमा कैसे होती है?',
        },
        answer: {
          en: 'DA Arrear equals (Basic Pay × ΔDA%) per eligible month across the effective period. Under Rajasthan Finance Department orders, arrear amounts for OPS/GPF-2004 employees are generally credited to the GPF / GPF-2004 account (or cash as per the specific FD notification) with Due–Drawn schedules generated on IFMS 3.0.',
          hi: 'प्रत्येक पात्र माह के लिए DA एरियर = (मूल वेतन × अंतर DA%) होता है। राजस्थान वित्त विभाग के आदेशानुसार OPS / GPF-2004 कार्मिकों का एरियर सामान्यतः GPF खाते में जमा (अथवा आदेशानुसार नकद) होता है और IFMS 3.0 पर Due–Drawn शीट से बिल बनता है।',
        },
      },
    ],
  },
  {
    id: '8th-cpc-teacher-salary',
    label: { en: '8th CPC & Teacher Salary', hi: '8वां वेतन आयोग व शिक्षक वेतन' },
    paths: [
      '/8th-pay-commission-salary-calculator',
      '/rajasthan-7th-pay-salary-calculator',
      '/utility/7th-cpc-pay-matrix-table-l1-to-l24',
      '/utility/rajasthan-departments-posts-pay-level-directory',
      '/compare/7th-cpc-vs-8th-cpc-rajasthan',
      '/calculators',
      '/teacher-desk',
      '/guide/8th-pay-commission-rajasthan-teacher-salary-guide',
    ],
    keywords: [
      '8th pay commission in rajasthan',
      '3rd grade teacher salary in rajasthan after 8th pay commission',
      '2nd grade teacher salary in rajasthan after 8th pay commission',
      '8th pay matrix rajasthan',
      '8th pay commission fitment factor calculator rajasthan',
      'l2 teacher salary in rajasthan',
      'govt principal salary in rajasthan',
      'senior assistant grade pay in rajasthan',
      '7th pay calculator rajasthan',
      'l-8 pay scale in rajasthan',
    ],
    entities: [
      '8th Pay Commission Rajasthan Fitment Matrix',
      '7th Pay Commission Rajasthan Pay Matrix L-1 to L-24',
      'Rajasthan 3rd Grade & 2nd Grade Teacher Salary',
    ],
    primaryLinks: [
      {
        href: '/8th-pay-commission-salary-calculator',
        anchor: {
          en: '8th Pay Commission Rajasthan Salary Calculator (3rd/2nd Grade & Principal)',
          hi: '8वां वेतन आयोग राजस्थान कैलकुलेटर (तृतीय/द्वितीय श्रेणी व प्रधानाचार्य)',
        },
      },
      {
        href: '/rajasthan-7th-pay-salary-calculator',
        anchor: {
          en: 'Rajasthan 7th Pay Salary, DA, HRA, RGHS & GPF Calculator',
          hi: 'राजस्थान 7वां वेतन, DA, HRA, RGHS व GPF कैलकुलेटर',
        },
      },
      {
        href: '/utility/7th-cpc-pay-matrix-table-l1-to-l24',
        anchor: {
          en: '7th CPC Pay Matrix Table L-1 to L-24 (L-8, L-10, L-11, L-12)',
          hi: '7वां वेतन आयोग पे-मैट्रिक्स तालिका L-1 से L-24 PDF',
        },
      },
      {
        href: '/utility/rajasthan-departments-posts-pay-level-directory',
        anchor: {
          en: 'Rajasthan Posts Grade Pay Directory (Principal, AAO-II, Sr. Assistant, UDC)',
          hi: 'राजस्थान पद व ग्रेड पे निर्देशिका (प्रधानाचार्य, AAO-II, वरिष्ठ सहायक, UDC)',
        },
      },
    ],
    neighborClusters: ['da-arrear-60-63', 'rghs-gpf-si-slabs', 'hra-increment-surrender'],
    faqs: [
      {
        question: {
          en: 'What is the expected 3rd Grade (L-10) and 2nd Grade (L-11) teacher salary in Rajasthan after 8th Pay Commission?',
          hi: '8वें वेतन आयोग के बाद राजस्थान में तृतीय श्रेणी (L-10) व द्वितीय श्रेणी (L-11) शिक्षक का संभावित वेतन कितना होगा?',
        },
        answer: {
          en: 'Under Rajasthan 7th CPC, a 3rd Grade Teacher starts in Level L-10 (₹33,800 basic) and a 2nd Grade Senior Teacher in Level L-11 (₹37,800 basic). Using the 8th Pay Commission Calculator with customizable fitment factors (1.92x, 2.08x, 2.28x, 2.86x), you can instantly project revised basic pay, HRA (10%/20%), and net in-hand salary after GPF/RGHS/SI deductions.',
          hi: 'राजस्थान 7वें वेतन आयोग में तृतीय श्रेणी शिक्षक L-10 (मूल वेतन ₹33,800) व द्वितीय श्रेणी वरिष्ठ अध्यापक L-11 (मूल वेतन ₹37,800) में आते हैं। 8th CPC कैलकुलेटर में फिटमेंट फैक्टर (1.92x से 2.86x) चुनकर आप नया मूल वेतन, HRA व शुद्ध वेतन तुरंत निकाल सकते हैं।',
        },
      },
    ],
  },
  {
    id: 'rghs-gpf-si-slabs',
    label: { en: 'RGHS, GPF 2004 & SI Slabs', hi: 'RGHS, GPF 2004 व SI स्लैब' },
    paths: [
      '/utility/pdf-rghs-gpf-si-gpa-deduction-slabs-compendium',
      '/utility/slabs-deductions-summary-guide',
      '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide',
      '/utility/ops-gpf-deduction-advance-withdrawal-rules',
      '/utility/fixed-remuneration-probation-trainee-l1-l24',
      '/utility/2-year-probation-confirmation-pay-fitting-rules',
      '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
      '/guide/gpf-2004-si-deduction-slab-probation-rules-rajasthan',
    ],
    keywords: [
      'rghs slab rajasthan 2026',
      'rghs limit form pdf download',
      'rghs card limit for government employees',
      'rghs opd limit in hindi pdf',
      'rghs empanelled hospital list 2026',
      'gpf 2004 slab rajasthan',
      'si deduction slab in rajasthan 2026 pdf',
      'probation gpf deduction rajasthan',
      'si deduction in probation period in rajasthan',
      'gpa deduction in salary rajasthan',
    ],
    entities: [
      'Rajasthan Government Health Scheme (RGHS) Slabs',
      'GPF 2004 & State Insurance (SI) Deduction Slabs Rajasthan',
      'Probation Trainee Fixed Remuneration Rules Rajasthan',
    ],
    primaryLinks: [
      {
        href: '/utility/pdf-rghs-gpf-si-gpa-deduction-slabs-compendium',
        anchor: {
          en: 'RGHS, GPF 2004, SI & GPA Deduction Slab Chart 2026 PDF',
          hi: 'RGHS, GPF 2004, SI व GPA कटौती स्लैब चार्ट 2026 PDF',
        },
      },
      {
        href: '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide',
        anchor: {
          en: 'RGHS OPD/IPD Card Limit Form & Empanelled Hospitals Guide',
          hi: 'RGHS OPD/IPD कार्ड लिमिट फॉर्म व अस्पताल सूची गाइड',
        },
      },
      {
        href: '/utility/fixed-remuneration-probation-trainee-l1-l24',
        anchor: {
          en: 'Fix Pay in Probation & Probation GPF / RGHS / SI Rules',
          hi: 'प्रोबेशन फिक्स पे (L-1–L-24) एवं परिवीक्षा GPF/RGHS/SI कटौती',
        },
      },
      {
        href: '/utility/ops-gpf-deduction-advance-withdrawal-rules',
        anchor: {
          en: 'GPF 2004 Loan & Withdrawal Rules Rajasthan Guide',
          hi: 'GPF 2004 लोन व आहरण नियम राजस्थान गाइड',
        },
      },
    ],
    neighborClusters: ['8th-cpc-teacher-salary', 'ga55-income-tax', 'rsr-pension-leave'],
    faqs: [
      {
        question: {
          en: 'What are the RGHS deduction slabs, OPD limit, and probation GPF/SI rules in Rajasthan?',
          hi: 'राजस्थान में RGHS कटौती स्लैब, OPD लिमिट और प्रोबेशन में GPF/SI कटौती के क्या नियम हैं?',
        },
        answer: {
          en: 'Monthly RGHS contributions follow Basic Pay slabs (₹265 / ₹440 / ₹658 / ₹875) with cashless IPD and annual OPD limits (expandable via RGHS Limit Enhancement Form). During the 2-year probation period, employees receive fixed remuneration with GPF-2004 and RGHS deductions applicable as per FD slabs, while State Insurance (SI) starts after confirmation from the next March salary.',
          hi: 'RGHS मासिक कटौती मूल वेतन स्लैब (₹265 / ₹440 / ₹658 / ₹875) के अनुसार होती है जिसमें कैशलेस IPD व वार्षिक OPD लिमिट (आवश्यकता पर RGHS Limit Form से बढ़ाने योग्य) मिलती है। 2 वर्ष के प्रोबेशन में फिक्स वेतन पर GPF-2004 व RGHS कटौती लागू होती है, जबकि राज्य बीमा (SI) स्थायीकरण के बाद आगामी मार्च माह से प्रारंभ होता है।',
        },
      },
    ],
  },
  {
    id: 'ga55-income-tax',
    label: { en: 'GA-55 & Income Tax', hi: 'GA-55 व आयकर गणना' },
    paths: [
      '/utility/ga-55-income-tax-calculation-form',
      '/utility/excel-ga-55-income-tax-fy-2026-27-xlsx',
      '/utility/salary-audit-ga-55',
      '/utility/income-tax-fy-2026-27-new-vs-old-regime-guide',
      '/compare/old-tax-regime-vs-new-tax-regime-rajasthan-teachers',
      '/guide/ga-55-download-income-tax-fy-2026-27-old-vs-new-regime',
    ],
    keywords: [
      'ga 55 download',
      'ga 55 format pdf',
      'ga 55 rajasthan government',
      'ga 55 full form',
      'vetan draw 2026-27',
      'आयकर गणना प्रपत्र',
      'आयकर गणना प्रपत्र 2026 27 pdf',
      'income tax 2026-27 rajasthan',
      'income tax calculator for rajasthan govt employee',
      'old vs new tax regime rajasthan teacher',
      'aaykar ganana prapatra 2026 27',
      'ga 55 blank format pdf rajasthan',
      'ga 83',
    ],
    entities: [
      'Form GA-55 Annual Salary Statement Rajasthan',
      'Income Tax Calculation Sheet FY 2026-27 Rajasthan Teachers',
    ],
    primaryLinks: [
      {
        href: '/utility/ga-55-income-tax-calculation-form',
        anchor: {
          en: 'GA-55 Income Tax Calculation Form FY 2026-27 (PDF & Excel)',
          hi: 'GA-55 आयकर गणना प्रपत्र 2026-27 कैलकुलेटर (PDF व Excel)',
        },
      },
      {
        href: '/compare/old-tax-regime-vs-new-tax-regime-rajasthan-teachers',
        anchor: {
          en: 'Old vs New Tax Regime Comparison for Rajasthan Teachers',
          hi: 'राजस्थान शिक्षकों हेतु पुरानी बनाम नई आयकर व्यवस्था तुलना',
        },
      },
      {
        href: '/utility/salary-audit-ga-55',
        anchor: {
          en: 'GA-55 Annual Salary Audit & TDS Verification Tool',
          hi: 'GA-55 वार्षिक वेतन ऑडिट व TDS मिलान टूल',
        },
      },
    ],
    neighborClusters: ['ifms-ddo-bills', 'rghs-gpf-si-slabs', 'da-arrear-60-63'],
    faqs: [
      {
        question: {
          en: 'What is GA-55 full form and how to prepare Income Tax Ganana Prapatra 2026-27?',
          hi: 'GA-55 का पूरा नाम क्या है और आयकर गणना प्रपत्र 2026-27 कैसे बनाएँ?',
        },
        answer: {
          en: 'GA-55 (General Account Form 55) is the official Rajasthan Government Employee Annual Salary & Deduction Statement downloaded from IFMS 3.0 / PayManager. Enter your monthly Basic, DA, HRA, GPF, SI, RGHS, and TDS into ShalaSahayak GA-55 Calculator to compare Old vs New Tax Regime and print the ready PDF/Excel Ganana Prapatra.',
          hi: 'GA-55 (General Account Form 55) राजस्थान राज्य कर्मचारी का वार्षिक वेतन व कटौती विवरण-पत्रक है जो IFMS 3.0 / PayManager से डाउनलोड होता है। शाला सहायक GA-55 कैलकुलेटर में विवरण भरकर पुरानी व नई टैक्स रिजीम की तुलना और PDF/Excel आयकर गणना प्रपत्र तुरंत तैयार करें।',
        },
      },
    ],
  },
  {
    id: 'macp-fixation-orders',
    label: { en: 'MACP 9/18/27 & Pay Fixation', hi: 'MACP 9/18/27 व वेतन निर्धारण' },
    paths: [
      '/macp-9-18-27-selection-grade-forms',
      '/acp-macp-pay-fixation-order-maker',
      '/macp-option-undertaking-form',
      '/pay-fixation-form-maker',
      '/utility/macp-acp-9-18-27-pay-matrix-calculator',
      '/utility/excel-macp-9-18-27-pay-fixation-xlsx',
      '/utility/pdf-macp-acp-application-ddo-checklist',
      '/utility/macp-9-18-27-years-financial-upgradation-guide',
      '/utility/pay-fixation-confirmation-probation-trainee',
      '/utility/docx-probation-confirmation-pay-fixation-proposal',
      '/guide/macp-9-18-27-pay-fixation-option-form-rajasthan-rules',
    ],
    keywords: [
      'macp rules rajasthan in hindi pdf',
      'macp option form rajasthan pdf download',
      '9 18 27 selection grade form rajasthan in hindi pdf',
      'acp calculator rajasthan',
      'एसीपी वेतन निर्धारण कैलकुलेटर rajasthan',
      '7th pay fixation calculator rajasthan',
      'pay fixation order format pdf',
      'pay fixation option form',
      'acp arrear calculator',
      'macp order rajasthan',
    ],
    entities: [
      'Rajasthan MACP 9/18/27 Years Financial Upgradation Rules',
      'RCS (Revised Pay) Rules 2017 Pay Fixation Option Form',
    ],
    primaryLinks: [
      {
        href: '/utility/macp-acp-9-18-27-pay-matrix-calculator',
        anchor: {
          en: 'MACP / ACP 9-18-27 Pay Matrix Calculator Rajasthan',
          hi: 'MACP / ACP (9-18-27 वर्ष) वेतन निर्धारण कैलकुलेटर',
        },
      },
      {
        href: '/macp-option-undertaking-form',
        anchor: {
          en: 'MACP Option Form & Undertaking PDF (06.10.2023)',
          hi: 'MACP ऑप्शन फॉर्म एवं अंडरटेकिंग मेकर PDF',
        },
      },
      {
        href: '/acp-macp-pay-fixation-order-maker',
        anchor: {
          en: 'ACP / MACP Pay Fixation Office Order Maker PDF',
          hi: 'ACP / MACP वेतन निर्धारण कार्यालय आदेश मेकर',
        },
      },
      {
        href: '/macp-9-18-27-selection-grade-forms',
        anchor: {
          en: '9-18-27 Selection Grade & MACP Complete Forms Kit',
          hi: '9-18-27 चयनित वेतनमान एवं MACP संपूर्ण प्रपत्र किट',
        },
      },
    ],
    neighborClusters: ['da-arrear-60-63', '8th-cpc-teacher-salary', 'hra-increment-surrender'],
    faqs: [
      {
        question: {
          en: 'How does 9-18-27 MACP pay fixation work under Rajasthan Finance Department rules?',
          hi: 'राजस्थान में 9-18-27 वर्ष पूर्ण होने पर MACP वेतन निर्धारण कैसे होता है?',
        },
        answer: {
          en: 'Under Rajasthan FD Notification dated 06.10.2023, state employees completing 9, 18, and 27 years of regular service receive financial upgradation to the next promotional/immediate higher Pay Matrix Level with one notional increment cell jump, and must submit the MACP Form of Option & Undertaking.',
          hi: 'राजस्थान वित्त विभाग की अधिसूचना दिनांक 06.10.2023 के अंतर्गत 9, 18 व 27 वर्ष की नियमित सेवा पूर्ण करने पर कार्मिक को उच्च पे-मैट्रिक्स लेवल में एक नोशनल इंक्रीमेंट सहित वेतन निर्धारण मिलता है, जिसके लिए MACP ऑप्शन फॉर्म व अंडरटेकिंग प्रस्तुत करना होता है।',
        },
      },
    ],
  },
  {
    id: 'hra-increment-surrender',
    label: { en: 'HRA, Increment & PL Surrender', hi: 'HRA, वेतन वृद्धि व PL समर्पण' },
    paths: [
      '/hra-sanction-order-maker',
      '/hindi-annual-increment-order-maker',
      '/peeo-annual-increment-maker',
      '/pl-surrender-order-maker',
      '/pl-retirement-encashment-order-maker',
      '/formats',
      '/guide/hra-rates-pl-surrender-15-days-annual-increment-rajasthan',
    ],
    keywords: [
      'hra rates in rajasthan 7th pay commission',
      'jaipur hra rate',
      'jodhpur hra rate',
      'bikaner hra rate',
      'udaipur hra rate',
      'pl surrender calculation rajasthan',
      '15 pl surrender calculator',
      'varshik vetan vriddhi order rajasthan',
      'increment order pdf rajasthan',
      'hra sanction order format',
    ],
    entities: [
      'Rajasthan House Rent Allowance (HRA) Rules 10% & 20%',
      '15-Day PL Surrender Order Rajasthan',
      '1st July Annual Increment Order Rajasthan',
    ],
    primaryLinks: [
      {
        href: '/hra-sanction-order-maker',
        anchor: {
          en: 'HRA Sanction Order Maker (Jaipur/Jodhpur/Bikaner/Udaipur 20% & 10%)',
          hi: 'मकान किराया भत्ता (HRA) स्वीकृति आदेश व दरें (10% / 20%)',
        },
      },
      {
        href: '/pl-surrender-order-maker',
        anchor: {
          en: '15-Day PL Surrender Calculator & Office Order Maker',
          hi: '15 दिवस उपार्जित अवकाश (PL Surrender) गणना व आदेश',
        },
      },
      {
        href: '/hindi-annual-increment-order-maker',
        anchor: {
          en: '1st July Hindi Annual Increment Order (Varshik Vetan Vriddhi)',
          hi: '1 जुलाई सामयिक/वार्षिक वेतन वृद्धि हिंदी आदेश मेकर',
        },
      },
      {
        href: '/pl-retirement-encashment-order-maker',
        anchor: {
          en: 'Retirement 300-Day PL Encashment Order (RSR 244)',
          hi: 'सेवानिवृत्ति 300 दिवस PL नकदीकरण आदेश (RSR 244)',
        },
      },
    ],
    neighborClusters: ['da-arrear-60-63', 'macp-fixation-orders', 'timetable-peeo-admin'],
    faqs: [
      {
        question: {
          en: 'What are the current HRA rates in Jaipur, Jodhpur, Bikaner, Udaipur, and other cities in Rajasthan?',
          hi: 'जयपुर, जोधपुर, बीकानेर, उदयपुर एवं राजस्थान के अन्य शहरों में वर्तमान HRA दर क्या है?',
        },
        answer: {
          en: 'With DA exceeding 50% in Rajasthan under 7th CPC, Y-class cities (Jaipur, Jodhpur, Ajmer, Bikaner, Kota) receive 20% HRA, while Z-class cities/towns and rural postings (including Udaipur unless reclassified) receive 10% HRA of Basic Pay.',
          hi: 'राजस्थान में 7वें वेतन आयोग अंतर्गत DA 50% से अधिक होने पर Y-श्रेणी के शहरों (जयपुर, जोधपुर, अजमेर, बीकानेर, कोटा) में मूल वेतन का 20% HRA तथा Z-श्रेणी शहरों/ग्रामीण क्षेत्रों में 10% HRA देय है।',
        },
      },
    ],
  },
  {
    id: 'mdm-poshan-transport',
    label: { en: 'MDM, PM POSHAN & Transport', hi: 'MDM, पीएम पोषण व ट्रांसपोर्ट' },
    paths: [
      '/mdm-desk',
      '/mdm-pm-poshan-calculator',
      '/mdm-cook-salary-shaladarpan-staff-hub',
      '/transport-voucher-forms-uc-maker',
      '/incharge-desk',
      '/guide/mdm-pm-poshan-cooking-cost-2026-bal-gopal-cch-guide',
      '/pillar/student-welfare-mdm-schemes-rsr-rules',
    ],
    keywords: [
      'mdm cooking cost 2026 pdf',
      'pm poshan calculator rajasthan',
      'mdm rate per student in rajasthan',
      'mid day meal cook salary 2026',
      'cook cum helper salary rajasthan',
      'cooking cost for primary classes',
      'cooking cost for upper primary classes',
      'daily mdm report rajasthan',
      'mdm stock register',
      'mdm cch payment rajasthan',
      'rte admission age limit 2027',
      'बाल गोपाल योजना कैलकुलेटर',
      'transport voucher scheme rajasthan pdf',
    ],
    entities: [
      'PM POSHAN Mid-Day Meal Scheme Rajasthan',
      'MDM Cooking Cost 2026 Primary & Upper Primary',
      'Rajasthan Transport Voucher Scheme & Bal Gopal Yojana',
    ],
    primaryLinks: [
      {
        href: '/mdm-pm-poshan-calculator',
        anchor: {
          en: 'MDM / PM POSHAN Cooking Cost 2026 & Bal Gopal Calculator',
          hi: 'MDM / PM पोषण कुकिंग कॉस्ट 2026 व बाल गोपाल कैलकुलेटर',
        },
      },
      {
        href: '/mdm-cook-salary-shaladarpan-staff-hub',
        anchor: {
          en: 'MDM Cook-cum-Helper (CCH) Honorarium & Daily Report Hub',
          hi: 'MDM कुक-कम-हेल्पर मानदेय व दैनिक/मासिक रिपोर्ट हब',
        },
      },
      {
        href: '/transport-voucher-forms-uc-maker',
        anchor: {
          en: 'Transport Voucher Scheme Forms (1-B, 2-A, 2-B, 3 & UC)',
          hi: 'ट्रांसपोर्ट वाउचर योजना प्रपत्र (1-ख, 2-क, 2-ख, 3 व UC)',
        },
      },
    ],
    neighborClusters: ['shaladarpan-staff-beneficiary', 'timetable-peeo-admin', 'ifms-ddo-bills'],
    faqs: [
      {
        question: {
          en: 'What is the MDM / PM POSHAN cooking cost per student and grain norm in Rajasthan (Primary & Upper Primary)?',
          hi: 'राजस्थान में मिड-डे मील (PM POSHAN) की प्रति छात्र कुकिंग कॉस्ट व खाद्यान्न मात्रा कितनी है?',
        },
        answer: {
          en: 'In Rajasthan PM POSHAN (MDM), Primary (Classes 1–5) receives 100g wheat/rice per student per day and Upper Primary (Classes 6–8) receives 150g per student per day, with revised per-student conversion/cooking cost rates built into ShalaSahayak MDM Calculator along with Bal Gopal milk powder and CCH payment sheets.',
          hi: 'राजस्थान पीएम पोषण (MDM) में प्राथमिक (कक्षा 1–5) हेतु 100 ग्राम तथा उच्च प्राथमिक (कक्षा 6–8) हेतु 150 ग्राम गेहूँ/चावल प्रति विद्यार्थी प्रतिदिन निर्धारित है। शाला सहायक MDM कैलकुलेटर में नवीनतम कुकिंग कॉस्ट, बाल गोपाल दूध व कुक-कम-हेल्पर मानदेय की स्वतः गणना उपलब्ध है।',
        },
      },
    ],
  },
  {
    id: 'timetable-peeo-admin',
    label: { en: 'Timetable, Work Incharge & PEEO', hi: 'समय-सारणी, प्रभार व पीईईओ' },
    paths: [
      '/peeo-desk',
      '/school-timetable-maker',
      '/utility/school-timetable-2-advanced-multi-faculty',
      '/work-incharge-maker',
      '/class-teacher-order-maker',
      '/school-data-verification-order',
      '/lesson-plan-maker',
      '/school-invitation-card-maker',
      '/official-application-maker',
      '/guide/rajasthan-school-timetable-work-incharge-rbse-cce-guide',
      '/pillar/peeo-principal-school-administration',
    ],
    keywords: [
      'school time table rajasthan pdf',
      'time table school rajasthan',
      'school time table 10 to 4',
      'school time table class wise and teacher wise pdf',
      '2 teacher time table for primary school pdf download',
      'विद्यालय प्रभार सूची pdf राजस्थान',
      'परीक्षा प्रभारी के कार्य',
      'peeo full form',
      'uceeo full form',
      'peeo full form in hindi',
      'uceeo ka full form in hindi',
      'class teacher allotment order pdf',
      'substitution time table maker',
    ],
    entities: [
      'Rajasthan Government School 8-Period Timetable',
      'PEEO (Panchayat Elementary Education Officer) & UCEEO',
      'Vidyalaya Prabhar Suchi (School Work Incharge List)',
    ],
    primaryLinks: [
      {
        href: '/school-timetable-maker',
        anchor: {
          en: 'Rajasthan School Time Table Maker (10 to 4, Class & Teacher-Wise PDF)',
          hi: 'राजस्थान विद्यालय समय-सारणी मेकर (10 से 4, कक्षा व शिक्षक-वार PDF)',
        },
      },
      {
        href: '/work-incharge-maker',
        anchor: {
          en: 'Vidyalaya Prabhar Suchi & Work Incharge Order Maker (PDF/Word)',
          hi: 'विद्यालय प्रभार सूची एवं कार्य विभाजन आदेश मेकर (PDF/Word)',
        },
      },
      {
        href: '/class-teacher-order-maker',
        anchor: {
          en: 'Class Teacher Allotment & PEEO Office Orders',
          hi: 'कक्षाध्यापक आवंटन एवं पीईईओ कार्यालय आदेश',
        },
      },
      {
        href: '/peeo-desk',
        anchor: {
          en: 'PEEO / UCEEO / Principal Complete Administration Desk',
          hi: 'पीईईओ / यूसीईईओ / प्रधानाचार्य संपूर्ण प्रशासन डेस्क',
        },
      },
    ],
    neighborClusters: ['shivira-panchang', 'rbse-exam-cce', 'hra-increment-surrender'],
    faqs: [
      {
        question: {
          en: 'What is the full form of PEEO and UCEEO in Rajasthan Education Department?',
          hi: 'राजस्थान शिक्षा विभाग में PEEO और UCEEO का पूरा नाम (Full Form) क्या है?',
        },
        answer: {
          en: 'PEEO stands for Panchayat Elementary Education Officer (पंचायत प्रारंभिक शिक्षा अधिकारी) for rural Gram Panchayat clusters, and UCEEO stands for Urban Cluster Elementary Education Officer (शहरी संकुल प्रारंभिक शिक्षा अधिकारी) for urban school clusters in Rajasthan.',
          hi: 'ग्रामीण क्षेत्र में PEEO का पूरा नाम पंचायत प्रारंभिक शिक्षा अधिकारी (Panchayat Elementary Education Officer) और शहरी क्षेत्र में UCEEO का पूरा नाम शहरी संकुल प्रारंभिक शिक्षा अधिकारी (Urban Cluster Elementary Education Officer) है।',
        },
      },
    ],
  },
  {
    id: 'rbse-exam-cce',
    label: { en: 'RBSE Exam, CCE & Seating', hi: 'RBSE परीक्षा, CCE व बैठक व्यवस्था' },
    paths: [
      '/exam-desk',
      '/exam-percentage-cce-grade-calculator',
      '/board-exam-seating-arrangement',
      '/local-exam-seating-arrangement',
      '/exam-duty-roster-maker',
      '/pillar/rbse-board-local-exam-management',
    ],
    keywords: [
      'cce grades for 600 marks',
      'cce grades 600 marks',
      'cce grading for 480 marks',
      'cce marks entry 2026-27',
      'rksmbk exam time table 2026',
      'board exam seating plan excel sheet',
      'reliever in exam duty',
      'exam invigilation duty chart format',
      'rbse half yearly marks grade calculator',
      'परीक्षा प्रभारी के कार्य',
      'reliever duty in exam meaning in hindi',
    ],
    entities: [
      'RBSE Ajmer Board Examination Seating & Duty Roster',
      'Rajasthan CCE / RKSMBK Grading Scale (600 & 480 Marks)',
      'Exam Invigilator & Reliever Duty Chart',
    ],
    primaryLinks: [
      {
        href: '/exam-percentage-cce-grade-calculator',
        anchor: {
          en: 'CCE Grade Calculator (600 & 480 Marks) & RBSE Percentage',
          hi: 'CCE ग्रेड कैलकुलेटर (600 व 480 अंक) व RBSE प्रतिशत',
        },
      },
      {
        href: '/board-exam-seating-arrangement',
        anchor: {
          en: 'Board Exam Seating Plan Generator (Excel & PDF)',
          hi: 'बोर्ड परीक्षा बैठक व्यवस्था (Seating Plan Excel व PDF)',
        },
      },
      {
        href: '/exam-duty-roster-maker',
        anchor: {
          en: 'Exam Invigilation & Reliever Duty Chart Maker',
          hi: 'परीक्षा वीक्षक एवं रिलीवर (Reliever) ड्यूटी चार्ट मेकर',
        },
      },
    ],
    neighborClusters: ['timetable-peeo-admin', 'shivira-panchang', 'shaladarpan-staff-beneficiary'],
    faqs: [
      {
        question: {
          en: 'How are CCE grades calculated for 600 marks and 480 marks in Rajasthan schools, and what is a Reliever in exam duty?',
          hi: 'राजस्थान विद्यालयों में 600 व 480 अंकों के लिए CCE ग्रेड कैसे निकलता है और परीक्षा में रिलीवर (Reliever) क्या होता है?',
        },
        answer: {
          en: 'In Rajasthan CCE grading, percentage marks map to Grade A+ (86–100%), A (71–85%), B (51–70%), C (36–50%), and D (≤35%)—applicable seamlessly to 600-mark, 480-mark, or subject totals. A Reliever (रिलीवर / स्थानापन्न वीक्षक) is a reserve teacher assigned to temporarily cover invigilation rooms during breaks or emergencies.',
          hi: 'राजस्थान CCE ग्रेडिंग में प्रतिशत के अनुसार A+ (86–100%), A (71–85%), B (51–70%), C (36–50%) व D (≤35%) ग्रेड दिया जाता है (600 व 480 पूर्णांक सहित)। परीक्षा में रिलीवर (Reliever) वह अतिरिक्त वीक्षक होता है जो आवश्यकता या विश्राम के समय कक्ष वीक्षक का स्थान लेता है।',
        },
      },
    ],
  },
  {
    id: 'rsr-pension-leave',
    label: { en: 'RSR 1951, Pension & Leave', hi: 'RSR 1951, पेंशन व अवकाश' },
    paths: [
      '/service-age-retirement-calculator',
      '/utility/rajasthan-service-rules-rsr-1951-guide',
      '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide',
      '/utility/rsr-leave-account-pl-ccl-calculator',
      '/ccl-application-form-maker',
      '/ccl-account-ledger-maker',
      '/leave-sanction-office-order-maker',
      '/medical-sickness-fitness-certificate',
      '/children-declaration-form',
      '/divyang-conveyance-allowance-form',
      '/life-non-employment-certificate-maker',
      '/utility/superannuation-retirement-relieving-order',
      '/utility/docx-employee-leave-option-form-noc-formats',
      '/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide',
    ],
    keywords: [
      'rajasthan service rules 1951 pdf',
      'rsr rules rajasthan in hindi pdf',
      'retirement age in rajasthan government',
      'date of retirement calculator rajasthan',
      'old pension scheme in rajasthan',
      'ops nps ups rajasthan',
      'casual leave rules for rajasthan government employees',
      'rsr maternity leave rules in hindi pdf',
      'ccl application form rajasthan',
      'संतान संबंधी घोषणा पत्र',
      'क्रीड़ा शुल्क फॉर्मेट',
      'krida shulk format in hindi',
      'life certificate pensioner rajasthan',
    ],
    entities: [
      'Rajasthan Service Rules (RSR) 1951',
      'Old Pension Scheme (OPS) vs NPS vs UPS Rajasthan',
      'Rajasthan Government Superannuation Retirement Age (60 Years)',
    ],
    primaryLinks: [
      {
        href: '/service-age-retirement-calculator',
        anchor: {
          en: 'Rajasthan Govt Retirement Date & Superannuation Calculator (Age 60)',
          hi: 'राजस्थान सरकारी सेवानिवृत्ति तिथि व सेवा अवधि कैलकुलेटर (60 वर्ष)',
        },
      },
      {
        href: '/utility/rajasthan-service-rules-rsr-1951-guide',
        anchor: {
          en: 'Rajasthan Service Rules (RSR 1951) CL, PL, CCL & Maternity Rules PDF',
          hi: 'राजस्थान सेवा नियम (RSR 1951) CL, PL, CCL व मातृत्व अवकाश नियम',
        },
      },
      {
        href: '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide',
        anchor: {
          en: 'Old Pension Scheme (OPS) vs NPS vs UPS in Rajasthan Guide',
          hi: 'राजस्थान पुरानी पेंशन योजना (OPS) बनाम NPS व UPS संपूर्ण गाइड',
        },
      },
      {
        href: '/ccl-application-form-maker',
        anchor: {
          en: 'Child Care Leave (CCL) Application & 730-Day Account Ledger',
          hi: 'चाइल्ड केयर लीव (CCL) आवेदन पत्र व 730-दिवस लेखा रजिस्टर',
        },
      },
    ],
    neighborClusters: ['rghs-gpf-si-slabs', 'hra-increment-surrender', 'ifms-ddo-bills'],
    faqs: [
      {
        question: {
          en: 'What is the retirement age for Rajasthan government teachers and employees under RSR 1951?',
          hi: 'राजस्थान सेवा नियम (RSR 1951) के अनुसार राजकीय शिक्षकों व कर्मचारियों की सेवानिवृत्ति आयु क्या है?',
        },
        answer: {
          en: 'Under RSR Rule 56, the normal superannuation retirement age for Rajasthan Government teachers and state employees is 60 years—effective on the afternoon of the last day of the birth month (or the last day of the preceding month if born on the 1st of a month).',
          hi: 'राजस्थान सेवा नियम (RSR नियम 56) के अनुसार राजकीय शिक्षकों व कर्मचारियों की सेवानिवृत्ति आयु 60 वर्ष है। जन्म माह की अंतिम तिथि को सेवानिवृत्ति होती है (यदि जन्मतिथि माह की 1 तारीख हो तो पिछले माह की अंतिम तिथि को)।',
        },
      },
    ],
  },
  {
    id: 'utilities-fonts-pdf',
    label: { en: 'Font, PDF & Govt Utilities', hi: 'फ़ॉन्ट, PDF व उपयोगी टूल्स' },
    paths: [
      '/useful-tools',
      '/utility/krutidev-010-to-unicode-mangal-converter',
      '/utility/pdf-utility-suite-merge-split-compress-100kb',
      '/suggestions',
      '/blogs',
      '/videos',
    ],
    keywords: [
      'finance rajasthan gov in fontconvert',
      'krutidev 010 to unicode mangal converter',
      'pdf compress 100kb shala darpan',
      'shala sahayak tools',
      'rajasthan teacher helper tools',
    ],
    entities: [
      'KrutiDev-010 to Unicode Mangal Hindi Converter',
      'ShalaDarpan PDF Merge & 100KB Compressor',
    ],
    primaryLinks: [
      {
        href: '/utility/krutidev-010-to-unicode-mangal-converter',
        anchor: {
          en: 'KrutiDev-010 to Unicode Mangal Font Converter (Raj Finance Dept)',
          hi: 'कृतिदेव-010 से यूनिकोड मंगल फ़ॉन्ट कन्वर्टर',
        },
      },
      {
        href: '/utility/pdf-utility-suite-merge-split-compress-100kb',
        anchor: {
          en: 'PDF Merge, Split & Compress (<100KB for ShalaDarpan/SSO)',
          hi: 'PDF मर्ज, स्प्लिट व 100KB कंप्रेसर (शाला दर्पण/SSO हेतु)',
        },
      },
    ],
    neighborClusters: ['shaladarpan-staff-beneficiary', 'timetable-peeo-admin', 'ifms-ddo-bills'],
    faqs: [],
  },
];

const CLUSTER_BY_ID = new Map(SEO_CLUSTERS.map((c) => [c.id, c]));

const PATH_TO_CLUSTER = new Map<string, SeoClusterDefinition>();
for (const cluster of SEO_CLUSTERS) {
  for (const p of cluster.paths) {
    PATH_TO_CLUSTER.set(p, cluster);
  }
}

export function getSeoClusterForRoute(route: AppRoute): SeoClusterDefinition {
  const path = getRoutePath(route);
  const exact = PATH_TO_CLUSTER.get(path);
  if (exact) return exact;

  // Fallback by route kind / subdomain
  if (route.kind === 'calculator') {
    if (route.id === 'mdm') return CLUSTER_BY_ID.get('mdm-poshan-transport')!;
    if (route.id === 'exam-grade') return CLUSTER_BY_ID.get('rbse-exam-cce')!;
    if (route.id === 'age-retirement') return CLUSTER_BY_ID.get('rsr-pension-leave')!;
    return CLUSTER_BY_ID.get('8th-cpc-teacher-salary')!;
  }
  if (route.kind === 'subdomain') {
    if (route.id === 'shivira') return CLUSTER_BY_ID.get('shivira-panchang')!;
    if (route.id === 'peeo') return CLUSTER_BY_ID.get('timetable-peeo-admin')!;
    if (route.id === 'office') return CLUSTER_BY_ID.get('ifms-ddo-bills')!;
    if (route.id === 'mdm' || route.id === 'incharge') return CLUSTER_BY_ID.get('mdm-poshan-transport')!;
    if (route.id === 'exam') return CLUSTER_BY_ID.get('rbse-exam-cce')!;
    if (route.id === 'tools') return CLUSTER_BY_ID.get('shaladarpan-staff-beneficiary')!;
  }
  return CLUSTER_BY_ID.get('da-arrear-60-63')!;
}

/**
 * Returns curated, route-specific high-intent search keywords for meta/JSON-LD (never spammed).
 */
export function getSeoKeywordsForRoute(route: AppRoute): string[] {
  if (route.kind === 'hub') {
    return [
      'ShalaDarpan Staff Window',
      'Shivira Panchang 2026-27',
      'IFMS 3.0 Rajasthan Salary Slip',
      'DA Order 60 to 63 Rajasthan PDF',
      '8th Pay Commission Calculator Rajasthan',
      'RGHS Slab & GPF 2004 Slab',
      'MDM Cooking Cost 2026 Calculator',
      'GA-55 Income Tax Form 2026-27',
      'MACP 9 18 27 Pay Fixation',
      'Rajasthan School Time Table 10 to 4',
    ];
  }
  const cluster = getSeoClusterForRoute(route);
  return cluster.keywords.slice(0, 10);
}

export function getSeoEntitiesForRoute(route: AppRoute): string[] {
  const cluster = getSeoClusterForRoute(route);
  return cluster.entities;
}

export function getGscIntentFaqsForRoute(route: AppRoute): GscIntentFaq[] {
  if (route.kind === 'hub') {
    // Surface top 4 highest-volume Rajasthan teacher FAQs on homepage
    return [
      CLUSTER_BY_ID.get('da-arrear-60-63')!.faqs[0],
      CLUSTER_BY_ID.get('shivira-panchang')!.faqs[0],
      CLUSTER_BY_ID.get('rghs-gpf-si-slabs')!.faqs[0],
      CLUSTER_BY_ID.get('mdm-poshan-transport')!.faqs[0],
    ];
  }
  const cluster = getSeoClusterForRoute(route);
  const own = cluster.faqs;
  if (own.length >= 2) return own;
  const neighborFaq = cluster.neighborClusters
    .map((id) => CLUSTER_BY_ID.get(id)?.faqs[0])
    .find(Boolean);
  return neighborFaq ? [...own, neighborFaq] : own;
}

/**
 * Builds an intelligent bidirectional cross-tool interlinking list for ANY page:
 * combines same-cluster sibling tools + high-intent neighbor-cluster companion tools
 * using natural bilingual anchor texts aligned with real Rajasthan Google searches.
 */
export function getSemanticInterlinksForRoute(
  route: AppRoute,
  maxLinks = 8
): SemanticInterlink[] {
  const currentPath = getRoutePath(route);
  const result: SemanticInterlink[] = [];
  const seen = new Set<string>([currentPath]);

  const addLink = (href: string, anchor: BilingualText, clusterLabel: BilingualText) => {
    if (seen.has(href) || result.length >= maxLinks) return;
    seen.add(href);
    result.push({ href, anchor, clusterLabel });
  };

  if (route.kind === 'hub') {
    // Showcase 1 flagship tool from each of the top 10 search clusters on the Main Hub
    for (const cluster of SEO_CLUSTERS) {
      const top = cluster.primaryLinks[0];
      if (top) addLink(top.href, top.anchor, cluster.label);
    }
    return result;
  }

  const ownCluster = getSeoClusterForRoute(route);

  // 1. Same-cluster high-intent companion tools (up to 4)
  for (const link of ownCluster.primaryLinks) {
    addLink(link.href, link.anchor, ownCluster.label);
    if (result.length >= 4) break;
  }

  // 2. Cross-cluster neighbor tools for full site-wide semantic mesh
  for (const neighborId of ownCluster.neighborClusters) {
    const neighbor = CLUSTER_BY_ID.get(neighborId);
    if (!neighbor) continue;
    for (const link of neighbor.primaryLinks.slice(0, 2)) {
      addLink(link.href, link.anchor, neighbor.label);
    }
  }

  // 3. Fill any remaining slots with flagship Rajasthan tools
  for (const cluster of SEO_CLUSTERS) {
    if (result.length >= maxLinks) break;
    const first = cluster.primaryLinks[0];
    if (first) addLink(first.href, first.anchor, cluster.label);
  }

  return result;
}

/**
 * Lookup map of high-intent GSC keywords keyed by tool route path
 * so Universal Search in toolDirectory.ts instantaneously matches real user queries.
 */
export function getExtraKeywordsForToolPath(toolHref: string): string[] {
  const cluster = PATH_TO_CLUSTER.get(toolHref);
  return cluster ? cluster.keywords : [];
}

/**
 * Normalizes a route path and returns matching curated cluster keywords for SSR meta/JSON-LD.
 */
export function getClusterKeywordsForPath(routePath: string): string[] {
  const norm = routePath === '/' ? '/' : routePath.replace(/\/$/, '');
  const direct = PATH_TO_CLUSTER.get(norm);
  if (direct) return direct.keywords;
  const matched = SEO_CLUSTERS.filter((cluster) =>
    cluster.primaryLinks.some((link) => (link.href === '/' ? '/' : link.href.replace(/\/$/, '')) === norm)
  );
  if (matched.length === 0) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const cluster of matched) {
    for (const kw of cluster.keywords) {
      const key = kw.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(kw);
      }
    }
  }
  return out;
}

