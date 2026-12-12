import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Database,
  FileDown,
  FileSpreadsheet,
  FileText,
  Pin,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import {
  calculateSuggestedFixationPay,
  getGpfMinimumSlab,
  getNextIncrementPay,
  getPayLevelInfo,
  getRajasthanDaRate,
  getRghsSlab,
  getSiStandardSlab,
  RAJASTHAN_PAY_MATRIX,
} from '../data/rajasthanPayMatrix';
import type { Language } from '../types/portal';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import {
  exportFormattedPayFixationSheetPdf,
  exportFormattedSalarySlipPdf,
} from '../utils/salaryAndFixationPdf';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { StepWizardBar, StepWizardNavFooter, type WizardStepItem } from './ui/StepWizard';

const FIX_STEPS: WizardStepItem[] = [
  { id: 'employee', label: { hi: 'कार्मिक व अवधि', en: 'Employee & Window' }, shortLabel: { hi: 'कार्मिक व अवधि', en: 'Employee' } },
  { id: 'pay', label: { hi: 'आहरित बनाम देय वेतन', en: 'Drawn vs Due Pay' }, shortLabel: { hi: 'वेतन विवरण', en: 'Pay Details' } },
  { id: 'preview', label: { hi: 'एरियर प्रीव्यू एवं PDF', en: 'Arrear Preview & PDF' }, shortLabel: { hi: 'एरियर प्रीव्यू', en: 'Preview & PDF' } },
];

interface FixationArrearCalculatorProps {
  lang: Language;
  onBack: () => void;
}

type FixationReason = 'probation' | 'acp' | 'promotion' | 'revision';

interface ArrearMonthRow {
  monthLabel: string;
  days: number;
  totalDays: number;
  daPct: number;
  drawnBasic: number;
  drawnDa: number;
  drawnHra: number;
  drawnTotal: number;
  dueBasic: number;
  dueDa: number;
  dueHra: number;
  dueTotal: number;
  diffBasic: number;
  diffDa: number;
  diffHra: number;
  grossDiff: number;
  gpfNps: number;
  tds: number;
  netCash: number;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatInrWhole(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function FixationArrearCalculator({ lang, onBack }: FixationArrearCalculatorProps) {
  const { employees: dbEmployees, schoolProfile } = useSchoolData();
  const { isPinned, togglePin } = useUserPrefs();
  const pinned = isPinned('ws:fixation');
  const [step, setStep] = useState(0);
  const [empName, setEmpName] = useState('Sh. Mukesh Kumar Sharma');
  const [empId, setEmpId] = useState('RJJAI2022114508');
  const [designation, setDesignation] = useState('Teacher Grade III (L-10)');
  const [schoolName, setSchoolName] = useState(
    schoolProfile.schoolName || 'Govt. Sr. Sec. School, Jaipur'
  );

  const handleSelectDbEmployee = (id: string) => {
    const emp = dbEmployees.find((e) => e.id === id);
    if (!emp) return;
    // STRICT BLANK-FIELD RULE: copy exact available values; missing values stay blank
    setEmpName(emp.name);
    setEmpId(emp.empId);
    setDesignation(emp.post);
    setSchoolName(emp.school || schoolProfile.schoolName);
    if (emp.payLevel && RAJASTHAN_PAY_MATRIX.some((m) => m.level === emp.payLevel)) {
      setOldLevel(emp.payLevel);
      setNewLevel(emp.payLevel);
    }
    setOldBasic(emp.basicPay);
  };

  const [reason, setReason] = useState<FixationReason>('probation');
  const [fixationDate, setFixationDate] = useState('2024-07-15');
  const [endDate, setEndDate] = useState('2026-06-30');

  const [isProbationDrawn, setIsProbationDrawn] = useState(true);
  const [oldLevel, setOldLevel] = useState('L-10');
  const [oldBasic, setOldBasic] = useState('23700');
  const [oldHra, setOldHra] = useState<0 | 9 | 18>(0);

  const [newLevel, setNewLevel] = useState('L-10');
  const [newBasic, setNewBasic] = useState('33800');
  const [newHra, setNewHra] = useState<9 | 18>(9);

  const [autoJulyIncrement, setAutoJulyIncrement] = useState(true);
  const [deductGpf10Pct, setDeductGpf10Pct] = useState(true);
  const [tdsPercent, setTdsPercent] = useState('0');

  const handleReasonChange = (nextReason: FixationReason) => {
    setReason(nextReason);
    if (nextReason === 'probation') {
      const info = getPayLevelInfo(newLevel);
      setIsProbationDrawn(true);
      setOldLevel(newLevel);
      setOldBasic(String(info.probationFixedPay));
      setOldHra(0);
      setNewBasic(String(info.cells[0]));
    } else {
      setIsProbationDrawn(false);
      setOldHra(9);
      const suggested = calculateSuggestedFixationPay(
        oldLevel,
        Number(oldBasic) || 33800,
        newLevel,
        nextReason
      );
      setNewBasic(String(suggested));
    }
  };

  const handleAutoSuggestPay = () => {
    const suggested = calculateSuggestedFixationPay(
      oldLevel,
      Number(oldBasic) || 33800,
      newLevel,
      reason
    );
    setNewBasic(String(suggested));
  };

  const handleReset = () => {
    setReason('probation');
    setFixationDate('2024-07-15');
    setEndDate('2026-06-30');
    setIsProbationDrawn(true);
    setOldLevel('L-10');
    setOldBasic('23700');
    setOldHra(0);
    setNewLevel('L-10');
    setNewBasic('33800');
    setNewHra(9);
    setAutoJulyIncrement(true);
    setDeductGpf10Pct(true);
    setTdsPercent('0');
  };

  const arrearData = useMemo(() => {
    const start = new Date(`${fixationDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return {
        rows: [] as ArrearMonthRow[],
        totals: {
          drawnTotal: 0,
          dueTotal: 0,
          diffBasic: 0,
          diffDa: 0,
          diffHra: 0,
          grossDiff: 0,
          gpfNps: 0,
          tds: 0,
          netCash: 0,
        },
      };
    }

    const rows: ArrearMonthRow[] = [];
    let curYear = start.getFullYear();
    let curMonth = start.getMonth() + 1; // 1..12
    const endYear = end.getFullYear();
    const endMonth = end.getMonth() + 1;

    let runningOldBasic = Math.max(0, Number(oldBasic) || 0);
    let runningNewBasic = Math.max(0, Number(newBasic) || 0);
    const tdsRate = Math.min(35, Math.max(0, Number(tdsPercent) || 0));

    let guard = 0;
    while ((curYear < endYear || (curYear === endYear && curMonth <= endMonth)) && guard < 120) {
      guard += 1;
      const totalDaysInMonth = new Date(curYear, curMonth, 0).getDate();
      const firstDay = curYear === start.getFullYear() && curMonth === start.getMonth() + 1 ? start.getDate() : 1;
      const lastDay = curYear === endYear && curMonth === endMonth ? end.getDate() : totalDaysInMonth;
      const activeDays = Math.max(0, lastDay - firstDay + 1);
      const ratio = activeDays / totalDaysInMonth;

      // Apply 1st July Rajasthan Annual Increment after at least 6 months from fixation date
      const monthsSinceStart = (curYear - start.getFullYear()) * 12 + (curMonth - (start.getMonth() + 1));
      if (autoJulyIncrement && curMonth === 7 && monthsSinceStart >= 6) {
        if (!isProbationDrawn) {
          runningOldBasic = getNextIncrementPay(oldLevel, runningOldBasic).nextBasic;
        }
        runningNewBasic = getNextIncrementPay(newLevel, runningNewBasic).nextBasic;
      }

      const daPct = getRajasthanDaRate(curYear, curMonth);

      const drawnBasic = Math.round(runningOldBasic * ratio);
      const drawnDa = isProbationDrawn ? 0 : Math.round((drawnBasic * daPct) / 100);
      const drawnHra = isProbationDrawn ? 0 : Math.round((drawnBasic * oldHra) / 100);
      const drawnTotal = drawnBasic + drawnDa + drawnHra;

      const dueBasic = Math.round(runningNewBasic * ratio);
      const dueDa = Math.round((dueBasic * daPct) / 100);
      const dueHra = Math.round((dueBasic * newHra) / 100);
      const dueTotal = dueBasic + dueDa + dueHra;

      const diffBasic = dueBasic - drawnBasic;
      const diffDa = dueDa - drawnDa;
      const diffHra = dueHra - drawnHra;
      const grossDiff = dueTotal - drawnTotal;

      const gpfNps = deductGpf10Pct && grossDiff > 0 ? Math.round((diffBasic + diffDa) * 0.1) : 0;
      const tds = grossDiff > 0 && tdsRate > 0 ? Math.round((grossDiff * tdsRate) / 100) : 0;
      const netCash = Math.max(0, grossDiff - gpfNps - tds);

      rows.push({
        monthLabel: `${MONTH_NAMES[curMonth - 1]} ${curYear}`,
        days: activeDays,
        totalDays: totalDaysInMonth,
        daPct,
        drawnBasic,
        drawnDa,
        drawnHra,
        drawnTotal,
        dueBasic,
        dueDa,
        dueHra,
        dueTotal,
        diffBasic,
        diffDa,
        diffHra,
        grossDiff,
        gpfNps,
        tds,
        netCash,
      });

      curMonth += 1;
      if (curMonth > 12) {
        curMonth = 1;
        curYear += 1;
      }
    }

    const totals = rows.reduce(
      (acc, r) => ({
        drawnTotal: acc.drawnTotal + r.drawnTotal,
        dueTotal: acc.dueTotal + r.dueTotal,
        diffBasic: acc.diffBasic + r.diffBasic,
        diffDa: acc.diffDa + r.diffDa,
        diffHra: acc.diffHra + r.diffHra,
        grossDiff: acc.grossDiff + r.grossDiff,
        gpfNps: acc.gpfNps + r.gpfNps,
        tds: acc.tds + r.tds,
        netCash: acc.netCash + r.netCash,
      }),
      {
        drawnTotal: 0,
        dueTotal: 0,
        diffBasic: 0,
        diffDa: 0,
        diffHra: 0,
        grossDiff: 0,
        gpfNps: 0,
        tds: 0,
        netCash: 0,
      }
    );

    return { rows, totals };
  }, [
    fixationDate,
    endDate,
    oldBasic,
    newBasic,
    oldLevel,
    newLevel,
    oldHra,
    newHra,
    isProbationDrawn,
    autoJulyIncrement,
    deductGpf10Pct,
    tdsPercent,
  ]);

  const pdfColumns = [
    'Month',
    'Days',
    'DA%',
    'Drawn Basic',
    'Drawn DA',
    'Drawn HRA',
    'Drawn Total',
    'Due Basic',
    'Due DA',
    'Due HRA',
    'Due Total',
    'Gross Arrear',
    'GPF/NPS',
    'Net Cash',
  ];

  const pdfRows = arrearData.rows.map((r) => [
    r.monthLabel,
    `${r.days}/${r.totalDays}`,
    `${r.daPct}%`,
    r.drawnBasic.toLocaleString('en-IN'),
    r.drawnDa.toLocaleString('en-IN'),
    r.drawnHra.toLocaleString('en-IN'),
    r.drawnTotal.toLocaleString('en-IN'),
    r.dueBasic.toLocaleString('en-IN'),
    r.dueDa.toLocaleString('en-IN'),
    r.dueHra.toLocaleString('en-IN'),
    r.dueTotal.toLocaleString('en-IN'),
    r.grossDiff.toLocaleString('en-IN'),
    r.gpfNps.toLocaleString('en-IN'),
    r.netCash.toLocaleString('en-IN'),
  ]);

  const pdfSummary = [
    'GRAND TOTAL',
    `${arrearData.rows.length}m`,
    '',
    '',
    '',
    '',
    arrearData.totals.drawnTotal.toLocaleString('en-IN'),
    '',
    '',
    '',
    arrearData.totals.dueTotal.toLocaleString('en-IN'),
    arrearData.totals.grossDiff.toLocaleString('en-IN'),
    arrearData.totals.gpfNps.toLocaleString('en-IN'),
    arrearData.totals.netCash.toLocaleString('en-IN'),
  ];

  const handleExportPdf = () => {
    exportTablePdf({
      title: 'Due & Drawn Salary Fixation Arrear Statement',
      subtitle: `${schoolName} | Fixation Effective From ${fixationDate} to ${endDate}`,
      metaRows: [
        { label: 'Employee Name', value: empName },
        { label: 'Employee ID', value: empId },
        { label: 'Designation', value: designation },
        { label: 'Fixation Basis', value: reason.toUpperCase() },
        { label: 'Old -> New Pay', value: `${oldLevel} (Rs.${oldBasic}) -> ${newLevel} (Rs.${newBasic})` },
        { label: 'Net Payable Arrear', value: `Rs. ${arrearData.totals.netCash.toLocaleString('en-IN')}` },
      ],
      columns: pdfColumns,
      rows: pdfRows,
      summaryRow: pdfSummary,
      notes: [
        'Computed with historical Rajasthan Govt 7th CPC DA% rates, pro-rata partial month days, and automatic 1st July pay matrix increments.',
        'Verify entries against official fixation order & service book prior to IFMS 3.0 / PayManager arrear bill submission.',
      ],
      signatures: ['Employee Signature', 'Accountant / Clerk', 'DDO / Principal / PEEO'],
      orientation: 'landscape',
      fileName: `fixation-arrear-sheet-${empId || 'employee'}.pdf`,
    });
  };

  const handleExportFixationSheetPdf = () => {
    const reasonMap: Record<FixationReason, string> = {
      probation: lang === 'hi' ? 'परिवीक्षा पूर्ण (2 वर्ष स्थायीकरण)' : 'Probation Completion (2 Years Confirmation)',
      acp: lang === 'hi' ? 'एसीपी / एमएसीपी (9/18/27 वर्ष)' : 'ACP / MACP Upgradation (9/18/27 Yrs)',
      promotion: lang === 'hi' ? 'पदोन्नति वेतन निर्धारण (DPC Promotion)' : 'DPC Promotion Pay Fixation',
      revision: lang === 'hi' ? 'वेतन पुनरीक्षण / विकल्प स्थिरीकरण' : 'Pay Revision / Option Fixation',
    };
    const [fYr, fMo] = fixationDate.split('-').map(Number);
    const effDa = getRajasthanDaRate(fYr || 2026, fMo || 7);
    exportFormattedPayFixationSheetPdf(
      {
        schoolName,
        empName,
        empId,
        designation,
        fixationReasonLabel: reasonMap[reason],
        effectiveDate: fixationDate,
        nextIncrementDate: lang === 'hi' ? '01 जुलाई (RSR नियमानुसार)' : '01 July (per Rajasthan Service Rules)',
        oldLevel,
        oldBasic: Number(oldBasic) || 0,
        oldDaPercent: isProbationDrawn ? 0 : effDa,
        oldHraPercent: isProbationDrawn ? 0 : oldHra,
        isProbationOld: isProbationDrawn,
        newLevel,
        newBasic: Number(newBasic) || 0,
        newDaPercent: effDa,
        newHraPercent: newHra,
        arrearSummary:
          arrearData.rows.length > 0
            ? {
                fromDate: fixationDate,
                toDate: endDate,
                monthsCount: arrearData.rows.length,
                totalDrawn: arrearData.totals.drawnTotal,
                totalDue: arrearData.totals.dueTotal,
                grossArrear: arrearData.totals.grossDiff,
                gpfNpsDeposit: arrearData.totals.gpfNps,
                tdsDeduction: arrearData.totals.tds,
                netCashArrear: arrearData.totals.netCash,
              }
            : undefined,
      },
      lang
    );
  };

  const handleExportRevisedSalarySlipPdf = () => {
    const revisedBasic = Number(newBasic) || 0;
    const [eYr, eMo] = endDate.split('-').map(Number);
    const latestDa = getRajasthanDaRate(eYr || 2026, eMo || 12);
    const daAmount = Math.round((revisedBasic * latestDa) / 100);
    const hraAmount = Math.round((revisedBasic * newHra) / 100);
    const grossPay = revisedBasic + daAmount + hraAmount;
    const gpf = getGpfMinimumSlab(revisedBasic);
    const si = getSiStandardSlab(revisedBasic);
    const rghs = getRghsSlab(revisedBasic);
    const totalDeductions = gpf + si + rghs;

    exportFormattedSalarySlipPdf(
      {
        schoolName,
        empName,
        empId,
        designation,
        payLevel: newLevel,
        salaryMonth: `${lang === 'hi' ? 'संशोधित वेतन पर्ची' : 'Revised Pay Slip'} (${endDate.slice(0, 7)})`,
        hraCategoryLabel: newHra >= 18 ? 'Y-Class City' : 'Z-Class / Other',
        basicPay: revisedBasic,
        daPercent: latestDa,
        daAmount,
        hraPercent: newHra,
        hraAmount,
        grossPay,
        gpfDeduction: gpf,
        siDeduction: si,
        rghsDeduction: rghs,
        totalDeductions,
        netPay: Math.max(0, grossPay - totalDeductions),
      },
      lang
    );
  };

  const handlePrintHindi = () => {
    printBilingualPdfSheet({
      title: lang === 'hi' ? 'वेतन स्थिरीकरण (Fixation) एरियर विवरण प्रपत्र' : 'Due & Drawn Salary Fixation Arrear Statement',
      subtitle: `${schoolName} · ${empName} (${empId})`,
      metaRows: [
        { label: lang === 'hi' ? 'कार्मिक नाम' : 'Employee', value: empName },
        { label: lang === 'hi' ? 'कार्मिक आईडी' : 'Emp ID', value: empId },
        { label: lang === 'hi' ? 'अवधि' : 'Period', value: `${fixationDate} → ${endDate}` },
      ],
      columns: pdfColumns,
      rows: pdfRows,
      summaryRow: pdfSummary,
      signatures: lang === 'hi' ? ['कार्मिक हस्ताक्षर', 'लेखाकार', 'आहरण एवं वितरण अधिकारी (DDO)'] : ['Employee', 'Accountant', 'DDO / PEEO'],
      orientation: 'landscape',
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {lang === 'hi' ? 'वापस जाएँ' : 'Back to Hub'}
      </button>

      {/* Signature Dark Emerald-to-Navy Banner */}
      <div className="desk-banner flex flex-col justify-between gap-4 rounded-2xl px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:px-7">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--banner-title)] sm:text-xl">
            {lang === 'hi' ? 'ऑटो वेतन स्थिरीकरण एवं एरियर शीट मेकर' : 'Auto Fixation Salary & Arrear Sheet Maker'}
          </h1>
          <p className="mt-1 text-xs text-[var(--banner-subtitle)] sm:text-sm">
            {lang === 'hi'
              ? 'स्थिरीकरण तिथि से स्वतः DA%, 1 जुलाई वेतन वृद्धि व प्रो-राटा गणना सहित Treasury-Ready Arrear PDF'
              : 'Auto-calculates monthly Due vs Drawn arrears with historical Rajasthan DA%, July increments & A4 PDF export'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => togglePin('ws:fixation')}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap ${
              pinned
                ? 'border-amber-300/60 bg-amber-400/20 text-amber-100'
                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
            <span>{pinned ? (lang === 'hi' ? 'पिन' : 'Pinned') : lang === 'hi' ? 'पिन करें' : 'Pin'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset"
            aria-label="Reset Fixation Inputs"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exportCsvFile(pdfColumns, pdfRows, `arrear-sheet-${empId}.csv`)}
            title="Export CSV"
            aria-label="Export Arrear CSV"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <FileSpreadsheet className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handlePrintHindi}
            title="Print Arrear Sheet"
            aria-label="Print Arrear Sheet"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleExportFixationSheetPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3 text-xs font-bold text-white hover:bg-white/25"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{lang === 'hi' ? 'स्थिरीकरण शीट PDF' : 'Fixation Sheet PDF'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportRevisedSalarySlipPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3 text-xs font-semibold text-white hover:bg-white/25"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>{lang === 'hi' ? 'सैलरी स्लिप PDF' : 'Salary Slip PDF'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-4 text-xs font-bold text-slate-950 hover:opacity-90"
          >
            <FileDown className="h-4 w-4" />
            {lang === 'hi' ? 'एरियर PDF' : 'Arrear PDF'}
          </button>
        </div>
      </div>

      {/* Unified Step-by-Step Progress Bar */}
      <div className="mt-4">
        <StepWizardBar steps={FIX_STEPS} currentStep={step} onStepChange={setStep} lang={lang} />
      </div>

      {/* STEP 1: Employee & Fixation Window */}
      {step === 0 && (
        <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'hi' ? 'चरण 1: कार्मिक व स्थिरीकरण अवधि' : 'Step 1: Employee & Fixation Window'}
              </h2>
              {dbEmployees.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5 text-emerald-600" />
                  <select
                    defaultValue=""
                    onChange={(e) => handleSelectDbEmployee(e.target.value)}
                    aria-label="Select Employee from Local DB"
                    className="h-7 max-w-[175px] rounded-lg border border-emerald-500/40 bg-emerald-50/70 px-2 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                  >
                    <option value="">
                      {lang === 'hi' ? 'डेटाबेस से चुनें...' : 'Pick Local DB...'}
                    </option>
                    {dbEmployees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name || e.empId}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                placeholder="Employee Name"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
                placeholder="Employee ID"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs"
              />
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Designation"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="School / Office"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {lang === 'hi' ? 'स्थिरीकरण तिथि (From)' : 'Fixation Date'}
                </span>
                <input
                  type="date"
                  value={fixationDate}
                  onChange={(e) => setFixationDate(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {lang === 'hi' ? 'एरियर अंतिम तिथि (To)' : 'Arrear Up To'}
                </span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs"
                />
              </label>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {(
                [
                  { id: 'probation', en: 'Probation', hi: 'स्थायीकरण' },
                  { id: 'acp', en: 'ACP', hi: 'एसीपी' },
                  { id: 'promotion', en: 'DPC / Promo', hi: 'पदोन्नति' },
                  { id: 'revision', en: 'Revision', hi: 'संशोधन' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleReasonChange(r.id)}
                  className={`h-8 rounded-lg border text-[11px] font-semibold transition-colors ${
                    reason === r.id
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  {r[lang]}
                </button>
              ))}
            </div>

            <StepWizardNavFooter
              currentStep={step}
              totalSteps={FIX_STEPS.length}
              onPrev={() => setStep(0)}
              onNext={() => setStep(1)}
              lang={lang}
              nextLabel={lang === 'hi' ? 'चरण 2: आहरित व देय वेतन' : 'Step 2: Drawn vs Due Pay'}
            />
        </div>
      )}

      {/* STEP 2: Drawn vs Due Pay Fixation */}
      {step === 1 && (
        <div className="mt-4 rounded-2xl border border-amber-300/60 bg-amber-50/40 p-5 shadow-[var(--tile-shadow)] dark:border-amber-700/40 dark:bg-amber-950/15 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'hi' ? 'चरण 2: आहरित (Drawn) बनाम देय (Due) वेतन' : 'Step 2: Drawn vs Due Pay Details'}
              </h2>
              <button
                type="button"
                onClick={handleAutoSuggestPay}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-400"
              >
                <Sparkles className="h-3 w-3" />
                {lang === 'hi' ? 'ऑटो फिक्स' : 'Auto Fix'}
              </button>
            </div>

            <label className="mt-3 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={isProbationDrawn}
                onChange={(e) => {
                  setIsProbationDrawn(e.target.checked);
                  if (e.target.checked) setOldHra(0);
                }}
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
              {lang === 'hi'
                ? 'पूर्व वेतन प्रोबेशन फिक्स्ड (0% DA / 0% HRA) था'
                : 'Drawn pay was Probation Fixed Pay (0% DA / 0% HRA)'}
            </label>

            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <label className="block">
                <span className="text-[11px] text-[var(--text-muted)]">Drawn Level</span>
                <select
                  value={oldLevel}
                  onChange={(e) => setOldLevel(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs"
                >
                  {RAJASTHAN_PAY_MATRIX.map((lvl) => (
                    <option key={lvl.level} value={lvl.level}>
                      {lvl.level}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] text-[var(--text-muted)]">Drawn Basic</span>
                <input
                  type="number"
                  step={100}
                  value={oldBasic}
                  onChange={(e) => setOldBasic(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-[var(--text-muted)]">Drawn HRA</span>
                <select
                  value={oldHra}
                  disabled={isProbationDrawn}
                  onChange={(e) => setOldHra(Number(e.target.value) as 0 | 9 | 18)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs disabled:opacity-50"
                >
                  <option value={0}>0%</option>
                  <option value={9}>9%</option>
                  <option value={18}>18%</option>
                </select>
              </label>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <label className="block">
                <span className="text-[11px] text-[var(--text-muted)]">Due Level</span>
                <select
                  value={newLevel}
                  onChange={(e) => {
                    const lvl = e.target.value;
                    setNewLevel(lvl);
                    const info = getPayLevelInfo(lvl);
                    if (reason === 'probation') {
                      setOldLevel(lvl);
                      setOldBasic(String(info.probationFixedPay));
                      setNewBasic(String(info.cells[0]));
                    }
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs"
                >
                  {RAJASTHAN_PAY_MATRIX.map((lvl) => (
                    <option key={lvl.level} value={lvl.level}>
                      {lvl.level}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] text-[var(--text-muted)]">Due Fixed Basic</span>
                <input
                  type="number"
                  step={100}
                  value={newBasic}
                  onChange={(e) => setNewBasic(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-[var(--text-muted)]">Due HRA</span>
                <select
                  value={newHra}
                  onChange={(e) => setNewHra(Number(e.target.value) as 9 | 18)}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs"
                >
                  <option value={9}>9% (Y/Z)</option>
                  <option value={18}>18% (City)</option>
                </select>
              </label>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-amber-300/50 pt-3 text-xs">
              <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={autoJulyIncrement}
                  onChange={(e) => setAutoJulyIncrement(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
                />
                {lang === 'hi' ? '1 जुलाई स्वतः वेतन वृद्धि' : 'Auto 1st July Increment'}
              </label>
              <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={deductGpf10Pct}
                  onChange={(e) => setDeductGpf10Pct(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
                />
                {lang === 'hi' ? '10% GPF/NPS कटौती' : '10% GPF/NPS'}
              </label>
              <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                TDS %
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={tdsPercent}
                  onChange={(e) => setTdsPercent(e.target.value)}
                  className="h-7 w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 font-mono-tabular text-xs"
                />
              </label>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-[var(--bg-surface)] px-4 py-3 text-xs">
              <span className="font-medium text-[var(--text-secondary)]">
                {lang === 'hi' ? 'अनुमानित शुद्ध नकद एरियर:' : 'Estimated Net Cash Arrear:'}
              </span>
              <span className="font-mono-tabular text-base font-extrabold text-[var(--accent-primary)]">
                <AnimatedNumber
                  value={arrearData.totals.netCash}
                  format={formatInrWhole}
                  prefix="+"
                  animateOnMount={false}
                />{' '}
                ({arrearData.rows.length} {lang === 'hi' ? 'माह' : 'months'})
              </span>
            </div>

            <StepWizardNavFooter
              currentStep={step}
              totalSteps={FIX_STEPS.length}
              onPrev={() => setStep(0)}
              onNext={() => setStep(2)}
              lang={lang}
              nextLabel={lang === 'hi' ? 'चरण 3: एरियर प्रीव्यू एवं PDF' : 'Step 3: Arrear Preview & PDF'}
            />
        </div>
      )}

      {/* STEP 3: Monthly Breakdown Preview & Export */}
      {step === 2 && (
        <div className="mt-4 space-y-4">
          {/* Top KPI Pair */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'hi' ? 'कुल आहरित (Drawn Total)' : 'Total Drawn'}
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
                <AnimatedNumber value={arrearData.totals.drawnTotal} format={formatInrWhole} />
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-300/70 bg-emerald-50/60 p-4 shadow-[var(--tile-shadow)] dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                {lang === 'hi' ? 'कुल देय (Due Total)' : 'Total Due'}
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                <AnimatedNumber value={arrearData.totals.dueTotal} format={formatInrWhole} />
              </p>
            </div>
          </div>

          {/* Warm Amber-Gold Net Cash Arrear Highlight Banner (Matching Screenshot 1) */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 p-5 text-slate-950 shadow-sm sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold tracking-wide text-slate-900/80">
                {lang === 'hi' ? 'शुद्ध देय नकद एरियर (NET CASH ARREAR)' : 'ESTIMATED NET CASH PAYABLE ARREAR'}
              </p>
              <p className="mt-1 font-mono-tabular text-3xl font-extrabold">
                <AnimatedNumber value={arrearData.totals.netCash} format={formatInrWhole} prefix="+" />
              </p>
            </div>
            <div className="text-left text-xs font-semibold sm:text-right">
              <p>
                {lang === 'hi' ? 'सकल एरियर:' : 'Gross Arrear:'}{' '}
                <AnimatedNumber value={arrearData.totals.grossDiff} format={formatInrWhole} />
              </p>
              <p className="mt-0.5">
                {lang === 'hi' ? 'GPF / NPS जमा:' : 'GPF / NPS:'}{' '}
                <AnimatedNumber value={arrearData.totals.gpfNps} format={formatInrWhole} prefix="−" />
              </p>
              <p className="mt-0.5">
                {lang === 'hi' ? 'कुल माह:' : 'Months:'}{' '}
                <span className="font-mono-tabular">{arrearData.rows.length}</span>
              </p>
            </div>
          </div>

          {/* Month-by-Month Due & Drawn Table */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'hi' ? 'माहवार देय एवं आहरित एरियर तालिका' : 'Month-by-Month Due & Drawn Breakdown'}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportFixationSheetPdf}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-[11px] font-bold text-white hover:opacity-90 dark:text-slate-950"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{lang === 'hi' ? 'पे-फिक्सेशन शीट PDF' : 'Pay Fixation Sheet PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportRevisedSalarySlipPdf}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  <FileDown className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>{lang === 'hi' ? 'संशोधित सैलरी स्लिप PDF' : 'Revised Salary Slip PDF'}</span>
                </button>
                <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                  {arrearData.rows.length} {lang === 'hi' ? 'माह' : 'months'}
                </span>
              </div>
            </div>

            <div className="max-h-[380px] overflow-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="border border-[var(--border-subtle)] px-2.5 py-2">Month</th>
                    <th className="border border-[var(--border-subtle)] px-2 py-2 text-center">Days</th>
                    <th className="border border-[var(--border-subtle)] px-2 py-2 text-center">DA%</th>
                    <th className="border border-[var(--border-subtle)] px-2.5 py-2 text-right">Drawn</th>
                    <th className="border border-[var(--border-subtle)] px-2.5 py-2 text-right">Due</th>
                    <th className="border border-[var(--border-subtle)] px-2.5 py-2 text-right">Gross Diff</th>
                    <th className="border border-[var(--border-subtle)] px-2.5 py-2 text-right">GPF/NPS</th>
                    <th className="border border-[var(--border-subtle)] px-2.5 py-2 text-right">Net Cash</th>
                  </tr>
                </thead>
                <tbody>
                  {arrearData.rows.map((r) => (
                    <tr key={r.monthLabel} className="hover:bg-[var(--bg-subtle)]/40">
                      <td className="border border-[var(--border-subtle)] px-2.5 py-1.5 font-medium">
                        {r.monthLabel}
                      </td>
                      <td className="border border-[var(--border-subtle)] px-2 py-1.5 text-center font-mono-tabular text-[var(--text-muted)]">
                        {r.days}/{r.totalDays}
                      </td>
                      <td className="border border-[var(--border-subtle)] px-2 py-1.5 text-center font-mono-tabular">
                        {r.daPct}%
                      </td>
                      <td className="border border-[var(--border-subtle)] px-2.5 py-1.5 text-right font-mono-tabular">
                        {r.drawnTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="border border-[var(--border-subtle)] px-2.5 py-1.5 text-right font-mono-tabular text-emerald-700 dark:text-emerald-400">
                        {r.dueTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="border border-[var(--border-subtle)] px-2.5 py-1.5 text-right font-mono-tabular font-semibold">
                        +{r.grossDiff.toLocaleString('en-IN')}
                      </td>
                      <td className="border border-[var(--border-subtle)] px-2.5 py-1.5 text-right font-mono-tabular text-rose-600 dark:text-rose-400">
                        {r.gpfNps.toLocaleString('en-IN')}
                      </td>
                      <td className="border border-[var(--border-subtle)] px-2.5 py-1.5 text-right font-mono-tabular font-bold text-[var(--accent-primary)]">
                        {r.netCash.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <StepWizardNavFooter
              currentStep={step}
              totalSteps={FIX_STEPS.length}
              onPrev={() => setStep(1)}
              onNext={() => setStep(2)}
              lang={lang}
              prevLabel={lang === 'hi' ? 'वेतन विवरण संपादित करें' : 'Edit Pay Details'}
            />
          </div>
        </div>
      )}
    </div>
  );
}
