import { useMemo, useState } from 'react';
import {
  ArrowLeft,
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

interface EighthCpcCalculatorProps {
  lang: Language;
  onBack: () => void;
  onOpenDataHub: () => void;
}

const FITMENT_PRESETS = [
  { value: 1.92, en: '1.92x (Conservative Proposal)', hi: '1.92x (न्यूनतम संभावित फ़ैक्टर)' },
  { value: 2.08, en: '2.08x (Moderate Estimate)', hi: '2.08x (मध्यम अनुमानित फ़ैक्टर)' },
  { value: 2.22, en: '2.22x (Most Discussed 8th CPC)', hi: '2.22x (चर्चित 8वां CPC फ़ैक्टर / Most Discussed)' },
  { value: 2.57, en: '2.57x (7th CPC Equivalent)', hi: '2.57x (7वें वेतन आयोग समतुल्य)' },
  { value: 2.86, en: '2.86x (Employee Union Demand)', hi: '2.86x (कर्मचारी संघ प्रस्तावित)' },
  { value: 3.0, en: '3.00x (Upper Projection)', hi: '3.00x (उच्चतम अनुमान)' },
];

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function EighthCpcCalculator({ lang, onBack, onOpenDataHub }: EighthCpcCalculatorProps) {
  const { employees, schoolProfile } = useSchoolData();

  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [empCode, setEmpCode] = useState('');

  const [payLevel, setPayLevel] = useState('L-10');
  const [currentBasic, setCurrentBasic] = useState<number>(38000);
  const [currentDaPct, setCurrentDaPct] = useState<number>(60);
  const [hraPct, setHraPct] = useState<number>(10);

  const [gpfDed, setGpfDed] = useState<number>(2100);
  const [siDed, setSiDed] = useState<number>(2200);
  const [rghsDed, setRghsDed] = useState<number>(440);
  const [taxDed, setTaxDed] = useState<number>(2000);

  const [fitmentFactor, setFitmentFactor] = useState<number>(2.22);
  const [startingDaPct, setStartingDaPct] = useState<number>(3);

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
    setCurrentDaPct(60);
    setHraPct(10);
    setGpfDed(2100);
    setSiDed(2200);
    setRghsDed(440);
    setTaxDed(2000);
    setFitmentFactor(2.22);
    setStartingDaPct(3);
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
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      {/* Dark Emerald-Navy Header matching user's 8th CPC reference */}
      <div className="desk-banner rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Calculator className="h-5 w-5 text-[#f6c445]" />
                <h1 className="text-lg font-bold text-[#f6c445] sm:text-xl">
                  {lang === 'en'
                    ? '8th CPC Salary Comparison Calculator'
                    : '8वां वेतन आयोग (8th CPC) वेतन तुलना कैलकुलेटर'}
                </h1>
              </div>
              <p className="mt-0.5 text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Compare current Rajasthan 7th CPC salary with projected 8th CPC fitment factors (1.92x–3.00x)'
                  : 'कस्टम इनपुट व चर्चित फ़िटमेंट फ़ैक्टर (1.92x से 3.00x) के साथ वर्तमान 7वें व संभावित 8वें वेतन की तुलना'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{lang === 'en' ? 'Reset' : 'रीसेट'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportComparisonPdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>{lang === 'en' ? 'Download PDF' : 'तुलना PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportComparisonPdf('print')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Print Slip' : 'पर्ची प्रिंट'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Optional Local DB Quick Employee Picker */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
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
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-5 lg:col-span-5">
          {/* Card 1: Current 7th CPC Inputs */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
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
                  {[50, 53, 55, 60].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setCurrentDaPct(v)}
                      className={`rounded-lg px-2 py-1 font-mono-tabular text-xs font-bold transition ${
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
                    {lang === 'en' ? 'HRA %' : 'एचआरए %'}
                  </span>
                  <span className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                    {hraPct}%
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {[
                    { v: 10, l: '10% (Z)' },
                    { v: 20, l: '20% (Y)' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => setHraPct(opt.v)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        hraPct === opt.v
                          ? 'bg-[#0b453c] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                  <input
                    type="number"
                    value={hraPct}
                    onChange={(e) => setHraPct(Number(e.target.value))}
                    className="w-14 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
            </div>

            {/* Deductions */}
            <div className="space-y-1.5 pt-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'en' ? 'Current Deductions (₹)' : 'वर्तमान कटौतियां (₹)'}
              </span>
              <div className="grid grid-cols-4 gap-2">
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
              <option value="custom">Custom Factor ({fitmentFactor}x)</option>
            </select>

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
                  {formatInr(calc.basic8)}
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
        <div className="space-y-4 lg:col-span-7">
          {/* 2 Top Net Cards */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {lang === 'en' ? 'Current Net In-Hand (7th CPC)' : 'वर्तमान नेट इन-हैंड (7th CPC)'}
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-white">
                {formatInr(calc.net7)}
              </p>
              <p className="mt-1 font-mono-tabular text-xs text-slate-500">
                {lang === 'en' ? 'Gross:' : 'ग्रॉस:'} {formatInr(calc.gross7)}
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
                {formatInr(calc.net8)}
              </p>
              <p className="mt-1 font-mono-tabular text-xs text-emerald-700/80 dark:text-emerald-400">
                {lang === 'en' ? 'Gross:' : 'ग्रॉस:'} {formatInr(calc.gross8)}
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
                  +{formatInr(calc.monthlyGain)}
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
                  +{formatInr(calc.annualGain)} / {lang === 'en' ? 'yr' : 'वर्ष'}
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
                    <td className="py-2.5 text-right">{formatInr(calc.gross7)}</td>
                    <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                      {formatInr(calc.gross8)}
                    </td>
                    <td className="py-2.5 text-right text-emerald-600">
                      +{formatInr(calc.gross8 - calc.gross7)} (+{calc.grossPctGain}%)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-sans text-slate-700 dark:text-slate-300">
                      {lang === 'en' ? 'Total Deductions' : 'कुल कटौतियां (GPF, SI, RGHS, Tax)'}
                    </td>
                    <td className="py-2.5 text-right text-rose-600">-{formatInr(calc.totalDed7)}</td>
                    <td className="py-2.5 text-right text-rose-600">-{formatInr(calc.totalDed8)}</td>
                    <td className="py-2.5 text-right text-slate-500">
                      -{formatInr(calc.totalDed8 - calc.totalDed7)}
                    </td>
                  </tr>
                  <tr className="border-t-2 border-emerald-600/40 bg-emerald-50/60 text-sm font-extrabold dark:bg-emerald-950/30">
                    <td className="py-3 font-sans text-slate-900 dark:text-white">
                      {lang === 'en' ? 'Net In-Hand Salary' : 'शुद्ध इन-हैंड वेतन'}
                    </td>
                    <td className="py-3 text-right">{formatInr(calc.net7)}</td>
                    <td className="py-3 text-right text-emerald-700 dark:text-emerald-300">
                      {formatInr(calc.net8)}
                    </td>
                    <td className="py-3 text-right text-amber-600 dark:text-amber-400">
                      +{formatInr(calc.monthlyGain)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
