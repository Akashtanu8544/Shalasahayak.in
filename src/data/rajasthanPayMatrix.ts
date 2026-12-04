/**
 * Rajasthan 7th Pay Commission (Revised Pay Rules, 2017) Pay Matrix & DA Timeline
 * Used by PEEO Automatic Increment Maker, Auto Fixation Arrear Calculator, and 7th/8th CPC Estimator.
 */

export interface PayLevelInfo {
  level: string;
  label: { en: string; hi: string };
  gradePay: number;
  probationFixedPay: number;
  cells: number[];
}

function generateMatrixCells(entryPay: number, count = 35): number[] {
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
    label: { en: 'L-1 — Class IV / Peon (Entry ₹17,700)', hi: 'L-1 — चतुर्थ श्रेणी कार्मिक (₹17,700)' },
    gradePay: 1700,
    probationFixedPay: 12400,
    cells: generateMatrixCells(17700),
  },
  {
    level: 'L-5',
    label: { en: 'L-5 — Junior Assistant / LDC (Entry ₹20,800)', hi: 'L-5 — कनिष्ठ सहायक / एलडीसी (₹20,800)' },
    gradePay: 2400,
    probationFixedPay: 14600,
    cells: generateMatrixCells(20800),
  },
  {
    level: 'L-8',
    label: { en: 'L-8 — Lab Assistant / UDC (Entry ₹26,300)', hi: 'L-8 — प्रयोगशाला सहायक / वरिष्ठ सहायक (₹26,300)' },
    gradePay: 2800,
    probationFixedPay: 18500,
    cells: generateMatrixCells(26300),
  },
  {
    level: 'L-10',
    label: { en: 'L-10 — Teacher Grade III L1/L2 (Entry ₹33,800)', hi: 'L-10 — तृतीय श्रेणी अध्यापक L1/L2 (₹33,800)' },
    gradePay: 3600,
    probationFixedPay: 23700,
    cells: generateMatrixCells(33800),
  },
  {
    level: 'L-11',
    label: { en: 'L-11 — Senior Teacher Grade II (Entry ₹37,800)', hi: 'L-11 — वरिष्ठ अध्यापक ग्रेड-II (₹37,800)' },
    gradePay: 4200,
    probationFixedPay: 26500,
    cells: generateMatrixCells(37800),
  },
  {
    level: 'L-12',
    label: { en: 'L-12 — School Lecturer / PGT (Entry ₹44,300)', hi: 'L-12 — व्याख्याता / प्राध्यापक (₹44,300)' },
    gradePay: 4800,
    probationFixedPay: 31100,
    cells: generateMatrixCells(44300),
  },
  {
    level: 'L-14',
    label: { en: 'L-14 — Vice Principal / HM (Entry ₹56,100)', hi: 'L-14 — उप-प्रधानाचार्य / प्रधानाध्यापक (₹56,100)' },
    gradePay: 5400,
    probationFixedPay: 39300,
    cells: generateMatrixCells(56100),
  },
  {
    level: 'L-15',
    label: { en: 'L-15 — Principal Selection Scale (Entry ₹61,500)', hi: 'L-15 — प्रधानाचार्य चयनित वेतनमान (₹61,500)' },
    gradePay: 6000,
    probationFixedPay: 43100,
    cells: generateMatrixCells(61500),
  },
  {
    level: 'L-16',
    label: { en: 'L-16 — Principal / PEEO Sr. Scale (Entry ₹67,300)', hi: 'L-16 — प्रधानाचार्य / पीईईओ (₹67,300)' },
    gradePay: 6600,
    probationFixedPay: 47500,
    cells: generateMatrixCells(67300),
  },
];

export function getPayLevelInfo(level: string): PayLevelInfo {
  const normalized = level.trim().toUpperCase();
  return (
    RAJASTHAN_PAY_MATRIX.find((item) => item.level === normalized) ??
    RAJASTHAN_PAY_MATRIX.find((item) => item.level === 'L-10')!
  );
}

/**
 * Finds the exact next annual increment cell in Rajasthan 7th Pay Matrix.
 * If basic matches a cell, returns the next cell; otherwise finds the nearest cell strictly above current basic
 * or applies 3% rounded to nearest ₹100.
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
  const notional = getNextIncrementPay(oldLevel, oldBasic).nextBasic;
  const match = newInfo.cells.find((c) => c >= notional);
  return match ?? Math.round((notional * 1.03) / 100) * 100;
}

/**
 * Historical Rajasthan Government DA % Schedule (7th CPC)
 * Month is 1-indexed (1 = January, 7 = July).
 */
export function getRajasthanDaRate(year: number, month: number): number {
  const ym = year * 100 + month;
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
