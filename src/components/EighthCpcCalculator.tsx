import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Database,
  FileDown,
  Printer,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { RAJASTHAN_PAY_MATRIX } from '../data/rajasthanPayMatrix';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';
import { AnimatedNumber } from './ui/AnimatedNumber';

interface EighthCpcCalculatorProps {
  lang: Language;
  onBack: () => void;
  onOpenDataHub: () => void;
  onNavigatePath?: (href: string) => void;
}

const TEACHER_POST_PRESETS = [
  { id: 'grade3', level: 'L-10', basic: 33800, en: '3rd Grade (L-10)', hi: 'तृतीय श्रेणी (L-10)' },
  { id: 'grade2', level: 'L-11', basic: 37800, en: '2nd Grade (L-11)', hi: 'द्वितीय श्रेणी (L-11)' },
  { id: 'grade1', level: 'L-12', basic: 44300, en: '1st Grade (L-12)', hi: 'व्याख्याता (L-12)' },
  { id: 'vp', level: 'L-14', basic: 56100, en: 'Vice Principal (L-14)', hi: 'उप-प्रधानाचार्य (L-14)' },
  { id: 'principal', level: 'L-16', basic: 67300, en: 'Principal (L-16)', hi: 'प्रधानाचार्य (L-16)' },
];

const FITMENT_PRESETS = [
  { value: 1.92, en: '1.92x (Conservative Proposal)', hi: '1.92x (न्यूनतम संभावित फ़ैक्टर)' },
  { value: 2.15, en: '2.15x (Moderate Estimate)', hi: '2.15x (मध्यम अनुमानित फ़ैक्टर)' },
  { value: 2.28, en: '2.28x (Most Discussed 8th CPC)', hi: '2.28x (चर्चित 8वां CPC फ़ैक्टर)' },
  { value: 2.57, en: '2.57x (7th CPC Equivalent)', hi: '2.57x (7वें वेतन आयोग समतुल्य)' },
  { value: 2.86, en: '2.86x (Employee Union Demand)', hi: '2.86x (कर्मचारी संघ प्रस्तावित)' },
];

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function EighthCpcCalculator({
  lang,
  onBack,
  onOpenDataHub,
  onNavigatePath,
}: EighthCpcCalculatorProps) {
  const { employees, schoolProfile } = useSchoolData();

  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [empCode, setEmpCode] = useState('');

  const [payLevel, setPayLevel] = useState('L-10');
  const [currentBasic, setCurrentBasic] = useState<number>(38000);
  const [currentDaPct, setCurrentDaPct] = useState<number>(63);
  const [hraPct, setHraPct] = useState<number>(9);

  const [gpfDed, setGpfDed] = useState<number>(2100);
  const [siDed, setSiDed] = useState<number>(2200);
  const [rghsDed, setRghsDed] = useState<number>(440);
  const [taxDed, setTaxDed] = useState<number>(2000);

  const [fitmentFactor, setFitmentFactor] = useState<number>(2.28);
  const [startingDaPct, setStartingDaPct] = useState<number>(0);

  const handleLinkNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigatePath && isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleSelectEmployee = (id: string) => {
    setSelectedEmpId(id);
    if (!id) {
      setEmployeeName('');
      setEmpCode('');
      return;
    }
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    // STRICT BLANK-FIELD RULE: only fill what exists, keep missing blank
    setEmployeeName(emp.name);
    setEmpCode(emp.empId);
    if (emp.payLevel && RAJASTHAN_PAY_MATRIX.some((m) => m.level === emp.payLevel)) {
      setPayLevel(emp.payLevel);
    }
    if (emp.basicPay && Number(emp.basicPay) > 0) {
      setCurrentBasic(Number(emp.basicPay));
    }
  };

  const handleLevelChange = (level: string) => {
    setPayLevel(level);
    const info = RAJASTHAN_PAY_MATRIX.find((m) => m.level === level);
    if (info) {
      setCurrentBasic(info.cells[0]);
    }
  };

  const handleReset = () => {
    setSelectedEmpId('');
    setEmployeeName('');
    setEmpCode('');
    setPayLevel('L-10');
    setCurrentBasic(38000);
    setCurrentDaPct(63);
    setHraPct(9);
    setGpfDed(2100);
    setSiDed(2200);
    setRghsDed(440);
    setTaxDed(2000);
    setFitmentFactor(2.28);
    setStartingDaPct(0);
  };

  const calc = useMemo(() => {
    const basic7 = Math.max(0, Number(currentBasic) || 0);
    const da7 = Math.round((basic7 * currentDaPct) / 100);
    const hra7 = Math.round((basic7 * hraPct) / 100);
    const gross7 = basic7 + da7 + hra7;
    const totalDed7 = gpfDed + siDed + rghsDed + taxDed;
    const net7 = gross7 - totalDed7;

    // 8th CPC Projection (new basic rounded to nearest Rs.100)
    const basic8 = Math.round((basic7 * fitmentFactor) / 100) * 100;
    const da8 = Math.round((basic8 * startingDaPct) / 100);
    const hra8 = Math.round((basic8 * hraPct) / 100);
    const gross8 = basic8 + da8 + hra8;

    // Proportional Rajasthan slab estimation for GPF/SI/RGHS/Tax under revised basic
    const gpf8 = Math.round((basic8 * 0.06) / 100) * 100;
    const si8 = basic8 >= 80000 ? 5000 : basic8 >= 55000 ? 3000 : 2200;
    const rghs8 = basic8 >= 75000 ? 658 : 440;
    const tax8 = Math.round(taxDed * (gross8 / Math.max(1, gross7)));
    const totalDed8 = gpf8 + si8 + rghs8 + tax8;
    const net8 = gross8 - totalDed8;

    const monthlyGain = net8 - net7;
    const annualGain = monthlyGain * 12;
    const netPctGain = net7 > 0 ? ((monthlyGain / net7) * 100).toFixed(1) : '0.0';
    const basicPctGain = basic7 > 0 ? (((basic8 - basic7) / basic7) * 100).toFixed(1) : '0.0';
    const grossPctGain = gross7 > 0 ? (((gross8 - gross7) / gross7) * 100).toFixed(1) : '0.0';

    return {
      basic7,
      da7,
      hra7,
      gross7,
      totalDed7,
      net7,
      basic8,
      da8,
      hra8,
      gross8,
      totalDed8,
      net8,
      monthlyGain,
      annualGain,
      netPctGain,
      basicPctGain,
      grossPctGain,
    };
  }, [currentBasic, currentDaPct, hraPct, gpfDed, siDed, rghsDed, taxDed, fitmentFactor, startingDaPct]);

  const exportComparisonPdf = (mode: 'download' | 'print') => {
    const payload = {
      title:
        lang === 'en'
          ? '8th CPC Salary Projection & Comparison Slip'
          : '8वां वेतन आयोग (8th CPC) वेतन तुलना पर्ची',
      subtitle: `${schoolProfile.schoolName || 'Rajasthan Education Department'} • Fitment Factor ${fitmentFactor}x`,
      metaRows: [
        { label: lang === 'en' ? 'Employee Name' : 'कार्मिक नाम', value: employeeName },
        { label: 'Emp ID', value: empCode },
        { label: lang === 'en' ? 'Pay Matrix Level' : 'पे लेवल', value: payLevel },
        { label: lang === 'en' ? 'Fitment Factor' : 'फ़िटमेंट फ़ैक्टर', value: `${fitmentFactor}x` },
        {
          label: lang === 'en' ? 'Monthly In-Hand Gain' : 'मासिक इन-हैंड वृद्धि',
          value: `+Rs. ${calc.monthlyGain.toLocaleString('en-IN')}`,
        },
        {
          label: lang === 'en' ? 'Annual Gain' : 'वार्षिक लाभ',
          value: `+Rs. ${calc.annualGain.toLocaleString('en-IN')}`,
        },
      ],
      columns: [
        lang === 'en' ? 'Salary Component' : 'वेतन घटक',
        lang === 'en' ? 'Current 7th CPC' : 'वर्तमान 7वां वेतन',
        lang === 'en' ? 'Projected 8th CPC' : 'अनुमानित 8वां वेतन',
        lang === 'en' ? 'Difference / Gain' : 'अंतर / वृद्धि',
      ],
      rows: [
        [
          lang === 'en' ? 'Basic Pay' : 'मूल वेतन (Basic Pay)',
          formatInr(calc.basic7),
          formatInr(calc.basic8),
          `+${formatInr(calc.basic8 - calc.basic7)} (+${calc.basicPctGain}%)`,
        ],
        [
          `DA (${currentDaPct}% vs ${startingDaPct}%)`,
          formatInr(calc.da7),
          formatInr(calc.da8),
          lang === 'en' ? 'Merged in Basic' : 'बेसिक में समाहित',
        ],
        [
          `HRA (${hraPct}%)`,
          formatInr(calc.hra7),
          formatInr(calc.hra8),
          `+${formatInr(calc.hra8 - calc.hra7)}`,
        ],
        [
          lang === 'en' ? 'Gross Salary' : 'कुल सकल वेतन (Gross)',
          formatInr(calc.gross7),
          formatInr(calc.gross8),
          `+${formatInr(calc.gross8 - calc.gross7)} (+${calc.grossPctGain}%)`,
        ],
        [
          lang === 'en' ? 'Total Deductions (GPF/SI/RGHS/Tax)' : 'कुल कटौतियां',
          `-${formatInr(calc.totalDed7)}`,
          `-${formatInr(calc.totalDed8)}`,
          `-${formatInr(calc.totalDed8 - calc.totalDed7)}`,
        ],
      ],
      summaryRow: [
        lang === 'en' ? 'Net In-Hand Salary' : 'शुद्ध इन-हैंड वेतन',
        formatInr(calc.net7),
        formatInr(calc.net8),
        `+${formatInr(calc.monthlyGain)} (+${calc.netPctGain}%)`,
      ],
      notes: [
        lang === 'en'
          ? 'Note: This is an illustrative projection based on discussed 8th CPC fitment factors (1.92x–3.00x). Final pay scales apply upon Rajasthan State Government notification.'
          : 'नोट: यह गणना 8वें वेतन आयोग की प्रचलित चर्चाओं व फ़िटमेंट फ़ैक्टर पर आधारित अनुमानित तुलना है। अंतिम आदेश राज्य सरकार की अधिसूचना पर मान्य होंगे।',
      ],
      signatures: [lang === 'en' ? 'Employee Signature' : 'कार्मिक हस्ताक्षर'],
      orientation: 'portrait' as const,
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({ ...payload, fileName: `8th-cpc-comparison-${payLevel}.pdf` });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-3.5 overflow-x-clip px-3 py-4 sm:space-y-5 sm:px-7 sm:py-6 lg:px-10">
      {/* Compact Dark Emerald-Navy Header */}
      <div className="desk-banner rounded-2xl p-3.5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={lang === 'en' ? 'Back to Hub' : 'वापस जाएं'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 sm:h-10 sm:w-10"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <Calculator className="h-4 w-4 shrink-0 text-[#f6c445] sm:h-5 sm:w-5" />
                <h1 className="text-base font-bold leading-snug text-[#f6c445] sm:text-xl">
                  {lang === 'en'
                    ? '8th CPC Salary Comparison Calculator'
                    : '8वां वेतन आयोग (8th CPC) वेतन तुलना कैलकुलेटर'}
                </h1>
              </div>
              <p className="mt-0.5 hidden text-xs text-emerald-100/90 sm:block">
                {lang === 'en'
                  ? 'Compare current Rajasthan 7th CPC salary with projected 8th CPC fitment factors (1.92x–3.00x)'
                  : 'कस्टम इनपुट व चर्चित फ़िटमेंट फ़ैक्टर (1.92x से 3.00x) के साथ वर्तमान 7वें व संभावित 8वें वेतन की तुलना'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 sm:gap-1.5 sm:px-3 sm:py-2"
            >
              <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>{lang === 'en' ? 'Reset' : 'रीसेट'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportComparisonPdf('download')}
              className="inline-flex items-center gap-1 rounded-xl bg-[#f6c445] px-3 py-1.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-[#eab308] sm:gap-1.5 sm:px-3.5 sm:py-2"
            >
              <FileDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>{lang === 'en' ? 'PDF' : 'PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportComparisonPdf('print')}
              className="inline-flex items-center gap-1 rounded-xl bg-white/12 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 sm:gap-1.5 sm:px-3 sm:py-2"
            >
              <Printer className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>{lang === 'en' ? 'Print' : 'प्रिंट'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Instant Live-Result Strip (keeps projected pay visible above fold on 390px screens) */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-2.5 shadow-sm lg:hidden dark:border-emerald-900/60 dark:bg-emerald-950/35">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold text-slate-600 dark:text-slate-300">
            {lang === 'en' ? '7th Net' : '7वां नेट'}
          </p>
          <p className="font-mono-tabular text-sm font-extrabold text-slate-900 dark:text-white">
            {formatInr(calc.net7)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
            {lang === 'en' ? `8th (${fitmentFactor}x)` : `8वां (${fitmentFactor}x)`}
          </p>
          <p className="font-mono-tabular text-sm font-extrabold text-emerald-800 dark:text-emerald-300">
            {formatInr(calc.net8)}
          </p>
        </div>
        <div className="min-w-0 text-right">
          <p className="truncate text-[10px] font-semibold text-amber-800 dark:text-amber-300">
            {lang === 'en' ? 'Monthly Gain' : 'मासिक वृद्धि'}
          </p>
          <p className="font-mono-tabular text-sm font-black text-amber-700 dark:text-amber-400">
            +{formatInr(calc.monthlyGain)}
          </p>
        </div>
      </div>

      {/* Collapsible Formula & Local DB Helper on Mobile; Full Cards on Desktop */}
      <details className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] sm:hidden">
        <summary className="cursor-pointer font-semibold text-[var(--text-primary)]">
          {lang === 'en'
            ? '8th CPC Formula & Local DB Auto-Fill'
            : '8वां वेतन सूत्र व लोकल डेटाबेस ऑटो-फ़िल'}
        </summary>
        <div className="mt-2.5 space-y-2.5 border-t border-[var(--border-subtle)] pt-2.5">
          <p className="leading-relaxed">
            {lang === 'en'
              ? 'Multiply current 7th CPC Basic Pay (L-10 ₹33,800 or L-11 ₹37,800) by fitment factor (1.92–2.86), then add Rajasthan HRA (9%/18%) and starting DA.'
              : 'वर्तमान 7वें बेसिक (L-10 ₹33,800 या L-11 ₹37,800) को फ़िटमेंट फ़ैक्टर (1.92–2.86) से गुणा कर HRA (9%/18%) व DA जोड़ें।'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedEmpId}
              onChange={(e) => handleSelectEmployee(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="">
                {employees.length > 0
                  ? lang === 'en'
                    ? '— Pick Employee from Local DB —'
                    : '— लोकल डेटाबेस से कार्मिक चुनें —'
                  : lang === 'en'
                    ? 'No local employees imported yet'
                    : 'कोई कार्मिक डेटा इम्पोर्ट नहीं'}
              </option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name || emp.empId} {emp.payLevel ? `(${emp.payLevel})` : ''}{' '}
                  {emp.basicPay ? `₹${emp.basicPay}` : ''}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onOpenDataHub}
              className="text-xs font-semibold text-[#0b453c] underline-offset-2 hover:underline dark:text-emerald-400"
            >
              {lang === 'en' ? 'Manage Local DB →' : 'डेटाबेस प्रबंधित करें →'}
            </button>
          </div>
        </div>
      </details>

      {/* Featured Snippet Direct Answer Box (Desktop) */}
      <section
        aria-label={lang === 'en' ? 'Quick 8th CPC Summary' : '8वां वेतन आयोग त्वरित उत्तर'}
        className="hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:block"
      >
        <p>
          <strong className="text-[var(--text-primary)]">
            {lang === 'en'
              ? 'Rajasthan 8th Pay Commission Teacher Salary Formula: '
              : 'राजस्थान 8वां वेतन आयोग शिक्षक वेतन सूत्र: '}
          </strong>
          {lang === 'en'
            ? 'Multiply your current 7th CPC Basic Pay (Level-10 ₹33,800 for 3rd Grade or Level-11 ₹37,800 for 2nd Grade) by the proposed fitment factor (1.92–2.86), then add Rajasthan HRA (9% rural or 18% major cities) and revised DA to estimate net in-hand pay.'
            : 'वर्तमान 7वें वेतन आयोग के मूल वेतन (तृतीय श्रेणी L-10 ₹33,800 या द्वितीय श्रेणी L-11 ₹37,800) को प्रस्तावित फ़िटमेंट फ़ैक्टर (1.92–2.86) से गुणा करें और राजस्थान HRA (9% ग्रामीण / 18% बड़े शहर) व संशोधित DA जोड़कर अनुमानित नेट वेतन प्राप्त करें।'}
        </p>
      </section>

      {/* Optional Local DB Quick Employee Picker (Desktop) */}
      <div className="hidden flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0b453c] dark:text-emerald-400">
            <Database className="h-4 w-4" />
            {lang === 'en' ? 'Auto-fill from Local DB:' : 'लोकल डेटाबेस से चुनें:'}
          </span>
          <select
            value={selectedEmpId}
            onChange={(e) => handleSelectEmployee(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">
              {employees.length > 0
                ? lang === 'en'
                  ? '— Manual Entry / Pick Employee —'
                  : '— मैन्युअल / कार्मिक चुनें —'
                : lang === 'en'
                  ? 'No local employees imported yet'
                  : 'कोई कार्मिक डेटा इम्पोर्ट नहीं'}
            </option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name || emp.empId} {emp.payLevel ? `(${emp.payLevel})` : ''}{' '}
                {emp.basicPay ? `₹${emp.basicPay}` : ''}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={onOpenDataHub}
          className="text-xs font-semibold text-[#0b453c] underline-offset-2 hover:underline dark:text-emerald-400"
        >
          {lang === 'en' ? 'Manage Local DB →' : 'डेटाबेस प्रबंधित करें →'}
        </button>
      </div>

      {/* Main 2-Column Comparison Grid */}
      <div className="grid w-full max-w-full gap-4 sm:gap-5 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-5">
          {/* Card 1: Current 7th CPC Inputs */}
          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 font-mono-tabular text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  1
                </span>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'en' ? 'Current 7th CPC Details' : 'वर्तमान 7वां वेतन आयोग विवरण'}
                </h2>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-mono-tabular text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                {payLevel}
              </span>
            </div>

            {/* Quick Rajasthan Teacher Post Presets */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'en' ? 'Quick Teacher Post Preset' : 'त्वरित शिक्षक पद प्रीसेट'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {TEACHER_POST_PRESETS.map((preset) => {
                  const isActive = payLevel === preset.level && currentBasic === preset.basic;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setPayLevel(preset.level);
                        setCurrentBasic(preset.basic);
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                        isActive
                          ? 'border-[#0b453c] bg-[#0b453c] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                      }`}
                    >
                      {preset[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'en' ? 'Pay Matrix Level (L-1 to L-16)' : 'पे मैट्रिक्स लेवल (L-1 से L-16)'}
              </span>
              <select
                value={payLevel}
                onChange={(e) => handleLevelChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {RAJASTHAN_PAY_MATRIX.map((m) => (
                  <option key={m.level} value={m.level}>
                    {m.label[lang]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'en' ? 'Current Basic Pay (₹)' : 'वर्तमान मूल वेतन (₹)'}
              </span>
              <input
                type="number"
                value={currentBasic}
                onChange={(e) => setCurrentBasic(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-base font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>

            {/* DA% & HRA% */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {lang === 'en' ? 'Current DA %' : 'वर्तमान डीए %'}
                  </span>
                  <span className="font-mono-tabular font-bold text-amber-600">{currentDaPct}%</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[58, 60, 63].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setCurrentDaPct(v)}
                      className={`rounded-lg px-2.5 py-1 font-mono-tabular text-xs font-bold transition ${
                        currentDaPct === v
                          ? 'bg-[#0b453c] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {v}%
                    </button>
                  ))}
                  <input
                    type="number"
                    value={currentDaPct}
                    onChange={(e) => setCurrentDaPct(Number(e.target.value))}
                    className="w-14 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {lang === 'en' ? 'Rajasthan HRA %' : 'राजस्थान HRA %'}
                  </span>
                  <span className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                    {hraPct}%
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { v: 9, l: lang === 'en' ? '9% Rural' : '9% ग्रामीण' },
                    { v: 18, l: lang === 'en' ? '18% City' : '18% शहर' },
                    { v: 10, l: '10%' },
                    { v: 20, l: '20%' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => setHraPct(opt.v)}
                      className={`rounded-lg px-2 py-1 text-xs font-bold transition ${
                        hraPct === opt.v
                          ? 'bg-[#0b453c] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-500">
                  {lang === 'en'
                    ? '18%: Jaipur, Jodhpur, Udaipur, Kota, Bikaner, Ajmer · 9%: Other blocks'
                    : '18%: जयपुर, जोधपुर, उदयपुर, कोटा, बीकानेर, अजमेर · 9%: अन्य ब्लॉक'}
                </p>
              </div>
            </div>

            {/* Deductions */}
            <div className="space-y-1.5 pt-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'en' ? 'Current Deductions (₹)' : 'वर्तमान कटौतियां (₹)'}
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: 'GPF-SAB', val: gpfDed, set: setGpfDed },
                  { label: 'SI', val: siDed, set: setSiDed },
                  { label: 'RGHS', val: rghsDed, set: setRghsDed },
                  { label: 'TDS/Tax', val: taxDed, set: setTaxDed },
                ].map((d) => (
                  <label key={d.label} className="block space-y-1">
                    <span className="block text-[10px] font-medium text-slate-500">{d.label}</span>
                    <input
                      type="number"
                      value={d.val}
                      onChange={(e) => d.set(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono-tabular text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Warm Amber 8th CPC Fitment Factor Card */}
          <div className="space-y-4 rounded-2xl border border-amber-300/80 bg-amber-50/70 p-5 shadow-sm dark:border-amber-800/60 dark:bg-amber-950/25">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500 font-mono-tabular text-xs font-bold text-white">
                2
              </span>
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-amber-100">
                <span>
                  {lang === 'en' ? '8th CPC Fitment Factor' : '8वां वेतन आयोग फ़िटमेंट फ़ैक्टर'}
                </span>
                <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </h2>
            </div>

            <select
              value={FITMENT_PRESETS.some((p) => p.value === fitmentFactor) ? fitmentFactor : 'custom'}
              onChange={(e) => {
                if (e.target.value !== 'custom') setFitmentFactor(Number(e.target.value));
              }}
              className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-amber-800 dark:bg-slate-950 dark:text-white"
            >
              {FITMENT_PRESETS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p[lang]}
                </option>
              ))}
              <option value="custom">Custom Factor ({fitmentFactor.toFixed(2)}x)</option>
            </select>

            {/* Interactive Fitment Factor Slider (1.92x - 2.86x) + Quick Buttons */}
            <div className="space-y-2 rounded-xl border border-amber-200/80 bg-white/80 p-3 dark:border-amber-900/50 dark:bg-slate-900/60">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-amber-100">
                  {lang === 'en' ? 'Fitment Factor Slider (1.92 – 2.86)' : 'फ़िटमेंट फ़ैक्टर स्लाइडर (1.92 – 2.86)'}
                </span>
                <span className="font-mono-tabular font-bold text-amber-700 dark:text-amber-300">
                  {fitmentFactor.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={1.92}
                max={2.86}
                step={0.01}
                value={Math.min(2.86, Math.max(1.92, fitmentFactor))}
                onChange={(e) => setFitmentFactor(Number(e.target.value))}
                aria-label="8th CPC Fitment Factor Slider"
                className="w-full accent-amber-600"
              />
              <div className="flex flex-wrap gap-1.5">
                {[1.92, 2.15, 2.28, 2.57, 2.86].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFitmentFactor(val)}
                    className={`rounded-md px-2 py-0.5 font-mono-tabular text-[11px] font-bold transition ${
                      Math.abs(fitmentFactor - val) < 0.005
                        ? 'bg-amber-600 text-white'
                        : 'bg-amber-100/80 text-amber-900 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-200'
                    }`}
                  >
                    {val.toFixed(2)}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-white/90 px-3.5 py-2.5 dark:border-amber-900/50 dark:bg-slate-900/80">
              <div>
                <p className="text-[11px] text-slate-500">
                  {lang === 'en' ? 'Applied Fitment Formula' : 'लागू फ़िटमेंट गुणक'}
                </p>
                <p className="font-mono-tabular text-sm font-bold text-slate-800 dark:text-slate-100">
                  {calc.basic7.toLocaleString('en-IN')} ×{' '}
                  <input
                    type="number"
                    step="0.01"
                    min="1.5"
                    max="4"
                    value={fitmentFactor}
                    onChange={(e) => setFitmentFactor(Number(e.target.value) || 1.92)}
                    className="w-16 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-center text-amber-800 dark:bg-slate-950 dark:text-amber-300"
                  />
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  {lang === 'en' ? 'New Basic (₹100 round)' : 'नया बेसिक (पूर्णांक ₹100)'}
                </p>
                <p className="font-mono-tabular text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                  <AnimatedNumber value={calc.basic8} format={formatInr} />
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-amber-200">
                {lang === 'en' ? '8th CPC Starting DA %' : '8वें वेतन आयोग का शुरुआती डीए %'}
              </span>
              <div className="flex items-center gap-1.5">
                {[0, 3, 4].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setStartingDaPct(v)}
                    className={`rounded-lg px-2.5 py-1 font-mono-tabular text-xs font-bold ${
                      startingDaPct === v
                        ? 'bg-amber-500 text-white'
                        : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {v}%
                  </button>
                ))}
                <input
                  type="number"
                  value={startingDaPct}
                  onChange={(e) => setStartingDaPct(Number(e.target.value))}
                  className="w-14 rounded-lg border border-amber-300 bg-white px-2 py-1 font-mono-tabular text-xs dark:bg-slate-950"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Projection Results & Breakdown */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {/* 2 Top Net Cards */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {lang === 'en' ? 'Current Net In-Hand (7th CPC)' : 'वर्तमान नेट इन-हैंड (7th CPC)'}
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-white">
                <AnimatedNumber value={calc.net7} format={formatInr} />
              </p>
              <p className="mt-1 font-mono-tabular text-xs text-slate-500">
                {lang === 'en' ? 'Gross:' : 'ग्रॉस:'}{' '}
                <AnimatedNumber value={calc.gross7} format={formatInr} />
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 shadow-sm dark:border-emerald-800/70 dark:bg-emerald-950/35">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  {lang === 'en' ? '8th CPC Projected Net' : '8वां वेतन अनुमानित नेट'}
                </p>
                <span className="rounded-md bg-emerald-700 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-white">
                  +{calc.netPctGain}%
                </span>
              </div>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-emerald-800 dark:text-emerald-300">
                <AnimatedNumber value={calc.net8} format={formatInr} />
              </p>
              <p className="mt-1 font-mono-tabular text-xs text-emerald-700/80 dark:text-emerald-400">
                {lang === 'en' ? 'Gross:' : 'ग्रॉस:'}{' '}
                <AnimatedNumber value={calc.gross8} format={formatInr} />
              </p>
            </div>
          </div>

          {/* Warm Amber Monthly & Annual Gain Highlight Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-[#f6b91c] via-[#f59e0b] to-[#f97316] p-5 text-slate-950 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide uppercase">
                <TrendingUp className="h-4 w-4" />
                {lang === 'en'
                  ? 'Estimated Monthly In-Hand Gain'
                  : 'अनुमानित मासिक इन-हैंड वृद्धि (Monthly Gain)'}
              </span>
              <span className="rounded-lg bg-slate-950 px-2.5 py-0.5 font-mono-tabular text-xs font-bold text-[#f6c445]">
                {fitmentFactor}x
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono-tabular text-3xl font-black tracking-tight sm:text-4xl">
                  <AnimatedNumber value={calc.monthlyGain} format={formatInr} prefix="+" />
                </span>
                <span className="ml-2 text-xs font-bold opacity-85">
                  {lang === 'en' ? '/ month extra' : '/ प्रति माह अतिरिक्त'}
                </span>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold opacity-85">
                  {lang === 'en' ? 'Annual Net Gain:' : 'वार्षिक कुल लाभ (Annual Gain):'}
                </p>
                <p className="font-mono-tabular text-lg font-black">
                  <AnimatedNumber value={calc.annualGain} format={formatInr} prefix="+" /> /{' '}
                  {lang === 'en' ? 'yr' : 'वर्ष'}
                </p>
              </div>
            </div>
          </div>

          {/* Salary Breakdown Comparison Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'en' ? 'Salary Breakdown Comparison' : 'वेतन अवयव तुलना चार्ट'}
              </h3>
              <span className="text-[11px] font-medium text-slate-500">
                {lang === 'en' ? 'Monthly (₹)' : 'मासिक राशि (₹)'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 font-semibold">
                      {lang === 'en' ? 'Component' : 'वेतन घटक'}
                    </th>
                    <th className="py-2 text-right font-semibold">7th CPC</th>
                    <th className="py-2 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                      8th CPC
                    </th>
                    <th className="py-2 text-right font-semibold text-amber-600">
                      {lang === 'en' ? 'Difference' : 'अंतर / वृद्धि'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono-tabular dark:divide-slate-800">
                  <tr>
                    <td className="py-2.5 font-sans font-semibold text-slate-800 dark:text-slate-200">
                      {lang === 'en' ? 'Basic Pay' : 'मूल वेतन (Basic Pay)'}
                    </td>
                    <td className="py-2.5 text-right">{formatInr(calc.basic7)}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-700 dark:text-emerald-400">
                      {formatInr(calc.basic8)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-600">
                      +{formatInr(calc.basic8 - calc.basic7)} (+{calc.basicPctGain}%)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-sans text-slate-700 dark:text-slate-300">
                      {lang === 'en'
                        ? `DA (${currentDaPct}% vs ${startingDaPct}%)`
                        : `महंगाई भत्ता (${currentDaPct}% बनाम ${startingDaPct}%)`}
                    </td>
                    <td className="py-2.5 text-right">{formatInr(calc.da7)}</td>
                    <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                      {formatInr(calc.da8)}
                    </td>
                    <td className="py-2.5 text-right font-sans text-[11px] text-slate-500">
                      {lang === 'en' ? 'Merged in Basic' : 'बेसिक में समाहित'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-sans text-slate-700 dark:text-slate-300">
                      HRA ({hraPct}%)
                    </td>
                    <td className="py-2.5 text-right">{formatInr(calc.hra7)}</td>
                    <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                      {formatInr(calc.hra8)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-600">
                      +{formatInr(calc.hra8 - calc.hra7)}
                    </td>
                  </tr>
                  <tr className="bg-slate-50/70 font-bold dark:bg-slate-800/40">
                    <td className="py-2.5 font-sans text-slate-900 dark:text-white">
                      {lang === 'en' ? 'Gross Salary' : 'कुल सकल वेतन (Gross)'}
                    </td>
                    <td className="py-2.5 text-right">
                      <AnimatedNumber value={calc.gross7} format={formatInr} />
                    </td>
                    <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                      <AnimatedNumber value={calc.gross8} format={formatInr} />
                    </td>
                    <td className="py-2.5 text-right text-emerald-600">
                      <AnimatedNumber value={calc.gross8 - calc.gross7} format={formatInr} prefix="+" /> (+{calc.grossPctGain}%)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-sans text-slate-700 dark:text-slate-300">
                      {lang === 'en' ? 'Total Deductions' : 'कुल कटौतियां (GPF, SI, RGHS, Tax)'}
                    </td>
                    <td className="py-2.5 text-right text-rose-600">
                      <AnimatedNumber value={calc.totalDed7} format={formatInr} prefix="-" />
                    </td>
                    <td className="py-2.5 text-right text-rose-600">
                      <AnimatedNumber value={calc.totalDed8} format={formatInr} prefix="-" />
                    </td>
                    <td className="py-2.5 text-right text-slate-500">
                      <AnimatedNumber value={calc.totalDed8 - calc.totalDed7} format={formatInr} prefix="-" />
                    </td>
                  </tr>
                  <tr className="border-t-2 border-emerald-600/40 bg-emerald-50/60 text-sm font-extrabold dark:bg-emerald-950/30">
                    <td className="py-3 font-sans text-slate-900 dark:text-white">
                      {lang === 'en' ? 'Net In-Hand Salary' : 'शुद्ध इन-हैंड वेतन'}
                    </td>
                    <td className="py-3 text-right">
                      <AnimatedNumber value={calc.net7} format={formatInr} />
                    </td>
                    <td className="py-3 text-right text-emerald-700 dark:text-emerald-300">
                      <AnimatedNumber value={calc.net8} format={formatInr} />
                    </td>
                    <td className="py-3 text-right text-amber-600 dark:text-amber-400">
                      <AnimatedNumber value={calc.monthlyGain} format={formatInr} prefix="+" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Inline DA Order Comparison Table (58%->60% vs 60%->63%) + Cluster 2/3 Internal Links */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'en'
                    ? `Rajasthan DA Order Impact on Basic ${formatInr(calc.basic7)} (58%→60% vs 60%→63%)`
                    : `मूल वेतन ${formatInr(calc.basic7)} पर राजस्थान DA आदेश तुलना (58%→60% बनाम 60%→63%)`}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {lang === 'en'
                    ? 'Compare monthly DA hike and 3-month arrear before switching to 8th CPC projection.'
                    : '8वें वेतन आयोग से पहले 2% व 3% महंगाई भत्ता वृद्धि का मासिक व त्रैमासिक एरियर अंतर देखें।'}
                </p>
              </div>
              <a
                href="/da-order-rajasthan-ifms-salary-slip"
                onClick={(e) => handleLinkNav(e, '/da-order-rajasthan-ifms-salary-slip')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b453c] hover:underline dark:text-emerald-400"
              >
                <span>{lang === 'en' ? 'Full DA Order & IFMS Guide' : 'DA आदेश व IFMS गाइड'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2 pr-2 font-semibold">{lang === 'en' ? 'DA Revision' : 'DA संशोधन'}</th>
                    <th className="py-2 pr-2 font-semibold">{lang === 'en' ? 'Effective' : 'प्रभावी'}</th>
                    <th className="py-2 pr-2 text-right font-semibold">{lang === 'en' ? 'Monthly Extra' : 'मासिक वृद्धि'}</th>
                    <th className="py-2 pr-2 text-right font-semibold">{lang === 'en' ? '3-Mo Arrear' : '3 माह एरियर'}</th>
                    <th className="py-2 font-semibold">{lang === 'en' ? 'Cash vs GPF Rule' : 'नकद / GPF नियम'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono-tabular dark:divide-slate-800">
                  {[
                    {
                      label: '58% → 60% (+2%)',
                      eff: '01-07-2025',
                      pct: 2,
                      ruleEn: 'Cash from order month · Arrear in GPF / GPF-2004',
                      ruleHi: 'आदेश माह से नकद · एरियर GPF / GPF-2004 में जमा',
                    },
                    {
                      label: '60% → 63% (+3%)',
                      eff: '01-01-2026',
                      pct: 3,
                      ruleEn: 'Cash in regular bill · Arrear to GPF / GPF-SAB per FD order',
                      ruleHi: 'नियमित बिल में नकद · एरियर नियमानुसार GPF / GPF-SAB में',
                    },
                  ].map((row) => {
                    const monthly = Math.round((calc.basic7 * row.pct) / 100);
                    return (
                      <tr key={row.label}>
                        <td className="py-2 pr-2 font-sans font-semibold text-slate-800 dark:text-slate-200">
                          {row.label}
                        </td>
                        <td className="py-2 pr-2 text-[11px] text-slate-600 dark:text-slate-400">
                          {row.eff}
                        </td>
                        <td className="py-2 pr-2 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                          +{formatInr(monthly)}
                        </td>
                        <td className="py-2 pr-2 text-right font-bold">{formatInr(monthly * 3)}</td>
                        <td className="py-2 font-sans text-[11px] text-slate-600 dark:text-slate-300">
                          {lang === 'en' ? row.ruleEn : row.ruleHi}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Direct IFMS 3.0 / PayManager Salary Slip Quick Download Steps */}
            <div className="mt-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                {lang === 'en'
                  ? 'Quick IFMS 3.0 & PayManager Salary Slip Download Steps:'
                  : 'IFMS 3.0 एवं PayManager से वेतन पर्ची डाउनलोड के 4 चरण:'}
              </div>
              <ol className="mt-1.5 grid gap-1.5 text-[11px] text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                <li>
                  <strong className="font-mono-tabular text-emerald-700 dark:text-emerald-400">1.</strong>{' '}
                  {lang === 'en'
                    ? 'Login at sso.rajasthan.gov.in → open IFMS 3.0.'
                    : 'sso.rajasthan.gov.in पर लॉगिन कर IFMS 3.0 खोलें।'}
                </li>
                <li>
                  <strong className="font-mono-tabular text-emerald-700 dark:text-emerald-400">2.</strong>{' '}
                  {lang === 'en'
                    ? 'Open Access Workspace → Employee Self Service (ESS).'
                    : 'Access Workspace → Employee Self Service (ESS) चुनें।'}
                </li>
                <li>
                  <strong className="font-mono-tabular text-emerald-700 dark:text-emerald-400">3.</strong>{' '}
                  {lang === 'en'
                    ? 'Go to Reports → Pay Slip / GA-55 → select FY & Month.'
                    : 'Reports → Pay Slip / GA-55 में वर्ष व माह चुनें।'}
                </li>
                <li>
                  <strong className="font-mono-tabular text-emerald-700 dark:text-emerald-400">4.</strong>{' '}
                  {lang === 'en'
                    ? 'Click Download PDF (pre-2024 slips via paymanager.rajasthan.gov.in).'
                    : 'Download PDF पर क्लिक करें (पुराने बिल PayManager से लें)।'}
                </li>
              </ol>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
              <a
                href="/da-order-rajasthan-ifms-salary-slip"
                onClick={(e) => handleLinkNav(e, '/da-order-rajasthan-ifms-salary-slip')}
                className="inline-flex items-center gap-1 font-semibold text-[#0b453c] hover:underline dark:text-emerald-400"
              >
                <span>{lang === 'en' ? 'IFMS 3.0 PayManager Slip & DA Orders' : 'IFMS 3.0 पे-मैनेजर पर्ची व DA आदेश'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <a
                href="/macp-9-18-27-selection-grade-forms"
                onClick={(e) => handleLinkNav(e, '/macp-9-18-27-selection-grade-forms')}
                className="inline-flex items-center gap-1 font-semibold text-[#0b453c] hover:underline dark:text-emerald-400"
              >
                <span>{lang === 'en' ? 'MACP & 9-18-27 Selection Grade Forms' : 'MACP व 9-18-27 चयनित वेतनमान फ़ॉर्म'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <a
                href="/compare/7th-cpc-vs-8th-cpc-rajasthan"
                onClick={(e) => handleLinkNav(e, '/compare/7th-cpc-vs-8th-cpc-rajasthan')}
                className="inline-flex items-center gap-1 font-semibold text-[#0b453c] hover:underline dark:text-emerald-400"
              >
                <span>{lang === 'en' ? '7th vs 8th CPC Matrix' : '7th बनाम 8th CPC तुलना'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
