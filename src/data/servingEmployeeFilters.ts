import type { BilingualText } from '../types/portal';

export type EmployeeAudience = 'serving' | 'retired';

export type ServingEmployeeFilterId =
  | 'all'
  | 'serving-all'
  | 'service-rules'
  | 'da-orders'
  | 'ga55-tax'
  | 'pay-fixation'
  | 'retired-all'
  | 'retired-pension'
  | 'retired-dr'
  | 'retired-life-rghs'
  | 'retired-tax';

export interface ServingQuickResource {
  id: string;
  href: string;
  kindLabel: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
}

export interface ServingFilterGroup {
  id: Exclude<ServingEmployeeFilterId, 'all' | 'serving-all' | 'retired-all'>;
  audience: EmployeeAudience;
  label: BilingualText;
  shortLabel: BilingualText;
  summary: BilingualText;
  /** Exact route paths highlighted by this quick filter */
  highlightedPaths: string[];
  /** Keyword signals used to highlight matching tools inside hubs & directories */
  matchKeywords: string[];
  /** Curated quick-launch cards rendered in the spotlight tray */
  quickResources: ServingQuickResource[];
}

export const ALL_VALID_SERVING_FILTERS: ServingEmployeeFilterId[] = [
  'all',
  'serving-all',
  'service-rules',
  'da-orders',
  'ga55-tax',
  'pay-fixation',
  'retired-all',
  'retired-pension',
  'retired-dr',
  'retired-life-rghs',
  'retired-tax',
];

export const SERVING_EMPLOYEE_GROUPS: ServingFilterGroup[] = [
  {
    id: 'service-rules',
    audience: 'serving',
    label: {
      hi: 'सेवा नियम (RSR 1951 व अवकाश)',
      en: 'Service Rules (RSR 1951 & Leave)',
    },
    shortLabel: {
      hi: 'सेवा नियम (RSR)',
      en: 'Service Rules',
    },
    summary: {
      hi: 'राजस्थान सेवा नियम 1951, 60 वर्ष सेवानिवृत्ति, OPS/NPS, 730-दिवस CCL, मातृत्व व RGHS नियम',
      en: 'Rajasthan Service Rules 1951, 60-yr retirement, OPS/NPS, 730-day CCL, Maternity & RGHS limits',
    },
    highlightedPaths: [
      '/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide',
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
      '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
      '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide',
      '/utility/superannuation-retirement-relieving-order',
      '/utility/docx-employee-leave-option-form-noc-formats',
    ],
    matchKeywords: [
      'rsr',
      'service rule',
      'retirement',
      'superannuation',
      'ops',
      'ccl',
      'child care',
      'maternity',
      'leave sanction',
      'medical certificate',
      'rghs',
      'children declaration',
      'divyang',
      'सेवा नियम',
      'अवकाश',
      'संतान',
      'मातृत्व',
    ],
    quickResources: [
      {
        id: 'sr-rsr-guide',
        href: '/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide',
        kindLabel: { hi: 'विस्तृत नियम', en: 'Rules Guide' },
        title: { hi: 'RSR 1951: सेवानिवृत्ति, OPS व अवकाश गाइड', en: 'RSR 1951: Retirement, OPS & Leave Guide' },
        subtitle: { hi: 'नियम 56, CL/PL, 180 दिन मातृत्व व 730 दिन CCL', en: 'Rule 56, CL/PL, 180d Maternity & 730d CCL' },
      },
      {
        id: 'sr-retire-calc',
        href: '/service-age-retirement-calculator',
        kindLabel: { hi: 'कैलकुलेटर', en: 'Calculator' },
        title: { hi: '60 वर्ष सेवानिवृत्ति व सेवा अवधि कैलकुलेटर', en: '60-Year Retirement & Service Age Calculator' },
        subtitle: { hi: '1 तारीख DOB अपवाद सहित सटीक तिथि', en: 'Exact date with 1st-of-month Rule 56' },
      },
      {
        id: 'sr-rghs-guide',
        href: '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
        kindLabel: { hi: 'RGHS नियम', en: 'RGHS Rules' },
        title: { hi: 'RGHS स्लैब 2026 व OPD लिमिट फॉर्म', en: 'RGHS 2026 Slabs & OPD Limit Form' },
        subtitle: { hi: '₹265–₹875 कटौती व ₹20,000 OPD वृद्धि', en: '₹265–₹875 slabs & ₹20,000 OPD expansion' },
      },
      {
        id: 'sr-ccl-form',
        href: '/ccl-application-form-maker',
        kindLabel: { hi: 'राजकीय प्रपत्र', en: 'Govt Form' },
        title: { hi: 'CCL आवेदन पत्र व 730-दिवस लेखा', en: 'CCL Application & 730-Day Ledger' },
        subtitle: { hi: '100% / 80% वेतन नियम सहित PDF', en: 'Print-ready PDF with 100%/80% pay rules' },
      },
      {
        id: 'sr-leave-order',
        href: '/leave-sanction-office-order-maker',
        kindLabel: { hi: 'कार्यालय आदेश', en: 'Office Order' },
        title: { hi: 'अवकाश स्वीकृति कार्यालय आदेश मेकर', en: 'Leave Sanction Office Order Maker' },
        subtitle: { hi: 'PL, मेडिकल, मातृत्व व CCL स्वीकृति प्रारूप', en: 'PL, Medical, Maternity & CCL sanction PDF' },
      },
      {
        id: 'sr-medical-cert',
        href: '/medical-sickness-fitness-certificate',
        kindLabel: { hi: 'प्रमाण-पत्र', en: 'Certificate' },
        title: { hi: 'मेडिकल अस्वस्थता व फिटनेस प्रमाण-पत्र', en: 'Medical Sickness & Fitness Certificate' },
        subtitle: { hi: 'RSR नियम 76/93 राजपत्रित/अराजपत्रित प्रारूप', en: 'RSR Rule 76/93 official proforma PDF' },
      },
    ],
  },
  {
    id: 'da-orders',
    audience: 'serving',
    label: {
      hi: 'DA आदेश (60%–63%) व एरियर',
      en: 'DA Orders (60%–63%) & Arrear',
    },
    shortLabel: {
      hi: 'DA आदेश (60–63%)',
      en: 'DA Orders',
    },
    summary: {
      hi: 'राजस्थान वित्त विभाग DA आदेश 58%→60%→63%, स्वतः देय-आहरित एरियर शीट व GPF-2004 जमा नियम',
      en: 'Rajasthan FD DA Orders 58%→60%→63%, auto Due–Drawn arrear sheets & GPF-2004 credit rules',
    },
    highlightedPaths: [
      '/guide/da-order-60-to-63-rajasthan-arrear-calculation-guide',
      '/utility/da-arrear-calculator-60-to-63',
      '/utility/da-arrear-sheet-50-to-63',
      '/utility/excel-da-arrear-60-to-63-xlsx',
      '/utility/63-percent-da-arrear-calculation-bill-guide',
      '/da-order-rajasthan-ifms-salary-slip',
      '/surrender-arrear-difference-sheet',
      '/auto-fixation-arrear-calculator',
      '/pl-surrender-order-maker',
      '/utility/excel-multi-month-salary-surrender-arrear-xlsx',
      '/utility/school-salary-arrear-order-format-1',
    ],
    matchKeywords: [
      'da order',
      'da arrear',
      '60 to 63',
      '58 to 60',
      '63%',
      'dearness allowance',
      'due drawn',
      'surrender arrear',
      'arrear',
      'महंगाई भत्ता',
      'डीए आदेश',
      'एरियर',
      'देय-आहरित',
    ],
    quickResources: [
      {
        id: 'da-guide',
        href: '/guide/da-order-60-to-63-rajasthan-arrear-calculation-guide',
        kindLabel: { hi: 'DA आदेश गाइड', en: 'DA Order Guide' },
        title: { hi: 'DA आदेश 60% से 63% व GPF-2004 एरियर गाइड', en: 'DA Order 60% to 63% & GPF-2004 Guide' },
        subtitle: { hi: 'वित्त विभाग आदेश, राउंडिंग व IFMS 3.0 बिल', en: 'FD order rules, rounding & IFMS 3.0 billing' },
      },
      {
        id: 'da-calc-60-63',
        href: '/utility/da-arrear-calculator-60-to-63',
        kindLabel: { hi: 'कैलकुलेटर', en: 'Calculator' },
        title: { hi: 'DA एरियर कैलकुलेटर (60% से 63%)', en: 'DA Arrear Calculator (60% to 63%)' },
        subtitle: { hi: 'माह-वार देय-आहरित शीट PDF व Excel', en: 'Month-wise Due–Drawn sheet PDF & Excel' },
      },
      {
        id: 'da-master-50-63',
        href: '/utility/da-arrear-sheet-50-to-63',
        kindLabel: { hi: 'मास्टर शीट', en: 'Master Sheet' },
        title: { hi: 'मास्टर DA एरियर शीट (50%–58%–60%–63%)', en: 'Master DA Arrear Sheet (50%–63%)' },
        subtitle: { hi: 'सभी ऐतिहासिक राजस्थान DA दर स्लैब', en: 'All historical Rajasthan DA rate slabs' },
      },
      {
        id: 'da-ifms-hub',
        href: '/da-order-rajasthan-ifms-salary-slip',
        kindLabel: { hi: 'IFMS हब', en: 'IFMS Hub' },
        title: { hi: 'DA आदेश PDF व IFMS 3.0 सैलरी स्लिप हब', en: 'DA Orders PDF & IFMS 3.0 Salary Slip Hub' },
        subtitle: { hi: 'नवीनतम वित्त विभाग आदेश व ट्रेजरी स्टेटस', en: 'Latest FD orders & treasury bill status' },
      },
      {
        id: 'da-surrender-diff',
        href: '/surrender-arrear-difference-sheet',
        kindLabel: { hi: 'सरेंडर अंतर', en: 'Surrender Diff' },
        title: { hi: 'सरेंडर DA एरियर अंतर शीट मेकर', en: 'Surrender DA Arrear Difference Sheet' },
        subtitle: { hi: '15-दिवस PL सरेंडर पर अंतर DA बिल', en: 'Differential DA bill on 15-day PL surrender' },
      },
      {
        id: 'da-auto-fix',
        href: '/auto-fixation-arrear-calculator',
        kindLabel: { hi: 'ऑटो एरियर', en: 'Auto Arrear' },
        title: { hi: 'ऑटो फिक्सेशन व बहु-मासिक एरियर शीट', en: 'Auto Fixation & Multi-Month Arrear Sheet' },
        subtitle: { hi: 'परिवीक्षा, MACP व पदोन्नति एरियर गणना', en: 'Probation, MACP & promotion arrear sheet' },
      },
    ],
  },
  {
    id: 'ga55-tax',
    audience: 'serving',
    label: {
      hi: 'GA-55 व आयकर प्रपत्र (FY 2026-27)',
      en: 'GA-55 & Income Tax Forms',
    },
    shortLabel: {
      hi: 'GA-55 व आयकर',
      en: 'GA-55 Forms',
    },
    summary: {
      hi: 'GA-55 वार्षिक वेतन विवरण, आयकर गणना प्रपत्र 2026-27 (पुरानी बनाम नई व्यवस्था), GA-90 व GA-141 प्रपत्र',
      en: 'GA-55 annual salary statement, Income Tax Ganana Prapatra FY 2026-27, GA-90 & GA-141 forms',
    },
    highlightedPaths: [
      '/utility/ga-55-income-tax-calculation-form',
      '/utility/excel-ga-55-income-tax-fy-2026-27-xlsx',
      '/utility/salary-audit-ga-55',
      '/utility/income-tax-fy-2026-27-new-vs-old-regime-guide',
      '/comparison/old-tax-regime-vs-new-tax-regime-rajasthan-teachers',
      '/guide/ga-55-download-income-tax-fy-2026-27-old-vs-new-regime',
      '/guide/ifms-3-rajasthan-salary-slip-bill-status-guide',
      '/ga-90-absentee-statement-maker',
      '/ga-141-continuous-service-certificate',
      '/new-joinee-first-bill-checklist',
      '/ddo-budget-allotment-tracker',
    ],
    matchKeywords: [
      'ga-55',
      'ga 55',
      'ga55',
      'ga-90',
      'ga 90',
      'ga-141',
      'ga 141',
      'income tax',
      'tax regime',
      'ganana prapatra',
      'tds',
      'ifms 3.0',
      'salary slip',
      'first bill',
      'आयकर',
      'गणना प्रपत्र',
      'सैलरी स्लिप',
      'प्रथम वेतन बिल',
    ],
    quickResources: [
      {
        id: 'ga55-form-calc',
        href: '/utility/ga-55-income-tax-calculation-form',
        kindLabel: { hi: 'GA-55 प्रपत्र', en: 'GA-55 Form' },
        title: { hi: 'GA-55 आयकर गणना प्रपत्र FY 2026-27', en: 'GA-55 Income Tax Calculation Form 2026-27' },
        subtitle: { hi: 'मार्च–फरवरी वेतन, TDS व PDF/Excel प्रिंट', en: 'Mar–Feb salary, TDS & ready PDF/Excel' },
      },
      {
        id: 'ga55-guide',
        href: '/guide/ga-55-download-income-tax-fy-2026-27-old-vs-new-regime',
        kindLabel: { hi: 'आयकर गाइड', en: 'Tax Guide' },
        title: { hi: 'GA-55 व पुरानी बनाम नई आयकर व्यवस्था गाइड', en: 'GA-55 & Old vs New Tax Regime Guide' },
        subtitle: { hi: '₹75,000 मानक कटौती, 80C GPF/SI व 80D RGHS', en: '₹75k std deduction, 80C GPF/SI & 80D RGHS' },
      },
      {
        id: 'ga55-audit',
        href: '/utility/salary-audit-ga-55',
        kindLabel: { hi: 'वेतन ऑडिट', en: 'Salary Audit' },
        title: { hi: 'GA-55 वार्षिक वेतन ऑडिट व TDS मिलान', en: 'GA-55 Annual Salary Audit & TDS Check' },
        subtitle: { hi: 'फॉर्म-16 व AIS मिलान हेतु मासिक शीट', en: 'Monthly reconciliation for Form 16 & AIS' },
      },
      {
        id: 'ga55-ifms-guide',
        href: '/guide/ifms-3-rajasthan-salary-slip-bill-status-guide',
        kindLabel: { hi: 'IFMS 3.0 गाइड', en: 'IFMS 3.0 Guide' },
        title: { hi: 'IFMS 3.0 सैलरी स्लिप व बिल स्टेटस गाइड', en: 'IFMS 3.0 Salary Slip & Bill Status Guide' },
        subtitle: { hi: 'ESS से GA-55 डाउनलोड व कोषागार आपत्ति हल', en: 'ESS GA-55 download & treasury fixes' },
      },
      {
        id: 'ga90-form',
        href: '/ga-90-absentee-statement-maker',
        kindLabel: { hi: 'राजकीय प्रपत्र', en: 'Govt Form' },
        title: { hi: 'GA-90 अनुपस्थिति विवरण (Absentee Statement)', en: 'GA-90 Absentee Statement Maker' },
        subtitle: { hi: 'आंशिक माह HPL/EOL वेतन बिल संलग्नक', en: 'Mandatory partial-month bill attachment' },
      },
      {
        id: 'ga141-form',
        href: '/ga-141-continuous-service-certificate',
        kindLabel: { hi: 'राजकीय प्रपत्र', en: 'Govt Form' },
        title: { hi: 'GA-141 निरंतर सेवा प्रमाण-पत्र व प्रथम बिल', en: 'GA-141 Continuous Service & First Bill' },
        subtitle: { hi: 'ट्रेजरी भुगतान व सेवा सत्यापन प्रपत्र', en: 'Treasury payment & service verification' },
      },
    ],
  },
  {
    id: 'pay-fixation',
    audience: 'serving',
    label: {
      hi: 'वेतन, MACP (9-18-27) व GPF/SI',
      en: 'Salary, MACP (9-18-27) & Slabs',
    },
    shortLabel: {
      hi: 'वेतन, MACP व GPF/SI',
      en: 'Pay & MACP',
    },
    summary: {
      hi: '7वां व 8वां वेतन आयोग कैलकुलेटर, MACP 9-18-27 ऑप्शन फॉर्म, GPF-2004/SI स्लैब, HRA 20%/10% व 1 जुलाई वृद्धि',
      en: '7th & 8th CPC salary calculators, MACP 9-18-27 option form, GPF-2004/SI slabs, HRA & 1st July increment',
    },
    highlightedPaths: [
      '/rajasthan-7th-pay-salary-calculator',
      '/8th-pay-commission-salary-calculator',
      '/guide/8th-pay-commission-rajasthan-teacher-salary-guide',
      '/utility/macp-acp-9-18-27-pay-matrix-calculator',
      '/macp-option-undertaking-form',
      '/acp-macp-pay-fixation-order-maker',
      '/macp-9-18-27-selection-grade-forms',
      '/pay-fixation-form-maker',
      '/guide/macp-9-18-27-pay-fixation-option-form-rajasthan-rules',
      '/guide/gpf-2004-si-deduction-slab-probation-rules-rajasthan',
      '/utility/pdf-rghs-gpf-si-gpa-deduction-slabs-compendium',
      '/guide/hra-rates-pl-surrender-15-days-annual-increment-rajasthan',
      '/hra-sanction-order-maker',
      '/hindi-annual-increment-order-maker',
      '/pl-surrender-order-maker',
      '/utility/7th-cpc-pay-matrix-table-l1-to-l24',
    ],
    matchKeywords: [
      '7th pay',
      '8th pay',
      'salary',
      'pay matrix',
      'macp',
      'acp',
      '9-18-27',
      'fixation',
      'gpf',
      'si slab',
      'gpa',
      'probation',
      'hra',
      'increment',
      'pl surrender',
      'वेतन',
      'पे-मैट्रिक्स',
      'स्थिरीकरण',
      'परिवीक्षा',
      'वेतन वृद्धि',
      'सरेंडर',
    ],
    quickResources: [
      {
        id: 'pf-7th-salary',
        href: '/rajasthan-7th-pay-salary-calculator',
        kindLabel: { hi: 'कैलकुलेटर', en: 'Calculator' },
        title: { hi: 'राजस्थान 7वां वेतन, DA, HRA व कटौती कैलकुलेटर', en: 'Rajasthan 7th Pay, DA, HRA & Deduction Calc' },
        subtitle: { hi: 'शुद्ध वेतन व GPF/SI/RGHS स्लिप PDF', en: 'Net pay & GPF/SI/RGHS estimate slip PDF' },
      },
      {
        id: 'pf-8th-cpc',
        href: '/8th-pay-commission-salary-calculator',
        kindLabel: { hi: '8वां वेतन आयोग', en: '8th CPC Calc' },
        title: { hi: '8वां वेतन आयोग शिक्षक वेतन कैलकुलेटर', en: '8th Pay Commission Teacher Salary Calc' },
        subtitle: { hi: 'L-10, L-11, L-12, L-16 फिटमेंट तुलना', en: 'L-10, L-11, L-12, L-16 fitment matrix' },
      },
      {
        id: 'pf-macp-calc',
        href: '/utility/macp-acp-9-18-27-pay-matrix-calculator',
        kindLabel: { hi: 'MACP कैलकुलेटर', en: 'MACP Calc' },
        title: { hi: 'MACP / ACP (9-18-27 वर्ष) वेतन निर्धारण', en: 'MACP / ACP (9-18-27 Yrs) Pay Matrix Calc' },
        subtitle: { hi: 'नोशनल इंक्रीमेंट व 1 जुलाई विकल्प तुलना', en: 'Notional increment & 1st July option check' },
      },
      {
        id: 'pf-macp-form',
        href: '/macp-option-undertaking-form',
        kindLabel: { hi: 'ऑप्शन फॉर्म', en: 'Option Form' },
        title: { hi: 'MACP ऑप्शन फॉर्म एवं अंडरटेकिंग PDF', en: 'MACP Option Form & Undertaking PDF' },
        subtitle: { hi: '06.10.2023 अधिसूचना आधिकारिक प्रपत्र', en: 'Official 06.10.2023 notification proforma' },
      },
      {
        id: 'pf-gpf-si-guide',
        href: '/guide/gpf-2004-si-deduction-slab-probation-rules-rajasthan',
        kindLabel: { hi: 'स्लैब गाइड', en: 'Slabs Guide' },
        title: { hi: 'GPF-2004, राज्य बीमा (SI) व GPA स्लैब 2026', en: 'GPF-2004, SI & GPA Deduction Slabs 2026' },
        subtitle: { hi: 'प्रोबेशन कटौती व मार्च प्रथम घोषणा-पत्र', en: 'Probation rules & March first declaration' },
      },
      {
        id: 'pf-hra-inc',
        href: '/hra-sanction-order-maker',
        kindLabel: { hi: 'स्वीकृति आदेश', en: 'Sanction Order' },
        title: { hi: 'HRA (20%/10%) व 1 जुलाई वेतन वृद्धि आदेश', en: 'HRA (20%/10%) & 1st July Increment Orders' },
        subtitle: { hi: 'जयपुर/जोधपुर/बीकानेर 20% व अन्य 10% आदेश', en: 'Y-class 20% & Z-class 10% sanction PDF' },
      },
    ],
  },

  // =========================================================================
  // RETIRED EMPLOYEES / PENSIONERS (सेवानिवृत्त कर्मचारी / पेंशनर्स)
  // =========================================================================
  {
    id: 'retired-pension',
    audience: 'retired',
    label: {
      hi: 'पेंशन (OPS), ग्रेच्युटी व 300-दिन PL नकदीकरण',
      en: 'OPS Pension, Gratuity & 300-Day PL Encashment',
    },
    shortLabel: {
      hi: 'पेंशन व ग्रेच्युटी',
      en: 'Pension & Gratuity',
    },
    summary: {
      hi: 'राजस्थान OPS पेंशन (50% अंतिम मूल वेतन), 40% कम्यूटेशन, ग्रेच्युटी, 300-दिन PL सेवानिवृत्ति आदेश व कार्यमुक्ति प्रपत्र',
      en: 'Rajasthan OPS Pension (50% last Basic), 40% Commutation, Gratuity, 300-day PL Retirement Encashment & Relieving Orders',
    },
    highlightedPaths: [
      '/pl-retirement-encashment-order-maker',
      '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide',
      '/service-age-retirement-calculator',
      '/utility/superannuation-retirement-relieving-order',
      '/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide',
      '/8th-pay-commission-salary-calculator',
    ],
    matchKeywords: [
      'pension',
      'pensioner',
      'retired',
      'retirement',
      'superannuation',
      'gratuity',
      'commutation',
      'pl retirement',
      'encashment',
      '300 days',
      'ops',
      'relieving order',
      'सेवानिवृत्त',
      'सेवानिवृत्ति',
      'पेंशन',
      'पेंशनर',
      'ग्रेच्युटी',
      'नकदीकरण',
    ],
    quickResources: [
      {
        id: 'ret-pl-order',
        href: '/pl-retirement-encashment-order-maker',
        kindLabel: { hi: 'आधिकारिक आदेश', en: 'Official Order' },
        title: { hi: '300-दिवस PL सेवानिवृत्ति नकदीकरण आदेश', en: '300-Day PL Retirement Encashment Order' },
        subtitle: { hi: 'RSR नियम 91B अंतिम उपार्जित अवकाश भुगतान PDF', en: 'RSR Rule 91B final PL cash payment PDF' },
      },
      {
        id: 'ret-ops-calc',
        href: '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide',
        kindLabel: { hi: 'पेंशन गाइड', en: 'Pension Guide' },
        title: { hi: 'राजस्थान OPS पेंशन, ग्रेच्युटी व 40% कम्यूटेशन', en: 'Rajasthan OPS Pension, Gratuity & Commutation' },
        subtitle: { hi: '50% मूल पेंशन, पारिवारिक पेंशन व 15-वर्ष बहाली', en: '50% basic pension, family pension & 15-yr restoration' },
      },
      {
        id: 'ret-age-calc',
        href: '/service-age-retirement-calculator',
        kindLabel: { hi: 'कैलकुलेटर', en: 'Calculator' },
        title: { hi: '60 वर्ष सेवानिवृत्ति तिथि व अर्हकारी सेवा', en: '60-Year Retirement Date & Qualifying Service' },
        subtitle: { hi: 'RSR नियम 56 अनुसार सटीक सेवानिवृत्ति माह', en: 'Exact superannuation month per RSR Rule 56' },
      },
      {
        id: 'ret-relieving',
        href: '/utility/superannuation-retirement-relieving-order',
        kindLabel: { hi: 'कार्यमुक्ति आदेश', en: 'Relieving Order' },
        title: { hi: 'अधिवार्षिकी सेवानिवृत्ति कार्यमुक्ति आदेश', en: 'Superannuation Retirement Relieving Order' },
        subtitle: { hi: 'बकाया रहित (No-Dues) व पेंशन प्रकरण प्रपत्र', en: 'No-dues & pension case forwarding order PDF' },
      },
      {
        id: 'ret-rsr-guide',
        href: '/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide',
        kindLabel: { hi: 'पेंशन नियम', en: 'Pension Rules' },
        title: { hi: 'RSR 1951: सेवानिवृत्ति व पेंशन पात्रता नियम', en: 'RSR 1951: Retirement & Pension Eligibility Rules' },
        subtitle: { hi: '28 वर्ष पूर्ण पेंशन व स्वैच्छिक सेवानिवृत्ति नियम', en: '28-yr full pension & VRS qualifying service' },
      },
      {
        id: 'ret-8th-cpc',
        href: '/8th-pay-commission-salary-calculator',
        kindLabel: { hi: '8वां वेतन आयोग', en: '8th CPC Est.' },
        title: { hi: '8वां वेतन आयोग पेंशन पुनरीक्षण अनुमान', en: '8th Pay Commission Pension Revision Estimator' },
        subtitle: { hi: '1.92x–2.28x फिटमेंट पर संशोधित मूल पेंशन', en: 'Projected revised basic pension across fitment' },
      },
    ],
  },
  {
    id: 'retired-dr',
    audience: 'retired',
    label: {
      hi: 'महंगाई राहत (DR 60%–63%) आदेश व नकद एरियर',
      en: 'Dearness Relief (DR 60%–63%) Orders & Cash Arrear',
    },
    shortLabel: {
      hi: 'DR आदेश (60–63%)',
      en: 'DR Orders (60–63%)',
    },
    summary: {
      hi: 'पेंशनरों हेतु वित्त विभाग महंगाई राहत (DR) 60%→63% आदेश — सेवानिवृत्त कार्मिकों को 100% नकद एरियर व IFMS पेंशन स्लिप',
      en: 'Rajasthan FD Dearness Relief (DR) 60%→63% orders — 100% cash arrear for pensioners & IFMS 3.0 pension slip guide',
    },
    highlightedPaths: [
      '/guide/da-order-60-to-63-rajasthan-arrear-calculation-guide',
      '/utility/da-arrear-calculator-60-to-63',
      '/utility/da-arrear-sheet-50-to-63',
      '/da-order-rajasthan-ifms-salary-slip',
      '/guide/ifms-3-rajasthan-salary-slip-bill-status-guide',
      '/guide/8th-pay-commission-rajasthan-teacher-salary-guide',
    ],
    matchKeywords: [
      'dearness relief',
      'dr order',
      'da order',
      '60 to 63',
      '63%',
      'arrear',
      'pension slip',
      'ifms 3.0',
      'महंगाई राहत',
      'महंगाई भत्ता',
      'पेंशन स्लिप',
      'नकद एरियर',
    ],
    quickResources: [
      {
        id: 'ret-dr-guide',
        href: '/guide/da-order-60-to-63-rajasthan-arrear-calculation-guide',
        kindLabel: { hi: 'DR आदेश गाइड', en: 'DR Order Guide' },
        title: { hi: 'DA / DR आदेश 60%→63%: पेंशनर 100% नकद एरियर', en: 'DA / DR Order 60%→63%: 100% Cash Pensioner Arrear' },
        subtitle: { hi: 'वित्त विभाग कंडिका अनुसार सीधा बैंक खाता भुगतान', en: 'Direct bank credit rule for retired employees' },
      },
      {
        id: 'ret-dr-calc',
        href: '/utility/da-arrear-calculator-60-to-63',
        kindLabel: { hi: 'DR कैलकुलेटर', en: 'DR Calculator' },
        title: { hi: 'महंगाई राहत (DR) 60% से 63% एरियर गणना', en: 'Dearness Relief (DR) 60% to 63% Arrear Calc' },
        subtitle: { hi: 'मूल पेंशन पर मासिक DR अंतर व कुल नकद एरियर', en: 'Monthly DR difference on Basic Pension PDF' },
      },
      {
        id: 'ret-dr-master',
        href: '/utility/da-arrear-sheet-50-to-63',
        kindLabel: { hi: 'ऐतिहासिक दरें', en: 'Rate Table' },
        title: { hi: 'राजस्थान DR / DA दर तालिका (50%–58%–60%–63%)', en: 'Rajasthan DR / DA Rate Table (50%–63%)' },
        subtitle: { hi: 'जनवरी व जुलाई प्रभावी तिथियों का मिलान', en: 'Verify January & July effective DR revisions' },
      },
      {
        id: 'ret-ifms-hub',
        href: '/da-order-rajasthan-ifms-salary-slip',
        kindLabel: { hi: 'IFMS 3.0 हब', en: 'IFMS 3.0 Hub' },
        title: { hi: 'DR / DA आदेश PDF व IFMS 3.0 पेंशन पोर्टल', en: 'DR / DA Orders PDF & IFMS 3.0 Pension Hub' },
        subtitle: { hi: 'वित्त विभाग आदेश डाउनलोड व बिल स्टेटस', en: 'FD notification downloads & treasury status' },
      },
      {
        id: 'ret-ifms-guide',
        href: '/guide/ifms-3-rajasthan-salary-slip-bill-status-guide',
        kindLabel: { hi: 'पेंशन स्लिप गाइड', en: 'Slip Guide' },
        title: { hi: 'IFMS 3.0 पेंशन स्लिप व ट्रेजरी भुगतान जाँच', en: 'IFMS 3.0 Pension Slip & Treasury Status Guide' },
        subtitle: { hi: 'SSO लॉगिन से मासिक पेंशन स्लिप डाउनलोड प्रक्रिया', en: 'Step-by-step SSO monthly pension slip download' },
      },
      {
        id: 'ret-8th-guide',
        href: '/guide/8th-pay-commission-rajasthan-teacher-salary-guide',
        kindLabel: { hi: '8वां वेतन गाइड', en: '8th CPC Guide' },
        title: { hi: '8वां वेतन आयोग: पेंशन व पारिवारिक पेंशन प्रभाव', en: '8th Pay Commission: Pension Revision Impact' },
        subtitle: { hi: 'DR मर्जर व संशोधित पेंशन फ़ॉर्मूला विश्लेषण', en: 'DR merger & revised pension formula breakdown' },
      },
    ],
  },
  {
    id: 'retired-life-rghs',
    audience: 'retired',
    label: {
      hi: 'जीवन प्रमाण-पत्र, पुनर्नियोजन व RGHS पेंशनर',
      en: 'Life Certificate, Non-Employment & RGHS Pensioner',
    },
    shortLabel: {
      hi: 'जीवन प्रमाण व RGHS',
      en: 'Life Cert & RGHS',
    },
    summary: {
      hi: 'वार्षिक जीवन व गैर-पुनर्नियोजन प्रमाण-पत्र (नवंबर जमा), RGHS पेंशनर कैशलेस IPD/OPD सीमा व अनुबंधित अस्पताल सूची',
      en: 'Annual Life & Non-Employment Certificate (Nov submission), RGHS Pensioner cashless IPD/OPD limits & hospital list',
    },
    highlightedPaths: [
      '/life-non-employment-certificate-maker',
      '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
      '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide',
      '/medical-sickness-fitness-certificate',
      '/pl-retirement-encashment-order-maker',
      '/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide',
    ],
    matchKeywords: [
      'life certificate',
      'jeevan pramaan',
      'non-employment',
      'rghs',
      'opd limit',
      'empanelled hospital',
      'pensioner',
      'medical',
      'जीवन प्रमाण',
      'पुनर्नियोजन',
      'अस्पताल',
      'कैशलेस',
    ],
    quickResources: [
      {
        id: 'ret-life-cert',
        href: '/life-non-employment-certificate-maker',
        kindLabel: { hi: 'आधिकारिक प्रपत्र', en: 'Official Form' },
        title: { hi: 'जीवन प्रमाण-पत्र व पुनर्नियोजन घोषणा-पत्र PDF', en: 'Life & Non-Employment Certificate Maker PDF' },
        subtitle: { hi: 'PPO नंबर, बैंक व कोषागार हेतु प्रिंट-रेडी प्रारूप', en: 'Print-ready proforma with PPO No. & Treasury' },
      },
      {
        id: 'ret-rghs-guide',
        href: '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
        kindLabel: { hi: 'RGHS पेंशनर गाइड', en: 'RGHS Guide' },
        title: { hi: 'RGHS पेंशनर OPD लिमिट वृद्धि फॉर्म व नियम', en: 'RGHS Pensioner OPD Limit Enhancement & Rules' },
        subtitle: { hi: 'कैशलेस IPD, वार्षिक OPD वॉलेट व कार्ड नवीनीकरण', en: 'Cashless IPD, OPD wallet & pensioner e-Card' },
      },
      {
        id: 'ret-rghs-hosp',
        href: '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide',
        kindLabel: { hi: 'अस्पताल व सीमा', en: 'Hospitals & Limits' },
        title: { hi: 'RGHS अनुबंधित अस्पताल व OPD/IPD सीमा मार्गदर्शिका', en: 'RGHS Empanelled Hospitals & OPD/IPD Guide' },
        subtitle: { hi: 'जिला-वार अस्पताल जाँच व दवा पर्ची नियम', en: 'District hospital lookup & pharmacy guidelines' },
      },
      {
        id: 'ret-med-cert',
        href: '/medical-sickness-fitness-certificate',
        kindLabel: { hi: 'चिकित्सा प्रपत्र', en: 'Medical Form' },
        title: { hi: 'चिकित्सा प्रमाण-पत्र प्रपत्र (राजपत्रित प्रारूप)', en: 'Medical Certificate Proforma (Gazetted)' },
        subtitle: { hi: 'अतिरिक्त मेडिकल बोर्ड व पुनर्भरण प्रपत्र', en: 'Medical board & reimbursement certificate PDF' },
      },
      {
        id: 'ret-pl-cash',
        href: '/pl-retirement-encashment-order-maker',
        kindLabel: { hi: 'PL नकदीकरण', en: 'PL Encashment' },
        title: { hi: 'सेवानिवृत्ति 300-दिन PL नकदीकरण स्वीकृति आदेश', en: 'Retirement 300-Day PL Encashment Sanction' },
        subtitle: { hi: 'DDO कार्यालय आदेश व सेवा पुस्तिका प्रविष्टि', en: 'DDO office order & service book entry format' },
      },
      {
        id: 'ret-rsr-family',
        href: '/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide',
        kindLabel: { hi: 'पारिवारिक पेंशन', en: 'Family Pension' },
        title: { hi: 'पेंशन व पारिवारिक पेंशन नियम (RSR / RCS Pension)', en: 'Pension & Family Pension Rules Guide' },
        subtitle: { hi: 'नॉमिनेशन, आश्रित पात्रता व आवश्यक दस्तावेज़', en: 'Nomination, dependent eligibility & checklist' },
      },
    ],
  },
  {
    id: 'retired-tax',
    audience: 'retired',
    label: {
      hi: 'पेंशनर GA-55 व वरिष्ठ नागरिक आयकर (FY 2026-27)',
      en: 'Pensioner GA-55 & Senior Citizen Tax (FY 2026-27)',
    },
    shortLabel: {
      hi: 'पेंशनर GA-55 व आयकर',
      en: 'Pensioner Tax & GA-55',
    },
    summary: {
      hi: 'पेंशनर वार्षिक आय विवरण (GA-55), वरिष्ठ (60+) व अति-वरिष्ठ (80+) आयकर स्लैब, ₹75,000 मानक कटौती व ग्रेच्युटी/PL कर-छूट',
      en: 'Pensioner GA-55 statement, Senior (60+) & Super Senior (80+) tax slabs, ₹75k standard deduction & Gratuity/PL exemption',
    },
    highlightedPaths: [
      '/utility/ga-55-income-tax-calculation-form',
      '/guide/ga-55-download-income-tax-fy-2026-27-old-vs-new-regime',
      '/comparison/old-tax-regime-vs-new-tax-regime-rajasthan-teachers',
      '/utility/salary-audit-ga-55',
      '/pl-retirement-encashment-order-maker',
      '/guide/ifms-3-rajasthan-salary-slip-bill-status-guide',
    ],
    matchKeywords: [
      'ga-55',
      'ga 55',
      'ga55',
      'income tax',
      'tax regime',
      'senior citizen',
      'pension',
      'tds',
      'form 16',
      'आयकर',
      'वरिष्ठ नागरिक',
      'गणना प्रपत्र',
      'पेंशनर',
    ],
    quickResources: [
      {
        id: 'ret-tax-calc',
        href: '/utility/ga-55-income-tax-calculation-form',
        kindLabel: { hi: 'आयकर गणना', en: 'Tax Calculator' },
        title: { hi: 'पेंशनर GA-55 व आयकर गणना प्रपत्र FY 2026-27', en: 'Pensioner GA-55 & Income Tax Form FY 2026-27' },
        subtitle: { hi: 'वार्षिक पेंशन, मानक कटौती व कर देयता शीट', en: 'Annual pension, std deduction & tax sheet PDF' },
      },
      {
        id: 'ret-tax-guide',
        href: '/guide/ga-55-download-income-tax-fy-2026-27-old-vs-new-regime',
        kindLabel: { hi: 'आयकर गाइड', en: 'Tax Guide' },
        title: { hi: 'पुरानी बनाम नई कर व्यवस्था: वरिष्ठ नागरिक स्लैब', en: 'Old vs New Tax Regime: Senior Citizen Slabs' },
        subtitle: { hi: 'धारा 80TTB (₹50,000 ब्याज), 80D व ₹75k छूट', en: 'Sec 80TTB (₹50k interest), 80D & ₹75k std ded' },
      },
      {
        id: 'ret-tax-compare',
        href: '/comparison/old-tax-regime-vs-new-tax-regime-rajasthan-teachers',
        kindLabel: { hi: 'तुलना तालिका', en: 'Comparison' },
        title: { hi: 'ओल्ड बनाम न्यू टैक्स रिजीम सटीक तुलना', en: 'Old vs New Tax Regime Side-by-Side Comparison' },
        subtitle: { hi: 'पेंशन आय पर किस व्यवस्था में अधिक बचत?', en: 'Which regime saves more on pension income?' },
      },
      {
        id: 'ret-tax-audit',
        href: '/utility/salary-audit-ga-55',
        kindLabel: { hi: 'वार्षिक मिलान', en: 'Annual Audit' },
        title: { hi: 'GA-55 वार्षिक आय व TDS मिलान शीट', en: 'GA-55 Annual Income & TDS Reconciliation' },
        subtitle: { hi: 'फॉर्म-16 / 26AS / AIS से कोषागार TDS मिलान', en: 'Reconcile treasury TDS with Form 16 & AIS' },
      },
      {
        id: 'ret-tax-pl',
        href: '/pl-retirement-encashment-order-maker',
        kindLabel: { hi: 'कर-मुक्त लाभ', en: 'Tax-Exempt Benefit' },
        title: { hi: 'सेवानिवृत्ति PL नकदीकरण (धारा 10(10AA) पूर्ण कर-मुक्त)', en: 'Retirement PL Encashment (Sec 10(10AA) Exempt)' },
        subtitle: { hi: 'राजकीय कर्मियों हेतु 300-दिन PL राशि कर-मुक्त', en: '100% tax-exempt 300-day PL for Govt employees' },
      },
      {
        id: 'ret-tax-ifms',
        href: '/guide/ifms-3-rajasthan-salary-slip-bill-status-guide',
        kindLabel: { hi: 'IFMS 3.0 डाउनलोड', en: 'IFMS Download' },
        title: { hi: 'IFMS 3.0 से पेंशन GA-55 व वार्षिक विवरण डाउनलोड', en: 'Download Pension GA-55 & Annual Statement on IFMS' },
        subtitle: { hi: 'ऑनलाइन पेंशन लेजर व TDS कटौती जाँच', en: 'Online pension ledger & TDS deduction guide' },
      },
    ],
  },
];

export const SERVING_ONLY_GROUPS = SERVING_EMPLOYEE_GROUPS.filter(
  (g) => g.audience === 'serving'
);

export const RETIRED_ONLY_GROUPS = SERVING_EMPLOYEE_GROUPS.filter(
  (g) => g.audience === 'retired'
);

export const AUDIENCE_SUMMARY_META: Record<
  EmployeeAudience,
  {
    label: BilingualText;
    summary: BilingualText;
    spotlightResources: ServingQuickResource[];
  }
> = {
  serving: {
    label: {
      hi: 'सेवारत कर्मचारी — सभी प्रमुख नियम, DA व GA-55',
      en: 'Serving Employee — Service Rules, DA Orders & GA-55',
    },
    summary: {
      hi: 'राजस्थान के सेवारत शिक्षकों व कार्मिकों के लिए RSR 1951 सेवा नियम, 60%→63% DA आदेश, GA-55 आयकर व MACP/GPF-2004 टूल्स',
      en: 'Curated RSR 1951 service rules, 60%→63% DA orders, GA-55 Income Tax, and MACP / GPF-2004 tools for serving Rajasthan Govt staff',
    },
    spotlightResources: [
      SERVING_EMPLOYEE_GROUPS[0].quickResources[0],
      SERVING_EMPLOYEE_GROUPS[1].quickResources[1],
      SERVING_EMPLOYEE_GROUPS[2].quickResources[0],
      SERVING_EMPLOYEE_GROUPS[3].quickResources[0],
      SERVING_EMPLOYEE_GROUPS[3].quickResources[2],
      SERVING_EMPLOYEE_GROUPS[0].quickResources[2],
    ],
  },
  retired: {
    label: {
      hi: 'सेवानिवृत्त कर्मचारी (पेंशनर्स) — पेंशन, DR, जीवन प्रमाण व RGHS',
      en: 'Retired Employees (Pensioners) — Pension, DR, Life Cert & RGHS',
    },
    summary: {
      hi: 'राजस्थान राज्य पेंशनरों व सेवानिवृत्त शिक्षकों हेतु जीवन प्रमाण-पत्र PDF, 300-दिन PL नकदीकरण, OPS पेंशन/ग्रेच्युटी, 63% नकद DR आदेश व RGHS गाइड',
      en: 'Dedicated Life Certificate PDF, 300-day PL Retirement Encashment, OPS Pension/Gratuity, 63% cash DR orders, RGHS & Senior Citizen GA-55',
    },
    spotlightResources: [
      SERVING_EMPLOYEE_GROUPS[6].quickResources[0], // Life Certificate PDF
      SERVING_EMPLOYEE_GROUPS[4].quickResources[0], // 300-Day PL Retirement Order
      SERVING_EMPLOYEE_GROUPS[4].quickResources[1], // OPS Pension, Gratuity & Commutation
      SERVING_EMPLOYEE_GROUPS[5].quickResources[0], // DR 60% -> 63% 100% Cash Arrear
      SERVING_EMPLOYEE_GROUPS[6].quickResources[1], // RGHS Pensioner OPD/IPD Guide
      SERVING_EMPLOYEE_GROUPS[7].quickResources[0], // Pensioner GA-55 & Income Tax
    ],
  },
};

export function getFilterAudience(
  id: ServingEmployeeFilterId
): EmployeeAudience | 'all' {
  if (id === 'all') return 'all';
  if (id === 'serving-all') return 'serving';
  if (id === 'retired-all') return 'retired';
  const group = SERVING_EMPLOYEE_GROUPS.find((g) => g.id === id);
  return group?.audience ?? 'all';
}

export function getServingGroupById(
  id: ServingEmployeeFilterId
): ServingFilterGroup | undefined {
  if (id === 'all' || id === 'serving-all' || id === 'retired-all') return undefined;
  return SERVING_EMPLOYEE_GROUPS.find((g) => g.id === id);
}

export function getActiveFilterMeta(id: ServingEmployeeFilterId): {
  audience: EmployeeAudience;
  label: BilingualText;
  summary: BilingualText;
  quickResources: ServingQuickResource[];
} | null {
  if (id === 'all') return null;
  if (id === 'serving-all') {
    return {
      audience: 'serving',
      label: AUDIENCE_SUMMARY_META.serving.label,
      summary: AUDIENCE_SUMMARY_META.serving.summary,
      quickResources: AUDIENCE_SUMMARY_META.serving.spotlightResources,
    };
  }
  if (id === 'retired-all') {
    return {
      audience: 'retired',
      label: AUDIENCE_SUMMARY_META.retired.label,
      summary: AUDIENCE_SUMMARY_META.retired.summary,
      quickResources: AUDIENCE_SUMMARY_META.retired.spotlightResources,
    };
  }
  const group = getServingGroupById(id);
  if (!group) return null;
  return {
    audience: group.audience,
    label: group.label,
    summary: group.summary,
    quickResources: group.quickResources,
  };
}

function matchesSingleGroup(
  group: ServingFilterGroup,
  item: {
    href?: string;
    title?: string;
    keywords?: string[];
  }
): boolean {
  if (item.href && group.highlightedPaths.includes(item.href)) {
    return true;
  }

  const haystack = [item.href ?? '', item.title ?? '', ...(item.keywords ?? [])]
    .join(' ')
    .toLowerCase();

  return group.matchKeywords.some((kw) => haystack.includes(kw.toLowerCase()));
}

/**
 * Checks whether a tool, calculator, form, or route matches the active Serving / Retired Employee quick filter.
 * Used for live highlighting and filtering inside tool directories, calculators hub, and desks.
 */
export function matchesServingEmployeeFilter(
  filterId: ServingEmployeeFilterId,
  item: {
    href?: string;
    title?: string;
    keywords?: string[];
  }
): boolean {
  if (filterId === 'all') return true;
  if (filterId === 'serving-all') {
    return SERVING_ONLY_GROUPS.some((g) => matchesSingleGroup(g, item));
  }
  if (filterId === 'retired-all') {
    return RETIRED_ONLY_GROUPS.some((g) => matchesSingleGroup(g, item));
  }
  const group = getServingGroupById(filterId);
  if (!group) return true;
  return matchesSingleGroup(group, item);
}
