import type { SubdomainId } from '../types/portal';

/**
 * Lightweight metadata index for Circulars & Guides (~9 KB vs ~430 KB full article bodies).
 * Used by routing, Header search, and MainHubView so long-form guide bodies stay code-split
 * until a user opens a blog guide or circular reader page.
 */
export interface CircularIndexItem {
  id: string;
  orderNo: string;
  dateISO: string;
  subdomainId: SubdomainId;
  title: { en: string; hi: string };
  keywords: string[];
}

export interface GuideIndexItem {
  id: string;
  slug: string;
  subdomainId: SubdomainId;
  readMinutes: number;
  title: { en: string; hi: string };
  keywords: string[];
}

export const CIRCULAR_INDEX: CircularIndexItem[] = [
  {
    "id": "circ-mdm-rates-2025",
    "orderNo": "MDM/PM-POSHAN/2025-26/418",
    "dateISO": "2026-11-18",
    "subdomainId": "mdm",
    "title": {
      "en": "PM POSHAN Cooking Cost Rate Reminder & Monthly ShalaDarpan Reconciliation",
      "hi": "पीएम पोषण कन्वर्जन राशि दरें (₹6.78 / ₹10.17) एवं मासिक शाला दर्पण मिलान निर्देश"
    },
    "keywords": [
      "mdm",
      "pm poshan",
      "6.78",
      "10.17",
      "stock register",
      "एमडीएम",
      "पोषाहार"
    ]
  },
  {
    "id": "circ-ifms-ddo-verify",
    "orderNo": "FIN/IFMS-3.0/DDO/2026/112",
    "dateISO": "2026-11-24",
    "subdomainId": "peeo",
    "title": {
      "en": "IFMS 3.0 Employee Profile & Auto-Salary Bill Verification Window",
      "hi": "IFMS 3.0 कार्मिक प्रोफ़ाइल एवं ऑटो-वेतन बिल सत्यापन समय-सीमा निर्देश"
    },
    "keywords": [
      "ifms",
      "ddo",
      "peeo",
      "salary",
      "hra",
      "bill",
      "वेतन",
      "डीडीओ"
    ]
  },
  {
    "id": "circ-udise-apaar-sync",
    "orderNo": "SMSA/UDISE+/2026-27/804",
    "dateISO": "2026-11-28",
    "subdomainId": "incharge",
    "title": {
      "en": "UDISE+ Student Progression Completion & APAAR Consent Verification",
      "hi": "यू-डाइस+ स्टूडेंट प्रोग्रेशन पूर्णता एवं अपार आईडी सहमति सत्यापन निर्देश"
    },
    "keywords": [
      "udise",
      "apaar",
      "pen",
      "dropbox",
      "progression",
      "यू-डाइस",
      "अपार"
    ]
  },
  {
    "id": "circ-exam-halfyearly-2026",
    "orderNo": "DSE/EXAM/2026-27/295",
    "dateISO": "2026-12-01",
    "subdomainId": "exam",
    "title": {
      "en": "Half-Yearly Examination Marks Entry & ShalaDarpan Verification Schedule",
      "hi": "अर्द्धवार्षिक परीक्षा अंक प्रविष्टि एवं शाला दर्पण सत्यापन कार्यक्रम"
    },
    "keywords": [
      "exam",
      "half yearly",
      "marks",
      "result",
      "shaladarpan",
      "परीक्षा",
      "अर्द्धवार्षिक"
    ]
  },
  {
    "id": "circ-shivira-december-2026",
    "orderNo": "SHIVIRA/CAL/2026-27/12",
    "dateISO": "2026-12-02",
    "subdomainId": "shivira",
    "title": {
      "en": "December Shivira Calendar: Winter Break Dates, PTM & No-Bag-Day Themes",
      "hi": "दिसंबर शिविरा पंचांग: शीतकालीन अवकाश, अभिभावक बैठक एवं नो-बैग-डे गतिविधियाँ"
    },
    "keywords": [
      "shivira",
      "winter break",
      "holiday",
      "no bag day",
      "ptm",
      "शिविरा",
      "शीतकालीन अवकाश"
    ]
  }
];

export const GUIDE_INDEX: GuideIndexItem[] = [
  {
    "id": "guide-da-order-60-to-63-arrear",
    "slug": "da-order-60-to-63-rajasthan-arrear-calculation-guide",
    "subdomainId": "office",
    "readMinutes": 9,
    "title": {
      "en": "Rajasthan DA Order 60% to 63% & 58% to 60%: Complete Due–Drawn Arrear, GPF-2004 Credit & IFMS 3.0 Bill Guide",
      "hi": "राजस्थान महंगाई भत्ता (DA) आदेश 60% से 63% व 58% से 60%: संपूर्ण देय-आहरित एरियर, GPF-2004 जमा एवं IFMS 3.0 बिल गाइड"
    },
    "keywords": [
      "da order 60 to 63 rajasthan pdf",
      "da order 58 to 60 rajasthan pdf",
      "da 63 percent order rajasthan government",
      "da arrear calculation sheet rajasthan",
      "gpf 2004 da arrear credit rules",
      "राजस्थान महंगाई भत्ता एरियर गणना"
    ]
  },
  {
    "id": "guide-ifms-3-salary-slip-bill-status",
    "slug": "ifms-3-rajasthan-salary-slip-bill-status-guide",
    "subdomainId": "office",
    "readMinutes": 9,
    "title": {
      "en": "IFMS 3.0 Rajasthan Complete Guide: Download Salary Slip PDF, Check Treasury Bill Status & Resolve Common DDO Objections",
      "hi": "IFMS 3.0 राजस्थान संपूर्ण गाइड: सैलरी स्लिप PDF डाउनलोड, ट्रेजरी बिल स्टेटस चेक एवं सामान्य DDO आपत्ति समाधान"
    },
    "keywords": [
      "ifms 3.0 rajasthan",
      "ifms 3.0 salary slip rajasthan pdf download",
      "ifms 3.0 salary status",
      "treasury bill status check rajasthan",
      "ifms 3.0 ddo objections",
      "IFMS 3.0 सैलरी स्लिप डाउनलोड"
    ]
  },
  {
    "id": "guide-8th-pay-commission-rajasthan-teachers",
    "slug": "8th-pay-commission-rajasthan-teacher-salary-guide",
    "subdomainId": "teacher",
    "readMinutes": 10,
    "title": {
      "en": "8th Pay Commission Rajasthan Teacher Salary Guide: Expected 3rd Grade (L-10), 2nd Grade (L-11), Lecturer & Principal Pay Matrix",
      "hi": "8वां वेतन आयोग राजस्थान शिक्षक वेतन गाइड: तृतीय श्रेणी (L-10), द्वितीय श्रेणी (L-11), व्याख्याता एवं प्रधानाचार्य संभावित वेतन व फिटमेंट मैट्रिक्स"
    },
    "keywords": [
      "8th pay commission in rajasthan",
      "3rd grade teacher salary in rajasthan after 8th pay commission",
      "2nd grade teacher salary in rajasthan after 8th pay commission",
      "govt principal salary in rajasthan",
      "8th pay matrix fitment factor calculator",
      "राजस्थान 8वां वेतन आयोग शिक्षक वेतन"
    ]
  },
  {
    "id": "guide-rghs-slab-opd-ipd-limit-form",
    "slug": "rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan",
    "subdomainId": "teacher",
    "readMinutes": 9,
    "title": {
      "en": "RGHS Rajasthan 2026 Complete Rules: Monthly Deduction Slabs, OPD/IPD Card Limit Enhancement Form & Probation Guidelines",
      "hi": "RGHS राजस्थान 2026 संपूर्ण नियम: मासिक वेतन कटौती स्लैब, OPD/IPD कार्ड लिमिट बढ़ाने का फॉर्म एवं परिवीक्षा दिशानिर्देश"
    },
    "keywords": [
      "rghs slab rajasthan 2026",
      "rghs limit form pdf download",
      "rghs opd limit in hindi pdf",
      "rghs card limit for government employees",
      "rghs empanelled hospitals rajasthan",
      "RGHS कटौती स्लैब राजस्थान"
    ]
  },
  {
    "id": "guide-gpf-2004-si-probation-slabs",
    "slug": "gpf-2004-si-deduction-slab-probation-rules-rajasthan",
    "subdomainId": "office",
    "readMinutes": 9,
    "title": {
      "en": "GPF 2004, State Insurance (SI) & GPA Slabs 2026 in Rajasthan: Probation Deductions, March First Declaration & Loan Rules",
      "hi": "राजस्थान GPF 2004, राज्य बीमा (SI) एवं GPA कटौती स्लैब 2026: परिवीक्षा नियम, मार्च प्रथम घोषणा-पत्र एवं GPF लोन/आहरण गाइड"
    },
    "keywords": [
      "gpf 2004 slab rajasthan",
      "si deduction slab in rajasthan 2026 pdf",
      "probation gpf deduction rajasthan",
      "si deduction in probation period in rajasthan",
      "gpa deduction in salary rajasthan",
      "राजस्थान GPF 2004 व राज्य बीमा स्लैब"
    ]
  },
  {
    "id": "guide-ga55-income-tax-fy-2026-27",
    "slug": "ga-55-download-income-tax-fy-2026-27-old-vs-new-regime",
    "subdomainId": "office",
    "readMinutes": 10,
    "title": {
      "en": "GA-55 Annual Salary Statement & Income Tax Ganana Prapatra FY 2026-27: Old vs New Tax Regime Complete Guide for Rajasthan Teachers",
      "hi": "GA-55 वार्षिक वेतन विवरण एवं आयकर गणना प्रपत्र FY 2026-27: राजस्थान शिक्षकों हेतु पुरानी बनाम नई आयकर व्यवस्था संपूर्ण गाइड"
    },
    "keywords": [
      "ga 55 download",
      "ga 55 format pdf",
      "ga 55 full form",
      "आयकर गणना प्रपत्र 2026 27 pdf",
      "old vs new tax regime rajasthan teacher",
      "GA-55 आयकर गणना राजस्थान"
    ]
  },
  {
    "id": "guide-macp-9-18-27-pay-fixation-rules",
    "slug": "macp-9-18-27-pay-fixation-option-form-rajasthan-rules",
    "subdomainId": "teacher",
    "readMinutes": 9,
    "title": {
      "en": "MACP 9-18-27 Years Financial Upgradation Rules Rajasthan (06.10.2023): Option Form, Notional Increment & Pay Fixation Guide",
      "hi": "राजस्थान MACP (9-18-27 वर्ष) चयनित वेतनमान नियम (06.10.2023): ऑप्शन फॉर्म, नोशनल इंक्रीमेंट एवं वेतन निर्धारण संपूर्ण गाइड"
    },
    "keywords": [
      "macp rules rajasthan in hindi pdf",
      "macp option form rajasthan pdf download",
      "9 18 27 selection grade form rajasthan",
      "acp calculator rajasthan",
      "pay fixation order format pdf",
      "राजस्थान MACP 9 18 27 नियम"
    ]
  },
  {
    "id": "guide-hra-pl-surrender-increment",
    "slug": "hra-rates-pl-surrender-15-days-annual-increment-rajasthan",
    "subdomainId": "peeo",
    "readMinutes": 9,
    "title": {
      "en": "Rajasthan HRA Rates (Jaipur, Jodhpur, Bikaner, Udaipur 20% & 10%), 15-Day PL Surrender & 1st July Annual Increment Rules",
      "hi": "राजस्थान HRA दरें (जयपुर, जोधपुर, बीकानेर, उदयपुर 20% व 10%), 15-दिवस PL सरेंडर एवं 1 जुलाई वार्षिक वेतन वृद्धि नियम"
    },
    "keywords": [
      "hra rates in rajasthan 7th pay commission",
      "jaipur jodhpur bikaner udaipur hra rate",
      "pl surrender calculation rajasthan",
      "15 pl surrender calculator",
      "varshik vetan vriddhi order rajasthan",
      "राजस्थान HRA दरें व PL सरेंडर नियम"
    ]
  },
  {
    "id": "guide-shivira-panchang-2026-27-december",
    "slug": "shivira-panchang-2026-27-december-sheetkalin-avkash-guide",
    "subdomainId": "shivira",
    "readMinutes": 9,
    "title": {
      "en": "Shivira Panchang 2026-27 & December 2026 Calendar: Winter Vacation (Sheetkalin Avkash), Summer Break, School Timings & No-Bag-Day Guide",
      "hi": "शिविरा पंचांग 2026-27 एवं दिसंबर 2026 कैलेंडर: शीतकालीन अवकाश (Sheetkalin Avkash), ग्रीष्मावकाश, विद्यालय समय व नो-बैग-डे संपूर्ण गाइड"
    },
    "keywords": [
      "shivira december 2026",
      "shivira panchang 2026 27 pdf",
      "sheetkalin avkash 2026 rajasthan",
      "shivira calendar january 2027",
      "garmi ki chhutiyan kab padegi rajasthan",
      "शिविरा पंचांग 2026 27 राजस्थान"
    ]
  },
  {
    "id": "guide-mdm-pm-poshan-cooking-cost-2026",
    "slug": "mdm-pm-poshan-cooking-cost-2026-bal-gopal-cch-guide",
    "subdomainId": "mdm",
    "readMinutes": 9,
    "title": {
      "en": "PM POSHAN (MDM) Cooking Cost 2026 Rajasthan: Primary & Upper Primary Rates, Grain Stock Register, Bal Gopal Milk & CCH Honorarium Guide",
      "hi": "पीएम पोषण (MDM) कुकिंग कॉस्ट 2026 राजस्थान: प्राथमिक व उच्च प्राथमिक दरें, खाद्यान्न स्टॉक रजिस्टर, बाल गोपाल दूध व कुक-कम-हेल्पर मानदेय गाइड"
    },
    "keywords": [
      "mdm cooking cost 2026 pdf",
      "pm poshan calculator rajasthan",
      "mdm rate per student in rajasthan",
      "mdm cch payment rajasthan",
      "बाल गोपाल योजना कैलकुलेटर",
      "राजस्थान एमडीएम कुकिंग कॉस्ट 2026"
    ]
  },
  {
    "id": "guide-shaladarpan-staff-window-beneficiary-udise",
    "slug": "shala-darpan-staff-window-beneficiary-lado-udise-guide",
    "subdomainId": "tools",
    "readMinutes": 10,
    "title": {
      "en": "ShalaDarpan Staff Window, Beneficiary / Lado Portal & UDISE+ 2026-27 Progression: Complete Rajasthan School Operator Handbook",
      "hi": "शाला दर्पण स्टाफ विंडो, बेनिफिशियरी / लाडो पोर्टल एवं UDISE+ 2026-27 प्रोग्रेशन: राजस्थान विद्यालय ऑपरेटर संपूर्ण गाइड"
    },
    "keywords": [
      "shala darpan staff window",
      "shala darpan school login beneficiary",
      "lado beneficiary portal rajasthan",
      "udise progression module 2026-27",
      "apaar id generation udise rajasthan",
      "शाला दर्पण स्टाफ विंडो व UDISE+ गाइड"
    ]
  },
  {
    "id": "guide-rsr-1951-retirement-ops-leave",
    "slug": "rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide",
    "subdomainId": "teacher",
    "readMinutes": 10,
    "title": {
      "en": "Rajasthan Service Rules (RSR 1951) Complete Teacher Handbook: 60-Year Retirement Age, OPS vs NPS vs UPS, CL/PL, Maternity & 730-Day CCL Rules",
      "hi": "राजस्थान सेवा नियम (RSR 1951) संपूर्ण शिक्षक गाइड: 60 वर्ष सेवानिवृत्ति आयु, OPS बनाम NPS/UPS, CL/PL, मातृत्व व 730-दिवस CCL अवकाश नियम"
    },
    "keywords": [
      "rajasthan service rules 1951 pdf",
      "retirement age in rajasthan government",
      "old pension scheme in rajasthan",
      "rsr maternity leave rules in hindi pdf",
      "ccl application form rajasthan 730 days",
      "राजस्थान सेवा नियम RSR 1951 गाइड"
    ]
  },
  {
    "id": "guide-school-timetable-prabhar-peeo-rbse-cce",
    "slug": "rajasthan-school-timetable-work-incharge-rbse-cce-guide",
    "subdomainId": "peeo",
    "readMinutes": 10,
    "title": {
      "en": "Rajasthan School Time Table (10–4 & 2-Teacher Primary), Vidyalaya Prabhar Suchi, PEEO/UCEEO Duties & RBSE CCE 600/480 Reliever Handbook",
      "hi": "राजस्थान विद्यालय समय-सारणी (10–4 व 2-शिक्षक प्राथमिक), विद्यालय प्रभार सूची, PEEO/UCEEO कार्य एवं RBSE CCE 600/480 व रिलीवर ड्यूटी गाइड"
    },
    "keywords": [
      "school time table 10 to 4 rajasthan",
      "2 teacher time table for primary school pdf",
      "विद्यालय प्रभार सूची pdf राजस्थान",
      "peeo uceeo full form in hindi",
      "cce grades for 600 marks 480 marks",
      "reliever in exam duty meaning in hindi"
    ]
  },
  {
    "id": "guide-mdm-monthly-return",
    "slug": "mdm-monthly-report-reconciliation",
    "subdomainId": "mdm",
    "readMinutes": 4,
    "title": {
      "en": "How to Prepare Monthly PM POSHAN (MDM) Report & Stock Register",
      "hi": "मासिक पीएम पोषण (एमडीएम) रिपोर्ट और स्टॉक रजिस्टर कैसे तैयार करें"
    },
    "keywords": [
      "mdm",
      "guide",
      "stock register",
      "monthly return",
      "pm poshan",
      "एमडीएम",
      "रजिस्टर"
    ]
  },
  {
    "id": "guide-ifms-salary-bill",
    "slug": "ifms-3-ddo-salary-bill-verification",
    "subdomainId": "peeo",
    "readMinutes": 5,
    "title": {
      "en": "IFMS 3.0 Monthly Salary Bill Check for PEEOs & DDOs",
      "hi": "पीईईओ एवं डीडीओ के लिए IFMS 3.0 मासिक वेतन बिल जाँच मार्गदर्शिका"
    },
    "keywords": [
      "ifms",
      "salary bill",
      "ddo",
      "peeo",
      "hra",
      "da",
      "वेतन बिल",
      "डीडीओ"
    ]
  },
  {
    "id": "guide-staff-window-leave",
    "slug": "staff-window-online-cl-pl-leave",
    "subdomainId": "teacher",
    "readMinutes": 3,
    "title": {
      "en": "Applying for CL / PL Leave & Joining on ShalaDarpan Staff Window",
      "hi": "शाला दर्पण स्टाफ विंडो पर ऑनलाइन CL / PL अवकाश व कार्यग्रहण प्रक्रिया"
    },
    "keywords": [
      "leave",
      "cl",
      "pl",
      "staff window",
      "joining",
      "अवकाश",
      "स्टाफ विंडो"
    ]
  },
  {
    "id": "guide-udise-progression",
    "slug": "udise-plus-student-progression-and-pen",
    "subdomainId": "incharge",
    "readMinutes": 4,
    "title": {
      "en": "UDISE+ Student Progression, PEN Import & Certification Checklist",
      "hi": "यू-डाइस+ स्टूडेंट प्रोग्रेशन, PEN इम्पोर्ट एवं सर्टिफिकेशन गाइड"
    },
    "keywords": [
      "udise",
      "progression",
      "pen",
      "dropbox",
      "apaar",
      "यू-डाइस",
      "प्रोग्रेशन"
    ]
  },
  {
    "id": "guide-exam-marks-entry",
    "slug": "shaladarpan-exam-marks-and-sessional-entry",
    "subdomainId": "exam",
    "readMinutes": 3,
    "title": {
      "en": "Error-Free Exam Marks & Sessional Entry on ShalaDarpan",
      "hi": "शाला दर्पण पर त्रुटि-रहित परीक्षा अंक एवं सत्रांक प्रविष्टि गाइड"
    },
    "keywords": [
      "exam",
      "marks",
      "sessional",
      "green sheet",
      "result",
      "परीक्षा",
      "सत्रांक"
    ]
  },
  {
    "id": "guide-shivira-monthly-plan",
    "slug": "shivira-panchang-monthly-school-planning",
    "subdomainId": "shivira",
    "readMinutes": 3,
    "title": {
      "en": "Using Shivira Panchang to Plan Monthly Working Days & Activities",
      "hi": "शिविरा पंचांग के अनुसार मासिक कार्यदिवस व गतिविधियों की योजना कैसे बनाएँ"
    },
    "keywords": [
      "shivira",
      "panchang",
      "no bag day",
      "smc",
      "ptm",
      "शिविरा",
      "पंचांग"
    ]
  }
];
