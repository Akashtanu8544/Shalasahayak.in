import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileDown, Printer, RotateCcw, X } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import { CALCULATORS } from '../data/portalsAndTools';
import type { CalculatorId, Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

interface CalculatorDrawerProps {
  activeCalculator: CalculatorId | null;
  lang: Language;
  onSelectCalculator: (id: CalculatorId) => void;
  onClose: () => void;
}

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatInr(amount: number): string {
  return `₹${INR_FORMATTER.format(Number.isFinite(amount) ? amount : 0)}`;
}

function clampNonNegative(val: string, max = 1000000): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, max);
}

function computeExactDiff(startISO: string, endISO: string) {
  const start = new Date(`${startISO}T00:00:00`);
  const end = new Date(`${endISO}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return null;
  }

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }
  return { years, months, days };
}

function computeRajasthanRetirementDate(dobISO: string): Date | null {
  const dob = new Date(`${dobISO}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;
  const retireYear = dob.getFullYear() + 60;
  const retireMonth = dob.getMonth();
  // Rajasthan Service Rules: if DOB is the 1st of a month, retire on last day of preceding month;
  // otherwise retire on last day of the same month at age 60.
  if (dob.getDate() === 1) {
    return new Date(retireYear, retireMonth, 0);
  }
  return new Date(retireYear, retireMonth + 1, 0);
}

export function CalculatorDrawer({
  activeCalculator,
  lang,
  onSelectCalculator,
  onClose,
}: CalculatorDrawerProps) {
  const copy = UI_COPY[lang];
  const [copied, setCopied] = useState(false);

  // 1. MDM State
  const [primaryStudents, setPrimaryStudents] = useState('65');
  const [upperPrimaryStudents, setUpperPrimaryStudents] = useState('48');
  const [workingDays, setWorkingDays] = useState('22');

  // 2. Salary State
  const [basicPay, setBasicPay] = useState('44300');
  const [daPercent, setDaPercent] = useState('55');
  const [hraPercent, setHraPercent] = useState<9 | 18>(9);
  const [gpfDeduction, setGpfDeduction] = useState('4500');
  const [siDeduction, setSiDeduction] = useState('2200');
  const [rghsDeduction, setRghsDeduction] = useState('658');

  // 3. Age & Retirement State
  const [dob, setDob] = useState('1986-07-15');
  const [asOfDate, setAsOfDate] = useState('2026-12-01');

  // 4. Exam Grade State
  const [maxMarks, setMaxMarks] = useState('600');
  const [obtainedMarks, setObtainedMarks] = useState('468');

  useEffect(() => {
    if (!activeCalculator) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeCalculator, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [activeCalculator]);

  // Derived MDM calculations
  const mdmCalc = useMemo(() => {
    const pCount = clampNonNegative(primaryStudents, 10000);
    const upCount = clampNonNegative(upperPrimaryStudents, 10000);
    const days = clampNonNegative(workingDays, 31);

    const pStudentDays = pCount * days;
    const upStudentDays = upCount * days;

    const pCost = pStudentDays * 6.78;
    const upCost = upStudentDays * 10.17;
    const totalCost = pCost + upCost;

    const centreShare = totalCost * 0.6;
    const stateShare = totalCost * 0.4;

    const pGrainKg = (pStudentDays * 100) / 1000;
    const upGrainKg = (upStudentDays * 150) / 1000;
    const totalGrainKg = pGrainKg + upGrainKg;

    return {
      pStudentDays,
      upStudentDays,
      pCost,
      upCost,
      totalCost,
      centreShare,
      stateShare,
      pGrainKg,
      upGrainKg,
      totalGrainKg,
    };
  }, [primaryStudents, upperPrimaryStudents, workingDays]);

  // Derived Salary calculations
  const salaryCalc = useMemo(() => {
    const basic = clampNonNegative(basicPay, 300000);
    const daRate = clampNonNegative(daPercent, 150);
    const daAmt = Math.round((basic * daRate) / 100);
    const hraAmt = Math.round((basic * hraPercent) / 100);
    const gross = basic + daAmt + hraAmt;
    const deductions =
      clampNonNegative(gpfDeduction, 150000) +
      clampNonNegative(siDeduction, 50000) +
      clampNonNegative(rghsDeduction, 10000);
    const net = Math.max(0, gross - deductions);

    return { basic, daAmt, hraAmt, gross, deductions, net };
  }, [basicPay, daPercent, hraPercent, gpfDeduction, siDeduction, rghsDeduction]);

  // Derived Age & Retirement calculations
  const ageCalc = useMemo(() => {
    const exactAge = computeExactDiff(dob, asOfDate);
    const retireDate = computeRajasthanRetirementDate(dob);
    const retireISO = retireDate
      ? `${retireDate.getFullYear()}-${String(retireDate.getMonth() + 1).padStart(2, '0')}-${String(
          retireDate.getDate()
        ).padStart(2, '0')}`
      : null;
    const remaining = retireISO ? computeExactDiff(asOfDate, retireISO) : null;

    const formattedRetireDate = retireDate
      ? new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        }).format(retireDate)
      : '—';

    return { exactAge, formattedRetireDate, remaining };
  }, [dob, asOfDate, lang]);

  // Derived Exam calculations
  const examCalc = useMemo(() => {
    const max = Math.max(1, clampNonNegative(maxMarks, 10000));
    const obt = Math.min(max, clampNonNegative(obtainedMarks, max));
    const pct = (obt / max) * 100;

    let grade = 'D';
    if (pct >= 91) grade = 'A+';
    else if (pct >= 76) grade = 'A';
    else if (pct >= 61) grade = 'B';
    else if (pct >= 41) grade = 'C';

    let division = { en: 'Needs Improvement', hi: 'पुनः प्रयास आवश्यक' };
    if (pct >= 60) division = { en: 'First Division', hi: 'प्रथम श्रेणी' };
    else if (pct >= 48) division = { en: 'Second Division', hi: 'द्वितीय श्रेणी' };
    else if (pct >= 36) division = { en: 'Third Division', hi: 'तृतीय श्रेणी' };

    return { max, obt, pct, grade, division };
  }, [maxMarks, obtainedMarks]);

  if (!activeCalculator) return null;

  const activeMeta = CALCULATORS.find((c) => c.id === activeCalculator) ?? CALCULATORS[0];

  const handleReset = () => {
    if (activeCalculator === 'mdm') {
      setPrimaryStudents('65');
      setUpperPrimaryStudents('48');
      setWorkingDays('22');
    } else if (activeCalculator === 'salary') {
      setBasicPay('44300');
      setDaPercent('55');
      setHraPercent(9);
      setGpfDeduction('4500');
      setSiDeduction('2200');
      setRghsDeduction('658');
    } else if (activeCalculator === 'age-retirement') {
      setDob('1986-07-15');
      setAsOfDate('2026-12-01');
    } else if (activeCalculator === 'exam-grade') {
      setMaxMarks('600');
      setObtainedMarks('468');
    }
  };

  const handleCopySummary = async () => {
    let text = '';
    if (activeCalculator === 'mdm') {
      text =
        lang === 'hi'
          ? `पीएम पोषण (MDM) सारांश (${workingDays} कार्यदिवस)\nप्राथमिक (${primaryStudents} छात्र): ${formatInr(mdmCalc.pCost)} | खाद्यान्न: ${mdmCalc.pGrainKg.toFixed(2)} किग्रा\nउच्च प्राथमिक (${upperPrimaryStudents} छात्र): ${formatInr(mdmCalc.upCost)} | खाद्यान्न: ${mdmCalc.upGrainKg.toFixed(2)} किग्रा\nकुल कन्वर्जन राशि: ${formatInr(mdmCalc.totalCost)} (केंद्र 60%: ${formatInr(mdmCalc.centreShare)}, राज्य 40%: ${formatInr(mdmCalc.stateShare)})\nकुल खाद्यान्न: ${mdmCalc.totalGrainKg.toFixed(2)} किग्रा`
          : `PM POSHAN (MDM) Summary (${workingDays} working days)\nPrimary (${primaryStudents} students): ${formatInr(mdmCalc.pCost)} | Grain: ${mdmCalc.pGrainKg.toFixed(2)} kg\nUpper Primary (${upperPrimaryStudents} students): ${formatInr(mdmCalc.upCost)} | Grain: ${mdmCalc.upGrainKg.toFixed(2)} kg\nTotal Cooking Cost: ${formatInr(mdmCalc.totalCost)} (Centre 60%: ${formatInr(mdmCalc.centreShare)}, State 40%: ${formatInr(mdmCalc.stateShare)})\nTotal Foodgrain: ${mdmCalc.totalGrainKg.toFixed(2)} kg`;
    } else if (activeCalculator === 'salary') {
      text =
        lang === 'hi'
          ? `राजस्थान वेतन अनुमान\nमूल वेतन: ${formatInr(salaryCalc.basic)} | डीए (${daPercent}%): ${formatInr(salaryCalc.daAmt)} | एचआरए (${hraPercent}%): ${formatInr(salaryCalc.hraAmt)}\nसकल वेतन: ${formatInr(salaryCalc.gross)} | कुल कटौती: ${formatInr(salaryCalc.deductions)}\nअनुमानित शुद्ध वेतन: ${formatInr(salaryCalc.net)}`
          : `Rajasthan Salary Estimate\nBasic: ${formatInr(salaryCalc.basic)} | DA (${daPercent}%): ${formatInr(salaryCalc.daAmt)} | HRA (${hraPercent}%): ${formatInr(salaryCalc.hraAmt)}\nGross Pay: ${formatInr(salaryCalc.gross)} | Deductions: ${formatInr(salaryCalc.deductions)}\nEstimated Net Pay: ${formatInr(salaryCalc.net)}`;
    } else if (activeCalculator === 'age-retirement') {
      const ageStr = ageCalc.exactAge
        ? `${ageCalc.exactAge.years}y ${ageCalc.exactAge.months}m ${ageCalc.exactAge.days}d`
        : '—';
      text =
        lang === 'hi'
          ? `आयु व सेवानिवृत्ति गणना\nजन्मतिथि: ${dob} | संदर्भ तिथि: ${asOfDate}\nसटीक आयु: ${ageStr}\n60 वर्ष सेवानिवृत्ति तिथि (RSR): ${ageCalc.formattedRetireDate}`
          : `Age & Retirement Summary\nDOB: ${dob} | As of: ${asOfDate}\nExact Age: ${ageStr}\n60-Year Retirement Date (RSR): ${ageCalc.formattedRetireDate}`;
    } else {
      text =
        lang === 'hi'
          ? `परीक्षा परिणाम गणना\nप्राप्तांक: ${examCalc.obt} / ${examCalc.max}\nप्रतिशत: ${examCalc.pct.toFixed(2)}% | ग्रेड: ${examCalc.grade} | श्रेणी: ${examCalc.division.hi}`
          : `Exam Result Calculation\nMarks: ${examCalc.obt} / ${examCalc.max}\nPercentage: ${examCalc.pct.toFixed(2)}% | Grade: ${examCalc.grade} | Division: ${examCalc.division.en}`;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const buildPdfData = () => {
    if (activeCalculator === 'mdm') {
      return {
        title: 'PM POSHAN (MDM) Monthly Cost & Foodgrain Report',
        subtitle: `Working Days: ${workingDays} | Revised Rates Rs.6.78 (Primary) & Rs.10.17 (Upper Primary)`,
        columns: ['Category', 'Students', 'Student-Days', 'Cooking Cost (Rs.)', 'Foodgrain (kg)'],
        rows: [
          ['Primary (Balvatika - V)', primaryStudents, mdmCalc.pStudentDays, mdmCalc.pCost.toFixed(2), mdmCalc.pGrainKg.toFixed(2)],
          ['Upper Primary (VI - VIII)', upperPrimaryStudents, mdmCalc.upStudentDays, mdmCalc.upCost.toFixed(2), mdmCalc.upGrainKg.toFixed(2)],
          ['Centre Share (60%)', '—', '—', mdmCalc.centreShare.toFixed(2), '100% Central'],
          ['State Share (40%)', '—', '—', mdmCalc.stateShare.toFixed(2), '—'],
        ],
        summaryRow: ['GRAND TOTAL', Number(primaryStudents) + Number(upperPrimaryStudents), mdmCalc.pStudentDays + mdmCalc.upStudentDays, mdmCalc.totalCost.toFixed(2), mdmCalc.totalGrainKg.toFixed(2)],
        fileName: 'mdm-pm-poshan-report.pdf',
      };
    }

    if (activeCalculator === 'salary') {
      return {
        title: 'Rajasthan 7th Pay Salary Estimate Slip',
        subtitle: `Basic Pay: Rs.${salaryCalc.basic.toLocaleString('en-IN')} | DA: ${daPercent}% | HRA: ${hraPercent}%`,
        columns: ['Salary Component', 'Type', 'Monthly Amount (Rs.)'],
        rows: [
          ['Basic Pay', 'Earning', salaryCalc.basic.toLocaleString('en-IN')],
          [`Dearness Allowance (${daPercent}%)`, 'Earning', salaryCalc.daAmt.toLocaleString('en-IN')],
          [`House Rent Allowance (${hraPercent}%)`, 'Earning', salaryCalc.hraAmt.toLocaleString('en-IN')],
          ['Gross Monthly Salary', 'Subtotal', salaryCalc.gross.toLocaleString('en-IN')],
          ['GPF / NPS', 'Deduction', `-${Number(gpfDeduction || 0).toLocaleString('en-IN')}`],
          ['State Insurance (SI)', 'Deduction', `-${Number(siDeduction || 0).toLocaleString('en-IN')}`],
          ['RGHS', 'Deduction', `-${Number(rghsDeduction || 0).toLocaleString('en-IN')}`],
        ],
        summaryRow: ['ESTIMATED NET TAKE-HOME PAY', 'Net', `Rs. ${salaryCalc.net.toLocaleString('en-IN')}`],
        fileName: 'rajasthan-salary-estimate.pdf',
      };
    }

    if (activeCalculator === 'age-retirement') {
      const ageStr = ageCalc.exactAge
        ? `${ageCalc.exactAge.years} Years, ${ageCalc.exactAge.months} Months, ${ageCalc.exactAge.days} Days`
        : '—';
      const remStr = ageCalc.remaining
        ? `${ageCalc.remaining.years} Years, ${ageCalc.remaining.months} Months, ${ageCalc.remaining.days} Days`
        : '—';
      return {
        title: 'Service Age & 60-Year Retirement Verification Slip',
        subtitle: 'Calculated under Rajasthan Service Rules (RSR) Superannuation Norms',
        columns: ['Particular', 'Calculated Value'],
        rows: [
          ['Date of Birth', dob],
          ['Reference / Cutoff Date', asOfDate],
          ['Exact Completed Age', ageStr],
          ['60-Year Retirement Date (RSR)', ageCalc.formattedRetireDate],
          ['Remaining Service Period', remStr],
        ],
        fileName: 'age-retirement-verification.pdf',
      };
    }

    return {
      title: 'School Exam Percentage, Division & CCE Grade Slip',
      subtitle: 'Rajasthan Board / School Result Verification Sheet',
      columns: ['Metric', 'Result'],
      rows: [
        ['Maximum Marks', examCalc.max],
        ['Obtained Marks', examCalc.obt],
        ['Exact Percentage', `${examCalc.pct.toFixed(2)}%`],
        ['CCE Grade', examCalc.grade],
        ['Division', examCalc.division.en],
      ],
      fileName: 'exam-grade-verification.pdf',
    };
  };

  const handleExportPdf = () => {
    const data = buildPdfData();
    exportTablePdf({
      ...data,
      notes: [activeMeta.ruleReference.en],
      signatures: ['Prepared By', 'Headmaster / Principal'],
      orientation: 'portrait',
    });
  };

  const handlePrintSheet = () => {
    const data = buildPdfData();
    printBilingualPdfSheet({
      ...data,
      notes: [activeMeta.ruleReference[lang]],
      signatures: lang === 'hi' ? ['तैयारकर्ता', 'संस्थाप्रधान'] : ['Prepared By', 'Principal'],
      orientation: 'portrait',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="calculator-drawer-heading"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium text-[var(--accent-heritage)]">
              {copy.calculatorDrawerTitle}
            </p>
            <h2
              id="calculator-drawer-heading"
              className="mt-0.5 text-base font-semibold text-[var(--text-primary)] sm:text-lg"
            >
              {activeMeta.name[lang]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Calculator Switcher Tabs */}
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-2.5 sm:px-6">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {CALCULATORS.map((calc) => {
              const isSelected = calc.id === activeCalculator;
              return (
                <button
                  key={calc.id}
                  type="button"
                  onClick={() => onSelectCalculator(calc.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {calc.shortName[lang]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Calculator Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {activeCalculator === 'mdm' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'प्राथमिक छात्र (बालवाटिका–5)' : 'Primary Students (Balvatika–V)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={primaryStudents}
                    onChange={(e) => setPrimaryStudents(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'उच्च प्राथमिक छात्र (कक्षा 6–8)' : 'Upper Primary Students (VI–VIII)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={upperPrimaryStudents}
                    onChange={(e) => setUpperPrimaryStudents(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'मासिक कार्यदिवस (1–31)' : 'Working Days (1–31)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={31}
                    value={workingDays}
                    onChange={(e) => setWorkingDays(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'hi' ? 'कुल कन्वर्जन राशि' : 'Total Cooking Cost'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xl font-semibold text-[var(--accent-primary)]">
                      {formatInr(mdmCalc.totalCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'hi' ? 'कुल खाद्यान्न (गेहूँ/चावल)' : 'Total Foodgrain'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xl font-semibold text-[var(--text-primary)]">
                      {mdmCalc.totalGrainKg.toFixed(2)} {lang === 'hi' ? 'किग्रा' : 'kg'}
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'hi' ? 'केंद्र (60%) / राज्य (40%)' : 'Centre (60%) / State (40%)'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
                      {formatInr(mdmCalc.centreShare)} / {formatInr(mdmCalc.stateShare)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 p-4 text-sm sm:grid-cols-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {lang === 'hi' ? 'प्राथमिक राशि (₹6.78)' : 'Primary Cost (₹6.78)'}
                    </span>
                    <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                      {formatInr(mdmCalc.pCost)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {lang === 'hi' ? 'प्राथमिक खाद्यान्न (100g)' : 'Primary Grain (100g)'}
                    </span>
                    <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                      {mdmCalc.pGrainKg.toFixed(2)} {lang === 'hi' ? 'किग्रा' : 'kg'}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {lang === 'hi' ? 'उच्च प्राथमिक राशि (₹10.17)' : 'Upper Primary Cost (₹10.17)'}
                    </span>
                    <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                      {formatInr(mdmCalc.upCost)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {lang === 'hi' ? 'उच्च प्राथमिक खाद्यान्न (150g)' : 'Upper Primary Grain (150g)'}
                    </span>
                    <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                      {mdmCalc.upGrainKg.toFixed(2)} {lang === 'hi' ? 'किग्रा' : 'kg'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeCalculator === 'salary' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'मूल वेतन (Basic Pay ₹)' : 'Basic Pay (₹)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={basicPay}
                    onChange={(e) => setBasicPay(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'महंगाई भत्ता (DA %)' : 'Dearness Allowance (DA %)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={150}
                    value={daPercent}
                    onChange={(e) => setDaPercent(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <div>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'मकान किराया भत्ता (HRA)' : 'HRA Slab'}
                  </span>
                  <div className="mt-1.5 grid h-10 grid-cols-2 gap-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
                    {([9, 18] as const).map((slab) => (
                      <button
                        key={slab}
                        type="button"
                        onClick={() => setHraPercent(slab)}
                        className={`rounded text-xs font-semibold font-mono-tabular transition-colors ${
                          hraPercent === slab
                            ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {slab}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'जीपीएफ / एनपीएस कटौती (₹)' : 'GPF / NPS Deduction (₹)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={gpfDeduction}
                    onChange={(e) => setGpfDeduction(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'राज्य बीमा (SI ₹)' : 'State Insurance (SI ₹)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={siDeduction}
                    onChange={(e) => setSiDeduction(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'आरजीएचएस (RGHS ₹)' : 'RGHS Deduction (₹)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={rghsDeduction}
                    onChange={(e) => setRghsDeduction(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'hi' ? 'अनुमानित शुद्ध वेतन' : 'Estimated Net Pay'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xl font-semibold text-[var(--accent-primary)]">
                      {formatInr(salaryCalc.net)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'hi' ? 'सकल मासिक वेतन' : 'Gross Monthly Pay'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xl font-semibold text-[var(--text-primary)]">
                      {formatInr(salaryCalc.gross)}
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'hi' ? 'कुल कटौती' : 'Total Deductions'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-base font-medium text-[var(--accent-heritage)]">
                      − {formatInr(salaryCalc.deductions)}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 p-4 text-sm sm:grid-cols-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {lang === 'hi' ? `महंगाई भत्ता (${daPercent}%)` : `DA (${daPercent}%)`}
                    </span>
                    <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                      {formatInr(salaryCalc.daAmt)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {lang === 'hi' ? `मकान किराया भत्ता (${hraPercent}%)` : `HRA (${hraPercent}%)`}
                    </span>
                    <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                      {formatInr(salaryCalc.hraAmt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeCalculator === 'age-retirement' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'जन्मतिथि (Date of Birth)' : 'Date of Birth'}
                  </span>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'आयु गणना की संदर्भ तिथि' : 'Calculate Age As Of Date'}
                  </span>
                  <input
                    type="date"
                    value={asOfDate}
                    onChange={(e) => setAsOfDate(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'hi' ? 'संदर्भ तिथि पर सटीक आयु' : 'Exact Age on Reference Date'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
                      {ageCalc.exactAge
                        ? lang === 'hi'
                          ? `${ageCalc.exactAge.years} वर्ष, ${ageCalc.exactAge.months} माह, ${ageCalc.exactAge.days} दिन`
                          : `${ageCalc.exactAge.years} yrs, ${ageCalc.exactAge.months} mos, ${ageCalc.exactAge.days} days`
                        : lang === 'hi'
                          ? 'मान्य तिथि चुनें'
                          : 'Select valid dates'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'hi' ? '60 वर्ष सेवानिवृत्ति तिथि (RSR)' : '60-Year Retirement Date (RSR)'}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[var(--accent-primary)]">
                      {ageCalc.formattedRetireDate}
                    </p>
                  </div>
                </div>

                {ageCalc.remaining && (
                  <div className="flex items-baseline justify-between gap-2 p-4 text-sm">
                    <span className="text-[var(--text-secondary)]">
                      {lang === 'hi' ? 'शेष सेवा अवधि (संदर्भ तिथि से)' : 'Remaining Service (from reference date)'}
                    </span>
                    <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                      {lang === 'hi'
                        ? `${ageCalc.remaining.years} वर्ष, ${ageCalc.remaining.months} माह, ${ageCalc.remaining.days} दिन`
                        : `${ageCalc.remaining.years} yrs, ${ageCalc.remaining.months} mos, ${ageCalc.remaining.days} days`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeCalculator === 'exam-grade' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'पूर्णांक (Maximum Marks)' : 'Maximum Marks'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'प्राप्तांक (Obtained Marks)' : 'Obtained Marks'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={Number(maxMarks) || 10000}
                    value={obtainedMarks}
                    onChange={(e) => setObtainedMarks(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[var(--text-muted)]">
                  {lang === 'hi' ? 'त्वरित पूर्णांक:' : 'Quick max marks:'}
                </span>
                {['100', '200', '500', '600'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMaxMarks(preset)}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tabular text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {lang === 'hi' ? 'प्रतिशत' : 'Percentage'}
                  </p>
                  <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--accent-primary)]">
                    {examCalc.pct.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {lang === 'hi' ? 'सीसीई ग्रेड' : 'CCE Grade'}
                  </p>
                  <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--accent-heritage)]">
                    {examCalc.grade}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {lang === 'hi' ? 'बोर्ड श्रेणी' : 'Division'}
                  </p>
                  <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                    {examCalc.division[lang]}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Basis / Rule Reference Note */}
          <p className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-xs leading-relaxed text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--text-secondary)]">{copy.ruleNoteLabel}:</span>{' '}
            {activeMeta.ruleReference[lang]}
          </p>
        </div>

        {/* Drawer Footer Actions — Icon-First with PDF Export */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              title={copy.resetInputs}
              aria-label={copy.resetInputs}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              title={copied ? copy.copiedSummary : copy.copySummary}
              aria-label={copy.copySummary}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              <span className="hidden sm:inline">{copied ? copy.copiedSummary : copy.copySummary}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintSheet}
              title="Print / Hindi PDF"
              aria-label="Print Report"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-primary-hover)] dark:text-slate-950"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
