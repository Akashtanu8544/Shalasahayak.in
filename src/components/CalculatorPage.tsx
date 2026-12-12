import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, FileDown, Pin, Printer, RotateCcw, Sparkles } from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import { UI_COPY } from '../data/i18n';
import { CALCULATORS } from '../data/portalsAndTools';
import {
  RAJASTHAN_PAY_MATRIX,
  getGpfMinimumSlab,
  getRghsSlab,
  getSiStandardSlab,
} from '../data/rajasthanPayMatrix';
import { getSubdomainById } from '../data/subdomains';
import type { CalculatorId, Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { getCalculatorHref, getSubdomainHref, isPlainLeftClick } from '../utils/routes';
import { exportFormattedSalarySlipPdf } from '../utils/salaryAndFixationPdf';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { StepWizardBar, StepWizardNavFooter, type WizardStepItem } from './ui/StepWizard';

interface CalculatorPageProps {
  activeCalculator: CalculatorId;
  lang: Language;
  onSelectCalculator: (id: CalculatorId) => void;
  onNavigatePath: (href: string) => void;
}

const CALC_STEPS: WizardStepItem[] = [
  {
    id: 'inputs',
    label: { hi: 'मान दर्ज करें', en: 'Enter Inputs' },
    shortLabel: { hi: 'मान भरें', en: 'Inputs' },
  },
  {
    id: 'results',
    label: { hi: 'गणना परिणाम व विवरण', en: 'Result & Breakdown' },
    shortLabel: { hi: 'गणना परिणाम', en: 'Results' },
  },
  {
    id: 'preview',
    label: { hi: 'प्रीव्यू एवं प्रिंट / PDF', en: 'Preview & Print / PDF' },
    shortLabel: { hi: 'प्रीव्यू / PDF', en: 'Preview & PDF' },
  },
];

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
  if (dob.getDate() === 1) {
    return new Date(retireYear, retireMonth, 0);
  }
  return new Date(retireYear, retireMonth + 1, 0);
}

export function CalculatorPage({
  activeCalculator,
  lang,
  onSelectCalculator,
  onNavigatePath,
}: CalculatorPageProps) {
  const copy = UI_COPY[lang];
  const isHi = lang === 'hi';
  const { employees, schoolProfile } = useSchoolData();
  const { isPinned, togglePin } = useUserPrefs();
  const toolKey = `calc:${activeCalculator}`;
  const pinned = isPinned(toolKey);

  const [step, setStep] = useState(0);
  const [copied, setCopied] = useState(false);

  // 1. MDM State
  const [primaryStudents, setPrimaryStudents] = useState('65');
  const [upperPrimaryStudents, setUpperPrimaryStudents] = useState('48');
  const [workingDays, setWorkingDays] = useState('22');

  // 2. Salary State
  const [empName, setEmpName] = useState('');
  const [empId, setEmpId] = useState('');
  const [empPost, setEmpPost] = useState('Teacher Grade III');
  const [payLevel, setPayLevel] = useState('L-10');
  const [salaryMonth, setSalaryMonth] = useState('December 2026');
  const [basicPay, setBasicPay] = useState('44300');
  const [daPercent, setDaPercent] = useState('63');
  const [hraPercent, setHraPercent] = useState<9 | 10 | 18 | 20>(10);
  const [gpfDeduction, setGpfDeduction] = useState('2850');
  const [siDeduction, setSiDeduction] = useState('2200');
  const [rghsDeduction, setRghsDeduction] = useState('658');
  const [incomeTaxDeduction, setIncomeTaxDeduction] = useState('0');

  // 3. Age & Retirement State
  const [dob, setDob] = useState('1986-07-15');
  const [asOfDate, setAsOfDate] = useState('2026-12-01');

  // 4. Exam Grade State
  const [maxMarks, setMaxMarks] = useState('600');
  const [obtainedMarks, setObtainedMarks] = useState('468');

  useEffect(() => {
    setCopied(false);
    setStep(0);
  }, [activeCalculator]);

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

  const salaryCalc = useMemo(() => {
    const basic = clampNonNegative(basicPay, 300000);
    const daRate = clampNonNegative(daPercent, 150);
    const daAmt = Math.round((basic * daRate) / 100);
    const hraAmt = Math.round((basic * hraPercent) / 100);
    const gross = basic + daAmt + hraAmt;
    const gpf = clampNonNegative(gpfDeduction, 150000);
    const si = clampNonNegative(siDeduction, 50000);
    const rghs = clampNonNegative(rghsDeduction, 10000);
    const tax = clampNonNegative(incomeTaxDeduction, 150000);
    const deductions = gpf + si + rghs + tax;
    const net = Math.max(0, gross - deductions);
    return { basic, daRate, daAmt, hraAmt, gross, gpf, si, rghs, tax, deductions, net };
  }, [basicPay, daPercent, hraPercent, gpfDeduction, siDeduction, rghsDeduction, incomeTaxDeduction]);

  const handleAutoRajasthanSlabs = () => {
    const basic = clampNonNegative(basicPay, 300000);
    setGpfDeduction(String(getGpfMinimumSlab(basic)));
    setSiDeduction(String(getSiStandardSlab(basic)));
    setRghsDeduction(String(getRghsSlab(basic)));
  };

  const handleSelectDbEmployee = (id: string) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    setEmpName(emp.name);
    setEmpId(emp.empId);
    if (emp.post) setEmpPost(emp.post);
    if (emp.payLevel) setPayLevel(emp.payLevel);
    const parsed = Number(emp.basicPay.replace(/[^0-9.]/g, ''));
    if (parsed > 0) {
      setBasicPay(String(parsed));
      setGpfDeduction(String(getGpfMinimumSlab(parsed)));
      setSiDeduction(String(getSiStandardSlab(parsed)));
      setRghsDeduction(String(getRghsSlab(parsed)));
    }
  };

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

  const activeMeta = CALCULATORS.find((c) => c.id === activeCalculator) ?? CALCULATORS[0];
  const parentDesk = getSubdomainById(activeMeta.subdomainId);

  const handleReset = () => {
    if (activeCalculator === 'mdm') {
      setPrimaryStudents('65');
      setUpperPrimaryStudents('48');
      setWorkingDays('22');
    } else if (activeCalculator === 'salary') {
      setBasicPay('44300');
      setDaPercent('63');
      setHraPercent(10);
      setGpfDeduction('2850');
      setSiDeduction('2200');
      setRghsDeduction('658');
      setIncomeTaxDeduction('0');
      setPayLevel('L-10');
      setSalaryMonth('December 2026');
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
        title: isHi ? 'राजस्थान 7वाँ वेतनमान वेतन पर्ची (Salary Slip)' : 'Rajasthan 7th Pay Salary Estimate Slip',
        subtitle: `${empName ? `${empName} · ` : ''}${payLevel} | ${salaryMonth} | Basic: ₹${salaryCalc.basic.toLocaleString('en-IN')} | DA: ${daPercent}% | HRA: ${hraPercent}%`,
        columns: isHi ? ['वेतन घटक', 'प्रकार', 'मासिक राशि (₹)'] : ['Salary Component', 'Type', 'Monthly Amount (₹)'],
        rows: [
          ['Basic Pay', 'Earning', salaryCalc.basic.toLocaleString('en-IN')],
          [`Dearness Allowance (${daPercent}%)`, 'Earning', salaryCalc.daAmt.toLocaleString('en-IN')],
          [`House Rent Allowance (${hraPercent}%)`, 'Earning', salaryCalc.hraAmt.toLocaleString('en-IN')],
          ['Gross Monthly Salary', 'Subtotal', salaryCalc.gross.toLocaleString('en-IN')],
          ['GPF / NPS', 'Deduction', `-${salaryCalc.gpf.toLocaleString('en-IN')}`],
          ['State Insurance (SI)', 'Deduction', `-${salaryCalc.si.toLocaleString('en-IN')}`],
          ['RGHS', 'Deduction', `-${salaryCalc.rghs.toLocaleString('en-IN')}`],
          ...(salaryCalc.tax > 0
            ? [['Income Tax / TDS', 'Deduction', `-${salaryCalc.tax.toLocaleString('en-IN')}`]]
            : []),
        ],
        summaryRow: ['ESTIMATED NET TAKE-HOME PAY', 'Net', `₹${salaryCalc.net.toLocaleString('en-IN')}`],
        fileName: 'rajasthan-salary-slip.pdf',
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

  const previewTable = buildPdfData();

  const exportFormattedSalarySlip = () => {
    exportFormattedSalarySlipPdf(
      {
        schoolName: schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan',
        empName,
        empId,
        designation: empPost,
        payLevel,
        salaryMonth,
        hraCategoryLabel: hraPercent >= 18 ? 'Y-Class City' : 'Z-Class / Other',
        basicPay: salaryCalc.basic,
        daPercent: salaryCalc.daRate,
        daAmount: salaryCalc.daAmt,
        hraPercent,
        hraAmount: salaryCalc.hraAmt,
        grossPay: salaryCalc.gross,
        gpfDeduction: salaryCalc.gpf,
        siDeduction: salaryCalc.si,
        rghsDeduction: salaryCalc.rghs,
        incomeTaxDeduction: salaryCalc.tax,
        totalDeductions: salaryCalc.deductions,
        netPay: salaryCalc.net,
        note: activeMeta.ruleReference[lang],
      },
      lang
    );
  };

  const handleExportPdf = () => {
    if (activeCalculator === 'salary') {
      exportFormattedSalarySlip();
      return;
    }
    exportTablePdf({
      ...previewTable,
      notes: [activeMeta.ruleReference.en],
      signatures: ['Prepared By', 'Headmaster / Principal'],
      orientation: 'portrait',
    });
  };

  const handlePrintSheet = () => {
    if (activeCalculator === 'salary') {
      exportFormattedSalarySlip();
      return;
    }
    printBilingualPdfSheet({
      ...previewTable,
      notes: [activeMeta.ruleReference[lang]],
      signatures: lang === 'hi' ? ['तैयारकर्ता', 'संस्थाप्रधान'] : ['Prepared By', 'Principal'],
      orientation: 'portrait',
    });
  };

  const quickHighlightLabel =
    activeCalculator === 'mdm'
      ? `${isHi ? 'कुल राशि' : 'Total'}: ${formatInr(mdmCalc.totalCost)} · ${mdmCalc.totalGrainKg.toFixed(2)} ${isHi ? 'किग्रा' : 'kg'}`
      : activeCalculator === 'salary'
        ? `${isHi ? 'शुद्ध वेतन' : 'Net Pay'}: ${formatInr(salaryCalc.net)}`
        : activeCalculator === 'age-retirement'
          ? `${isHi ? 'सेवानिवृत्ति' : 'Retirement'}: ${ageCalc.formattedRetireDate}`
          : `${examCalc.pct.toFixed(2)}% · ${examCalc.grade} (${examCalc.division[lang]})`;

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 pt-3.5 sm:px-7 sm:pt-8 lg:px-10">
      {/* Crawl-friendly Breadcrumb (desktop) + compact back link (mobile) */}
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)] sm:mb-4 sm:gap-2">
        <a
          href="/"
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onNavigatePath('/');
            }
          }}
          className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.backToMainHub}
        </a>
        <span aria-hidden="true" className="hidden sm:inline">/</span>
        <a
          href={getSubdomainHref(parentDesk.id)}
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onNavigatePath(getSubdomainHref(parentDesk.id));
            }
          }}
          className="hidden font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline sm:inline"
        >
          {parentDesk.navLabel[lang]}
        </a>
        <span aria-hidden="true">/</span>
        <span className="truncate font-semibold text-[var(--text-primary)]">{activeMeta.shortName[lang]}</span>
      </nav>

      {/* Signature Dark Emerald-to-Navy Banner */}
      <section className="desk-banner flex flex-col justify-between gap-3 rounded-2xl px-4 py-3.5 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:px-7 sm:py-6">
        <div className="min-w-0">
          <p className="hidden text-xs font-semibold text-emerald-200 sm:block">{copy.calculatorDrawerTitle}</p>
          <h1 className="text-base font-bold tracking-tight text-[var(--banner-title)] sm:mt-1 sm:text-2xl">
            {activeMeta.name[lang]}
          </h1>
          <p className="mt-1 hidden text-xs leading-relaxed text-[var(--banner-subtitle)] sm:block sm:text-sm">
            {activeMeta.summary[lang]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => togglePin(toolKey)}
            className={`inline-flex h-8.5 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold whitespace-nowrap sm:h-9 sm:px-3 ${
              pinned
                ? 'border-amber-300/60 bg-amber-400/20 text-amber-100'
                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{pinned ? (isHi ? 'पिन है' : 'Pinned') : isHi ? 'पिन' : 'Pin'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            title={copy.resetInputs}
            aria-label={copy.resetInputs}
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 sm:h-9 sm:w-9"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handlePrintSheet}
            title="Print / Hindi PDF"
            aria-label="Print Report"
            className="inline-flex h-8.5 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 text-xs font-semibold text-white hover:bg-white/20 sm:h-9 sm:px-3"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{lang === 'hi' ? 'प्रिंट' : 'Print'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-3.5 text-xs font-bold text-slate-950 transition-opacity hover:opacity-90 sm:h-9 sm:px-4"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>PDF</span>
          </button>
        </div>
      </section>

      {/* Crawlable Full-Page Calculator Switcher Tabs */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:mt-4 sm:gap-2">
        {CALCULATORS.map((calc) => {
          const isSelected = calc.id === activeCalculator;
          const href = getCalculatorHref(calc.id);
          return (
            <a
              key={calc.id}
              href={href}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onSelectCalculator(calc.id);
                }
              }}
              aria-current={isSelected ? 'page' : undefined}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-3.5 sm:py-2 ${
                isSelected
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {calc.shortName[lang]}
            </a>
          );
        })}
      </div>

      {/* Unified Step-by-Step Progress Bar */}
      <div className="mt-3 sm:mt-4">
        <StepWizardBar steps={CALC_STEPS} currentStep={step} onStepChange={setStep} lang={lang} />
      </div>

      {/* Main Step-by-Step Interactive Calculator Surface */}
      <section className="mt-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:mt-4 sm:p-7">
        {/* STEP 1: INPUTS */}
        {step === 0 && (
          <div className="space-y-5">
            {activeCalculator === 'mdm' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'प्राथमिक छात्र (बालवाटिका–5)' : 'Primary Students (Balvatika–V)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={primaryStudents}
                    onChange={(e) => setPrimaryStudents(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'उच्च प्राथमिक छात्र (कक्षा 6–8)' : 'Upper Primary Students (VI–VIII)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={upperPrimaryStudents}
                    onChange={(e) => setUpperPrimaryStudents(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'मासिक कार्यदिवस (1–31)' : 'Working Days (1–31)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={31}
                    value={workingDays}
                    onChange={(e) => setWorkingDays(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>
              </div>
            )}

            {activeCalculator === 'salary' && (
              <div className="space-y-4">
                {/* Optional Employee & Slip Metadata */}
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 sm:grid-cols-2 lg:grid-cols-5">
                  {employees.length > 0 && (
                    <label className="block sm:col-span-2 lg:col-span-5">
                      <span className="text-[11px] font-semibold text-[var(--accent-primary)]">
                        {isHi ? 'लोकल डेटाबेस से कार्मिक ऑटो-भरें' : 'Auto-fill from Local Staff DB'}
                      </span>
                      <select
                        defaultValue=""
                        onChange={(e) => handleSelectDbEmployee(e.target.value)}
                        className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
                      >
                        <option value="">{isHi ? '— मैन्युअल प्रविष्टि —' : '— Manual Entry —'}</option>
                        {employees.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.name} {e.empId ? `(${e.empId})` : ''} {e.payLevel ? `· ${e.payLevel}` : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="block">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'कार्मिक का नाम (PDF हेतु)' : 'Employee Name (for Slip)'}
                    </span>
                    <input
                      type="text"
                      value={empName}
                      onChange={(e) => setEmpName(e.target.value)}
                      placeholder={isHi ? 'उदा. रमेश कुमार शर्मा' : 'e.g. Ramesh Kumar Sharma'}
                      className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'एम्प्लॉई आईडी' : 'Employee ID'}
                    </span>
                    <input
                      type="text"
                      value={empId}
                      onChange={(e) => setEmpId(e.target.value)}
                      placeholder="RJJAI2018..."
                      className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'पदनाम' : 'Designation'}
                    </span>
                    <input
                      type="text"
                      value={empPost}
                      onChange={(e) => setEmpPost(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'पे-लेवल (RPS-2017)' : 'Pay Level'}
                    </span>
                    <select
                      value={payLevel}
                      onChange={(e) => setPayLevel(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
                    >
                      {RAJASTHAN_PAY_MATRIX.map((m) => (
                        <option key={m.level} value={m.level}>
                          {m.level}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'वेतन माह' : 'Salary Month'}
                    </span>
                    <input
                      type="text"
                      value={salaryMonth}
                      onChange={(e) => setSalaryMonth(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'मूल वेतन (Basic Pay ₹)' : 'Basic Pay (₹)'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={basicPay}
                      onChange={(e) => setBasicPay(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </label>

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        {isHi ? 'महंगाई भत्ता (DA %)' : 'Dearness Allowance (DA %)'}
                      </span>
                      <div className="flex items-center gap-1">
                        {['58', '60', '63'].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => setDaPercent(rate)}
                            className={`rounded px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold ${
                              daPercent === rate
                                ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                                : 'bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {rate}%
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={150}
                      value={daPercent}
                      onChange={(e) => setDaPercent(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'मकान किराया भत्ता (HRA)' : 'HRA Slab (Rajasthan)'}
                    </span>
                    <div className="mt-1.5 grid h-11 grid-cols-4 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
                      {([10, 20, 9, 18] as const).map((slab) => (
                        <button
                          key={slab}
                          type="button"
                          onClick={() => setHraPercent(slab)}
                          className={`rounded-lg text-xs font-bold font-mono-tabular transition-colors ${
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

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'मासिक कटौतियाँ (Deductions)' : 'Monthly Deductions'}
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoRajasthanSlabs}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-primary)] hover:opacity-90"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>{isHi ? 'ऑटो राजस्थान GPF/SI/RGHS स्लैब' : 'Auto Fill Rajasthan GPF/SI/RGHS Slabs'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <label className="block">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'जीपीएफ / एनपीएस (₹)' : 'GPF / NPS (₹)'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={gpfDeduction}
                      onChange={(e) => setGpfDeduction(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'राज्य बीमा (SI ₹)' : 'State Insurance (SI ₹)'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={siDeduction}
                      onChange={(e) => setSiDeduction(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'आरजीएचएस (RGHS ₹)' : 'RGHS (₹)'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={rghsDeduction}
                      onChange={(e) => setRghsDeduction(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'आयकर / TDS (₹)' : 'Income Tax / TDS (₹)'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={incomeTaxDeduction}
                      onChange={(e) => setIncomeTaxDeduction(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeCalculator === 'age-retirement' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'जन्मतिथि (Date of Birth)' : 'Date of Birth'}
                  </span>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'आयु गणना की संदर्भ तिथि' : 'Calculate Age As Of Date'}
                  </span>
                  <input
                    type="date"
                    value={asOfDate}
                    onChange={(e) => setAsOfDate(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </label>
              </div>
            )}

            {activeCalculator === 'exam-grade' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'पूर्णांक (Maximum Marks)' : 'Maximum Marks'}
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={maxMarks}
                      onChange={(e) => setMaxMarks(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {isHi ? 'प्राप्तांक (Obtained Marks)' : 'Obtained Marks'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={Number(maxMarks) || 10000}
                      value={obtainedMarks}
                      onChange={(e) => setObtainedMarks(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">
                    {isHi ? 'त्वरित पूर्णांक:' : 'Quick max marks:'}
                  </span>
                  {['100', '200', '500', '600'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMaxMarks(preset)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono-tabular font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Instant live metric readout strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {isHi ? 'त्वरित गणना:' : 'Instant calculation:'}
              </span>
              {activeCalculator === 'salary' ? (
                <span className="font-mono-tabular text-sm font-bold text-[var(--accent-primary)]">
                  {isHi ? 'शुद्ध वेतन: ' : 'Net Salary: '}
                  <AnimatedNumber value={salaryCalc.net} format={formatInr} animateOnMount={false} />
                </span>
              ) : (
                <span className="font-mono-tabular text-sm font-bold text-[var(--accent-primary)]">
                  {quickHighlightLabel}
                </span>
              )}
            </div>

            <StepWizardNavFooter
              currentStep={step}
              totalSteps={CALC_STEPS.length}
              onPrev={() => setStep(0)}
              onNext={() => setStep(1)}
              lang={lang}
              nextLabel={isHi ? 'चरण 2: विस्तृत परिणाम देखें' : 'Step 2: View Breakdown'}
            />
          </div>
        )}

        {/* STEP 2: RESULTS & BREAKDOWN */}
        {step === 1 && (
          <div className="space-y-5">
            {activeCalculator === 'mdm' && (
              <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi ? 'कुल कन्वर्जन राशि' : 'Total Cooking Cost'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--accent-primary)]">
                      {formatInr(mdmCalc.totalCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi ? 'कुल खाद्यान्न (गेहूँ/चावल)' : 'Total Foodgrain'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
                      {mdmCalc.totalGrainKg.toFixed(2)} {isHi ? 'किग्रा' : 'kg'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi ? 'केंद्र (60%) / राज्य (40%)' : 'Centre (60%) / State (40%)'}
                    </p>
                    <p className="mt-1.5 font-mono-tabular text-sm font-semibold text-[var(--text-secondary)]">
                      {formatInr(mdmCalc.centreShare)} / {formatInr(mdmCalc.stateShare)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 p-5 text-sm sm:grid-cols-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {isHi ? 'प्राथमिक राशि (₹6.78)' : 'Primary Cost (₹6.78)'}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {formatInr(mdmCalc.pCost)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {isHi ? 'प्राथमिक खाद्यान्न (100g)' : 'Primary Grain (100g)'}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {mdmCalc.pGrainKg.toFixed(2)} {isHi ? 'किग्रा' : 'kg'}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {isHi ? 'उच्च प्राथमिक राशि (₹10.17)' : 'Upper Primary Cost (₹10.17)'}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {formatInr(mdmCalc.upCost)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {isHi ? 'उच्च प्राथमिक खाद्यान्न (150g)' : 'Upper Primary Grain (150g)'}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {mdmCalc.upGrainKg.toFixed(2)} {isHi ? 'किग्रा' : 'kg'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeCalculator === 'salary' && (
              <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi ? 'अनुमानित शुद्ध वेतन' : 'Estimated Net Pay'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--accent-primary)]">
                      <AnimatedNumber value={salaryCalc.net} format={formatInr} />
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi ? 'सकल मासिक वेतन' : 'Gross Monthly Pay'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
                      <AnimatedNumber value={salaryCalc.gross} format={formatInr} />
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi ? 'कुल कटौती' : 'Total Deductions'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xl font-semibold text-[var(--accent-heritage)]">
                      <AnimatedNumber value={salaryCalc.deductions} format={formatInr} prefix="− " />
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 p-5 text-sm sm:grid-cols-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {isHi ? `महंगाई भत्ता (${daPercent}%)` : `DA (${daPercent}%)`}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      <AnimatedNumber value={salaryCalc.daAmt} format={formatInr} />
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      {isHi ? `मकान किराया भत्ता (${hraPercent}%)` : `HRA (${hraPercent}%)`}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      <AnimatedNumber value={salaryCalc.hraAmt} format={formatInr} />
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-4">
                  <span className="text-xs text-[var(--text-muted)]">
                    {isHi
                      ? 'IFMS 3.0 प्रारूप में आधिकारिक A4 वेतन पर्ची PDF तैयार करें'
                      : 'Generate a clean IFMS 3.0 formatted A4 Salary Slip PDF'}
                  </span>
                  <button
                    type="button"
                    onClick={exportFormattedSalarySlip}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isHi ? 'फॉर्मेटेड सैलरी स्लिप PDF' : 'Export Formatted Salary Slip PDF'}</span>
                  </button>
                </div>
              </div>
            )}

            {activeCalculator === 'age-retirement' && (
              <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi ? 'संदर्भ तिथि पर सटीक आयु' : 'Exact Age on Reference Date'}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xl font-bold text-[var(--text-primary)]">
                      {ageCalc.exactAge
                        ? isHi
                          ? `${ageCalc.exactAge.years} वर्ष, ${ageCalc.exactAge.months} माह, ${ageCalc.exactAge.days} दिन`
                          : `${ageCalc.exactAge.years} yrs, ${ageCalc.exactAge.months} mos, ${ageCalc.exactAge.days} days`
                        : isHi
                          ? 'मान्य तिथि चुनें'
                          : 'Select valid dates'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi ? '60 वर्ष सेवानिवृत्ति तिथि (RSR)' : '60-Year Retirement Date (RSR)'}
                    </p>
                    <p className="mt-1 text-xl font-bold text-[var(--accent-primary)]">
                      {ageCalc.formattedRetireDate}
                    </p>
                  </div>
                </div>

                {ageCalc.remaining && (
                  <div className="flex items-baseline justify-between gap-2 p-5 text-sm">
                    <span className="text-[var(--text-secondary)]">
                      {isHi ? 'शेष सेवा अवधि (संदर्भ तिथि से)' : 'Remaining Service (from reference date)'}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {isHi
                        ? `${ageCalc.remaining.years} वर्ष, ${ageCalc.remaining.months} माह, ${ageCalc.remaining.days} दिन`
                        : `${ageCalc.remaining.years} yrs, ${ageCalc.remaining.months} mos, ${ageCalc.remaining.days} days`}
                    </span>
                  </div>
                )}
              </div>
            )}

            {activeCalculator === 'exam-grade' && (
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {isHi ? 'प्रतिशत' : 'Percentage'}
                  </p>
                  <p className="mt-1 font-mono-tabular text-3xl font-bold text-[var(--accent-primary)]">
                    {examCalc.pct.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {isHi ? 'सीसीई ग्रेड' : 'CCE Grade'}
                  </p>
                  <p className="mt-1 font-mono-tabular text-3xl font-bold text-[var(--accent-heritage)]">
                    {examCalc.grade}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {isHi ? 'बोर्ड श्रेणी' : 'Division'}
                  </p>
                  <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                    {examCalc.division[lang]}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                <span className="font-semibold text-[var(--text-secondary)]">{copy.ruleNoteLabel}:</span>{' '}
                {activeMeta.ruleReference[lang]}
              </p>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] sm:self-auto"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? copy.copiedSummary : copy.copySummary}</span>
              </button>
            </div>

            <StepWizardNavFooter
              currentStep={step}
              totalSteps={CALC_STEPS.length}
              onPrev={() => setStep(0)}
              onNext={() => setStep(2)}
              lang={lang}
              nextLabel={isHi ? 'चरण 3: प्रीव्यू एवं PDF' : 'Step 3: Preview & Export'}
            />
          </div>
        )}

        {/* STEP 3: PRINTABLE VERIFICATION PREVIEW & EXPORT */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  {previewTable.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">{previewTable.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? copy.copiedSummary : copy.copySummary}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintSheet}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{isHi ? 'प्रिंट / हिंदी PDF' : 'Print Sheet'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>{isHi ? 'PDF डाउनलोड करें' : 'Download PDF'}</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                  <tr>
                    {previewTable.columns.map((col) => (
                      <th key={col} className="border-b border-[var(--border-subtle)] px-4 py-2.5 font-bold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {previewTable.rows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-2.5 text-[var(--text-primary)] ${cIdx > 0 ? 'font-mono-tabular' : 'font-medium'}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {previewTable.summaryRow && (
                    <tr className="bg-[var(--bg-canvas)] font-bold">
                      {previewTable.summaryRow.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-3 text-[var(--accent-primary)] ${cIdx > 0 ? 'font-mono-tabular' : ''}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <StepWizardNavFooter
              currentStep={step}
              totalSteps={CALC_STEPS.length}
              onPrev={() => setStep(1)}
              onNext={() => setStep(2)}
              lang={lang}
              prevLabel={isHi ? 'परिणाम देखें' : 'Back to Breakdown'}
            />
          </div>
        )}
      </section>
    </div>
  );
}
