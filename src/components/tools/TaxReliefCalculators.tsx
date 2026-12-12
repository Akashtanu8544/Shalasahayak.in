import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  FileDown,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { Language } from '../../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../../utils/pdfExport';
import { isPlainLeftClick } from '../../utils/routes';

type TaxRegime = 'new' | 'old';
type FyKey =
  | 'FY 2026-27'
  | 'FY 2025-26'
  | 'FY 2024-25'
  | 'FY 2023-24'
  | 'FY 2022-23'
  | 'FY 2021-22'
  | 'FY 2020-21';

interface ArrearYearRow {
  id: string;
  fy: FyKey;
  earlierIncome: number;
  arrearAmount: number;
  regime: TaxRegime;
}

const FY_OPTIONS: FyKey[] = [
  'FY 2025-26',
  'FY 2024-25',
  'FY 2023-24',
  'FY 2022-23',
  'FY 2021-22',
  'FY 2020-21',
];

function formatInr(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  const sign = safe < 0 ? '-' : '';
  return `${sign}₹${Math.abs(safe).toLocaleString('en-IN')}`;
}

/**
 * Computes Indian Income Tax (including Sec 87A rebate + marginal relief + 4% H&E Cess)
 * on Net Taxable Income for the specified Financial Year and Tax Regime.
 */
export function computeIncomeTaxForFy(
  taxableIncome: number,
  fy: FyKey,
  regime: TaxRegime,
  ageBracket: 'below60' | '60to80' = 'below60'
): {
  slabTax: number;
  rebate87A: number;
  taxAfterRebate: number;
  cess: number;
  totalTax: number;
} {
  const inc = Math.max(0, Math.round(taxableIncome));
  let slabTax = 0;
  let rebate87A = 0;

  if (regime === 'old') {
    const basicExemption = ageBracket === '60to80' ? 300000 : 250000;
    if (inc > basicExemption) {
      slabTax += Math.min(inc - basicExemption, 500000 - basicExemption) * 0.05;
    }
    if (inc > 500000) {
      slabTax += Math.min(inc - 500000, 500000) * 0.2;
    }
    if (inc > 1000000) {
      slabTax += (inc - 1000000) * 0.3;
    }
    if (inc <= 500000) {
      rebate87A = Math.min(slabTax, 12500);
    }
  } else if (fy === 'FY 2026-27' || fy === 'FY 2025-26') {
    // Revised New Regime u/s 115BAC (Budget 2025 slabs effective FY 2025-26 & FY 2026-27)
    if (inc > 400000) slabTax += Math.min(inc - 400000, 400000) * 0.05;
    if (inc > 800000) slabTax += Math.min(inc - 800000, 400000) * 0.1;
    if (inc > 1200000) slabTax += Math.min(inc - 1200000, 400000) * 0.15;
    if (inc > 1600000) slabTax += Math.min(inc - 1600000, 400000) * 0.2;
    if (inc > 2000000) slabTax += Math.min(inc - 2000000, 400000) * 0.25;
    if (inc > 2400000) slabTax += (inc - 2400000) * 0.3;

    if (inc <= 1200000) {
      rebate87A = Math.min(slabTax, 60000);
    } else {
      // Marginal relief just above ₹12,00,000 so tax does not exceed income above ₹12L
      const excessOver12L = inc - 1200000;
      if (slabTax > excessOver12L) {
        rebate87A = slabTax - excessOver12L;
      }
    }
  } else if (fy === 'FY 2024-25') {
    if (inc > 300000) slabTax += Math.min(inc - 300000, 400000) * 0.05;
    if (inc > 700000) slabTax += Math.min(inc - 700000, 300000) * 0.1;
    if (inc > 1000000) slabTax += Math.min(inc - 1000000, 200000) * 0.15;
    if (inc > 1200000) slabTax += Math.min(inc - 1200000, 300000) * 0.2;
    if (inc > 1500000) slabTax += (inc - 1500000) * 0.3;
    if (inc <= 700000) {
      rebate87A = Math.min(slabTax, 25000);
    } else if (slabTax > inc - 700000) {
      rebate87A = slabTax - (inc - 700000);
    }
  } else if (fy === 'FY 2023-24') {
    if (inc > 300000) slabTax += Math.min(inc - 300000, 300000) * 0.05;
    if (inc > 600000) slabTax += Math.min(inc - 600000, 300000) * 0.1;
    if (inc > 900000) slabTax += Math.min(inc - 900000, 300000) * 0.15;
    if (inc > 1200000) slabTax += Math.min(inc - 1200000, 300000) * 0.2;
    if (inc > 1500000) slabTax += (inc - 1500000) * 0.3;
    if (inc <= 700000) {
      rebate87A = Math.min(slabTax, 25000);
    } else if (slabTax > inc - 700000) {
      rebate87A = slabTax - (inc - 700000);
    }
  } else {
    // FY 2020-21 to FY 2022-23 New Regime
    if (inc > 250000) slabTax += Math.min(inc - 250000, 250000) * 0.05;
    if (inc > 500000) slabTax += Math.min(inc - 500000, 250000) * 0.1;
    if (inc > 750000) slabTax += Math.min(inc - 750000, 250000) * 0.15;
    if (inc > 1000000) slabTax += Math.min(inc - 1000000, 250000) * 0.2;
    if (inc > 1250000) slabTax += Math.min(inc - 1250000, 250000) * 0.25;
    if (inc > 1500000) slabTax += (inc - 1500000) * 0.3;
    if (inc <= 500000) {
      rebate87A = Math.min(slabTax, 12500);
    }
  }

  const taxAfterRebate = Math.max(0, Math.round(slabTax - rebate87A));
  const cess = Math.round(taxAfterRebate * 0.04);
  const totalTax = taxAfterRebate + cess;

  return {
    slabTax: Math.round(slabTax),
    rebate87A: Math.round(rebate87A),
    taxAfterRebate,
    cess,
    totalTax,
  };
}

interface TaxToolProps {
  lang: Language;
  onBack: () => void;
  onNavigatePath?: (path: string) => void;
}

const DEFAULT_ARREAR_ROWS: ArrearYearRow[] = [
  { id: 'r1', fy: 'FY 2023-24', earlierIncome: 680000, arrearAmount: 36000, regime: 'old' },
  { id: 'r2', fy: 'FY 2024-25', earlierIncome: 740000, arrearAmount: 48000, regime: 'new' },
  { id: 'r3', fy: 'FY 2025-26', earlierIncome: 920000, arrearAmount: 54000, regime: 'new' },
];

export function Form10eReliefCalculator({ lang, onBack, onNavigatePath }: TaxToolProps) {
  const isHi = lang === 'hi';
  const [employeeName, setEmployeeName] = useState('Rajesh Kumar Sharma');
  const [designation, setDesignation] = useState('Senior Teacher (L-11), GSSS Jaipur');
  const [currentFy, setCurrentFy] = useState<FyKey>('FY 2026-27');
  const [currentRegime, setCurrentRegime] = useState<TaxRegime>('new');
  const [currentTaxableExclArrear, setCurrentTaxableExclArrear] = useState(1180000);
  const [rows, setRows] = useState<ArrearYearRow[]>(DEFAULT_ARREAR_ROWS);

  const calc = useMemo(() => {
    const totalArrears = rows.reduce((sum, r) => sum + Math.max(0, Number(r.arrearAmount) || 0), 0);
    const totalWithArrears = Math.max(0, currentTaxableExclArrear) + totalArrears;

    const taxWithArrears = computeIncomeTaxForFy(totalWithArrears, currentFy, currentRegime).totalTax;
    const taxWithoutArrears = computeIncomeTaxForFy(currentTaxableExclArrear, currentFy, currentRegime).totalTax;
    const additionalTaxCurrentFy = Math.max(0, taxWithArrears - taxWithoutArrears);

    const breakdown = rows.map((row) => {
      const base = Math.max(0, Number(row.earlierIncome) || 0);
      const arr = Math.max(0, Number(row.arrearAmount) || 0);
      const taxOrig = computeIncomeTaxForFy(base, row.fy, row.regime).totalTax;
      const taxRev = computeIncomeTaxForFy(base + arr, row.fy, row.regime).totalTax;
      const diff = Math.max(0, taxRev - taxOrig);
      return {
        ...row,
        revisedIncome: base + arr,
        taxOrig,
        taxRev,
        diff,
      };
    });

    const totalTaxDiffEarlierFys = breakdown.reduce((s, b) => s + b.diff, 0);
    const relief89 = Math.max(0, additionalTaxCurrentFy - totalTaxDiffEarlierFys);
    const netTaxPayableAfterRelief = Math.max(0, taxWithArrears - relief89);

    return {
      totalArrears,
      totalWithArrears,
      taxWithArrears,
      taxWithoutArrears,
      additionalTaxCurrentFy,
      breakdown,
      totalTaxDiffEarlierFys,
      relief89,
      netTaxPayableAfterRelief,
    };
  }, [currentFy, currentRegime, currentTaxableExclArrear, rows]);

  const addRow = () => {
    const used = new Set(rows.map((r) => r.fy));
    const nextFy = FY_OPTIONS.find((f) => !used.has(f)) ?? 'FY 2022-23';
    setRows((prev) => [
      ...prev,
      { id: `row-${Date.now()}`, fy: nextFy, earlierIncome: 650000, arrearAmount: 25000, regime: 'old' },
    ]);
  };

  const updateRow = (id: string, patch: Partial<ArrearYearRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const buildPdfPayload = () => ({
    title: isHi
      ? 'फॉर्म 10E एवं धारा 89(1) एरियर आयकर राहत गणना पत्रक'
      : 'Form 10E & Section 89(1) Arrear Tax Relief Worksheet (Annexure-I)',
    subtitle: `${currentFy} · ${currentRegime === 'new' ? 'New Regime (u/s 115BAC)' : 'Old Tax Regime'} · ShalaSahayak.in`,
    metaRows: [
      { label: isHi ? 'कार्मिक का नाम' : 'Employee Name', value: employeeName || '—' },
      { label: isHi ? 'पद / विद्यालय' : 'Designation / School', value: designation || '—' },
      { label: isHi ? 'वर्तमान कर योग्य आय (बिना एरियर)' : 'Current FY Income (Excl. Arrears)', value: formatInr(currentTaxableExclArrear) },
      { label: isHi ? 'कुल प्राप्त एरियर' : 'Total Arrears Received', value: formatInr(calc.totalArrears) },
      { label: isHi ? 'वर्तमान वर्ष अतिरिक्त कर (X)' : 'Extra Tax in Current FY (X)', value: formatInr(calc.additionalTaxCurrentFy) },
      { label: isHi ? 'धारा 89(1) कर राहत (X - Y)' : 'Section 89(1) Relief (X - Y)', value: formatInr(calc.relief89) },
    ],
    columns: [
      isHi ? 'वित्तीय वर्ष' : 'Financial Year',
      isHi ? 'कर व्यवस्था' : 'Regime',
      isHi ? 'पूर्व कर योग्य आय' : 'Earlier Taxable Income',
      isHi ? 'एरियर राशि' : 'Arrear for Year',
      isHi ? 'संशोधित आय' : 'Revised Income',
      isHi ? 'पूर्व कर' : 'Original Tax',
      isHi ? 'संशोधित कर' : 'Revised Tax',
      isHi ? 'अंतर (Y)' : 'Tax Diff (Y)',
    ],
    rows: calc.breakdown.map((b) => [
      b.fy,
      b.regime === 'new' ? 'New' : 'Old',
      formatInr(b.earlierIncome),
      formatInr(b.arrearAmount),
      formatInr(b.revisedIncome),
      formatInr(b.taxOrig),
      formatInr(b.taxRev),
      formatInr(b.diff),
    ]),
    summaryRow: [
      isHi ? 'कुल योग (Table-A)' : 'Total (Table-A)',
      '—',
      '—',
      formatInr(calc.totalArrears),
      '—',
      '—',
      '—',
      formatInr(calc.totalTaxDiffEarlierFys),
    ],
    notes: [
      `Step A — Tax on Total Income including Arrears (${formatInr(calc.totalWithArrears)}): ${formatInr(calc.taxWithArrears)}`,
      `Step B — Tax on Total Income excluding Arrears (${formatInr(currentTaxableExclArrear)}): ${formatInr(calc.taxWithoutArrears)}`,
      `Step C — Additional Tax in ${currentFy} (X = A - B): ${formatInr(calc.additionalTaxCurrentFy)} | Spread Tax across earlier FYs (Y): ${formatInr(calc.totalTaxDiffEarlierFys)}`,
      `Eligible Relief u/s 89(1) = max(0, X - Y) = ${formatInr(calc.relief89)}. File Form 10E online on e-Filing portal before submitting ITR.`,
    ],
    signatures: [isHi ? 'कार्मिक के हस्ताक्षर' : 'Signature of Employee', isHi ? 'आहरण एवं वितरण अधिकारी (DDO)' : 'Verified By DDO / PEEO'],
    orientation: 'landscape' as const,
    fileName: `Form-10E-Section-89-1-Relief-${currentFy.replace(/\s+/g, '-')}.pdf`,
    lang,
  });

  const navLink = (href: string, label: string) => (
    <a
      href={href}
      onClick={(e) => {
        if (onNavigatePath && isPlainLeftClick(e)) {
          e.preventDefault();
          onNavigatePath(href);
        }
      }}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
    >
      {label}
      <ArrowRight className="h-3.5 w-3.5" />
    </a>
  );

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Top Action Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'आयकर एवं GA-55 डेस्क · धारा 89(1) राहत' : 'Income Tax & GA-55 Desk · Section 89(1) Relief'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi
                ? 'फॉर्म 10E एवं धारा 89(1) एरियर आयकर राहत कैलकुलेटर'
                : 'Form 10E & Section 89(1) Arrear Tax Relief Calculator'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRows(DEFAULT_ARREAR_ROWS)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isHi ? 'रीसेट' : 'Reset'}
          </button>
          <button
            type="button"
            onClick={() => printBilingualPdfSheet(buildPdfPayload())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <Printer className="h-3.5 w-3.5" />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
          <button
            type="button"
            onClick={() => exportTablePdf(buildPdfPayload())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" />
            {isHi ? 'फॉर्म 10E PDF डाउनलोड' : 'Export Form 10E PDF'}
          </button>
        </div>
      </div>

      {/* KPI Summary Strip (Flat Single Elevation) */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? 'कुल प्राप्त एरियर' : 'Total Arrears Received'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {formatInr(calc.totalArrears)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {rows.length} {isHi ? 'वित्तीय वर्षों में विभाजित' : 'prior FY rows entered'}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? `वर्तमान वर्ष अतिरिक्त कर (X)` : `Extra Tax in ${currentFy} (X)`}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {formatInr(calc.additionalTaxCurrentFy)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {formatInr(calc.taxWithArrears)} − {formatInr(calc.taxWithoutArrears)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? 'पूर्व वर्षों में कुल अंतर कर (Y)' : 'Spread Tax Across Prior FYs (Y)'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {formatInr(calc.totalTaxDiffEarlierFys)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {isHi ? 'Table-A Annexure-I योग' : 'Sum of Table-A Annexure-I'}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/[0.06] p-4">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {isHi ? 'धारा 89(1) शुद्ध कर राहत (X − Y)' : 'Section 89(1) Tax Relief (X − Y)'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
            {formatInr(calc.relief89)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {isHi ? 'राहत पश्चात् देय कर:' : 'Net tax after relief:'}{' '}
            <strong className="font-mono tabular-nums">{formatInr(calc.netTaxPayableAfterRelief)}</strong>
          </p>
        </div>
      </div>

      {/* Step 1: Current FY Parameters */}
      <div className="mb-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {isHi
              ? 'चरण 1: वर्तमान वित्तीय वर्ष का विवरण (जिस वर्ष एरियर मिला)'
              : 'Step 1: Current Financial Year Details (Year of Receipt)'}
          </h2>
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 text-xs">
            {(['new', 'old'] as TaxRegime[]).map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setCurrentRegime(reg)}
                className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                  currentRegime === reg
                    ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {reg === 'new' ? (isHi ? 'नई कर व्यवस्था (115BAC)' : 'New Regime') : (isHi ? 'पुरानी कर व्यवस्था' : 'Old Regime')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">
              {isHi ? 'कार्मिक का नाम (PDF हेतु)' : 'Employee Name (for PDF)'}
            </span>
            <input
              type="text"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">
              {isHi ? 'पद एवं विद्यालय' : 'Designation & School'}
            </span>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">
              {isHi ? 'एरियर प्राप्ति वित्तीय वर्ष' : 'Current Financial Year'}
            </span>
            <select
              value={currentFy}
              onChange={(e) => setCurrentFy(e.target.value as FyKey)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="FY 2026-27">FY 2026-27 (AY 2027-28)</option>
              <option value="FY 2025-26">FY 2025-26 (AY 2026-27)</option>
              <option value="FY 2024-25">FY 2024-25 (AY 2025-26)</option>
            </select>
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">
              {isHi ? 'वर्तमान कर योग्य आय (बिना एरियर ₹)' : 'Net Taxable Income (Excl. Arrears ₹)'}
            </span>
            <input
              type="number"
              min={0}
              step={5000}
              value={currentTaxableExclArrear}
              onChange={(e) => setCurrentTaxableExclArrear(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Step 2: Table-A Annexure-I Year-Wise Arrear Table */}
      <div className="mb-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {isHi
                ? 'चरण 2: Table-A (Annexure-I) — पूर्व वित्तीय वर्षों का एरियर विभाजन'
                : 'Step 2: Table-A (Annexure-I) — Year-Wise Arrear Allocation'}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {isHi
                ? 'GA-55 व एरियर ड्यू-ड्रॉन शीट के अनुसार प्रत्येक वित्तीय वर्ष की पूर्व कर योग्य आय व संबंधित एरियर भरें।'
                : 'Enter original Net Taxable Income from each earlier ITR/GA-55 and the arrear amount pertaining to that financial year.'}
            </p>
          </div>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-3 text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/15"
          >
            <Plus className="h-3.5 w-3.5" />
            {isHi ? 'वर्ष जोड़ें' : 'Add FY Row'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-2.5 pr-3 font-semibold">{isHi ? 'वित्तीय वर्ष' : 'Financial Year'}</th>
                <th className="py-2.5 pr-3 font-semibold">{isHi ? 'व्यवस्था' : 'Regime'}</th>
                <th className="py-2.5 pr-3 font-semibold">{isHi ? 'पूर्व कर योग्य आय (₹)' : 'Earlier Taxable Inc. (₹)'}</th>
                <th className="py-2.5 pr-3 font-semibold">{isHi ? 'एरियर राशि (₹)' : 'Arrear Amount (₹)'}</th>
                <th className="py-2.5 pr-3 text-right font-semibold">{isHi ? 'संशोधित आय' : 'Revised Income'}</th>
                <th className="py-2.5 pr-3 text-right font-semibold">{isHi ? 'पूर्व कर' : 'Orig. Tax'}</th>
                <th className="py-2.5 pr-3 text-right font-semibold">{isHi ? 'संशोधित कर' : 'Rev. Tax'}</th>
                <th className="py-2.5 pr-2 text-right font-semibold">{isHi ? 'कर अंतर (Y)' : 'Tax Diff (Y)'}</th>
                <th className="w-8 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {calc.breakdown.map((row) => (
                <tr key={row.id} className="hover:bg-[var(--bg-canvas)]/60">
                  <td className="py-2.5 pr-3">
                    <select
                      value={row.fy}
                      onChange={(e) => updateRow(row.id, { fy: e.target.value as FyKey })}
                      className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold text-[var(--text-primary)]"
                    >
                      {FY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 pr-3">
                    <select
                      value={row.regime}
                      onChange={(e) => updateRow(row.id, { regime: e.target.value as TaxRegime })}
                      className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                    >
                      <option value="new">New</option>
                      <option value="old">Old</option>
                    </select>
                  </td>
                  <td className="py-2.5 pr-3">
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={row.earlierIncome}
                      onChange={(e) => updateRow(row.id, { earlierIncome: Math.max(0, Number(e.target.value) || 0) })}
                      className="h-8 w-32 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs tabular-nums text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2.5 pr-3">
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={row.arrearAmount}
                      onChange={(e) => updateRow(row.id, { arrearAmount: Math.max(0, Number(e.target.value) || 0) })}
                      className="h-8 w-28 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                    {formatInr(row.revisedIncome)}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                    {formatInr(row.taxOrig)}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                    {formatInr(row.taxRev)}
                  </td>
                  <td className="py-2.5 pr-2 text-right font-mono font-bold tabular-nums text-[var(--text-primary)]">
                    {formatInr(row.diff)}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      disabled={rows.length <= 1}
                      aria-label="Remove year row"
                      className="rounded p-1 text-[var(--text-muted)] hover:text-rose-600 disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-bold">
                <td colSpan={3} className="py-2.5 pr-3 text-[var(--text-primary)]">
                  {isHi ? 'कुल योग (Table-A Annexure-I)' : 'Total (Table-A Annexure-I)'}
                </td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-[var(--text-primary)]">
                  {formatInr(calc.totalArrears)}
                </td>
                <td colSpan={3} className="py-2.5 pr-3 text-right text-[var(--text-secondary)]">
                  {isHi ? 'पूर्व वर्षों का कुल अतिरिक्त कर (Y)' : 'Total Spread Tax (Y)'}
                </td>
                <td className="py-2.5 pr-2 text-right font-mono tabular-nums text-[var(--accent-primary)]">
                  {formatInr(calc.totalTaxDiffEarlierFys)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Connected Workflow Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
        <div className="flex items-start gap-3">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
          <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">
              {isHi ? 'ई-फाइलिंग अनिवार्य नियम:' : 'Mandatory e-Filing Note:'}
            </strong>{' '}
            {isHi
              ? 'ITR में धारा 89(1) राहत का दावा करने से पहले Income Tax पोर्टल पर ऑनलाइन Form 10E सबमिट करना अनिवार्य है, अन्यथा CPC नोटिस द्वारा राहत अस्वीकार कर सकता है।'
              : 'You must file Form 10E online on incometax.gov.in before filing your ITR; otherwise CPC disallows Section 89(1) relief automatically.'}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {navLink(
            '/utility/ga-55-income-tax-calculator-old-vs-new-regime',
            isHi ? 'GA-55 ओल्ड vs न्यू टैक्स कैलकुलेटर' : 'GA-55 Old vs New Calculator'
          )}
          {navLink(
            '/blog/ifms-3-ga-55-download-income-tax-form-10e-guide',
            isHi ? 'IFMS 3.0 GA-55 व फॉर्म 10E गाइड पढ़ें' : 'Read GA-55 & Form 10E Guide'
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * P0 Tool #2: GA-55 Income Tax Calculator (FY 2026-27 Old vs New Regime)
 * Canonical URL: /utility/ga-55-income-tax-calculator-old-vs-new-regime
 * ============================================================================ */

const CADRE_PRESETS = [
  { id: 'l10', label: 'L-10 Teacher Gr-III', basicAnnual: 493200, daAnnual: 303318, hraAnnual: 49320, surrender: 65000, sec80C: 150000, sec80D: 5280 },
  { id: 'l11', label: 'L-11 Sr. Teacher Gr-II', basicAnnual: 626400, daAnnual: 385236, hraAnnual: 62640, surrender: 84000, sec80C: 150000, sec80D: 10500 },
  { id: 'l12', label: 'L-12 Lecturer (PGT)', basicAnnual: 753600, daAnnual: 463464, hraAnnual: 150720, surrender: 101000, sec80C: 150000, sec80D: 10500 },
  { id: 'l16', label: 'L-16 Principal / PEEO', basicAnnual: 1030800, daAnnual: 633942, hraAnnual: 206160, surrender: 138000, sec80C: 150000, sec80D: 10500 },
] as const;

export function Ga55OldVsNewTaxCalculator({ lang, onBack, onNavigatePath }: TaxToolProps) {
  const isHi = lang === 'hi';
  const [employeeName, setEmployeeName] = useState('Sunita Choudhary');
  const [employeeId, setEmployeeId] = useState('RJJP201419024811');
  const [ageBracket, setAgeBracket] = useState<'below60' | '60to80'>('below60');

  // GA-55 Annual Salary Components (FY 2026-27)
  const [basicAnnual, setBasicAnnual] = useState(626400);
  const [daAnnual, setDaAnnual] = useState(385236);
  const [hraAnnual, setHraAnnual] = useState(62640);
  const [surrenderArrears, setSurrenderArrears] = useState(84000);
  const [otherIncome, setOtherIncome] = useState(18000);

  // Deductions & Exemptions
  const [hraExempt10_13A, setHraExempt10_13A] = useState(48000);
  const [sec80C, setSec80C] = useState(150000); // GPF + SI + LIC + Tuition
  const [sec80D, setSec80D] = useState(10500); // RGHS + Medical
  const [sec24bHomeLoan, setSec24bHomeLoan] = useState(120000);
  const [sec80CCD1B, setSec80CCD1B] = useState(0);
  const [sec80CCD2EmployerNps, setSec80CCD2EmployerNps] = useState(0);
  const [otherDeductionsOld, setOtherDeductionsOld] = useState(10000);
  const [tdsAlreadyDeducted, setTdsAlreadyDeducted] = useState(32000);
  const [sec89Relief, setSec89Relief] = useState(0);

  const applyPreset = (p: (typeof CADRE_PRESETS)[number]) => {
    setBasicAnnual(p.basicAnnual);
    setDaAnnual(p.daAnnual);
    setHraAnnual(p.hraAnnual);
    setSurrenderArrears(p.surrender);
    setSec80C(p.sec80C);
    setSec80D(p.sec80D);
  };

  const result = useMemo(() => {
    const grossSalary =
      Math.max(0, basicAnnual) +
      Math.max(0, daAnnual) +
      Math.max(0, hraAnnual) +
      Math.max(0, surrenderArrears);
    const grossTotalIncome = grossSalary + Math.max(0, otherIncome);

    // New Regime FY 2026-27 (u/s 115BAC)
    const stdDedNew = Math.min(grossSalary, 75000);
    const allowedEmpNpsNew = Math.max(0, sec80CCD2EmployerNps);
    const totalDedNew = stdDedNew + allowedEmpNpsNew;
    const taxableNew = Math.max(0, grossTotalIncome - totalDedNew);
    const taxNew = computeIncomeTaxForFy(taxableNew, 'FY 2026-27', 'new', ageBracket);
    const netTaxNew = Math.max(0, taxNew.totalTax - Math.max(0, sec89Relief));

    // Old Regime FY 2026-27
    const stdDedOld = Math.min(grossSalary, 50000);
    const cap80C = Math.min(150000, Math.max(0, sec80C));
    const cap80D = Math.min(75000, Math.max(0, sec80D));
    const cap24b = Math.min(200000, Math.max(0, sec24bHomeLoan));
    const cap80CCD1B = Math.min(50000, Math.max(0, sec80CCD1B));
    const allowedHra = Math.min(Math.max(0, hraAnnual), Math.max(0, hraExempt10_13A));
    const totalDedOld =
      stdDedOld +
      allowedHra +
      cap80C +
      cap80D +
      cap24b +
      cap80CCD1B +
      allowedEmpNpsNew +
      Math.max(0, otherDeductionsOld);
    const taxableOld = Math.max(0, grossTotalIncome - totalDedOld);
    const taxOld = computeIncomeTaxForFy(taxableOld, 'FY 2026-27', 'old', ageBracket);
    const netTaxOld = Math.max(0, taxOld.totalTax - Math.max(0, sec89Relief));

    const recommended: TaxRegime = netTaxNew <= netTaxOld ? 'new' : 'old';
    const savings = Math.abs(netTaxOld - netTaxNew);
    const bestTax = Math.min(netTaxNew, netTaxOld);
    const balanceTax = bestTax - Math.max(0, tdsAlreadyDeducted);

    return {
      grossSalary,
      grossTotalIncome,
      stdDedNew,
      totalDedNew,
      taxableNew,
      taxNew,
      netTaxNew,
      stdDedOld,
      cap80C,
      cap80D,
      cap24b,
      cap80CCD1B,
      allowedHra,
      totalDedOld,
      taxableOld,
      taxOld,
      netTaxOld,
      recommended,
      savings,
      bestTax,
      balanceTax,
    };
  }, [
    ageBracket,
    basicAnnual,
    daAnnual,
    hraAnnual,
    hraExempt10_13A,
    otherDeductionsOld,
    otherIncome,
    sec24bHomeLoan,
    sec80C,
    sec80CCD1B,
    sec80CCD2EmployerNps,
    sec80D,
    sec89Relief,
    surrenderArrears,
    tdsAlreadyDeducted,
  ]);

  const buildPdfPayload = () => ({
    title: isHi
      ? 'GA-55 आयकर गणना पत्रक — FY 2026-27 (ओल्ड बनाम न्यू रिजीम)'
      : 'GA-55 Income Tax Calculation Sheet — FY 2026-27 (Old vs New Regime)',
    subtitle: 'Rajasthan State Employees (IFMS 3.0 GA-55) · AY 2027-28 · ShalaSahayak.in',
    metaRows: [
      { label: isHi ? 'कार्मिक का नाम' : 'Employee Name', value: employeeName || '—' },
      { label: isHi ? 'एम्प्लॉई आईडी (RJ)' : 'Employee ID', value: employeeId || '—' },
      { label: isHi ? 'सकल वेतन (GA-55)' : 'Gross Salary (GA-55)', value: formatInr(result.grossSalary) },
      { label: isHi ? 'अनुशंसित व्यवस्था' : 'Recommended Regime', value: result.recommended === 'new' ? 'New Regime (u/s 115BAC)' : 'Old Tax Regime' },
      { label: isHi ? 'शुद्ध कर बचत' : 'Tax Saved', value: formatInr(result.savings) },
      { label: isHi ? 'शेष देय / रिफंड' : 'Balance Payable / Refund', value: result.balanceTax >= 0 ? `${formatInr(result.balanceTax)} Payable` : `${formatInr(Math.abs(result.balanceTax))} Refund` },
    ],
    columns: [
      isHi ? 'आयकर गणना घटक' : 'Income Tax Computation Head',
      isHi ? 'नई व्यवस्था (New u/s 115BAC)' : 'New Regime (u/s 115BAC)',
      isHi ? 'पुरानी व्यवस्था (Old Regime)' : 'Old Tax Regime',
    ],
    rows: [
      [isHi ? 'सकल वार्षिक वेतन (Basic + DA + HRA + Arrear)' : 'Gross Annual Salary (GA-55)', formatInr(result.grossSalary), formatInr(result.grossSalary)],
      [isHi ? 'अन्य स्रोतों से आय (ब्याज आदि)' : 'Other Taxable Income (Bank Interest etc.)', formatInr(otherIncome), formatInr(otherIncome)],
      [isHi ? 'मानक कटौती (Standard Deduction u/s 16(ia))' : 'Standard Deduction u/s 16(ia)', `-${formatInr(result.stdDedNew)}`, `-${formatInr(result.stdDedOld)}`],
      [isHi ? 'HRA छूट u/s 10(13A)' : 'HRA Exemption u/s 10(13A)', 'Not Eligible', `-${formatInr(result.allowedHra)}`],
      [isHi ? 'धारा 80C (GPF + SI + LIC + ट्यूशन)' : 'Section 80C (GPF + SI + LIC)', 'Not Eligible', `-${formatInr(result.cap80C)}`],
      [isHi ? 'धारा 80D (RGHS + मेडिकल)' : 'Section 80D (RGHS + Medical)', 'Not Eligible', `-${formatInr(result.cap80D)}`],
      [isHi ? 'धारा 24(b) होम लोन ब्याज + 80CCD(1B) + अन्य' : 'Sec 24(b) Home Loan + 80CCD(1B) + Others', 'Not Eligible', `-${formatInr(result.cap24b + result.cap80CCD1B + Math.max(0, otherDeductionsOld))}`],
      [isHi ? 'धारा 80CCD(2) नियोक्ता NPS' : 'Section 80CCD(2) Employer NPS', `-${formatInr(sec80CCD2EmployerNps)}`, `-${formatInr(sec80CCD2EmployerNps)}`],
      [isHi ? 'शुद्ध कर योग्य आय (Net Taxable Income)' : 'Net Taxable Income', formatInr(result.taxableNew), formatInr(result.taxableOld)],
      [isHi ? 'स्लैब आयकर (Slab Tax)' : 'Income Tax on Slabs', formatInr(result.taxNew.slabTax), formatInr(result.taxOld.slabTax)],
      [isHi ? 'धारा 87A छूट / मार्जिनल रिलीफ' : 'Less: Rebate u/s 87A / Marginal Relief', `-${formatInr(result.taxNew.rebate87A)}`, `-${formatInr(result.taxOld.rebate87A)}`],
      [isHi ? 'स्वास्थ्य एवं शिक्षा उपकर (4% Cess)' : 'Add: Health & Education Cess (4%)', formatInr(result.taxNew.cess), formatInr(result.taxOld.cess)],
      [isHi ? 'धारा 89(1) फॉर्म 10E राहत' : 'Less: Section 89(1) Form 10E Relief', `-${formatInr(sec89Relief)}`, `-${formatInr(sec89Relief)}`],
    ],
    summaryRow: [
      isHi ? 'कुल देय आयकर (FY 2026-27)' : 'Total Net Tax Liability (FY 2026-27)',
      formatInr(result.netTaxNew),
      formatInr(result.netTaxOld),
    ],
    notes: [
      `TDS Already Deducted (per IFMS 3.0 GA-55): ${formatInr(tdsAlreadyDeducted)}.`,
      `Under FY 2026-27 New Regime (u/s 115BAC), salaried employees with Gross Salary up to ₹12,75,000 pay ZERO income tax due to ₹75,000 Standard Deduction + Sec 87A rebate up to ₹12,00,000.`,
    ],
    signatures: [isHi ? 'कार्मिक के हस्ताक्षर' : 'Signature of Employee', isHi ? 'डीडीओ / प्रधानाचार्य (DDO)' : 'Verified By DDO / PEEO'],
    orientation: 'portrait' as const,
    fileName: `GA-55-Income-Tax-FY-2026-27-Old-vs-New.pdf`,
    lang,
  });

  const numField = (label: string, val: number, setter: (v: number) => void, step = 1000, hint?: string) => (
    <label className="block text-xs">
      <span className="font-semibold text-[var(--text-secondary)]">{label}</span>
      <input
        type="number"
        min={0}
        step={step}
        value={val}
        onChange={(e) => setter(Math.max(0, Number(e.target.value) || 0))}
        className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />
      {hint && <span className="mt-0.5 block text-[11px] text-[var(--text-muted)]">{hint}</span>}
    </label>
  );

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'IFMS 3.0 GA-55 · FY 2026-27 (AY 2027-28)' : 'IFMS 3.0 GA-55 · FY 2026-27 (AY 2027-28)'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi
                ? 'GA-55 आयकर कैलकुलेटर — ओल्ड बनाम न्यू रिजीम (FY 2026-27)'
                : 'GA-55 Income Tax Calculator — Old vs New Regime (FY 2026-27)'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => printBilingualPdfSheet(buildPdfPayload())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <Printer className="h-3.5 w-3.5" />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
          <button
            type="button"
            onClick={() => exportTablePdf(buildPdfPayload())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" />
            {isHi ? 'GA-55 टैक्स शीट PDF' : 'Export GA-55 Tax PDF'}
          </button>
        </div>
      </div>

      {/* Quick Cadre Presets */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[var(--text-muted)]">
          {isHi ? 'त्वरित राजस्थान पे-लेवल प्रीसेट:' : 'Quick Rajasthan Cadre Presets:'}
        </span>
        {CADRE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Verdict Summary Grid */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/[0.06] p-4 sm:col-span-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {result.recommended === 'new'
              ? isHi
                ? 'अनुशंसित: नई कर व्यवस्था (New Regime u/s 115BAC)'
                : 'Recommended: New Tax Regime (u/s 115BAC)'
              : isHi
                ? 'अनुशंसित: पुरानी कर व्यवस्था (Old Tax Regime)'
                : 'Recommended: Old Tax Regime'}
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {result.savings === 0
              ? isHi
                ? 'दोनों में समान कर'
                : 'Equal Tax in Both Regimes'
              : `${isHi ? 'बचत:' : 'You Save'} ${formatInr(result.savings)}`}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {isHi ? 'सकल वार्षिक आय:' : 'Gross Total Income:'}{' '}
            <strong className="font-mono tabular-nums">{formatInr(result.grossTotalIncome)}</strong> ·{' '}
            {result.balanceTax >= 0
              ? `${isHi ? 'शेष देय कर:' : 'Balance Tax Payable:'} ${formatInr(result.balanceTax)}`
              : `${isHi ? 'अनुमानित रिफंड:' : 'Estimated Refund:'} ${formatInr(Math.abs(result.balanceTax))}`}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? 'नई व्यवस्था कुल कर (FY 26-27)' : 'New Regime Net Tax'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {formatInr(result.netTaxNew)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {isHi ? 'कर योग्य आय:' : 'Taxable:'} <span className="font-mono tabular-nums">{formatInr(result.taxableNew)}</span>
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? 'पुरानी व्यवस्था कुल कर' : 'Old Regime Net Tax'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {formatInr(result.netTaxOld)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {isHi ? 'कर योग्य आय:' : 'Taxable:'} <span className="font-mono tabular-nums">{formatInr(result.taxableOld)}</span>
          </p>
        </div>
      </div>

      {/* Two-Column Input & Comparison Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Inputs */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="mb-3.5 text-sm font-bold text-[var(--text-primary)]">
              {isHi ? '1. वार्षिक GA-55 वेतन विवरण (IFMS 3.0)' : '1. Annual GA-55 Salary Details (IFMS 3.0)'}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
                <input
                  type="text"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                />
              </label>
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'RJ एम्प्लॉई आईडी' : 'Employee ID'}</span>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)]"
                />
              </label>
              {numField(isHi ? 'वार्षिक मूल वेतन (Basic)' : 'Annual Basic Pay (₹)', basicAnnual, setBasicAnnual, 5000)}
              {numField(isHi ? 'वार्षिक महँगाई भत्ता (DA)' : 'Annual DA 60%/63% (₹)', daAnnual, setDaAnnual, 2000)}
              {numField(isHi ? 'वार्षिक HRA (10% / 20%)' : 'Annual HRA (₹)', hraAnnual, setHraAnnual, 1000)}
              {numField(isHi ? 'PL सरेंडर / बोनस / एरियर' : 'PL Surrender / Arrears (₹)', surrenderArrears, setSurrenderArrears, 1000)}
              {numField(isHi ? 'अन्य आय (बैंक ब्याज आदि)' : 'Other Income (Interest etc.)', otherIncome, setOtherIncome, 1000)}
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'आयु वर्ग' : 'Age Bracket'}</span>
                <select
                  value={ageBracket}
                  onChange={(e) => setAgeBracket(e.target.value as 'below60' | '60to80')}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="below60">{isHi ? '60 वर्ष से कम (सेवारत)' : 'Below 60 Years'}</option>
                  <option value="60to80">{isHi ? '60–80 वर्ष (वरिष्ठ नागरिक)' : '60–80 Years (Senior)'}</option>
                </select>
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="mb-3.5 text-sm font-bold text-[var(--text-primary)]">
              {isHi ? '2. कटौतियाँ एवं TDS (पुरानी व्यवस्था तुलना हेतु)' : '2. Deductions, Exemptions & TDS'}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {numField(isHi ? '80C (GPF + SI + LIC + ट्यूशन)' : 'Sec 80C (GPF+SI+LIC)', sec80C, setSec80C, 5000, isHi ? 'अधिकतम ₹1,50,000' : 'Max cap ₹1,50,000')}
              {numField(isHi ? '80D (RGHS + मेडिकल)' : 'Sec 80D (RGHS / Health)', sec80D, setSec80D, 500)}
              {numField(isHi ? 'HRA छूट u/s 10(13A)' : 'HRA Exempt u/s 10(13A)', hraExempt10_13A, setHraExempt10_13A, 2000)}
              {numField(isHi ? '24(b) होम लोन ब्याज' : 'Sec 24(b) Home Loan Int.', sec24bHomeLoan, setSec24bHomeLoan, 5000, isHi ? 'अधिकतम ₹2,00,000' : 'Max cap ₹2,00,000')}
              {numField(isHi ? '80CCD(1B) अतिरिक्त NPS' : 'Sec 80CCD(1B) Self NPS', sec80CCD1B, setSec80CCD1B, 5000, 'Max ₹50,000 (Old)')}
              {numField(isHi ? '80CCD(2) नियोक्ता NPS' : 'Sec 80CCD(2) Emp. NPS', sec80CCD2EmployerNps, setSec80CCD2EmployerNps, 5000, 'Allowed in Both')}
              {numField(isHi ? 'अन्य कटौती (80TTA / 80G)' : 'Other (80TTA / 80G / 80U)', otherDeductionsOld, setOtherDeductionsOld, 1000)}
              {numField(isHi ? 'धारा 89(1) फॉर्म 10E राहत' : 'Sec 89(1) Form 10E Relief', sec89Relief, setSec89Relief, 500)}
              <div className="sm:col-span-2">
                {numField(isHi ? 'GA-55 में पूर्व कटा TDS (₹)' : 'TDS Already Deducted in GA-55 (₹)', tdsAlreadyDeducted, setTdsAlreadyDeducted, 1000)}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side-by-Side Table */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <Calculator className="h-4 w-4 text-[var(--accent-primary)]" />
                {isHi ? 'तुलनात्मक आयकर तालिका (FY 2026-27)' : 'Side-by-Side Tax Computation (FY 2026-27)'}
              </h2>
              <span className="text-xs font-medium text-[var(--text-muted)]">AY 2027-28</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th className="py-2.5 pr-3 font-semibold">{isHi ? 'विवरण' : 'Particulars'}</th>
                    <th className="py-2.5 px-3 text-right font-semibold">{isHi ? 'नई व्यवस्था (115BAC)' : 'New Regime'}</th>
                    <th className="py-2.5 pl-3 text-right font-semibold">{isHi ? 'पुरानी व्यवस्था' : 'Old Regime'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'सकल वेतन (GA-55) + अन्य आय' : 'Gross Total Income (Salary + Other)'}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[var(--text-primary)]">{formatInr(result.grossTotalIncome)}</td>
                    <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums text-[var(--text-primary)]">{formatInr(result.grossTotalIncome)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'मानक कटौती (Standard Deduction)' : 'Less: Standard Deduction u/s 16(ia)'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">−{formatInr(result.stdDedNew)}</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">−{formatInr(result.stdDedOld)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'HRA (10(13A)) + 80C + 80D + 24(b) + अन्य' : 'Less: Chapter VI-A & HRA Exemptions'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-muted)]">
                      {sec80CCD2EmployerNps > 0 ? `−${formatInr(sec80CCD2EmployerNps)}` : '₹0'}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                      −{formatInr(result.totalDedOld - result.stdDedOld)}
                    </td>
                  </tr>
                  <tr className="bg-[var(--bg-canvas)]/70 font-semibold">
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">{isHi ? 'शुद्ध कर योग्य आय (Net Taxable Income)' : 'Net Taxable Income'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">{formatInr(result.taxableNew)}</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[var(--text-primary)]">{formatInr(result.taxableOld)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'स्लैब के अनुसार आयकर' : 'Tax as per Income Slabs'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">{formatInr(result.taxNew.slabTax)}</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[var(--text-primary)]">{formatInr(result.taxOld.slabTax)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'धारा 87A छूट / मार्जिनल रिलीफ' : 'Less: Section 87A Rebate / Marginal Relief'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">−{formatInr(result.taxNew.rebate87A)}</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">−{formatInr(result.taxOld.rebate87A)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'स्वास्थ्य एवं शिक्षा उपकर (4% Cess)' : 'Add: Health & Education Cess (4%)'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">{formatInr(result.taxNew.cess)}</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[var(--text-primary)]">{formatInr(result.taxOld.cess)}</td>
                  </tr>
                  {sec89Relief > 0 && (
                    <tr>
                      <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'धारा 89(1) फॉर्म 10E राहत' : 'Less: Section 89(1) Form 10E Relief'}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">−{formatInr(sec89Relief)}</td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">−{formatInr(sec89Relief)}</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-bold">
                    <td className="py-3 pr-3 text-[var(--text-primary)]">{isHi ? 'कुल शुद्ध आयकर दायित्व' : 'Total Net Income Tax'}</td>
                    <td className={`py-3 px-3 text-right font-mono tabular-nums ${result.recommended === 'new' ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--text-primary)]'}`}>
                      {formatInr(result.netTaxNew)}
                    </td>
                    <td className={`py-3 pl-3 text-right font-mono tabular-nums ${result.recommended === 'old' ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--text-primary)]'}`}>
                      {formatInr(result.netTaxOld)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Connected Workflow Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {isHi ? 'अगले चरण एवं संबंधित गाइड' : 'Next Steps & Connected Guides'}
            </h3>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5">
              {[
                {
                  href: '/utility/form-10e-income-tax-relief-section-89-1',
                  label: isHi ? 'फॉर्म 10E धारा 89(1) कैलकुलेटर खोलें' : 'Calculate Form 10E Sec 89(1) Relief',
                },
                {
                  href: '/compare/old-tax-regime-vs-new-tax-regime-rajasthan-teachers',
                  label: isHi ? 'ओल्ड बनाम न्यू रिजीम विस्तृत तुलना' : 'Old vs New Regime Detailed Comparison',
                },
                {
                  href: '/blog/ifms-3-ga-55-download-income-tax-form-10e-guide',
                  label: isHi ? 'IFMS 3.0 से GA-55 डाउनलोड गाइड पढ़ें' : 'IFMS 3.0 GA-55 Download Guide',
                },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    if (onNavigatePath && isPlainLeftClick(e)) {
                      e.preventDefault();
                      onNavigatePath(link.href);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  {link.label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
