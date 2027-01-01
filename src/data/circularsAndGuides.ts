import type { CircularItem, GuideItem } from '../types/portal';
import { DEEP_GUIDES_PAY_FINANCE } from './deepGuidesPayFinance';
import { DEEP_GUIDES_RULES_TAX } from './deepGuidesRulesTax';
import { DEEP_GUIDES_SCHOOL_ADMIN } from './deepGuidesSchoolAdmin';

/**
 * Latest Circulars & Step-by-Step Operational Guides
 * Append new entries here to update the homepage & corresponding subdomain desks automatically.
 */
export const CIRCULARS: CircularItem[] = [
  {
    id: 'circ-mdm-rates-2025',
    orderNo: 'MDM/PM-POSHAN/2025-26/418',
    dateISO: '2026-11-18',
    subdomainId: 'mdm',
    department: { en: 'Mid-Day Meal Commissionerate, Jaipur', hi: 'मिड-डे मील आयुक्तालय, जयपुर' },
    title: {
      en: 'PM POSHAN Cooking Cost Rate Reminder (2025–26 Revised Rates Continuing in 2026–27) & Monthly ShalaDarpan Reconciliation',
      hi: 'पीएम पोषण कन्वर्जन राशि दरें (2025–26 संशोधित, सत्र 2026–27 में प्रभावी: ₹6.78 / ₹10.17) एवं मासिक शाला दर्पण मिलान निर्देश',
    },
    summary: {
      en: 'Schools must continue applying the 2025–26 revised ₹6.78 (Primary) and ₹10.17 (Upper Primary) rates for session 2026–27 and reconcile closing foodgrain balance by the 3rd of each month.',
      hi: 'विद्यालयों को सत्र 2026–27 में भी 2025–26 से प्रभावी संशोधित ₹6.78 (प्राथमिक) व ₹10.17 (उच्च प्राथमिक) दर से बिल तैयार कर प्रत्येक माह की 3 तारीख तक खाद्यान्न शेष मिलान करना होगा।',
    },
    keyPoints: {
      en: [
        'Primary (Balvatika & Classes I–V): ₹6.78 per student/day cooking cost and 100g foodgrain.',
        'Upper Primary (Classes VI–VIII): ₹10.17 per student/day cooking cost and 150g foodgrain.',
        'Centre–State sharing ratio remains 60:40 for Rajasthan.',
        'Ensure physical stock register matches ShalaDarpan monthly MDM entry before PEEO lock.',
      ],
      hi: [
        'प्राथमिक (बालवाटिका व कक्षा 1–5): ₹6.78 प्रति छात्र/दिन कन्वर्जन राशि तथा 100 ग्राम खाद्यान्न।',
        'उच्च प्राथमिक (कक्षा 6–8): ₹10.17 प्रति छात्र/दिन कन्वर्जन राशि तथा 150 ग्राम खाद्यान्न।',
        'राजस्थान के लिए केंद्र व राज्य का अंशदान अनुपात 60:40 निर्धारित है।',
        'पीईईओ लॉक से पूर्व भौतिक स्टॉक रजिस्टर व शाला दर्पण प्रविष्टि का पूर्ण मिलान सुनिश्चित करें।',
      ],
    },
    relatedToolId: 'mdm',
    officialPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in',
    officialPortalName: { en: 'ShalaDarpan Portal', hi: 'शाला दर्पण पोर्टल' },
    keywords: ['mdm', 'pm poshan', '6.78', '10.17', 'stock register', 'एमडीएम', 'पोषाहार'],
  },
  {
    id: 'circ-ifms-ddo-verify',
    orderNo: 'FIN/IFMS-3.0/DDO/2026/112',
    dateISO: '2026-11-24',
    subdomainId: 'peeo',
    department: { en: 'Directorate of Secondary Education, Bikaner', hi: 'माध्यमिक शिक्षा निदेशालय, बीकानेर' },
    title: {
      en: 'IFMS 3.0 Employee Profile & Auto-Salary Bill Verification Window',
      hi: 'IFMS 3.0 कार्मिक प्रोफ़ाइल एवं ऑटो-वेतन बिल सत्यापन समय-सीमा निर्देश',
    },
    summary: {
      en: 'DDOs and PEEOs are advised to verify employee bank details, HRA slabs, and SI/GPF deductions on IFMS 3.0 prior to the 20th of every month.',
      hi: 'डीडीओ व पीईईओ को प्रत्येक माह की 20 तारीख से पूर्व IFMS 3.0 पर बैंक विवरण, एचआरए स्लैब और एसआई/जीपीएफ कटौती सत्यापित करने के निर्देश।',
    },
    keyPoints: {
      en: [
        'Review employee pay-commission cell, DA percentage, and HRA category before auto-bill generation.',
        'Confirm newly joined or transferred staff LPC details are updated under DDO workspace.',
        'Verify RGHS and SI slab alignment to avoid treasury objection slips.',
      ],
      hi: [
        'ऑटो-बिल जनरेट होने से पूर्व पे-मैट्रिक्स सेल, डीए प्रतिशत और एचआरए श्रेणी की जाँच करें।',
        'नव-स्थानांतरित या नव-नियुक्त कार्मिकों का एलपीसी विवरण डीडीओ लॉगिन में अद्यतन रखें।',
        'कोषागार आपत्ति से बचने हेतु आरजीएचएस व एसआई स्लैब का मिलान अवश्य करें।',
      ],
    },
    relatedToolId: 'salary',
    officialPortalUrl: 'https://ifms.rajasthan.gov.in',
    officialPortalName: { en: 'IFMS 3.0 Portal', hi: 'IFMS 3.0 पोर्टल' },
    keywords: ['ifms', 'ddo', 'peeo', 'salary', 'hra', 'bill', 'वेतन', 'डीडीओ'],
  },
  {
    id: 'circ-udise-apaar-sync',
    orderNo: 'SMSA/UDISE+/2026-27/804',
    dateISO: '2026-11-28',
    subdomainId: 'incharge',
    department: { en: 'Rajasthan Council of School Education (RCScE)', hi: 'राजस्थान स्कूल शिक्षा परिषद (RCScE)' },
    title: {
      en: 'UDISE+ Student Progression Completion & APAAR Consent Verification',
      hi: 'यू-डाइस+ स्टूडेंट प्रोग्रेशन पूर्णता एवं अपार आईडी सहमति सत्यापन निर्देश',
    },
    summary: {
      en: 'All government and aided schools must clear pending Dropbox students, finalize Student Progression, and record guardian consent for APAAR ID generation.',
      hi: 'सभी राजकीय व अनुदानित विद्यालय ड्रॉपबॉक्स प्रकरण निस्तारित कर स्टूडेंट प्रोग्रेशन पूर्ण करें और अपार आईडी हेतु अभिभावक सहमति दर्ज करें।',
    },
    keyPoints: {
      en: [
        'Complete Progression Activity for all classes before adding new admissions in the current session.',
        'Use National Code / PEN lookup to import incoming transfer students cleanly.',
        'Ensure student name and Date of Birth match Aadhaar records prior to APAAR generation.',
      ],
      hi: [
        'नए प्रवेश दर्ज करने से पहले सभी कक्षाओं की प्रोग्रेशन प्रक्रिया पूर्ण कर फाइनलाइज़ करें।',
        'टीसी से आए विद्यार्थियों को इम्पोर्ट करने हेतु नेशनल कोड (PEN) का उपयोग करें।',
        'अपार आईडी बनाने से पूर्व विद्यार्थी के नाम व जन्मतिथि का आधार से सटीक मिलान करें।',
      ],
    },
    relatedToolId: 'age-retirement',
    officialPortalUrl: 'https://udiseplus.gov.in',
    officialPortalName: { en: 'UDISE+ Portal', hi: 'यू-डाइस+ पोर्टल' },
    keywords: ['udise', 'apaar', 'pen', 'dropbox', 'progression', 'यू-डाइस', 'अपार'],
  },
  {
    id: 'circ-exam-halfyearly-2026',
    orderNo: 'DSE/EXAM/2026-27/295',
    dateISO: '2026-12-01',
    subdomainId: 'exam',
    department: { en: 'Directorate of Secondary Education, Bikaner', hi: 'माध्यमिक शिक्षा निदेशालय, बीकानेर' },
    title: {
      en: 'Half-Yearly Examination Marks Entry & ShalaDarpan Verification Schedule',
      hi: 'अर्द्धवार्षिक परीक्षा अंक प्रविष्टि एवं शाला दर्पण सत्यापन कार्यक्रम',
    },
    summary: {
      en: 'Subject teachers must complete marks entry in the ShalaDarpan Result tab within 7 days of exam conclusion and retain signed hard copies.',
      hi: 'विषय अध्यापकों को परीक्षा समाप्ति के 7 दिवस के भीतर शाला दर्पण परिणाम टैब में अंक प्रविष्टि पूर्ण कर हस्ताक्षरित प्रति सुरक्षित रखनी होगी।',
    },
    keyPoints: {
      en: [
        'Verify student subject mapping (third language / vocational) before opening the marks entry sheet.',
        'Cross-check absent markings carefully — enter “AB” only where absent, never “0”.',
        'Generate class-wise verification sheet and obtain School Head signature before locking.',
      ],
      hi: [
        'अंक प्रविष्टि से पूर्व तृतीय भाषा व व्यावसायिक विषय मैपिंग की जाँच कर लें।',
        'अनुपस्थित विद्यार्थी के लिए “0” के स्थान पर निर्धारित विकल्प ही दर्ज करें।',
        'डेटा लॉक करने से पहले कक्षावार सत्यापन प्रपत्र प्रिंट कर संस्थाप्रधान के हस्ताक्षर करवाएँ।',
      ],
    },
    relatedToolId: 'exam-grade',
    officialPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in',
    officialPortalName: { en: 'ShalaDarpan Portal', hi: 'शाला दर्पण पोर्टल' },
    keywords: ['exam', 'half yearly', 'marks', 'result', 'shaladarpan', 'परीक्षा', 'अर्द्धवार्षिक'],
  },
  {
    id: 'circ-shivira-december-2026',
    orderNo: 'SHIVIRA/CAL/2026-27/12-01',
    dateISO: '2027-01-01',
    subdomainId: 'shivira',
    department: { en: 'Directorate of Education, Bikaner', hi: 'शिक्षा निदेशालय, बीकानेर' },
    title: {
      en: 'Shivira Panchang Dec 2026 & Jan 2027: Winter Break (25 Dec–5 Jan), Reopening & No-Bag-Day',
      hi: 'शिविरा पंचांग दिसंबर 2026 व जनवरी 2027: शीतकालीन अवकाश (25 दिसंबर–5 जनवरी), खुलने की तिथि व नो-बैग-डे',
    },
    summary: {
      en: 'Official Rajasthan Shivira Dec 2026 & Jan 2027 calendar PDF: Sheetkalin Avkash (25 Dec–5 Jan), school reopening on 6 Jan 2027, Republic Day, working days & No-Bag-Day.',
      hi: 'दिसंबर 2026 व जनवरी 2027 राजस्थान शिविरा पंचांग PDF: शीतकालीन अवकाश (25 दिसंबर–5 जनवरी), 6 जनवरी 2027 को विद्यालय पुनः खुलना, गणतंत्र दिवस व नो-बैग-डे।',
    },
    keyPoints: {
      en: [
        'Winter Vacation (Sheetkalin Avkash): Scheduled from 25 December to 5 January.',
        'Every Saturday follows the structured No-Bag-Day theme (Rajasthan ko Pahchano, Bhasha Kaushal, Khelega Rajasthan, etc.).',
        'Conduct PTM and share half-yearly academic progress records before winter break.',
      ],
      hi: [
        'शीतकालीन अवकाश: 25 दिसंबर से 5 जनवरी तक निर्धारित।',
        'प्रत्येक शनिवार को निर्धारित नो-बैग-डे थीम (राजस्थान को पहचानो, भाषा कौशल, खेलेगा राजस्थान आदि) का आयोजन करें।',
        'शीतकालीन अवकाश से पूर्व अभिभावक बैठक (PTM) आयोजित कर अर्द्धवार्षिक प्रगति साझा करें।',
      ],
    },
    relatedToolId: 'mdm',
    officialPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in',
    officialPortalName: { en: 'ShalaDarpan Portal', hi: 'शाला दर्पण पोर्टल' },
    keywords: ['shivira', 'winter break', 'holiday', 'no bag day', 'ptm', 'शिविरा', 'शीतकालीन अवकाश'],
  },
];

export const GUIDES: GuideItem[] = [
  ...DEEP_GUIDES_PAY_FINANCE,
  ...DEEP_GUIDES_RULES_TAX,
  ...DEEP_GUIDES_SCHOOL_ADMIN,
  {
    id: 'guide-mdm-monthly-return',
    slug: 'mdm-monthly-report-reconciliation',
    subdomainId: 'mdm',
    readMinutes: 4,
    updatedISO: '2026-11-26',
    title: {
      en: 'How to Prepare Monthly PM POSHAN (MDM) Report & Stock Register',
      hi: 'मासिक पीएम पोषण (एमडीएम) रिपोर्ट और स्टॉक रजिस्टर कैसे तैयार करें',
    },
    summary: {
      en: 'A clean month-end checklist to match daily student meals, wheat/rice stock balance, and ₹6.78 / ₹10.17 conversion bills.',
      hi: 'दैनिक लाभार्थी संख्या, गेहूँ-चावल स्टॉक शेष और ₹6.78 / ₹10.17 कन्वर्जन बिल मिलान की सरल चरणबद्ध विधि।',
    },
    steps: [
      {
        heading: { en: '1. Tally Daily Beneficiaries by Level', hi: '1. स्तरानुसार दैनिक लाभार्थियों का योग करें' },
        detail: {
          en: 'Sum total meal-served student-days separately for Primary (Balvatika + Classes I–V) and Upper Primary (Classes VI–VIII) from the daily attendance and MDM tasting registers.',
          hi: 'दैनिक उपस्थिति और पोषाहार चखना रजिस्टर से प्राथमिक (बालवाटिका + कक्षा 1–5) व उच्च प्राथमिक (कक्षा 6–8) के कुल छात्र-दिवस अलग-अलग जोड़ें।',
        },
      },
      {
        heading: { en: '2. Compute Foodgrain & Cooking Cost', hi: '2. खाद्यान्न मात्रा और कन्वर्जन राशि निकालें' },
        detail: {
          en: 'Multiply Primary student-days by 100g & ₹6.78, and Upper Primary student-days by 150g & ₹10.17. Use the paired MDM Calculator to avoid rounding mistakes.',
          hi: 'प्राथमिक छात्र-दिवस को 100 ग्राम व ₹6.78 से तथा उच्च प्राथमिक को 150 ग्राम व ₹10.17 से गुणा करें। सटीक योग हेतु एमडीएम कैलकुलेटर का उपयोग करें।',
        },
      },
      {
        heading: { en: '3. Reconcile Opening & Closing Grain Stock', hi: '3. प्रारंभिक एवं अंतिम खाद्यान्न शेष मिलाएँ' },
        detail: {
          en: 'Verify Opening Balance + Grain Received during month − Grain Consumed = Physical Closing Balance for both wheat and rice.',
          hi: 'गेहूँ और चावल दोनों के लिए (प्रारंभिक शेष + प्राप्त आवंटन − उपभोग = भौतिक अंतिम शेष) का मिलान करें।',
        },
      },
      {
        heading: { en: '4. Submit on ShalaDarpan & Obtain SMC Sign-off', hi: '4. शाला दर्पण पर प्रविष्टि व एसएमसी अनुमोदन' },
        detail: {
          en: 'Enter monthly figures in the ShalaDarpan MDM tab, review the generated summary, and file a signed copy with the School Head and SMC Secretary.',
          hi: 'शाला दर्पण के एमडीएम टैब में मासिक आँकड़े दर्ज कर सारांश जाँचें और संस्थाप्रधान व एसएमसी सचिव के हस्ताक्षर सहित सुरक्षित रखें।',
        },
      },
    ],
    checklist: {
      en: [
        'Primary (₹6.78) and Upper Primary (₹10.17) totals verified separately',
        'Daily SMS / app reporting matches monthly register total',
        'Cook-cum-helper attendance and honorarium row checked',
        'Closing wheat & rice stock matches storeroom physical balance',
      ],
      hi: [
        'प्राथमिक (₹6.78) व उच्च प्राथमिक (₹10.17) का अलग-अलग मिलान पूर्ण',
        'दैनिक एसएमएस/पोर्टल प्रविष्टि व मासिक रजिस्टर का योग समान है',
        'कुक-कम-हेल्पर उपस्थिति एवं मानदेय विवरण जाँच लिया गया है',
        'गेहूँ व चावल का अंतिम शेष भौतिक स्टॉक से मेल खाता है',
      ],
    },
    relatedToolId: 'mdm',
    officialPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in',
    officialPortalName: { en: 'ShalaDarpan Portal', hi: 'शाला दर्पण पोर्टल' },
    keywords: ['mdm', 'guide', 'stock register', 'monthly return', 'pm poshan', 'एमडीएम', 'रजिस्टर'],
  },
  {
    id: 'guide-ifms-salary-bill',
    slug: 'ifms-3-ddo-salary-bill-verification',
    subdomainId: 'peeo',
    readMinutes: 5,
    updatedISO: '2026-11-25',
    title: {
      en: 'IFMS 3.0 Monthly Salary Bill Check for PEEOs & DDOs',
      hi: 'पीईईओ एवं डीडीओ के लिए IFMS 3.0 मासिक वेतन बिल जाँच मार्गदर्शिका',
    },
    summary: {
      en: 'Verify auto-processed employee salary bills, allowances, and deductions on IFMS 3.0 before treasury forwarding.',
      hi: 'कोषागार में भेजने से पहले IFMS 3.0 पर ऑटो-प्रोसेस वेतन बिल, भत्ते और कटौतियों की जाँच प्रक्रिया।',
    },
    steps: [
      {
        heading: { en: '1. Sign in via Rajasthan SSO (DDO Role)', hi: '1. राजस्थान एसएसओ (डीडीओ भूमिका) से लॉगिन करें' },
        detail: {
          en: 'Open IFMS 3.0 through SSO and switch to Employee Management → Disbursement Engine → Bills → Auto Salary Process.',
          hi: 'एसएसओ के माध्यम से IFMS 3.0 खोलें और Employee Management → Disbursement Engine → Bills में जाएँ।',
        },
      },
      {
        heading: { en: '2. Audit Basic Pay, DA & HRA Slabs', hi: '2. मूल वेतन, डीए व एचआरए स्लैब का मिलान करें' },
        detail: {
          en: 'Inspect each employee row for annual increment updates, current DA rate, and 9%/18% HRA applicability.',
          hi: 'प्रत्येक कार्मिक के वार्षिक वेतन वृद्धि, वर्तमान महंगाई भत्ता दर और 9%/18% एचआरए की पुष्टि करें।',
        },
      },
      {
        heading: { en: '3. Validate Deductions & Leave Adjustments', hi: '3. कटौतियाँ और अवकाश समायोजन जाँचें' },
        detail: {
          en: 'Check GPF/NPS contribution, SI slab, RGHS deduction, and any LWP/partial-pay days before clicking Approve.',
          hi: 'स्वीकृति से पहले जीपीएफ/एनपीएस, एसआई स्लैब, आरजीएचएस कटौती और किसी भी अवैतनिक अवकाश का विवरण जाँचें।',
        },
      },
      {
        heading: { en: '4. Download Inner/Outer & Forward to Treasury', hi: '4. इनर-आउटर डाउनलोड करें व कोषागार को अग्रेषित करें' },
        detail: {
          en: 'Generate the bill inner and outer sheets, attach supporting sanction orders if required, and digitally sign via DSC/eSign.',
          hi: 'बिल का इनर व आउटर प्रपत्र जाँचकर आवश्यक स्वीकृति आदेश संलग्न करें और ई-साइन/डीएससी से अग्रेषित करें।',
        },
      },
    ],
    checklist: {
      en: [
        'All transferred-out employees relieved on IFMS 3.0',
        'DA % and HRA % match current Rajasthan Finance orders',
        'Budget head availability verified under BFC allocation',
        'Inner/Outer totals match net payable summary',
      ],
      hi: [
        'स्थानांतरित कार्मिकों को IFMS 3.0 से कार्यमुक्त कर दिया गया है',
        'डीए % व एचआरए % नवीनतम वित्त विभाग आदेश के अनुरूप हैं',
        'संबंधित बजट मद में पर्याप्त राशि उपलब्ध है',
        'इनर व आउटर प्रपत्र का कुल योग शुद्ध भुगतान से मेल खाता है',
      ],
    },
    relatedToolId: 'salary',
    officialPortalUrl: 'https://ifms.rajasthan.gov.in',
    officialPortalName: { en: 'IFMS 3.0 Rajasthan', hi: 'IFMS 3.0 राजस्थान' },
    keywords: ['ifms', 'salary bill', 'ddo', 'peeo', 'hra', 'da', 'वेतन बिल', 'डीडीओ'],
  },
  {
    id: 'guide-staff-window-leave',
    slug: 'staff-window-online-cl-pl-leave',
    subdomainId: 'teacher',
    readMinutes: 3,
    updatedISO: '2026-12-14',
    title: {
      en: 'ShalaDarpan Staff Window Login, Online CL/PL Leave Apply & Joining Process',
      hi: 'शाला दर्पण स्टाफ विंडो लॉगिन, ऑनलाइन CL/PL अवकाश आवेदन व कार्यग्रहण प्रक्रिया',
    },
    summary: {
      en: 'Log in to ShalaDarpan Staff Window using Staff NIC-SD ID, apply online for CL/PL/Medical leave with HQ permission, and submit your Joining Report.',
      hi: 'अपनी Staff NIC-SD ID से शाला दर्पण स्टाफ विंडो पर लॉगिन कर ऑनलाइन CL/PL/मेडिकल अवकाश आवेदन, मुख्यालय अनुमति एवं ड्यूटी पर कार्यग्रहण (Joining) दर्ज करने की चरणबद्ध विधि।',
    },
    steps: [
      {
        heading: { en: '1. Log in to ShalaDarpan Staff Window (Staff Corner)', hi: '1. शाला दर्पण स्टाफ विंडो (Staff Corner) पर लॉगिन करें' },
        detail: {
          en: 'Open rajshaladarpan.rajasthan.gov.in → Staff Window (Staff Corner) and sign in with your 7-digit Staff NIC-SD ID, password, and captcha (use Know Staff NIC-SD ID if forgotten).',
          hi: 'rajshaladarpan.rajasthan.gov.in → Staff Window खोलें और अपनी 7-अंकीय Staff NIC-SD ID, पासवर्ड व कैप्चा से लॉगिन करें (आईडी भूलने पर Know Staff NIC-SD ID विकल्प देखें)।',
        },
      },
      {
        heading: { en: '2. Open Apply → Leave Application', hi: '2. Apply → Leave Application चुनें' },
        detail: {
          en: 'Select the leave type (CL, PL, Medical, or Commuted), choose full/half-day dates, and confirm whether headquarters leave is needed.',
          hi: 'अवकाश का प्रकार (CL, PL, मेडिकल आदि), प्रारंभ व समाप्ति तिथि और मुख्यालय छोड़ने की अनुमति का चयन करें।',
        },
      },
      {
        heading: { en: '3. Track Approval & Submit Joining', hi: '3. स्वीकृति देखें व वापसी पर जॉइनिंग दर्ज करें' },
        detail: {
          en: 'After sanction by the School Head/PEEO, submit the online Joining Request on the day you resume duty (mandatory for PL/Medical leaves).',
          hi: 'संस्थाप्रधान/पीईईओ की स्वीकृति के बाद ड्यूटी पर लौटने के दिन ऑनलाइन कार्यग्रहण (Joining Request) अवश्य सबमिट करें।',
        },
      },
    ],
    checklist: {
      en: [
        'Remaining CL/PL balance verified in service book',
        'Headquarters leave permission ticked if travelling out of station',
        'Joining date submitted promptly on return',
      ],
      hi: [
        'सेवा पुस्तिका में शेष CL/PL अवकाश की पुष्टि कर ली गई है',
        'मुख्यालय से बाहर जाने पर HQ Leave विकल्प चुना गया है',
        'वापसी पर कार्यग्रहण (Joining) समय पर ऑनलाइन दर्ज किया गया है',
      ],
    },
    relatedToolId: 'age-retirement',
    officialPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in',
    officialPortalName: { en: 'ShalaDarpan Staff Window', hi: 'शाला दर्पण स्टाफ विंडो' },
    keywords: ['leave', 'cl', 'pl', 'staff window', 'joining', 'अवकाश', 'स्टाफ विंडो'],
  },
  {
    id: 'guide-udise-progression',
    slug: 'udise-plus-student-progression-and-pen',
    subdomainId: 'incharge',
    readMinutes: 4,
    updatedISO: '2026-11-27',
    title: {
      en: 'UDISE+ Student Progression, PEN Import & Certification Checklist',
      hi: 'यू-डाइस+ स्टूडेंट प्रोग्रेशन, PEN इम्पोर्ट एवं सर्टिफिकेशन गाइड',
    },
    summary: {
      en: 'Complete annual student progression cleanly, resolve Dropbox mismatches, and certify school data without lock issues.',
      hi: 'वार्षिक स्टूडेंट प्रोग्रेशन, ड्रॉपबॉक्स इम्पोर्ट और अंतिम डेटा सर्टिफिकेशन को बिना त्रुटि पूर्ण करने की विधि।',
    },
    steps: [
      {
        heading: { en: '1. Complete Progression Module Class-by-Class', hi: '1. कक्षावार प्रोग्रेशन मॉड्यूल पूर्ण करें' },
        detail: {
          en: 'Mark every previous-session student as Promoted, Not Passed, or Left School with TC, along with attendance days and marks percentage.',
          hi: 'पिछले सत्र के प्रत्येक विद्यार्थी की स्थिति (प्रमोटेड/टीसी), उपस्थिति दिवस और अंक प्रतिशत दर्ज कर अपडेट करें।',
        },
      },
      {
        heading: { en: '2. Finalize Progression Before New Imports', hi: '2. नए प्रवेश से पहले प्रोग्रेशन फाइनलाइज़ करें' },
        detail: {
          en: 'Click Finalize Progression once every class shows zero pending records. Only then use Import Module for transfer students.',
          hi: 'सभी कक्षाओं में लंबित संख्या शून्य होने के बाद Finalize Progression करें, इसके पश्चात ही Import Module का उपयोग करें।',
        },
      },
      {
        heading: { en: '3. Verify Student Profile (GP, EP, SF) & Certify', hi: '3. GP, EP, SF प्रपत्र सत्यापित कर सर्टिफाई करें' },
        detail: {
          en: 'Review General Profile, Enrolment Profile, and Student Facility details—ensure Aadhaar & DOB match for APAAR readiness.',
          hi: 'सामान्य प्रोफ़ाइल, नामांकन व सुविधा विवरण जाँचें और अपार आईडी हेतु आधार व जन्मतिथि का सटीक मिलान सुनिश्चित करें।',
        },
      },
    ],
    checklist: {
      en: [
        'All classes finalized in Progression Activity',
        'Incoming transfer students imported via PEN & DOB',
        'Zero duplicate entries or pending Dropbox students',
        'Final School Completion Certificate downloaded and filed',
      ],
      hi: [
        'प्रोग्रेशन एक्टिविटी में सभी कक्षाएँ फाइनलाइज़ हो चुकी हैं',
        'टीसी से आए छात्रों को PEN व जन्मतिथि से इम्पोर्ट कर लिया गया है',
        'कोई डुप्लीकेट प्रविष्टि या लंबित ड्रॉपबॉक्स छात्र शेष नहीं है',
        'अंतिम स्कूल सर्टिफिकेशन प्रमाण-पत्र डाउनलोड कर सुरक्षित रख लिया गया है',
      ],
    },
    relatedToolId: 'age-retirement',
    officialPortalUrl: 'https://udiseplus.gov.in',
    officialPortalName: { en: 'UDISE+ Portal', hi: 'यू-डाइस+ पोर्टल' },
    keywords: ['udise', 'progression', 'pen', 'dropbox', 'apaar', 'यू-डाइस', 'प्रोग्रेशन'],
  },
  {
    id: 'guide-exam-marks-entry',
    slug: 'shaladarpan-exam-marks-and-sessional-entry',
    subdomainId: 'exam',
    readMinutes: 3,
    updatedISO: '2026-11-30',
    title: {
      en: 'Error-Free Exam Marks & Sessional Entry on ShalaDarpan',
      hi: 'शाला दर्पण पर त्रुटि-रहित परीक्षा अंक एवं सत्रांक प्रविष्टि गाइड',
    },
    summary: {
      en: 'Verify subject mapping, enter marks cleanly, check percentages/grades, and lock result sheets safely.',
      hi: 'विषय मैपिंग जाँच, अंक प्रविष्टि, प्रतिशत-ग्रेड सत्यापन और सुरक्षित परिणाम लॉक करने की चरणबद्ध प्रक्रिया।',
    },
    steps: [
      {
        heading: { en: '1. Confirm Student & Subject Mapping', hi: '1. विद्यार्थी एवं विषय मैपिंग की पुष्टि करें' },
        detail: {
          en: 'Open ShalaDarpan → Smarak / Result → Subject Mapping to ensure third language and optional subjects are assigned accurately.',
          hi: 'शाला दर्पण के परिणाम टैब में जाकर तृतीय भाषा एवं वैकल्पिक विषयों की सटीक मैपिंग सुनिश्चित करें।',
        },
      },
      {
        heading: { en: '2. Enter Marks & Cross-Check Totals', hi: '2. अंक दर्ज करें और कुल योग सत्यापित करें' },
        detail: {
          en: 'Enter oral/written or sessional marks carefully; use the Exam Grade Calculator to verify borderline division and CCE grades.',
          hi: 'लिखित/मौखिक या सत्रांक सावधानी से भरें और सीमावर्ती प्रतिशत व सीसीई ग्रेड की पुष्टि परीक्षा कैलकुलेटर से करें।',
        },
      },
      {
        heading: { en: '3. Print Verification Sheet & Lock', hi: '3. सत्यापन प्रपत्र प्रिंट करें व लॉक करें' },
        detail: {
          en: 'Review the draft green sheet with the class teacher before clicking Final Lock.',
          hi: 'फाइनल लॉक करने से पूर्व कक्षाध्यापक के साथ ड्राफ्ट ग्रीन शीट का पूर्ण मिलान कर लें।',
        },
      },
    ],
    checklist: {
      en: [
        'All students mapped to correct class section and subjects',
        'Absent students marked appropriately (not zero)',
        'Draft green sheet reviewed before Final Lock',
      ],
      hi: [
        'सभी विद्यार्थी सही वर्ग व विषय से मैप किए गए हैं',
        'अनुपस्थित विद्यार्थियों की प्रविष्टि नियमानुसार की गई है',
        'फाइनल लॉक से पहले ड्राफ्ट ग्रीन शीट की जाँच पूर्ण है',
      ],
    },
    relatedToolId: 'exam-grade',
    officialPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in',
    officialPortalName: { en: 'ShalaDarpan Portal', hi: 'शाला दर्पण पोर्टल' },
    keywords: ['exam', 'marks', 'sessional', 'green sheet', 'result', 'परीक्षा', 'सत्रांक'],
  },
  {
    id: 'guide-shivira-monthly-plan',
    slug: 'shivira-panchang-monthly-school-planning',
    subdomainId: 'shivira',
    readMinutes: 3,
    updatedISO: '2026-12-01',
    title: {
      en: 'Using Shivira Panchang to Plan Monthly Working Days & Activities',
      hi: 'शिविरा पंचांग के अनुसार मासिक कार्यदिवस व गतिविधियों की योजना कैसे बनाएँ',
    },
    summary: {
      en: 'Align MDM working-day budgets, Saturday No-Bag-Day activities, and PTM meetings with the official Rajasthan Shivira calendar.',
      hi: 'राजस्थान शिविरा पंचांग के साथ एमडीएम कार्यदिवस, शनिवार नो-बैग-डे और अभिभावक बैठक का संतुलित समन्वय।',
    },
    steps: [
      {
        heading: { en: '1. Count Active Teaching & MDM Days', hi: '1. कुल शिक्षण एवं एमडीएम कार्यदिवस गिनें' },
        detail: {
          en: 'Exclude Sundays, Gazetted holidays, and local collector-declared holidays to determine exact monthly MDM working days.',
          hi: 'रविवार, राजपत्रित अवकाश और जिला कलेक्टर द्वारा घोषित स्थानीय अवकाश घटाकर सटीक एमडीएम कार्यदिवस निर्धारित करें।',
        },
      },
      {
        heading: { en: '2. Map Saturday No-Bag-Day Themes', hi: '2. शनिवार नो-बैग-डे थीम तय करें' },
        detail: {
          en: 'Assign house teachers for each Saturday theme (1st to 5th Saturday) and record short activity notes in the school register.',
          hi: 'प्रथम से पाँचवें शनिवार की निर्धारित थीम के लिए प्रभारी शिक्षक तय करें और गतिविधि रजिस्टर संधारित करें।',
        },
      },
      {
        heading: { en: '3. Schedule SMC & PTM Notices in Advance', hi: '3. एसएमसी व पीटीएम सूचना समय पूर्व जारी करें' },
        detail: {
          en: 'Send meeting notices at least 3 days prior to Amavasya SMC meetings and scheduled PTM dates.',
          hi: 'अमावस्या एसएमसी बैठक व निर्धारित अभिभावक बैठक की सूचना कम से कम 3 दिन पूर्व जारी करें।',
        },
      },
    ],
    checklist: {
      en: [
        'District local holidays cross-checked with Shivira calendar',
        'Monthly MDM working days shared with MDM in-charge',
        'Saturday No-Bag-Day roster posted in staff room',
      ],
      hi: [
        'जिला स्तरीय स्थानीय अवकाश का शिविरा पंचांग से मिलान कर लिया गया है',
        'मासिक एमडीएम कार्यदिवसों की सूचना एमडीएम प्रभारी को दे दी गई है',
        'शनिवार नो-बैग-डे रोस्टर स्टाफ कक्ष में चस्पा कर दिया गया है',
      ],
    },
    relatedToolId: 'mdm',
    officialPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in',
    officialPortalName: { en: 'ShalaDarpan Portal', hi: 'शाला दर्पण पोर्टल' },
    keywords: ['shivira', 'panchang', 'no bag day', 'smc', 'ptm', 'शिविरा', 'पंचांग'],
  },
];
