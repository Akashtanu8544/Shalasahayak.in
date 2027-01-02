import type { PillarSlug } from '../types/portal';

export type KeywordTier = 'high-traffic' | 'low-competition' | 'long-tail';
export type KeywordIntent = 'transactional' | 'informational' | 'navigational' | 'commercial';

export type TrendSeasonPackId =
  | 'dec-jan-2027'
  | 'da-8th-cpc'
  | 'shaladarpan-portals'
  | 'tax-ga55-fy2627'
  | 'macp-fixation'
  | 'rghs-slabs'
  | 'mdm-welfare'
  | 'exams-rte-2027'
  | 'rsr-forms-admin';

export interface TrendingKeywordItem {
  id: string;
  keyword: string;
  keywordHi?: string;
  tier: KeywordTier;
  intent: KeywordIntent;
  seasonPack: TrendSeasonPackId;
  pillarSlug: PillarSlug;
  targetPath: string;
  /** Relative demand estimate (1–100) for Rajasthan Education niche prioritization */
  opportunityScore: number;
  placement: 'Title + H1' | 'H2 + Table' | 'FAQ + Meta' | 'Meta + Anchor';
  suggestedNote: string;
}

export interface TrendSeasonPack {
  id: TrendSeasonPackId;
  labelEn: string;
  labelHi: string;
  windowEn: string;
}

export const TREND_SEASON_PACKS: TrendSeasonPack[] = [
  { id: 'dec-jan-2027', labelEn: 'Dec 2026 – Jan 2027', labelHi: 'दिसंबर 2026 – जनवरी 2027', windowEn: 'Winter Break, Half-Yearly, New Year' },
  { id: 'shaladarpan-portals', labelEn: 'ShalaDarpan & Portals', labelHi: 'शाला दर्पण व पोर्टल', windowEn: 'Evergreen Daily Peak' },
  { id: 'da-8th-cpc', labelEn: 'DA 60–63% & 8th CPC', labelHi: 'DA 60–63% व 8वां वेतन', windowEn: 'High-Spike Pay Revisions' },
  { id: 'tax-ga55-fy2627', labelEn: 'GA-55 & Tax FY 2026–27', labelHi: 'GA-55 व आयकर 2026–27', windowEn: 'Jan – Mar Tax Peak' },
  { id: 'macp-fixation', labelEn: 'MACP 9-18-27 & Fixation', labelHi: 'MACP व वेतन निर्धारण', windowEn: 'Evergreen Teacher Queries' },
  { id: 'rghs-slabs', labelEn: 'RGHS, GPF & SI Slabs', labelHi: 'RGHS, GPF व SI स्लैब', windowEn: 'March SI / April GPA Peak' },
  { id: 'mdm-welfare', labelEn: 'MDM, Bal Gopal & Transport', labelHi: 'MDM, बाल गोपाल व वाउचर', windowEn: 'Monthly 1st–3rd Peak' },
  { id: 'exams-rte-2027', labelEn: 'Board Exams & RTE 2027', labelHi: 'बोर्ड परीक्षा व RTE 2027', windowEn: 'Dec – Apr Admission Peak' },
  { id: 'rsr-forms-admin', labelEn: 'RSR Rules & School Forms', labelHi: 'RSR नियम व विद्यालय प्रपत्र', windowEn: 'Evergreen Low-Competition' },
];

/**
 * Curated Rajasthan Education niche trending keyword library combining:
 * - High-traffic head terms (brand/portal/calculator magnets)
 * - Low-competition exact form/rule queries (fast page-1 wins)
 * - High-converting long-tail queries (Hindi + English + Hinglish)
 */
export const TRENDING_NICHE_KEYWORDS: TrendingKeywordItem[] = [
  // === ShalaDarpan & Portals ===
  {
    id: 'tk-sd-1',
    keyword: 'shala darpan staff window',
    keywordHi: 'शाला दर्पण स्टाफ विंडो लॉगिन',
    tier: 'high-traffic',
    intent: 'navigational',
    seasonPack: 'shaladarpan-portals',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/shaladarpan-staff-login',
    opportunityScore: 98,
    placement: 'Title + H1',
    suggestedNote: 'Keep exact SD4 StaffLogin direct link and CL/PL steps above the fold.',
  },
  {
    id: 'tk-sd-2',
    keyword: 'shala darpan school login sd4',
    tier: 'high-traffic',
    intent: 'navigational',
    seasonPack: 'shaladarpan-portals',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/shaladarpan-school-login',
    opportunityScore: 96,
    placement: 'Title + H1',
    suggestedNote: 'Highlight live 5-server mirror switcher (Main, SD1, SD2, SD3, SD4).',
  },
  {
    id: 'tk-sd-3',
    keyword: 'shala darpan school login beneficiary sd bsp',
    keywordHi: 'शाला दर्पण बेनिफिशियरी पोर्टल लॉगिन',
    tier: 'long-tail',
    intent: 'navigational',
    seasonPack: 'shaladarpan-portals',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/shaladarpan-beneficiary-portal-login',
    opportunityScore: 92,
    placement: 'H2 + Table',
    suggestedNote: 'Explain Jan Aadhaar auth + Lado Protsahan Yojana forwarding workflow.',
  },
  {
    id: 'tk-sd-4',
    keyword: 'shaladarpan pr peeo module kese kholte hain',
    tier: 'low-competition',
    intent: 'informational',
    seasonPack: 'shaladarpan-portals',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/shaladarpan-school-login',
    opportunityScore: 94,
    placement: 'FAQ + Meta',
    suggestedNote: 'Direct skip-to-answer anchor for exact Hindi/Hinglish voice queries.',
  },
  {
    id: 'tk-sd-5',
    keyword: 'shala darpan know your staff nic sd id search',
    tier: 'long-tail',
    intent: 'transactional',
    seasonPack: 'shaladarpan-portals',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/shaladarpan-staff-login',
    opportunityScore: 89,
    placement: 'FAQ + Meta',
    suggestedNote: 'Answer forgotten 7-digit NIC-SD ID lookup in 3 quick steps.',
  },
  {
    id: 'tk-sd-6',
    keyword: 'staff login new rajasthan shala darpan',
    tier: 'low-competition',
    intent: 'navigational',
    seasonPack: 'shaladarpan-portals',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/shaladarpan-staff-login',
    opportunityScore: 86,
    placement: 'Meta + Anchor',
    suggestedNote: 'Link directly from /portals app deck and Staff Window guide.',
  },
  {
    id: 'tk-sd-7',
    keyword: 'udise plus student progression module 2026-27 pen apaar',
    tier: 'long-tail',
    intent: 'informational',
    seasonPack: 'shaladarpan-portals',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/udise-pen-transport-voucher',
    opportunityScore: 88,
    placement: 'H2 + Table',
    suggestedNote: 'Add Dropbox import error fixes and PEN mismatch checklist.',
  },
  {
    id: 'tk-sd-8',
    keyword: 'shala darpan scholarship portal bsp dbt login',
    tier: 'long-tail',
    intent: 'navigational',
    seasonPack: 'shaladarpan-portals',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/shaladarpan-beneficiary-portal-login',
    opportunityScore: 87,
    placement: 'H2 + Table',
    suggestedNote: 'Pair with /lado-scholarship-auto-script beneficiary filter.',
  },

  // === Dec 2026 – Jan 2027 Seasonal Spike ===
  {
    id: 'tk-sh-1',
    keyword: 'shivira panchang 2026 27 pdf',
    keywordHi: 'शिविरा पंचांग 2026 27',
    tier: 'high-traffic',
    intent: 'transactional',
    seasonPack: 'dec-jan-2027',
    pillarSlug: 'shivira-panchang-academic-calendar',
    targetPath: '/shivira-calendar',
    opportunityScore: 99,
    placement: 'Title + H1',
    suggestedNote: 'Huge evergreen + December peak; emphasize free PDF with all Sundays.',
  },
  {
    id: 'tk-sh-2',
    keyword: 'sheetkalin avkash 2026 rajasthan 25 december to 5 january',
    keywordHi: 'शीतकालीन अवकाश 2026 राजस्थान',
    tier: 'long-tail',
    intent: 'informational',
    seasonPack: 'dec-jan-2027',
    pillarSlug: 'shivira-panchang-academic-calendar',
    targetPath: '/circular/circ-shivira-december-2026',
    opportunityScore: 95,
    placement: 'Title + H1',
    suggestedNote: 'Top December search intent — display exact winter break dates prominently.',
  },
  {
    id: 'tk-sh-3',
    keyword: 'shivira calendar january 2027 working days pdf',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'dec-jan-2027',
    pillarSlug: 'shivira-panchang-academic-calendar',
    targetPath: '/shivira-working-days-calculator',
    opportunityScore: 90,
    placement: 'H2 + Table',
    suggestedNote: 'Captures teachers checking post-winter-break reopening and hours.',
  },
  {
    id: 'tk-sh-4',
    keyword: 'shivira panchang april 2027 summer vacation dates',
    tier: 'low-competition',
    intent: 'informational',
    seasonPack: 'dec-jan-2027',
    pillarSlug: 'shivira-panchang-academic-calendar',
    targetPath: '/shivira-annual-holidays-pdf',
    opportunityScore: 84,
    placement: 'FAQ + Meta',
    suggestedNote: 'Early seasonal capture ahead of Q1 2027 summer holiday queries.',
  },
  {
    id: 'tk-sh-5',
    keyword: 'rajasthan government school timetable 10 to 4 winter timing',
    tier: 'long-tail',
    intent: 'transactional',
    seasonPack: 'dec-jan-2027',
    pillarSlug: 'peeo-principal-school-administration',
    targetPath: '/school-timetable-maker',
    opportunityScore: 87,
    placement: 'H2 + Table',
    suggestedNote: 'Match both 10:00–4:00 winter and 7:30–1:00 summer shift templates.',
  },

  // === DA 60–63% & 8th CPC ===
  {
    id: 'tk-da-1',
    keyword: 'da order 60 to 63 rajasthan pdf',
    tier: 'high-traffic',
    intent: 'transactional',
    seasonPack: 'da-8th-cpc',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/da-order-rajasthan-ifms-salary-slip',
    opportunityScore: 97,
    placement: 'Title + H1',
    suggestedNote: 'Pair with instant cash vs GPF-2004 breakup PDF generator.',
  },
  {
    id: 'tk-da-2',
    keyword: 'da order 58 to 60 rajasthan pdf download',
    tier: 'low-competition',
    intent: 'informational',
    seasonPack: 'da-8th-cpc',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/utility/da-arrear-sheet-50-to-63',
    opportunityScore: 85,
    placement: 'H2 + Table',
    suggestedNote: 'Complete historical 50%→53%→55%→58%→60%→63% table wins audits.',
  },
  {
    id: 'tk-da-3',
    keyword: '8th pay commission rajasthan teacher salary level 10 11 12',
    tier: 'long-tail',
    intent: 'commercial',
    seasonPack: 'da-8th-cpc',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/8th-pay-commission-salary-calculator',
    opportunityScore: 95,
    placement: 'Title + H1',
    suggestedNote: 'Cover 3rd Grade L-10, 2nd Grade L-11, Lecturer L-12 fitment math.',
  },
  {
    id: 'tk-da-4',
    keyword: 'da arrear 60 to 63 calculator gpf vs cash rajasthan',
    tier: 'long-tail',
    intent: 'transactional',
    seasonPack: 'da-8th-cpc',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/utility/da-arrear-calculator-60-to-63',
    opportunityScore: 93,
    placement: 'H2 + Table',
    suggestedNote: 'Show exact worked example for Basic ₹38,000 (+₹1,140/month).',
  },
  {
    id: 'tk-da-5',
    keyword: 'rajasthan 7th pay matrix table l1 to l24 pdf download',
    tier: 'long-tail',
    intent: 'transactional',
    seasonPack: 'da-8th-cpc',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/utility/7th-cpc-pay-matrix-table-l1-to-l24',
    opportunityScore: 88,
    placement: 'H2 + Table',
    suggestedNote: 'High-retention printable matrix page with Cell 1 to Cell 40.',
  },

  // === GA-55 & Income Tax FY 2026–27 ===
  {
    id: 'tk-tx-1',
    keyword: 'ifms 3.0 rajasthan salary slip pdf download',
    tier: 'high-traffic',
    intent: 'transactional',
    seasonPack: 'tax-ga55-fy2627',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/ifms-3-login',
    opportunityScore: 98,
    placement: 'Title + H1',
    suggestedNote: 'Include SSO → IFMS 3.0 → ESS → Employee Reports exact clicks.',
  },
  {
    id: 'tk-tx-2',
    keyword: 'ga 55 blank format pdf rajasthan',
    tier: 'high-traffic',
    intent: 'transactional',
    seasonPack: 'tax-ga55-fy2627',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/utility/ga-55-income-tax-calculation-form',
    opportunityScore: 96,
    placement: 'Title + H1',
    suggestedNote: 'Massive Jan–Feb tax season spike across all Rajasthan departments.',
  },
  {
    id: 'tk-tx-3',
    keyword: 'vetan draw 2026-27 income tax calculation sheet excel',
    keywordHi: 'आयकर गणना प्रपत्र 2026 27',
    tier: 'long-tail',
    intent: 'transactional',
    seasonPack: 'tax-ga55-fy2627',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/utility/excel-ga-55-income-tax-fy-2026-27-xlsx',
    opportunityScore: 93,
    placement: 'H2 + Table',
    suggestedNote: 'Strong zero-login Excel + PDF download angle vs slow blogs.',
  },
  {
    id: 'tk-tx-4',
    keyword: 'form 10e arrears relief section 89 1 calculator rajasthan',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'tax-ga55-fy2627',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/blog/ifms-3-ga-55-download-income-tax-form-10e-guide',
    opportunityScore: 87,
    placement: 'Title + H1',
    suggestedNote: 'Rare free browser calculator for teachers receiving multi-year arrears.',
  },
  {
    id: 'tk-tx-5',
    keyword: 'old vs new tax regime fy 2026-27 rajasthan teacher break even',
    tier: 'long-tail',
    intent: 'commercial',
    seasonPack: 'tax-ga55-fy2627',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/compare/old-tax-regime-vs-new-tax-regime-rajasthan-teachers',
    opportunityScore: 89,
    placement: 'H2 + Table',
    suggestedNote: 'Highlight ₹75,000 standard deduction and ₹12.75L zero-tax math.',
  },

  // === MACP 9-18-27 & Fixation ===
  {
    id: 'tk-mc-1',
    keyword: 'macp option form pdf rajasthan',
    tier: 'high-traffic',
    intent: 'transactional',
    seasonPack: 'macp-fixation',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/macp-option-undertaking-form',
    opportunityScore: 94,
    placement: 'Title + H1',
    suggestedNote: 'Cite FD Notification dt. 06.10.2023 + ready undertaking page.',
  },
  {
    id: 'tk-mc-2',
    keyword: '9 18 27 macp pay fixation calculator rajasthan online',
    tier: 'long-tail',
    intent: 'transactional',
    seasonPack: 'macp-fixation',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/utility/macp-acp-9-18-27-pay-matrix-calculator',
    opportunityScore: 91,
    placement: 'Title + H1',
    suggestedNote: 'Option-I vs Option-II July comparison keeps teachers returning.',
  },
  {
    id: 'tk-mc-3',
    keyword: '2 year probation confirmation pay fixation order rajasthan',
    tier: 'low-competition',
    intent: 'informational',
    seasonPack: 'macp-fixation',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/utility/pay-fixation-confirmation-probation-trainee',
    opportunityScore: 88,
    placement: 'H2 + Table',
    suggestedNote: 'Cover Cell-1 fixation + 30-day EOL extension rules clearly.',
  },
  {
    id: 'tk-mc-4',
    keyword: 'acp macp fixation office order format hindi pdf',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'macp-fixation',
    pillarSlug: 'peeo-principal-school-administration',
    targetPath: '/acp-macp-pay-fixation-order-maker',
    opportunityScore: 86,
    placement: 'H2 + Table',
    suggestedNote: 'Unique 7-column order maker — zero near-duplicate copy.',
  },

  // === RGHS, GPF & SI Slabs ===
  {
    id: 'tk-rg-1',
    keyword: 'rghs limit form pdf rajasthan',
    tier: 'high-traffic',
    intent: 'transactional',
    seasonPack: 'rghs-slabs',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
    opportunityScore: 95,
    placement: 'Title + H1',
    suggestedNote: 'Direct OPD/IPD enhancement steps + ₹265/₹440/₹658/₹875 table.',
  },
  {
    id: 'tk-rg-2',
    keyword: 'gpf 2004 deduction slab rajasthan 2026',
    tier: 'high-traffic',
    intent: 'informational',
    seasonPack: 'rghs-slabs',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/utility/slabs-deductions-summary-guide',
    opportunityScore: 91,
    placement: 'H2 + Table',
    suggestedNote: 'Combine RGHS + GPF-2004 + March SI + April GPA in one lookup.',
  },
  {
    id: 'tk-rg-3',
    keyword: 'rghs empanelled hospital list opd wallet limit check sso',
    tier: 'long-tail',
    intent: 'informational',
    seasonPack: 'rghs-slabs',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide',
    opportunityScore: 86,
    placement: 'H2 + Table',
    suggestedNote: 'Include TID generation steps and Jan Aadhaar family mapping.',
  },
  {
    id: 'tk-rg-4',
    keyword: 'rajasthan si deduction slab march 2027 optional higher slab',
    tier: 'long-tail',
    intent: 'informational',
    seasonPack: 'rghs-slabs',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/utility/slabs-deductions-summary-guide',
    opportunityScore: 89,
    placement: 'FAQ + Meta',
    suggestedNote: 'Huge spike every February–March when first declarations open.',
  },

  // === MDM, Bal Gopal & Transport ===
  {
    id: 'tk-md-1',
    keyword: 'mdm calculator rajasthan',
    tier: 'high-traffic',
    intent: 'transactional',
    seasonPack: 'mdm-welfare',
    pillarSlug: 'student-welfare-mdm-schemes-rsr-rules',
    targetPath: '/mdm-pm-poshan-calculator',
    opportunityScore: 97,
    placement: 'Title + H1',
    suggestedNote: 'Display ₹6.78 Primary & ₹10.17 Upper Primary + 100g/150g norms.',
  },
  {
    id: 'tk-md-2',
    keyword: 'mid day meal cook cum helper salary 2026 rajasthan',
    tier: 'low-competition',
    intent: 'informational',
    seasonPack: 'mdm-welfare',
    pillarSlug: 'student-welfare-mdm-schemes-rsr-rules',
    targetPath: '/mdm-cook-salary-shaladarpan-staff-hub',
    opportunityScore: 92,
    placement: 'H2 + Table',
    suggestedNote: 'Exact CCH monthly honorarium + ShalaDarpan feeding report steps.',
  },
  {
    id: 'tk-md-3',
    keyword: 'transport voucher scheme rajasthan form 1b 2a 2b 3 uc pdf',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'mdm-welfare',
    pillarSlug: 'student-welfare-mdm-schemes-rsr-rules',
    targetPath: '/transport-voucher-forms-uc-maker',
    opportunityScore: 88,
    placement: 'H2 + Table',
    suggestedNote: 'All 5 printable voucher sheets + Samagra Shiksha UC in one click.',
  },

  // === Board Exams & RTE 2027 ===
  {
    id: 'tk-ex-1',
    keyword: 'rte me admission ke liye age limit 2027 rajasthan',
    tier: 'long-tail',
    intent: 'transactional',
    seasonPack: 'exams-rte-2027',
    pillarSlug: 'shaladarpan-udise-digital-school-tools',
    targetPath: '/rte-admission-age-calculator',
    opportunityScore: 94,
    placement: 'Title + H1',
    suggestedNote: 'Parents + schools surge Jan–Apr for PP3+/PP4+/PP5+/Class 1 age.',
  },
  {
    id: 'tk-ex-2',
    keyword: 'cce grades for 600 marks and 480 marks rajasthan',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'exams-rte-2027',
    pillarSlug: 'rbse-board-local-exam-management',
    targetPath: '/exam-percentage-cce-grade-calculator',
    opportunityScore: 91,
    placement: 'H2 + Table',
    suggestedNote: 'Exact A+/A/B/C/D cutoff table for half-yearly & annual results.',
  },
  {
    id: 'tk-ex-3',
    keyword: 'board exam seating plan zig zag room chart excel pdf',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'exams-rte-2027',
    pillarSlug: 'rbse-board-local-exam-management',
    targetPath: '/board-exam-seating-arrangement',
    opportunityScore: 89,
    placement: 'Title + H1',
    suggestedNote: 'Big Feb–Mar spike for RBSE 10th/12th & DIET 5th/8th centers.',
  },
  {
    id: 'tk-ex-4',
    keyword: 'reliever duty in exam meaning in hindi invigilator chart',
    tier: 'low-competition',
    intent: 'informational',
    seasonPack: 'exams-rte-2027',
    pillarSlug: 'rbse-board-local-exam-management',
    targetPath: '/exam-duty-roster-maker',
    opportunityScore: 85,
    placement: 'FAQ + Meta',
    suggestedNote: 'Easy page-1 snippet target with printable zero-clash roster.',
  },

  // === RSR Rules & School Admin Low-Competition Goldmines ===
  {
    id: 'tk-rs-1',
    keyword: 'krida shulk format in hindi pdf',
    keywordHi: 'क्रीड़ा शुल्क फॉर्मेट',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'rsr-forms-admin',
    pillarSlug: 'peeo-principal-school-administration',
    targetPath: '/work-incharge-maker',
    opportunityScore: 90,
    placement: 'FAQ + Meta',
    suggestedNote: 'High-CTR Hindi query with very few clean downloadable formats.',
  },
  {
    id: 'tk-rs-2',
    keyword: 'peeo uceeo full form in hindi rajasthan education',
    tier: 'low-competition',
    intent: 'informational',
    seasonPack: 'rsr-forms-admin',
    pillarSlug: 'peeo-principal-school-administration',
    targetPath: '/peeo-desk',
    opportunityScore: 88,
    placement: 'FAQ + Meta',
    suggestedNote: 'Direct answer box for quick featured-snippet capture.',
  },
  {
    id: 'tk-rs-3',
    keyword: 'santan sambandhi ghoshna patra 2001 2002 pdf download',
    keywordHi: 'संतान संबंधी घोषणा पत्र',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'rsr-forms-admin',
    pillarSlug: 'student-welfare-mdm-schemes-rsr-rules',
    targetPath: '/children-declaration-form',
    opportunityScore: 93,
    placement: 'Title + H1',
    suggestedNote: 'Now backed by unique DOP 20.06.2001 rule-specific page copy.',
  },
  {
    id: 'tk-rs-4',
    keyword: 'ga 141 continuous service certificate format rajasthan',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'rsr-forms-admin',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/ga-141-continuous-service-certificate',
    opportunityScore: 87,
    placement: 'Title + H1',
    suggestedNote: 'Exact DDO certificate search with almost zero modern web generators.',
  },
  {
    id: 'tk-rs-5',
    keyword: 'ga 90 absentee statement monthly salary bill format pdf',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'rsr-forms-admin',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/ga-90-absentee-statement-maker',
    opportunityScore: 86,
    placement: 'Title + H1',
    suggestedNote: 'Covers both legacy GA-90 and updated GA-40 numbering.',
  },
  {
    id: 'tk-rs-6',
    keyword: 'sr 5 sr 6 sr 7 unserviceable store condemnation register rajasthan',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'rsr-forms-admin',
    pillarSlug: 'ifms-ddo-salary-audit-accounts',
    targetPath: '/sr-5-6-7-unserviceable-store-register',
    opportunityScore: 84,
    placement: 'Title + H1',
    suggestedNote: 'High-intent end-of-year stock write-off query with minimal competition.',
  },
  {
    id: 'tk-rs-7',
    keyword: 'vidyalaya prabhar suchi 50 charges pdf word rajasthan',
    keywordHi: 'विद्यालय प्रभार सूची PDF',
    tier: 'low-competition',
    intent: 'transactional',
    seasonPack: 'rsr-forms-admin',
    pillarSlug: 'peeo-principal-school-administration',
    targetPath: '/work-incharge-maker',
    opportunityScore: 91,
    placement: 'H2 + Table',
    suggestedNote: 'Matches your newly upgraded 50-charge editable Work Incharge Maker.',
  },
  {
    id: 'tk-rs-8',
    keyword: 'rajasthan retirement age 60 years rsr rule 56 calculator',
    tier: 'long-tail',
    intent: 'transactional',
    seasonPack: 'rsr-forms-admin',
    pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear',
    targetPath: '/service-age-retirement-calculator',
    opportunityScore: 88,
    placement: 'Title + H1',
    suggestedNote: 'Explain 1st-of-month DOB preceding-month rule clearly.',
  },
];

const ROUTE_MATCH_RULES: Array<{
  pattern: RegExp;
  pillarSlug: PillarSlug;
  targetPath: string;
}> = [
  { pattern: /staff\s*window|staff\s*login|nic.?sd|otr|cl\/?pl\s*leave|स्टाफ\s*विंडो/i, pillarSlug: 'shaladarpan-udise-digital-school-tools', targetPath: '/shaladarpan-staff-login' },
  { pattern: /beneficiary|bsp|lado|scholarship|gargi|लाडो|बेनिफिशियरी|छात्रवृत्ति/i, pillarSlug: 'shaladarpan-udise-digital-school-tools', targetPath: '/shaladarpan-beneficiary-portal-login' },
  { pattern: /shala\s*darpan|sd[1-5]|peeo\s*module|शाला\s*दर्पण/i, pillarSlug: 'shaladarpan-udise-digital-school-tools', targetPath: '/shaladarpan-school-login' },
  { pattern: /udise|apaar|pen\s*id|dropbox|यू-?डाइस/i, pillarSlug: 'shaladarpan-udise-digital-school-tools', targetPath: '/udise-pen-transport-voucher' },
  { pattern: /sso\s*login|rajasthan\s*sso/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/rajasthan-sso-login' },
  { pattern: /ifms|paymanager|salary\s*slip|bill\s*status|पे-?मैनेजर/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/ifms-3-login' },
  { pattern: /shivira|sheetkalin|winter\s*break|holiday|vacation|शिविरा|शीतकालीन|अवकाश/i, pillarSlug: 'shivira-panchang-academic-calendar', targetPath: '/shivira-calendar' },
  { pattern: /8th\s*(pay|cpc)|fitment|8वां\s*वेतन/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/8th-pay-commission-salary-calculator' },
  { pattern: /60.*63|58.*60|da\s*order|da\s*arrear|dearness|महंगाई/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/utility/da-arrear-calculator-60-to-63' },
  { pattern: /7th\s*(pay|cpc)|pay\s*matrix|l-?10|l-?11|l-?12/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/rajasthan-7th-pay-salary-calculator' },
  { pattern: /10e|89\s*\(1\)/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/blog/ifms-3-ga-55-download-income-tax-form-10e-guide' },
  { pattern: /ga.?55|income\s*tax|vetan\s*draw|आयकर|टैक्स/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/utility/ga-55-income-tax-calculation-form' },
  { pattern: /ga.?141/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/ga-141-continuous-service-certificate' },
  { pattern: /ga.?90|ga.?40|absentee/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/ga-90-absentee-statement-maker' },
  { pattern: /sr.?5|sr.?6|sr.?7|nakara|condemn|नाकारा/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/sr-5-6-7-unserviceable-store-register' },
  { pattern: /rghs|opd|ipd|hospital/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan' },
  { pattern: /gpf|si\s*slab|gpa|gis|deduction\s*slab/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/utility/slabs-deductions-summary-guide' },
  { pattern: /macp\s*option|undertaking|vikalp/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/macp-option-undertaking-form' },
  { pattern: /macp|acp|9.?18.?27|selection\s*grade/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/utility/macp-acp-9-18-27-pay-matrix-calculator' },
  { pattern: /probation|confirmation|cell.?1/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/utility/pay-fixation-confirmation-probation-trainee' },
  { pattern: /hra|makan\s*kiraya|jaipur\s*hra|jodhpur\s*hra/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/rajasthan-hra-rate-checker' },
  { pattern: /pl\s*surrender|15\s*pl|समर्पण/i, pillarSlug: 'ifms-ddo-salary-audit-accounts', targetPath: '/pl-surrender-order-maker' },
  { pattern: /increment|vriddhi|वेतन\s*वृद्धि/i, pillarSlug: 'peeo-principal-school-administration', targetPath: '/hindi-annual-increment-order-maker' },
  { pattern: /mdm|poshan|cooking\s*cost|cook|bal\s*gopal|पोषण|बाल\s*गोपाल/i, pillarSlug: 'student-welfare-mdm-schemes-rsr-rules', targetPath: '/mdm-pm-poshan-calculator' },
  { pattern: /transport\s*voucher|ट्रांसपोर्ट/i, pillarSlug: 'student-welfare-mdm-schemes-rsr-rules', targetPath: '/transport-voucher-forms-uc-maker' },
  { pattern: /time\s*table|timetable|समय-?सारणी/i, pillarSlug: 'peeo-principal-school-administration', targetPath: '/school-timetable-maker' },
  { pattern: /prabhar|incharge|krida\s*shulk|प्रभार|क्रीड़ा/i, pillarSlug: 'peeo-principal-school-administration', targetPath: '/work-incharge-maker' },
  { pattern: /peeo|uceeo|पीईईओ/i, pillarSlug: 'peeo-principal-school-administration', targetPath: '/peeo-desk' },
  { pattern: /rte|admission\s*age/i, pillarSlug: 'shaladarpan-udise-digital-school-tools', targetPath: '/rte-admission-age-calculator' },
  { pattern: /seating|zig.?zag|बैठक/i, pillarSlug: 'rbse-board-local-exam-management', targetPath: '/board-exam-seating-arrangement' },
  { pattern: /reliever|invigilat|duty\s*roster|वीक्षक/i, pillarSlug: 'rbse-board-local-exam-management', targetPath: '/exam-duty-roster-maker' },
  { pattern: /cce|grade|600\s*marks|480\s*marks|marksheet|rbse/i, pillarSlug: 'rbse-board-local-exam-management', targetPath: '/exam-percentage-cce-grade-calculator' },
  { pattern: /santan|children\s*decl|संतान/i, pillarSlug: 'student-welfare-mdm-schemes-rsr-rules', targetPath: '/children-declaration-form' },
  { pattern: /medical|sickness|fitness|रोग|आरोग्य/i, pillarSlug: 'student-welfare-mdm-schemes-rsr-rules', targetPath: '/medical-sickness-fitness-certificate' },
  { pattern: /ccl|child\s*care/i, pillarSlug: 'student-welfare-mdm-schemes-rsr-rules', targetPath: '/ccl-application-form-maker' },
  { pattern: /retire|superannuat|rsr\s*56|age\s*calc|सेवानिवृत्ति/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/service-age-retirement-calculator' },
  { pattern: /ops|nps|ups|pension|gratuity|पेंशन/i, pillarSlug: 'rajasthan-7th-8th-cpc-salary-arrear', targetPath: '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide' },
  { pattern: /krutidev|unicode|mangal|कृतिदेव/i, pillarSlug: 'shaladarpan-udise-digital-school-tools', targetPath: '/utility/krutidev-010-to-unicode-mangal-converter' },
  { pattern: /photo|signature|resiz|compress|pdf/i, pillarSlug: 'shaladarpan-udise-digital-school-tools', targetPath: '/utility/shala-darpan-sso-photo-signature-resizer' },
];

export function classifyCustomKeyword(
  rawQuery: string,
  seasonPack: TrendSeasonPackId = 'dec-jan-2027'
): TrendingKeywordItem {
  const keyword = rawQuery.trim().replace(/\s+/g, ' ');
  const lower = keyword.toLowerCase();
  const wordCount = keyword.split(/\s+/).filter(Boolean).length;

  let intent: KeywordIntent = 'informational';
  if (/login|portal|window|sso|sd[1-5]|लॉगिन|विंडो/.test(lower)) {
    intent = 'navigational';
  } else if (/calculator|calc|pdf|download|format|maker|form|excel|converter|resizer|कैल्क्युलेटर|फॉर्म|डाउनलोड|प्रपत्र/.test(lower)) {
    intent = 'transactional';
  } else if (/vs|compare|best|salary|rate|slab|commission|तुलना|वेतन/.test(lower)) {
    intent = 'commercial';
  }

  let tier: KeywordTier = 'low-competition';
  if (wordCount >= 5 || /2026|2027|level\s*1[0-2]|kese|kaise|meaning|hindi\s*pdf|from\s+ifms/.test(lower)) {
    tier = 'long-tail';
  } else if (
    wordCount <= 3 &&
    /shala\s*darpan|shivira|ifms|mdm|da\s*order|ga\s*55|rghs|paymanager|sso|macp|udise/.test(lower)
  ) {
    tier = 'high-traffic';
  }

  const matchedRule = ROUTE_MATCH_RULES.find((r) => r.pattern.test(lower));
  const targetPath = matchedRule?.targetPath ?? '/blogs';
  const pillarSlug: PillarSlug = matchedRule?.pillarSlug ?? 'shaladarpan-udise-digital-school-tools';

  const placement: TrendingKeywordItem['placement'] =
    tier === 'high-traffic'
      ? 'Title + H1'
      : tier === 'long-tail'
        ? intent === 'informational'
          ? 'FAQ + Meta'
          : 'H2 + Table'
        : 'Meta + Anchor';

  const opportunityScore =
    tier === 'long-tail'
      ? Math.min(96, 82 + Math.min(wordCount, 7) * 2)
      : tier === 'high-traffic'
        ? 93
        : 87;

  return {
    id: `custom-${lower.replace(/[^a-z0-9\u0900-\u097f]+/g, '-').slice(0, 42)}`,
    keyword,
    tier,
    intent,
    seasonPack,
    pillarSlug,
    targetPath,
    opportunityScore,
    placement,
    suggestedNote:
      tier === 'long-tail'
        ? 'High-conversion long-tail query — add inside an H2 subheading and direct FAQ answer.'
        : tier === 'high-traffic'
          ? 'Core head term — reinforce internal anchor links from related guides and hub.'
          : 'Low-competition quick win — include naturally inside meta keywords, intro paragraph & anchor.',
  };
}

/** Lookup curated high-traffic + low-competition + long-tail keywords mapped to a live route path */
export function getTrendingKeywordsForRoute(routePath: string, limit = 10): string[] {
  const norm = routePath === '/' ? '/' : routePath.replace(/\/$/, '').toLowerCase();
  const exact = TRENDING_NICHE_KEYWORDS.filter((k) => k.targetPath.toLowerCase() === norm);
  const results: string[] = [];
  for (const item of exact) {
    if (!results.includes(item.keyword)) results.push(item.keyword);
    if (item.keywordHi && !results.includes(item.keywordHi)) results.push(item.keywordHi);
    if (results.length >= limit) break;
  }
  return results.slice(0, limit);
}

/** Helper to derive clean, deduplicated keywords for any route from curated trending + cluster list */
export function mergeRouteKeywords(
  routePath: string,
  clusterKeywords: string[],
  pillarKeywords: string[],
  maxCount = 14
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (k: string) => {
    const clean = k.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key) || out.length >= maxCount) return;
    seen.add(key);
    out.push(clean);
  };
  getTrendingKeywordsForRoute(routePath, 6).forEach(push);
  clusterKeywords.forEach(push);
  pillarKeywords.forEach(push);
  return out;
}
