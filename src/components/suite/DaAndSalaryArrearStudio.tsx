import { useMemo, useState } from 'react';
import {
  Calculator,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  Plus,
  Trash2,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useSchoolData } from '../../context/SchoolDataContext';
import {
  DA_PROGRESSION_HISTORY,
  RAJASTHAN_PAY_MATRIX,
  calculateDaArrear,
  getGpfMinimumSlab,
  getPayLevelInfo,
  getRghsSlab,
  getSiStandardSlab,
} from '../../data/rajasthanPayMatrix';
import type { Language } from '../../types/portal';
import { exportTablePdf } from '../../utils/pdfExport';
import { AnimatedNumber } from '../ui/AnimatedNumber';

interface DaAndSalaryArrearStudioProps {
  preset: string;
  lang: Language;
}

interface MultiMonthRow {
  id: string;
  month: string;
  drawnBasic: number;
  dueBasic: number;
  drawnDaPct: number;
  dueDaPct: number;
  hraPct: number;
  extraDeduction: number;
}

function downloadWordDoc(fileName: string, htmlBody: string, title: string) {
  const fullHtml = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="en"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:'Noto Sans Devanagari',Calibri,Arial,sans-serif;font-size:11pt;color:#0f172a;line-height:1.55;margin:24px;}h1,h2,h3{color:#0b4139;margin:6px 0;}table{width:100%;border-collapse:collapse;margin-top:12px;}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;font-size:10pt;}th{background:#f1f5f9;font-weight:700;}</style></head><body>${htmlBody}</body></html>`;
  const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.endsWith('.doc') ? fileName : `${fileName}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatInr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

function computeIncomeTaxFY2627(taxableIncome: number, regime: 'new' | 'old'): number {
  const inc = Math.max(0, Math.round(taxableIncome));
  let tax = 0;

  if (regime === 'new') {
    // FY 2026-27 New Tax Regime slabs (0-4L: 0%, 4-8L: 5%, 8-12L: 10%, 12-16L: 15%, 16-20L: 20%, 20-24L: 25%, >24L: 30%)
    if (inc <= 1200000) return 0; // Section 87A full rebate up to ₹12L taxable income
    const slabs: Array<[number, number]> = [
      [400000, 0],
      [800000, 0.05],
      [1200000, 0.1],
      [1600000, 0.15],
      [2000000, 0.2],
      [2400000, 0.25],
      [Infinity, 0.3],
    ];
    let prev = 0;
    for (const [limit, rate] of slabs) {
      if (inc > prev) {
        tax += (Math.min(inc, limit) - prev) * rate;
        prev = limit;
      }
    }
    // Marginal relief just above 12L
    if (inc > 1200000 && tax > inc - 1200000) {
      tax = inc - 1200000;
    }
  } else {
    // Old Regime slabs (0-2.5L: 0%, 2.5-5L: 5%, 5-10L: 20%, >10L: 30%)
    if (inc <= 500000) return 0; // Sec 87A rebate up to ₹5L
    if (inc > 250000) tax += (Math.min(inc, 500000) - 250000) * 0.05;
    if (inc > 500000) tax += (Math.min(inc, 1000000) - 500000) * 0.2;
    if (inc > 1000000) tax += (inc - 1000000) * 0.3;
  }

  return Math.round(tax * 1.04); // Including 4% Health & Education Cess
}

export function DaAndSalaryArrearStudio({ preset, lang }: DaAndSalaryArrearStudioProps) {
  const { employees, schoolProfile } = useSchoolData();

  // Common employee metadata (autofills from Local Data Hub if picked)
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empId, setEmpId] = useState('');
  const [empPost, setEmpPost] = useState('Teacher Grade III (L-10)');
  const [payLevel, setPayLevel] = useState('L-10');
  const [basicPay, setBasicPay] = useState(38100);
  const [schoolName, setSchoolName] = useState(
    schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan'
  );
  const [orderNo, setOrderNo] = useState('PEEO/ARREAR/2026-27/104');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().slice(0, 10));

  // DA Arrear specific state
  const defaultDrawn = preset === 'da-58-60' ? 58 : preset === 'general-da' ? 55 : 60;
  const defaultDue = preset === 'da-58-60' ? 60 : preset === 'general-da' ? 63 : 63;
  const [drawnRate, setDrawnRate] = useState(defaultDrawn);
  const [dueRate, setDueRate] = useState(defaultDue);
  const [months, setMonths] = useState(3);
  const [periodLabel, setPeriodLabel] = useState(
    preset === 'da-58-60' ? 'Jul 2025 – Sep 2025' : 'Jan 2026 – Mar 2026'
  );
  const [creditMode, setCreditMode] = useState<'gpf-2004' | 'cash'>('gpf-2004');
  const [gpfTransferPct, setGpfTransferPct] = useState(100);

  // PL Surrender state
  const [surrenderDays, setSurrenderDays] = useState(15);
  const [surrenderMonth, setSurrenderMonth] = useState('February 2026');

  // Multi-month Due/Drawn rows
  const [multiRows, setMultiRows] = useState<MultiMonthRow[]>([
    { id: 'm1', month: 'Jan 2026', drawnBasic: 38100, dueBasic: 39200, drawnDaPct: 60, dueDaPct: 63, hraPct: 10, extraDeduction: 0 },
    { id: 'm2', month: 'Feb 2026', drawnBasic: 38100, dueBasic: 39200, drawnDaPct: 60, dueDaPct: 63, hraPct: 10, extraDeduction: 0 },
    { id: 'm3', month: 'Mar 2026', drawnBasic: 38100, dueBasic: 39200, drawnDaPct: 60, dueDaPct: 63, hraPct: 10, extraDeduction: 0 },
  ]);

  // GA-55 Income Tax FY 2026-27 state
  const [gaDaPct, setGaDaPct] = useState(63);
  const [gaHraPct, setGaHraPct] = useState(10);
  const [gaOtherAllow, setGaOtherAllow] = useState(0);
  const [gaArrearBonus, setGaArrearBonus] = useState(18000);
  const [gaSec80C, setGaSec80C] = useState(150000);
  const [gaSec80D, setGaSec80D] = useState(25000);
  const [gaHraExempt, setGaHraExempt] = useState(48000);
  const [gaHomeLoan24b, setGaHomeLoan24b] = useState(0);
  const [gaTdsPaid, setGaTdsPaid] = useState(18000);

  const handleSelectEmployee = (id: string) => {
    setSelectedEmpId(id);
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    setEmpName(emp.name);
    setEmpId(emp.empId);
    setEmpPost(emp.post);
    if (emp.payLevel) setPayLevel(emp.payLevel);
    const parsedBasic = Number(emp.basicPay.replace(/[^0-9.]/g, ''));
    if (parsedBasic > 0) setBasicPay(parsedBasic);
    if (emp.school) setSchoolName(emp.school);
  };

  const levelInfo = useMemo(() => getPayLevelInfo(payLevel), [payLevel]);

  // =========================================================================
  // 1. DA Arrear Calculators (60→63%, 58→60%, General Custom DA)
  // =========================================================================
  const daCalc = useMemo(
    () => calculateDaArrear(basicPay, drawnRate, dueRate, months),
    [basicPay, drawnRate, dueRate, months]
  );

  const gpfDepositAmount =
    creditMode === 'gpf-2004' ? Math.round((daCalc.totalArrear * gpfTransferPct) / 100) : 0;
  const cashPayableAmount = daCalc.totalArrear - gpfDepositAmount;

  const daMonthlyBreakdown = useMemo(() => {
    return Array.from({ length: Math.max(1, Math.min(24, months)) }, (_, idx) => ({
      index: idx + 1,
      monthLabel: lang === 'hi' ? `माह ${idx + 1}` : `Month ${idx + 1}`,
      basicPay,
      drawnDA: daCalc.drawnDA,
      dueDA: daCalc.dueDA,
      diff: daCalc.monthlyDiff,
    }));
  }, [months, basicPay, daCalc, lang]);

  // =========================================================================
  // 2. Master DA Progression 50% to 63%
  // =========================================================================
  const masterProgressionRows = useMemo(() => {
    return DA_PROGRESSION_HISTORY.map((step, idx) => {
      const prevRate = idx === 0 ? 46 : DA_PROGRESSION_HISTORY[idx - 1].rate;
      const calc = calculateDaArrear(basicPay, prevRate, step.rate, 3);
      return {
        ...step,
        prevRate,
        ...calc,
      };
    });
  }, [basicPay]);

  // =========================================================================
  // 3. 15-Day PL Surrender Arrear Difference
  // =========================================================================
  const plSurrenderResult = useMemo(() => {
    const baseBasicComponent = Math.round((basicPay / 30) * surrenderDays);
    const drawnDaAmt = Math.round((baseBasicComponent * drawnRate) / 100);
    const dueDaAmt = Math.round((baseBasicComponent * dueRate) / 100);
    return {
      baseBasicComponent,
      drawnTotal: baseBasicComponent + drawnDaAmt,
      dueTotal: baseBasicComponent + dueDaAmt,
      drawnDaAmt,
      dueDaAmt,
      arrearDiff: dueDaAmt - drawnDaAmt,
    };
  }, [basicPay, surrenderDays, drawnRate, dueRate]);

  // =========================================================================
  // 4. Multi-Month Due vs Drawn Salary Arrear
  // =========================================================================
  const multiMonthComputed = useMemo(() => {
    return multiRows.map((row) => {
      const drawnDa = Math.round((row.drawnBasic * row.drawnDaPct) / 100);
      const dueDa = Math.round((row.dueBasic * row.dueDaPct) / 100);
      const drawnHra = Math.round((row.drawnBasic * row.hraPct) / 100);
      const dueHra = Math.round((row.dueBasic * row.hraPct) / 100);
      const drawnGross = row.drawnBasic + drawnDa + drawnHra;
      const dueGross = row.dueBasic + dueDa + dueHra;
      const grossDiff = dueGross - drawnGross;
      const netDiff = grossDiff - row.extraDeduction;
      return { ...row, drawnDa, dueDa, drawnHra, dueHra, drawnGross, dueGross, grossDiff, netDiff };
    });
  }, [multiRows]);

  const multiTotals = useMemo(
    () =>
      multiMonthComputed.reduce(
        (acc, r) => ({
          drawnGross: acc.drawnGross + r.drawnGross,
          dueGross: acc.dueGross + r.dueGross,
          deduction: acc.deduction + r.extraDeduction,
          netDiff: acc.netDiff + r.netDiff,
        }),
        { drawnGross: 0, dueGross: 0, deduction: 0, netDiff: 0 }
      ),
    [multiMonthComputed]
  );

  // =========================================================================
  // 5. GA-55 Income Tax FY 2026-27
  // =========================================================================
  const ga55Summary = useMemo(() => {
    const monthlyDa = Math.round((basicPay * gaDaPct) / 100);
    const monthlyHra = Math.round((basicPay * gaHraPct) / 100);
    const monthlyGross = basicPay + monthlyDa + monthlyHra + gaOtherAllow;
    const annualGross = monthlyGross * 12 + gaArrearBonus;

    const rghsAnnual = getRghsSlab(basicPay) * 12;
    const gpfAnnual = getGpfMinimumSlab(basicPay) * 12;
    const siAnnual = getSiStandardSlab(basicPay) * 12;

    const newStdDed = 75000;
    const newTaxable = Math.max(0, annualGross - newStdDed);
    const newTax = computeIncomeTaxFY2627(newTaxable, 'new');

    const oldStdDed = 50000;
    const capped80C = Math.min(150000, Math.max(0, gaSec80C));
    const capped80D = Math.min(100000, Math.max(0, gaSec80D));
    const capped24b = Math.min(200000, Math.max(0, gaHomeLoan24b));
    const oldTotalDeductions = oldStdDed + capped80C + capped80D + gaHraExempt + capped24b;
    const oldTaxable = Math.max(0, annualGross - oldTotalDeductions);
    const oldTax = computeIncomeTaxFY2627(oldTaxable, 'old');

    const recommended = newTax <= oldTax ? 'new' : 'old';
    const bestTax = Math.min(newTax, oldTax);
    const balancePayable = Math.max(0, bestTax - gaTdsPaid);

    return {
      monthlyDa,
      monthlyHra,
      monthlyGross,
      annualGross,
      rghsAnnual,
      gpfAnnual,
      siAnnual,
      newTaxable,
      newTax,
      oldTotalDeductions,
      oldTaxable,
      oldTax,
      recommended,
      bestTax,
      balancePayable,
    };
  }, [basicPay, gaDaPct, gaHraPct, gaOtherAllow, gaArrearBonus, gaSec80C, gaSec80D, gaHraExempt, gaHomeLoan24b, gaTdsPaid]);

  // =========================================================================
  // Export Handlers (Excel .XLSX + Bilingual PDF Preview + Word .DOC)
  // =========================================================================
  const exportDaExcel = () => {
    const wb = XLSX.utils.book_new();
    const rows = [
      ['ShalaSahayak.in — Rajasthan DA Arrear Calculation Sheet'],
      ['Employee Name', empName || 'N/A', 'Employee ID', empId || 'N/A'],
      ['School / Office', schoolName, 'Pay Level', payLevel],
      ['Period', periodLabel, 'DA Revision', `${drawnRate}% -> ${dueRate}%`],
      [],
      ['Month', 'Basic Pay (Rs.)', `Drawn DA (${drawnRate}%)`, `Due DA (${dueRate}%)`, 'Monthly Difference (Rs.)'],
      ...daMonthlyBreakdown.map((r) => [r.monthLabel, r.basicPay, r.drawnDA, r.dueDA, r.diff]),
      ['TOTAL', '', daCalc.drawnDA * months, daCalc.dueDA * months, daCalc.totalArrear],
      [],
      ['GPF-2004 Transfer (Rs.)', gpfDepositAmount, 'Cash Payable (Rs.)', cashPayableAmount],
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'DA Arrear');
    XLSX.writeFile(wb, `ShalaSahayak-DA-Arrear-${drawnRate}-to-${dueRate}.xlsx`);
  };

  const exportDaPdf = () => {
    exportTablePdf({
      lang,
      title:
        lang === 'hi'
          ? `महंगाई भत्ता एरियर गणना शीट (${drawnRate}% से ${dueRate}%)`
          : `Rajasthan DA Arrear Calculation Sheet (${drawnRate}% to ${dueRate}%)`,
      subtitle: `${schoolName} | ${empName || (lang === 'hi' ? 'कार्मिक' : 'Employee')} (${empId || payLevel}) | ${periodLabel}`,
      columns:
        lang === 'hi'
          ? ['माह', 'मूल वेतन (₹)', `आहरित DA (${drawnRate}%)`, `देय DA (${dueRate}%)`, 'मासिक अंतर (₹)']
          : ['Month', 'Basic Pay (₹)', `Drawn DA (${drawnRate}%)`, `Due DA (${dueRate}%)`, 'Monthly Diff (₹)'],
      rows: [
        ...daMonthlyBreakdown.map((r) => [
          r.monthLabel,
          formatInr(r.basicPay),
          formatInr(r.drawnDA),
          formatInr(r.dueDA),
          formatInr(r.diff),
        ]),
        [
          lang === 'hi' ? 'कुल योग' : 'GRAND TOTAL',
          '—',
          formatInr(daCalc.drawnDA * months),
          formatInr(daCalc.dueDA * months),
          formatInr(daCalc.totalArrear),
        ],
      ],
      notes: [
        lang === 'hi'
          ? `GPF-2004 / GPF-SAB अंतरण: ${formatInr(gpfDepositAmount)} | नकद भुगतान योग्य: ${formatInr(cashPayableAmount)}`
          : `GPF-2004 / GPF-SAB Credit: ${formatInr(gpfDepositAmount)} | Cash Payable: ${formatInr(cashPayableAmount)}`,
        lang === 'hi'
          ? 'सूत्र: Math.round(मूल वेतन × देय DA%) − Math.round(मूल वेतन × आहरित DA%) × माह।'
          : 'Formula: (Math.round(Basic × Due DA%) − Math.round(Basic × Drawn DA%)) × Months.',
      ],
      signatures: [
        lang === 'hi' ? 'कार्मिक हस्ताक्षर' : 'Employee Signature',
        lang === 'hi' ? 'लेखा लिपिक' : 'Bill Clerk',
        lang === 'hi' ? 'पीईईओ / आहरण एवं वितरण अधिकारी (DDO)' : 'PEEO / Drawing & Disbursing Officer (DDO)',
      ],
      fileName: `da-arrear-${drawnRate}-to-${dueRate}.pdf`,
    });
  };

  const exportMasterDaPdf = () => {
    exportTablePdf({
      lang,
      title:
        lang === 'hi'
          ? 'मास्टर डीए एरियर प्रगति तालिका (50% से 63%)'
          : 'Master DA Arrear Progression Table (50% to 63%)',
      subtitle: `${lang === 'hi' ? 'मूल वेतन' : 'Basic Pay'}: ${formatInr(basicPay)} (${payLevel}) | ${schoolName}`,
      columns:
        lang === 'hi'
          ? ['प्रभावी माह', 'पूर्व DA %', 'संशोधित DA %', 'वृद्धि %', 'मासिक अंतर (₹)', '3 माह एरियर (₹)', 'आदेश संदर्भ']
          : ['Effective', 'Prev DA %', 'New DA %', 'Hike %', 'Monthly Diff', '3-Mo Arrear', 'FD Order Ref'],
      rows: masterProgressionRows.map((r) => [
        r.label,
        `${r.prevRate}%`,
        `${r.rate}%`,
        `+${r.hike}%`,
        formatInr(r.monthlyDiff),
        formatInr(r.totalArrear),
        r.orderRef,
      ]),
      orientation: 'landscape',
      fileName: 'master-da-arrear-50-to-63.pdf',
    });
  };

  const exportArrearOrderPdf = (isFormat2: boolean) => {
    exportTablePdf({
      lang,
      title:
        lang === 'hi'
          ? isFormat2
            ? 'कार्यालय आदेश — विद्यालय वेतन एरियर स्वीकृति (प्रारूप-2)'
            : 'कार्यालय आदेश — वेतन एरियर स्वीकृति (प्रारूप-1 / RSR)'
          : isFormat2
            ? 'OFFICE ORDER — School Salary Arrear Sanction (Format 2)'
            : 'OFFICE ORDER — School Salary Arrear Sanction (Format 1 / RSR)',
      subtitle: `${schoolName} | ${lang === 'hi' ? 'क्रमांक' : 'Order No.'}: ${orderNo} | ${lang === 'hi' ? 'दिनांक' : 'Date'}: ${orderDate}`,
      columns:
        lang === 'hi'
          ? ['विवरण', 'कार्मिक का नाम एवं आईडी', 'पद व लेवल', 'अवधि', 'स्वीकृत एरियर राशि']
          : ['Particulars', 'Employee Name & ID', 'Post & Level', 'Period', 'Sanctioned Arrear'],
      rows: [
        [
          lang === 'hi'
            ? `महंगाई भत्ता / वेतन एरियर (${drawnRate}% → ${dueRate}%)`
            : `DA / Salary Arrear (${drawnRate}% → ${dueRate}%)`,
          `${empName || '________________________'} (${empId || 'RJ________'})`,
          `${empPost} (${payLevel})`,
          periodLabel,
          formatInr(daCalc.totalArrear),
        ],
        [
          lang === 'hi' ? 'GPF-2004 / नकद विभाजन' : 'GPF-2004 / Cash Split',
          `GPF: ${formatInr(gpfDepositAmount)}`,
          `Cash: ${formatInr(cashPayableAmount)}`,
          `${months} ${lang === 'hi' ? 'माह' : 'Months'}`,
          formatInr(daCalc.totalArrear),
        ],
      ],
      notes: [
        lang === 'hi'
          ? 'राजस्थान सेवा नियम (RSR) एवं वित्त विभाग के प्रचलित आदेशानुसार उपरोक्त एरियर आहरण की प्रशासनिक एवं वित्तीय स्वीकृति प्रदान की जाती है।'
          : 'Sanction is hereby accorded under Rajasthan Service Rules (RSR) and Finance Department orders for drawal of the above arrear bill through IFMS 3.0.',
        ...(isFormat2
          ? [
              lang === 'hi'
                ? 'प्रतिलिपि सूचनार्थ एवं आवश्यक कार्यवाही हेतु: 1. संबंधित कोषाधिकारी 2. लेखा शाखा / IFMS बिल पंजिका 3. संबंधित कार्मिक 4. रक्षित पत्रावली।'
                : 'Copy forwarded for necessary action to: 1. Treasury Officer 2. Accounts / IFMS Bill Register 3. Concerned Employee 4. Guard File.',
            ]
          : []),
      ],
      signatures: [
        lang === 'hi' ? 'तैयारकर्ता (लेखा लिपिक)' : 'Prepared By (Clerk)',
        lang === 'hi' ? 'पीईईओ / प्रधानाचार्य (आहरण एवं वितरण अधिकारी)' : 'PEEO / Principal (DDO)',
      ],
      fileName: `school-salary-arrear-order-${isFormat2 ? 'format-2' : 'format-1'}.pdf`,
    });
  };

  const exportArrearOrderDocx = (isFormat2: boolean) => {
    const html = `
      <h2 style="text-align:center;">${schoolName}</h2>
      <p style="text-align:center;"><strong>${isFormat2 ? 'OFFICE ORDER — SCHOOL SALARY ARREAR SANCTION (FORMAT 2)' : 'OFFICE ORDER — SALARY ARREAR SANCTION UNDER RSR (FORMAT 1)'}</strong></p>
      <p><strong>Order No.:</strong> ${orderNo} &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Date:</strong> ${orderDate}</p>
      <p>Pursuant to Rajasthan Finance Department orders and Rajasthan Service Rules (RSR), sanction is hereby accorded for drawal of salary / DA arrear for <strong>${empName || '[Employee Name]'}</strong> (Emp ID: ${empId || '[RJ ID]'}, ${empPost}, Pay Level ${payLevel}) for the period <strong>${periodLabel}</strong>.</p>
      <table>
        <thead><tr><th>Basic Pay</th><th>Drawn DA (${drawnRate}%)</th><th>Due DA (${dueRate}%)</th><th>Months</th><th>Total Sanctioned Arrear</th></tr></thead>
        <tbody><tr><td>${formatInr(basicPay)}</td><td>${formatInr(daCalc.drawnDA)}</td><td>${formatInr(daCalc.dueDA)}</td><td>${months}</td><td><strong>${formatInr(daCalc.totalArrear)}</strong></td></tr></tbody>
      </table>
      <p>GPF-2004 Transfer: <strong>${formatInr(gpfDepositAmount)}</strong> | Cash Payable: <strong>${formatInr(cashPayableAmount)}</strong></p>
      ${isFormat2 ? '<p><strong>Copy to:</strong> 1. Treasury Officer &nbsp; 2. IFMS 3.0 Bill Register &nbsp; 3. Concerned Employee &nbsp; 4. Guard File.</p>' : ''}
      <p style="margin-top:36px;text-align:right;"><strong>Principal / PEEO (DDO)</strong><br/>${schoolName}</p>
    `;
    downloadWordDoc(
      `school-salary-arrear-${isFormat2 ? 'format-2' : 'format-1'}.doc`,
      html,
      'School Salary Arrear Order'
    );
  };

  const exportGa55Excel = () => {
    const wb = XLSX.utils.book_new();
    const monthsList = ['Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027', 'Feb 2027'];
    const rghsM = getRghsSlab(basicPay);
    const gpfM = getGpfMinimumSlab(basicPay);
    const siM = getSiStandardSlab(basicPay);
    const data = [
      ['ShalaSahayak.in — GA-55 & Income Tax Computation Statement (FY 2026-27 / AY 2027-28)'],
      ['Employee Name', empName || 'Employee', 'Employee ID', empId || 'N/A', 'School/DDO', schoolName],
      [],
      ['Month', 'Basic Pay', `DA (${gaDaPct}%)`, `HRA (${gaHraPct}%)`, 'Other Allow', 'Gross Salary', 'GPF', 'SI', 'RGHS'],
      ...monthsList.map((m) => [m, basicPay, ga55Summary.monthlyDa, ga55Summary.monthlyHra, gaOtherAllow, ga55Summary.monthlyGross, gpfM, siM, rghsM]),
      ['Arrear / Bonus', '', '', '', '', gaArrearBonus, '', '', ''],
      ['ANNUAL TOTAL', basicPay * 12, ga55Summary.monthlyDa * 12, ga55Summary.monthlyHra * 12, gaOtherAllow * 12, ga55Summary.annualGross, ga55Summary.gpfAnnual, ga55Summary.siAnnual, ga55Summary.rghsAnnual],
      [],
      ['TAX REGIME COMPARISON', 'New Tax Regime (Default)', 'Old Tax Regime'],
      ['Annual Gross Salary', ga55Summary.annualGross, ga55Summary.annualGross],
      ['Total Exemptions & Deductions', 75000, ga55Summary.oldTotalDeductions],
      ['Net Taxable Income', ga55Summary.newTaxable, ga55Summary.oldTaxable],
      ['Total Tax Payable (incl. 4% Cess)', ga55Summary.newTax, ga55Summary.oldTax],
      ['TDS Already Paid', gaTdsPaid, gaTdsPaid],
      ['Balance Tax Payable', Math.max(0, ga55Summary.newTax - gaTdsPaid), Math.max(0, ga55Summary.oldTax - gaTdsPaid)],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'GA-55 FY 26-27');
    XLSX.writeFile(wb, 'ShalaSahayak-GA55-Income-Tax-FY2026-27.xlsx');
  };

  const exportGa55Pdf = () => {
    exportTablePdf({
      lang,
      title:
        lang === 'hi'
          ? 'GA-55 वार्षिक वेतन एवं आयकर गणना प्रपत्र (FY 2026-27)'
          : 'GA-55 Annual Salary & Income Tax Statement (FY 2026-27)',
      subtitle: `${empName || (lang === 'hi' ? 'कार्मिक' : 'Employee')} (${empId || payLevel}) | ${schoolName}`,
      columns:
        lang === 'hi'
          ? ['आयकर घटक (Component)', 'नई कर व्यवस्था (New Regime)', 'पुरानी कर व्यवस्था (Old Regime)']
          : ['Tax Component', 'New Tax Regime (FY 26-27)', 'Old Tax Regime'],
      rows: [
        [lang === 'hi' ? 'वार्षिक सकल वेतन + एरियर' : 'Annual Gross Salary + Arrears', formatInr(ga55Summary.annualGross), formatInr(ga55Summary.annualGross)],
        [lang === 'hi' ? 'मानक कटौती (Standard Deduction)' : 'Standard Deduction', formatInr(75000), formatInr(50000)],
        [lang === 'hi' ? 'धारा 80C / 80D / HRA / 24(b) छूट' : 'Sec 80C / 80D / HRA / 24(b)', formatInr(0), formatInr(ga55Summary.oldTotalDeductions - 50000)],
        [lang === 'hi' ? 'कर योग्य आय (Taxable Income)' : 'Net Taxable Income', formatInr(ga55Summary.newTaxable), formatInr(ga55Summary.oldTaxable)],
        [lang === 'hi' ? 'कुल आयकर (4% सेस सहित)' : 'Total Tax Liability (incl. 4% Cess)', formatInr(ga55Summary.newTax), formatInr(ga55Summary.oldTax)],
        [lang === 'hi' ? 'पूर्व में जमा TDS' : 'TDS Already Deducted', formatInr(gaTdsPaid), formatInr(gaTdsPaid)],
        [
          lang === 'hi' ? 'शेष देय आयकर' : 'Balance Tax Payable',
          formatInr(Math.max(0, ga55Summary.newTax - gaTdsPaid)),
          formatInr(Math.max(0, ga55Summary.oldTax - gaTdsPaid)),
        ],
      ],
      notes: [
        lang === 'hi'
          ? `लाभकारी कर व्यवस्था: ${ga55Summary.recommended === 'new' ? 'नई कर व्यवस्था (New Regime)' : 'पुरानी कर व्यवस्था (Old Regime)'} | वार्षिक अनुमानित GPF: ${formatInr(ga55Summary.gpfAnnual)}, SI: ${formatInr(ga55Summary.siAnnual)}, RGHS: ${formatInr(ga55Summary.rghsAnnual)}`
          : `Recommended Regime: ${ga55Summary.recommended === 'new' ? 'New Tax Regime' : 'Old Tax Regime'} | Estimated Annual GPF: ${formatInr(ga55Summary.gpfAnnual)}, SI: ${formatInr(ga55Summary.siAnnual)}, RGHS: ${formatInr(ga55Summary.rghsAnnual)}`,
      ],
      signatures: [
        lang === 'hi' ? 'कार्मिक हस्ताक्षर' : 'Employee Signature',
        lang === 'hi' ? 'डीडीओ / पीईईओ सत्यापन' : 'DDO / PEEO Verification',
      ],
      fileName: 'ga-55-income-tax-fy-2026-27.pdf',
    });
  };

  // Reusable Employee Quick-Pick Strip (Autofills from Local Data Hub)
  const renderEmployeeHeader = () => (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {employees.length > 0 && (
          <label className="block sm:col-span-2 lg:col-span-4">
            <span className="text-[11px] font-semibold text-[var(--accent-primary)]">
              {lang === 'hi' ? 'लोकल डेटाबेस से कार्मिक चुनें (ऑटो-फ़िल)' : 'Pick Employee from Local Data Hub (Auto-Fill)'}
            </span>
            <select
              value={selectedEmpId}
              onChange={(e) => handleSelectEmployee(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            >
              <option value="">{lang === 'hi' ? '— मैन्युअल प्रविष्टि या कार्मिक चुनें —' : '— Manual Entry or Select Staff —'}</option>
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
            {lang === 'hi' ? 'कार्मिक नाम' : 'Employee Name'}
          </span>
          <input
            type="text"
            value={empName}
            onChange={(e) => setEmpName(e.target.value)}
            placeholder={lang === 'hi' ? 'उदा. राजेंद्र कुमार शर्मा' : 'e.g. Rajendra Sharma'}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {lang === 'hi' ? 'एम्प्लॉई आईडी (RJ...)' : 'Employee ID (RJ...)'}
          </span>
          <input
            type="text"
            value={empId}
            onChange={(e) => setEmpId(e.target.value)}
            placeholder="RJJP2018..."
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {lang === 'hi' ? 'पे-मैट्रिक्स लेवल (L-1 से L-24)' : 'Pay Matrix Level (L-1 to L-24)'}
          </span>
          <select
            value={payLevel}
            onChange={(e) => {
              setPayLevel(e.target.value);
              const info = getPayLevelInfo(e.target.value);
              setBasicPay(info.cells[0]);
            }}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
          >
            {RAJASTHAN_PAY_MATRIX.map((lvl) => (
              <option key={lvl.level} value={lvl.level}>
                {lvl.label[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {lang === 'hi' ? 'मूल वेतन (Basic Pay ₹)' : 'Basic Pay (₹)'}
          </span>
          <input
            type="number"
            min={10000}
            step={100}
            value={basicPay}
            onChange={(e) => setBasicPay(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
          />
        </label>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-[var(--text-muted)]">
          {lang === 'hi' ? `${payLevel} प्रमुख सेल्स:` : `${payLevel} quick cells:`}
        </span>
        {levelInfo.cells.slice(0, 8).map((cellVal, idx) => (
          <button
            key={cellVal}
            type="button"
            onClick={() => setBasicPay(cellVal)}
            className={`rounded-md border px-2 py-0.5 font-mono-tabular text-[11px] transition-colors ${
              basicPay === cellVal
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            C{idx + 1}: {cellVal.toLocaleString('en-IN')}
          </button>
        ))}
      </div>
    </div>
  );

  // =========================================================================
  // RENDER VIEW BY PRESET
  // =========================================================================
  if (preset === 'da-50-63') {
    return (
      <div className="space-y-5">
        {renderEmployeeHeader()}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {lang === 'hi'
                ? 'मास्टर डीए एरियर प्रगति तालिका (50% → 53% → 55% → 58% → 60% → 63%)'
                : 'Master Retroactive DA Progression Sheet (50% → 53% → 55% → 58% → 60% → 63%)'}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {lang === 'hi'
                ? 'चयनित मूल वेतन पर प्रत्येक 6-माही डीए आदेश का मासिक अंतर व 3-माह एरियर संकलन।'
                : 'Monthly difference and standard 3-month arrear breakdown across every FD revision on selected Basic Pay.'}
            </p>
          </div>
          <button
            type="button"
            onClick={exportMasterDaPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'मास्टर शीट PDF' : 'Export Master PDF'}</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2.5 font-semibold">{lang === 'hi' ? 'प्रभावी माह' : 'Effective'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'hi' ? 'पूर्व → नया DA' : 'Prev → New DA'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'hi' ? 'आहरित DA' : 'Drawn DA'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'hi' ? 'देय DA' : 'Due DA'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'hi' ? 'मासिक अंतर' : 'Monthly Diff'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'hi' ? '3 माह एरियर' : '3-Month Arrear'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'hi' ? 'वित्त आदेश' : 'FD Order'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {masterProgressionRows.map((row) => (
                <tr key={row.effectiveFrom} className={row.rate === 63 ? 'bg-[var(--accent-primary-soft)]/50' : ''}>
                  <td className="px-3 py-2.5 font-semibold text-[var(--text-primary)]">{row.label}</td>
                  <td className="px-3 py-2.5 font-mono-tabular">
                    {row.prevRate}% → <strong className="text-[var(--accent-primary)]">{row.rate}%</strong> (+{row.hike}%)
                  </td>
                  <td className="px-3 py-2.5 font-mono-tabular">{formatInr(row.drawnDA)}</td>
                  <td className="px-3 py-2.5 font-mono-tabular">{formatInr(row.dueDA)}</td>
                  <td className="px-3 py-2.5 font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-300">
                    +{formatInr(row.monthlyDiff)}
                  </td>
                  <td className="px-3 py-2.5 font-mono-tabular font-bold text-[var(--text-primary)]">
                    {formatInr(row.totalArrear)}
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-[var(--text-muted)]">{row.orderRef}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (preset === 'pl-surrender-arrear') {
    return (
      <div className="space-y-5">
        {renderEmployeeHeader()}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'समर्पित PL दिन' : 'Surrendered PL Days'}
            </span>
            <input
              type="number"
              min={1}
              max={30}
              value={surrenderDays}
              onChange={(e) => setSurrenderDays(Math.max(1, Math.min(30, Number(e.target.value) || 15)))}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'पूर्व आहरित DA %' : 'Drawn DA %'}
            </span>
            <input
              type="number"
              value={drawnRate}
              onChange={(e) => setDrawnRate(Number(e.target.value) || 0)}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'संशोधित देय DA %' : 'Revised Due DA %'}
            </span>
            <input
              type="number"
              value={dueRate}
              onChange={(e) => setDueRate(Number(e.target.value) || 0)}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'समर्पण माह' : 'Surrender Month'}
            </span>
            <input
              type="text"
              value={surrenderMonth}
              onChange={(e) => setSurrenderMonth(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">
              {lang === 'hi' ? `पूर्व आहरित (${drawnRate}% DA पर)` : `Already Drawn (at ${drawnRate}% DA)`}
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-[var(--text-primary)]">
              <AnimatedNumber value={plSurrenderResult.drawnTotal} format={formatInr} />
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Basic: {formatInr(plSurrenderResult.baseBasicComponent)} + DA: {formatInr(plSurrenderResult.drawnDaAmt)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">
              {lang === 'hi' ? `संशोधित देय (${dueRate}% DA पर)` : `Revised Due (at ${dueRate}% DA)`}
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-[var(--text-primary)]">
              <AnimatedNumber value={plSurrenderResult.dueTotal} format={formatInr} />
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Basic: {formatInr(plSurrenderResult.baseBasicComponent)} + DA: {formatInr(plSurrenderResult.dueDaAmt)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
            <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
              {lang === 'hi' ? 'शुद्ध पीएल समर्पण एरियर अंतर' : 'Net PL Surrender Arrear Difference'}
            </p>
            <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[var(--accent-primary)]">
              <AnimatedNumber value={plSurrenderResult.arrearDiff} format={formatInr} />
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">{surrenderDays} days · {surrenderMonth}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            exportTablePdf({
              lang,
              title: lang === 'hi' ? '15-दिवसीय पीएल समर्पण एरियर अंतर शीट' : '15-Day PL Surrender Arrear Difference Statement',
              subtitle: `${empName || 'Employee'} (${payLevel}) | ${surrenderMonth} | ${schoolName}`,
              columns: lang === 'hi' ? ['विवरण', 'राशि (₹)'] : ['Particulars', 'Amount (₹)'],
              rows: [
                [lang === 'hi' ? 'मूल वेतन (Basic Pay)' : 'Basic Pay', formatInr(basicPay)],
                [lang === 'hi' ? `${surrenderDays} दिवस मूल वेतन भाग` : `${surrenderDays}-Day Basic Component`, formatInr(plSurrenderResult.baseBasicComponent)],
                [lang === 'hi' ? `पूर्व आहरित DA (${drawnRate}%)` : `Drawn DA (${drawnRate}%)`, formatInr(plSurrenderResult.drawnDaAmt)],
                [lang === 'hi' ? `संशोधित देय DA (${dueRate}%)` : `Due DA (${dueRate}%)`, formatInr(plSurrenderResult.dueDaAmt)],
                [lang === 'hi' ? 'शुद्ध देय समर्पण एरियर अंतर' : 'Net Surrender Arrear Payable', formatInr(plSurrenderResult.arrearDiff)],
              ],
              fileName: 'pl-surrender-arrear-difference.pdf',
            })
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'समर्पण एरियर PDF प्रीव्यू' : 'Preview & Export PDF'}</span>
        </button>
      </div>
    );
  }

  if (preset === 'multi-month') {
    const updateRow = (id: string, patch: Partial<MultiMonthRow>) => {
      setMultiRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    };
    const addRow = () => {
      setMultiRows((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          month: `Month ${prev.length + 1}`,
          drawnBasic: basicPay,
          dueBasic: basicPay,
          drawnDaPct: 60,
          dueDaPct: 63,
          hraPct: 10,
          extraDeduction: 0,
        },
      ]);
    };

    return (
      <div className="space-y-4">
        {renderEmployeeHeader()}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {lang === 'hi' ? 'बहु-मासिक देय बनाम आहरित वेतन एरियर विवरण' : 'Multi-Month Due vs Drawn Salary Arrear Sheet'}
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={addRow}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'माह जोड़ें' : 'Add Month'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportTablePdf({
                  lang,
                  title: lang === 'hi' ? 'बहु-मासिक वेतन एरियर (देय बनाम आहरित)' : 'Multi-Month Salary Arrear (Due vs Drawn)',
                  subtitle: `${empName || 'Employee'} (${payLevel}) | ${schoolName}`,
                  columns: ['Month', 'Drawn Basic', 'Due Basic', 'Drawn Gross', 'Due Gross', 'Deduction', 'Net Diff'],
                  rows: [
                    ...multiMonthComputed.map((r) => [
                      r.month,
                      formatInr(r.drawnBasic),
                      formatInr(r.dueBasic),
                      formatInr(r.drawnGross),
                      formatInr(r.dueGross),
                      formatInr(r.extraDeduction),
                      formatInr(r.netDiff),
                    ]),
                    ['TOTAL', '—', '—', formatInr(multiTotals.drawnGross), formatInr(multiTotals.dueGross), formatInr(multiTotals.deduction), formatInr(multiTotals.netDiff)],
                  ],
                  orientation: 'landscape',
                  fileName: 'multi-month-salary-arrear.pdf',
                })
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-2.5 py-2">Month</th>
                <th className="px-2.5 py-2">Drawn Basic</th>
                <th className="px-2.5 py-2">Due Basic</th>
                <th className="px-2.5 py-2">DA % (Dr→Du)</th>
                <th className="px-2.5 py-2">HRA %</th>
                <th className="px-2.5 py-2">Drawn Gross</th>
                <th className="px-2.5 py-2">Due Gross</th>
                <th className="px-2.5 py-2">Deduct</th>
                <th className="px-2.5 py-2">Net Diff</th>
                <th className="px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {multiMonthComputed.map((r) => (
                <tr key={r.id}>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={r.month}
                      onChange={(e) => updateRow(r.id, { month: e.target.value })}
                      className="h-8 w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="number"
                      value={r.drawnBasic}
                      onChange={(e) => updateRow(r.id, { drawnBasic: Number(e.target.value) || 0 })}
                      className="h-8 w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="number"
                      value={r.dueBasic}
                      onChange={(e) => updateRow(r.id, { dueBasic: Number(e.target.value) || 0 })}
                      className="h-8 w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={r.drawnDaPct}
                        onChange={(e) => updateRow(r.id, { drawnDaPct: Number(e.target.value) || 0 })}
                        className="h-8 w-12 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1 font-mono-tabular text-xs"
                      />
                      <span>→</span>
                      <input
                        type="number"
                        value={r.dueDaPct}
                        onChange={(e) => updateRow(r.id, { dueDaPct: Number(e.target.value) || 0 })}
                        className="h-8 w-12 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1 font-mono-tabular text-xs"
                      />
                    </div>
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="number"
                      value={r.hraPct}
                      onChange={(e) => updateRow(r.id, { hraPct: Number(e.target.value) || 0 })}
                      className="h-8 w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 font-mono-tabular text-xs"
                    />
                  </td>
                  <td className="px-2.5 py-1.5 font-mono-tabular">{formatInr(r.drawnGross)}</td>
                  <td className="px-2.5 py-1.5 font-mono-tabular">{formatInr(r.dueGross)}</td>
                  <td className="px-2 py-1.5">
                    <input
                      type="number"
                      value={r.extraDeduction}
                      onChange={(e) => updateRow(r.id, { extraDeduction: Number(e.target.value) || 0 })}
                      className="h-8 w-18 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 font-mono-tabular text-xs"
                    />
                  </td>
                  <td className="px-2.5 py-1.5 font-mono-tabular font-bold text-[var(--accent-primary)]">
                    {formatInr(r.netDiff)}
                  </td>
                  <td className="px-2 py-1.5">
                    {multiRows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setMultiRows((prev) => prev.filter((x) => x.id !== r.id))}
                        className="text-rose-500 hover:text-rose-700"
                        aria-label="Remove row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-[var(--accent-primary-soft)] font-bold">
              <tr>
                <td colSpan={5} className="px-3 py-2.5 text-[var(--text-primary)]">
                  {lang === 'hi' ? 'कुल योग (GRAND TOTAL)' : 'GRAND TOTAL'}
                </td>
                <td className="px-2.5 py-2.5 font-mono-tabular">
                  <AnimatedNumber value={multiTotals.drawnGross} format={formatInr} />
                </td>
                <td className="px-2.5 py-2.5 font-mono-tabular">
                  <AnimatedNumber value={multiTotals.dueGross} format={formatInr} />
                </td>
                <td className="px-2.5 py-2.5 font-mono-tabular">
                  <AnimatedNumber value={multiTotals.deduction} format={formatInr} />
                </td>
                <td colSpan={2} className="px-2.5 py-2.5 font-mono-tabular text-[var(--accent-primary)]">
                  <AnimatedNumber value={multiTotals.netDiff} format={formatInr} />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    );
  }

  if (preset === 'ga55-tax') {
    return (
      <div className="space-y-5">
        {renderEmployeeHeader()}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">DA %</span>
            <input type="number" value={gaDaPct} onChange={(e) => setGaDaPct(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">HRA % (10% / 20%)</span>
            <select value={gaHraPct} onChange={(e) => setGaHraPct(Number(e.target.value))} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs">
              <option value={10}>10% (Z-Category)</option>
              <option value={20}>20% (Y-Category)</option>
              <option value={9}>9% (Reference)</option>
              <option value={18}>18% (Reference)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'वार्षिक एरियर / बोनस (₹)' : 'Annual Arrears / Bonus (₹)'}
            </span>
            <input type="number" value={gaArrearBonus} onChange={(e) => setGaArrearBonus(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'मासिक अन्य भत्ता (₹)' : 'Monthly Other Allow. (₹)'}
            </span>
            <input type="number" value={gaOtherAllow} onChange={(e) => setGaOtherAllow(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Sec 80C (Max ₹1.5L)</span>
            <input type="number" value={gaSec80C} onChange={(e) => setGaSec80C(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Sec 80D Medical (₹)</span>
            <input type="number" value={gaSec80D} onChange={(e) => setGaSec80D(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">HRA / 24(b) Home Loan (₹)</span>
            <input type="number" value={gaHraExempt + gaHomeLoan24b} onChange={(e) => { setGaHraExempt(Number(e.target.value) || 0); setGaHomeLoan24b(0); }} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'पूर्व जमा TDS (₹)' : 'TDS Already Paid (₹)'}
            </span>
            <input type="number" value={gaTdsPaid} onChange={(e) => setGaTdsPaid(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">
              {lang === 'hi' ? 'वार्षिक सकल वेतन (GA-55)' : 'Annual Gross Salary (GA-55)'}
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-[var(--text-primary)]">
              <AnimatedNumber value={ga55Summary.annualGross} format={formatInr} />
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {formatInr(ga55Summary.monthlyGross)}/mo × 12 + {formatInr(gaArrearBonus)}
            </p>
          </div>
          <div className={`rounded-xl border p-4 ${ga55Summary.recommended === 'new' ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'}`}>
            <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
              {lang === 'hi' ? 'नई कर व्यवस्था (New Regime)' : 'New Tax Regime (FY 26-27)'}
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[var(--text-primary)]">
              <AnimatedNumber value={ga55Summary.newTax} format={formatInr} />
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Taxable: {formatInr(ga55Summary.newTaxable)} (Std ₹75k)
            </p>
          </div>
          <div className={`rounded-xl border p-4 ${ga55Summary.recommended === 'old' ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'}`}>
            <p className="text-[11px] font-semibold text-[var(--accent-heritage)]">
              {lang === 'hi' ? 'पुरानी कर व्यवस्था (Old Regime)' : 'Old Tax Regime (80C/80D/HRA)'}
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[var(--text-primary)]">
              <AnimatedNumber value={ga55Summary.oldTax} format={formatInr} />
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Taxable: {formatInr(ga55Summary.oldTaxable)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={exportGa55Pdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'GA-55 आयकर PDF प्रीव्यू' : 'Preview & Export GA-55 PDF'}</span>
          </button>
          <button
            type="button"
            onClick={exportGa55Excel}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>{lang === 'hi' ? 'एक्सेल (.XLSX) डाउनलोड' : 'Download .XLSX Workbook'}</span>
          </button>
        </div>
      </div>
    );
  }

  // Order Format 1 / Order Format 2
  if (preset === 'order-format-1' || preset === 'order-format-2') {
    const isFormat2 = preset === 'order-format-2';
    return (
      <div className="space-y-5">
        {renderEmployeeHeader()}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'विद्यालय / कार्यालय का नाम' : 'School / Office Name'}
            </span>
            <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'आदेश क्रमांक (Order No.)' : 'Order Reference No.'}
            </span>
            <input type="text" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'आदेश दिनांक' : 'Order Date'}
            </span>
            <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Drawn → Due DA %</span>
            <div className="mt-1 flex items-center gap-2">
              <input type="number" value={drawnRate} onChange={(e) => setDrawnRate(Number(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
              <span>→</span>
              <input type="number" value={dueRate} onChange={(e) => setDueRate(Number(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
            </div>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'एरियर अवधि (Period)' : 'Arrear Period'}
            </span>
            <input type="text" value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'माह संख्या' : 'Months'}
            </span>
            <input type="number" min={1} max={24} value={months} onChange={(e) => setMonths(Math.max(1, Number(e.target.value) || 1))} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
        </div>

        {/* Live Official Order Preview Card */}
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 text-xs leading-relaxed text-[var(--text-primary)] shadow-sm">
          <p className="text-center text-sm font-bold">{schoolName}</p>
          <p className="mt-1 text-center font-bold uppercase tracking-wide text-[var(--accent-primary)]">
            {lang === 'hi'
              ? isFormat2
                ? 'कार्यालय आदेश — विद्यालय वेतन एरियर स्वीकृति (प्रारूप-2)'
                : 'कार्यालय आदेश — वेतन एरियर स्वीकृति (RSR प्रारूप-1)'
              : isFormat2
                ? 'OFFICE ORDER — SCHOOL SALARY ARREAR SANCTION (FORMAT 2)'
                : 'OFFICE ORDER — SALARY ARREAR SANCTION UNDER RSR (FORMAT 1)'}
          </p>
          <div className="mt-3 flex justify-between font-mono-tabular text-[11px] text-[var(--text-secondary)]">
            <span>{lang === 'hi' ? 'क्रमांक:' : 'Order No.:'} {orderNo}</span>
            <span>{lang === 'hi' ? 'दिनांक:' : 'Date:'} {orderDate}</span>
          </div>
          <p className="mt-3 text-[var(--text-secondary)]">
            {lang === 'hi'
              ? `राजस्थान सेवा नियम (RSR) एवं वित्त विभाग के नवीनतम आदेशानुसार श्री/श्रीमती ${empName || '____________'} (${empId || 'RJ________'}, ${empPost}, लेवल ${payLevel}) को अवधि ${periodLabel} (${months} माह) हेतु DA ${drawnRate}% से ${dueRate}% का कुल एरियर ${formatInr(daCalc.totalArrear)} आहरण करने की स्वीकृति प्रदान की जाती है।`
              : `In accordance with Rajasthan Service Rules (RSR) and Finance Department orders, sanction is hereby accorded for drawal of DA / Salary Arrear (${drawnRate}% → ${dueRate}%) amounting to ${formatInr(daCalc.totalArrear)} for ${empName || '____________'} (ID: ${empId || 'RJ________'}, ${empPost}, ${payLevel}) for the period ${periodLabel} (${months} months).`}
          </p>
          {isFormat2 && (
            <div className="mt-3 rounded-lg bg-[var(--bg-canvas)] p-3 text-[11px] text-[var(--text-muted)]">
              <strong>{lang === 'hi' ? 'पृष्ठांकन (Endorsement):' : 'Copy forwarded to:'}</strong>{' '}
              {lang === 'hi'
                ? '1. कोषाधिकारी (IFMS 3.0 बिल प्रति) 2. लेखा शाखा 3. संबंधित कार्मिक 4. रक्षित पत्रावली।'
                : '1. Treasury Officer (IFMS 3.0 Bill Copy) 2. Accounts Branch 3. Concerned Employee 4. Guard File.'}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => exportArrearOrderPdf(isFormat2)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'आदेश PDF प्रीव्यू' : 'Preview & Export Order PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => exportArrearOrderDocx(isFormat2)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <FileText className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
            <span>{lang === 'hi' ? 'Word (.DOC) डाउनलोड' : 'Download Editable Word (.DOC)'}</span>
          </button>
        </div>
      </div>
    );
  }

  // Default: DA Arrear Calculator (60→63%, 58→60%, or General Custom DA)
  return (
    <div className="space-y-5">
      {renderEmployeeHeader()}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {lang === 'hi' ? 'आहरित DA % (Drawn)' : 'Drawn DA %'}
          </span>
          <input
            type="number"
            value={drawnRate}
            onChange={(e) => setDrawnRate(Number(e.target.value) || 0)}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {lang === 'hi' ? 'देय DA % (Due)' : 'Due DA %'}
          </span>
          <input
            type="number"
            value={dueRate}
            onChange={(e) => setDueRate(Number(e.target.value) || 0)}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold text-[var(--accent-primary)]"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {lang === 'hi' ? 'एरियर माह संख्या' : 'Arrear Months'}
          </span>
          <input
            type="number"
            min={1}
            max={24}
            value={months}
            onChange={(e) => setMonths(Math.max(1, Math.min(24, Number(e.target.value) || 1)))}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {lang === 'hi' ? 'भुगतान प्रकार' : 'Credit Mode'}
          </span>
          <select
            value={creditMode}
            onChange={(e) => setCreditMode(e.target.value as 'gpf-2004' | 'cash')}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
          >
            <option value="gpf-2004">{lang === 'hi' ? 'GPF-2004 / GPF खाता' : 'GPF-2004 / GPF Credit'}</option>
            <option value="cash">{lang === 'hi' ? 'पूर्ण नकद (Cash)' : '100% Cash Payable'}</option>
          </select>
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {lang === 'hi' ? 'GPF अंतरण %' : 'GPF Credit %'}
          </span>
          <input
            type="number"
            min={0}
            max={100}
            disabled={creditMode === 'cash'}
            value={creditMode === 'cash' ? 0 : gpfTransferPct}
            onChange={(e) => setGpfTransferPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs disabled:opacity-50"
          />
        </label>
      </div>

      {/* Live Result Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">
            {lang === 'hi' ? `आहरित DA (${drawnRate}%)` : `Drawn DA (${drawnRate}%)`}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
            <AnimatedNumber value={daCalc.drawnDA} format={formatInr} />
            <span className="text-[11px] font-normal text-[var(--text-muted)]">/mo</span>
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">
            {lang === 'hi' ? `देय DA (${dueRate}%)` : `Due DA (${dueRate}%)`}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
            <AnimatedNumber value={daCalc.dueDA} format={formatInr} />
            <span className="text-[11px] font-normal text-[var(--text-muted)]">/mo</span>
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">
            {lang === 'hi' ? 'मासिक DA अंतर' : 'Monthly DA Diff'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-emerald-700 dark:text-emerald-300">
            <AnimatedNumber value={daCalc.monthlyDiff} format={formatInr} prefix="+" />
          </p>
        </div>
        <div className="rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--accent-primary-soft)] p-4">
          <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
            {lang === 'hi' ? `कुल एरियर (${months} माह)` : `Total Arrear (${months} Mos)`}
          </p>
          <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[var(--accent-primary)]">
            <AnimatedNumber value={daCalc.totalArrear} format={formatInr} />
          </p>
          <p className="text-[10px] text-[var(--text-secondary)]">
            GPF: <AnimatedNumber value={gpfDepositAmount} format={formatInr} /> · Cash:{' '}
            <AnimatedNumber value={cashPayableAmount} format={formatInr} />
          </p>
        </div>
      </div>

      {/* Monthly Breakup Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th className="px-3 py-2 font-semibold">{lang === 'hi' ? 'माह' : 'Month'}</th>
              <th className="px-3 py-2 font-semibold">{lang === 'hi' ? 'मूल वेतन' : 'Basic Pay'}</th>
              <th className="px-3 py-2 font-semibold">{lang === 'hi' ? `आहरित DA (${drawnRate}%)` : `Drawn DA (${drawnRate}%)`}</th>
              <th className="px-3 py-2 font-semibold">{lang === 'hi' ? `देय DA (${dueRate}%)` : `Due DA (${dueRate}%)`}</th>
              <th className="px-3 py-2 font-semibold">{lang === 'hi' ? 'मासिक अंतर' : 'Monthly Diff'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {daMonthlyBreakdown.map((r) => (
              <tr key={r.index}>
                <td className="px-3 py-2 font-medium">{r.monthLabel}</td>
                <td className="px-3 py-2 font-mono-tabular">{formatInr(r.basicPay)}</td>
                <td className="px-3 py-2 font-mono-tabular">{formatInr(r.drawnDA)}</td>
                <td className="px-3 py-2 font-mono-tabular">{formatInr(r.dueDA)}</td>
                <td className="px-3 py-2 font-mono-tabular font-semibold text-[var(--accent-primary)]">
                  {formatInr(r.diff)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={exportDaPdf}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'बिल कॉपी PDF प्रीव्यू' : 'Preview & Export Bill PDF'}</span>
        </button>
        <button
          type="button"
          onClick={exportDaExcel}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
        >
          <Download className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>{lang === 'hi' ? 'एक्सेल (.XLSX) डाउनलोड' : 'Download .XLSX Sheet'}</span>
        </button>
        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
          <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
          {lang === 'hi' ? 'सटीक Math.round विभागीय सूत्र' : 'Exact Rajasthan FD Math.round formula'}
        </span>
      </div>
    </div>
  );
}
