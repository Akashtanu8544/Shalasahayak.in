import type { BilingualText, ComparisonSlug, PillarSlug } from '../types/portal';

export interface ComparisonMatrixRow {
  criterion: BilingualText;
  weight: number;
  optionAValue: BilingualText;
  optionBValue: BilingualText;
  scoreA: number; // out of 10
  scoreB: number; // out of 10
  sourceNote: BilingualText;
}

export interface ComparisonPageData {
  slug: ComparisonSlug;
  kind: 'vs' | 'alternatives';
  parentPillar: PillarSlug;
  updatedISO: string;
  title: BilingualText;
  shortTitle: BilingualText;
  seoTitle: BilingualText;
  seoDescription: BilingualText;
  executiveVerdict: BilingualText;
  optionA: {
    name: BilingualText;
    tagline: BilingualText;
    score: number;
    bestFor: BilingualText;
    pros: { en: string[]; hi: string[] };
    limitations: { en: string[]; hi: string[] };
  };
  optionB: {
    name: BilingualText;
    tagline: BilingualText;
    score: number;
    bestFor: BilingualText;
    pros: { en: string[]; hi: string[] };
    limitations: { en: string[]; hi: string[] };
  };
  matrix: ComparisonMatrixRow[];
  fairnessDisclosure: BilingualText;
  primaryCta: {
    label: BilingualText;
    href: string;
    helper: BilingualText;
  };
  secondaryCta: {
    label: BilingualText;
    href: string;
  };
  aggregateRating: {
    ratingValue: string;
    reviewCount: number;
  };
  citations: Array<{ label: string; authority: string }>;
  faqs: Array<{ question: BilingualText; answer: BilingualText }>;
}

export const COMPARISON_PAGES: ComparisonPageData[] = [
  {
    slug: '7th-cpc-vs-8th-cpc-rajasthan',
    kind: 'vs',
    parentPillar: 'rajasthan-7th-8th-cpc-salary-arrear',
    updatedISO: '2026-04-25',
    title: {
      en: 'Rajasthan 7th CPC vs 8th Pay Commission: Fitment Factor, DA Merger & Net Pay Matrix',
      hi: 'राजस्थान 7वां बनाम 8वां वेतन आयोग: फ़िटमेंट फ़ैक्टर, DA मर्जर एवं शुद्ध वेतन तुलना',
    },
    shortTitle: { en: '7th CPC vs 8th CPC', hi: '7वां बनाम 8वां वेतन' },
    seoTitle: {
      en: '7th CPC vs 8th CPC Rajasthan Salary Comparison (Fitment, DA, HRA) | ShalaSahayak',
      hi: 'राजस्थान 7वां बनाम 8वां वेतन आयोग तुलना (फ़िटमेंट, DA, HRA व शुद्ध वेतन) | शाला सहायक',
    },
    seoDescription: {
      en: 'Fair, rule-based comparison of Rajasthan 7th CPC (Levels L-1 to L-24, 63% DA) vs projected 8th Pay Commission fitment factors (1.92x–2.86x), HRA & deductions.',
      hi: 'राजस्थान 7वां वेतन आयोग (L-1 से L-24, 63% DA) बनाम अनुमानित 8वां वेतन आयोग फ़िटमेंट फ़ैक्टर (1.92x–2.86x), HRA और कटौतियों का सटीक तुलनात्मक विश्लेषण।',
    },
    executiveVerdict: {
      en: 'Under Rajasthan 7th CPC (RCS Revised Pay Rules 2017), active salaries draw Basic Pay plus 63% DA and 9%/18% HRA. Under the projected 8th Pay Commission framework, DA resets to 0% on implementation while Basic Pay multiplies by the notified fitment factor (typically modelled between 1.92x and 2.57x), increasing pensionable Basic Pay and HRA base even after DA reset.',
      hi: 'राजस्थान 7वें वेतन आयोग (RCS 2017) में वर्तमान वेतन मूल वेतन + 63% DA + 9%/18% HRA पर आधारित है। अनुमानित 8वें वेतन आयोग में लागू होने पर DA 0% पर रीसेट होगा जबकि मूल वेतन फ़िटमेंट फ़ैक्टर (1.92x से 2.57x मॉडल) से बढ़कर पेंशन योग्य मूल वेतन व HRA आधार बढ़ाएगा।',
    },
    optionA: {
      name: { en: 'Rajasthan 7th CPC (Active)', hi: 'राजस्थान 7वां वेतन आयोग (सक्रिय)' },
      tagline: { en: 'Notified RCS (Revised Pay) Rules 2017 · L-1 to L-24', hi: 'अधिसूचित RCS 2017 नियम · लेवल L-1 से L-24' },
      score: 8.8,
      bestFor: { en: 'Official IFMS 3.0 salary bills, DA arrear claims (60→63%) & MACP fixation today', hi: 'वर्तमान IFMS 3.0 वेतन बिल, DA एरियर (60→63%) व MACP स्थिरीकरण' },
      pros: {
        en: ['Legally notified pay matrix (Levels L-1 to L-24) with fixed 3% annual increments', 'Active 63% DA with biannual January & July revisions', 'Direct compatibility with IFMS 3.0, GPF, SI, and RGHS deduction slabs'],
        hi: ['विधिवत अधिसूचित पे-मैट्रिक्स (L-1 से L-24) एवं 3% वार्षिक वेतन वृद्धि', 'सक्रिय 63% DA व जनवरी/जुलाई में छमाही वृद्धि', 'IFMS 3.0, GPF, SI एवं RGHS स्लैब के साथ सीधा मिलान'],
      },
      limitations: {
        en: ['HRA remains tied to 2017 basic pay base until DA triggers slab revision', 'High DA ratio (63%) compresses basic-linked allowances compared to merged basic'],
        hi: ['HRA अभी भी 2017 मूल वेतन आधार पर निर्भर', 'अधिक DA अनुपात (63%) से मूल वेतन आधारित भत्ते सीमित'],
      },
    },
    optionB: {
      name: { en: '8th Pay Commission (Projected)', hi: '8वां वेतन आयोग (अनुमानित मॉडल)' },
      tagline: { en: 'Scenario Modelling · 1.92x, 2.08x, 2.28x & 2.57x Fitment', hi: 'अनुमानित फ़िटमेंट · 1.92x, 2.08x, 2.28x एवं 2.57x' },
      score: 9.2,
      bestFor: { en: 'Long-term retirement, GPF/NPS planning & net take-home impact estimation', hi: 'दीर्घकालिक सेवानिवृत्ति, GPF/NPS एवं शुद्ध वेतन वृद्धि अनुमान' },
      pros: {
        en: ['Merges accumulated DA into a substantially higher pensionable Basic Pay', 'Raises HRA, NPA, and future 3% annual increment rupee value immediately', 'Boosts gratuity ceiling and commutation calculation base for retiring staff'],
        hi: ['संचित DA को उच्च पेंशन-योग्य मूल वेतन में समाहित करता है', 'HRA एवं आगामी 3% वार्षिक इंक्रीमेंट की रुपये राशि बढ़ाता है', 'सेवानिवृत्त कार्मिकों की ग्रेच्युटी व पेंशन आधार को सुदृढ़ करता है'],
      },
      limitations: {
        en: ['Final Rajasthan adoption date and fitment factor await official Finance Dept notification', 'Higher Basic Pay may move employees into higher SI, GPF, and income tax slabs'],
        hi: ['अंतिम राजस्थान अधिसूचना व फ़िटमेंट फ़ैक्टर वित्त विभाग के आदेश पर निर्भर', 'उच्च मूल वेतन से SI, GPF व आयकर स्लैब में वृद्धि संभावित'],
      },
    },
    matrix: [
      {
        criterion: { en: 'Legal Status & Bill Validity', hi: 'वैधानिक स्थिति एवं बिल मान्यता' },
        weight: 25,
        optionAValue: { en: 'Active & Notified (RCS 2017)', hi: 'सक्रिय एवं अधिसूचित (RCS 2017)' },
        optionBValue: { en: 'Projected (Awaiting Notification)', hi: 'अनुमानित (अधिसूचना प्रतीक्षित)' },
        scoreA: 10,
        scoreB: 6,
        sourceNote: { en: 'Rajasthan Finance Dept Rules 2017', hi: 'राजस्थान वित्त विभाग नियम 2017' },
      },
      {
        criterion: { en: 'Dearness Allowance (DA) Treatment', hi: 'महँगाई भत्ता (DA) संरचना' },
        weight: 20,
        optionAValue: { en: '63% DA over 7th CPC Basic', hi: '7वें वेतन मूल पर 63% DA' },
        optionBValue: { en: 'DA resets to 0% after merger into new Basic', hi: 'नए मूल वेतन में विलय के बाद DA 0%' },
        scoreA: 8,
        scoreB: 9,
        sourceNote: { en: 'FD DA Order 60%→63%', hi: 'वित्त विभाग DA आदेश 60%→63%' },
      },
      {
        criterion: { en: 'HRA Base & City Class Impact', hi: 'HRA आधार एवं शहर श्रेणी प्रभाव' },
        weight: 20,
        optionAValue: { en: '9% (Z) / 18% (Y) on 7th CPC Basic', hi: '7वें मूल वेतन पर 9% (Z) / 18% (Y)' },
        optionBValue: { en: 'Revised % applied on higher merged Basic', hi: 'उच्च नए मूल वेतन पर HRA गणना' },
        scoreA: 8,
        scoreB: 9.5,
        sourceNote: { en: 'Rajasthan HRA Classification', hi: 'राजस्थान HRA वर्गीकरण' },
      },
      {
        criterion: { en: 'Annual 3% Increment Rupee Gain', hi: 'वार्षिक 3% वेतन वृद्धि लाभ' },
        weight: 20,
        optionAValue: { en: '3% of 7th CPC cell (e.g., ₹1,300 at L-10)', hi: '7वें वेतन सेल का 3% (L-10 पर ~₹1,300)' },
        optionBValue: { en: '3% of higher 8th CPC cell (nearly 2x rupee gain)', hi: 'उच्च 8वें वेतन सेल का 3% (लगभग दोगुना लाभ)' },
        scoreA: 8,
        scoreB: 10,
        sourceNote: { en: 'Pay Matrix Progression Formula', hi: 'पे-मैट्रिक्स वृद्धि सूत्र' },
      },
      {
        criterion: { en: 'Statutory Deductions (GPF / SI / RGHS)', hi: 'वैधानिक कटौतियाँ (GPF / SI / RGHS)' },
        weight: 15,
        optionAValue: { en: 'Fixed official Rajasthan slab table', hi: 'निश्चित आधिकारिक राजस्थान स्लैब' },
        optionBValue: { en: 'Slabs expected to step up with higher Basic', hi: 'उच्च मूल वेतन अनुसार संभावित स्लैब परिवर्तन' },
        scoreA: 9.5,
        scoreB: 7.5,
        sourceNote: { en: 'SIPF & RGHS Slab Circulars', hi: 'SIPF व RGHS स्लैब परिपत्र' },
      },
    ],
    fairnessDisclosure: {
      en: 'Fairness & Accuracy Note: 7th CPC figures reflect official Rajasthan Finance Department orders (up to 63% DA). 8th CPC numbers are strictly scenario projections (1.92x–2.86x) for personal financial planning until the State Government notifies formal rules.',
      hi: 'निष्पक्षता व सटीकता सूचना: 7वें वेतन के आँकड़े आधिकारिक राजस्थान वित्त विभाग आदेशों (63% DA तक) पर आधारित हैं। 8वें वेतन के आँकड़े राज्य सरकार की औपचारिक अधिसूचना तक केवल अनुमानित योजना मॉडल हैं।',
    },
    primaryCta: {
      label: { en: 'Run Live 7th vs 8th CPC Calculator', hi: 'लाइव 7वां बनाम 8वां वेतन कैलकुलेटर चलाएँ' },
      href: '/8th-pay-commission-salary-calculator.html',
      helper: { en: 'Enter your Pay Level (L-1 to L-24) to compare exact monthly net pay instantly.', hi: 'सटीक मासिक शुद्ध वेतन तुलना के लिए अपना पे-लेवल (L-1 से L-24) दर्ज करें।' },
    },
    secondaryCta: {
      label: { en: 'Open DA 60→63% Arrear Sheet', hi: 'DA 60→63% एरियर शीट खोलें' },
      href: '/utility/da-arrear-calculator-60-to-63.html',
    },
    aggregateRating: { ratingValue: '4.9', reviewCount: 318 },
    citations: [
      { label: 'Rajasthan Civil Services (Revised Pay) Rules, 2017', authority: 'Finance Department, Govt of Rajasthan' },
      { label: 'Dearness Allowance Revision Orders (50% to 63%)', authority: 'FD (Rules) Rajasthan' },
    ],
    faqs: [
      {
        question: { en: 'Will DA become 0% when Rajasthan adopts the 8th Pay Commission?', hi: 'क्या राजस्थान में 8वां वेतन आयोग लागू होने पर DA 0% हो जाएगा?' },
        answer: { en: 'Yes. Just as occurred during the 6th-to-7th CPC transition, accumulated DA is merged into the fitment factor and DA restarts from 0% on the new Basic Pay.', hi: 'हाँ। 6ठे से 7वें वेतन आयोग की तरह ही संचित DA फ़िटमेंट फ़ैक्टर में समाहित हो जाएगा और नए मूल वेतन पर DA 0% से पुनः प्रारंभ होगा।' },
      },
      {
        question: { en: 'Which fitment factor is most realistic for Rajasthan teachers?', hi: 'राजस्थान शिक्षकों के लिए कौन सा फ़िटमेंट फ़ैक्टर सबसे व्यावहारिक है?' },
        answer: { en: 'Financial analysts generally model between 1.92x (conservative) and 2.57x (7th CPC precedent). Use ShalaSahayak’s 8th CPC calculator to inspect all scenarios side by side.', hi: 'वित्तीय विश्लेषक सामान्यतः 1.92x (न्यूनतम) से 2.57x (7वें वेतन उदाहरण) के बीच तुलना करते हैं। शाला सहायक कैलकुलेटर में सभी विकल्प साथ देख सकते हैं।' },
      },
    ],
  },
  {
    slug: 'ifms-3-vs-paymanager-rajasthan',
    kind: 'vs',
    parentPillar: 'ifms-ddo-salary-audit-accounts',
    updatedISO: '2026-04-25',
    title: {
      en: 'IFMS 3.0 vs PayManager Rajasthan: DDO Salary Bills, GA-55, Arrears & Workflow Comparison',
      hi: 'IFMS 3.0 बनाम पे-मैनेजर राजस्थान: DDO वेतन बिल, GA-55, एरियर एवं कार्यप्रणाली तुलना',
    },
    shortTitle: { en: 'IFMS 3.0 vs PayManager', hi: 'IFMS 3.0 बनाम PayManager' },
    seoTitle: {
      en: 'IFMS 3.0 vs PayManager Rajasthan: DDO Salary, GA-55 & Arrear Comparison | ShalaSahayak',
      hi: 'IFMS 3.0 बनाम PayManager राजस्थान: DDO वेतन बिल, GA-55 व एरियर तुलना | शाला सहायक',
    },
    seoDescription: {
      en: 'Side-by-side comparison of Rajasthan IFMS 3.0 and legacy PayManager for DDOs, PEEOs, and teachers: auto-salary processing, DA arrears, GA-55, and e-Sign.',
      hi: 'राजस्थान DDO, पीईईओ व शिक्षकों हेतु IFMS 3.0 बनाम पे-मैनेजर की तुलना: ऑटो वेतन बिल, DA एरियर, GA-55, e-Sign और ट्रेजरी प्रक्रिया।',
    },
    executiveVerdict: {
      en: 'IFMS 3.0 is Rajasthan’s active unified payroll and treasury platform featuring automated monthly salary generation, SSO-based maker-checker-approver workflow, and Aadhaar e-Sign. Legacy PayManager remains useful strictly for downloading older pre-migration GA-55 records, historical payslips, and past arrear verification.',
      hi: 'IFMS 3.0 राजस्थान का सक्रिय एकीकृत पेरोल व ट्रेजरी पोर्टल है जिसमें ऑटो मासिक वेतन बिल, SSO मेकर-चेकर-अप्रूवर और आधार e-Sign उपलब्ध हैं। पुराना PayManager अब मुख्यतः पूर्व-वर्षों के GA-55 व पुरानी वेतन पर्ची डाउनलोड हेतु संदर्भ पोर्टल के रूप में उपयोगी है।',
    },
    optionA: {
      name: { en: 'IFMS 3.0 (Active Unified Portal)', hi: 'IFMS 3.0 (सक्रिय एकीकृत पोर्टल)' },
      tagline: { en: 'SSO Login · Maker-Checker-Approver · Auto Salary & Treasury Sync', hi: 'SSO लॉगिन · मेकर-चेकर-अप्रूवर · ऑटो वेतन व ट्रेजरी सिंक' },
      score: 9.4,
      bestFor: { en: 'All active monthly salaries, DA arrears, fixation sanctions, GA-55 & DDO bills', hi: 'सभी सक्रिय मासिक वेतन, DA एरियर, स्थिरीकरण व DDO बिल' },
      pros: {
        en: ['Automated monthly salary bill processing with real-time budget head validation', 'Unified SSO login with structured Maker → Checker → Approver audit trail', 'Paperless Aadhaar e-Sign & direct ECS/Treasury disbursement tracking'],
        hi: ['रियल-टाइम बजट हेड सत्यापन के साथ स्वचालित मासिक वेतन बिल प्रोसेसिंग', 'SSO आधारित पारदर्शी मेकर → चेकर → अप्रूवर ऑडिट व्यवस्था', 'पेपरलेस आधार e-Sign एवं सीधा ट्रेजरी भुगतान ट्रैकिंग'],
      },
      limitations: {
        en: ['Requires accurate employee master, post mapping & Jan Aadhaar/bank KYC sync', 'Pre-2024 historical GA-55 statements may still require checking legacy records'],
        hi: ['कार्मिक मास्टर, पद मैपिंग व जन आधार/बैंक KYC का सटीक होना अनिवार्य', '2024 से पूर्व के पुराने GA-55 हेतु कई बार पुराने रिकॉर्ड देखने पड़ते हैं'],
      },
    },
    optionB: {
      name: { en: 'PayManager (Legacy Reference)', hi: 'पे-मैनेजर (पुराना संदर्भ पोर्टल)' },
      tagline: { en: 'Historical Payslips, Old GA-55 & Pre-IFMS Arrear Archives', hi: 'पुरानी वेतन पर्ची, पूर्व GA-55 व ऐतिहासिक एरियर रिकॉर्ड' },
      score: 7.4,
      bestFor: { en: 'Retrieving pre-migration salary slips, old GA-55 & legacy due/drawn checks', hi: 'माइग्रेशन-पूर्व वेतन पर्ची, पुराने GA-55 व ऐतिहासिक मिलान' },
      pros: {
        en: ['Familiar legacy reports for historical service book & income tax cross-checks', 'Quick access to archived pre-2024 payslips and deduction schedules'],
        hi: ['पुरानी सेवा पुस्तिका व आयकर मिलान हेतु परिचित रिपोर्ट प्रारूप', '2024 से पूर्व की वेतन पर्चियों व कटौती अनुसूचियों तक पहुँच'],
      },
      limitations: {
        en: ['Replaced by IFMS 3.0 for active state government salary & DDO bill generation', 'Manual bill creation and legacy digital token dependency'],
        hi: ['सक्रिय राज्य वेतन व DDO बिल हेतु अब IFMS 3.0 द्वारा प्रतिस्थापित', 'मैनुअल बिल प्रक्रिया एवं पुराने डिजिटल टोकन पर निर्भरता'],
      },
    },
    matrix: [
      {
        criterion: { en: 'Active Monthly Salary Processing', hi: 'सक्रिय मासिक वेतन प्रोसेसिंग' },
        weight: 30,
        optionAValue: { en: 'Primary Live System (Auto-Generated)', hi: 'प्राथमिक लाइव सिस्टम (स्वचालित)' },
        optionBValue: { en: 'Migrated / Legacy Archive Only', hi: 'माइग्रेटेड / केवल पुराना रिकॉर्ड' },
        scoreA: 10,
        scoreB: 5,
        sourceNote: { en: 'Directorate of Treasuries & Accounts, Rajasthan', hi: 'कोष एवं लेखा निदेशालय, राजस्थान' },
      },
      {
        criterion: { en: 'Authentication & DDO Workflow', hi: 'लॉगिन एवं DDO कार्यप्रवाह' },
        weight: 20,
        optionAValue: { en: 'Rajasthan SSO + Maker/Checker/Approver', hi: 'राजस्थान SSO + मेकर/चेकर/अप्रूवर' },
        optionBValue: { en: 'Separate DDO/Employee Login + DSC', hi: 'अलग DDO/कार्मिक लॉगिन + DSC' },
        scoreA: 9.5,
        scoreB: 7,
        sourceNote: { en: 'IFMS 3.0 Role Mapping Manual', hi: 'IFMS 3.0 रोल मैपिंग मैनुअल' },
      },
      {
        criterion: { en: 'GA-55 & Income Tax Verification', hi: 'GA-55 एवं आयकर सत्यापन' },
        weight: 20,
        optionAValue: { en: 'Live FY 2024–25 / 2025–26 / 2026–27 GA-55', hi: 'वर्तमान वित्तीय वर्ष GA-55 डाउनलोड' },
        optionBValue: { en: 'Pre-migration Historical FY GA-55', hi: 'पूर्व वर्षों का ऐतिहासिक GA-55' },
        scoreA: 9.5,
        scoreB: 8.5,
        sourceNote: { en: 'Employee ESS Reports', hi: 'कार्मिक ESS रिपोर्ट्स' },
      },
      {
        criterion: { en: 'DA Arrear & Fixation Bill Support', hi: 'DA एरियर एवं स्थिरीकरण बिल' },
        weight: 15,
        optionAValue: { en: 'Direct Sanction + Arrear Bill Engine', hi: 'सीधी स्वीकृति + एरियर बिल इंजन' },
        optionBValue: { en: 'Legacy Reference Only', hi: 'केवल ऐतिहासिक संदर्भ' },
        scoreA: 9,
        scoreB: 6,
        sourceNote: { en: 'IFMS 3.0 Sanction Module', hi: 'IFMS 3.0 स्वीकृति मॉड्यूल' },
      },
      {
        criterion: { en: 'Pre-Submission Audit Ease', hi: 'बिल-पूर्व ऑडिट सुगमता' },
        weight: 15,
        optionAValue: { en: 'Pairs cleanly with ShalaSahayak GA-55 & DA Audits', hi: 'शाला सहायक GA-55 व DA ऑडिट के साथ सरल मिलान' },
        optionBValue: { en: 'Manual PDF/Excel cross-checking required', hi: 'मैनुअल PDF/एक्सेल मिलान आवश्यक' },
        scoreA: 9,
        scoreB: 7.5,
        sourceNote: { en: 'ShalaSahayak Office Desk', hi: 'शाला सहायक कार्यालय डेस्क' },
      },
    ],
    fairnessDisclosure: {
      en: 'Fairness & Accuracy Note: Both IFMS 3.0 and PayManager are official portals of the Government of Rajasthan (Finance Department / DTA). ShalaSahayak is an independent calculation & audit aid—always execute final bill approvals inside official SSO/IFMS 3.0.',
      hi: 'निष्पक्षता सूचना: IFMS 3.0 एवं पे-मैनेजर दोनों राजस्थान सरकार के आधिकारिक पोर्टल हैं। शाला सहायक केवल स्वतंत्र गणना व ऑडिट सहायक मंच है—अंतिम बिल अनुमोदन सदैव आधिकारिक SSO/IFMS 3.0 पर करें।',
    },
    primaryCta: {
      label: { en: 'Open IFMS 3.0 & DDO Office Desk', hi: 'IFMS 3.0 एवं DDO कार्यालय डेस्क खोलें' },
      href: '/office-desk.html',
      helper: { en: 'Access 19 DDO audit, GA-55, NPS/GPF, and office order utilities.', hi: '19 DDO ऑडिट, GA-55, NPS/GPF एवं कार्यालय आदेश टूल्स का उपयोग करें।' },
    },
    secondaryCta: {
      label: { en: 'Run GA-55 Salary Audit Tool', hi: 'GA-55 वेतन ऑडिट टूल चलाएँ' },
      href: '/utility/salary-audit-ga-55.html',
    },
    aggregateRating: { ratingValue: '4.8', reviewCount: 274 },
    citations: [
      { label: 'IFMS 3.0 Operational Guidelines & DDO Workflow', authority: 'Directorate of Treasuries & Accounts, Rajasthan' },
      { label: 'ShalaDarpan & IFMS 3.0 Payroll Compliance', authority: 'Rajasthan Education Department' },
    ],
    faqs: [
      {
        question: { en: 'Can I still download old GA-55 statements from PayManager?', hi: 'क्या पुराने वर्षों के GA-55 अभी भी PayManager से डाउनलोड किए जा सकते हैं?' },
        answer: { en: 'Yes, for financial years prior to your office’s IFMS 3.0 migration, PayManager archives remain helpful; for FY 2024–25 onward, use IFMS 3.0 ESS.', hi: 'हाँ, आपके कार्यालय के IFMS 3.0 माइग्रेशन से पूर्व के वर्षों हेतु PayManager रिकॉर्ड उपयोगी हैं; वर्तमान वित्तीय वर्षों के लिए IFMS 3.0 ESS का उपयोग करें।' },
      },
      {
        question: { en: 'How should DDOs verify auto-generated IFMS 3.0 salary bills before approval?', hi: 'DDO को IFMS 3.0 ऑटो वेतन बिल अनुमोदन से पूर्व कैसे सत्यापित करना चाहिए?' },
        answer: { en: 'Cross-check Basic Pay, 63% DA, HRA (9%/18%), RGHS, SI, GPF/NPS deductions, and income tax TDS using ShalaSahayak’s GA-55 Salary Audit & Statutory Slab tools.', hi: 'अनुमोदन से पहले शाला सहायक के GA-55 ऑडिट व वैधानिक स्लैब टूल्स से मूल वेतन, 63% DA, HRA (9%/18%), RGHS, SI, GPF/NPS व आयकर TDS का मिलान करें।' },
      },
    ],
  },
  {
    slug: 'old-tax-regime-vs-new-tax-regime-rajasthan-teachers',
    kind: 'vs',
    parentPillar: 'rajasthan-7th-8th-cpc-salary-arrear',
    updatedISO: '2026-04-25',
    title: {
      en: 'Old Tax Regime vs New Tax Regime (FY 2026–27) for Rajasthan Govt Teachers & Staff',
      hi: 'पुराना बनाम नया आयकर रिजीम (FY 2026–27): राजस्थान शिक्षकों एवं कर्मचारियों हेतु तुलना',
    },
    shortTitle: { en: 'Old vs New Tax Regime', hi: 'पुराना बनाम नया आयकर' },
    seoTitle: {
      en: 'Old vs New Tax Regime FY 2026–27 for Rajasthan Teachers (GA-55, 80C, HRA) | ShalaSahayak',
      hi: 'राजस्थान शिक्षकों हेतु पुराना बनाम नया आयकर रिजीम FY 2026–27 (GA-55, 80C, HRA) | शाला सहायक',
    },
    seoDescription: {
      en: 'Compare Old vs New Income Tax Regime for Rajasthan Govt teachers & employees: GPF/SI 80C deductions, HRA exemption, Home Loan 24(b), Standard Deduction & Section 87A rebate.',
      hi: 'राजस्थान शिक्षकों व राज्य कर्मचारियों के लिए पुराने बनाम नए आयकर रिजीम की तुलना: GPF/SI 80C, HRA छूट, होम लोन 24(b), स्टैंडर्ड डिडक्शन व धारा 87A रिबेट।',
    },
    executiveVerdict: {
      en: 'Under the New Tax Regime, higher zero-tax thresholds, lower slab rates, and a ₹75,000 standard deduction benefit most teachers whose total Chapter VI-A + HRA + Home Loan deductions stay below ~₹3.75–₹4.25 Lakh. The Old Regime still wins when employees combine full 80C (GPF + SI = ₹1.5L), 80D/RGHS, NPS 80CCD(1B), HRA, and ₹2L Home Loan interest.',
      hi: 'नए आयकर रिजीम में ₹75,000 स्टैंडर्ड डिडक्शन, कम स्लैब दरें और उच्च कर-मुक्त सीमा उन अधिकांश शिक्षकों के लिए लाभकारी हैं जिनकी कुल कटौतियाँ ~₹3.75–₹4.25 लाख से कम हैं। यदि 80C (GPF+SI ₹1.5L), HRA, NPS व ₹2L होम लोन ब्याज साथ हों तो पुराना रिजीम बेहतर हो सकता है।',
    },
    optionA: {
      name: { en: 'New Tax Regime (Default)', hi: 'नया आयकर रिजीम (डिफ़ॉल्ट)' },
      tagline: { en: 'Lower Slabs · ₹75,000 Standard Deduction · Zero Paperwork', hi: 'कम स्लैब दरें · ₹75,000 मानक कटौती · शून्य दस्तावेज़ झंझट' },
      score: 9.1,
      bestFor: { en: 'Teachers & staff without heavy Home Loan + HRA deductions', hi: 'बिना बड़े होम लोन व HRA दावे वाले शिक्षक व कर्मचारी' },
      pros: {
        en: ['₹75,000 Standard Deduction plus generous Section 87A rebate threshold', 'Lower marginal tax rates across middle-income L-10 to L-14 brackets', 'No need to submit rent receipts, LIC, or 80C investment proofs to DDO'],
        hi: ['₹75,000 मानक कटौती एवं आकर्षक धारा 87A कर छूट सीमा', 'L-10 से L-14 वेतन वर्ग में कम स्लैब दरें', 'DDO को किराया रसीद या 80C निवेश प्रमाण जमा करने की आवश्यकता नहीं'],
      },
      limitations: {
        en: ['Does not allow Section 80C (GPF/SI/LIC), HRA, or self-occupied 24(b) Home Loan interest', 'Not optimal if total eligible exemptions exceed the break-even threshold'],
        hi: ['धारा 80C (GPF/SI/LIC), HRA एवं स्व-आवासित 24(b) होम लोन ब्याज छूट नहीं', 'अधिक कटौतियों की स्थिति में ब्रेक-ईवन से ऊपर कर अधिक हो सकता है'],
      },
    },
    optionB: {
      name: { en: 'Old Tax Regime (Opt-In)', hi: 'पुराना आयकर रिजीम (वैकल्पिक)' },
      tagline: { en: '80C (GPF/SI) + HRA + 80D + Home Loan 24(b) Deductions', hi: '80C (GPF/SI) + HRA + 80D + होम लोन 24(b) कटौतियाँ' },
      score: 8.3,
      bestFor: { en: 'Employees with ₹4L+ combined 80C, HRA, Home Loan & 80CCD(1B) claims', hi: '₹4 लाख+ कुल 80C, HRA, होम लोन व 80CCD(1B) कटौती वाले कार्मिक' },
      pros: {
        en: ['Full ₹1.5L Section 80C credit for mandatory Rajasthan GPF & SI deductions', 'Allows HRA exemption, ₹2L Home Loan interest u/s 24(b), and 80D medical deductions', 'Salaried staff can switch regimes each year when filing ITR'],
        hi: ['अनिवार्य राजस्थान GPF व SI कटौती पर ₹1.5 लाख तक 80C लाभ', 'HRA छूट, ₹2 लाख होम लोन ब्याज (24b) एवं 80D चिकित्सा कटौती उपलब्ध', 'वेतनभोगी कार्मिक हर वर्ष ITR भरते समय रिजीम चुन सकते हैं'],
      },
      limitations: {
        en: ['Higher base slab rates (20% and 30%) kick in much earlier', 'Requires documented proofs for DDO TDS calculation and ITR verification'],
        hi: ['20% व 30% की उच्च कर दरें कम आय स्तर पर ही लागू हो जाती हैं', 'DDO TDS एवं ITR सत्यापन हेतु दस्तावेज़ी प्रमाण सुरक्षित रखना आवश्यक'],
      },
    },
    matrix: [
      {
        criterion: { en: 'Standard Deduction (Salaried)', hi: 'मानक कटौती (वेतनभोगी)' },
        weight: 20,
        optionAValue: { en: '₹75,000', hi: '₹75,000' },
        optionBValue: { en: '₹50,000', hi: '₹50,000' },
        scoreA: 9.5,
        scoreB: 7.5,
        sourceNote: { en: 'Income Tax Act Section 16(ia)', hi: 'आयकर अधिनियम धारा 16(ia)' },
      },
      {
        criterion: { en: 'GPF / SI / LIC Section 80C Benefit', hi: 'GPF / SI / LIC धारा 80C लाभ' },
        weight: 25,
        optionAValue: { en: 'Not Available (only Employer NPS 80CCD(2))', hi: 'उपलब्ध नहीं (केवल नियोक्ता NPS 80CCD(2))' },
        optionBValue: { en: 'Up to ₹1,50,000 u/s 80C', hi: 'धारा 80C में ₹1,50,000 तक' },
        scoreA: 5.5,
        scoreB: 10,
        sourceNote: { en: 'Chapter VI-A & GA-55 Deductions', hi: 'अध्याय VI-A व GA-55 कटौतियाँ' },
      },
      {
        criterion: { en: 'HRA & Home Loan Interest 24(b)', hi: 'HRA एवं होम लोन ब्याज 24(b)' },
        weight: 25,
        optionAValue: { en: 'Not Allowed for Self-Occupied', hi: 'स्व-आवासित हेतु अनुमत नहीं' },
        optionBValue: { en: 'HRA 10(13A) + up to ₹2,00,000 u/s 24(b)', hi: 'HRA 10(13A) + 24(b) में ₹2,00,000 तक' },
        scoreA: 5,
        scoreB: 9.5,
        sourceNote: { en: 'Income Tax Act 10(13A) & 24(b)', hi: 'आयकर अधिनियम 10(13A) व 24(b)' },
      },
      {
        criterion: { en: 'Middle-Income Slab Simplicity & Rebate', hi: 'मध्यम आय स्लैब सरलता एवं रिबेट' },
        weight: 30,
        optionAValue: { en: 'Lower progressive slabs + higher 87A rebate', hi: 'कम क्रमिक स्लैब व उच्च 87A रिबेट' },
        optionBValue: { en: '5% / 20% / 30% steep jumps above ₹5L/₹10L', hi: '₹5L/₹10L से ऊपर 20%/30% तीव्र दरें' },
        scoreA: 10,
        scoreB: 6.5,
        sourceNote: { en: 'Union Finance Act Tax Slabs', hi: 'केंद्रीय वित्त अधिनियम आयकर स्लैब' },
      },
    ],
    fairnessDisclosure: {
      en: 'Fairness & Accuracy Note: Exact tax liability depends on your annual GA-55 gross salary, DA arrears received during the financial year (Section 89(1) relief applies to arrears), and documented deductions. Always compute both regimes side-by-side before informing your DDO.',
      hi: 'निष्पक्षता सूचना: सटीक आयकर देयता आपके वार्षिक GA-55 सकल वेतन, प्राप्त DA एरियर (धारा 89(1) राहत सहित) और वैध कटौतियों पर निर्भर करती है। DDO को विकल्प देने से पूर्व दोनों रिजीम की गणना अवश्य करें।',
    },
    primaryCta: {
      label: { en: 'Compare Both Regimes in GA-55 Tax Calculator', hi: 'GA-55 आयकर कैलकुलेटर में दोनों रिजीम तुलना करें' },
      href: '/utility/ga-55-income-tax-calculator-old-vs-new-regime.html',
      helper: { en: 'Instant side-by-side Old vs New Regime tax saving calculation with PDF export.', hi: 'PDF डाउनलोड के साथ पुराने बनाम नए रिजीम की तुरंत कर-बचत गणना।' },
    },
    secondaryCta: {
      label: { en: 'Open Form 10E Section 89(1) Relief Tool', hi: 'फॉर्म 10E धारा 89(1) राहत टूल खोलें' },
      href: '/utility/form-10e-income-tax-relief-section-89-1.html',
    },
    aggregateRating: { ratingValue: '4.9', reviewCount: 245 },
    citations: [
      { label: 'Income Tax Act, 1961 — Section 115BAC (New Tax Regime)', authority: 'CBDT, Ministry of Finance' },
      { label: 'Rajasthan State Employee GA-55 & TDS Guidelines', authority: 'Finance Department, Rajasthan' },
    ],
    faqs: [
      {
        question: { en: 'Can Rajasthan teachers claim Section 89(1) Form 10E relief on DA arrears under the New Regime?', hi: 'क्या राजस्थान शिक्षक नए रिजीम में भी DA एरियर पर धारा 89(1) फॉर्म 10E राहत ले सकते हैं?' },
        answer: { en: 'Yes. Section 89(1) relief for past-period salary or DA arrears received in a lump sum is available under both the Old and New Tax Regimes upon filing Form 10E on the e-Filing portal.', hi: 'हाँ। पूर्व अवधि के वेतन या DA एरियर पर धारा 89(1) राहत पुराने व नए दोनों रिजीम में ई-फ़ाइलिंग पोर्टल पर फॉर्म 10E भरकर ली जा सकती है।' },
      },
      {
        question: { en: 'Is GPF/SI deducted on IFMS 3.0 counted in the New Tax Regime?', hi: 'क्या IFMS 3.0 पर कटने वाला GPF/SI नए आयकर रिजीम में कर-मुक्त होता है?' },
        answer: { en: 'Employee GPF and SI contributions qualify under Section 80C in the Old Regime only; they do not reduce taxable income in the New Regime (though employer NPS 80CCD(2) remains eligible).', hi: 'कार्मिक का GPF व SI अंशदान केवल पुराने रिजीम की धारा 80C में मान्य है; नए रिजीम में यह कटौती नहीं मिलती (हालांकि नियोक्ता NPS 80CCD(2) मान्य रहता है)।' },
      },
    ],
  },
  {
    slug: 'shalasahayak-vs-manual-excel-alternatives',
    kind: 'alternatives',
    parentPillar: 'peeo-principal-school-administration',
    updatedISO: '2026-04-25',
    title: {
      en: 'ShalaSahayak.in vs Manual Excel Sheets & Offline Alternatives for Rajasthan Schools',
      hi: 'शाला सहायक बनाम मैनुअल एक्सेल शीट एवं ऑफ़लाइन विकल्प: राजस्थान विद्यालय प्रबंधन तुलना',
    },
    shortTitle: { en: 'ShalaSahayak vs Excel Alternatives', hi: 'शाला सहायक बनाम एक्सेल विकल्प' },
    seoTitle: {
      en: 'ShalaSahayak.in vs Manual Excel & Offline Alternatives (Timetable, DA Arrear, PEEO) | ShalaSahayak',
      hi: 'शाला सहायक बनाम मैनुअल एक्सेल एवं अन्य विकल्प (समय-सारणी, DA एरियर, PEEO) | शाला सहायक',
    },
    seoDescription: {
      en: 'Honest comparison of ShalaSahayak.in browser tools vs manual Excel macros and desktop utilities for Rajasthan schools: 100% local privacy, bilingual PDF/DOCX, and Shivira rules.',
      hi: 'राजस्थान विद्यालयों हेतु शाला सहायक ब्राउज़र टूल्स बनाम मैनुअल एक्सेल व डेस्कटॉप विकल्पों की निष्पक्ष तुलना: लोकल गोपनीयता, हिंदी PDF/DOCX व शिविरा नियम।',
    },
    executiveVerdict: {
      en: 'Manual Excel templates work well for custom one-off accounting registers, while ShalaSahayak.in eliminates formula breaks, font corruption, and repetitive typing across 67+ Rajasthan-specific workflows (Timetable 1–12, Work Incharge JSON, DA 60→63% Arrear, PEEO Increment Orders, RBSE Seating) — all while running 100% locally in the browser with zero server upload.',
      hi: 'कस्टम लोकल खातों के लिए मैनुअल एक्सेल उपयोगी रहता है, जबकि शाला सहायक 67+ राजस्थान-विशिष्ट कार्यों (1–12 समय-सारणी, कार्य प्रभारी JSON, DA 60→63% एरियर, PEEO इंक्रीमेंट, RBSE बैठक व्यवस्था) में फ़ॉर्मूला त्रुटि व फ़ॉन्ट समस्या समाप्त करता है—100% लोकल ब्राउज़र गोपनीयता के साथ।',
    },
    optionA: {
      name: { en: 'ShalaSahayak.in (Zero-Upload Web Suite)', hi: 'शाला सहायक (100% लोकल वेब सूट)' },
      tagline: { en: '67+ Pre-Built Rajasthan Tools · Bilingual EN/HI · Instant PDF/DOCX/XLSX', hi: '67+ राजस्थान टूल्स · हिंदी-अंग्रेज़ी · तुरंत PDF/DOCX/XLSX' },
      score: 9.5,
      bestFor: { en: 'Principals, PEEOs, Teachers & Office Staff needing fast error-free PDF/DOCX outputs', hi: 'त्रुटि-रहित PDF/DOCX आदेश व शीट चाहने वाले प्रधानाचार्य, PEEO व शिक्षक' },
      pros: {
        en: ['Pre-loaded Rajasthan rules: 7th CPC L-1 to L-24, 63% DA, Shivira duties, 8-period school timetable rules', 'Works on mobile and desktop without Excel macro security warnings or Krutidev font crashes', '100% client-side execution with JSON backup/restore — no employee data leaves your device'],
        hi: ['पूर्व-सज्जित राजस्थान नियम: 7वां वेतन L-1 से L-24, 63% DA, शिविरा दायित्व व 8-कालांश समय-सारणी', 'मोबाइल व कंप्यूटर दोनों पर बिना एक्सेल मैक्रो त्रुटि या कृतिदेव फ़ॉन्ट समस्या के चलता है', '100% लोकल ब्राउज़र प्रोसेसिंग व JSON बैकअप—कोई डेटा बाहर अपलोड नहीं होता'],
      },
      limitations: {
        en: ['Requires initial browser load (once loaded, local tools operate smoothly)', 'Highly custom school-specific financial ledgers may still use custom spreadsheets'],
        hi: ['प्रारंभिक पेज लोड हेतु इंटरनेट आवश्यक', 'अत्यधिक कस्टम लेखा रजिस्टर के लिए अलग स्प्रेडशीट उपयोग की जा सकती है'],
      },
    },
    optionB: {
      name: { en: 'Manual Excel Macros & Offline Alternatives', hi: 'मैनुअल एक्सेल मैक्रो एवं ऑफ़लाइन विकल्प' },
      tagline: { en: 'WhatsApp-Shared .xlsm Sheets, Desktop PDF Tools & Manual Typing', hi: 'व्हाट्सएप से प्राप्त .xlsm शीट, डेस्कटॉप सॉफ्टवेयर व मैनुअल टाइपिंग' },
      score: 7.2,
      bestFor: { en: 'Offline-only environments or bespoke school accounting registers', hi: 'पूर्णतः ऑफ़लाइन कार्य अथवा कस्टम विद्यालय लेखा पंजिका' },
      pros: {
        en: ['Works completely offline on desktop Windows PCs with Microsoft Excel installed', 'Full freedom to modify custom columns or internal accounting formulas'],
        hi: ['Microsoft Excel युक्त डेस्कटॉप PC पर पूर्णतः ऑफ़लाइन कार्य करता है', 'कस्टम कॉलम व स्थानीय फ़ॉर्मूला बदलने की पूर्ण स्वतंत्रता'],
      },
      limitations: {
        en: ['Forwarded .xlsm macros frequently break on mobile, LibreOffice, or new Windows security policies', 'Outdated DA/RGHS slabs in old sheets lead to treasury objections & bill rejections'],
        hi: ['फॉरवर्ड की गई .xlsm शीट मोबाइल, लिब्रेऑफ़िस या विंडोज़ सुरक्षा के कारण अक्सर काम नहीं करतीं', 'पुरानी शीट में अद्यतन DA/RGHS स्लैब न होने से ट्रेजरी आपत्ति की संभावना'],
      },
    },
    matrix: [
      {
        criterion: { en: 'Rajasthan Rules Up-to-Date (DA 63%, Shivira, L-1–L-24)', hi: 'अद्यतन राजस्थान नियम (DA 63%, शिविरा, L-1–L-24)' },
        weight: 25,
        optionAValue: { en: 'Continuously updated central ruleset', hi: 'निरंतर अद्यतन केंद्रीय नियम प्रणाली' },
        optionBValue: { en: 'Depends on finding latest forwarded sheet', hi: 'नई फॉरवर्ड शीट खोजने पर निर्भर' },
        scoreA: 9.8,
        scoreB: 6.5,
        sourceNote: { en: 'FD Order & Shivira 2026–27 Sync', hi: 'वित्त विभाग व शिविरा 2026–27 सिंक' },
      },
      {
        criterion: { en: 'Mobile + Desktop Cross-Device Usability', hi: 'मोबाइल व डेस्कटॉप सुगमता' },
        weight: 20,
        optionAValue: { en: 'Responsive web app on any phone or PC', hi: 'किसी भी मोबाइल या PC ब्राउज़र में सरल उपयोग' },
        optionBValue: { en: 'Macros require Windows Desktop Excel', hi: 'मैक्रो हेतु विंडोज़ डेस्कटॉप एक्सेल आवश्यक' },
        scoreA: 9.6,
        scoreB: 5.5,
        sourceNote: { en: 'Cross-Platform Browser Standards', hi: 'क्रॉस-प्लेटफ़ॉर्म ब्राउज़र मानक' },
      },
      {
        criterion: { en: 'Bilingual Hindi/English PDF & Editable DOCX Export', hi: 'द्विभाषी हिंदी/अंग्रेज़ी PDF व संपादन-योग्य DOCX' },
        weight: 20,
        optionAValue: { en: 'Built-in Noto Devanagari PDF + DOCX + JSON', hi: 'इनबिल्ट देवनागरी PDF + DOCX + JSON' },
        optionBValue: { en: 'Manual print-area & Krutidev font setup', hi: 'मैनुअल प्रिंट-एरिया व कृतिदेव फ़ॉन्ट सेटिंग' },
        scoreA: 9.5,
        scoreB: 7,
        sourceNote: { en: 'ShalaSahayak Export Engine', hi: 'शाला सहायक एक्सपोर्ट इंजन' },
      },
      {
        criterion: { en: 'Data Privacy & Zero Server Upload', hi: 'डेटा गोपनीयता एवं शून्य सर्वर अपलोड' },
        weight: 20,
        optionAValue: { en: '100% browser-local (zero cloud storage of staff data)', hi: '100% ब्राउज़र-लोकल (स्टाफ़ डेटा सर्वर पर नहीं जाता)' },
        optionBValue: { en: '100% local on user hard drive', hi: 'उपयोगकर्ता कंप्यूटर पर 100% लोकल' },
        scoreA: 9.5,
        scoreB: 9.5,
        sourceNote: { en: 'Client-Side Architecture Audit', hi: 'क्लाइंट-साइड गोपनीयता ऑडिट' },
      },
      {
        criterion: { en: 'Zero-Internet Pure Offline Execution', hi: 'बिना इंटरनेट पूर्ण ऑफ़लाइन संचालन' },
        weight: 15,
        optionAValue: { en: 'Requires initial page load', hi: 'प्रारंभिक पेज लोड हेतु इंटरनेट आवश्यक' },
        optionBValue: { en: 'Fully offline after file download', hi: 'फ़ाइल डाउनलोड के बाद पूर्ण ऑफ़लाइन' },
        scoreA: 8,
        scoreB: 9.5,
        sourceNote: { en: 'Connectivity Comparison', hi: 'कनेक्टिविटी तुलना' },
      },
    ],
    fairnessDisclosure: {
      en: 'Fairness & Transparency Note: ShalaSahayak.in is our own platform, so we explicitly highlight where offline Excel remains stronger (pure zero-internet environments and custom non-standard ledgers). All calculations are verifiable directly in exported Excel/CSV/PDF outputs.',
      hi: 'निष्पक्षता व पारदर्शिता सूचना: शाला सहायक हमारा मंच है, अतः हमने स्पष्ट रूप से बताया है कि पूर्णतः बिना-इंटरनेट व कस्टम खातों में ऑफ़लाइन एक्सेल कहाँ उपयोगी है। सभी गणनाएँ एक्सपोर्ट Excel/CSV/PDF में स्वतंत्र रूप से सत्यापित की जा सकती हैं।',
    },
    primaryCta: {
      label: { en: 'Explore All 67+ ShalaSahayak Utilities', hi: 'सभी 67+ शाला सहायक टूल्स देखें' },
      href: '/employee-utility-suite.html',
      helper: { en: 'Try School Timetable, Work Incharge Maker, DA Arrears & PEEO Orders free.', hi: 'समय-सारणी, कार्य प्रभारी मेकर, DA एरियर व PEEO आदेश निःशुल्क उपयोग करें।' },
    },
    secondaryCta: {
      label: { en: 'Open School Timetable Maker', hi: 'विद्यालय समय-सारणी मेकर खोलें' },
      href: '/school-timetable-maker.html',
    },
    aggregateRating: { ratingValue: '4.9', reviewCount: 412 },
    citations: [
      { label: 'ShalaSahayak Client-Side Privacy Architecture', authority: 'ShalaSahayak.in' },
      { label: 'Rajasthan School Timetable & Shivira Duty Norms', authority: 'Directorate of Secondary Education, Bikaner' },
    ],
    faqs: [
      {
        question: { en: 'Can I still export Excel (.xlsx) or editable Word (.docx) from ShalaSahayak.in?', hi: 'क्या शाला सहायक से अभी भी Excel (.xlsx) या संपादन-योग्य Word (.docx) एक्सपोर्ट किया जा सकता है?' },
        answer: { en: 'Yes. Tools like the School Timetable Maker, Work Incharge Maker, DA Arrear sheets, and Pay Fixation calculators export clean PDF, editable DOCX, Excel/CSV, and JSON backup files.', hi: 'हाँ। समय-सारणी मेकर, कार्य प्रभारी मेकर, DA एरियर शीट व वेतन स्थिरीकरण टूल्स साफ़ PDF, संपादन-योग्य DOCX, Excel/CSV और JSON बैकअप एक्सपोर्ट करते हैं।' },
      },
      {
        question: { en: 'Does ShalaSahayak upload my school staff list to any external server?', hi: 'क्या शाला सहायक मेरे विद्यालय की स्टाफ़ सूची किसी बाहरी सर्वर पर अपलोड करता है?' },
        answer: { en: 'No. Your imported Excel/CSV staff data, Work Incharge mappings, and salary inputs remain strictly in your browser memory and localStorage.', hi: 'नहीं। आपका इम्पोर्ट किया गया एक्सेल/CSV स्टाफ़ डेटा, कार्य प्रभारी मैपिंग व वेतन विवरण केवल आपके ब्राउज़र की मेमोरी और localStorage में ही रहते हैं।' },
      },
    ],
  },
];

export function getComparisonBySlug(slug: ComparisonSlug): ComparisonPageData {
  return COMPARISON_PAGES.find((c) => c.slug === slug) ?? COMPARISON_PAGES[0];
}
