/**
 * Rajasthan 7th Pay Commission (Revised Pay Rules, 2017) Complete Pay Matrix (L-1 to L-24),
 * DA Progression (up to 63%), HRA (Y/Z), RGHS, GPF, SI, GIS/GPA Statutory Slabs & Algorithms.
 * Used across PEEO Increment Maker, Fixation/MACP Calculators, DA Arrear Suite, and Salary Audit Tools.
 */

export interface PayLevelInfo {
  level: string;
  levelNumber: number;
  label: { en: string; hi: string };
  gradePay: number;
  probationFixedPay: number;
  typicalPosts: { en: string; hi: string };
  cells: number[];
}

function generateMatrixCells(entryPay: number, count = 40): number[] {
  const cells = [entryPay];
  let current = entryPay;
  for (let i = 1; i < count; i++) {
    current = Math.round((current * 1.03) / 100) * 100;
    cells.push(current);
  }
  return cells;
}

export const RAJASTHAN_PAY_MATRIX: PayLevelInfo[] = [
  {
    level: 'L-1',
    levelNumber: 1,
    label: { en: 'L-1 — Class IV / Peon (Entry ₹17,700)', hi: 'L-1 — चतुर्थ श्रेणी कार्मिक (₹17,700)' },
    gradePay: 1700,
    probationFixedPay: 12400,
    typicalPosts: { en: 'Class IV Employee, Peon, Watchman', hi: 'चतुर्थ श्रेणी कर्मचारी, चपरासी, चौकीदार' },
    cells: generateMatrixCells(17700),
  },
  {
    level: 'L-2',
    levelNumber: 2,
    label: { en: 'L-2 — Jamadar / Daftari (Entry ₹18,000)', hi: 'L-2 — जमादार / दफ्तरी (₹18,000)' },
    gradePay: 1750,
    probationFixedPay: 12600,
    typicalPosts: { en: 'Jamadar, Daftari, Record Lifter', hi: 'जमादार, दफ्तरी, रिकॉर्ड लिफ्टर' },
    cells: generateMatrixCells(18000),
  },
  {
    level: 'L-3',
    levelNumber: 3,
    label: { en: 'L-3 — Lab Attendant / Helper (Entry ₹18,500)', hi: 'L-3 — प्रयोगशाला परिचर / हेल्पर (₹18,500)' },
    gradePay: 1900,
    probationFixedPay: 13000,
    typicalPosts: { en: 'Lab Attendant, Library Boy, Field Helper', hi: 'प्रयोगशाला परिचर, पुस्तकालय सहायक' },
    cells: generateMatrixCells(18500),
  },
  {
    level: 'L-4',
    levelNumber: 4,
    label: { en: 'L-4 — Driver / Junior Mechanic (Entry ₹19,200)', hi: 'L-4 — वाहन चालक / कनिष्ठ मैकेनिक (₹19,200)' },
    gradePay: 2000,
    probationFixedPay: 13500,
    typicalPosts: { en: 'Staff Car Driver, Pump Operator', hi: 'वाहन चालक, पंप ऑपरेटर' },
    cells: generateMatrixCells(19200),
  },
  {
    level: 'L-5',
    levelNumber: 5,
    label: { en: 'L-5 — Junior Assistant / LDC (Entry ₹20,800)', hi: 'L-5 — कनिष्ठ सहायक / एलडीसी (₹20,800)' },
    gradePay: 2400,
    probationFixedPay: 14600,
    typicalPosts: { en: 'Junior Assistant (LDC), Police Constable, Patwari (Entry)', hi: 'कनिष्ठ सहायक (LDC), कांस्टेबल, पटवारी' },
    cells: generateMatrixCells(20800),
  },
  {
    level: 'L-6',
    levelNumber: 6,
    label: { en: 'L-6 — Forest Guard / Gram Sevak (Entry ₹21,500)', hi: 'L-6 — वनरक्षक / ग्राम विकास अधिकारी (₹21,500)' },
    gradePay: 2400,
    probationFixedPay: 15100,
    typicalPosts: { en: 'Village Development Officer (VDO), Forest Guard', hi: 'ग्राम विकास अधिकारी (VDO), वनरक्षक' },
    cells: generateMatrixCells(21500),
  },
  {
    level: 'L-7',
    levelNumber: 7,
    label: { en: 'L-7 — Technical Assistant (Entry ₹22,400)', hi: 'L-7 — तकनीकी सहायक (₹22,400)' },
    gradePay: 2400,
    probationFixedPay: 15700,
    typicalPosts: { en: 'Technical Assistant, Junior Electrician', hi: 'तकनीकी सहायक, कनिष्ठ इलेक्ट्रीशियन' },
    cells: generateMatrixCells(22400),
  },
  {
    level: 'L-8',
    levelNumber: 8,
    label: { en: 'L-8 — Lab Assistant / Senior Assistant UDC (Entry ₹26,300)', hi: 'L-8 — प्रयोगशाला सहायक / वरिष्ठ सहायक UDC (₹26,300)' },
    gradePay: 2800,
    probationFixedPay: 18500,
    typicalPosts: { en: 'Senior Assistant (UDC), Lab Assistant, Basic Computer Instructor', hi: 'वरिष्ठ सहायक (UDC), प्रयोगशाला सहायक, बेसिक कंप्यूटर अनुदेशक' },
    cells: generateMatrixCells(26300),
  },
  {
    level: 'L-9',
    levelNumber: 9,
    label: { en: 'L-9 — Hostel Warden / Investigator (Entry ₹28,700)', hi: 'L-9 — छात्रावास अधीक्षक / संगणक (₹28,700)' },
    gradePay: 3200,
    probationFixedPay: 20100,
    typicalPosts: { en: 'Hostel Superintendent Gr-II, Computor, Junior Accountant (Trainee)', hi: 'छात्रावास अधीक्षक ग्रेड-II, संगणक' },
    cells: generateMatrixCells(28700),
  },
  {
    level: 'L-10',
    levelNumber: 10,
    label: { en: 'L-10 — Teacher Grade III L1/L2 / Jr Accountant (Entry ₹33,800)', hi: 'L-10 — तृतीय श्रेणी अध्यापक L1/L2 / कनिष्ठ लेखाकार (₹33,800)' },
    gradePay: 3600,
    probationFixedPay: 23700,
    typicalPosts: { en: 'Teacher Gr-III (L1/L2), PTI Gr-III, Librarian Gr-III, Senior Computer Instructor, Jr. Accountant', hi: 'अध्यापक ग्रेड-III (L1/L2), पीटीआई ग्रेड-III, पुस्तकालयाध्यक्ष, कनिष्ठ लेखाकार' },
    cells: generateMatrixCells(33800),
  },
  {
    level: 'L-11',
    levelNumber: 11,
    label: { en: 'L-11 — Senior Teacher Grade II / AAO-II (Entry ₹37,800)', hi: 'L-11 — वरिष्ठ अध्यापक ग्रेड-II / सहायक लेखाधिकारी-II (₹37,800)' },
    gradePay: 4200,
    probationFixedPay: 26500,
    typicalPosts: { en: 'Senior Teacher (Gr-II), Assistant Administrative Officer (AAO), SI Police, Nursing Officer', hi: 'वरिष्ठ अध्यापक ग्रेड-II, सहायक प्रशासनिक अधिकारी, उप-निरीक्षक' },
    cells: generateMatrixCells(37800),
  },
  {
    level: 'L-12',
    levelNumber: 12,
    label: { en: 'L-12 — School Lecturer (PGT) / AAO-I (Entry ₹44,300)', hi: 'L-12 — स्कूल व्याख्याता / प्राध्यापक (₹44,300)' },
    gradePay: 4800,
    probationFixedPay: 31100,
    typicalPosts: { en: 'School Lecturer (Grade I), Administrative Officer, Tehsildar (RTS), AAO-I', hi: 'स्कूल व्याख्याता (प्रथम श्रेणी), प्रशासनिक अधिकारी, तहसीलदार' },
    cells: generateMatrixCells(44300),
  },
  {
    level: 'L-13',
    levelNumber: 13,
    label: { en: 'L-13 — Senior Administrative Officer (Entry ₹51,500)', hi: 'L-13 — वरिष्ठ प्रशासनिक अधिकारी (₹51,500)' },
    gradePay: 5100,
    probationFixedPay: 36100,
    typicalPosts: { en: 'Senior Administrative Officer, ACP-I Lecturer Scale', hi: 'वरिष्ठ प्रशासनिक अधिकारी, व्याख्याता चयनित स्केल' },
    cells: generateMatrixCells(51500),
  },
  {
    level: 'L-14',
    levelNumber: 14,
    label: { en: 'L-14 — Vice Principal / Headmaster / RAS (Entry ₹56,100)', hi: 'L-14 — उप-प्रधानाचार्य / प्रधानाध्यापक / RAS (₹56,100)' },
    gradePay: 5400,
    probationFixedPay: 39300,
    typicalPosts: { en: 'Vice Principal, Secondary HM, RAS (Junior Scale), RPS, Medical Officer', hi: 'उप-प्रधानाचार्य, प्रधानाध्यापक, आरएएस (कनिष्ठ वेतनमान), चिकित्सा अधिकारी' },
    cells: generateMatrixCells(56100),
  },
  {
    level: 'L-15',
    levelNumber: 15,
    label: { en: 'L-15 — Principal Selection Scale / Senior MO (Entry ₹61,500)', hi: 'L-15 — प्रधानाचार्य चयनित वेतनमान / वरिष्ठ चिकित्सा अधिकारी (₹61,500)' },
    gradePay: 6000,
    probationFixedPay: 43100,
    typicalPosts: { en: 'Principal (Entry/Selection), Assistant Professor (College), Accounts Officer', hi: 'प्रधानाचार्य, सहायक आचार्य, लेखाधिकारी' },
    cells: generateMatrixCells(61500),
  },
  {
    level: 'L-16',
    levelNumber: 16,
    label: { en: 'L-16 — Principal / PEEO Sr. Scale / DEO (Entry ₹67,300)', hi: 'L-16 — प्रधानाचार्य / पीईईओ / जिला शिक्षा अधिकारी (₹67,300)' },
    gradePay: 6600,
    probationFixedPay: 47500,
    typicalPosts: { en: 'Principal / PEEO (Sr. Scale), CBEO, DEO, RAS Senior Scale', hi: 'प्रधानाचार्य / पीईईओ, सीबीईओ, जिला शिक्षा अधिकारी, आरएएस वरिष्ठ' },
    cells: generateMatrixCells(67300),
  },
  {
    level: 'L-17',
    levelNumber: 17,
    label: { en: 'L-17 — Deputy Director / Senior Officer (Entry ₹71,100)', hi: 'L-17 — उप-निदेशक / वरिष्ठ अधिकारी (₹71,100)' },
    gradePay: 6800,
    probationFixedPay: 49800,
    typicalPosts: { en: 'Deputy Director Education, Executive Engineer (Sr.)', hi: 'उप-निदेशक शिक्षा, अधिशासी अभियंता' },
    cells: generateMatrixCells(71100),
  },
  {
    level: 'L-18',
    levelNumber: 18,
    label: { en: 'L-18 — Joint Director / Chief DEO (Entry ₹74,800)', hi: 'L-18 — संयुक्त निदेशक / मुख्य जिला शिक्षा अधिकारी (₹74,800)' },
    gradePay: 7200,
    probationFixedPay: 52400,
    typicalPosts: { en: 'Chief District Education Officer (CDEO), Joint Director (Entry)', hi: 'मुख्य जिला शिक्षा अधिकारी (CDEO), संयुक्त निदेशक' },
    cells: generateMatrixCells(74800),
  },
  {
    level: 'L-19',
    levelNumber: 19,
    label: { en: 'L-19 — Selection Scale State Service (Entry ₹79,900)', hi: 'L-19 — चयनित वेतनमान राज्य सेवा (₹79,900)' },
    gradePay: 7600,
    probationFixedPay: 56000,
    typicalPosts: { en: 'Joint Director School Education, RAS Selection Scale, Superintending Engineer', hi: 'संयुक्त निदेशक स्कूल शिक्षा, आरएएस चयनित वेतनमान' },
    cells: generateMatrixCells(79900),
  },
  {
    level: 'L-20',
    levelNumber: 20,
    label: { en: 'L-20 — Additional Director (Entry ₹84,900)', hi: 'L-20 — अतिरिक्त निदेशक (₹84,900)' },
    gradePay: 8200,
    probationFixedPay: 59500,
    typicalPosts: { en: 'Additional Director Education, Chief Accounts Officer', hi: 'अतिरिक्त निदेशक शिक्षा, मुख्य लेखाधिकारी' },
    cells: generateMatrixCells(84900),
  },
  {
    level: 'L-21',
    levelNumber: 21,
    label: { en: 'L-21 — Super Time Scale State Service (Entry ₹1,18,500)', hi: 'L-21 — सुपर टाइम स्केल राज्य सेवा (₹1,18,500)' },
    gradePay: 8700,
    probationFixedPay: 83000,
    typicalPosts: { en: 'RAS Super Time Scale, Additional Chief Engineer, Senior Joint Director', hi: 'आरएएस सुपर टाइम स्केल, अतिरिक्त मुख्य अभियंता' },
    cells: generateMatrixCells(118500, 28),
  },
  {
    level: 'L-22',
    levelNumber: 22,
    label: { en: 'L-22 — Higher Super Time Scale (Entry ₹1,23,100)', hi: 'L-22 — उच्च सुपर टाइम स्केल (₹1,23,100)' },
    gradePay: 8900,
    probationFixedPay: 86200,
    typicalPosts: { en: 'RAS Higher Super Time Scale, Director Technical', hi: 'आरएएस उच्च सुपर टाइम स्केल, निदेशक तकनीकी' },
    cells: generateMatrixCells(123100, 25),
  },
  {
    level: 'L-23',
    levelNumber: 23,
    label: { en: 'L-23 — Special Head of Department (Entry ₹1,31,100)', hi: 'L-23 — विशिष्ट विभागाध्यक्ष वेतनमान (₹1,31,100)' },
    gradePay: 9500,
    probationFixedPay: 91800,
    typicalPosts: { en: 'Special Head of Department, Chief Engineer', hi: 'विशिष्ट विभागाध्यक्ष, मुख्य अभियंता' },
    cells: generateMatrixCells(131100, 22),
  },
  {
    level: 'L-24',
    levelNumber: 24,
    label: { en: 'L-24 — Apex State Service Scale (Entry ₹1,44,200)', hi: 'L-24 — सर्वोच्च राज्य सेवा वेतनमान (₹1,44,200)' },
    gradePay: 10000,
    probationFixedPay: 101000,
    typicalPosts: { en: 'Apex State Service / Principal Head of Department', hi: 'सर्वोच्च राज्य सेवा / प्रमुख विभागाध्यक्ष' },
    cells: generateMatrixCells(144200, 20),
  },
];

export const DA_PROGRESSION_HISTORY = [
  { effectiveFrom: '2024-01', label: 'Jan 2024', rate: 50, hike: 4, orderRef: 'F.6(3)FD/Rules/2017 (Mar 2024)' },
  { effectiveFrom: '2024-07', label: 'Jul 2024', rate: 53, hike: 3, orderRef: 'F.6(3)FD/Rules/2017 (Oct 2024)' },
  { effectiveFrom: '2025-01', label: 'Jan 2025', rate: 55, hike: 2, orderRef: 'F.6(3)FD/Rules/2017 (Apr 2025)' },
  { effectiveFrom: '2025-07', label: 'Jul 2025', rate: 58, hike: 3, orderRef: 'F.6(3)FD/Rules/2017 (Oct 2025)' },
  { effectiveFrom: '2026-01', label: 'Jan 2026', rate: 60, hike: 2, orderRef: 'F.6(3)FD/Rules/2017 (Mar 2026)' },
  { effectiveFrom: '2026-07', label: 'Jul 2026', rate: 63, hike: 3, orderRef: 'F.6(3)FD/Rules/2017 (Active FD Order)' },
] as const;

export const HRA_CITY_SLABS = [
  {
    id: 'Y',
    name: { en: 'Y-Category Cities (Jaipur, Jodhpur, Kota, Bikaner, Ajmer)', hi: 'Y-श्रेणी शहर (जयपुर, जोधपुर, कोटा, बीकानेर, अजमेर)' },
    currentRate: 20,
    historicalRate: 18,
  },
  {
    id: 'Z',
    name: { en: 'Z-Category Towns & Rural Villages (Rest of Rajasthan)', hi: 'Z-श्रेणी कस्बे एवं ग्रामीण क्षेत्र (शेष राजस्थान)' },
    currentRate: 10,
    historicalRate: 9,
  },
] as const;

export const RGHS_SLABS = [
  { maxBasic: 18000, label: 'Up to ₹18,000', labelHi: '₹18,000 तक', amount: 220 },
  { maxBasic: 33500, label: '₹18,001 – ₹33,500', labelHi: '₹18,001 से ₹33,500', amount: 330 },
  { maxBasic: 54000, label: '₹33,501 – ₹54,000', labelHi: '₹33,501 से ₹54,000', amount: 440 },
  { maxBasic: Infinity, label: 'Above ₹54,000', labelHi: '₹54,000 से अधिक', amount: 875 },
] as const;

export const GPF_SLABS = [
  { maxBasic: 23100, label: 'Up to ₹23,100', labelHi: '₹23,100 तक', minDeduction: 1450 },
  { maxBasic: 28500, label: '₹23,101 – ₹28,500', labelHi: '₹23,101 से ₹28,500', minDeduction: 1625 },
  { maxBasic: 38500, label: '₹28,501 – ₹38,500', labelHi: '₹28,501 से ₹38,500', minDeduction: 2100 },
  { maxBasic: 51500, label: '₹38,501 – ₹51,500', labelHi: '₹38,501 से ₹51,500', minDeduction: 2850 },
  { maxBasic: 62000, label: '₹51,501 – ₹62,000', labelHi: '₹51,501 से ₹62,000', minDeduction: 3575 },
  { maxBasic: 72000, label: '₹62,001 – ₹72,000', labelHi: '₹62,001 से ₹72,000', minDeduction: 4200 },
  { maxBasic: Infinity, label: 'Above ₹72,000', labelHi: '₹72,000 से अधिक', minDeduction: 4800 },
] as const;

export const SI_SLABS = [
  { maxBasic: 22000, label: 'Up to ₹22,000', labelHi: '₹22,000 तक', standard: 800, maxStep1: 1200, maxStep2: 2200 },
  { maxBasic: 28500, label: '₹22,001 – ₹28,500', labelHi: '₹22,001 से ₹28,500', standard: 1200, maxStep1: 2200, maxStep2: 3000 },
  { maxBasic: 46500, label: '₹28,501 – ₹46,500', labelHi: '₹28,501 से ₹46,500', standard: 2200, maxStep1: 3000, maxStep2: 5000 },
  { maxBasic: 72000, label: '₹46,501 – ₹72,000', labelHi: '₹46,501 से ₹72,000', standard: 3000, maxStep1: 5000, maxStep2: 7000 },
  { maxBasic: Infinity, label: 'Above ₹72,000', labelHi: '₹72,000 से अधिक', standard: 5000, maxStep1: 7000, maxStep2: 7000 },
] as const;

export const GIS_GPA_SLABS = [
  { premium: 350, sumAssured: 500000, label: { en: '₹350 / yr (Standard Mandatory)', hi: '₹350 / वर्ष (न्यूनतम अनिवार्य)' }, coverLabel: '₹5 Lakh' },
  { premium: 700, sumAssured: 1000000, label: { en: '₹700 / yr (Enhanced Option 1)', hi: '₹700 / वर्ष (विकल्प-1)' }, coverLabel: '₹10 Lakh' },
  { premium: 1400, sumAssured: 2000000, label: { en: '₹1,400 / yr (Enhanced Option 2)', hi: '₹1,400 / वर्ष (विकल्प-2)' }, coverLabel: '₹20 Lakh' },
  { premium: 2100, sumAssured: 3000000, label: { en: '₹2,100 / yr (Maximum Option 3)', hi: '₹2,100 / वर्ष (अधिकतम विकल्प-3)' }, coverLabel: '₹30 Lakh' },
] as const;

export function getPayLevelInfo(level: string): PayLevelInfo {
  const normalized = level.trim().toUpperCase();
  return (
    RAJASTHAN_PAY_MATRIX.find((item) => item.level === normalized) ??
    RAJASTHAN_PAY_MATRIX.find((item) => item.level === 'L-10')!
  );
}

/**
 * Exact DA Arrear Calculation formula:
 * drawnDA = Math.round(basicPay * (drawnRate / 100))
 * dueDA = Math.round(basicPay * (dueRate / 100))
 * monthlyDiff = dueDA - drawnDA
 * totalArrear = monthlyDiff * months
 */
export function calculateDaArrear(
  basicPay: number,
  drawnRate: number,
  dueRate: number,
  months: number
): {
  drawnDA: number;
  dueDA: number;
  monthlyDiff: number;
  totalArrear: number;
} {
  const safeBasic = Math.max(0, Math.round(basicPay || 0));
  const safeMonths = Math.max(0, Math.round(months || 0));
  const drawnDA = Math.round(safeBasic * (drawnRate / 100));
  const dueDA = Math.round(safeBasic * (dueRate / 100));
  const monthlyDiff = dueDA - drawnDA;
  const totalArrear = monthlyDiff * safeMonths;
  return { drawnDA, dueDA, monthlyDiff, totalArrear };
}

export function getRghsSlab(basicPay: number): number {
  const found = RGHS_SLABS.find((s) => basicPay <= s.maxBasic);
  return found ? found.amount : 875;
}

export function getGpfMinimumSlab(basicPay: number, isProbation = false): number {
  if (isProbation) {
    if (basicPay <= 18500) return 1100;
    if (basicPay <= 26500) return 1450;
    if (basicPay <= 39300) return 2100;
    return 2850;
  }
  const found = GPF_SLABS.find((s) => basicPay <= s.maxBasic);
  return found ? found.minDeduction : 4800;
}

export function getSiStandardSlab(basicPay: number): number {
  const found = SI_SLABS.find((s) => basicPay <= s.maxBasic);
  return found ? found.standard : 5000;
}

export function getAllowedSiAmounts(basicPay: number): number[] {
  const found = SI_SLABS.find((s) => basicPay <= s.maxBasic) ?? SI_SLABS[SI_SLABS.length - 1];
  return Array.from(new Set([found.standard, found.maxStep1, found.maxStep2]));
}

/**
 * Finds the exact next annual increment cell in Rajasthan 7th Pay Matrix (1st July, ≥ 6 months service).
 */
export function getNextIncrementPay(level: string, currentBasic: number): {
  nextBasic: number;
  currentCell: number;
  nextCell: number;
} {
  const info = getPayLevelInfo(level);
  if (!Number.isFinite(currentBasic) || currentBasic <= 0) {
    return { nextBasic: info.cells[0], currentCell: 1, nextCell: 1 };
  }

  const exactIdx = info.cells.findIndex((c) => c === currentBasic);
  if (exactIdx !== -1 && exactIdx + 1 < info.cells.length) {
    return {
      nextBasic: info.cells[exactIdx + 1],
      currentCell: exactIdx + 1,
      nextCell: exactIdx + 2,
    };
  }

  const higherIdx = info.cells.findIndex((c) => c > currentBasic);
  if (higherIdx !== -1) {
    return {
      nextBasic: info.cells[higherIdx],
      currentCell: Math.max(1, higherIdx),
      nextCell: higherIdx + 1,
    };
  }

  return {
    nextBasic: Math.round((currentBasic * 1.03) / 100) * 100,
    currentCell: info.cells.length,
    nextCell: info.cells.length + 1,
  };
}

/**
 * Detailed MACP / ACP (9/18/27 or 10/20/30 Yrs) Pay Matrix Fixation:
 * Step 1: Step 1 cell vertically down in existing Pay Level (notional increment).
 * Step 2: Locate equal or immediate next higher cell in the upgraded Pay Level.
 */
export function calculateMacpFixation(
  currentLevel: string,
  currentBasic: number,
  upgradedLevel: string
): {
  existingLevelInfo: PayLevelInfo;
  upgradedLevelInfo: PayLevelInfo;
  currentCell: number;
  notionalBasic: number;
  notionalCell: number;
  fixedBasic: number;
  fixedCell: number;
  monthlyBasicGain: number;
} {
  const existingLevelInfo = getPayLevelInfo(currentLevel);
  const upgradedLevelInfo = getPayLevelInfo(upgradedLevel);
  const step1 = getNextIncrementPay(existingLevelInfo.level, currentBasic);

  let fixedIdx = upgradedLevelInfo.cells.findIndex((c) => c >= step1.nextBasic);
  if (fixedIdx === -1) fixedIdx = upgradedLevelInfo.cells.length - 1;
  const fixedBasic = upgradedLevelInfo.cells[fixedIdx];

  return {
    existingLevelInfo,
    upgradedLevelInfo,
    currentCell: step1.currentCell,
    notionalBasic: step1.nextBasic,
    notionalCell: step1.nextCell,
    fixedBasic,
    fixedCell: fixedIdx + 1,
    monthlyBasicGain: Math.max(0, fixedBasic - currentBasic),
  };
}

/**
 * Fixation helper:
 * - probation: fixes at Cell 1 of target pay level
 * - acp / promotion: grants 1 notional increment in old level, then fixes at equal or next higher cell in new level
 */
export function calculateSuggestedFixationPay(
  oldLevel: string,
  oldBasic: number,
  newLevel: string,
  reason: 'probation' | 'acp' | 'promotion' | 'revision'
): number {
  const newInfo = getPayLevelInfo(newLevel);
  if (reason === 'probation') {
    return newInfo.cells[0];
  }
  return calculateMacpFixation(oldLevel, oldBasic, newLevel).fixedBasic;
}

/**
 * Historical & Active Rajasthan Government DA % Schedule (7th CPC)
 * Month is 1-indexed (1 = January, 7 = July).
 */
export function getRajasthanDaRate(year: number, month: number): number {
  const ym = year * 100 + month;
  if (ym >= 202607) return 63;
  if (ym >= 202601) return 60;
  if (ym >= 202507) return 58;
  if (ym >= 202501) return 55;
  if (ym >= 202407) return 53;
  if (ym >= 202401) return 50;
  if (ym >= 202307) return 46;
  if (ym >= 202301) return 42;
  if (ym >= 202207) return 38;
  if (ym >= 202201) return 34;
  if (ym >= 202107) return 31;
  if (ym >= 201907) return 17;
  if (ym >= 201901) return 12;
  if (ym >= 201807) return 9;
  if (ym >= 201801) return 7;
  if (ym >= 201707) return 5;
  return 4;
}
