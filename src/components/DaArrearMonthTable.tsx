import { useMemo, useState } from 'react';
import {
  CalendarRange,
  Download,
  FileDown,
  FileText,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  getGpfMinimumSlab,
  getNextIncrementPay,
  getRghsSlab,
  getSiStandardSlab,
} from '../data/rajasthanPayMatrix';
import type { Language } from '../types/portal';
import {
  numberToIndianWordsEn,
  numberToIndianWordsHi,
} from '../utils/officialFormPrint';
import {
  exportFormattedDaArrearBillPdf,
  exportFormattedSalarySlipPdf,
  type FormattedDaArrearRow,
} from '../utils/salaryAndFixationPdf';
import { AnimatedNumber } from './ui/AnimatedNumber';

export interface DaArrearMonthTableProps {
  lang: Language;
  empName: string;
  empId: string;
  designation: string;
  schoolName: string;
  payLevel: string;
  basicPay: number;
  drawnRate: number;
  dueRate: number;
  onDrawnRateChange?: (rate: number) => void;
  onDueRateChange?: (rate: number) => void;
  initialStartMonth?: string; // YYYY-MM
  initialMonths?: number;
  initialCreditMode?: 'gpf-2004' | 'gpf-pre2004' | 'cash';
  showRateControls?: boolean;
}

interface MonthOverride {
  days?: number;
  basicPay?: number;
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

const PERIOD_PRESETS = [
  { id: 'jul-sep-26', start: '2026-07', months: 3, en: 'Jul–Sep 2026 (3M)', hi: 'जुलाई–सितंबर 2026 (3 माह)' },
  { id: 'jul-oct-26', start: '2026-07', months: 4, en: 'Jul–Oct 2026 (4M)', hi: 'जुलाई–अक्टूबर 2026 (4 माह)' },
  { id: 'jan-mar-26', start: '2026-01', months: 3, en: 'Jan–Mar 2026 (3M)', hi: 'जनवरी–मार्च 2026 (3 माह)' },
  { id: 'apr-sep-26', start: '2026-04', months: 6, en: 'Apr–Sep 2026 (6M · Jul Incr)', hi: 'अप्रैल–सितंबर 2026 (6 माह · जुलाई वृद्धि)' },
] as const;

function formatInr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function DaArrearMonthTable({
  lang,
  empName,
  empId,
  designation,
  schoolName,
  payLevel,
  basicPay,
  drawnRate,
  dueRate,
  onDrawnRateChange,
  onDueRateChange,
  initialStartMonth = '2026-07',
  initialMonths = 3,
  initialCreditMode = 'gpf-2004',
  showRateControls = true,
}: DaArrearMonthTableProps) {
  const isHi = lang === 'hi';

  const [startMonth, setStartMonth] = useState<string>(initialStartMonth);
  const [monthsCount, setMonthsCount] = useState<number>(initialMonths);
  const [creditMode, setCreditMode] = useState<'gpf-2004' | 'gpf-pre2004' | 'cash'>(initialCreditMode);
  const [gpfTransferPct, setGpfTransferPct] = useState<number>(100);
  const [tdsPct, setTdsPct] = useState<number>(0);
  const [autoJulyIncrement, setAutoJulyIncrement] = useState<boolean>(true);
  const [hraPctForSlip, setHraPctForSlip] = useState<10 | 20>(10);
  const [overrides, setOverrides] = useState<Record<string, MonthOverride>>({});

  const hasOverrides = Object.keys(overrides).length > 0;

  const creditModeLabel =
    creditMode === 'cash'
      ? isHi
        ? '100% नकद भुगतान (Cash / Pensioner DR)'
        : '100% Cash Credit (Cash / Pensioner DR)'
      : creditMode === 'gpf-2004'
        ? isHi
          ? `GPF-2004 / GPF-SAB (${gpfTransferPct}% जमा)`
          : `GPF-2004 / GPF-SAB (${gpfTransferPct}% Deposit)`
        : isHi
          ? `GPF पूर्व-2004 (${gpfTransferPct}% जमा)`
          : `GPF Pre-2004 (${gpfTransferPct}% Deposit)`;

  const computed = useMemo(() => {
    const safeMonths = Math.max(1, Math.min(18, Math.round(monthsCount || 1)));
    const safeBase = Math.max(0, Math.round(basicPay || 0));
    const [yrStr, moStr] = (startMonth || '2026-07').split('-');
    let curYear = Number(yrStr) || 2026;
    let curMonth = Number(moStr) || 7; // 1..12

    let runningBasic = safeBase;
    let cumulative = 0;

    const rows: Array<FormattedDaArrearRow & { key: string; nominalBasic: number }> = [];

    for (let i = 0; i < safeMonths; i++) {
      const key = `${curYear}-${String(curMonth).padStart(2, '0')}`;
      const totalDays = new Date(curYear, curMonth, 0).getDate();

      // Apply automatic 1st July +3% Pay Matrix increment when crossing July after the starting month
      let hasJulyIncrement = false;
      if (autoJulyIncrement && i > 0 && curMonth === 7 && runningBasic > 0) {
        const next = getNextIncrementPay(payLevel, runningBasic);
        if (next.nextBasic > runningBasic) {
          runningBasic = next.nextBasic;
          hasJulyIncrement = true;
        }
      }

      const ov = overrides[key];
      const effectiveDays =
        ov?.days !== undefined
          ? Math.max(0, Math.min(totalDays, Math.round(ov.days)))
          : totalDays;
      const baseForMonth =
        ov?.basicPay !== undefined
          ? Math.max(0, Math.round(ov.basicPay))
          : runningBasic;

      const proRataBasic =
        effectiveDays === totalDays
          ? baseForMonth
          : Math.round((baseForMonth * effectiveDays) / totalDays);

      // Exact Rajasthan FD rounding formula
      const drawnDa = Math.round((proRataBasic * drawnRate) / 100);
      const dueDa = Math.round((proRataBasic * dueRate) / 100);
      const diffDa = Math.max(0, dueDa - drawnDa);

      const gpfPct = creditMode === 'cash' ? 0 : Math.max(0, Math.min(100, gpfTransferPct));
      const gpfDeposit = Math.round((diffDa * gpfPct) / 100);
      const preTaxCash = Math.max(0, diffDa - gpfDeposit);
      const tds = preTaxCash > 0 && tdsPct > 0 ? Math.round((preTaxCash * Math.min(35, tdsPct)) / 100) : 0;
      const netCash = Math.max(0, preTaxCash - tds);

      cumulative += diffDa;

      const monthLabel = isHi
        ? `${MONTHS_HI[curMonth - 1]} ${curYear}`
        : `${MONTHS_EN[curMonth - 1]} ${curYear}`;

      rows.push({
        key,
        monthLabel,
        days: effectiveDays,
        totalDays,
        nominalBasic: baseForMonth,
        basicPay: proRataBasic,
        drawnDa,
        dueDa,
        diffDa,
        gpfDeposit,
        tds,
        netCash,
        cumulativeArrear: cumulative,
        hasJulyIncrement,
      });

      curMonth += 1;
      if (curMonth > 12) {
        curMonth = 1;
        curYear += 1;
      }
    }

    const totals = rows.reduce(
      (acc, r) => ({
        drawnDa: acc.drawnDa + r.drawnDa,
        dueDa: acc.dueDa + r.dueDa,
        diffDa: acc.diffDa + r.diffDa,
        gpfDeposit: acc.gpfDeposit + r.gpfDeposit,
        tds: acc.tds + r.tds,
        netCash: acc.netCash + r.netCash,
      }),
      { drawnDa: 0, dueDa: 0, diffDa: 0, gpfDeposit: 0, tds: 0, netCash: 0 }
    );

    const periodLabel =
      rows.length === 1
        ? rows[0].monthLabel
        : `${rows[0]?.monthLabel ?? ''} – ${rows[rows.length - 1]?.monthLabel ?? ''}`;

    const latestRow = rows[rows.length - 1];

    return { rows, totals, periodLabel, latestRow };
  }, [
    startMonth,
    monthsCount,
    basicPay,
    drawnRate,
    dueRate,
    creditMode,
    gpfTransferPct,
    tdsPct,
    autoJulyIncrement,
    payLevel,
    overrides,
    isHi,
  ]);

  const diffPct = dueRate - drawnRate;

  const updateOverride = (key: string, patch: MonthOverride) => {
    setOverrides((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const handleExportArrearPdf = () => {
    exportFormattedDaArrearBillPdf(
      {
        schoolName: schoolName || (isHi ? 'राजकीय विद्यालय / कार्यालय, राजस्थान' : 'Government School / Office, Rajasthan'),
        empName,
        empId,
        designation,
        payLevel,
        drawnRate,
        dueRate,
        periodLabel: computed.periodLabel,
        creditModeLabel,
        orderRef: 'F.6(3)FD/Rules/2017',
        rows: computed.rows,
        totals: computed.totals,
      },
      lang
    );
  };

  const handleExportRevisedSalarySlipPdf = () => {
    const latestBasic = computed.latestRow?.nominalBasic ?? basicPay;
    const daAmount = Math.round((latestBasic * dueRate) / 100);
    const hraAmount = Math.round((latestBasic * hraPctForSlip) / 100);
    const grossPay = latestBasic + daAmount + hraAmount;
    const gpfDed = getGpfMinimumSlab(latestBasic);
    const siDed = getSiStandardSlab(latestBasic);
    const rghsDed = getRghsSlab(latestBasic);
    const totalDeductions = gpfDed + siDed + rghsDed;
    const netPay = Math.max(0, grossPay - totalDeductions);

    exportFormattedSalarySlipPdf(
      {
        schoolName: schoolName || (isHi ? 'राजकीय विद्यालय / कार्यालय, राजस्थान' : 'Government School / Office, Rajasthan'),
        empName,
        empId,
        designation,
        payLevel,
        salaryMonth: computed.latestRow?.monthLabel || (isHi ? 'नवीनतम वेतन माह' : 'Revised Pay Month'),
        basicPay: latestBasic,
        daPercent: dueRate,
        daAmount,
        hraPercent: hraPctForSlip,
        hraAmount,
        grossPay,
        gpfDeduction: gpfDed,
        siDeduction: siDed,
        rghsDeduction: rghsDed,
        totalDeductions,
        netPay,
        note: isHi
          ? `संशोधित ${dueRate}% महंगाई भत्ता (DA ${drawnRate}%→${dueRate}%) लागू होने के पश्चात मासिक वेतन पर्ची। न्यूनतम राजस्थान GPF, SI व RGHS स्लैब स्वतः शामिल हैं।`
          : `Revised monthly salary slip reflecting ${dueRate}% DA (${drawnRate}% → ${dueRate}% FD order). Standard Rajasthan GPF, SI & RGHS deduction slabs auto-applied.`,
      },
      lang
    );
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const sheetRows = [
      [`ShalaSahayak.in — Rajasthan Month-by-Month DA Arrear Calculation (${drawnRate}% to ${dueRate}%)`],
      ['Employee Name', empName || 'N/A', 'Employee ID', empId || 'N/A', 'Pay Level', payLevel],
      ['School / Office', schoolName, 'Period', computed.periodLabel, 'Credit Mode', creditModeLabel],
      [],
      [
        'S.No',
        'Month',
        'Payable Days',
        'Basic Pay (Rs.)',
        `Drawn DA (${drawnRate}%)`,
        `Due DA (${dueRate}%)`,
        `DA Diff (+${diffPct}%)`,
        'GPF Deposit (Rs.)',
        'TDS (Rs.)',
        'Net Cash (Rs.)',
        'Cumulative Arrear (Rs.)',
      ],
      ...computed.rows.map((r, i) => [
        i + 1,
        r.monthLabel,
        `${r.days}/${r.totalDays}`,
        r.basicPay,
        r.drawnDa,
        r.dueDa,
        r.diffDa,
        r.gpfDeposit,
        r.tds,
        r.netCash,
        r.cumulativeArrear,
      ]),
      [
        'TOTAL',
        `${computed.rows.length} Months`,
        '',
        '',
        computed.totals.drawnDa,
        computed.totals.dueDa,
        computed.totals.diffDa,
        computed.totals.gpfDeposit,
        computed.totals.tds,
        computed.totals.netCash,
        computed.totals.diffDa,
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(sheetRows);
    XLSX.utils.book_append_sheet(wb, ws, `DA ${drawnRate}-${dueRate}`);
    XLSX.writeFile(wb, `Rajasthan-DA-Arrear-${drawnRate}-to-${dueRate}-${payLevel}.xlsx`);
  };

  const amountWords = isHi
    ? numberToIndianWordsHi(computed.totals.diffDa)
    : numberToIndianWordsEn(computed.totals.diffDa);

  return (
    <div className="space-y-4">
      {/* Quick FD Order Period Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-secondary)]">
            <CalendarRange className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            {isHi ? 'त्वरित DA अवधि:' : 'Quick Period:'}
          </span>
          {PERIOD_PRESETS.map((p) => {
            const active = startMonth === p.start && monthsCount === p.months;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setStartMonth(p.start);
                  setMonthsCount(p.months);
                  setOverrides({});
                }}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                {p[lang]}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={autoJulyIncrement}
            onChange={(e) => setAutoJulyIncrement(e.target.checked)}
            className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
          />
          <span>{isHi ? '1 जुलाई स्वतः 3% वेतन वृद्धि' : 'Auto 1st July +3% Increment'}</span>
        </label>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {isHi ? 'प्रारंभ माह (Start)' : 'Start Month'}
          </span>
          <input
            type="month"
            value={startMonth}
            onChange={(e) => {
              setStartMonth(e.target.value);
              setOverrides({});
            }}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
          />
        </label>

        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {isHi ? 'एरियर माह (1–18)' : 'Arrear Months'}
          </span>
          <input
            type="number"
            min={1}
            max={18}
            value={monthsCount}
            onChange={(e) => setMonthsCount(Math.max(1, Math.min(18, Number(e.target.value) || 1)))}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
          />
        </label>

        {showRateControls && (
          <>
            <label className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {isHi ? 'आहरित DA %' : 'Drawn DA %'}
              </span>
              <input
                type="number"
                value={drawnRate}
                onChange={(e) => onDrawnRateChange?.(Number(e.target.value) || 0)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {isHi ? 'देय DA %' : 'Due DA %'}
              </span>
              <input
                type="number"
                value={dueRate}
                onChange={(e) => onDueRateChange?.(Number(e.target.value) || 0)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold text-[var(--accent-primary)]"
              />
            </label>
          </>
        )}

        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {isHi ? 'भुगतान / GPF मोड' : 'Credit Mode'}
          </span>
          <select
            value={creditMode}
            onChange={(e) => setCreditMode(e.target.value as 'gpf-2004' | 'gpf-pre2004' | 'cash')}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="gpf-2004">{isHi ? 'GPF-2004 / SAB जमा' : 'GPF-2004 / SAB Credit'}</option>
            <option value="gpf-pre2004">{isHi ? 'GPF (2004 से पूर्व)' : 'GPF (Pre-2004)'}</option>
            <option value="cash">{isHi ? '100% नकद / पेंशनर DR' : '100% Cash / Pensioner'}</option>
          </select>
        </label>

        <div className="grid grid-cols-2 gap-1.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">GPF %</span>
            <input
              type="number"
              min={0}
              max={100}
              disabled={creditMode === 'cash'}
              value={creditMode === 'cash' ? 0 : gpfTransferPct}
              onChange={(e) => setGpfTransferPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs font-bold disabled:opacity-50"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">TDS %</span>
            <input
              type="number"
              min={0}
              max={30}
              value={tdsPct}
              onChange={(e) => setTdsPct(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs font-bold"
            />
          </label>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">
            {isHi ? `कुल आहरित DA (${drawnRate}%)` : `Total Drawn DA (${drawnRate}%)`}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
            <AnimatedNumber value={computed.totals.drawnDa} format={formatInr} />
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">
            {isHi ? `कुल देय DA (${dueRate}%)` : `Total Due DA (${dueRate}%)`}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
            <AnimatedNumber value={computed.totals.dueDa} format={formatInr} />
          </p>
        </div>
        <div className="rounded-xl border border-emerald-300/70 bg-emerald-50/70 p-3.5 dark:border-emerald-800/60 dark:bg-emerald-950/30">
          <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
            {isHi ? `कुल DA एरियर (+${diffPct}%)` : `Total DA Arrear (+${diffPct}%)`}
          </p>
          <p className="mt-1 font-mono-tabular text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            <AnimatedNumber value={computed.totals.diffDa} format={formatInr} prefix="+" />
          </p>
          <p className="mt-0.5 text-[10px] text-emerald-900/75 dark:text-emerald-200/75">
            {computed.periodLabel}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">
            {isHi ? 'GPF जमा / नकद भुगतान' : 'GPF Credit / Net Cash'}
          </p>
          <p className="mt-1 font-mono-tabular text-sm font-extrabold text-[var(--accent-primary)]">
            GPF: <AnimatedNumber value={computed.totals.gpfDeposit} format={formatInr} />
          </p>
          <p className="mt-0.5 font-mono-tabular text-xs font-bold text-[var(--accent-heritage)]">
            {isHi ? 'नकद:' : 'Cash:'} <AnimatedNumber value={computed.totals.netCash} format={formatInr} />
          </p>
        </div>
      </div>

      {/* Detailed Month-by-Month Breakdown Table */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2.5">
          <div>
            <h3 className="text-xs font-bold text-[var(--text-primary)] sm:text-sm">
              {isHi
                ? `माहवार DA एरियर गणना तालिका (${drawnRate}% → ${dueRate}% | +${diffPct}%)`
                : `Detailed Month-by-Month DA Arrear Breakdown Table (${drawnRate}% → ${dueRate}% | +${diffPct}%)`}
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              {isHi
                ? 'किसी भी माह के कार्यदिवस या मूल वेतन को सीधे तालिका में बदलकर HPL/EOL/पदोन्नति की सटीक गणना करें।'
                : 'Edit payable days or basic pay inline for any month to handle HPL/EOL, mid-month joining, or promotion.'}
            </p>
          </div>
          {hasOverrides && (
            <button
              type="button"
              onClick={() => setOverrides({})}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{isHi ? 'संपादन रीसेट' : 'Reset Edits'}</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[11px] font-bold text-[var(--text-secondary)]">
              <tr>
                <th className="border-b border-[var(--border-subtle)] px-3 py-2.5">{isHi ? 'माह' : 'Month'}</th>
                <th className="border-b border-[var(--border-subtle)] px-2 py-2.5 text-center">{isHi ? 'दिवस' : 'Days'}</th>
                <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-right">{isHi ? 'मूल वेतन (₹)' : 'Basic Pay (₹)'}</th>
                <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-right">
                  {isHi ? `आहरित DA (${drawnRate}%)` : `Drawn DA (${drawnRate}%)`}
                </th>
                <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-right">
                  {isHi ? `देय DA (${dueRate}%)` : `Due DA (${dueRate}%)`}
                </th>
                <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-right">
                  {isHi ? `DA अंतर (+${diffPct}%)` : `DA Diff (+${diffPct}%)`}
                </th>
                <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-right">{isHi ? 'GPF जमा' : 'GPF Credit'}</th>
                {tdsPct > 0 && (
                  <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-right">TDS</th>
                )}
                <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-right">{isHi ? 'नकद देय' : 'Net Cash'}</th>
                <th className="border-b border-[var(--border-subtle)] px-3 py-2.5 text-right">{isHi ? 'संचित योग' : 'Cumulative'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {computed.rows.map((r) => (
                <tr key={r.key} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="px-3 py-2 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                    <span>{r.monthLabel}</span>
                    {r.hasJulyIncrement && (
                      <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950/80 dark:text-amber-200">
                        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        {isHi ? 'जुलाई +3%' : 'Jul +3%'}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-1.5 text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-0.5 font-mono-tabular">
                      <input
                        type="number"
                        min={0}
                        max={r.totalDays}
                        value={r.days}
                        aria-label={`${r.monthLabel} payable days`}
                        onChange={(e) =>
                          updateOverride(r.key, {
                            days: Math.max(0, Math.min(r.totalDays, Number(e.target.value) || 0)),
                          })
                        }
                        className="h-7 w-11 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1 text-center font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
                      />
                      <span className="text-[10px] text-[var(--text-muted)]">/{r.totalDays}</span>
                    </div>
                  </td>
                  <td className="px-2.5 py-1.5 text-right whitespace-nowrap">
                    <input
                      type="number"
                      step={100}
                      min={0}
                      value={r.nominalBasic}
                      aria-label={`${r.monthLabel} basic pay`}
                      onChange={(e) =>
                        updateOverride(r.key, {
                          basicPay: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="h-7 w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
                    />
                    {r.days < r.totalDays && (
                      <div className="mt-0.5 font-mono-tabular text-[10px] text-[var(--text-muted)]">
                        Pro-rata: {formatInr(r.basicPay)}
                      </div>
                    )}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono-tabular text-[var(--text-secondary)]">
                    {formatInr(r.drawnDa)}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono-tabular text-[var(--text-primary)]">
                    {formatInr(r.dueDa)}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300">
                    +{formatInr(r.diffDa)}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono-tabular text-[var(--text-secondary)]">
                    {formatInr(r.gpfDeposit)}
                  </td>
                  {tdsPct > 0 && (
                    <td className="px-2.5 py-2 text-right font-mono-tabular text-rose-600 dark:text-rose-400">
                      {formatInr(r.tds)}
                    </td>
                  )}
                  <td className="px-2.5 py-2 text-right font-mono-tabular font-semibold text-[var(--accent-primary)]">
                    {formatInr(r.netCash)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono-tabular font-bold text-[var(--text-primary)]">
                    {formatInr(r.cumulativeArrear)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-[var(--accent-primary-soft)] font-bold text-[var(--text-primary)]">
              <tr>
                <td colSpan={3} className="border-t border-[var(--border-strong)] px-3 py-2.5">
                  {isHi ? `महायोग (${computed.rows.length} माह)` : `GRAND TOTAL (${computed.rows.length} Months)`}
                </td>
                <td className="border-t border-[var(--border-strong)] px-2.5 py-2.5 text-right font-mono-tabular">
                  <AnimatedNumber value={computed.totals.drawnDa} format={formatInr} />
                </td>
                <td className="border-t border-[var(--border-strong)] px-2.5 py-2.5 text-right font-mono-tabular">
                  <AnimatedNumber value={computed.totals.dueDa} format={formatInr} />
                </td>
                <td className="border-t border-[var(--border-strong)] px-2.5 py-2.5 text-right font-mono-tabular text-emerald-700 dark:text-emerald-300">
                  <AnimatedNumber value={computed.totals.diffDa} format={formatInr} prefix="+" />
                </td>
                <td className="border-t border-[var(--border-strong)] px-2.5 py-2.5 text-right font-mono-tabular">
                  <AnimatedNumber value={computed.totals.gpfDeposit} format={formatInr} />
                </td>
                {tdsPct > 0 && (
                  <td className="border-t border-[var(--border-strong)] px-2.5 py-2.5 text-right font-mono-tabular text-rose-600 dark:text-rose-400">
                    <AnimatedNumber value={computed.totals.tds} format={formatInr} />
                  </td>
                )}
                <td className="border-t border-[var(--border-strong)] px-2.5 py-2.5 text-right font-mono-tabular text-[var(--accent-primary)]">
                  <AnimatedNumber value={computed.totals.netCash} format={formatInr} />
                </td>
                <td className="border-t border-[var(--border-strong)] px-3 py-2.5 text-right font-mono-tabular">
                  <AnimatedNumber value={computed.totals.diffDa} format={formatInr} />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Amount in Words + Direct Export Actions */}
        <div className="flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 px-3.5 py-3 sm:flex-row sm:items-center">
          <div className="text-xs text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">
              {isHi ? 'कुल एरियर शब्दों में:' : 'Total Arrear in Words:'}
            </strong>{' '}
            <span>{amountWords}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportArrearPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-90 dark:text-slate-950"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'माहवार DA एरियर PDF' : 'DA Arrear Bill PDF'}</span>
            </button>

            <div className="inline-flex items-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <button
                type="button"
                onClick={handleExportRevisedSalarySlipPdf}
                className="inline-flex h-9 items-center gap-1.5 px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{isHi ? `${dueRate}% वेतन पर्ची PDF` : `${dueRate}% Salary Slip PDF`}</span>
              </button>
              <select
                value={hraPctForSlip}
                aria-label="HRA rate for salary slip"
                onChange={(e) => setHraPctForSlip(Number(e.target.value) as 10 | 20)}
                className="h-9 border-l border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 font-mono-tabular text-[11px] font-semibold text-[var(--text-secondary)]"
              >
                <option value={10}>HRA 10%</option>
                <option value={20}>HRA 20%</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <Download className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>.XLSX</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
