import { DA_PROGRESSION_HISTORY, RAJASTHAN_PAY_MATRIX } from './rajasthanPayMatrix';
import { getPortalGuideBySlug } from './portalPages';
import { getClusterSpokesForPillar, PILLAR_TOPICS } from './topicalMap';
import { OFFICIAL_FORM_CATALOG } from '../utils/officialFormPrint';
import { getRoutePath, type AppRoute } from '../utils/routes';

export interface SsrReferenceTable {
  captionEn: string;
  captionHi: string;
  sourceNoteEn: string;
  headersEn: string[];
  rows: string[][];
}

const TABLE_8TH_CPC_FITMENT: SsrReferenceTable = {
  captionEn: 'Rajasthan 8th Pay Commission Teacher Basic Pay Projection (1.92x to 2.86x Fitment)',
  captionHi: 'राजस्थान 8वां वेतन आयोग शिक्षक मूल वेतन अनुमान तालिका (1.92x से 2.86x फ़िटमेंट)',
  sourceNoteEn: 'Illustrative projection rounded to nearest ₹100 on RCS (Revised Pay) Rules 2017 Entry Cells (L-10 to L-16).',
  headersEn: ['Cadre / Pay Level', '7th CPC Entry Basic', '1.92x Fitment', '2.08x Fitment', '2.28x Fitment', '2.57x / 2.86x'],
  rows: [
    ['3rd Grade Teacher (L-10)', '₹33,800', '₹64,900', '₹70,300', '₹77,100', '₹86,900 / ₹96,700'],
    ['2nd Grade Sr. Teacher (L-11)', '₹37,800', '₹72,600', '₹78,600', '₹86,200', '₹97,100 / ₹1,08,100'],
    ['School Lecturer (L-12)', '₹44,300', '₹85,100', '₹92,100', '₹1,01,000', '₹1,13,900 / ₹1,26,700'],
    ['Vice Principal (L-14)', '₹56,100', '₹1,07,700', '₹1,16,700', '₹1,27,900', '₹1,44,200 / ₹1,60,400'],
    ['Principal / PEEO (L-16)', '₹67,300', '₹1,29,200', '₹1,40,000', '₹1,53,400', '₹1,73,000 / ₹1,92,500'],
  ],
};

const TABLE_7TH_CPC_MATRIX: SsrReferenceTable = {
  captionEn: 'Rajasthan 7th CPC Pay Matrix Summary (Levels L-1 to L-18 — Probation Fixed Pay & Key Cells)',
  captionHi: 'राजस्थान 7वां वेतन आयोग पे-मैट्रिक्स सारांश (लेवल L-1 से L-18 — परिवीक्षा व प्रमुख सेल्स)',
  sourceNoteEn: 'Source: Rajasthan Civil Services (Revised Pay) Rules, 2017 — Finance Department, Govt. of Rajasthan.',
  headersEn: ['Pay Level', 'Grade Pay', 'Probation Fixed Pay', 'Cell-1 (Entry)', 'Cell-5', 'Cell-10'],
  rows: RAJASTHAN_PAY_MATRIX.slice(0, 16).map((m) => [
    m.level,
    `₹${m.gradePay.toLocaleString('en-IN')}`,
    `₹${m.probationFixedPay.toLocaleString('en-IN')}`,
    `₹${m.cells[0].toLocaleString('en-IN')}`,
    `₹${(m.cells[4] ?? m.cells[m.cells.length - 1]).toLocaleString('en-IN')}`,
    `₹${(m.cells[9] ?? m.cells[m.cells.length - 1]).toLocaleString('en-IN')}`,
  ]),
};

const TABLE_DA_PROGRESSION: SsrReferenceTable = {
  captionEn: 'Rajasthan Dearness Allowance (DA) Revision Schedule (50% → 63%) & L-10 Arrear Impact',
  captionHi: 'राजस्थान महंगाई भत्ता (DA) संशोधन अनुसूची (50% → 63%) व L-10 एरियर प्रभाव',
  sourceNoteEn: 'Reference: Rajasthan Finance Department (Rules Division) half-yearly DA orders; 3-month sample on L-10 Basic ₹38,100.',
  headersEn: ['Effective From', 'DA Rate', 'Hike', 'Monthly Diff (₹38,100)', '3-Month Arrear', 'FD Order Reference'],
  rows: DA_PROGRESSION_HISTORY.map((step, idx) => {
    const prev = idx === 0 ? 46 : DA_PROGRESSION_HISTORY[idx - 1].rate;
    const hike = step.rate - prev;
    const monthlyDiff = Math.round((38100 * step.rate) / 100) - Math.round((38100 * prev) / 100);
    return [
      step.label,
      `${step.rate}%`,
      `+${hike}%`,
      `₹${monthlyDiff.toLocaleString('en-IN')}`,
      `₹${(monthlyDiff * 3).toLocaleString('en-IN')}`,
      step.orderRef,
    ];
  }),
};

const TABLE_RGHS_BENEFITS: SsrReferenceTable = {
  captionEn: 'Rajasthan RGHS Monthly Subscription, OPD Wallet & Cashless IPD Coverage Limits (2026–27)',
  captionHi: 'राजस्थान RGHS मासिक कटौती, OPD वॉलेट एवं कैशलेस IPD सीमा तालिका (2026–27)',
  sourceNoteEn: 'Source: Rajasthan Government Health Scheme (RGHS) portal & Finance Dept orders; verify Jan Aadhaar mapping before TID generation.',
  headersEn: ['RGHS Benefit / Basic Band', 'Monthly Contribution', 'Annual OPD / Medicine Limit', 'Cashless IPD & Notes'],
  rows: [
    ['Basic Pay up to ₹18,000', '₹265 / month', '₹20,000 (cashless wallet)', '₹5L family floater + ₹5L critical illness'],
    ['Basic Pay ₹18,001 – ₹33,500', '₹440 / month', '₹20,000 (cashless wallet)', 'Additional ₹10,000 via special approval'],
    ['Basic Pay ₹33,501 – ₹54,000', '₹658 / month', '₹20,000 (cashless wallet)', 'Empanelled hospitals via TID slip'],
    ['Basic Pay ₹54,001 – ₹78,000', '₹658 / month', '₹20,000 (cashless wallet)', 'Includes dependent parents per income cap'],
    ['Basic Pay above ₹78,000', '₹875 / month', '₹20,000 (cashless wallet)', 'Day-care, diagnostics & specified implants'],
    ['Probation Trainees (Fixed Pay)', 'As per Level slab', '₹20,000 (after card activation)', 'Update RGHS policy in IFMS 3.0 master'],
  ],
};

const TABLE_GPF_RULES: SsrReferenceTable = {
  captionEn: 'Rajasthan OPS GPF & GPF-2004 Contribution Slabs, Advance & Withdrawal Rules',
  captionHi: 'राजस्थान OPS जीपीएफ एवं जीपीएफ-2004 मासिक कटौती, अस्थायी अग्रिम व आहरण नियम',
  sourceNoteEn: 'Apply online via SIPF New portal on SSO; DDO approves monthly deductions in IFMS 3.0 and verifies GPF ledger before retirement.',
  headersEn: ['GPF Category / Pay Band', 'Minimum Monthly Subscription', 'Temporary Advance Rule', 'Part-Final Withdrawal Rule'],
  rows: [
    ['Probation (GPF-SAB / 2004)', 'Fixed probation slab by level', 'Not normally admissible', 'Counted toward corpus upon confirmation'],
    ['Basic up to ₹18,000', '₹1,450 / month', '3 months pay or 50% balance', 'Up to 75% after 15 yrs (50% for house/edu)'],
    ['Basic ₹18,001 – ₹33,500', '₹2,100 / month', 'Recovered in up to 36 EMIs', 'Marriage, higher edu, illness & plot purchase'],
    ['Basic ₹33,501 – ₹54,000', '₹2,850 / month', 'Second advance after rules check', 'Up to 90% in final 10 yrs before retirement'],
    ['Basic ₹54,001 – ₹78,000', '₹3,950 / month', 'Online sanction via DDO → SIPF', 'Direct DBT to employee bank account'],
    ['Basic above ₹78,000', '₹5,150 / month', 'Interest-free (repayable)', 'Non-refundable; verify nomination on SIPF'],
  ],
};

const TABLE_STATUTORY_SLABS: SsrReferenceTable = {
  captionEn: 'Rajasthan IFMS 3.0 Statutory Deduction Slabs: RGHS, GPF/GPF-2004, SI & GIS/GPA (2026–27)',
  captionHi: 'राजस्थान IFMS 3.0 वैधानिक कटौती स्लैब: RGHS, GPF/GPF-2004, SI एवं GIS/GPA (2026–27)',
  sourceNoteEn: 'Verify exact monthly slab before DDO auto-salary bill freeze on IFMS 3.0 (SI revisions apply in March; GIS/GPA in April).',
  headersEn: ['Basic Pay Band (7th CPC)', 'RGHS Monthly', 'GPF / GPF-2004 Min', 'SI Standard (Max)', 'GIS / GPA Annual (April)'],
  rows: [
    ['Up to ₹18,000', '₹265 / mo', '₹1,450 / mo', '₹800 (₹2,200)', '₹700 (₹10L) – ₹2,100 (₹30L)'],
    ['₹18,001 – ₹33,500', '₹440 / mo', '₹2,100 / mo', '₹1,200 (₹3,000)', '₹700 (₹10L) – ₹2,100 (₹30L)'],
    ['₹33,501 – ₹54,000', '₹658 / mo', '₹2,850 / mo', '₹2,200 (₹5,000)', '₹700 (₹10L) – ₹2,100 (₹30L)'],
    ['₹54,001 – ₹78,000', '₹658 / mo', '₹3,950 / mo', '₹3,000 (₹7,000)', '₹700 (₹10L) – ₹2,100 (₹30L)'],
    ['Above ₹78,000', '₹875 / mo', '₹5,150 / mo', '₹5,000 (₹7,000)', '₹700 (₹10L) – ₹2,100 (₹30L)'],
  ],
};

const TABLE_INCOME_TAX_FY2627: SsrReferenceTable = {
  captionEn: 'FY 2026–27 (AY 2027–28) Income Tax Slabs: New Regime vs Old Regime for Rajasthan Teachers',
  captionHi: 'वित्तीय वर्ष 2026–27 आयकर स्लैब: राजस्थान शिक्षकों हेतु नई बनाम पुरानी कर व्यवस्था',
  sourceNoteEn: 'New Regime includes ₹75,000 Standard Deduction & Section 87A rebate up to ₹12,00,000 taxable income (+4% cess above threshold).',
  headersEn: ['Net Taxable Income Slab', 'New Tax Regime (Default)', 'Old Tax Regime (80C/80D/HRA)', 'Salaried Rebate / Note'],
  rows: [
    ['Up to ₹4,00,000', '0% (Nil)', '0% up to ₹2.5L · 5% (₹2.5L–₹4L)', 'Zero tax under New Regime'],
    ['₹4,00,001 – ₹8,00,000', '5%', '5% up to ₹5L · 20% (₹5L–₹8L)', 'Old Regime 87A rebate up to ₹5L'],
    ['₹8,00,001 – ₹12,00,000', '10%', '20% up to ₹10L · 30% (>₹10L)', 'New Regime 87A rebate up to ₹12L'],
    ['₹12,00,001 – ₹16,00,000', '15%', '30%', 'Marginal relief just above ₹12L'],
    ['₹16,00,001 – ₹20,00,000', '20%', '30%', 'Compare Form 10E Sec 89(1) for arrears'],
    ['₹20,00,001 – ₹24,00,000', '25%', '30%', '4% Health & Education Cess applies'],
    ['Above ₹24,00,000', '30%', '30%', 'File GA-55 + Form 16 reconciliation'],
  ],
};

const TABLE_MACP_PROGRESSION: SsrReferenceTable = {
  captionEn: 'Rajasthan MACP (9-18-27 Years) & ACP (10-20-30 Years) Selection Grade Progression Matrix',
  captionHi: 'राजस्थान MACP (9-18-27 वर्ष) एवं ACP (10-20-30 वर्ष) चयनित वेतनमान तालिका',
  sourceNoteEn: 'RCS (Revised Pay) Rules 2017 Schedule-VI & FD Order 06.10.2023 (MACP financial upgradation in immediate next Pay Level).',
  headersEn: ['Service Milestone', 'Subordinate / Teaching Cadre', 'State Service Cadre', 'Pay Fixation Method'],
  rows: [
    ['1st Upgradation', '9 Years (e.g. L-10 → L-11)', '10 Years (e.g. L-12 → L-14)', '1 notional increment + equal/next cell'],
    ['2nd Upgradation', '18 Years (e.g. L-11 → L-12)', '20 Years (e.g. L-14 → L-15)', 'Option from eligibility or 1st July'],
    ['3rd Upgradation', '27 Years (e.g. L-12 → L-14)', '30 Years (e.g. L-15 → L-16)', 'Subject to satisfactory APAR & no penalty'],
    ['Probation Rule', '2-Year Probation counts for 9/18/27', '2-Year Probation counts', 'Verified via Service Book & DDO order'],
  ],
};

const TABLE_HRA_SLABS: SsrReferenceTable = {
  captionEn: 'Rajasthan House Rent Allowance (HRA) City Classification & DA-Linked Rates',
  captionHi: 'राजस्थान मकान किराया भत्ता (HRA) शहर श्रेणी एवं DA आधारित दर तालिका',
  sourceNoteEn: 'Rajasthan Finance Department HRA Order: rates revise from 9%/18% to 10%/20% once DA crosses 50%.',
  headersEn: ['City Category', 'Covered Rajasthan Cities / Blocks', 'Base HRA (DA < 50%)', 'Revised HRA (DA ≥ 50%)'],
  rows: [
    ['Y-Class Cities', 'Jaipur, Jodhpur, Kota, Ajmer, Bikaner, Udaipur', '18% of Basic Pay', '20% of Basic Pay'],
    ['Z-Class / Rural', 'All remaining districts, tehsils & rural blocks', '9% of Basic Pay', '10% of Basic Pay'],
    ['Probation Trainees', 'During 2-year fixed remuneration period', 'Not Applicable (₹0)', 'Not Applicable (₹0)'],
  ],
};

const TABLE_MDM_PM_POSHAN: SsrReferenceTable = {
  captionEn: 'Rajasthan PM POSHAN (Mid-Day Meal) Cooking Cost & Foodgrain Norms (2025–26 / 2026–27)',
  captionHi: 'राजस्थान पीएम पोषण (MDM) कन्वर्जन राशि एवं खाद्यान्न मानक तालिका (2025–26 / 2026–27)',
  sourceNoteEn: 'Source: Mid-Day Meal Commissionerate, Jaipur (Centre:State share 60:40; reconcile on ShalaDarpan by 3rd of every month).',
  headersEn: ['School Level / Component', 'Cooking Cost / Honorarium', 'Foodgrain per Student/Day', 'ShalaDarpan / Billing Rule'],
  rows: [
    ['Balvatika & Primary (Classes I–V)', '₹6.78 / student / day', '100 grams (Wheat/Rice)', 'Daily attendance lock on ShalaDarpan'],
    ['Upper Primary (Classes VI–VIII)', '₹10.17 / student / day', '150 grams (Wheat/Rice)', 'Separate Primary & UP stock ledger'],
    ['Cook-cum-Helper Honorarium', '₹2,143+ / month (state revised)', '—', 'DBT via SNA / IFMS monthly sanction'],
    ['Milk / Bal Gopal & Nutrition', 'Per state order schedule', 'Powdered milk norms', 'Verify closing stock before PEEO lock'],
  ],
};

const TABLE_PENSION_RSR_LEAVE: SsrReferenceTable = {
  captionEn: 'Rajasthan OPS Pension, DCRG Gratuity & RSR 1951 Leave Entitlement Quick Reference',
  captionHi: 'राजस्थान OPS पेंशन, DCRG ग्रेच्युटी एवं RSR 1951 अवकाश पात्रता त्वरित तालिका',
  sourceNoteEn: 'Reference: Rajasthan Civil Services (Pension) Rules 1996 (OPS restored) & Rajasthan Service Rules (RSR) 1951.',
  headersEn: ['Benefit / Leave Type', 'Entitlement / Ceiling', 'Key Calculation Rule', 'Statutory Reference'],
  rows: [
    ['OPS Basic Pension', '50% of Last Basic Pay', 'Full pension after 28 years qualifying service', 'RCS Pension Rules 1996'],
    ['Pension Commutation', 'Up to 40% of Basic Pension', 'Lump sum = Commuted × 12 × Age Factor (8.194 at 60)', 'Commutation Table (Age 61 NBD)'],
    ['DCRG Gratuity Cap', '₹20,00,000 / ₹25,00,000', '1/4 × (Basic + DA) × completed 6-month periods (max 66)', 'FD Gratuity Revision (DA ≥ 50%)'],
    ['Casual Leave (CL)', '15 Days / Calendar Year', 'Cannot combine with PL; max 10 days at a stretch', 'RSR 1951 Appendix-I'],
    ['Privilege Leave (PL)', '15d (Vacation) / 30d (Non-Vac)', 'Accumulation up to 300 days; 15-day surrender allowed', 'RSR Rules 91–91B'],
    ['Child Care Leave (CCL)', '730 Days in entire service', 'For women employees with children under 18 years', 'RSR Rule 103C'],
    ['Maternity / Paternity', '180 Days / 15 Days', 'Full pay; admissible for up to two surviving children', 'RSR Rules 103 & 103A'],
  ],
};

const TABLE_SHIVIRA_RTE_EXAM: SsrReferenceTable = {
  captionEn: 'Rajasthan Shivira Panchang 2026–27, RTE Working Days & RBSE Exam Compliance Norms',
  captionHi: 'राजस्थान शिविरा पंचांग 2026–27, RTE कार्य दिवस एवं RBSE परीक्षा मानक तालिका',
  sourceNoteEn: 'Source: Directorate of Secondary Education (DSE), Bikaner Shivira Calendar 2026–27 & RTE Act 2009 Schedule.',
  headersEn: ['Academic / Exam Norm', 'Primary (Classes I–V)', 'Upper Primary / Secondary (VI–XII)', 'Operational Requirement'],
  rows: [
    ['Minimum Working Days (RTE)', '200 Working Days / Year', '220 Working Days / Year', 'Verify monthly count in Shivira register'],
    ['Minimum Instructional Hours', '800 Teaching Hours', '1,000 Teaching Hours', '45 hours/week teacher work norm'],
    ['School Timings (Summer / Winter)', '7:30 AM – 1:00 PM / 10:00 AM – 4:00 PM', 'Same per Shivira order', '1 Apr–30 Sep (Summer) · 1 Oct–31 Mar (Winter)'],
    ['No-Bag Day & PTM', 'Every Saturday (5 Themes)', 'Every Saturday + Scheduled PTM', 'Record activity in ShalaDarpan portal'],
    ['RBSE / Local Exam Seating', 'Zig-Zag / Alternate Roll Order', 'Dual-Class Bench Pairing (e.g. 9+11)', 'Room slip + Invigilator duty roster'],
  ],
};

const TABLE_DIGITAL_SHALADARPAN: SsrReferenceTable = {
  captionEn: 'ShalaDarpan, SSO, UDISE+ & IFMS 3.0 Document Size, Font & Portal Specifications',
  captionHi: 'शाला दर्पण, SSO, UDISE+ व IFMS 3.0 दस्तावेज़ आकार, फ़ॉन्ट व पोर्टल मानक तालिका',
  sourceNoteEn: 'All image resizing, PDF <100KB compression, and Krutidev 010 ↔ Mangal Unicode conversions run 100% locally in browser.',
  headersEn: ['Portal / Document Type', 'Recommended File Size / Format', 'Dimensions / Standard', 'Key Compliance Note'],
  rows: [
    ['ShalaDarpan / SSO Passport Photo', '20 KB – 50 KB (JPG/JPEG)', '200 × 230 px (3.5 × 4.5 cm)', 'Plain light background; zero server upload'],
    ['Digital Signature Scan', '10 KB – 20 KB (JPG/PNG)', '140 × 60 px', 'Black/blue ink on white paper'],
    ['ShalaDarpan / IFMS PDF Upload', 'Under 100 KB – 200 KB (PDF)', 'A4 150 DPI grayscale/compressed', 'Merge multi-page orders before upload'],
    ['Official Hindi Office Orders', 'Krutidev 010 ↔ Unicode (Mangal)', 'UTF-8 Devanagari / Legacy ANSI', 'Use Unicode for ShalaDarpan & IFMS web'],
    ['UDISE+ Student Progression', 'National Code (PEN) + APAAR', 'Aadhaar-verified DOB & Name', 'Clear Dropbox before new session import'],
  ],
};

const OFFICIAL_FORM_BY_PATH = new Map(
  OFFICIAL_FORM_CATALOG.map((entry) => [entry.routePath.toLowerCase(), entry])
);

const FORM_CATEGORY_AUTHORITY: Record<string, { deskEn: string; deskHi: string; printSpec: string }> = {
  finance: {
    deskEn: 'DDO / PEEO / Treasury (IFMS 3.0 & Service Book)',
    deskHi: 'डीडीओ / पीईईओ / कोषागार (IFMS 3.0 एवं सेवा पुस्तिका)',
    printSpec: 'A4 Bilingual Dispatch Copy + Office Guard File',
  },
  leave: {
    deskEn: 'Head of Office / Controlling Officer (RSR Leave Register)',
    deskHi: 'कार्यालयाध्यक्ष / नियंत्रण अधिकारी (RSR अवकाश पंजिका)',
    printSpec: 'A4 Leave Application + Service Book Entry Copy',
  },
  service: {
    deskEn: 'Principal / DDO / CBEO (Establishment & Service File)',
    deskHi: 'प्रधानाचार्य / डीडीओ / सीबीईओ (संस्थापन पत्रावली)',
    printSpec: 'A4 Certificate with Seal, Dispatch No. & Date',
  },
  store: {
    deskEn: 'PEEO / Store Committee / School Stock Register',
    deskHi: 'पीईईओ / भंडार समिति / विद्यालय स्टॉक पंजिका',
    printSpec: 'A4 Committee Sheet / Register Format (Print Ready)',
  },
};

function buildGenericRouteTable(pathname: string): SsrReferenceTable {
  const cleanTitle = pathname
    .replace(/^\//, '')
    .replace(/^(utility|guide|circular|workspace)\//, '')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return {
    captionEn: `${cleanTitle} — Quick Compliance & Output Checklist`,
    captionHi: `${cleanTitle} — त्वरित अनुपालन एवं प्रिंट चेकलिस्ट`,
    sourceNoteEn: '100% browser-local utility on ShalaSahayak.in; verify entries against latest Rajasthan Finance & Education Dept orders.',
    headersEn: ['Field / Check', 'Specification for ' + cleanTitle],
    rows: [
      ['Primary Resource', cleanTitle],
      ['Canonical URL', `https://shalasahayak.in${pathname}`],
      ['Language Support', 'Bilingual English + Hindi (Devanagari Unicode)'],
      ['Processing Mode', 'Local in browser — no server-side data storage'],
      ['Export Format', 'Print-ready A4 PDF / verification summary'],
    ],
  };
}

export function getSsrReferenceTableForRoute(route: AppRoute): SsrReferenceTable | null {
  // Blog and Comparison pages already render their own bespoke reference/comparison HTML tables
  if (route.kind === 'blog' || route.kind === 'comparison' || route.kind === 'legal') {
    return null;
  }

  // Pillar Pages: render structured spoke summary table
  if (route.kind === 'pillar') {
    const spokes = getClusterSpokesForPillar(route.slug).slice(0, 12);
    return {
      captionEn: `Key Rajasthan Education Tools, Calculators & Guides in This Authority Pillar (${spokes.length} Highlighted)`,
      captionHi: `इस पिलर के प्रमुख राजस्थान शिक्षा टूल्स, कैलकुलेटर एवं गाइड (${spokes.length} प्रमुख संसाधन)`,
      sourceNoteEn: 'All interactive calculators execute 100% browser-locally with bilingual English/Hindi PDF & Excel export.',
      headersEn: ['Resource / Tool Name', 'Category', 'Canonical Route', 'Primary Use Case'],
      rows: spokes.map((s) => [
        s.title.en,
        s.type.toUpperCase(),
        s.href,
        s.description.en.slice(0, 110),
      ]),
    };
  }

  // Hub, Topical Map, Cluster Map: render 7-Pillar Architecture table
  if (route.kind === 'hub' || route.kind === 'topical-map' || route.kind === 'cluster-map') {
    return {
      captionEn: 'ShalaSahayak.in 7 Rajasthan Education Authority Pillars & Linked Resource Coverage',
      captionHi: 'शाला सहायक 7 प्रमुख राजस्थान शिक्षा पिलर एवं संबद्ध संसाधन तालिका',
      sourceNoteEn: '100% browser-local bilingual portal covering 167 indexable tools, calculators, circulars, and rule guides.',
      headersEn: ['Pillar', 'Topic Domain', 'Linked Resources', 'Primary Statutory Scope'],
      rows: PILLAR_TOPICS.map((p) => [
        `Pillar ${p.number}`,
        p.shortTitle.en,
        `${getClusterSpokesForPillar(p.slug).length} pages`,
        p.statutoryEntities.slice(0, 3).join(', '),
      ]),
    };
  }

  const p = getRoutePath(route).toLowerCase();

  // Official Form Makers: bespoke per-form metadata table (avoids duplicating 7th CPC matrix across 25+ forms)
  const formEntry = OFFICIAL_FORM_BY_PATH.get(p);
  if (formEntry) {
    const auth = FORM_CATEGORY_AUTHORITY[formEntry.category] ?? FORM_CATEGORY_AUTHORITY.service;
    return {
      captionEn: `${formEntry.title.en} — Official Form Specification & Filing Summary`,
      captionHi: `${formEntry.title.hi} — आधिकारिक प्रपत्र विवरण एवं सत्यापन सारणी`,
      sourceNoteEn: `Verify printed ${formEntry.referencePdfLabel} against ${formEntry.statutoryRef} before signing or forwarding to DDO/PEEO.`,
      headersEn: ['Form Specification', 'Details'],
      rows: [
        ['Official Form Name', `${formEntry.shortTitle.en} (${formEntry.shortTitle.hi})`],
        ['Statutory / Rule Reference', formEntry.statutoryRef],
        ['Reference PDF Template', formEntry.referencePdfLabel],
        ['Departmental Desk', `${auth.deskEn} · ${formEntry.parentSubdomain.toUpperCase()}`],
        ['Purpose & Coverage', formEntry.description.en],
        ['Key Search Topics', formEntry.keywords.slice(0, 5).join(' · ')],
        ['Print & Filing Spec', auth.printSpec],
      ],
    };
  }

  if (route.kind === 'portal-guide') {
    const pg = getPortalGuideBySlug(route.slug);
    if (pg) {
      return {
        captionEn: pg.table.captionEn,
        captionHi: pg.table.captionHi,
        sourceNoteEn: pg.table.sourceNoteEn,
        headersEn: pg.table.headersEn,
        rows: pg.table.rows,
      };
    }
  }

  if (/8th-pay-commission|8th-cpc/.test(p)) {
    return TABLE_8TH_CPC_FITMENT;
  }
  if (/rghs/.test(p) && !/slabs-deductions|compendium/.test(p)) {
    return TABLE_RGHS_BENEFITS;
  }
  if (/gpf/.test(p) && !/slabs-deductions|compendium/.test(p)) {
    return TABLE_GPF_RULES;
  }
  if (/form-10e|ga-55|income-tax|tax-regime/.test(p)) {
    return TABLE_INCOME_TAX_FY2627;
  }
  if (/macp|acp|9-18-27/.test(p)) {
    return TABLE_MACP_PROGRESSION;
  }
  if (/hra/.test(p)) {
    return TABLE_HRA_SLABS;
  }
  if (/mdm|pm-poshan|cook|mid-day/.test(p)) {
    return TABLE_MDM_PM_POSHAN;
  }
  if (/si-|gpa|slabs-deductions|salary-audit|compendium|deduction/.test(p)) {
    return TABLE_STATUTORY_SLABS;
  }
  if (/da-arrear|da-order|63-percent|50-to-63|salary-arrear|ifms/.test(p)) {
    return TABLE_DA_PROGRESSION;
  }
  if (/pension|gratuity|ops|nps|ups|retire|relieving|rsr-1951|leave-account|age-retirement/.test(p)) {
    return TABLE_PENSION_RSR_LEAVE;
  }
  if (/pay-matrix|probation-trainee|7th-cpc|departments-posts|annual-increment|pay-fixation|salary-calculator/.test(p)) {
    return TABLE_7TH_CPC_MATRIX;
  }
  if (/shivira|timetable|rte-admission|working-days|exam-duty|seating|cce|marksheet|invigilator/.test(p)) {
    return TABLE_SHIVIRA_RTE_EXAM;
  }
  if (/shaladarpan-sso|udise-plus|krutidev|pdf-utility|photo-signature/.test(p)) {
    return TABLE_DIGITAL_SHALADARPAN;
  }

  return buildGenericRouteTable(p);
}
