import type { BilingualText } from '../types/portal';

export interface UniqueOfficialFormSeo {
  seoTitleEn?: string;
  seoDescEn?: string;
  seoDescHi?: string;
  departmentRefEn: string;
  departmentRefHi: string;
  overviewEn: string[];
  overviewHi: string[];
  steps: Array<{ heading: BilingualText; body: BilingualText }>;
  rulesEn: string[];
  rulesHi: string[];
  faqs: Array<{ question: BilingualText; answer: BilingualText }>;
  /** Extra targeted high-intent search queries for JSON-LD & meta keywords */
  keywords: string[];
}

/**
 * Distinct, rule-specific SEO copy for all 19 official Rajasthan form makers.
 * Eliminates cross-page template boilerplate so each form ranks independently
 * on long-tail DDO, teacher, and treasury searches.
 */
export const UNIQUE_OFFICIAL_FORM_SEO: Record<string, UniqueOfficialFormSeo> = {
  'form-pl-retirement': {
    seoTitleEn: 'Retirement PL Encashment Order (300 Days) | ShalaSahayak',
    departmentRefEn: 'Rajasthan Service Rules Rule 244(1) · Major Head 2071-01-115 · Pension Cash Equivalent',
    departmentRefHi: 'राजस्थान सेवा नियम 244(1) · लेखा शीर्ष 2071-01-115 · सेवानिवृत्ति उपार्जित अवकाश नकदीकरण',
    overviewEn: [
      'When a Rajasthan government employee superannuates at age 60, unutilized Privilege Leave (PL) standing to their credit—capped strictly at 300 days—is encashed as a lump-sum payment equal to (Basic Pay + DA on retirement date) ÷ 30 × eligible days. Treasuries reject files lacking a properly cited RSR 244(1) sanction order mentioning the retirement notification, exact PL balance from the service book, and Head 2071-01-115.',
      'This generator computes the exact encashment value, prints the complete sanction preamble with debit head classification, and formats the endorsement lines for Treasury, Pension Department (PPO), and the retiree’s personal file.',
    ],
    overviewHi: [
      'सेवानिवृत्ति के समय राज्य कर्मचारी के सेवा पंजिका खाते में शेष अधिकतम 300 दिवस उपार्जित अवकाश (PL) का नकदीकरण (मूल वेतन + DA) ÷ 30 × दिवस सूत्र से किया जाता है। कोषागार भुगतान के लिए नियम 244(1) एवं बजट शीर्ष 2071-01-115 सहित स्पष्ट स्वीकृति आदेश आवश्यक होता है।',
      'यह टूल सटीक नकद राशि की गणना कर कोषागार, पेंशन विभाग और कार्मिक प्रति सहित हस्ताक्षर-योग्य A4 आदेश तैयार करता है।',
    ],
    steps: [
      {
        heading: { en: 'Verify Service Book PL Credit (Max 300 Days)', hi: 'सेवा पंजिका से PL शेष सत्यापित करें (अधिकतम 300)' },
        body: {
          en: 'Reconcile the half-yearly 15+15 PL credit ledger for vacation staff (teachers) or 15+15 non-vacation accrual, deducting any surrendered or availed PL prior to superannuation.',
          hi: 'वेकेशन स्टाफ (शिक्षक) व नॉन-वेकेशन कार्मिकों के अर्द्धवार्षिक PL खाते से पूर्व में समर्पित या उपभोग किए गए अवकाश घटाकर अंतिम शेष तय करें।',
        },
      },
      {
        heading: { en: 'Enter Last Drawn Basic Pay & Prevailing DA %', hi: 'अंतिम मूल वेतन व प्रभावी DA % दर्ज करें' },
        body: {
          en: 'Apply the exact Basic Pay and Rajasthan FD Dearness Allowance rate effective on the afternoon of retirement; HRA and CCA are excluded from cash equivalent math.',
          hi: 'सेवानिवृत्ति तिथि पर देय मूल वेतन व DA प्रतिशत भरें; इसमें HRA या अन्य भत्ते शामिल नहीं होते।',
        },
      },
      {
        heading: { en: 'Attach Service Verification & Forward to Treasury', hi: 'सेवा सत्यापन संलग्न कर कोषागार भेजें' },
        body: {
          en: 'Print three copies, record the order number inside the employee Service Book, and submit alongside the superannuation relieving order.',
          hi: 'आदेश की तीन प्रतियाँ निकालें, सेवा पंजिका में इंद्राज करें और कार्यमुक्ति आदेश सहित कोषागार प्रस्तुत करें।',
        },
      },
    ],
    rulesEn: [
      'Cash equivalent under RSR Rule 244(1) includes Basic Pay + Dearness Allowance only; HRA is never payable on PL encashment.',
      'Maximum ceiling across the entire career (including previously surrendered PL) is 300 days at retirement.',
    ],
    rulesHi: [
      'नियम 244(1) के अनुसार PL नकदीकरण केवल मूल वेतन + DA पर देय होता है (HRA देय नहीं)।',
      'सेवानिवृत्ति पर अधिकतम 300 दिवस उपार्जित अवकाश नकदीकरण की वैधानिक सीमा है।',
    ],
    faqs: [
      {
        question: { en: 'Is HRA counted in Rajasthan 300-day retirement PL encashment?', hi: 'क्या सेवानिवृत्ति PL नकदीकरण में HRA जोड़ा जाता है?' },
        answer: {
          en: 'No. The formula uses only (Basic Pay + prevailing DA) divided by 30 multiplied by eligible PL days (up to 300).',
          hi: 'नहीं। गणना केवल (मूल वेतन + DA) ÷ 30 × पात्र दिवस (अधिकतम 300) से की जाती है।',
        },
      },
      {
        question: { en: 'Which budget head is used for retirement PL encashment bills?', hi: 'सेवानिवृत्ति PL नकदीकरण बिल किस लेखा शीर्ष में बनता है?' },
        answer: {
          en: 'Retirement leave encashment debits to Major Head 2071-01-115 (Leave Encashment Benefits) under standard Rajasthan treasury rules.',
          hi: 'सेवानिवृत्ति अवकाश नकदीकरण लेखा शीर्ष 2071-01-115 के अंतर्गत कोषागार से आहरित होता है।',
        },
      },
    ],
    keywords: ['300 days pl encashment order rajasthan', 'rsr 244 retirement leave encashment formula', 'head 2071-01-115 pl bill', 'pl encashment order pdf hindi'],
  },

  'form-pl-surrender': {
    seoTitleEn: '15-Day PL Surrender Order Maker (RSR 91-A) | ShalaSahayak',
    departmentRefEn: 'RSR Rule 91-A / Finance Dept Block Year Surrender Rules · 15 Days Annual PL',
    departmentRefHi: 'राजस्थान सेवा नियम 91-क / वित्त विभाग वार्षिक 15 दिवस उपार्जित अवकाश समर्पण',
    overviewEn: [
      'Every financial year, Rajasthan state employees who hold a sufficient Privilege Leave balance may surrender 15 days of PL in exchange for cash equal to (Basic Pay + DA) ÷ 30 × 15. Unlike retirement encashment, the annual surrender order is issued by the DDO or Principal after verifying that no surrender was already drawn during the same financial year.',
      'This tool produces the standard Hindi surrender sanction order listing employee ID, pay level, Basic Pay, active DA%, 15-day net cash value, and service-book debit attestation block.',
    ],
    overviewHi: [
      'प्रत्येक वित्तीय वर्ष में पर्याप्त उपार्जित अवकाश (PL) शेष होने पर राज्य कर्मचारी 15 दिवस PL का समर्पण कर नकद राशि प्राप्त कर सकते हैं। इसकी गणना (मूल वेतन + DA) ÷ 30 × 15 से की जाती है।',
      'यह जनरेटर एम्प्लॉयी आईडी, पे-लेवल, वर्तमान DA %, कुल देय राशि और सेवा पंजिका कटौती प्रमाणन सहित शुद्ध हिंदी स्वीकृति आदेश बनाता है।',
    ],
    steps: [
      {
        heading: { en: 'Check Minimum Balance Before Surrender', hi: 'समर्पण से पूर्व न्यूनतम PL शेष जाँचें' },
        body: {
          en: 'Ensure the staff member has at least 15 days available in the Service Book after accounting for approved leave spells in the current financial year.',
          hi: 'सुनिश्चित करें कि चालू वर्ष के स्वीकृत अवकाश घटाने के बाद सेवा पंजिका में कम से कम 15 दिवस PL शेष उपलब्ध हो।',
        },
      },
      {
        heading: { en: 'Select Block Financial Year & DA Percentage', hi: 'वित्तीय वर्ष एवं लागू DA प्रतिशत चुनें' },
        body: {
          en: 'Choose the exact month/year when the employee applies; IFMS 3.0 calculates cash equivalent using the DA rate effective on the date of surrender application.',
          hi: 'आवेदन की तिथि पर प्रभावी DA प्रतिशत चुनें; IFMS 3.0 उसी दर पर समर्पण राशि की गणना करता है।',
        },
      },
      {
        heading: { en: 'Record Debit in Service Book & Run Bill', hi: 'सेवा पंजिका में कटौती दर्ज कर बिल बनाएँ' },
        body: {
          en: 'Deduct 15 days inside the PL account sheet with the sanction order reference number before forwarding the Surrender bill to the Treasury.',
          hi: 'आदेश क्रमांक सहित सेवा पंजिका से 15 दिवस घटाकर ही कोषागार में बिल अग्रेषित करें।',
        },
      },
    ],
    rulesEn: [
      'PL Surrender is permitted once per financial year for up to 15 days—two claims cannot fall in the same FY block.',
      'Surrender payment is taxable as salary income under Income Tax rules for the year of receipt.',
    ],
    rulesHi: [
      'एक वित्तीय वर्ष में केवल एक बार अधिकतम 15 दिवस PL समर्पण अनुमत है।',
      'PL समर्पण से प्राप्त राशि उस वित्तीय वर्ष में आयकर योग्य वेतन आय मानी जाती है।',
    ],
    faqs: [
      {
        question: { en: 'How is 15-day PL surrender amount calculated in Rajasthan?', hi: 'राजस्थान में 15 दिवस PL समर्पण राशि कैसे निकाली जाती है?' },
        answer: {
          en: 'Multiply (Basic Pay + prevailing DA) by 15 and divide by 30 (effectively half of Basic + DA). For Basic ₹38,000 and 63% DA, 15-day surrender equals ₹30,970.',
          hi: '(मूल वेतन + लागू DA) × 15 ÷ 30 सूत्र से गणना होती है। उदाहरणार्थ ₹38,000 मूल वेतन व 63% DA पर राशि ₹30,970 होती है।',
        },
      },
    ],
    keywords: ['15 day pl surrender order rajasthan pdf', 'pl surrender calculator formula rajasthan', 'surrender leave sanction format hindi', 'rsr 91a pl surrender bill'],
  },

  'form-surrender-arrear': {
    seoTitleEn: 'Surrender Leave Arrear Difference Sheet | ShalaSahayak',
    departmentRefEn: 'Due–Drawn Surrender DA / Basic Revision Arrear Schedule · IFMS 3.0 Supporting Sheet',
    departmentRefHi: 'समर्पण अवकाश DA/मूल वेतन अंतर एरियर प्रपत्र · IFMS 3.0 बिल संलग्नक',
    overviewEn: [
      'Whenever Rajasthan Finance Department hikes DA retrospectively or a teacher receives a back-dated pay fixation/MACP revision, any 15-day PL Surrender already drawn in that period becomes underpaid. Treasuries require a crisp Due–Drawn Difference Sheet separating what was previously paid versus the revised entitlement before passing the differential arrear bill.',
      'Enter the original surrendered Basic Pay and old DA%, then the revised Basic Pay and new DA%—the sheet auto-computes the exact rupee difference for multi-employee batches.',
    ],
    overviewHi: [
      'जब राज्य सरकार पूर्व तिथि से DA बढ़ाती है या किसी कार्मिक का वेतन निर्धारण/MACP पूर्व तिथि से संशोधित होता है, तो पहले लिए गए 15 दिवस PL समर्पण की अंतर राशि (Due vs Drawn) बनानी पड़ती है।',
      'पुराना मूल वेतन व DA % तथा नया मूल वेतन व DA % भरने पर यह शीट सटीक अंतर राशि और हस्ताक्षर-योग्य PDF तैयार करती है।',
    ],
    steps: [
      {
        heading: { en: 'Enter Already-Drawn Surrender Parameters', hi: 'पूर्व आहरित समर्पण विवरण भरें' },
        body: {
          en: 'Pull the exact TV number, drawal month, Basic Pay, and DA percentage from the previous IFMS 3.0 / PayManager surrender bill.',
          hi: 'पिछले IFMS 3.0 / पे-मैनेजर समर्पण बिल से टीवी क्रमांक, माह, मूल वेतन व पुरानी DA दर दर्ज करें।',
        },
      },
      {
        heading: { en: 'Input Revised Basic or Retrospective DA %', hi: 'संशोधित मूल वेतन या नई DA दर भरें' },
        body: {
          en: 'Key in the enhanced DA rate (e.g. 60% to 63%) or revised MACP Basic Pay to expose the net balance payable per staff member.',
          hi: 'बढ़ी हुई DA दर (जैसे 60% से 63%) या संशोधित मूल वेतन भरकर देय अंतर राशि जाँचें।',
        },
      },
    ],
    rulesEn: [
      'Rounding follows nearest rupee per employee under standard Rajasthan Treasury accounting norms.',
      'Attach a copy of the original surrender sanction order and the revised FD DA/fixation order with the differential bill.',
    ],
    rulesHi: [
      'प्रत्येक कार्मिक की अंतर राशि निकटतम रुपये में पूर्णांकित की जाती है।',
      'अंतर बिल के साथ मूल समर्पण आदेश व संशोधित DA/वेतन आदेश की प्रति संलग्न करें।',
    ],
    faqs: [
      {
        question: { en: 'When does a teacher become eligible for PL surrender difference arrear?', hi: 'शिक्षक PL समर्पण अंतर एरियर के लिए कब पात्र होता है?' },
        answer: {
          en: 'Whenever the surrender bill was drawn at an older DA percentage or lower Basic Pay before a retrospective FD DA hike or MACP/promotion fixation order took effect for that date.',
          hi: 'जब पूर्व तिथि से प्रभावी DA वृद्धि या वेतन निर्धारण/MACP आदेश जारी होने से पहले ही समर्पण राशि कम दर पर आहरित हो चुकी हो।',
        },
      },
    ],
    keywords: ['pl surrender da arrear difference sheet', 'surrender due drawn calculator rajasthan', 'surrender difference bill format pdf'],
  },

  'form-acp-macp-fixation': {
    seoTitleEn: 'ACP / MACP Pay Fixation Order Maker PDF | ShalaSahayak',
    departmentRefEn: 'RCS (Revised Pay) Rules 2017 · FD Notification dt. 30.10.2017 & 09.12.2017 / MACP 06.10.2023',
    departmentRefHi: 'आरसीएस (पुनरीक्षित वेतन) नियम 2017 · वित्त विभाग ACP/MACP वेतन निर्धारण आदेश',
    overviewEn: [
      'After the District Education Officer (DEO) or Joint Director sanctions a 9, 18, or 27-year ACP/MACP upgradation, the school Principal or PEEO must issue a formal Pay Fixation Office Order showing the pre-fixation Pay Level and Cell, notional increment jump inside the existing level, and final fitted cell in the upgraded Pay Matrix Level.',
      'This tool maps directly onto the official RPS-2017 matrix, handles Option-I (from sanction date) versus Option-II (from next 1st July increment), and prints a clean 7-column Hindi office order ready for service-book pasting.',
    ],
    overviewHi: [
      'जिला शिक्षा अधिकारी (DEO) या संयुक्त निदेशक से 9, 18 या 27 वर्षीय ACP/MACP स्वीकृति मिलने के पश्चात विद्यालय/पीईईओ स्तर पर पे-मैट्रिक्स में अंतिम वेतन निर्धारण का कार्यालय आदेश जारी करना होता है।',
      'यह टूल RPS-2017 पे-मैट्रिक्स से स्वतः पूर्व सेल, एक नोशनल इंक्रीमेंट एवं नए लेवल का समकक्ष/अगला सेल निकालकर 7-कॉलम हिंदी आदेश प्रिंट करता है।',
    ],
    steps: [
      {
        heading: { en: 'Pick Existing Pay Level & Pre-MACP Cell', hi: 'वर्तमान पे-लेवल व पूर्व मूल वेतन चुनें' },
        body: {
          en: 'Match the employee’s basic pay cell on the date of 9/18/27-year completion against the RPS-2017 matrix table.',
          hi: '9/18/27 वर्ष पूर्ण होने की तिथि पर कार्मिक का मूल वेतन RPS-2017 तालिका से मिलाएँ।',
        },
      },
      {
        heading: { en: 'Choose Option-I or Option-II Date', hi: 'ऑप्शन-I या ऑप्शन-II की तिथि तय करें' },
        body: {
          en: 'Verify whether immediate fixation or waiting for the 1st July annual increment yields higher cumulative pay over the next 12 months.',
          hi: 'जाँचें कि तत्काल निर्धारण या आगामी 1 जुलाई की वेतन वृद्धि उपरांत निर्धारण अधिक लाभप्रद है।',
        },
      },
    ],
    rulesEn: [
      'One increment cell jump is granted inside the current level before locating the equal or immediately higher cell in the promotional/MACP level.',
      'Post-audit objections are avoided by entering the DEO sanction order number, date, and DNI (Date of Next Increment) accurately.',
    ],
    rulesHi: [
      'उच्च लेवल में निर्धारण से पूर्व वर्तमान लेवल में एक वेतन वृद्धि (नोशनल) जोड़ी जाती है और फिर नए लेवल में समान या अगला उच्च सेल तय होता है।',
      'आदेश में DEO स्वीकृति क्रमांक, दिनांक व आगामी वेतन वृद्धि तिथि (DNI) स्पष्ट दर्ज करें।',
    ],
    faqs: [
      {
        question: { en: 'What is the difference between ACP and MACP pay fixation orders in Rajasthan?', hi: 'राजस्थान में ACP व MACP वेतन निर्धारण आदेश में क्या अंतर है?' },
        answer: {
          en: 'Old ACP placed employees into the next Grade Pay slab (unless promotional hierarchy matched), whereas MACP under the 06.10.2023 notification maps directly to the next promotional post Pay Level on the RPS-2017 matrix with one notional cell jump.',
          hi: 'पूर्व ACP में निर्धारित अगले पे-लेवल में लाभ मिलता था, जबकि 06.10.2023 अधिसूचना अंतर्गत MACP में पदोन्नति पद के पे-मैट्रिक्स लेवल में एक नोशनल इंक्रीमेंट सहित निर्धारण किया जाता है।',
        },
      },
    ],
    keywords: ['acp macp pay fixation order format rajasthan', 'macp office order pdf hindi', 'rps 2017 pay fitting order generator', '9 18 27 fixation order template'],
  },

  'form-hindi-increment': {
    seoTitleEn: '1st July Hindi Annual Increment Order | ShalaSahayak',
    departmentRefEn: 'FD F.15(1)FD(Rules)/2017 · Annual 1st July Increment Order (वार्षिक वेतन वृद्धि)',
    departmentRefHi: 'वित्त विभाग F.15(1)FD(Rules)/2017 · 01 जुलाई सामयिक/वार्षिक वेतन वृद्धि आदेश',
    overviewEn: [
      'Every July, Rajasthan government schools and PEEOs issue a consolidated Annual Increment Order (सामयिक वेतन वृद्धि आदेश) advancing eligible regular employees by one vertical cell inside their RPS-2017 Pay Matrix Level. Any staff member who completed 6 months of qualifying service since confirmation or prior fixation without pending EOL/suspension appears on this 9-column Hindi statement.',
      'Auto-advance an entire staff roster simultaneously, flag probation trainees or EOL postponements, and export both signed A4 PDF and editable Excel sheets matching treasury records.',
    ],
    overviewHi: [
      'प्रत्येक वर्ष 1 जुलाई को राजस्थान के विद्यालयों व पीईईओ कार्यालयों द्वारा नियमित कार्मिकों को RPS-2017 पे-मैट्रिक्स में अगला उच्च सेल प्रदान करने हेतु सामयिक/वार्षिक वेतन वृद्धि आदेश जारी किया जाता है।',
      'इस टूल से पूरे स्टाफ की एक साथ गणना कर PDF व Excel आदेश तुरंत तैयार किए जा सकते हैं।',
    ],
    steps: [
      {
        heading: { en: 'Exclude Probationers & Track EOL Days', hi: 'प्रोबेशन व EOL दिनों की जाँच करें' },
        body: {
          en: 'Employees on 2-year fixed probation remuneration do not receive July increments; non-qualifying EOL pushes the increment date forward accordingly.',
          hi: '2 वर्षीय परिवीक्षाधीन कार्मिकों को वार्षिक वृद्धि देय नहीं होती; अवैतनिक अवकाश (EOL) होने पर तिथि आगे खिसक जाती है।',
        },
      },
      {
        heading: { en: 'Advance Pay Cell & Verify Matrix Level', hi: 'अगला पे-सेल व लेवल मिलान करें' },
        body: {
          en: 'Cross-check pre-July and post-July Basic Pay amounts against IFMS 3.0 salary profiles before finalizing the July payroll bill.',
          hi: 'जुलाई वेतन बिल से पूर्व पूर्ववर्ती व नवीन मूल वेतन का मिलान IFMS 3.0 प्रोफ़ाइल से करें।',
        },
      },
    ],
    rulesEn: [
      'Under Rajasthan RPS-2017, the sole statutory annual increment date for regular staff is 1st July (minimum 6 months qualifying service required).',
      'Verify no penalty withholding future increments (Censure vs Stoppage of Grade Increment) is active in the employee service book.',
    ],
    rulesHi: [
      'RPS-2017 के अनुसार नियमित कार्मिकों की एकमात्र वार्षिक वेतन वृद्धि तिथि 1 जुलाई है (न्यूनतम 6 माह अर्हक सेवा अनिवार्य)।',
      'आदेश से पहले सेवा पंजिका में किसी दंड/वेतन वृद्धि रोक की प्रविष्टि जाँच लें।',
    ],
    faqs: [
      {
        question: { en: 'Who gets excluded from the 1st July annual increment order?', hi: '1 जुलाई की वार्षिक वेतन वृद्धि सूची से कौन बाहर रहता है?' },
        answer: {
          en: 'Probation trainees on fixed pay, staff completing fewer than 6 months of qualifying service before 1 July, or employees undergoing stoppage of annual increment.',
          hi: 'फिक्स वेतन वाले प्रोबेशन कार्मिक, 1 जुलाई से पूर्व 6 माह से कम अर्हक सेवा वाले कर्मी, या जिन पर वेतन वृद्धि रोक दंड प्रभावी हो।',
        },
      },
    ],
    keywords: ['varshik vetan vriddhi order 1 july rajasthan', 'hindi annual increment order pdf', 'samayik vetan vriddhi aadesh format', 'july increment excel format rajasthan'],
  },

  'form-hra-sanction': {
    seoTitleEn: 'HRA Sanction Order Maker (10% / 20%) | ShalaSahayak',
    departmentRefEn: 'Rajasthan FD HRA Rules · Y-Class 20% & Z-Class 10% (Post-50% DA Slab)',
    departmentRefHi: 'राजस्थान वित्त विभाग मकान किराया भत्ता (HRA) नियम · Y-श्रेणी 20% व Z-श्रेणी 10%',
    overviewEn: [
      'Upon confirmation after probation, transfer between rural and municipal postings, or spouse non-drawal verification, an employee requires a written House Rent Allowance (HRA) Sanction Order issued by the Head of Office before the DDO updates allowance heads inside IFMS 3.0. With Rajasthan DA above 50%, Y-class cities (Jaipur, Jodhpur, Ajmer, Bikaner, Kota) qualify for 20% HRA while Z-class cities and rural areas receive 10%.',
      'Generate crisp Hindi sanction orders recording headquarters location, government-quarter non-allotment confirmation, spouse HRA declaration, and effective drawal date.',
    ],
    overviewHi: [
      'प्रोबेशन स्थायीकरण, स्थानांतरण अथवा कार्यस्थल परिवर्तन के बाद IFMS 3.0 में मकान किराया भत्ता (HRA) जोड़ने के लिए कार्यालय अध्यक्ष का लिखित स्वीकृति आदेश आवश्यक होता है। DA 50% से अधिक होने पर Y-श्रेणी शहरों (जयपुर, जोधपुर, अजमेर, बीकानेर, कोटा) में 20% व शेष क्षेत्रों में 10% HRA देय है।',
      'यह जनरेटर मुख्यालय, राजकीय आवास अन-आवंटन प्रमाण और प्रभावी तिथि सहित हिंदी आदेश तैयार करता है।',
    ],
    steps: [
      {
        heading: { en: 'Classify Posting City (Y-20% vs Z-10%)', hi: 'पदस्थापन शहर श्रेणी चुनें (20% या 10%)' },
        body: {
          en: 'Select the official municipal classification matching the school’s posting location—rural Gram Panchayat schools always carry 10% HRA.',
          hi: 'विद्यालय के स्थान अनुसार सही श्रेणी चुनें; ग्रामीण व Z-श्रेणी क्षेत्रों में 10% HRA लागू है।',
        },
      },
      {
        heading: { en: 'Confirm Non-Allotment of Govt Quarters', hi: 'सरकारी आवास अन-आवंटन की पुष्टि करें' },
        body: {
          en: 'Employees occupying official government quarters cannot claim HRA; attach the spouse declaration if both partners serve in government departments.',
          hi: 'राजकीय आवास में रहने वाले कर्मी HRA पात्र नहीं हैं; दंपति सेवा में होने पर घोषणा-पत्र संलग्न करें।',
        },
      },
    ],
    rulesEn: [
      'Current Rajasthan HRA rates stand at 20% (Y-Class) and 10% (Z-Class / Rural) because DA exceeds 50% of Basic Pay.',
      'Probation trainees receiving fixed remuneration are not eligible for HRA until formal confirmation.',
    ],
    rulesHi: [
      'DA 50% से अधिक होने के कारण वर्तमान दरें Y-श्रेणी में 20% एवं Z-श्रेणी/ग्रामीण में 10% हैं।',
      'प्रोबेशन अवधि में फिक्स मानदेय पर HRA देय नहीं होता।',
    ],
    faqs: [
      {
        question: { en: 'What is the HRA rate in Jaipur, Jodhpur, Ajmer, Bikaner, Kota, and rural Rajasthan?', hi: 'जयपुर, जोधपुर, अजमेर, बीकानेर, कोटा व ग्रामीण राजस्थान में HRA दर क्या है?' },
        answer: {
          en: 'Jaipur, Jodhpur, Ajmer, Bikaner, and Kota (Y-Class) draw 20% of Basic Pay; Udaipur and all Z-Class towns/rural postings draw 10% of Basic Pay under the post-50% DA revision.',
          hi: 'जयपुर, जोधपुर, अजमेर, बीकानेर व कोटा में 20% तथा उदयपुर सहित अन्य Z-श्रेणी शहरों व ग्रामीण विद्यालयों में मूल वेतन का 10% HRA देय है।',
        },
      },
    ],
    keywords: ['hra sanction order format hindi pdf', 'rajasthan hra order 10 20 percent', 'jaipur jodhpur bikaner hra rate order', 'makan kiraya bhatta swikriti aadesh'],
  },

  'form-first-bill-checklist': {
    seoTitleEn: 'New Joinee First Salary Bill Checklist | ShalaSahayak',
    departmentRefEn: '24-Point Rajasthan DDO / Treasury Verification Checklist · Newly Appointed Staff',
    departmentRefHi: 'नव-नियुक्त कार्मिक प्रथम वेतन बिल · 24-बिंदु DDO एवं कोषागार चैकलिस्ट',
    overviewEn: [
      'Treasury objections on a newly appointed teacher’s first salary bill often delay pay by 1 to 3 months over small omissions: missing police verification memo, blank PRAN/GPF-2004 number, unlinked Jan Aadhaar on RGHS, or uncertified joining time. This interactive 24-point DDO checklist walks through every single mandatory document before forwarding the initial bill on IFMS 3.0.',
      'Tick off documents live in your browser, record pending remarks for the joining teacher, and export a clean signed verification sheet for the school dispatch file.',
    ],
    overviewHi: [
      'नव-नियुक्त शिक्षक के प्रथम वेतन बिल में छोटे दस्तावेज़ छूटने (जैसे पुलिस सत्यापन, GPF-2004/PRAN, RGHS मैपिंग, कार्यग्रहण समय) से कोषागार आपत्ति लग जाती है और वेतन अटक जाता है।',
      'यह 24-बिंदु इंटरैक्टिव चैकलिस्ट IFMS 3.0 बिल अग्रेषण से पहले सभी आवश्यक दस्तावेज़ों का क्रमबद्ध सत्यापन व PDF प्रिंट उपलब्ध कराती है।',
    ],
    steps: [
      {
        heading: { en: 'Confirm Appointment, Medical & Character Docs', hi: 'नियुक्ति, मेडिकल व चरित्र सत्यापन जाँचें' },
        body: {
          en: 'Verify DEO/RSMSSB appointment order, CMHO medical fitness certificate, police verification report, and two gazetted character testimonials.',
          hi: 'नियुक्ति आदेश, मुख्य चिकित्सा अधिकारी फिटनेस प्रमाण-पत्र, पुलिस चरित्र सत्यापन व दो चरित्र प्रमाण-पत्र जाँचें।',
        },
      },
      {
        heading: { en: 'Verify Employee ID, GPF-2004, RGHS & Bank IFSC', hi: 'एम्प्लॉयी ID, GPF-2004, RGHS व बैंक सत्यापन' },
        body: {
          en: 'Ensure SIPF Employee ID (RJ…), IFMS 3.0 Bank Account IFSC, Jan Aadhaar linkage, and probation fixed pay slab match the appointment letter.',
          hi: 'SIPF एम्प्लॉयी ID, IFMS 3.0 बैंक खाता, जन-आधार RGHS लिंकिंग व फिक्स मानदेय स्लैब का मिलान करें।',
        },
      },
    ],
    rulesEn: [
      'Under Rajasthan probation rules, new appointees receive fixed monthly pay with GPF-2004 and RGHS deductions; SI begins only after 2-year confirmation.',
      'Keep a physical duplicate set inside the school Service Book folder for future audit inspections.',
    ],
    rulesHi: [
      'नव-नियुक्त कार्मिक को प्रोबेशन में फिक्स मानदेय पर GPF-2004 व RGHS कटौती लागू होती है; SI स्थायीकरण उपरांत प्रारंभ होता है।',
      'भविष्य के ऑडिट हेतु एक सत्यापित सेट विद्यालय सेवा पंजिका फ़ाइल में सुरक्षित रखें।',
    ],
    faqs: [
      {
        question: { en: 'What is the most common reason Rajasthan Treasuries return a new joinee first bill?', hi: 'नव-नियुक्त कार्मिक का प्रथम वेतन बिल कोषागार से वापस आने का मुख्य कारण क्या है?' },
        answer: {
          en: 'Missing police verification clearance, unmatched bank name/IFSC, incomplete Employee ID creation on SIPF, or missing Children/Dowry/Smoking declarations required at joining.',
          hi: 'पुलिस सत्यापन का अभाव, बैंक खाता विवरण में त्रुटि, SIPF एम्प्लॉयी ID अपूर्ण होना, या कार्यग्रहण समय के अनिवार्य घोषणा-पत्र संलग्न न होना।',
        },
      },
    ],
    keywords: ['first salary bill checklist rajasthan ddo', 'new joinee teacher first bill documents ifms 3', 'pratham vetan bill checklist pdf hindi'],
  },

  'form-children-declaration': {
    seoTitleEn: 'Santan Ghoshna Patra Format PDF (2001/02) | ShalaSahayak',
    departmentRefEn: 'DOP Notification F.7(1)DOP/A-2/96(33/01) dt. 20.06.2001 · Two-Child Norm Declaration',
    departmentRefHi: 'कार्मिक विभाग अधिसूचना F.7(1)DOP/A-2/96(33/01) दिनांक 20.06.2001 · संतान संबंधी घोषणा-पत्र',
    overviewEn: [
      'Required during first joining, ACP/MACP fixation, DPC promotion, and annual verification files, the Rajasthan Children Declaration Form (संतान संबंधी घोषणा पत्र) records every living child separated strictly by the statutory cutoff date: born on or before 31 May 2002 versus born on or after 1 June 2002.',
      'Fill parent details, names and birthdates of children, tick twin/special-clause notes where applicable, and export the exact signed Hindi proforma accepted by Rajasthan DEOs and Treasuries.',
    ],
    overviewHi: [
      'प्रथम कार्यग्रहण, ACP/MACP स्थिरीकरण, DPC पदोन्नति और वार्षिक फ़ाइलों में संतान संबंधी घोषणा पत्र अनिवार्य होता है। इसमें 31 मई 2002 तक तथा 1 जून 2002 या उसके बाद जन्मी संतानों का स्पष्ट अलग-अलग विवरण दर्ज किया जाता है।',
      'यह जनरेटर सटीक सारणी, दिनांक, कार्मिक विवरण व सक्षम अधिकारी सत्यापन ब्लॉक सहित प्रिंट-रेडी हिंदी प्रपत्र बनाता है।',
    ],
    steps: [
      {
        heading: { en: 'Split Living Children by Cutoff Date 01.06.2002', hi: '01.06.2002 कटऑफ अनुसार संतान तालिका भरें' },
        body: {
          en: 'List children born on or before 31.05.2002 in Table-1 and children born on or after 01.06.2002 in Table-2, noting exact DOB from birth certificates.',
          hi: 'तालिका-1 में 31.05.2002 तक एवं तालिका-2 में 01.06.2002 के पश्चात जन्मी संतानों के जन्म प्रमाण-पत्र अनुसार विवरण भरें।',
        },
      },
      {
        heading: { en: 'Sign & Obtain Principal / DDO Verification', hi: 'हस्ताक्षर व संस्थाप्रधान सत्यापन करवाएँ' },
        body: {
          en: 'Both employee declaration and competent officer seal must appear cleanly before uploading to RajKaj, ShalaDarpan, or DPC promotion folders.',
          hi: 'राजकाज, शाला दर्पण या DPC फ़ोल्डर में अपलोड से पूर्व कार्मिक हस्ताक्षर व सक्षम अधिकारी मुहर लगवाएँ।',
        },
      },
    ],
    rulesEn: [
      'Mandated under Rajasthan DOP Notification dt. 20.06.2001 across state service appointments, promotions, and selection grades.',
      'If unmarried or having zero children, clearly state NIL / शून्य inside both count tables rather than leaving them blank.',
    ],
    rulesHi: [
      'कार्मिक विभाग अधिसूचना दिनांक 20.06.2001 के अनुसार नियुक्ति, पदोन्नति व चयनित वेतनमान में यह घोषणा-पत्र अनिवार्य है।',
      'अविवाहित या निःसंतान होने पर कॉलम खाली न छोड़ें — स्पष्ट रूप से "शून्य / NIL" दर्ज करें।',
    ],
    faqs: [
      {
        question: { en: 'Why does the Santan Ghoshna Patra ask about 31 May 2002 and 1 June 2002?', hi: 'संतान घोषणा पत्र में 31 मई 2002 व 1 जून 2002 की तिथि क्यों पूछी जाती है?' },
        answer: {
          en: 'Under DOP Notification dt. 20.06.2001, the Rajasthan two-child service norm applies from 1 June 2002 onward, separating earlier births from post-cutoff births.',
          hi: 'कार्मिक विभाग की 20.06.2001 अधिसूचना के तहत दो संतान का नियम 1 जून 2002 से प्रभावी है, इसलिए दोनों अवधियाँ अलग दर्ज की जाती हैं।',
        },
      },
    ],
    keywords: ['santan sambandhi ghoshna patra pdf', 'संतान संबंधी घोषणा पत्र फॉर्मेट', 'children declaration form rajasthan 2001 pdf', 'santan ghoshna patra hindi word'],
  },

  'form-medical-gazetted': {
    seoTitleEn: 'Medical Sickness & Fitness Certificate PDF | ShalaSahayak',
    departmentRefEn: 'RSR Leave Rules · Gazetted Officer Medical Sickness (रोग) & Fitness (आरोग्य) Certificate',
    departmentRefHi: 'आरएसआर अवकाश नियम · राजपत्रित अधिकारी चिकित्सा रोग एवं आरोग्य प्रमाण-पत्र',
    overviewEn: [
      'When a Rajasthan Gazetted Officer (Principal, Vice Principal, Lecturer, or Block Officer) avails Commuted or Medical Leave, joining back requires both a Sickness Certificate (रोग प्रमाण-पत्र) signed by an Authorised Medical Attendant (AMA) and a matching Fitness Certificate (आरोग्य प्रमाण-पत्र) declaring the officer fit to resume duty.',
      'This bilingual utility produces a crisp 2-page A4 packet—Page 1 Sickness Certificate and Page 2 Fitness Certificate—complete with left-thumb/signature attestation blocks, AMA designation seal, and hospital registration details.',
    ],
    overviewHi: [
      'राजपत्रित अधिकारी (प्रधानाचार्य, उप-प्रधानाचार्य, व्याख्याता आदि) द्वारा चिकित्सा/कम्यूटेड अवकाश लेने व पुनः कार्यग्रहण करने पर अधिकृत चिकित्सक (AMA) द्वारा हस्ताक्षरित रोग प्रमाण-पत्र और आरोग्य प्रमाण-पत्र दोनों प्रस्तुत करना अनिवार्य है।',
      'यह टूल एक साथ 2 पृष्ठों की स्वच्छ द्विभाषी (हिंदी + अंग्रेज़ी) PDF — पृष्ठ 1 रोग प्रमाण-पत्र व पृष्ठ 2 आरोग्य प्रमाण-पत्र — तैयार करता है।',
    ],
    steps: [
      {
        heading: { en: 'Match Leave Dates Across Both Pages', hi: 'दोनों पृष्ठों पर अवकाश तिथियाँ समान रखें' },
        body: {
          en: 'Ensure the exact medical-unfit start date on the Sickness Certificate aligns with the resumption date entered on the Fitness Certificate without gaps.',
          hi: 'रोग प्रमाण-पत्र की प्रारंभ तिथि व आरोग्य प्रमाण-पत्र की कार्यग्रहण तिथि में कोई अंतर/गैप न हो।',
        },
      },
      {
        heading: { en: 'Get AMA Signature, RMC No. & Hospital Seal', hi: 'अधिकृत चिकित्सक हस्ताक्षर व मोहर लगवाएँ' },
        body: {
          en: 'The issuing government doctor must note registration number, official seal, and patient signature attestation before submission to the sanctioning authority.',
          hi: 'जारीकर्ता सरकारी चिकित्सक से पंजीकरण संख्या, अस्पताल मोहर व हस्ताक्षर प्रमाणन अनिवार्य रूप से करवाएँ।',
        },
      },
    ],
    rulesEn: [
      'Separate proformas exist for Non-Gazetted vs Gazetted staff; Gazetted Officers must use this formal 2-page AMA bilingual certificate.',
      'Submit the Fitness Certificate together with the online ShalaDarpan Staff Window Joining Report upon resuming duty.',
    ],
    rulesHi: [
      'राजपत्रित अधिकारियों के लिए यही द्विभाषी 2-पृष्ठीय AMA प्रमाण-पत्र मान्य है।',
      'कार्यग्रहण के समय शाला दर्पण स्टाफ विंडो जॉइनिंग रिपोर्ट के साथ आरोग्य प्रमाण-पत्र संलग्न करें।',
    ],
    faqs: [
      {
        question: { en: 'Can a private clinic issue the Rajasthan medical fitness certificate for gazetted staff?', hi: 'क्या निजी क्लीनिक का चिकित्सा प्रमाण-पत्र राजपत्रित अधिकारी के लिए मान्य है?' },
        answer: {
          en: 'Under Rajasthan Service Rules, certificates must be issued by an Authorised Medical Attendant (AMA) or competent Government Medical Officer / Medical Board with official hospital seal.',
          hi: 'सामान्यतः राजस्थान सेवा नियमों के तहत अधिकृत सरकारी चिकित्सक (AMA) या मेडिकल बोर्ड द्वारा अस्पताल मोहर सहित जारी प्रमाण-पत्र ही मान्य होता है।',
        },
      },
    ],
    keywords: ['medical sickness fitness certificate pdf rajasthan', 'gazetted officer medical certificate format hindi', 'rog arogya praman patra pdf', 'ama fitness certificate format rajasthan'],
  },

  'form-divyang-conveyance': {
    seoTitleEn: 'Divyang Conveyance Allowance Form PDF | ShalaSahayak',
    departmentRefEn: 'Rajasthan FD Conveyance Allowance Rules · Orthopaedically / Visually Handicapped Staff',
    departmentRefHi: 'राजस्थान वित्त विभाग दिव्यांग वाहन भत्ता नियम · आवेदन व प्रमाणन प्रपत्र',
    overviewEn: [
      'Rajasthan government employees with certified orthopaedic, locomotor, or visual disabilities (40%+ as per Medical Board certificate) can claim monthly Divyang Conveyance Allowance under Finance Department norms. The claim packet requires a formal application citing disability percentage, residence-to-school distance, and Medical Board certification.',
      'Generate the clean Hindi sanction request, DDO forwarding endorsement, and UDID / disability certificate attachment checklist in A4 PDF format.',
    ],
    overviewHi: [
      'मेडिकल बोर्ड द्वारा प्रमाणित 40% या अधिक अस्थि/दृष्टि दिव्यांगता वाले राजस्थान राज्य कर्मचारी वित्त विभाग नियमानुसार मासिक दिव्यांग वाहन भत्ता प्राप्त करने के पात्र हैं।',
      'यह टूल दिव्यांगता प्रतिशत, विद्यालय दूरी, UDID संदर्भ और DDO अग्रेषण ब्लॉक सहित स्वच्छ हिंदी आवेदन प्रपत्र तैयार करता है।',
    ],
    steps: [
      {
        heading: { en: 'Attach Medical Board & UDID Certificate Copy', hi: 'मेडिकल बोर्ड व UDID प्रमाण-पत्र संलग्न करें' },
        body: {
          en: 'Confirm the disability certificate lists permanent or valid periodic percentage ≥40% signed by the District Medical Board.',
          hi: 'जाँचें कि जिला मेडिकल बोर्ड द्वारा जारी प्रमाण-पत्र में दिव्यांगता प्रतिशत कम से कम 40% अंकित हो।',
        },
      },
      {
        heading: { en: 'Verify Head of Office Countersignature', hi: 'कार्यालय अध्यक्ष प्रतिहस्ताक्षर करवाएँ' },
        body: {
          en: 'Have the Principal/PEEO verify that the employee is not already drawing another transport/conveyance allowance before DDO entry in IFMS 3.0.',
          hi: 'IFMS 3.0 में भत्ता प्रविष्टि से पूर्व संस्थाप्रधान से यह सत्यापित करवाएँ कि कोई अन्य वाहन भत्ता पूर्व में देय नहीं है।',
        },
      },
    ],
    rulesEn: [
      'Valid only while in active regular duty—verify non-drawal during long medical/EOL spells exceeding statutory thresholds.',
      'Check the latest Rajasthan FD slab for monthly allowance rates and revision circulars before updating payroll.',
    ],
    rulesHi: [
      'केवल सक्रिय नियमित ड्यूटी अवधि में ही भत्ता देय है; लंबे अवैतनिक अवकाश में पात्रता की जाँच करें।',
      'वेतन बिल अद्यतन से पूर्व वित्त विभाग के नवीनतम मासिक दर आदेश का मिलान करें।',
    ],
    faqs: [
      {
        question: { en: 'What minimum disability percentage is required for Divyang Conveyance Allowance?', hi: 'दिव्यांग वाहन भत्ते के लिए न्यूनतम दिव्यांगता प्रतिशत कितना चाहिए?' },
        answer: {
          en: 'Normally 40% or above permanent orthopaedic/locomotor disability or blindness certified by a competent Government Medical Board.',
          hi: 'सक्षम सरकारी मेडिकल बोर्ड द्वारा प्रमाणित न्यूनतम 40% या अधिक अस्थि/दृष्टि दिव्यांगता आवश्यक होती है।',
        },
      },
    ],
    keywords: ['divyang conveyance allowance form rajasthan pdf', 'viklang vahan bhatta aavedan format hindi', 'handicapped conveyance allowance order rajasthan'],
  },

  'form-macp-option': {
    seoTitleEn: 'MACP Option Form & Undertaking PDF | ShalaSahayak',
    departmentRefEn: 'FD Notification F.15(1)FD/Rules/2017Pt dt. 06.10.2023 · Modified ACP Option Form',
    departmentRefHi: 'वित्त विभाग अधिसूचना 06.10.2023 · MACP विकल्प पत्र एवं वचनबद्धता प्रपत्र',
    overviewEn: [
      'Under Rajasthan Finance Department Notification dated 06.10.2023 introducing Modified Assured Career Progression (MACP), every eligible employee opting for 9, 18, or 27-year upgradation must submit a signed Option Form (choosing fixation either on the MACP entitlement date or from the next 1st July annual increment date) alongside a binding Undertaking to refund any excess payment detected in Treasury audit.',
      'Prepare both the Form of Option and the Undertaking cleanly in one A4 print pack—zero messy hand-typed Word formatting.',
    ],
    overviewHi: [
      'राजस्थान वित्त विभाग की अधिसूचना दिनांक 06.10.2023 (MACP) के अंतर्गत 9, 18 अथवा 27 वर्षीय लाभ लेने वाले प्रत्येक कार्मिक को हस्ताक्षरित विकल्प पत्र (तत्काल तिथि या 1 जुलाई वेतन वृद्धि तिथि) व अधिक भुगतान वसूली हेतु अंडरटेकिंग जमा करनी होती है।',
      'इस टूल से दोनों प्रपत्र एक ही स्वच्छ A4 PDF में तैयार होकर तुरंत हस्ताक्षर हेतु प्रिंट हो जाते हैं।',
    ],
    steps: [
      {
        heading: { en: 'Compare Date-of-MACP vs Next 1st July', hi: 'MACP तिथि बनाम आगामी 1 जुलाई की तुलना करें' },
        body: {
          en: 'Pick whichever option yields the higher net basic pay cell after the annual July increment—remember the signed option becomes final.',
          hi: 'जिस विकल्प से वार्षिक वृद्धि बाद अधिक मूल वेतन मिलता हो उसे चुनें; प्रस्तुत विकल्प अंतिम होता है।',
        },
      },
      {
        heading: { en: 'Submit Signed Copy Within Prescribed Window', hi: 'निर्धारित समय में हस्ताक्षरित प्रति जमा करें' },
        body: {
          en: 'Deliver both pages to the DDO/DEO along with APAR gradings, Children Declaration, and Service Book verification.',
          hi: 'दोनों पृष्ठ APAR ग्रेडिंग, संतान घोषणा पत्र व सेवा पंजिका सत्यापन सहित DDO/DEO कार्यालय में जमा करें।',
        },
      },
    ],
    rulesEn: [
      'Applies to Rajasthan state employees eligible under the 06.10.2023 MACP notification (and 10/20/30 for applicable cadres).',
      'Option once exercised cannot be casually altered after fixation approval without higher authority sanction.',
    ],
    rulesHi: [
      'यह प्रपत्र 06.10.2023 MACP अधिसूचना के तहत पात्र सभी राज्य कर्मचारियों के लिए अनिवार्य है।',
      'एक बार स्वीकृत विकल्प पत्र में बिना सक्षम प्राधिकारी अनुमति के बदलाव नहीं किया जा सकता।',
    ],
    faqs: [
      {
        question: { en: 'Is the MACP Undertaking compulsory even if I pick Option-I?', hi: 'क्या ऑप्शन-I चुनने पर भी MACP अंडरटेकिंग देना अनिवार्य है?' },
        answer: {
          en: 'Yes. Rajasthan Finance Department requires every MACP fixation file to carry the signed Undertaking regarding recovery of any excess payment found during post-audit.',
          hi: 'हाँ। वित्त विभाग के नियमानुसार ऑडिट में किसी अधिक भुगतान की वसूली संबंधी हस्ताक्षरित अंडरटेकिंग प्रत्येक MACP फ़ाइल में अनिवार्य है।',
        },
      },
    ],
    keywords: ['macp option form rajasthan pdf download', 'macp undertaking form 06.10.2023', '9 18 27 option form hindi pdf', 'macp vikalp patra rajasthan'],
  },

  'form-ccl-account': {
    seoTitleEn: 'CCL 730-Day Account Ledger Maker PDF | ShalaSahayak',
    departmentRefEn: 'RSR Rule 103C · Child Care Leave (Max 730 Days) Running Service Book Ledger',
    departmentRefHi: 'राजस्थान सेवा नियम 103C · चाइल्ड केयर लीव (अधिकतम 730 दिवस) लेखा पंजिका',
    overviewEn: [
      'Female Rajasthan government employees (and eligible single male parents) are entitled to up to 730 days of Child Care Leave (CCL) across their entire career for raising up to two eldest surviving children below age 18. Audit officers routinely require a running Service Book CCL Account Ledger listing every spell availed, opening balance, sanction order number, and closing remaining days.',
      'Add spells chronologically—the ledger automatically subtracts each duration from the 730-day lifetime cap and prints a crisp service-book insert page.',
    ],
    overviewHi: [
      'महिला राज्य कर्मचारियों (तथा पात्र एकल पिता कार्मिक) को दो ज्येष्ठतम अवयस्क (18 वर्ष से कम) संतानों की देखभाल हेतु संपूर्ण सेवा काल में अधिकतम 730 दिवस चाइल्ड केयर लीव (CCL) देय है।',
      'यह लेजर प्रत्येक अवकाश अवधि का आदेश क्रमांक, दिनांक, उपयोग दिवस व शेष दिवस स्वतः घटाकर सेवा पंजिका में चिपकाने योग्य पृष्ठ प्रिंट करता है।',
    ],
    steps: [
      {
        heading: { en: 'Record Each Sanctioned CCL Spell Chronologically', hi: 'प्रत्येक स्वीकृत CCL अवधि क्रमवार भरें' },
        body: {
          en: 'Enter start date, end date, total calendar days, and sanction order number exactly as entered in the school leave register.',
          hi: 'प्रारंभ तिथि, अंतिम तिथि, कुल दिवस और स्वीकृति आदेश क्रमांक ठीक उसी प्रकार भरें जैसे अवकाश पंजिका में दर्ज है।',
        },
      },
      {
        heading: { en: 'Check Max 3 Spells Per Year & Pay Slab', hi: 'वर्ष में अधिकतम 3 स्पेल व वेतन स्लैब जाँचें' },
        body: {
          en: 'Verify that no more than 3 spells occur in one calendar year (100% pay for first 365 days; 80% pay for next 365 days under Rajasthan norms).',
          hi: 'एक कैलेंडर वर्ष में अधिकतम 3 स्पेल ही स्वीकृत हों (प्रथम 365 दिन 100% व अगले 365 दिन 80% वेतन नियम जाँचें)।',
        },
      },
    ],
    rulesEn: [
      'Lifetime ceiling is strictly 730 days across all spells combined under RSR Rule 103C.',
      'Minimum single spell duration and child age limit (under 18 years; relaxed for disabled children) must be documented.',
    ],
    rulesHi: [
      'नियम 103C के तहत पूरे सेवाकाल में CCL की अधिकतम सीमा 730 दिवस है।',
      'सामान्यतः संतान की आयु 18 वर्ष से कम होनी चाहिए (दिव्यांग संतान हेतु विशेष छूट लागू)।',
    ],
    faqs: [
      {
        question: { en: 'How many spells of CCL can a teacher take in one calendar year in Rajasthan?', hi: 'राजस्थान में एक वर्ष में अधिकतम कितनी बार CCL ली जा सकती है?' },
        answer: {
          en: 'Up to 3 spells in one calendar year, subject to prior sanction by the competent authority and maintaining the running 730-day ledger.',
          hi: 'एक कैलेंडर वर्ष में अधिकतम 3 स्पेल (अवधि) तक CCL ली जा सकती है।',
        },
      },
    ],
    keywords: ['ccl account ledger format rajasthan pdf', '730 days ccl balance sheet service book', 'child care leave account form hindi', 'rsr 103c ccl register'],
  },

  'form-ccl-application': {
    seoTitleEn: 'CCL Application Form 14-Point PDF | ShalaSahayak',
    departmentRefEn: '14-Point Rajasthan Child Care Leave (CCL) Application Proforma · RSR 103C',
    departmentRefHi: '14-बिंदु राजस्थान चाइल्ड केयर लीव (CCL) आवेदन प्रपत्र · नियम 103C',
    overviewEn: [
      'Before sanctioning Child Care Leave on ShalaDarpan Staff Window or RajKaj, Rajasthan Education offices require the physical 14-point CCL Application Proforma citing child’s name, DOB, school/exam/medical reason, previously availed spells, remaining balance out of 730 days, and Principal forwarding recommendation.',
      'Auto-fill all 14 points in Hindi, attach supporting exam admit card or medical prescription notes, and download an official print-ready A4 application.',
    ],
    overviewHi: [
      'शाला दर्पण स्टाफ विंडो या राजकाज पर CCL स्वीकृति से पहले कार्यालय में 14-बिंदु लिखित आवेदन प्रपत्र जमा करना पड़ता है, जिसमें संतान की जन्मतिथि, अवकाश कारण (परीक्षा/बीमारी/देखभाल), पूर्व उपयोग दिवस व शेष दिवस दर्ज होते हैं।',
      'सभी 14 बिंदु सरलता से भरकर तुरंत संस्थाप्रधान अग्रेषण ब्लॉक सहित A4 आवेदन PDF निकालें।',
    ],
    steps: [
      {
        heading: { en: 'Enter Child DOB & Exact Purpose', hi: 'संतान जन्मतिथि व अवकाश कारण भरें' },
        body: {
          en: 'Include supporting proof reference (Board exam admit card, doctor slip, or school letter) matching the spell duration requested.',
          hi: 'संतान की बोर्ड परीक्षा प्रवेश-पत्र, चिकित्सक पर्ची या आवश्यक कारण का स्पष्ट उल्लेख करें।',
        },
      },
      {
        heading: { en: 'Attach Updated CCL Balance Ledger', hi: 'अद्यतन CCL लेखा पंजिका संलग्न करें' },
        body: {
          en: 'Pair this 14-point application with the running CCL Account Ledger showing remaining days before forwarding to CBEO / DEO.',
          hi: 'CBEO / DEO को अग्रेषित करने से पूर्व इस आवेदन के साथ अद्यतन CCL शेष लेजर संलग्न करें।',
        },
      },
    ],
    rulesEn: [
      'CCL cannot be demanded as a matter of right without prior written approval from the competent authority.',
      'First 365 days draw 100% salary; subsequent 365 days draw 80% salary as per Rajasthan FD rules.',
    ],
    rulesHi: [
      'CCL बिना पूर्व लिखित स्वीकृति के अधिकार स्वरूप नहीं ली जा सकती।',
      'प्रथम 365 दिवस पूर्ण वेतन तथा आगामी 365 दिवस 80% वेतन पर देय होते हैं।',
    ],
    faqs: [
      {
        question: { en: 'Which documents are attached with the 14-point Rajasthan CCL application form?', hi: '14-बिंदु CCL आवेदन के साथ कौन-कौन से दस्तावेज़ लगाए जाते हैं?' },
        answer: {
          en: 'Child birth certificate (proving under 18 years), updated CCL 730-day ledger extract, proof of reason (exam schedule / medical paper), and Head of School forwarding note.',
          hi: 'संतान का जन्म प्रमाण-पत्र, अद्यतन 730-दिवस CCL लेखा विवरण, कारण प्रमाण (परीक्षा कार्यक्रम/चिकित्सा पर्ची) व संस्थाप्रधान की अनुशंसा।',
        },
      },
    ],
    keywords: ['ccl application form 14 point rajasthan pdf', 'child care leave form in hindi pdf', 'ccl aavedan prapatra education department'],
  },

  'form-leave-sanction': {
    seoTitleEn: 'Leave Sanction Office Order Maker PDF | ShalaSahayak',
    departmentRefEn: 'Rajasthan Establishment Leave Sanction Order (PL / HPL / Commuted / CCL / Maternity)',
    departmentRefHi: 'संस्थापन अवकाश स्वीकृति कार्यालय आदेश · PL / HPL / कम्यूटेड / मातृत्व / CCL',
    overviewEn: [
      'After an employee applies for Privilege Leave (PL), Half-Pay Leave (HPL), Commuted Medical Leave, Maternity, Paternity, or Child Care Leave, the Principal or PEEO must issue a numbered Leave Sanction Office Order (अवकाश स्वीकृति आदेश) for Service Book recording and Treasury payroll audit.',
      'Select leave type, dates, prefixed/suffixed Sundays or Shivira holidays, headquarters permission note, and print an official dispatch-ready Hindi order.',
    ],
    overviewHi: [
      'कार्मिक के PL, HPL, कम्यूटेड मेडिकल, मातृत्व, पितृत्व अथवा CCL आवेदन के उपरांत सेवा पंजिका इंद्राज व कोषागार ऑडिट के लिए प्रधानाचार्य/पीईईओ द्वारा क्रमांकित अवकाश स्वीकृति कार्यालय आदेश जारी किया जाता है।',
      'अवकाश प्रकार, तिथियाँ, जुड़े हुए रविवार/राजकीय अवकाश व मुख्यालय अनुमति सहित तुरंत हिंदी आदेश प्रिंट करें।',
    ],
    steps: [
      {
        heading: { en: 'Pick Leave Category & Prefix/Suffix Holidays', hi: 'अवकाश प्रकार व जुड़े अवकाश चुनें' },
        body: {
          en: 'Explicitly mention preceding and succeeding Sundays or Shivira holidays so salary calculation remains unambiguous during audit.',
          hi: 'अवकाश के आगे-पीछे पड़ने वाले रविवार/शिविरा अवकाश स्पष्ट लिखें ताकि वेतन गणना में कोई आपत्ति न रहे।',
        },
      },
      {
        heading: { en: 'Endorse Service Book & Staff Window Entry', hi: 'सेवा पंजिका व स्टाफ विंडो प्रविष्टि करें' },
        body: {
          en: 'Record dispatch number on the leave ledger and update exact attendance codes on ShalaDarpan and IFMS 3.0.',
          hi: 'अवकाश पंजिका में जावक क्रमांक दर्ज कर शाला दर्पण व IFMS 3.0 में सटीक उपस्थिति दर्ज करें।',
        },
      },
    ],
    rulesEn: [
      'Casual Leave (CL) stays inside the school CL register; formal Establishment Orders cover PL, HPL, Commuted, Maternity, Paternity, and CCL.',
      'Remember to attach Medical Sickness/Fitness certificates when sanctioning Commuted Leave on medical grounds.',
    ],
    rulesHi: [
      'आकस्मिक अवकाश (CL) हेतु केवल विद्यालय पंजिका पर्याप्त है; PL/HPL/मेडिकल/मातृत्व/CCL के लिए लिखित आदेश आवश्यक होता है।',
      'मेडिकल/कम्यूटेड अवकाश में रोग व आरोग्य प्रमाण-पत्र संलग्न रखना अनिवार्य है।',
    ],
    faqs: [
      {
        question: { en: 'How many days of Maternity and Paternity leave are granted under RSR Rajasthan?', hi: 'राजस्थान RSR नियमों में मातृत्व व पितृत्व अवकाश कितने दिन देय हैं?' },
        answer: {
          en: 'Rajasthan grants 180 days Maternity Leave (up to two surviving children) and 15 days Paternity Leave (within 6 months of childbirth, up to two children).',
          hi: 'राजस्थान में अधिकतम दो जीवित संतानों तक 180 दिवस मातृत्व अवकाश एवं प्रसव के 6 माह भीतर 15 दिवस पितृत्व अवकाश देय है।',
        },
      },
    ],
    keywords: ['leave sanction order format hindi pdf rajasthan', 'avkash swikriti aadesh format', 'pl medical leave order school principal'],
  },

  'form-life-certificate': {
    seoTitleEn: 'Life & Non-Employment Certificate PDF | ShalaSahayak',
    departmentRefEn: 'Pension Annexure IV · Life, Non-Employment & Non-Remarriage Certificate (HI + EN)',
    departmentRefHi: 'पेंशन परिशिष्ट IV · जीवित, अनियोजन एवं पुनर्विवाह न होने का प्रमाण-पत्र',
    overviewEn: [
      'Every November, Rajasthan pensioners and family pensioners submit mandatory Annexure IV verification declarations—Life Certificate (जीवित प्रमाण-पत्र), Non-Employment Certificate (अनियोजन घोषणा), and Non-Remarriage Certificate (पुनर्विवाह न होने का प्रमाण)—signed by a Gazetted Officer, Bank Manager, or verified via Jeevan Pramaan.',
      'Print clean bilingual Hindi + English declarations carrying PPO number, Treasury name, bank account number, and Gazetted Officer seal blocks in seconds.',
    ],
    overviewHi: [
      'प्रतिवर्ष नवंबर माह में राजस्थान के पेंशनर एवं पारिवारिक पेंशनरों को पेंशन जारी रखने हेतु परिशिष्ट-IV — जीवित, अनियोजन एवं पुनर्विवाह न होने का प्रमाण-पत्र — राजपत्रित अधिकारी/बैंक प्रबंधक से सत्यापित कराना होता है।',
      'PPO संख्या, कोषागार नाम व बैंक खाता विवरण सहित द्विभाषी A4 प्रपत्र तुरंत डाउनलोड करें।',
    ],
    steps: [
      {
        heading: { en: 'Verify PPO Number & Disbursing Bank Branch', hi: 'PPO संख्या व बैंक शाखा विवरण भरें' },
        body: {
          en: 'Copy the exact Pension Payment Order (PPO) ID and bank account number printed on the pensioner’s passbook.',
          hi: 'पेंशनर की पासबुक पर अंकित सटीक PPO क्रमांक और बैंक खाता संख्या भरें।',
        },
      },
      {
        heading: { en: 'Obtain Gazetted Attestation & Submit in November', hi: 'राजपत्रित सत्यापन करवाकर नवंबर में जमा करें' },
        body: {
          en: 'Check applicable declarations (Life + Non-Employment; Non-Remarriage for spouse/family pensioners) before Treasury/Bank submission.',
          hi: 'आवश्यक घोषणाओं (पुनर्विवाह न होना केवल पारिवारिक पेंशनर हेतु) पर टिक कर कोषागार/बैंक में जमा करें।',
        },
      },
    ],
    rulesEn: [
      'Non-submission of annual November life verification temporarily halts monthly pension disbursement until updated.',
      'Digital Jeevan Pramaan biometric verification is also accepted alongside physical Annexure IV forms.',
    ],
    rulesHi: [
      'नवंबर माह में सत्यापन जमा न करने पर अगली पेंशन अस्थायी रूप से रुक सकती है।',
      'भौतिक प्रपत्र के साथ ऑनलाइन जीवन प्रमाण बायोमेट्रिक सत्यापन भी मान्य है।',
    ],
    faqs: [
      {
        question: { en: 'Who is authorized to sign a Rajasthan pensioner Life Certificate?', hi: 'राजस्थान पेंशनर जीवित प्रमाण-पत्र पर कौन हस्ताक्षर कर सकता है?' },
        answer: {
          en: 'Any serving Gazetted Officer (such as a Senior Secondary School Principal), Sub-Treasury Officer, Magistrate, or authorized Nationalized Bank Manager.',
          hi: 'कोई भी सेवारत राजपत्रित अधिकारी (जैसे प्रधानाचार्य), उप-कोषाधिकारी, मजिस्ट्रेट या राष्ट्रीयकृत बैंक प्रबंधक प्रमाणित कर सकता है।',
        },
      },
    ],
    keywords: ['life certificate pensioner rajasthan pdf', 'annexure 4 non employment non remarriage certificate', 'jivit praman patra format hindi rajasthan'],
  },

  'form-ga-141': {
    seoTitleEn: 'GA-141 Continuous Service Certificate | ShalaSahayak',
    departmentRefEn: 'Rajasthan Form GA-141 · Continuous Service & Last Pay Verification Certificate',
    departmentRefHi: 'राजस्थान प्रपत्र GA-141 · निरंतर सेवा एवं सत्यापन प्रमाण-पत्र',
    overviewEn: [
      'Form GA-141 is the standard Rajasthan DDO certificate proving continuous qualifying government service without unregularized breaks—frequently demanded during inter-district transfers, NPS/OPS verification, bank housing loans, deputation, and higher-office NOC applications.',
      'Enter appointment date, present school posting, Pay Matrix level, basic pay, and service-break status to print a clean audit-safe GA-141 certificate.',
    ],
    overviewHi: [
      'प्रपत्र GA-141 राजस्थान DDO कार्यालय द्वारा जारी वह आधिकारिक प्रमाण-पत्र है जो प्रमाणित करता है कि कार्मिक बिना किसी अनियमित सेवा अंतराल के निरंतर राजकीय सेवा में कार्यरत है। यह स्थानांतरण, लोन, प्रतिनियुक्ति व NOC में प्रयुक्त होता है।',
      'नियुक्ति तिथि, वर्तमान पदस्थापन, पे-लेवल व मूल वेतन भरकर तुरंत सत्यापन-योग्य GA-141 PDF बनाएँ।',
    ],
    steps: [
      {
        heading: { en: 'Cross-Check Service Book Continuity', hi: 'सेवा पंजिका से निरंतर सेवा जाँचें' },
        body: {
          en: 'Verify there are no unregularized absences, suspension periods, or break-in-service memos between joining date and today.',
          hi: 'नियुक्ति तिथि से आज तक सेवा पंजिका में कोई अनियमित अनुपस्थिति या सेवा भंग प्रविष्टि न होने की पुष्टि करें।',
        },
      },
      {
        heading: { en: 'Issue Under DDO Seal & Dispatch Register', hi: 'DDO मुहर व जावक क्रमांक सहित जारी करें' },
        body: {
          en: 'Stamp office seal, log the dispatch number inside the outward register, and hand the signed original to the requesting employee.',
          hi: 'जावक पंजिका में क्रमांक दर्ज कर हस्ताक्षर व मुहर सहित मूल प्रति कार्मिक को प्रदान करें।',
        },
      },
    ],
    rulesEn: [
      'Distinct from LPC (Last Pay Certificate): GA-141 certifies continuous active service and pay standing rather than transferring payroll authority.',
      'Keep a carbon/PDF copy inside the employee personal file at the school office.',
    ],
    rulesHi: [
      'GA-141 LPC से भिन्न है — यह निरंतर सेवा व वर्तमान पद/वेतन स्थिति प्रमाणित करता है।',
      'विद्यालय कार्मिक पत्रावली में एक कार्यालय प्रति सुरक्षित रखें।',
    ],
    faqs: [
      {
        question: { en: 'Where is Form GA-141 used in Rajasthan government offices?', hi: 'राजस्थान में प्रपत्र GA-141 का उपयोग कहाँ होता है?' },
        answer: {
          en: 'Used for continuous service verification during DPC, inter-office deputations, passport/exam NOC, bank loan salary proof, and pension qualifying-service audits.',
          hi: 'DPC पदोन्नति, प्रतिनियुक्ति, बैंक लोन, पासपोर्ट/परीक्षा NOC और पेंशन सेवा सत्यापन में GA-141 प्रयुक्त होता है।',
        },
      },
    ],
    keywords: ['ga 141 form pdf rajasthan', 'ga 141 continuous service certificate format', 'ga 141 download hindi'],
  },

  'form-ga-90-absentee': {
    seoTitleEn: 'GA-90 Absentee Statement Maker PDF | ShalaSahayak',
    departmentRefEn: 'Form GA-90 (New GA-40) · GFAR Rule 194 / Rule 154 Monthly Absentee Statement',
    departmentRefHi: 'प्रपत्र GA-90 (नवीन GA-40) · GFAR नियम 194 · मासिक अनुपस्थिति विवरण',
    overviewEn: [
      'Under Rajasthan GFAR Rule 194, every school DDO must enclose Form GA-90 (renumbered GA-40 in updated prints) with the monthly salary bill whenever any staff member remained on leave, deputation, training, suspension, or unauthorized absence during the billing month. If all staff worked full days, a clear NIL statement accompanies the bill.',
      'Compile multi-row absentee dates, leave types (CL/PL/HPL/EOL/Medical), substitute arrangements, and net salary deduction remarks in one clean landscape PDF.',
    ],
    overviewHi: [
      'राजस्थान GFAR नियम 194 के अंतर्गत मासिक वेतन बिल के साथ प्रपत्र GA-90 (नवीन GA-40) संलग्न करना अनिवार्य है, जिसमें माह के दौरान अवकाश, प्रतिनियुक्ति, प्रशिक्षण या अनुपस्थित रहे कार्मिकों का विवरण दर्ज होता है।',
      'मासिक अवकाश प्रकार (CL/PL/HPL/EOL/मेडिकल) और वेतन प्रभाव सहित प्रिंट-रेडी PDF तुरंत तैयार करें।',
    ],
    steps: [
      {
        heading: { en: 'Sync Monthly Attendance Register Before 20th', hi: '20 तारीख से पूर्व उपस्थिति रजिस्टर मिलान करें' },
        body: {
          en: 'Compare physical staff attendance register against ShalaDarpan online attendance so partial-pay/EOL days reflect correctly in IFMS 3.0 auto-salary.',
          hi: 'ऑफलाइन रजिस्टर व शाला दर्पण उपस्थिति का मिलान करें ताकि आधे वेतन या अवैतनिक अवकाश की कटौती सही हो।',
        },
      },
      {
        heading: { en: 'Print NIL Copy If Zero Absences Occurred', hi: 'कोई अनुपस्थिति न होने पर शून्य (NIL) प्रति निकालें' },
        body: {
          en: 'Leave employee rows blank and keep the NIL attestation signed by Principal/DDO for the monthly bill voucher file.',
          hi: 'सभी कार्मिक पूर्ण उपस्थिति में रहने पर शून्य/NIL प्रमाणित प्रति मासिक बिल फ़ाइल में रखें।',
        },
      },
    ],
    rulesEn: [
      'Prevents overpayment audit paras caused by late reporting of Extraordinary Leave (EOL) or Half-Pay Leave.',
      'Signed by the Head of Office / DDO and archived alongside each month’s IFMS 3.0 Outer/Inner sheet.',
    ],
    rulesHi: [
      'EOL अथवा HPL की देर से सूचना के कारण होने वाली अधिक भुगतान आपत्तियों से बचाव करता है।',
      'प्रत्येक माह के IFMS 3.0 इनर/आउटर बिल के साथ संलग्न कर सुरक्षित रखें।',
    ],
    faqs: [
      {
        question: { en: 'Is GA-90 mandatory even if no teacher took leave in that month?', hi: 'यदि किसी शिक्षक ने अवकाश न लिया हो तब भी क्या GA-90 ज़रूरी है?' },
        answer: {
          en: 'Yes. Best treasury practice is filing a NIL GA-90 (GA-40) certificate confirming all staff drew salary properly with zero unauthorized absences.',
          hi: 'हाँ। ऐसी स्थिति में शून्य (NIL) GA-90/GA-40 प्रमाण-पत्र बिल फ़ाइल में रखना सर्वोत्तम ऑडिट अभ्यास है।',
        },
      },
    ],
    keywords: ['ga 90 absentee statement format pdf rajasthan', 'ga 40 absentee statement download', 'monthly absentee statement school bill gfar 194'],
  },

  'form-sr-5-6-7': {
    seoTitleEn: 'SR-5, SR-6 & SR-7 Condemnation Register | ShalaSahayak',
    departmentRefEn: 'Rajasthan GFAR Store Rules · Forms SR-5, SR-6 & SR-7 Unserviceable Store & Auction',
    departmentRefHi: 'राजस्थान GFAR भंडार नियम · प्रपत्र SR-5, SR-6 एवं SR-7 नाकारा सामान व नीलामी पंजिका',
    overviewEn: [
      'Schools clearing broken benches, dead ICT computers, torn library mats, or expired sports gear cannot simply discard items—they must prepare GFAR Forms SR-5 (Survey Report), SR-6 (Sale/Auction Account), and SR-7 (Unserviceable Register) after Condemnation Committee inspection and approval by the competent authority.',
      'Record purchase date, book value, depreciation condition, committee recommendations, and auction realization price cleanly across all three statutory registers.',
    ],
    overviewHi: [
      'विद्यालय में टूटे फर्नीचर, खराब कंप्यूटर/ICT उपकरण, खेल सामग्री या पुराने सामान के निस्तारण (नाकारा घोषित करने) के लिए सीधे हटाने के बजाय GFAR प्रपत्र SR-5, SR-6 व SR-7 तैयार करना अनिवार्य होता है।',
      'खरीद तिथि, क्रय मूल्य, भौतिक स्थिति, समिति टिप्पणी व नीलामी राशि सहित तीनों प्रपत्र स्वच्छ PDF में बनाएँ।',
    ],
    steps: [
      {
        heading: { en: 'Form Condemnation Survey Committee (SR-5)', hi: 'निरीक्षण समिति द्वारा SR-5 रिपोर्ट बनाएँ' },
        body: {
          en: 'List every unserviceable item matching its original Stock Register page number, purchase year, and original invoice cost.',
          hi: 'स्टॉक रजिस्टर पृष्ठ क्रमांक, खरीद वर्ष व मूल मूल्य सहित प्रत्येक अनुपयोगी वस्तु को दर्ज करें।',
        },
      },
      {
        heading: { en: 'Conduct Auction & Record Proceeds (SR-6 / SR-7)', hi: 'नीलामी उपरांत SR-6 व SR-7 अद्यतन करें' },
        body: {
          en: 'Deposit auction proceeds into the proper Government Receipt head via e-GRAS challan and cite the challan number on SR-6 before writing off Stock.',
          hi: 'नीलामी राशि e-GRAS चालान द्वारा राजकोष में जमा कर चालान संख्या SR-6 में दर्ज करें और स्टॉक घटाएँ।',
        },
      },
    ],
    rulesEn: [
      'Condemnation sanction powers scale with original book value under Rajasthan GFAR delegated financial powers.',
      'Never write off ICT lab hardware or Samagra Shiksha assets without prior departmental technical inspection report.',
    ],
    rulesHi: [
      'वस्तुओं की कुल मूल कीमत के अनुसार निस्तारण स्वीकृति के वित्तीय अधिकार तय होते हैं।',
      'ICT लैब कंप्यूटर या समग्र शिक्षा सामग्री का तकनीकी रिपोर्ट बिना निस्तारण न करें।',
    ],
    faqs: [
      {
        question: { en: 'What is the difference between SR-5, SR-6, and SR-7 forms in Rajasthan schools?', hi: 'राजस्थान विद्यालयों में प्रपत्र SR-5, SR-6 व SR-7 में क्या अंतर है?' },
        answer: {
          en: 'SR-5 is the Condemnation Survey Report listing items recommended for write-off; SR-6 records actual public auction/sale proceeds and e-GRAS challan deposit; SR-7 maintains the register of unserviceable items awaiting disposal.',
          hi: 'SR-5 नाकारा घोषित करने हेतु सर्वे रिपोर्ट है, SR-6 नीलामी/विक्रय राशि व चालान विवरण है, और SR-7 निस्तारण योग्य अनुपयोगी सामग्री का रजिस्टर है।',
        },
      },
    ],
    keywords: ['sr 5 6 7 form pdf rajasthan', 'unserviceable store register gfar', 'school nakara saman nilami format hindi', 'condemnation survey report sr 5'],
  },

  'form-transport-voucher': {
    seoTitleEn: 'Transport Voucher Forms 1-B, 2-A, 2-B, 3 | ShalaSahayak',
    departmentRefEn: 'Rajasthan School Education Transport Voucher Scheme · Samagra Shiksha Forms 1-B to UC',
    departmentRefHi: 'राजस्थान विद्यालय शिक्षा ट्रांसपोर्ट वाउचर योजना · प्रपत्र 1-ख, 2-क, 2-ख, 3 एवं UC',
    overviewEn: [
      'Eligible Rajasthan students living beyond statutory distance limits (1 km for Classes 1–5; 2 km for Classes 6–8; 5 km for Classes 9–12 girl students) receive daily travel assistance under the Transport Voucher Scheme. Schools submit a five-part bundle: Student Declaration Form 1-B, Monthly Attendance Matrix 2-A/2-B, School Summary Form 3, and Samagra Shiksha Utilization Certificate (UC).',
      'Calculate exact payable rupees from student attendance days, validate Jan Aadhaar/Bank details, and print the entire verified packet ready for PEEO/CBEO billing.',
    ],
    overviewHi: [
      'तय दूरी सीमा (कक्षा 1–5: 1 किमी, कक्षा 6–8: 2 किमी, कक्षा 9–12 बालिका: 5 किमी) से दूर निवासरत पात्र छात्रों को ट्रांसपोर्ट वाउचर सहायता दी जाती है। विद्यालय को प्रपत्र 1-ख, 2-क, 2-ख, 3 व उपयोगिता प्रमाण-पत्र (UC) का पूर्ण बंडल तैयार करना पड़ता है।',
      'मासिक उपस्थिति दिवसों से स्वतः राशि गणना कर बैंक/जन-आधार मिलान सहित PDF पैकेट प्रिंट करें।',
    ],
    steps: [
      {
        heading: { en: 'Verify Distance Eligibility & Parent Bank Details', hi: 'दूरी पात्रता व बैंक खाता विवरण जाँचें' },
        body: {
          en: 'Confirm home-to-school distance, non-availability of closer government school, and active DBT-enabled Jan Aadhaar bank account.',
          hi: 'घर से विद्यालय की दूरी, निकटवर्ती स्कूल की अनुपलब्धता व DBT सक्रिय जन-आधार बैंक खाता सत्यापित करें।',
        },
      },
      {
        heading: { en: 'Enter Monthly Present Days & Export UC Bundle', hi: 'मासिक उपस्थिति दर्ज कर UC बंडल निकालें' },
        body: {
          en: 'Multiply daily voucher rate (Class 1–5 ₹10, 6–8 ₹15, 9–12 ₹20/day subject to latest scheme caps) by exact present days to compile Form 3 and UC.',
          hi: 'निर्धारित दैनिक दर (कक्षा 1–5 ₹10, 6–8 ₹15, 9–12 ₹20/दिन, अद्यतन सीमा अनुसार) को उपस्थिति दिवसों से गुणा कर प्रपत्र 3 व UC बनाएँ।',
        },
      },
    ],
    rulesEn: [
      'Payment covers only actual present school days—holidays, Sundays, and absences are excluded.',
      'Reconcile totals against ShalaDarpan beneficiary entries before locking DBT payment batches.',
    ],
    rulesHi: [
      'भुगतान केवल वास्तविक उपस्थिति दिवसों का ही देय है; अवकाश व अनुपस्थिति शामिल नहीं होते।',
      'DBT लॉक करने से पूर्व शाला दर्पण बेनिफिशियरी प्रविष्टियों से मिलान करें।',
    ],
    faqs: [
      {
        question: { en: 'What distance norms apply to the Rajasthan Transport Voucher Scheme?', hi: 'राजस्थान ट्रांसपोर्ट वाउचर योजना में दूरी पात्रता मानदंड क्या हैं?' },
        answer: {
          en: 'Standard distance norms are >1 km for Classes 1–5, >2 km for Classes 6–8, and >5 km for rural Classes 9–12 girl students with no closer equivalent government school.',
          hi: 'नियमानुसार कक्षा 1–5 के लिए 1 किमी से अधिक, कक्षा 6–8 के लिए 2 किमी से अधिक और कक्षा 9–12 बालिकाओं के लिए 5 किमी से अधिक दूरी होने पर पात्रता बनती है।',
        },
      },
    ],
    keywords: ['transport voucher scheme rajasthan forms pdf', 'transport voucher prapatra 1b 2a 2b 3 uc', 'transport voucher rate per day rajasthan'],
  },
};
