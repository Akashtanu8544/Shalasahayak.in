import type { BilingualText } from '../types/portal';

export interface SuiteToolBespokeContent {
  departmentRef: BilingualText;
  overviewEn: string[];
  overviewHi: string[];
  workedNoteEn: string;
  workedNoteHi: string;
  faqs: Array<{ question: BilingualText; answer: BilingualText }>;
}

/**
 * Bespoke, non-boilerplate statutory content, worked Rajasthan examples, and tool-specific FAQs
 * for /utility/* pages — eliminating repetitive template prose across payroll, fixation, slab,
 * document-export, audit, and school utility routes.
 */
export const SUITE_TOOL_BESPOKE_CONTENT: Record<string, SuiteToolBespokeContent> = {
  'da-arrear-calculator-60-to-63': {
    departmentRef: {
      en: 'Rajasthan Finance Department (Rules Division) — Half-Yearly DA Order (60% → 63% & Custom)',
      hi: 'राजस्थान वित्त विभाग (नियम प्रभाग) — अर्द्धवार्षिक महंगाई भत्ता आदेश (60% → 63% व कस्टम)',
    },
    overviewEn: [
      'Calculate exact monthly Dearness Allowance (DA) arrear differences for Rajasthan Government teachers and state employees when DA rises from 60% to 63% (+3%), 58% to 60% (+2%), or any custom drawn-versus-due rate under RCS (Revised Pay) Rules 2017.',
      'Worked L-10 Example: On Basic Pay ₹38,100, a 3% DA hike (60% → 63%) increases monthly DA from ₹22,860 to ₹24,003 (+₹1,143/month), generating a 3-month arrear of ₹3,429 routed to GPF-2004 / GPF account or cash bill per Finance Department order.',
    ],
    overviewHi: [
      'राजस्थान राजकीय शिक्षकों एवं कर्मचारियों के लिए महंगाई भत्ता 60% से 63% (+3%), 58% से 60% (+2%) या किसी भी कस्टम दर पर मासिक देय-आहरित अंतर की सटीक गणना करें।',
      'L-10 उदाहरण: ₹38,100 मूल वेतन पर 3% DA वृद्धि (60% → 63%) से मासिक DA ₹22,860 से बढ़कर ₹24,003 (+₹1,143/माह) होता है, जिससे 3 माह का ₹3,429 एरियर बनता है।',
    ],
    workedNoteEn: 'Rounding follows Rajasthan Treasury convention (Math.round per month on Basic Pay × DA%) before multiplying across arrear months.',
    workedNoteHi: 'राजस्थान कोषागार नियम के अनुसार प्रत्येक माह का DA अंतर निकटतम रुपये (Math.round) में पूर्णांकित किया जाता है।',
    faqs: [
      {
        question: {
          en: 'Is the 60% to 63% DA arrear credited to GPF-2004 or paid in cash in Rajasthan?',
          hi: 'राजस्थान में 60% से 63% DA एरियर GPF-2004 खाते में जमा होता है या नकद मिलता है?',
        },
        answer: {
          en: 'Under recent Rajasthan Finance Department DA orders, arrears for months prior to the order month are typically credited to the employee’s GPF / GPF-2004 account while cash payment starts from the current salary bill month.',
          hi: 'राजस्थान वित्त विभाग के नवीनतम DA आदेशों में आदेश माह से पूर्व के महीनों का एरियर सामान्यतः GPF / GPF-2004 खाते में जमा होता है तथा चालू माह से नकद भुगतान प्रारंभ होता है।',
        },
      },
      {
        question: {
          en: 'Do 2-year Probation Trainees receive DA arrear under 60% to 63% revision?',
          hi: 'क्या 2-वर्षीय परिवीक्षाधीन प्रशिक्षुओं को 60% से 63% DA एरियर मिलता है?',
        },
        answer: {
          en: 'No. Probation Trainees drawing Fixed Remuneration under RCS (Revised Pay) Rules 2017 Schedule-IV are not eligible for DA or DA arrears until confirmation in Pay Matrix Cell-1.',
          hi: 'नहीं। आरसीएस नियम 2017 अनुसूची-IV के तहत नियत पारिश्रमिक पाने वाले परिवीक्षाधीन कार्मिक स्थायीकरण (सेल-1) तक DA या DA एरियर के पात्र नहीं होते।',
        },
      },
    ],
  },

  'da-arrear-sheet-50-to-63': {
    departmentRef: {
      en: 'Rajasthan Finance Department — Cumulative DA Progression Schedule (50% to 63%)',
      hi: 'राजस्थान वित्त विभाग — संचयी महंगाई भत्ता प्रगति अनुसूची (50% से 63%)',
    },
    overviewEn: [
      'Audit multi-year retroactive Dearness Allowance arrears in a single progression schedule covering every Rajasthan Finance Department slab from 50% (Jan 2024), 53% (Jul 2024), 55% (Jan 2025), 58% (Jul 2025), 60% (Jan 2026) through 63%.',
      'Ideal for PEEOs, DDO clerks, and employees reconciling delayed fixation, court-reinstatement arrears, or pending IFMS 3.0 back-period DA bills across six consecutive half-yearly orders.',
    ],
    overviewHi: [
      'जनवरी 2024 (50%) से लेकर 53%, 55%, 58%, 60% व 63% तक सभी राजस्थान वित्त विभाग DA आदेशों का पूर्वव्यापी एरियर एक ही मास्टर अनुसूची में सत्यापित करें।',
      'यह तालिका लंबित वेतन स्थिरीकरण, न्यायालय पुनर्नियुक्ति या बकाया IFMS 3.0 DA बिलों के त्वरित मिलान हेतु उपयोगी है।',
    ],
    workedNoteEn: 'On L-11 Basic ₹37,800, cumulative 6-slab progression from 50% to 63% adds ₹4,914/month in recurring DA between the earliest and latest order.',
    workedNoteHi: 'L-11 मूल वेतन ₹37,800 पर 50% से 63% तक की प्रगति से मासिक DA में कुल ₹4,914 की वृद्धि दर्ज होती है।',
    faqs: [
      {
        question: {
          en: 'When is the 50% to 63% Master DA Progression Sheet required by DDOs?',
          hi: 'डीडीओ को 50% से 63% मास्टर डीए प्रगति तालिका की आवश्यकता कब पड़ती है?',
        },
        answer: {
          en: 'DDOs use the cumulative schedule whenever an employee’s pay fixation, MACP order, or probation confirmation is sanctioned retrospectively across multiple 6-month DA revision windows.',
          hi: 'जब किसी कार्मिक का वेतन स्थिरीकरण, MACP या स्थायीकरण पूर्वव्यापी तिथि से स्वीकृत होता है और अनेक अर्द्धवार्षिक DA आदेश प्रभावित होते हैं, तब इस मास्टर शीट की आवश्यकता होती है।',
        },
      },
      {
        question: {
          en: 'Does crossing 50% DA affect HRA or Gratuity limits in the same period?',
          hi: 'क्या DA 50% पार करने पर उसी अवधि में HRA या ग्रेच्युटी सीमा भी प्रभावित होती है?',
        },
        answer: {
          en: 'Yes. Once DA reaches 50%, Rajasthan HRA slabs revise from 9%/18% to 10%/20% and the DCRG retirement gratuity cap increases from ₹20 lakh to ₹25 lakh per applicable Finance Department orders.',
          hi: 'हाँ। DA 50% होने पर राजस्थान HRA दरें 9%/18% से 10%/20% तथा DCRG ग्रेच्युटी सीमा ₹20 लाख से बढ़कर ₹25 लाख होने के प्रावधान लागू होते हैं।',
        },
      },
    ],
  },

  'school-salary-arrear-order-format-1': {
    departmentRef: {
      en: 'Rajasthan Service Rules (RSR) & General Financial & Accounting Rules (GF&AR) — DDO Sanction Order',
      hi: 'राजस्थान सेवा नियम (RSR) एवं सामान्य वित्तीय व लेखा नियम (GF&AR) — DDO स्वीकृति आदेश',
    },
    overviewEn: [
      'Draft formal PEEO/Principal DDO office sanction orders for Rajasthan school salary and DA arrears with dispatch number, treasury endorsement copies, Employee ID (RJ-code), Pay Matrix cell, and Due–Drawn totals ready for IFMS 3.0 bill attachment.',
      'Eliminates manual Word formatting mistakes by structuring Subject, Statutory Authority, Sanctioned Rupee Amount (in figures), and Endorsement (प्रतिलिपि) blocks for Treasury, CBEO, and Service Book record.',
    ],
    overviewHi: [
      'राजस्थान विद्यालयों हेतु IFMS 3.0 बिल संलग्नक के रूप में क्रमांक, कोषागार प्रतिलिपि, एम्प्लॉयी आईडी व देय-आहरित राशि सहित आधिकारिक पीईईओ/डीडीओ एरियर स्वीकृति आदेश तैयार करें।',
      'इसमें विषय, स्वीकृति संदर्भ, स्वीकृत राशि तथा कोषागार/सीबीईओ/सेवा पुस्तिका हेतु प्रतिलिपि खंड स्वतः व्यवस्थित रहते हैं।',
    ],
    workedNoteEn: 'Attach this signed sanction order alongside the IFMS 3.0 Arrear Due–Drawn Schedule and Inner/Outer Bill PDF to prevent Treasury objection.',
    workedNoteHi: 'कोषागार आपत्ति से बचने हेतु इस हस्ताक्षरित स्वीकृति आदेश को IFMS 3.0 देय-आहरित शीट व इनर-आउटर बिल के साथ संलग्न करें।',
    faqs: [
      {
        question: {
          en: 'Which copies (Endorsements / प्रतिलिपि) are mandatory on a Rajasthan DDO Arrear Sanction Order?',
          hi: 'राजस्थान डीडीओ एरियर स्वीकृति आदेश में कौन-सी प्रतिलिपियाँ (Endorsements) अनिवार्य होती हैं?',
        },
        answer: {
          en: 'Standard GF&AR practice includes endorsements to: (1) Sub-Treasury / Treasury Officer, (2) CBEO / DEO office (if required), (3) Concerned Employee, (4) Cashier / Account Bill File, and (5) Service Book / Guard File.',
          hi: 'सामान्यतः (1) उप-कोषाधिकारी/कोषाधिकारी, (2) सीबीईओ/डीईओ कार्यालय, (3) संबंधित कार्मिक, (4) लेखा/बिल पत्रावली तथा (5) सेवा पुस्तिका/रक्षित पत्रावली को प्रतिलिपि प्रेषित की जाती है।',
        },
      },
      {
        question: {
          en: 'When does a school salary arrear require prior CBEO/DEO financial concurrence?',
          hi: 'विद्यालय वेतन एरियर के लिए सीबीईओ/डीईओ की पूर्व वित्तीय स्वीकृति कब आवश्यक होती है?',
        },
        answer: {
          en: 'Arrears older than 1 year (time-barred / pre-audit claims under GF&AR Rule 66) or cases involving retrospective promotion/MACP fixation typically require pre-audit sanction or administrative approval before DDO bill drawal.',
          hi: 'GF&AR नियम 66 के तहत 1 वर्ष से अधिक पुराने कालातीत (Time-Barred) एरियर अथवा पूर्वव्यापी पदोन्नति/MACP प्रकरणों में बिल आहरण से पूर्व सक्षम प्राधिकारी की स्वीकृति/प्री-ऑडिट आवश्यक होता है।',
        },
      },
    ],
  },

  'ga-55-income-tax-calculation-form': {
    departmentRef: {
      en: 'Income Tax Act 1961 (FY 2026–27 / AY 2027–28) & Rajasthan Treasury GA-55 Statement',
      hi: 'आयकर अधिनियम 1961 (FY 2026–27 / AY 2027–28) एवं राजस्थान कोषागार GA-55 विवरण',
    },
    overviewEn: [
      'Compile a complete 12-month Rajasthan GA-55 (Vetan Draw) income tax projection for FY 2026–27 comparing the Default New Tax Regime (₹75,000 standard deduction + Section 87A zero-tax rebate up to ₹12,00,000) against the Old Regime (Section 80C ₹1.5L, 80D, HRA, Section 24b).',
      'Worked L-11 Example: A Senior Teacher with ₹44,300 Basic + 63% DA + 10% HRA earns ~₹9.2L gross annually, resulting in ₹0 tax under the FY 2026–27 New Regime after the ₹75,000 standard deduction and Section 87A rebate.',
    ],
    overviewHi: [
      'वित्तीय वर्ष 2026–27 हेतु 12-माह का GA-55 (वेतन ड्रॉ) आयकर विवरण तैयार करें और नई कर व्यवस्था (₹75,000 मानक कटौती + ₹12 लाख तक धारा 87A छूट) बनाम पुरानी कर व्यवस्था (80C, 80D, HRA, 24b) की सीधी तुलना करें।',
      'L-11 उदाहरण: ₹44,300 मूल वेतन + 63% DA + 10% HRA पर ~₹9.2 लाख वार्षिक आय होने पर नई कर व्यवस्था में ₹75,000 मानक कटौती व 87A छूट के बाद कर शून्य रहता है।',
    ],
    workedNoteEn: 'Reconcile annual GPF, SI, RGHS, and monthly TDS already deducted on IFMS 3.0 before computing February final-installment TDS.',
    workedNoteHi: 'फरवरी माह की अंतिम आयकर कटौती से पूर्व IFMS 3.0 पर वर्ष भर की GPF, SI, RGHS व TDS कटौती का मिलान अवश्य करें।',
    faqs: [
      {
        question: {
          en: 'Does GPF, SI, or RGHS deduction reduce tax under the FY 2026–27 New Tax Regime?',
          hi: 'क्या FY 2026–27 की नई कर व्यवस्था में GPF, SI या RGHS पर धारा 80C/80D की छूट मिलती है?',
        },
        answer: {
          en: 'No. Chapter VI-A deductions (80C for GPF/SI/LIC, 80D for RGHS) and HRA exemption apply only under the Old Tax Regime. However, the New Regime provides a ₹75,000 standard deduction and full Section 87A rebate up to ₹12 lakh taxable income.',
          hi: 'नहीं। धारा 80C (GPF/SI/LIC), 80D (RGHS) व HRA छूट केवल पुरानी व्यवस्था में लागू है। नई कर व्यवस्था में ₹75,000 मानक कटौती व ₹12 लाख करयोग्य आय तक धारा 87A की पूर्ण छूट मिलती है।',
        },
      },
      {
        question: {
          en: 'How do Rajasthan teachers download their official GA-55 from IFMS 3.0?',
          hi: 'राजस्थान शिक्षक IFMS 3.0 से अपना आधिकारिक GA-55 विवरण कैसे डाउनलोड करें?',
        },
        answer: {
          en: 'Log in to SSO Rajasthan → IFMS 3.0 → Employee Self Service (ESS) → Reports → GA-55 Annual Salary Statement, select the Financial Year, and export PDF to verify month-by-month TDS before ITR filing.',
          hi: 'SSO Rajasthan → IFMS 3.0 → Employee Self Service (ESS) → Reports → GA-55 Annual Salary Statement में वित्तीय वर्ष चुनकर मासिक वेतन व TDS सत्यापित करें।',
        },
      },
    ],
  },

  'pay-fixation-confirmation-probation-trainee': {
    departmentRef: {
      en: 'RCS (Revised Pay) Rules 2017 — Rule 16 & Schedule-IV (2-Year Probation Confirmation)',
      hi: 'आरसीएस (पुनरीक्षित वेतन) नियम 2017 — नियम 16 व अनुसूची-IV (2-वर्षीय परिवीक्षा स्थायीकरण)',
    },
    overviewEn: [
      'Determine the exact 2-year probation completion date, regular Pay Matrix Cell-1 fixation, and first full-scale salary (Basic + 63% DA + 10%/20% HRA minus GPF-2004, SI & RGHS) for Rajasthan Probation Trainees across Levels L-1 to L-24.',
      'Worked L-10 Example: A 3rd Grade Teacher appointed on 10 July 2024 on ₹23,700 fixed remuneration completes 2 years on 09 July 2026 and gets confirmed in L-10 Cell-1 (₹33,800 Basic) effective 10 July 2026.',
    ],
    overviewHi: [
      'राजस्थान के परिवीक्षाधीन प्रशिक्षुओं (L-1 से L-24) की सटीक 2-वर्षीय परिवीक्षा पूर्णता तिथि, नियमित पे-मैट्रिक्स सेल-1 स्थिरीकरण व प्रथम पूर्ण वेतन (Basic + DA + HRA − कटौतियाँ) की गणना करें।',
      'L-10 उदाहरण: 10 जुलाई 2024 को ₹23,700 नियत पारिश्रमिक पर नियुक्त तृतीय श्रेणी शिक्षक 09 जुलाई 2026 को परिवीक्षा पूर्ण कर 10 जुलाई 2026 से L-10 सेल-1 (₹33,800) में स्थायी होते हैं।',
    ],
    workedNoteEn: 'If Leave Without Pay (LWP / EOL) exceeds 30 days during the 2-year probation period, confirmation shifts forward by the excess LWP days under RSR Rule 122A.',
    workedNoteHi: '2 वर्ष की परिवीक्षा अवधि में 30 दिन से अधिक असाधारण अवकाश (EOL/LWP) होने पर अतिरिक्त दिनों के अनुपात में स्थायीकरण तिथि आगे बढ़ती है।',
    faqs: [
      {
        question: {
          en: 'Does Maternity Leave extend the 2-year probation period for Rajasthan women teachers?',
          hi: 'क्या मातृत्व अवकाश लेने से राजस्थान की महिला शिक्षकों की 2-वर्षीय परिवीक्षा अवधि बढ़ती है?',
        },
        answer: {
          en: 'No. Under Rajasthan Finance Department rules, sanctioned Maternity Leave (up to 180 days) during probation does NOT extend the 2-year probation period, whereas excess Extraordinary Leave (EOL) beyond 30 days extends it day-for-day.',
          hi: 'नहीं। राजस्थान वित्त विभाग के आदेशानुसार परिवीक्षा काल में स्वीकृत 180 दिन का मातृत्व अवकाश परिवीक्षा अवधि को नहीं बढ़ाता, जबकि 30 दिन से अधिक असाधारण अवकाश (EOL) उतने ही दिन अवधि बढ़ाता है।',
        },
      },
      {
        question: {
          en: 'When is the first annual 1st July increment granted after probation confirmation?',
          hi: 'परिवीक्षा स्थायीकरण के बाद प्रथम वार्षिक 1 जुलाई वेतन वृद्धि कब मिलती है?',
        },
        answer: {
          en: 'Under Rajasthan 7th CPC rules, an employee confirmed in Cell-1 must complete at least 6 months of regular service in the pay scale before 1st July to earn their first annual increment (Cell-1 → Cell-2).',
          hi: 'राजस्थान 7वें वेतन आयोग नियमों के अनुसार सेल-1 में स्थायीकरण के बाद 1 जुलाई को प्रथम वार्षिक वेतन वृद्धि (सेल-1 → सेल-2) हेतु नियमित वेतनमान में न्यूनतम 6 माह की सेवा आवश्यक है।',
        },
      },
    ],
  },

  'macp-acp-9-18-27-pay-matrix-calculator': {
    departmentRef: {
      en: 'RCS (Revised Pay) Rules 2017 Schedule-VI & FD Order 06.10.2023 (MACP 9/18/27 & ACP 10/20/30)',
      hi: 'आरसीएस (पुनरीक्षित वेतन) नियम 2017 अनुसूची-VI व वित्त आदेश 06.10.2023 (MACP 9/18/27)',
    },
    overviewEn: [
      'Compute exact Pay Matrix Cell placement upon completing 9, 18, or 27 years (teaching/subordinate cadres) or 10, 20, 30 years (State Service) under Rajasthan MACP/ACP rules—comparing Option 1 (fixation on eligibility date) versus Option 2 (deferred to 1st July increment).',
      'Worked L-10 → L-11 Example: Adding one notional cell step in L-10 (e.g., ₹42,800 → ₹44,100) and locating the equal or next higher cell in L-11 places pay at ₹44,500 with instant monthly gross gain display.',
    ],
    overviewHi: [
      '9, 18, 27 वर्ष (अधीनस्थ/शिक्षक संवर्ग) या 10, 20, 30 वर्ष (राज्य सेवा) पूर्ण होने पर राजस्थान MACP/ACP पे-मैट्रिक्स स्थिरीकरण व विकल्प-1 (पात्रता तिथि) बनाम विकल्प-2 (1 जुलाई वेतन वृद्धि) की तुलना करें।',
      'L-10 → L-11 उदाहरण: L-10 में एक काल्पनिक वेतन वृद्धि (₹42,800 → ₹44,100) के बाद L-11 में समान या अगली उच्च सेल ₹44,500 पर वेतन निर्धारित होता है।',
    ],
    workedNoteEn: 'Choosing Option 2 (fixation on next 1st July) often adds one extra cell step permanently when the eligibility date falls between January and June.',
    workedNoteHi: 'यदि MACP पात्रता तिथि जनवरी से जून के बीच हो, तो विकल्प-2 (आगामी 1 जुलाई से स्थिरीकरण) चुनना प्रायः स्थायी रूप से एक अतिरिक्त सेल का लाभ देता है।',
    faqs: [
      {
        question: {
          en: 'What is the difference between ACP and MACP in Rajasthan after October 2023?',
          hi: 'अक्टूबर 2023 के बाद राजस्थान में ACP और MACP में मुख्य अंतर क्या है?',
        },
        answer: {
          en: 'Under the October 2023 Rajasthan Finance Department order, Modified ACP (MACP) grants financial upgradation to the immediate next Pay Level in the Pay Matrix hierarchy (e.g., L-10 → L-11 → L-12) rather than the earlier promotional-post level jump.',
          hi: 'अक्टूबर 2023 के वित्त विभाग आदेश के तहत MACP में पूर्व पदोन्नति पद के स्तर के बजाय पे-मैट्रिक्स पदानुक्रम के ठीक अगले लेवल (जैसे L-10 → L-11 → L-12) में वित्तीय उन्नयन दिया जाता है।',
        },
      },
      {
        question: {
          en: 'Does the 2-year probation period count toward the 9-year MACP eligibility?',
          hi: 'क्या 9-वर्षीय MACP पात्रता में 2-वर्षीय परिवीक्षा काल गिना जाता है?',
        },
        answer: {
          en: 'Yes. Regular qualifying service for 9/18/27-year MACP is counted from the date of initial regular appointment (including the 2-year probation period), provided APARs are satisfactory and no child-count or disciplinary bar applies.',
          hi: 'हाँ। 9/18/27-वर्षीय MACP की गणना नियमित नियुक्ति तिथि (2-वर्षीय परिवीक्षा अवधि सहित) से की जाती है, बशर्ते APAR संतोषजनक हो व कोई शास्ति लागू न हो।',
        },
      },
    ],
  },

  'superannuation-retirement-relieving-order': {
    departmentRef: {
      en: 'Rajasthan Service Rules (RSR) Rule 56 — Superannuation at Age 60 & Charge Relieving Order',
      hi: 'राजस्थान सेवा नियम (RSR) नियम 56 — 60 वर्ष अधिवार्षिकी सेवानिवृत्ति व कार्यमुक्ति आदेश',
    },
    overviewEn: [
      'Generate formal Rajasthan Education Department superannuation relieving orders calculating exact retirement date (last working day of the birth month at age 60, or previous month end if born on the 1st), charge handover officer, and No-Dues certification.',
      'Worked DOB Rule: An employee born on 01 April 1966 retires on 31 March 2026 (AN), whereas an employee born on 02 April 1966 retires on 30 April 2026 (AN) under RSR Rule 56.',
    ],
    overviewHi: [
      'राजस्थान सेवा नियम (RSR) नियम 56 के तहत 60 वर्ष पूर्ण होने पर सटीक सेवानिवृत्ति तिथि (माह का अंतिम दिवस अथवा 1 तारीख को जन्म होने पर पूर्व माह का अंतिम दिन), चार्ज हस्तांतरण व अदेय प्रमाण-पत्र सहित कार्यमुक्ति आदेश तैयार करें।',
      'जन्मतिथि नियम: 01 अप्रैल 1966 जन्मतिथि वाला कार्मिक 31 मार्च 2026 (अपराह्न) को तथा 02 अप्रैल 1966 वाला कार्मिक 30 अप्रैल 2026 (अपराह्न) को सेवानिवृत्त होता है।',
    ],
    workedNoteEn: 'Submit PPO/GPO/CPO pension papers on IFMS 3.0 at least 6 months prior to the calculated superannuation date to ensure timely retirement benefits.',
    workedNoteHi: 'समय पर पेंशन लाभ हेतु सेवानिवृत्ति तिथि से कम से कम 6 माह पूर्व IFMS 3.0 पर PPO/GPO/CPO प्रकरण अग्रेषित करें।',
    faqs: [
      {
        question: {
          en: 'Why does a Rajasthan employee born on the 1st of a month retire at the end of the previous month?',
          hi: 'माह की 1 तारीख को जन्मे राजस्थान कर्मचारी पूर्व माह के अंतिम दिन सेवानिवृत्त क्यों होते हैं?',
        },
        answer: {
          en: 'Under RSR Rule 56 Note-1, an employee whose date of birth is the 1st of a month attains age 60 on the last day of the preceding month and therefore retires on the afternoon of that preceding month’s last day.',
          hi: 'RSR नियम 56 टिप्पणी-1 के अनुसार माह की 1 तारीख को जन्मे कार्मिक की 60 वर्ष की आयु पूर्व माह के अंतिम दिन पूर्ण हो जाती है, अतः वे पूर्व माह के अंतिम दिन अपराह्न को सेवानिवृत्त होते हैं।',
        },
      },
      {
        question: {
          en: 'What No-Dues clearances are verified before issuing a school relieving order?',
          hi: 'विद्यालय कार्यमुक्ति आदेश जारी करने से पहले कौन-से अदेय (No-Dues) सत्यापित किए जाते हैं?',
        },
        answer: {
          en: 'Principal/PEEO verifies School Store & Stock Register, Library books, MDM/PM POSHAN stock (if in-charge), Cashbook/SNA advances, and ShalaDarpan staff relieving entry.',
          hi: 'प्रधानाचार्य/पीईईओ द्वारा भंडार पंजिका, पुस्तकालय, एमडीएम स्टॉक (यदि प्रभारी हों), कैशबुक/SNA अग्रिम तथा शाला दर्पण रिलीविंग प्रविष्टि सत्यापित की जाती है।',
        },
      },
    ],
  },

  'excel-da-arrear-60-to-63-xlsx': {
    departmentRef: {
      en: 'IFMS 3.0 Treasury Bill Attachment — Editable .XLSX DA Arrear Workbook',
      hi: 'IFMS 3.0 कोषागार बिल संलग्नक — संपादन योग्य .XLSX DA एरियर वर्कबुक',
    },
    overviewEn: [
      'Generate a ready-to-edit Microsoft Excel (.xlsx) workbook with live column headers for Rajasthan 60%→63% (and custom) DA Arrear calculations, monthly Due vs Drawn breakup, and GPF-2004 credit totals suitable for multi-staff PEEO offices.',
      'Unlike macro-locked (.xlsm) sheets that trigger security warnings in school computers, this clean client-side .xlsx file opens directly in Excel, LibreOffice Calc, and Google Sheets with zero external upload.',
    ],
    overviewHi: [
      'राजस्थान 60%→63% व कस्टम DA एरियर हेतु मासिक देय-आहरित विवरण व GPF-2004 योग के साथ संपादन योग्य Microsoft Excel (.xlsx) वर्कबुक सीधे ब्राउज़र में तैयार करें।',
      'यह बिना किसी मैक्रो-लॉक (.xlsm) चेतावनी के Excel, LibreOffice और Google Sheets में सुरक्षित रूप से खुलती है।',
    ],
    workedNoteEn: 'Use the downloaded .xlsx sheet to attach staff-wise arrear schedules to PEEO office files or reconcile IFMS 3.0 auto-generated arrear bills.',
    workedNoteHi: 'डाउनलोड की गई .xlsx शीट का उपयोग पीईईओ कार्यालय पत्रावली या IFMS 3.0 ऑटो-एरियर बिल मिलान में करें।',
    faqs: [
      {
        question: {
          en: 'Why is a clean .xlsx workbook safer than macro-enabled .xlsm files for school PCs?',
          hi: 'विद्यालय कंप्यूटरों के लिए मैक्रो-युक्त .xlsm की तुलना में स्वच्छ .xlsx फ़ाइल अधिक सुरक्षित क्यों है?',
        },
        answer: {
          en: 'Modern Microsoft Excel blocks unsigned VBA macros by default and school PCs often lack macro permissions. Standard .xlsx files open cleanly on every Windows, Android, and Linux workstation.',
          hi: 'आधुनिक Excel अज्ञात VBA मैक्रो को स्वतः ब्लॉक कर देता है, जबकि मानक .xlsx फ़ाइल हर विंडोज़, एंड्रॉइड व लिब्रेऑफ़िस सिस्टम पर बिना अवरोध खुलती है।',
        },
      },
      {
        question: {
          en: 'Can I edit Basic Pay or months inside the downloaded DA Arrear Excel file?',
          hi: 'क्या डाउनलोड की गई DA एरियर एक्सेल फ़ाइल में मूल वेतन या माह बदले जा सकते हैं?',
        },
        answer: {
          en: 'Yes. Every cell in the exported .xlsx sheet is unlocked so DDO clerks can adjust employee rows, add remarks, or print directly to A4 landscape.',
          hi: 'हाँ। एक्सपोर्ट की गई .xlsx शीट के सभी सेल अनलॉक हैं ताकि डीडीओ क्लर्क पंक्तियाँ जोड़ सकें या सीधे A4 लैंडस्केप में प्रिंट कर सकें।',
        },
      },
    ],
  },

  'excel-ga-55-income-tax-fy-2026-27-xlsx': {
    departmentRef: {
      en: 'FY 2026–27 (AY 2027–28) GA-55 Annual Salary & Income Tax Workbook (.XLSX)',
      hi: 'वित्तीय वर्ष 2026–27 GA-55 वार्षिक वेतन एवं आयकर गणना एक्सेल वर्कबुक (.XLSX)',
    },
    overviewEn: [
      'Export a structured 12-month Rajasthan GA-55 & Income Tax FY 2026–27 Excel (.xlsx) statement comparing New Regime (₹75,000 Std Ded + ₹12L Sec 87A rebate) vs Old Regime (80C/80D/HRA) for February TDS adjustment and employee ITR filing.',
      'Pre-populated with Rajasthan teacher deductions (GPF, SI, RGHS, GIS/GPA) so DDOs can verify annual tax liability across all school staff without rebuilding spreadsheets each winter.',
    ],
    overviewHi: [
      'फरवरी TDS समायोजन व कर्मचारी ITR फाइलिंग हेतु नई बनाम पुरानी कर व्यवस्था तुलना सहित 12-माह का GA-55 आयकर FY 2026–27 एक्सेल (.xlsx) विवरण डाउनलोड करें।',
      'इसमें राजस्थान शिक्षकों की नियमित कटौतियाँ (GPF, SI, RGHS, GIS/GPA) पूर्व-व्यवस्थित रहती हैं।',
    ],
    workedNoteEn: 'Cross-verify March–February salary months (paid April–March) because Income Tax FY 2026–27 covers salary paid from 1 April 2026 to 31 March 2027.',
    workedNoteHi: 'आयकर FY 2026–27 में 1 अप्रैल 2026 से 31 मार्च 2027 के मध्य आहरित वेतन (मार्च 2026 से फरवरी 2027 वेतन माह) शामिल होता है।',
    faqs: [
      {
        question: {
          en: 'Which 12 salary months belong to Financial Year 2026–27 on a Rajasthan GA-55 sheet?',
          hi: 'राजस्थान GA-55 शीट में वित्तीय वर्ष 2026–27 के अंतर्गत कौन-से 12 वेतन माह आते हैं?',
        },
        answer: {
          en: 'Because Rajasthan salary for March is paid in April, FY 2026–27 GA-55 covers March 2026 salary (paid April 2026) through February 2027 salary (paid March 2027), plus any arrears or bonus drawn during that fiscal year.',
          hi: 'चूँकि मार्च का वेतन अप्रैल में आहरित होता है, अतः FY 2026–27 के GA-55 में मार्च 2026 से फरवरी 2027 तक का वेतन तथा उस वर्ष में आहरित समस्त एरियर/बोनस शामिल होते हैं।',
        },
      },
      {
        question: {
          en: 'Should arrears received in FY 2026–27 be included in the GA-55 Excel workbook?',
          hi: 'क्या FY 2026–27 में प्राप्त एरियर को GA-55 एक्सेल वर्कबुक में जोड़ना आवश्यक है?',
        },
        answer: {
          en: 'Yes. All cash arrears and bonus drawn in the financial year form part of Gross Salary; if prior-year arrears push you into a higher tax slab, compute relief using our Section 89(1) Form 10E calculator.',
          hi: 'हाँ। वित्तीय वर्ष में प्राप्त सभी नकद एरियर व बोनस सकल वेतन में जुड़ते हैं; पूर्व वर्षों के एरियर से टैक्स स्लैब बढ़ने पर धारा 89(1) फॉर्म 10E से कर राहत की गणना करें।',
        },
      },
    ],
  },

  'excel-macp-9-18-27-pay-fixation-xlsx': {
    departmentRef: {
      en: 'RCS (Revised Pay) Rules 2017 — MACP 9/18/27 Pay Fixation Excel Worksheet (.XLSX)',
      hi: 'आरसीएस नियम 2017 — MACP 9/18/27 वेतन स्थिरीकरण एक्सेल वर्कशीट (.XLSX)',
    },
    overviewEn: [
      'Generate a ready-to-print Rajasthan MACP (9/18/27 years) Pay Fixation Excel (.xlsx) statement documenting existing Pay Level & Cell, notional increment step, upgraded Pay Level placement, and Service Book verification block.',
      'Designed for DDO offices submitting batch MACP proposals to DEO / Joint Director offices with transparent Option-1 vs Option-2 fixation comparisons.',
    ],
    overviewHi: [
      'वर्तमान पे-लेवल, काल्पनिक वेतन वृद्धि, उन्नत पे-लेवल सेल तथा सेवा पुस्तिका सत्यापन खंड सहित राजस्थान MACP (9/18/27 वर्ष) वेतन स्थिरीकरण एक्सेल (.xlsx) शीट तैयार करें।',
      'डीईओ/संयुक्त निदेशक कार्यालय को भेजे जाने वाले MACP प्रस्तावों हेतु विकल्प-1 व विकल्प-2 तुलना स्पष्ट रहती है।',
    ],
    workedNoteEn: 'Include Employee ID, Date of Initial Regular Appointment, and Previous ACP/Promotion dates on the Excel sheet before DDO signature.',
    workedNoteHi: 'डीडीओ हस्ताक्षर से पूर्व एक्सेल शीट में एम्प्लॉयी आईडी, प्रथम नियमित नियुक्ति तिथि एवं पूर्व एसीपी/पदोन्नति तिथियाँ अवश्य जांचें।',
    faqs: [
      {
        question: {
          en: 'What documents accompany the MACP Pay Fixation Excel sheet to DEO/JD office?',
          hi: 'डीईओ/जेडी कार्यालय को MACP वेतन स्थिरीकरण शीट के साथ कौन-से दस्तावेज़ संलग्न होते हैं?',
        },
        answer: {
          en: 'Attach self-attested Service Book extract, initial appointment & confirmation orders, 7-year APAR summary, child-declaration affidavit, no-departmental-enquiry certificate, and signed Pay Fixation Option Form.',
          hi: 'सेवा पुस्तिका की सत्यापित प्रति, प्रथम नियुक्ति व स्थायीकरण आदेश, 7 वर्षीय APAR सारांश, संतान संबंधी शपथ-पत्र, अदेय/अ-जांच प्रमाण-पत्र तथा विकल्प-पत्र संलग्न किए जाते हैं।',
        },
      },
      {
        question: {
          en: 'Can an employee revise their MACP Option Form after fixation is approved?',
          hi: 'क्या स्थिरीकरण स्वीकृत होने के बाद कर्मचारी अपना MACP विकल्प-पत्र बदल सकता है?',
        },
        answer: {
          en: 'Normally an exercised Pay Fixation Option is final under Rajasthan Finance rules unless a fresh statutory amendment explicitly opens a re-option window—so always compare Option 1 vs Option 2 beforehand.',
          hi: 'सामान्यतः एक बार प्रस्तुत वेतन स्थिरीकरण विकल्प अंतिम होता है, अतः विकल्प भरने से पहले विकल्प-1 बनाम विकल्प-2 का अंतर अवश्य जांचें।',
        },
      },
    ],
  },

  'excel-multi-month-salary-surrender-arrear-xlsx': {
    departmentRef: {
      en: 'RSR Rule 91B (15-Day PL Surrender) & Multi-Month Due–Drawn Arrear Workbook (.XLSX)',
      hi: 'RSR नियम 91B (15-दिवसीय PL समर्पण) व बहु-मासिक देय-आहरित एरियर वर्कबुक (.XLSX)',
    },
    overviewEn: [
      'Build an editable Excel (.xlsx) Due–Drawn register covering both multi-month salary arrears (Basic + DA + HRA changes after promotion/fixation) and 15-day PL Surrender Encashment DA difference claims under RSR Rule 91B.',
      'Worked PL Surrender Example: On Basic Pay ₹44,300 (15 days = ₹22,150), a retroactive 3% DA hike (60% → 63%) yields an additional ₹665 PL Surrender DA arrear.',
    ],
    overviewHi: [
      'बहु-मासिक वेतन एरियर (पदोन्नति/स्थिरीकरण पश्चात Basic + DA + HRA अंतर) तथा RSR नियम 91B के अंतर्गत 15-दिवसीय PL समर्पण DA अंतर हेतु संपादन योग्य एक्सेल (.xlsx) रजिस्टर तैयार करें।',
      'PL समर्पण उदाहरण: ₹44,300 मूल वेतन (15 दिन = ₹22,150) पर पूर्वव्यापी 3% DA वृद्धि (60% → 63%) से ₹665 का अतिरिक्त PL समर्पण DA एरियर बनता है।',
    ],
    workedNoteEn: 'PL Surrender calculation always uses a fixed 30-day divisor (Basic / 30 × 15) regardless of whether the surrender month has 28, 30, or 31 days.',
    workedNoteHi: 'PL समर्पण की गणना माह के दिनों (28/30/31) से स्वतंत्र सदैव 30 के भाजक (Basic / 30 × 15) से की जाती है।',
    faqs: [
      {
        question: {
          en: 'Is HRA included in 15-day PL Surrender Encashment in Rajasthan?',
          hi: 'क्या राजस्थान में 15-दिवसीय PL समर्पण नकदीकरण में HRA जोड़ा जाता है?',
        },
        answer: {
          en: 'No. Under RSR Rule 91B, 15-day PL Surrender Encashment includes only Basic Pay + Dearness Allowance (DA) for 15/30 of a month; HRA and CCA are excluded.',
          hi: 'नहीं। RSR नियम 91B के तहत 15-दिवसीय PL समर्पण में केवल 15/30 माह का मूल वेतन + महंगाई भत्ता (DA) देय होता है; HRA व CCA शामिल नहीं होते।',
        },
      },
      {
        question: {
          en: 'Can teachers claim PL Surrender DA difference if DA rises retrospectively for the surrender month?',
          hi: 'यदि समर्पण माह के लिए DA पूर्वव्यापी रूप से बढ़ता है तो क्या शिक्षक PL समर्पण DA अंतर का दावा कर सकते हैं?',
        },
        answer: {
          en: 'Yes. Whenever the Rajasthan Finance Department issues a retroactive DA order effective on or before the PL surrender block month, employees are eligible for the differential DA arrear on the 15-day surrendered basic.',
          hi: 'हाँ। जब वित्त विभाग समर्पण माह या उससे पूर्व से प्रभावी DA आदेश जारी करता है, तो 15-दिवसीय समर्पित मूल वेतन पर बढ़ा हुआ DA अंतर देय होता है।',
        },
      },
    ],
  },

  'pdf-macp-acp-application-ddo-checklist': {
    departmentRef: {
      en: 'Directorate of Secondary Education, Bikaner — MACP / ACP File Verification Checklist PDF',
      hi: 'माध्यमिक शिक्षा निदेशालय, बीकानेर — MACP / ACP पत्रावली सत्यापन चेकलिस्ट PDF',
    },
    overviewEn: [
      'Print a complete 14-point Rajasthan MACP/ACP DDO forwarding checklist PDF verifying Service Book continuity, Probation confirmation order, 7-year APAR gradings, child-count declaration, vigilance clearance, and Pay Matrix Option Form.',
      'Prevents common DEO/Joint Director file return objections by ensuring every mandatory enclosure is sequenced and signed prior to dispatch.',
    ],
    overviewHi: [
      'सेवा पुस्तिका निरंतरता, परिवीक्षा स्थायीकरण आदेश, 7-वर्षीय APAR ग्रेडिंग, संतान शपथ-पत्र, विभागीय जांच अदेयता व वेतन विकल्प-पत्र सहित 14-बिंदु MACP/ACP डीडीओ चेकलिस्ट PDF प्रिंट करें।',
      'पत्रावली प्रेषण से पूर्व सभी अनिवार्य संलग्नकों के सत्यापन से डीईओ/संयुक्त निदेशक कार्यालय की आपत्तियों से बचाव होता है।',
    ],
    workedNoteEn: 'Verify that every Service Book annual increment entry up to the 9th/18th/27th year bears DDO attestation before submitting the MACP file.',
    workedNoteHi: 'MACP पत्रावली भेजने से पहले सुनिश्चित करें कि सेवा पुस्तिका में 9/18/27वें वर्ष तक की सभी वार्षिक वेतन वृद्धियाँ डीडीओ से प्रमाणित हों।',
    faqs: [
      {
        question: {
          en: 'What is the most common reason MACP files get returned by DEO or JD offices?',
          hi: 'डीईओ या संयुक्त निदेशक कार्यालय से MACP पत्रावली लौटाए जाने का सबसे सामान्य कारण क्या है?',
        },
        answer: {
          en: 'Missing APAR entries for any of the preceding 7 years, unverified EOL/LWP entries in the Service Book, or an unsigned/missing Child Declaration (post-01.06.2002 norm) are the top three return objections.',
          hi: 'पिछले 7 वर्षों में किसी वर्ष की APAR अनुपलब्ध होना, सेवा पुस्तिका में EOL/LWP प्रविष्टि का असत्यापित होना या 01.06.2002 के संतान संबंधी शपथ-पत्र का अभाव मुख्य आपत्तियाँ होती हैं।',
        },
      },
      {
        question: {
          en: 'How many years of satisfactory APAR are required for Rajasthan MACP approval?',
          hi: 'राजस्थान में MACP स्वीकृति हेतु कितने वर्षों की संतोषजनक APAR आवश्यक होती है?',
        },
        answer: {
          en: 'Typically the preceding 7 years of Annual Performance Appraisal Reports (APAR) are scrutinized to confirm satisfactory service and absence of adverse remarks or penalties.',
          hi: 'सामान्यतः संतोषजनक सेवा व प्रतिकूल प्रविष्टि न होने की पुष्टि हेतु पिछले 7 वर्षों के वार्षिक कार्य मूल्यांकन प्रतिवेदन (APAR) की जांच की जाती है।',
        },
      },
    ],
  },

  'pdf-rghs-gpf-si-gpa-deduction-slabs-compendium': {
    departmentRef: {
      en: 'Rajasthan Finance Dept & SIPF — Consolidated RGHS, GPF, SI & GIS/GPA Deduction Slabs PDF',
      hi: 'राजस्थान वित्त विभाग व SIPF — समेकित RGHS, GPF, SI एवं GIS/GPA कटौती स्लैब PDF',
    },
    overviewEn: [
      'Download a single-page A4 office reference compendium PDF containing current Rajasthan 7th CPC deduction slabs for RGHS (₹265–₹875/mo), GPF/GPF-2004 minimum subscriptions, State Insurance (SI up to ₹7,000), and annual April GIS/GPA accident cover (₹700–₹2,100).',
      'Designed to be pinned on PEEO/DDO notice boards and accounts desks for instant verification before monthly IFMS 3.0 auto-salary bill generation.',
    ],
    overviewHi: [
      'RGHS (₹265–₹875/माह), GPF/GPF-2004 न्यूनतम अंशदान, राज्य बीमा (SI ₹7,000 तक) एवं वार्षिक अप्रैल GIS/GPA (₹700–₹2,100) के सभी अद्यतन कटौती स्लैब एक A4 PDF में डाउनलोड करें।',
      'मासिक IFMS 3.0 वेतन बिल सत्यापन हेतु पीईईओ व लेखा डेस्क पर रखने के लिए आदर्श संदर्भ चार्ट।',
    ],
    workedNoteEn: 'SI slab revisions are permitted only in the March salary bill (paid April), while GIS/GPA annual accident insurance is deducted in the April salary bill.',
    workedNoteHi: 'राज्य बीमा (SI) कटौती में वृद्धि केवल मार्च वेतन बिल में की जा सकती है, जबकि GIS/GPA की वार्षिक कटौती अप्रैल वेतन बिल में होती है।',
    faqs: [
      {
        question: {
          en: 'Can an employee voluntarily increase SI deduction by one or two stages above standard slab?',
          hi: 'क्या कर्मचारी मानक स्लैब से एक या दो चरण अधिक राज्य बीमा (SI) कटौती करवा सकता है?',
        },
        answer: {
          en: 'Yes. Under SIPF Rajasthan rules, employees can opt for up to two slabs above their minimum Basic Pay slab (capped at ₹7,000/month) by submitting a Further Contract declaration on SSO SIPF Portal before March salary billing.',
          hi: 'हाँ। SIPF राजस्थान नियमों के अनुसार कर्मचारी मार्च वेतन बिल से पूर्व SSO SIPF पोर्टल पर अधिक कटौती घोषणा-पत्र देकर अपने न्यूनतम स्लैब से दो चरण आगे (अधिकतम ₹7,000/माह) तक कटौती करवा सकते हैं।',
        },
      },
      {
        question: {
          en: 'What is the maximum GIS/GPA accidental cover available in the April salary deduction?',
          hi: 'अप्रैल वेतन कटौती में GIS/GPA के अंतर्गत अधिकतम दुर्घटना बीमा कवर कितना उपलब्ध है?',
        },
        answer: {
          en: 'Employees can select ₹700 (₹10 lakh cover), ₹1,400 (₹20 lakh cover), or ₹2,100 (₹30 lakh cover) via SSO SIPF GPA Proposal prior to April salary processing.',
          hi: 'कर्मचारी अप्रैल वेतन बिल से पहले SSO SIPF GPA प्रस्ताव के माध्यम से ₹700 (₹10 लाख), ₹1,400 (₹20 लाख) या ₹2,100 (₹30 लाख) का दुर्घटना बीमा कवर चुन सकते हैं।',
        },
      },
    ],
  },

  'docx-probation-confirmation-pay-fixation-proposal': {
    departmentRef: {
      en: 'DSE Bikaner / DEO Office Format — 2-Year Probation Confirmation Proposal (.DOC)',
      hi: 'निदेशालय बीकानेर / DEO प्रारूप — 2-वर्षीय परिवीक्षा स्थायीकरण व वेतन स्थिरीकरण प्रस्ताव (.DOC)',
    },
    overviewEn: [
      'Generate an editable Microsoft Word (.doc) Probation Confirmation & Cell-1 Pay Fixation Proposal complete with school letterhead, satisfactory conduct certificate, leave/LWP summary, and DDO/PEEO signature block.',
      'Tailored for Rajasthan Grade-III, Grade-II, Lecturer, Lab Assistant, and Ministerial staff completing 2 years of probation under RCS (Revised Pay) Rules 2017.',
    ],
    overviewHi: [
      'विद्यालय शीर्षक, संतोषजनक आचरण प्रमाण-पत्र, अवकाश/LWP विवरण व डीडीओ हस्ताक्षर खंड सहित संपादन योग्य वर्ड (.doc) परिवीक्षा स्थायीकरण व सेल-1 वेतन स्थिरीकरण प्रस्ताव तैयार करें।',
      'तृतीय/द्वितीय श्रेणी शिक्षक, व्याख्याता, प्रयोगशाला सहायक व मंत्रालयिक कार्मिकों के 2-वर्षीय परिवीक्षा पूर्णता प्रस्ताव हेतु उपयुक्त।',
    ],
    workedNoteEn: 'Enclose police verification status, medical fitness certificate, degree verification report, and 2-year satisfactory work certificate with this Word proposal.',
    workedNoteHi: 'इस प्रस्ताव के साथ पुलिस सत्यापन, स्वास्थ्य प्रमाण-पत्र, शैक्षणिक दस्तावेज़ सत्यापन व 2-वर्षीय संतोषजनक सेवा प्रमाण-पत्र संलग्न करें।',
    faqs: [
      {
        question: {
          en: 'Who is the competent authority to approve probation confirmation for Grade-III teachers?',
          hi: 'तृतीय श्रेणी शिक्षकों के परिवीक्षा स्थायीकरण हेतु सक्षम प्राधिकारी कौन होता है?',
        },
        answer: {
          en: 'For Panchayati Raj / Elementary Grade-III teachers, the PEEO/Principal forwards the verified confirmation proposal through CBEO to the District Education Officer (Elementary) / Zila Parishad Establishment Committee.',
          hi: 'तृतीय श्रेणी शिक्षकों हेतु पीईईओ/प्रधानाचार्य सत्यापित प्रस्ताव सीबीईओ के माध्यम से जिला शिक्षा अधिकारी (प्रारंभिक) / जिला परिषद स्थापना समिति को प्रेषित करते हैं।',
        },
      },
      {
        question: {
          en: 'Can the generated .doc proposal be edited in Microsoft Word or LibreOffice Writer?',
          hi: 'क्या तैयार किया गया .doc प्रस्ताव Microsoft Word या LibreOffice Writer में संपादित किया जा सकता है?',
        },
        answer: {
          en: 'Yes. The UTF-8 Word document preserves Devanagari/English styling and allows direct edits to school dispatch numbers, annexure lists, and local district headers.',
          hi: 'हाँ। यह UTF-8 वर्ड दस्तावेज़ हिंदी व अंग्रेज़ी फ़ॉर्मेटिंग सुरक्षित रखता है और क्रमांक या संलग्नक सूची सीधे संपादित की जा सकती है।',
        },
      },
    ],
  },

  'docx-ddo-sanction-increment-relieving-templates': {
    departmentRef: {
      en: 'PEEO / Principal Office Pack — Increment, HRA & Relieving Order Templates (.DOC)',
      hi: 'पीईईओ / प्रधानाचार्य कार्यालय पैक — वेतन वृद्धि, HRA व कार्यमुक्ति आदेश प्रारूप (.DOC)',
    },
    overviewEn: [
      'Export a 3-in-1 editable Word (.doc) DDO Office Order Pack covering (1) 1st July Annual 3% Increment Sanction Order, (2) Y/Z City HRA Sanction Order (10%/20%), and (3) Transfer/Superannuation Relieving & No-Dues Order.',
      'Pre-fills Employee Name, RJ Employee ID, Pay Level, and Basic Pay directly from your browser session or Local Data Hub for rapid PEEO office dispatch.',
    ],
    overviewHi: [
      'एक ही संपादन योग्य वर्ड (.doc) पैक में (1) 1 जुलाई वार्षिक 3% वेतन वृद्धि आदेश, (2) Y/Z शहर HRA स्वीकृति आदेश (10%/20%) तथा (3) स्थानांतरण/सेवानिवृत्ति कार्यमुक्ति व अदेय आदेश तैयार करें।',
      'लोकल डेटा हब से कार्मिक नाम, एम्प्लॉयी आईडी, पे-लेवल व मूल वेतन स्वतः भर जाते हैं।',
    ],
    workedNoteEn: 'Maintain sequential Dispatch Numbers (क्रमांक) in the School Dispatch Register and retain one signed copy in the Guard File.',
    workedNoteHi: 'विद्यालय जावक पंजिका में क्रमिक क्रमांक दर्ज करें तथा एक हस्ताक्षरित प्रति रक्षित पत्रावली में सुरक्षित रखें।',
    faqs: [
      {
        question: {
          en: 'When is a separate HRA Sanction Order required on IFMS 3.0?',
          hi: 'IFMS 3.0 पर अलग से HRA स्वीकृति आदेश कब आवश्यक होता है?',
        },
        answer: {
          en: 'A fresh DDO HRA Sanction Order is required after probation confirmation, transfer between Z-class (10%) and Y-class (20%) cities, or when vacating government quarters.',
          hi: 'परिवीक्षा स्थायीकरण, Z-श्रेणी (10%) से Y-श्रेणी (20%) शहर में स्थानांतरण अथवा राजकीय आवास रिक्त करने पर नया डीडीओ HRA स्वीकृति आदेश आवश्यक होता है।',
        },
      },
      {
        question: {
          en: 'Does the 1st July annual increment order cover all regular school staff together?',
          hi: 'क्या 1 जुलाई वार्षिक वेतन वृद्धि आदेश में विद्यालय के सभी नियमित कार्मिक शामिल किए जा सकते हैं?',
        },
        answer: {
          en: 'Yes. PEEOs can issue a consolidated school-wide 1st July increment order listing every regular employee (excluding probationers and staff on unauthorized absence) or individual orders for Service Book pasting.',
          hi: 'हाँ। पीईईओ परिवीक्षाधीन व अनाधिकृत अनुपस्थित कार्मिकों को छोड़कर सभी नियमित कर्मचारियों का समेकित या व्यक्तिगत 1 जुलाई वेतन वृद्धि आदेश जारी कर सकते हैं।',
        },
      },
    ],
  },

  'docx-employee-leave-option-form-noc-formats': {
    departmentRef: {
      en: 'RSR 1951 & RCS Pay Rules — Employee Leave, Pay Fixation Option & NOC Word Pack (.DOC)',
      hi: 'RSR 1951 व वेतन नियम — अवकाश आवेदन, वेतन स्थिरीकरण विकल्प एवं NOC प्रारूप पैक (.DOC)',
    },
    overviewEn: [
      'Create an editable 3-form Rajasthan Employee Application Pack (.doc) containing (1) CL/PL/CCL Leave Application under RSR 1951, (2) Pay Fixation Option Form for Promotion/MACP, and (3) Departmental NOC Request for Higher Studies, Exam, or Passport.',
      'Structured with proper "Through Proper Channel" (उचित माध्यम से) forwarding lines for Principal/PEEO, CBEO, and DEO endorsement.',
    ],
    overviewHi: [
      'एक ही संपादन योग्य वर्ड (.doc) पैक में (1) RSR 1951 के तहत CL/PL/CCL अवकाश आवेदन, (2) पदोन्नति/MACP वेतन स्थिरीकरण विकल्प-पत्र तथा (3) उच्च अध्ययन/प्रतियोगी परीक्षा/पासपोर्ट हेतु NOC आवेदन तैयार करें।',
      'इसमें प्रधानाचार्य/पीईईओ, सीबीईओ व डीईओ हेतु "उचित माध्यम से" अग्रेषण खंड पूर्व-निर्धारित है।',
    ],
    workedNoteEn: 'Submit Higher Exam or Passport NOC requests via ShalaDarpan Staff Window alongside a signed hard copy through your PEEO/Principal.',
    workedNoteHi: 'उच्च परीक्षा या पासपोर्ट NOC हेतु शाला दर्पण स्टाफ विंडो ऑनलाइन आवेदन के साथ पीईईओ के माध्यम से हस्ताक्षरित प्रति जमा करें।',
    faqs: [
      {
        question: {
          en: 'Within how many days must the Pay Fixation Option Form be submitted after promotion or MACP?',
          hi: 'पदोन्नति या MACP आदेश के कितने दिनों के भीतर वेतन स्थिरीकरण विकल्प-पत्र जमा करना होता है?',
        },
        answer: {
          en: 'Under RCS (Revised Pay) Rules 2017, employees must exercise their Pay Fixation Option (eligibility date vs next 1st July increment) within 1 month (30 days) of the promotion or MACP order.',
          hi: 'आरसीएस (पुनरीक्षित वेतन) नियम 2017 के अनुसार पदोन्नति या MACP आदेश जारी होने के 1 माह (30 दिन) के भीतर वेतन स्थिरीकरण विकल्प-पत्र प्रस्तुत करना होता है।',
        },
      },
      {
        question: {
          en: 'Is prior NOC mandatory for Rajasthan teachers appearing in RPSC or higher competitive exams?',
          hi: 'क्या RPSC या उच्च प्रतियोगी परीक्षा में बैठने हेतु राजस्थान शिक्षकों के लिए पूर्व NOC अनिवार्य है?',
        },
        answer: {
          en: 'Yes. Applying through proper channel and securing departmental permission/NOC ensures service continuity, technical resignation protection, and pay protection upon selection to a higher Rajasthan State post.',
          hi: 'हाँ। उचित माध्यम से आवेदन व विभागीय NOC प्राप्त करने से उच्च राज्य सेवा में चयन होने पर तकनीकी त्यागपत्र व वेतन संरक्षण (Pay Protection) का लाभ सुरक्षित रहता है।',
        },
      },
    ],
  },

  '7th-cpc-pay-matrix-table-l1-to-l24': {
    departmentRef: {
      en: 'Rajasthan Civil Services (Revised Pay) Rules 2017 — Official Pay Matrix (Levels L-1 to L-24)',
      hi: 'राजस्थान सिविल सेवा (पुनरीक्षित वेतन) नियम 2017 — आधिकारिक पे-मैट्रिक्स (L-1 से L-24)',
    },
    overviewEn: [
      'Explore the complete Rajasthan 7th CPC Pay Matrix covering Levels L-1 (GP ₹1,700) through L-24 (GP ₹10,000) with every Grade Pay mapping, 2-year Probation Fixed Remuneration, and Cell-1 to Cell-40 annual 3% increment stages.',
      'Teachers can instantly look up Grade-III (L-10, Entry ₹33,800), Senior Teacher Grade-II (L-11, Entry ₹37,800), School Lecturer (L-12, Entry ₹44,300), Vice Principal (L-14, ₹56,100), and Principal/PEEO (L-16, ₹67,300).',
    ],
    overviewHi: [
      'राजस्थान 7वें वेतन आयोग का संपूर्ण पे-मैट्रिक्स (लेवल L-1 से L-24) देखें—प्रत्येक ग्रेड-पे मिलान, 2-वर्षीय परिवीक्षा नियत पारिश्रमिक तथा सेल-1 से सेल-40 तक वार्षिक 3% वेतन वृद्धि चरण सहित।',
      'तृतीय श्रेणी (L-10 ₹33,800), वरिष्ठ अध्यापक (L-11 ₹37,800), व्याख्याता (L-12 ₹44,300), उप-प्रधानाचार्य (L-14 ₹56,100) व प्रधानाचार्य (L-16 ₹67,300) की सेल तुरंत जांचें।',
    ],
    workedNoteEn: 'Every vertical step down a Pay Matrix column equals approximately a 3% annual increment rounded to the nearest ₹100 per RCS Revised Pay Rules 2017.',
    workedNoteHi: 'पे-मैट्रिक्स के प्रत्येक कॉलम में एक सेल नीचे जाने पर लगभग 3% वार्षिक वेतन वृद्धि (निकटतम ₹100 में पूर्णांकित) प्राप्त होती है।',
    faqs: [
      {
        question: {
          en: 'Which Pay Matrix Levels apply to Rajasthan School Education teaching cadres?',
          hi: 'राजस्थान विद्यालय शिक्षा के शिक्षक संवर्गों पर कौन-से पे-मैट्रिक्स लेवल लागू होते हैं?',
        },
        answer: {
          en: 'Grade-III Teachers & PTI Grade-III fall in L-10 (GP ₹3,600), Senior Teachers Grade-II in L-11 (GP ₹4,200), School Lecturers in L-12 (GP ₹4,800), Vice Principals in L-14 (GP ₹5,400), and Principals/PEEOs in L-16 (GP ₹6,600).',
          hi: 'तृतीय श्रेणी शिक्षक L-10 (GP ₹3,600), द्वितीय श्रेणी वरिष्ठ अध्यापक L-11 (GP ₹4,200), व्याख्याता L-12 (GP ₹4,800), उप-प्रधानाचार्य L-14 (GP ₹5,400) तथा प्रधानाचार्य/पीईईओ L-16 (GP ₹6,600) में आते हैं।',
        },
      },
      {
        question: {
          en: 'How is the next cell determined on 1st July annual increment in the Rajasthan Pay Matrix?',
          hi: 'राजस्थान पे-मैट्रिक्स में 1 जुलाई वार्षिक वेतन वृद्धि पर अगली सेल कैसे तय होती है?',
        },
        answer: {
          en: 'On 1st July each year, regular employees move strictly one vertical cell down within the same Pay Level (e.g., L-10 Cell-5 ₹38,100 → Cell-6 ₹39,200), provided 6 months of qualifying service are completed.',
          hi: 'प्रत्येक 1 जुलाई को नियमित कार्मिक उसी पे-लेवल में ठीक एक सेल नीचे आ जाते हैं (जैसे L-10 सेल-5 ₹38,100 → सेल-6 ₹39,200), बशर्ते 6 माह की अर्हक सेवा पूर्ण हो।',
        },
      },
    ],
  },

  'slabs-deductions-summary-guide': {
    departmentRef: {
      en: 'Rajasthan IFMS 3.0 & SIPF — Consolidated RGHS, GPF, SI & GIS/GPA Slabs Guide',
      hi: 'राजस्थान IFMS 3.0 व SIPF — समेकित RGHS, GPF, SI व GIS/GPA कटौती स्लैब गाइड',
    },
    overviewEn: [
      'Look up exact monthly payroll deductions for any Rajasthan 7th CPC Basic Pay in one dashboard covering RGHS medical subscription, GPF / GPF-2004 minimum deduction, State Insurance (SI standard & two-step optional max up to ₹7,000), and April GIS/GPA.',
      'Worked L-10 (₹38,100 Basic) Audit: Standard deductions equal RGHS ₹658, GPF-2004 min ₹2,850, and SI standard ₹2,200 (optional up to ₹5,000 in March).',
    ],
    overviewHi: [
      'किसी भी राजस्थान 7वें वेतनमान मूल वेतन पर RGHS चिकित्सा अंशदान, GPF/GPF-2004 न्यूनतम कटौती, राज्य बीमा (SI मानक व अधिकतम ₹7,000) व अप्रैल GIS/GPA कटौती एक ही डैशबोर्ड पर जांचें।',
      'L-10 (₹38,100 बेसिक) उदाहरण: मानक मासिक कटौतियाँ RGHS ₹658, GPF-2004 न्यूनतम ₹2,850 व SI मानक ₹2,200 (मार्च में वैकल्पिक ₹5,000 तक) होती हैं।',
    ],
    workedNoteEn: 'Always update your IFMS 3.0 deduction master whenever a 1st July increment or MACP pushes Basic Pay into a higher GPF, RGHS, or SI band.',
    workedNoteHi: '1 जुलाई वेतन वृद्धि या MACP से मूल वेतन अगले बैंड में जाते ही IFMS 3.0 कटौती मास्टर में GPF, RGHS व SI स्लैब अद्यतन अवश्य करें।',
    faqs: [
      {
        question: {
          en: 'What happens if a DDO forgets to upgrade GPF or RGHS slab after Basic Pay crosses a threshold?',
          hi: 'यदि मूल वेतन सीमा पार होने पर डीडीओ GPF या RGHS स्लैब बढ़ाना भूल जाए तो क्या होता है?',
        },
        answer: {
          en: 'IFMS 3.0 / Treasury audit flags a short-deduction objection during bill scrutiny or AG audit, requiring recovery of the differential deduction in subsequent salary bills.',
          hi: 'कोषागार जांच या एजी ऑडिट में कम कटौती (Short-Deduction) की आपत्ति दर्ज होती है और अंतर राशि की वसूली आगामी वेतन बिलों में करनी पड़ती है।',
        },
      },
      {
        question: {
          en: 'Are Probation Trainees required to pay GPF-2004, SI, or RGHS deductions?',
          hi: 'क्या परिवीक्षाधीन प्रशिक्षुओं के वेतन से GPF-2004, SI या RGHS की कटौती होती है?',
        },
        answer: {
          en: 'Probation Trainees contribute GPF-2004 (or NPS where applicable) and RGHS subscription as per state norms, while State Insurance (SI) deduction starts in the first March following confirmation (or as per SIPF rules).',
          hi: 'परिवीक्षाधीन प्रशिक्षुओं से नियमानुसार GPF-2004 व RGHS कटौती होती है, जबकि राज्य बीमा (SI) की कटौती स्थायीकरण के बाद आने वाले प्रथम मार्च से प्रारंभ होती है।',
        },
      },
    ],
  },

  'rajasthan-departments-posts-pay-level-directory': {
    departmentRef: {
      en: 'Government of Rajasthan — Cadre, Post & 7th CPC Pay Level Directory (L-1 to L-24)',
      hi: 'राजस्थान सरकार — विभाग, पद एवं 7वां वेतन आयोग पे-लेवल निर्देशिका (L-1 से L-24)',
    },
    overviewEn: [
      'Search Rajasthan Government designations across School Education, Higher Education, Medical, Police, Revenue, Secretariat, and Panchayati Raj departments mapped to their exact 7th CPC Pay Level, Grade Pay, and 2-year Probation Fixed Pay.',
      'Built for RPSC/RSSB aspirants, DDOs checking transfer LPC pay levels, and teachers comparing promotional hierarchy from L-5 Junior Assistant up to L-16 Principal and L-20 RAS/Directorate posts.',
    ],
    overviewHi: [
      'राजस्थान के विद्यालय शिक्षा, उच्च शिक्षा, चिकित्सा, पुलिस, राजस्व, सचिवालय व पंचायती राज विभागों के पदों का सटीक 7वां पे-लेवल, ग्रेड-पे व परिवीक्षा पारिश्रमिक खोजें।',
      'RPSC/RSSB अभ्यर्थियों, स्थानांतरण LPC जांच करने वाले डीडीओ तथा पदोन्नति पदानुक्रम समझने वाले शिक्षकों हेतु त्वरित संदर्भ निर्देशिका।',
    ],
    workedNoteEn: 'Pay levels reflect RCS (Revised Pay) Rules 2017 schedules; verify post-specific special allowances or revised cadre restructuring orders on finance.rajasthan.gov.in.',
    workedNoteHi: 'सभी पे-लेवल आरसीएस नियम 2017 अनुसूची पर आधारित हैं; विशेष भत्तों या संवर्ग पुनर्गठन हेतु वित्त विभाग आदेश से मिलान करें।',
    faqs: [
      {
        question: {
          en: 'What is the Pay Level of Rajasthan Lab Assistant, LDC (Junior Assistant), and Computer Instructor?',
          hi: 'राजस्थान में प्रयोगशाला सहायक, कनिष्ठ सहायक (LDC) व कंप्यूटर अनुदेशक का पे-लेवल क्या है?',
        },
        answer: {
          en: 'Junior Assistant (LDC) is placed in L-5 (GP ₹2,400), Basic Computer Instructor & Lab Assistant in L-8 (GP ₹2,800), and Senior Computer Instructor in L-10 (GP ₹3,600) under Rajasthan 7th CPC schedules.',
          hi: 'कनिष्ठ सहायक (LDC) L-5 (GP ₹2,400), बेसिक कंप्यूटर अनुदेशक व प्रयोगशाला सहायक L-8 (GP ₹2,800) तथा वरिष्ठ कंप्यूटर अनुदेशक L-10 (GP ₹3,600) में आते हैं।',
        },
      },
      {
        question: {
          en: 'What is the Pay Level progression from Teacher Grade-III to Principal in Rajasthan Education?',
          hi: 'राजस्थान शिक्षा विभाग में तृतीय श्रेणी शिक्षक से प्रधानाचार्य तक पे-लेवल प्रगति क्या है?',
        },
        answer: {
          en: 'Standard cadre progression runs L-10 (3rd Grade) → L-11 (2nd Grade Sr. Teacher) → L-12 (1st Grade School Lecturer) → L-14 (Vice Principal) → L-16 (Principal / PEEO).',
          hi: 'मानक संवर्ग प्रगति L-10 (तृतीय श्रेणी) → L-11 (द्वितीय श्रेणी) → L-12 (व्याख्याता) → L-14 (उप-प्रधानाचार्य) → L-16 (प्रधानाचार्य/पीईईओ) होती है।',
        },
      },
    ],
  },

  'fixed-remuneration-probation-trainee-l1-l24': {
    departmentRef: {
      en: 'RCS (Revised Pay) Rules 2017 Schedule-IV — Probation Trainee Fixed Remuneration Chart',
      hi: 'आरसीएस नियम 2017 अनुसूची-IV — परिवीक्षाधीन प्रशिक्षु नियत पारिश्रमिक चार्ट (L-1 से L-24)',
    },
    overviewEn: [
      'Check exact monthly Fixed Remuneration and net in-hand pay during the 2-year Rajasthan Probation Trainee period across every Pay Level from L-1 (₹12,400) to L-10 (₹23,700), L-11 (₹26,500), L-12 (₹31,100), and L-24.',
      'Shows applicable GPF-2004 and RGHS deductions during probation and compares fixed pay directly against Day-1 confirmed regular salary (Basic + 63% DA + HRA) after 2 years.',
    ],
    overviewHi: [
      'राजस्थान के 2-वर्षीय परिवीक्षा काल के दौरान L-1 (₹12,400) से L-10 (₹23,700), L-11 (₹26,500), L-12 (₹31,100) व L-24 तक सटीक नियत पारिश्रमिक व शुद्ध इन-हैंड वेतन जांचें।',
      'इसमें परिवीक्षा के दौरान GPF-2004 व RGHS कटौती तथा 2 वर्ष बाद स्थायीकरण वेतन (Basic + 63% DA + HRA) से सीधी तुलना दिखती है।',
    ],
    workedNoteEn: 'Probation Trainees do not receive DA, HRA, CCA, or annual increments during the 2-year period, except sanctioned TA/DA on official tour duty.',
    workedNoteHi: '2-वर्षीय परिवीक्षा काल में DA, HRA, CCA या वार्षिक वेतन वृद्धि देय नहीं होती, केवल राजकीय यात्रा पर नियमानुसार TA/DA मिलता है।',
    faqs: [
      {
        question: {
          en: 'How much net in-hand salary does a newly appointed 3rd Grade Teacher (L-10) get during probation?',
          hi: 'नवनियुक्त तृतीय श्रेणी शिक्षक (L-10) को परिवीक्षा काल में शुद्ध इन-हैंड वेतन कितना मिलता है?',
        },
        answer: {
          en: 'An L-10 Probation Trainee draws ₹23,700 fixed remuneration; after GPF-2004 (~₹1,100–₹1,450 per slab/order) and RGHS (₹440), net in-hand monthly salary is roughly ₹21,800–₹22,160.',
          hi: 'L-10 परिवीक्षाधीन शिक्षक को ₹23,700 नियत पारिश्रमिक मिलता है; GPF-2004 व RGHS (₹440) कटौती के बाद लगभग ₹21,800–₹22,160 शुद्ध इन-हैंड वेतन प्राप्त होता है।',
        },
      },
      {
        question: {
          en: 'Does an already regular Rajasthan government employee joining a higher post retain pay protection during probation?',
          hi: 'क्या पहले से नियमित राजस्थान राज्य कर्मचारी उच्च पद पर चयनित होने पर परिवीक्षा में वेतन संरक्षण पा सकता है?',
        },
        answer: {
          en: 'Yes. Under RSR Rule 24/26 provisions for existing regular state employees appointed via proper channel, they may opt to draw their earlier regular pay scale (without probation fixed-pay drop) during the new probation period.',
          hi: 'हाँ। उचित माध्यम से उच्च राज्य सेवा में चयनित पूर्व से नियमित कर्मचारी RSR नियमों के तहत परिवीक्षा अवधि में अपने पूर्व नियमित वेतनमान का वेतन संरक्षण विकल्प चुन सकते हैं।',
        },
      },
    ],
  },

  'salary-audit-ga-55': {
    departmentRef: {
      en: 'IFMS 3.0 Monthly DDO Salary Bill & AG Audit Pre-Check Engine',
      hi: 'IFMS 3.0 मासिक डीडीओ वेतन बिल एवं एजी ऑडिट पूर्व-सत्यापन इंजन',
    },
    overviewEn: [
      'Run an automated 7-point IFMS 3.0 pre-billing audit on any Rajasthan employee’s Basic Pay to detect mismatched DA (63%), wrong Y/Z HRA (10%/20%), under-deducted RGHS, GPF/GPF-2004 minimum violations, SI March slab mismatches, and missing April GIS/GPA.',
      'Helps PEEOs and DDO clerks clear Treasury objections before the 20th-of-month auto-salary freeze window on IFMS 3.0.',
    ],
    overviewHi: [
      'किसी भी राजस्थान कर्मचारी के मूल वेतन पर 7-बिंदु IFMS 3.0 पूर्व-ऑडिट जांच चलाएँ—DA (63%), Y/Z HRA (10%/20%), RGHS, GPF-2004 न्यूनतम स्लैब, SI मार्च संशोधन व अप्रैल GIS/GPA त्रुटियाँ तुरंत पकड़ें।',
      'प्रत्येक माह की 20 तारीख को ऑटो-वेतन बिल लॉक होने से पूर्व कोषागार आपत्तियाँ रोकने में सहायक।',
    ],
    workedNoteEn: 'Compare your IFMS 3.0 Pay Slip line-by-line against the audited statutory values whenever Basic Pay changes due to increment, MACP, or transfer.',
    workedNoteHi: 'वेतन वृद्धि, MACP या स्थानांतरण पर मूल वेतन बदलते ही IFMS 3.0 पे-स्लिप का ऑडिट मानों से पंक्तिवार मिलान करें।',
    faqs: [
      {
        question: {
          en: 'Which salary bill errors trigger the most Treasury objections on IFMS 3.0?',
          hi: 'IFMS 3.0 पर कोषागार की सबसे अधिक आपत्तियाँ किन वेतन बिल त्रुटियों के कारण लगती हैं?',
        },
        answer: {
          en: 'Top Treasury rejections come from outdated RGHS/GPF slabs after 1st July increment, missing March SI revision, wrong Y/Z HRA percentage after inter-district transfer, and duplicate/unmatched bank IFSC details.',
          hi: '1 जुलाई वृद्धि के बाद अद्यतन न हुए RGHS/GPF स्लैब, मार्च SI संशोधन की अनदेखी, स्थानांतरण के बाद गलत Y/Z HRA दर तथा बैंक IFSC त्रुटि प्रमुख कोषागार आपत्तियाँ हैं।',
        },
      },
      {
        question: {
          en: 'By what date must DDOs verify auto-generated salary bills on IFMS 3.0 each month?',
          hi: 'डीडीओ को प्रत्येक माह IFMS 3.0 पर ऑटो-वेतन बिल किस तिथि तक सत्यापित करने होते हैं?',
        },
        answer: {
          en: 'DDOs should complete employee profile, deduction, and leave/stop-pay checks before the 20th of each month prior to IFMS 3.0 auto-bill forwarding to Treasury.',
          hi: 'कोषागार को ऑटो-बिल अग्रेषित होने से पहले प्रत्येक माह की 20 तारीख से पूर्व डीडीओ को कार्मिक कटौती व अवकाश सत्यापन पूर्ण कर लेना चाहिए।',
        },
      },
    ],
  },

  'sna-single-nodal-account-tracker': {
    departmentRef: {
      en: 'Samagra Shiksha (RCScE) & PFMS SNA — Composite School Grant Cashbook & UC Tracker',
      hi: 'समग्र शिक्षा (RCScE) एवं PFMS SNA — कम्पोजिट स्कूल ग्रांट कैशबुक व UC ट्रैकर',
    },
    overviewEn: [
      'Track Samagra Shiksha Composite School Grant (CSG), Library Grant, Sports Grant, and SMC/SDMC voucher utilization under Rajasthan PFMS Single Nodal Account (SNA) guidelines with automatic Swachhta 10% earmark checks and printable Utilization Certificate (UC).',
      'Enrolment Slabs Covered: ₹10,000 (1–30 students), ₹25,000 (31–100), ₹50,000 (101–250), ₹75,000 (251–1,000), and ₹1,00,000 (>1,000 students).',
    ],
    overviewHi: [
      'राजस्थान PFMS सिंगल नोडल अकाउंट (SNA) दिशानिर्देशों के अनुसार समग्र शिक्षा कम्पोजिट स्कूल ग्रांट (CSG), पुस्तकालय व खेल अनुदान के वाउचर, अनिवार्य 10% स्वच्छता व्यय तथा उपयोगिता प्रमाण-पत्र (UC) का संधारण करें।',
      'नामांकन स्लैब: ₹10,000 (1–30 छात्र), ₹25,000 (31–100), ₹50,000 (101–250), ₹75,000 (251–1,000) एवं ₹1,00,000 (>1,000 छात्र)।',
    ],
    workedNoteEn: 'At least 10% of the annual Composite School Grant must be expended on Swachhta Action Plan (sanitation, hygiene & drinking water upkeep) per Samagra Shiksha norms.',
    workedNoteHi: 'समग्र शिक्षा मानकों के अनुसार वार्षिक कम्पोजिट स्कूल ग्रांट का न्यूनतम 10% स्वच्छता कार्य योजना (सफाई, पेयजल व शौचालय रखरखाव) पर व्यय अनिवार्य है।',
    faqs: [
      {
        question: {
          en: 'What is the mandatory Swachhta expenditure percentage inside Composite School Grant (CSG)?',
          hi: 'कम्पोजिट स्कूल ग्रांट (CSG) में स्वच्छता कार्य योजना पर न्यूनतम कितना प्रतिशत व्यय अनिवार्य है?',
        },
        answer: {
          en: 'Under Samagra Shiksha guidelines, a minimum of 10% of the sanctioned Composite School Grant must be utilized specifically for Swachhta Action Plan items and recorded distinctly in the UC.',
          hi: 'समग्र शिक्षा दिशानिर्देशों के तहत स्वीकृत कम्पोजिट स्कूल ग्रांट का न्यूनतम 10% स्वच्छता कार्य योजना पर व्यय कर UC में पृथक दर्शाना अनिवार्य है।',
        },
      },
      {
        question: {
          en: 'Who signs the Samagra Shiksha Utilization Certificate (UC) before CBEO submission?',
          hi: 'सीबीईओ कार्यालय में जमा करने से पहले समग्र शिक्षा उपयोगिता प्रमाण-पत्र (UC) पर किसके हस्ताक्षर होते हैं?',
        },
        answer: {
          en: 'The UC is jointly signed by the School Principal / Headmaster (Member Secretary) and SMC / SDMC Chairperson after reconciling every PFMS SNA PPA/voucher entry with the School Cashbook.',
          hi: 'PFMS SNA वाउचर व विद्यालय कैशबुक के मिलान के बाद उपयोगिता प्रमाण-पत्र (UC) पर संस्था प्रधान (पदेन सचिव) एवं SMC/SDMC अध्यक्ष के संयुक्त हस्ताक्षर होते हैं।',
        },
      },
    ],
  },

  'school-timetable-2-advanced-multi-faculty': {
    departmentRef: {
      en: 'Directorate of Secondary Education, Bikaner — Senior Secondary Multi-Faculty Timetable Norm',
      hi: 'माध्यमिक शिक्षा निदेशालय, बीकानेर — उच्च माध्यमिक बहु-संकाय समय-सारणी मानक',
    },
    overviewEn: [
      'Schedule zero-clash 8-period weekly timetables for Rajasthan Government Senior Secondary Schools running parallel Arts, Science (PCM/PCB), and Commerce streams across Classes 11 and 12 alongside Classes 1–10.',
      'Separates compulsory Hindi/English periods from elective stream blocks (Physics, Chemistry, Biology, Maths, History, Political Science, Accountancy) and tracks weekly teacher workload per Shivira norms.',
    ],
    overviewHi: [
      'कला (Arts), विज्ञान (PCM/PCB) एवं वाणिज्य (Commerce) संकायों वाले राजस्थान उच्च माध्यमिक विद्यालयों हेतु कक्षा 1–12 की शून्य-टकराव (Zero-Clash) 8-कालाँश साप्ताहिक समय-सारणी तैयार करें।',
      'अनिवार्य हिंदी/अंग्रेज़ी कालाँशों को ऐच्छिक संकाय कालाँशों से पृथक व्यवस्थित कर शिविरा मानक अनुसार शिक्षक कार्यभार संतुलित रखें।',
    ],
    workedNoteEn: 'Standard Rajasthan Senior Secondary schools follow 8 periods/day (48 periods/week) with Lecturer workload ~30–33 periods and Senior Teacher ~33–36 periods.',
    workedNoteHi: 'राजस्थान उच्च माध्यमिक विद्यालयों में सामान्यतः 8 कालाँश प्रतिदिन (48 कालाँश/सप्ताह) तथा व्याख्याता हेतु ~30–33 व वरिष्ठ अध्यापक हेतु ~33–36 कालाँश कार्यभार मानक है।',
    faqs: [
      {
        question: {
          en: 'How should optional subjects across Arts, Science, and Commerce be scheduled without teacher clashes?',
          hi: 'कला, विज्ञान व वाणिज्य के ऐच्छिक विषयों को बिना शिक्षक टकराव के कैसे व्यवस्थित करें?',
        },
        answer: {
          en: 'Schedule Compulsory Hindi and English in combined/parallel blocks first, then assign stream-specific optional subjects into synchronized 3-period clusters so students with different elective combinations never overlap.',
          hi: 'सर्वप्रथम अनिवार्य हिंदी व अंग्रेज़ी के संयुक्त/समानांतर कालाँश तय करें, उसके बाद प्रत्येक संकाय के 3-ऐच्छिक विषय एक साथ समानांतर स्लॉट में रखें ताकि किसी भी छात्र या शिक्षक का कालाँश न टकराए।',
        },
      },
      {
        question: {
          en: 'How are Science practical periods accommodated in an 8-period Shivira timetable?',
          hi: '8-कालाँश शिविरा समय-सारणी में विज्ञान प्रायोगिक (Practical) कालाँश कैसे रखे जाते हैं?',
        },
        answer: {
          en: 'Assign two consecutive periods (e.g., Periods 7–8) twice a week per lab group for Physics, Chemistry, Biology, or Geography practicals so lab setup and experiments finish cleanly.',
          hi: 'भौतिक, रसायन, जीव विज्ञान या भूगोल प्रायोगिक हेतु सप्ताह में दो दिन लगातार दो कालाँश (जैसे 7वां व 8वां कालाँश) एक साथ आवंटित किए जाते हैं।',
        },
      },
    ],
  },

  'shivira-panchang-academic-calendar-2026-27': {
    departmentRef: {
      en: 'Directorate of Secondary Education, Bikaner — Official Shivira Panchang 2026–27 Calendar',
      hi: 'माध्यमिक शिक्षा निदेशालय, बीकानेर — आधिकारिक शिविरा पंचांग 2026–27 शैक्षणिक कैलेंडर',
    },
    overviewEn: [
      'Browse the complete 12-month Rajasthan Shivira Panchang (July 2026 – June 2027) featuring monthly working days, Gazetted & Collector-declared holidays, Summer/Winter timing transitions, Saturday No-Bag Day themes, PTM dates, and ShalaDarpan monthly tasks.',
      'Helps Principals, PEEOs, and academic in-charges verify RTE 200/220 minimum teaching days and plan unit tests, Half-Yearly, and Annual RBSE exam windows.',
    ],
    overviewHi: [
      'जुलाई 2026 से जून 2027 तक संपूर्ण 12-माह का राजस्थान शिविरा पंचांग देखें—मासिक कार्य दिवस, राजपत्रित व जिला कलेक्टर अवकाश, ग्रीष्म/शीतकालीन विद्यालय समय, नो-बैग डे थीम, PTM तथा शाला दर्पण कार्य सहित।',
      'RTE 200/220 न्यूनतम शिक्षण दिवसों के सत्यापन तथा अर्द्धवार्षिक/वार्षिक परीक्षा योजना हेतु प्रामाणिक संदर्भ।',
    ],
    workedNoteEn: 'Single-shift Rajasthan school timings run 7:30 AM – 1:00 PM (1 April to 30 September) and 10:00 AM – 4:00 PM (1 October to 31 March).',
    workedNoteHi: 'एक पारी राजकीय विद्यालयों का समय 1 अप्रैल से 30 सितंबर तक प्रातः 7:30–1:00 बजे तथा 1 अक्टूबर से 31 मार्च तक प्रातः 10:00–4:00 बजे रहता है।',
    faqs: [
      {
        question: {
          en: 'When do Rajasthan government schools switch between Summer and Winter timings under Shivira?',
          hi: 'शिविरा पंचांग के अनुसार राजस्थान राजकीय विद्यालयों में ग्रीष्मकालीन व शीतकालीन समय कब बदलता है?',
        },
        answer: {
          en: 'Summer timing (7:30 AM – 1:00 PM) runs from 1 April to 30 September, and Winter timing (10:00 AM – 4:00 PM) takes effect from 1 October to 31 March (unless modified by a DSE Bikaner or District Collector order).',
          hi: 'ग्रीष्मकालीन समय (7:30–1:00) 1 अप्रैल से 30 सितंबर तक तथा शीतकालीन समय (10:00–4:00) 1 अक्टूबर से 31 मार्च तक लागू रहता है (निदेशालय/कलेक्टर आदेश के अधीन)।',
        },
      },
      {
        question: {
          en: 'What are the 5 Saturday No-Bag Day themes in Rajasthan Shivira Panchang?',
          hi: 'राजस्थान शिविरा पंचांग में शनिवार नो-बैग डे की 5 थीम कौन-सी हैं?',
        },
        answer: {
          en: 'The 5 rotating Saturday themes are: (1) Rajasthan ko Pahchano, (2) Bhasha Kaushal Vikas, (3) Khelega Rajasthan Badhega Rajasthan, (4) Main Vaigyanik Banunga, and (5) Bal Sabha Mere Apno Ke Saath.',
          hi: 'पाँच क्रमिक थीम हैं: (1) राजस्थान को पहचानो, (2) भाषा कौशल विकास, (3) खेलेगा राजस्थान बढ़ेगा राजस्थान, (4) मैं वैज्ञानिक बनूँगा तथा (5) बाल सभा मेरे अपनों के साथ।',
        },
      },
    ],
  },

  'krutidev-010-to-unicode-mangal-converter': {
    departmentRef: {
      en: 'Rajasthan Govt Office Typing Utility — Krutidev 010 ↔ Unicode (Mangal) Bidirectional Converter',
      hi: 'राजस्थान कार्यालय हिंदी टाइपिंग यूटिलिटी — कृतिदेव 010 ↔ यूनिकोड (मंगल) कन्वर्टर',
    },
    overviewEn: [
      'Convert Rajasthan office orders, DDO letters, and school circulars instantaneously between legacy Krutidev 010 (DevLys) font encoding and UTF-8 Unicode (Mangal) for pasting cleanly into ShalaDarpan, IFMS 3.0, RajKaj e-File, and WhatsApp.',
      'Preserves complex Hindi conjuncts (क्ष, त्र, ज्ञ, श्र), half-letters, Reph (र्) placement, and nukta characters 100% offline in your browser without sending sensitive office drafts to third-party servers.',
    ],
    overviewHi: [
      'राजस्थान विभागीय आदेशों, डीडीओ पत्रों व विद्यालय परिपत्रों को कृतिदेव 010 (DevLys) से यूनिकोड (मंगल) तथा यूनिकोड से कृतिदेव 010 में तुरंत परिवर्तित करें—शाला दर्पण, IFMS 3.0 व राजकाज (RajKaj) ई-फाइल हेतु उपयुक्त।',
      'यह 100% ब्राउज़र में ऑफ़लाइन कार्य करता है जिससे गोपनीय कार्यालय पत्र किसी बाहरी सर्वर पर अपलोड नहीं होते।',
    ],
    workedNoteEn: 'Always convert Krutidev drafts into UTF-8 Unicode (Mangal) before uploading text to RajKaj e-File, ShalaDarpan notices, or RTI online portals.',
    workedNoteHi: 'राजकाज ई-फाइल, शाला दर्पण या आरटीआई पोर्टल पर हिंदी पाठ पेस्ट करने से पहले उसे सदैव यूनिकोड (मंगल) में परिवर्तित करें।',
    faqs: [
      {
        question: {
          en: 'Why does Krutidev 010 text turn into unreadable English characters on ShalaDarpan or RajKaj?',
          hi: 'शाला दर्पण या राजकाज पर कृतिदेव 010 का हिंदी पाठ अंग्रेज़ी अक्षरों में क्यों बदल जाता है?',
        },
        answer: {
          en: 'Krutidev 010 is a legacy ASCII/ANSI font that remaps English keys visually, whereas ShalaDarpan, IFMS 3.0, and RajKaj require standard UTF-8 Devanagari Unicode (Mangal) encoding.',
          hi: 'कृतिदेव 010 एक पारंपरिक ANSI फ़ॉन्ट है जो अंग्रेज़ी कुंजियों को हिंदी जैसा दिखाता है, जबकि शाला दर्पण, IFMS 3.0 व राजकाज मानक UTF-8 यूनिकोड (मंगल) का उपयोग करते हैं।',
        },
      },
      {
        question: {
          en: 'Does this converter handle DevLys 010 text as well as Krutidev 010?',
          hi: 'क्या यह कन्वर्टर कृतिदेव 010 के साथ DevLys 010 टेक्स्ट को भी परिवर्तित करता है?',
        },
        answer: {
          en: 'Yes. DevLys 010 shares the same Remington keyboard character layout as Krutidev 010, so Rajasthan court and departmental DevLys drafts convert cleanly to Unicode.',
          hi: 'हाँ। DevLys 010 का कीबोर्ड व कैरेक्टर मैपिंग कृतिदेव 010 के समान है, अतः विभागीय DevLys दस्तावेज़ भी शुद्ध यूनिकोड में बदल जाते हैं।',
        },
      },
    ],
  },

  'pdf-utility-suite-merge-split-compress-100kb': {
    departmentRef: {
      en: 'ShalaDarpan, SSO & IFMS 3.0 Document Prep — Client-Side PDF Merge, Split & <100KB Compressor',
      hi: 'शाला दर्पण, SSO व IFMS 3.0 दस्तावेज़ तैयारी — ब्राउज़र-लोकल PDF मर्ज, स्प्लिट व <100KB कंप्रेसर',
    },
    overviewEn: [
      'Merge multi-page service orders, split large treasury PDFs by exact page range, and compress scanned school/employee images into under-100KB PDFs tailored for ShalaDarpan, SSO Rajasthan, and IFMS 3.0 upload caps.',
      'Powered by browser-local pdf-lib and HTML5 Canvas—Aadhaar copies, APAR sheets, Service Books, and bank passbooks never leave your device.',
    ],
    overviewHi: [
      'बहु-पृष्ठीय सेवा आदेशों को मर्ज करें, बड़े कोषागार PDF से सटीक पृष्ठ निकालें तथा स्कैन दस्तावेज़ों को शाला दर्पण, SSO व IFMS 3.0 अपलोड सीमा (<100KB PDF) में कंप्रेस करें।',
      'आधार, APAR, सेवा पुस्तिका व बैंक पासबुक जैसी संवेदनशील फ़ाइलें कभी किसी सर्वर पर अपलोड नहीं होतीं।',
    ],
    workedNoteEn: 'ShalaDarpan and IFMS 3.0 attachment slots frequently enforce 100 KB–200 KB PDF limits; compressing scans to 150 DPI grayscale keeps text crisp under 100 KB.',
    workedNoteHi: 'शाला दर्पण व IFMS 3.0 पर प्रायः 100–200 KB की PDF सीमा होती है; 150 DPI ग्रेस्केल संपीड़न से पाठ स्पष्ट रहता है और आकार 100 KB से कम हो जाता है।',
    faqs: [
      {
        question: {
          en: 'Is it safe to compress Aadhaar, PAN, or Service Book PDFs using this tool?',
          hi: 'क्या इस टूल से आधार, पैन या सेवा पुस्तिका PDF कंप्रेस करना सुरक्षित है?',
        },
        answer: {
          en: 'Yes. All PDF merging, splitting, and image-to-PDF compression execute 100% locally inside your browser memory using client-side JavaScript—zero files are transmitted over the network.',
          hi: 'हाँ। PDF मर्ज, स्प्लिट व कंप्रेशन की पूरी प्रक्रिया 100% आपके ब्राउज़र की मेमोरी में लोकल चलती है—कोई भी फ़ाइल इंटरनेट या सर्वर पर नहीं भेजी जाती।',
        },
      },
      {
        question: {
          en: 'How can I keep a multi-page order PDF under 100KB for ShalaDarpan upload?',
          hi: 'शाला दर्पण अपलोड हेतु बहु-पृष्ठीय आदेश PDF को 100KB से कम कैसे रखें?',
        },
        answer: {
          en: 'Use the Scan/Photo → PDF (<100KB) compressor on crisp black-and-white scans, or split out only the required order pages before merging so unnecessary blank pages don’t inflate file size.',
          hi: 'अनावश्यक पृष्ठ हटाने के लिए पहले स्प्लिट टूल से केवल आवश्यक पृष्ठ निकालें अथवा स्कैन-टू-PDF (<100KB) कंप्रेसर से स्वच्छ ब्लैक-एंड-व्हाइट PDF तैयार करें।',
        },
      },
    ],
  },

  'ras-test-series-syllabus-portal': {
    departmentRef: {
      en: 'RPSC RAS Prelims & Mains Exam Preparation — Practice Mock & Syllabus Tracker',
      hi: 'RPSC RAS प्रीलिम्स एवं मेन्स परीक्षा तैयारी — अभ्यास टेस्ट व पाठ्यक्रम पोर्टल',
    },
    overviewEn: [
      'Practice RPSC RAS Prelims multiple-choice questions covering Rajasthan History, Art & Culture, Indian & Rajasthan Polity, Geography, Economy, and Science with instant scoring and syllabus breakdown.',
      'Built for Rajasthan government teachers and aspirants preparing for RPSC RAS / RTS alongside school duties, highlighting the official 1/3rd negative marking rule and 200-mark Prelims pattern.',
    ],
    overviewHi: [
      'राजस्थान इतिहास, कला-संस्कृति, राजव्यवस्था, भूगोल, अर्थव्यवस्था व विज्ञान पर आधारित RPSC RAS प्रीलिम्स अभ्यास प्रश्न हल करें और तुरंत स्कोर व पाठ्यक्रम विश्लेषण देखें।',
      'विद्यालय सेवा के साथ RPSC RAS की तैयारी कर रहे शिक्षकों व अभ्यर्थियों हेतु 200 अंक व 1/3 नकारात्मक अंकन पैटर्न के अनुरूप।',
    ],
    workedNoteEn: 'RPSC RAS Prelims consists of 150 objective questions (200 marks, 3 hours) with 1/3rd negative marking and mandatory 5th option (E) for unattempted questions.',
    workedNoteHi: 'RPSC RAS प्रीलिम्स में 150 वस्तुनिष्ठ प्रश्न (200 अंक, 3 घंटे), 1/3 नकारात्मक अंकन तथा अनुत्तरित प्रश्न हेतु 5वां विकल्प (E) अनिवार्य है।',
    faqs: [
      {
        question: {
          en: 'Do Rajasthan Government teachers receive age relaxation or departmental quota in RPSC RAS?',
          hi: 'क्या राजस्थान राजकीय शिक्षकों को RPSC RAS परीक्षा में आयु छूट या विभागीय कोटा मिलता है?',
        },
        answer: {
          en: 'Regular Rajasthan State Government employees receive upper-age relaxation (up to 45 years per RPSC notification) and ministerial employees have a dedicated DC quota; verify exact eligibility in the current RPSC advertisement.',
          hi: 'नियमित राजस्थान राज्य कर्मचारियों को RPSC अधिसूचना अनुसार अधिकतम आयु में छूट (सामान्यतः 45 वर्ष तक) तथा मंत्रालयिक कर्मचारियों हेतु पृथक कोटा प्रावधान है; नवीनतम विज्ञप्ति से सत्यापन करें।',
        },
      },
      {
        question: {
          en: 'What is RPSC’s 5th Option (E) rule in RAS Prelims OMR sheets?',
          hi: 'RPSC RAS प्रीलिम्स OMR शीट में 5वें विकल्प (E) का नियम क्या है?',
        },
        answer: {
          en: 'Candidates must darken Option (E) if they choose not to attempt a question; leaving more than 10% of questions completely blank without marking Option (E) leads to disqualification.',
          hi: 'यदि अभ्यर्थी किसी प्रश्न का उत्तर नहीं देना चाहता तो विकल्प (E) भरना अनिवार्य है; 10% से अधिक प्रश्न पूर्णतः रिक्त छोड़ने पर अयोग्यता लागू होती है।',
        },
      },
    ],
  },

  'rsr-leave-account-pl-ccl-calculator': {
    departmentRef: {
      en: 'Rajasthan Service Rules (RSR) 1951 — Rules 91–103C (CL, PL, HPL, CCL & Maternity Leave)',
      hi: 'राजस्थान सेवा नियम (RSR) 1951 — नियम 91–103C (CL, PL, HPL, CCL एवं मातृत्व अवकाश)',
    },
    overviewEn: [
      'Track and calculate Rajasthan Government teacher leave balances across Casual Leave (15 CL/year), Privilege Leave (15 PL for vacation staff / 30 PL for non-vacation staff, max 300-day cap), Half-Pay Leave (20 HPL/year), Child Care Leave (730 days), and Maternity/Paternity Leave.',
      'Automatically accounts for the 300-day PL accumulation ceiling and 15-day annual PL surrender deduction under RSR Rules 91 and 91B.',
    ],
    overviewHi: [
      'राजस्थान शिक्षकों के आकस्मिक अवकाश (15 CL/वर्ष), उपार्जित अवकाश (वेकेशन स्टाफ 15 PL / नॉन-वेकेशन 30 PL, अधिकतम 300 दिन), अर्द्ध-वेतन अवकाश (20 HPL/वर्ष), चाइल्ड केयर लीव (730 दिन) व मातृत्व/पितृत्व अवकाश शेष की गणना करें।',
      'RSR नियम 91 व 91B के तहत 300 दिन की अधिकतम PL संचय सीमा तथा 15-दिवसीय PL समर्पण कटौती स्वतः समायोजित होती है।',
    ],
    workedNoteEn: 'Vacation Department teachers credit 15 PL per calendar year (credited on 1st July/session rules) while Principals/Ministerial non-vacation staff earn 30 PL (15 on Jan 1 + 15 on Jul 1).',
    workedNoteHi: 'वेकेशन विभाग शिक्षकों को 15 PL प्रतिवर्ष तथा नॉन-वेकेशन स्टाफ (मंत्रालयिक/कार्यालय) को 30 PL (15 जनवरी + 15 जुलाई) देय होते हैं।',
    faqs: [
      {
        question: {
          en: 'Can Casual Leave (CL) be combined with Privilege Leave (PL) or Medical Leave in Rajasthan?',
          hi: 'क्या राजस्थान में आकस्मिक अवकाश (CL) को उपार्जित अवकाश (PL) या चिकित्सा अवकाश के साथ जोड़ा जा सकता है?',
        },
        answer: {
          en: 'No. Under RSR Appendix-I, Casual Leave is not a recognized leave on the leave account and cannot be combined with PL, HPL, Commuted Leave, or CCL—though Gazetted holidays/Sundays may be prefixed or suffixed.',
          hi: 'नहीं। RSR परिशिष्ट-I के अनुसार CL को PL, HPL, परिवर्तित अवकाश या CCL के साथ संयुक्त नहीं किया जा सकता, यद्यपि राजपत्रित अवकाश/रविवार पूर्व या पश्चात जोड़े जा सकते हैं।',
        },
      },
      {
        question: {
          en: 'What is the maximum Privilege Leave (PL) encashment allowed on retirement under RSR?',
          hi: 'RSR के तहत सेवानिवृत्ति पर अधिकतम कितने दिनों के उपार्जित अवकाश (PL) का नकदीकरण मिलता है?',
        },
        answer: {
          en: 'On superannuation retirement, Rajasthan employees can encash up to 300 days of accumulated Privilege Leave calculated on Last Basic Pay + Dearness Allowance (DA) at the time of retirement.',
          hi: 'अधिवार्षिकी सेवानिवृत्ति पर कर्मचारी अधिकतम 300 दिवस के संचित उपार्जित अवकाश (PL) का अंतिम मूल वेतन + DA पर नकदीकरण प्राप्त कर सकते हैं।',
        },
      },
    ],
  },

  'shala-darpan-sso-photo-signature-resizer': {
    departmentRef: {
      en: 'ShalaDarpan, SSO Rajasthan & RPSC/RBSE Portal — Photo & Signature KB Compressor',
      hi: 'शाला दर्पण, SSO राजस्थान व RPSC/RBSE पोर्टल — फ़ोटो एवं हस्ताक्षर KB रीसाइज़र',
    },
    overviewEn: [
      'Resize and compress student, teacher, and exam-form passport photographs (20 KB – 50 KB, 200×230 px) and digital signatures (10 KB – 20 KB, 140×60 px) to exact ShalaDarpan, SSO Rajasthan, RBSE Board, and RPSC upload specifications.',
      'Executes 100% locally in your browser with iterative JPEG quality tuning so student and teacher photos are never uploaded to external cloud servers.',
    ],
    overviewHi: [
      'शाला दर्पण, SSO राजस्थान, RBSE बोर्ड एवं RPSC फॉर्म हेतु विद्यार्थी/शिक्षक पासपोर्ट फ़ोटो (20–50 KB, 200×230 px) व हस्ताक्षर (10–20 KB, 140×60 px) को सटीक आकार में तुरंत कंप्रेस करें।',
      'पूरी प्रक्रिया 100% ब्राउज़र में लोकल चलती है—किसी भी विद्यार्थी या शिक्षक का फ़ोटो सर्वर पर अपलोड नहीं होता।',
    ],
    workedNoteEn: 'Use a plain white or light background and crop tightly around head-and-shoulders before resizing to 200×230 px so facial features stay sharp under 50 KB.',
    workedNoteHi: '50 KB से कम आकार में भी चेहरा स्पष्ट रखने के लिए सादे हल्के बैकग्राउंड वाली फ़ोटो को 200×230 px में क्रॉप कर रीसाइज़ करें।',
    faqs: [
      {
        question: {
          en: 'What exact photo and signature file sizes are required by ShalaDarpan and RBSE Board forms?',
          hi: 'शाला दर्पण व RBSE बोर्ड फॉर्म के लिए फ़ोटो और हस्ताक्षर का सटीक आकार कितना होना चाहिए?',
        },
        answer: {
          en: 'ShalaDarpan and RBSE forms typically require JPEG photographs between 20 KB and 50 KB (200×230 px) and clean black/blue-ink signatures between 10 KB and 20 KB (140×60 px).',
          hi: 'शाला दर्पण व RBSE फॉर्म में सामान्यतः 20 से 50 KB (200×230 px) की JPEG फ़ोटो तथा 10 से 20 KB (140×60 px) के स्पष्ट हस्ताक्षर मांगे जाते हैं।',
        },
      },
      {
        question: {
          en: 'Does this photo resizer upload student images to any server?',
          hi: 'क्या यह फ़ोटो रीसाइज़र विद्यार्थियों के फ़ोटो किसी सर्वर पर अपलोड करता है?',
        },
        answer: {
          en: 'Never. Image cropping, pixel resizing, and KB compression run entirely inside your browser via HTML5 Canvas, ensuring full student data privacy.',
          hi: 'बिल्कुल नहीं। इमेज क्रॉपिंग, पिक्सल रीसाइज़िंग व KB कंप्रेशन पूरी तरह आपके ब्राउज़र के HTML5 Canvas में लोकल होता है।',
        },
      },
    ],
  },

  'form-10e-income-tax-relief-section-89-1': {
    departmentRef: {
      en: 'Income Tax Act Section 89(1) & Rule 21A — Form 10E Salary Arrear Tax Relief Calculator',
      hi: 'आयकर अधिनियम धारा 89(1) व नियम 21A — फॉर्म 10E वेतन एरियर कर राहत कैलकुलेटर',
    },
    overviewEn: [
      'Calculate exact Section 89(1) Income Tax Relief (Rule 21A Annexure-I) when multi-year Rajasthan DA arrears, MACP fixation arrears, or promotion arrears received in FY 2026–27 push your annual income into a higher tax bracket.',
      'Spreads past-year arrears back into their original financial years to compute Table-A (Tax in Receipt Year with vs without arrears) minus Table-B (Incremental tax in original years) ready for Income Tax Portal Form 10E filing.',
    ],
    overviewHi: [
      'यदि FY 2026–27 में प्राप्त बहु-वर्षीय राजस्थान DA एरियर, MACP या पदोन्नति एरियर से आपका आयकर स्लैब बढ़ गया है, तो धारा 89(1) (नियम 21A अनुलग्नक-I) व फॉर्म 10E के तहत सटीक कर राहत की गणना करें।',
      'यह कैलकुलेटर एरियर को मूल वित्तीय वर्षों में बाँटकर टेबल-A बनाम टेबल-B का अंतर निकालता है।',
    ],
    workedNoteEn: 'Form 10E MUST be submitted online on incometax.gov.in BEFORE filing your ITR; otherwise CPC Bengaluru disallows the Section 89(1) relief claim.',
    workedNoteHi: 'ITR दाखिल करने से पहले incometax.gov.in पर ऑनलाइन फॉर्म 10E सबमिट करना अनिवार्य है, अन्यथा CPC द्वारा धारा 89(1) की छूट अस्वीकार कर दी जाती है।',
    faqs: [
      {
        question: {
          en: 'Is Section 89(1) Form 10E relief available under the New Tax Regime as well?',
          hi: 'क्या धारा 89(1) फॉर्म 10E की कर राहत नई कर व्यवस्था (New Tax Regime) में भी मिलती है?',
        },
        answer: {
          en: 'Yes. Section 89(1) arrear tax relief is allowed under both the Old Tax Regime and the New Tax Regime (Section 115BAC), provided you file Form 10E electronically before submitting your ITR.',
          hi: 'हाँ। धारा 89(1) की एरियर कर राहत पुरानी और नई दोनों कर व्यवस्थाओं में उपलब्ध है, बशर्ते ITR से पहले ऑनलाइन फॉर्म 10E दाखिल किया गया हो।',
        },
      },
      {
        question: {
          en: 'Can DDOs directly grant Section 89(1) relief while deducting monthly TDS on IFMS 3.0?',
          hi: 'क्या डीडीओ IFMS 3.0 पर मासिक TDS काटते समय सीधे धारा 89(1) की राहत दे सकते हैं?',
        },
        answer: {
          en: 'Yes. Under Section 192(2A), a government employee can submit a Form 10E computation statement to their DDO to adjust TDS at source, and must still e-file Form 10E on the Income Tax portal before ITR filing.',
          hi: 'हाँ। धारा 192(2A) के तहत सरकारी कर्मचारी डीडीओ को फॉर्म 10E विवरण देकर TDS समायोजन करवा सकते हैं, तथापि ITR से पूर्व पोर्टल पर ऑनलाइन फॉर्म 10E भरना आवश्यक रहता है।',
        },
      },
    ],
  },

  'ga-55-income-tax-calculator-old-vs-new-regime': {
    departmentRef: {
      en: 'Finance Act FY 2026–27 (AY 2027–28) — Old vs New Tax Regime Side-by-Side Optimizer',
      hi: 'वित्त अधिनियम FY 2026–27 (AY 2027–28) — पुरानी बनाम नई कर व्यवस्था तुलना कैलकुलेटर',
    },
    overviewEn: [
      'Compare Rajasthan teacher tax liability side-by-side under the FY 2026–27 New Tax Regime (₹75,000 standard deduction + full Section 87A rebate up to ₹12L taxable income) versus the Old Tax Regime (₹50,000 std ded + 80C ₹1.5L + 80D + HRA + 24b home loan interest).',
      'Instantly reveals the exact break-even deduction threshold where the Old Regime beats the New Regime and prints a DDO TDS declaration sheet for IFMS 3.0.',
    ],
    overviewHi: [
      'FY 2026–27 हेतु नई कर व्यवस्था (₹75,000 मानक कटौती + ₹12 लाख तक धारा 87A पूर्ण छूट) बनाम पुरानी कर व्यवस्था (₹50,000 मानक कटौती + 80C + 80D + HRA + 24b होम लोन) की सीधी तुलना करें।',
      'तुरंत जानें कि किस कटौती सीमा पर पुरानी व्यवस्था लाभदायक है और IFMS 3.0 हेतु TDS घोषणा-पत्र प्रिंट करें।',
    ],
    workedNoteEn: 'For most Rajasthan teachers earning up to ₹12.75 lakh gross salary, the FY 2026–27 New Tax Regime results in ₹0 income tax with zero investment proof required.',
    workedNoteHi: '₹12.75 लाख तक सकल वार्षिक वेतन वाले अधिकांश राजस्थान शिक्षकों के लिए FY 2026–27 की नई कर व्यवस्था में बिना किसी निवेश प्रमाण के आयकर शून्य (₹0) रहता है।',
    faqs: [
      {
        question: {
          en: 'At what deduction level does the Old Regime beat the FY 2026–27 New Tax Regime?',
          hi: 'कितनी कुल कटौती होने पर पुरानी कर व्यवस्था FY 2026–27 की नई कर व्यवस्था से बेहतर होती है?',
        },
        answer: {
          en: 'Because the New Regime gives ₹0 tax up to ₹12.75L gross (₹12L taxable after ₹75k standard deduction), the Old Regime generally saves tax only when gross salary exceeds ₹13L–₹14L AND combined 80C + 80D + HRA + Section 24b home-loan exemptions exceed ₹4.5L–₹5.5L.',
          hi: 'नई व्यवस्था में ₹12.75 लाख सकल आय तक कर शून्य होने के कारण पुरानी व्यवस्था तभी लाभदायक होती है जब सकल आय ₹13–14 लाख से अधिक हो तथा 80C, 80D, HRA व होम लोन की कुल छूट ₹4.5–5.5 लाख से अधिक बने।',
        },
      },
      {
        question: {
          en: 'Can a salaried teacher switch between New and Old Regime every financial year?',
          hi: 'क्या वेतनभोगी शिक्षक प्रत्येक वित्तीय वर्ष में नई और पुरानी कर व्यवस्था के बीच चयन बदल सकते हैं?',
        },
        answer: {
          en: 'Yes. Salaried individuals with no business or profession income can choose either the New or Old Tax Regime afresh every year at the time of filing their ITR on or before the due date.',
          hi: 'हाँ। बिना व्यवसाय आय वाले वेतनभोगी कर्मचारी प्रत्येक वित्तीय वर्ष में नियत तिथि तक ITR दाखिल करते समय नई या पुरानी व्यवस्था का चयन स्वतंत्रतापूर्वक बदल सकते हैं।',
        },
      },
    ],
  },
};
