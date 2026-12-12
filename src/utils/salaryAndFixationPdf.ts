import type { Language } from '../types/portal';
import {
  escapeHtml,
  formatDateDMY,
  formatInr,
  getTodayISO,
  numberToIndianWordsEn,
  numberToIndianWordsHi,
  printOfficialDocumentHtml,
} from './officialFormPrint';
import { BRAND_LOGO_PATH } from './siteConstants';

export interface FormattedSalarySlipData {
  schoolName: string;
  empName: string;
  empId: string;
  designation: string;
  payLevel: string;
  payCell?: string | number;
  gpfPranNo?: string;
  salaryMonth: string;
  hraCategoryLabel?: string;
  basicPay: number;
  daPercent: number;
  daAmount: number;
  hraPercent: number;
  hraAmount: number;
  otherAllowance?: number;
  grossPay: number;
  gpfDeduction: number;
  siDeduction: number;
  rghsDeduction: number;
  incomeTaxDeduction?: number;
  otherDeduction?: number;
  totalDeductions: number;
  netPay: number;
  note?: string;
}

export interface FormattedPayFixationData {
  schoolName: string;
  orderNo?: string;
  orderDate?: string;
  empName: string;
  empId: string;
  designation: string;
  dob?: string;
  doj?: string;
  gpfPranNo?: string;
  fixationReasonLabel: string;
  effectiveDate: string;
  nextIncrementDate?: string;
  oldLevel: string;
  oldCell?: string | number;
  oldBasic: number;
  oldDaPercent: number;
  oldHraPercent: number;
  isProbationOld?: boolean;
  notionalBasic?: number;
  notionalCell?: string | number;
  newLevel: string;
  newCell?: string | number;
  newBasic: number;
  newDaPercent: number;
  newHraPercent: number;
  arrearSummary?: {
    fromDate: string;
    toDate: string;
    monthsCount: number;
    totalDrawn: number;
    totalDue: number;
    grossArrear: number;
    gpfNpsDeposit: number;
    tdsDeduction: number;
    netCashArrear: number;
  };
}

export interface FormattedDaArrearRow {
  monthLabel: string;
  days: number;
  totalDays: number;
  basicPay: number;
  drawnDa: number;
  dueDa: number;
  diffDa: number;
  gpfDeposit: number;
  tds: number;
  netCash: number;
  cumulativeArrear: number;
  hasJulyIncrement?: boolean;
}

export interface FormattedDaArrearBillData {
  schoolName: string;
  empName: string;
  empId: string;
  designation: string;
  payLevel: string;
  drawnRate: number;
  dueRate: number;
  periodLabel: string;
  creditModeLabel: string;
  orderRef: string;
  rows: FormattedDaArrearRow[];
  totals: {
    drawnDa: number;
    dueDa: number;
    diffDa: number;
    gpfDeposit: number;
    tds: number;
    netCash: number;
  };
}

const SLIP_AND_FIXATION_EXTRA_CSS = `
  .fmt-banner {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #0b4139;
    color: #ffffff;
    padding: 12px 16px;
    border-radius: 6px;
    margin-bottom: 12px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .fmt-banner-logo {
    width: 44px;
    height: 44px;
    border-radius: 7px;
    background: #ffffff;
    padding: 3px;
    object-fit: contain;
    flex-shrink: 0;
  }
  .fmt-banner-kicker {
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #a7f3d0;
    text-transform: uppercase;
  }
  .fmt-banner-title {
    font-size: 15.5px;
    font-weight: 700;
    color: #f6c445;
    line-height: 1.25;
    margin-top: 2px;
  }
  .fmt-banner-sub {
    font-size: 10.5px;
    color: #d1fae5;
    margin-top: 2px;
  }
  .fmt-meta-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 5px 16px;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 5px;
    padding: 8px 12px;
    margin-bottom: 12px;
    font-size: 10.8px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .fmt-meta-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 5px 14px;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 5px;
    padding: 8px 12px;
    margin-bottom: 12px;
    font-size: 10.2px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .fmt-meta-item strong {
    color: #334155;
  }
  .fmt-section-title {
    font-size: 11.5px;
    font-weight: 700;
    color: #0b4139;
    border-bottom: 1.5px solid #0b4139;
    padding-bottom: 3px;
    margin: 12px 0 7px;
  }
  .fmt-net-box {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    background: #e9f5f2;
    border: 1.5px solid #0f5247;
    border-radius: 6px;
    padding: 10px 14px;
    margin-top: 12px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .fmt-net-label {
    font-size: 10px;
    font-weight: 700;
    color: #0f5247;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .fmt-net-words {
    font-size: 10.5px;
    color: #1e293b;
    margin-top: 3px;
  }
  .fmt-net-amount {
    font-size: 18px;
    font-weight: 800;
    color: #0b4139;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .fmt-highlight-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 10px 0;
  }
  .fmt-kpi-card {
    border: 1px solid #cbd5e1;
    border-radius: 5px;
    background: #f8fafc;
    padding: 8px 10px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .fmt-kpi-card.accent {
    border-color: #0f5247;
    background: #e9f5f2;
  }
  .fmt-kpi-label {
    font-size: 9.5px;
    font-weight: 700;
    color: #475569;
  }
  .fmt-kpi-val {
    font-size: 14px;
    font-weight: 800;
    color: #0f172a;
    margin-top: 2px;
    font-variant-numeric: tabular-nums;
  }
  .fmt-kpi-card.accent .fmt-kpi-val {
    color: #0b4139;
  }
  .fmt-note-box {
    margin-top: 12px;
    padding: 8px 12px;
    background: #f8fafc;
    border-left: 3px solid #0f5247;
    font-size: 10px;
    color: #334155;
    line-height: 1.48;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .fmt-badge {
    display: inline-block;
    padding: 1px 5px;
    border-radius: 3px;
    background: #fef3c7;
    color: #92400e;
    font-size: 8.5px;
    font-weight: 700;
    margin-left: 4px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
`;

function getLogoSrc(): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${BRAND_LOGO_PATH}`;
  }
  return BRAND_LOGO_PATH;
}

/**
 * Exports a clean, official Rajasthan State Government / IFMS 3.0 formatted A4 Salary Slip PDF
 * via the global live A4 Preview Modal (with one-click Download PDF & Print).
 */
export function exportFormattedSalarySlipPdf(
  data: FormattedSalarySlipData,
  lang: Language
): void {
  const isHi = lang === 'hi';
  const words = isHi
    ? numberToIndianWordsHi(data.netPay)
    : numberToIndianWordsEn(data.netPay);
  const logoSrc = getLogoSrc();

  const earningsRows: Array<[string, number]> = [
    [isHi ? 'मूल वेतन (Basic Pay)' : 'Basic Pay', data.basicPay],
    [
      isHi ? `महंगाई भत्ता (DA @ ${data.daPercent}%)` : `Dearness Allowance (DA @ ${data.daPercent}%)`,
      data.daAmount,
    ],
    [
      isHi
        ? `मकान किराया भत्ता (HRA @ ${data.hraPercent}%)`
        : `House Rent Allowance (HRA @ ${data.hraPercent}%)`,
      data.hraAmount,
    ],
  ];
  if (data.otherAllowance && data.otherAllowance > 0) {
    earningsRows.push([
      isHi ? 'अन्य स्वीकृत भत्ते (Other Allow.)' : 'Other Allowances',
      data.otherAllowance,
    ]);
  }

  const deductionRows: Array<[string, number]> = [
    [isHi ? 'सामान्य भविष्य निधि (GPF / GPF-2004)' : 'GPF / GPF-2004 / NPS', data.gpfDeduction],
    [isHi ? 'राज्य बीमा कटौती (State Insurance)' : 'State Insurance (SI)', data.siDeduction],
    [isHi ? 'आरजीएचएस अंशदान (RGHS)' : 'RGHS Contribution', data.rghsDeduction],
  ];
  if (data.incomeTaxDeduction && data.incomeTaxDeduction > 0) {
    deductionRows.push([
      isHi ? 'आयकर कटौती (Income Tax / TDS)' : 'Income Tax (TDS)',
      data.incomeTaxDeduction,
    ]);
  }
  if (data.otherDeduction && data.otherDeduction > 0) {
    deductionRows.push([
      isHi ? 'अन्य कटौती (Other Deductions)' : 'Other Deductions',
      data.otherDeduction,
    ]);
  }

  const maxRows = Math.max(earningsRows.length, deductionRows.length);
  const sideBySideRowsHtml = Array.from({ length: maxRows }, (_, idx) => {
    const e = earningsRows[idx];
    const d = deductionRows[idx];
    return `
      <tr>
        <td>${e ? escapeHtml(e[0]) : '&nbsp;'}</td>
        <td class="num">${e ? `₹${formatInr(e[1])}` : '&nbsp;'}</td>
        <td>${d ? escapeHtml(d[0]) : '&nbsp;'}</td>
        <td class="num">${d ? `₹${formatInr(d[1])}` : '&nbsp;'}</td>
      </tr>
    `;
  }).join('');

  const safeEmpSlug = (data.empId || data.empName || 'employee')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);

  const bodyHtml = `
    <div class="doc-page">
      <div class="fmt-banner">
        <img src="${escapeHtml(logoSrc)}" alt="Logo" class="fmt-banner-logo" />
        <div>
          <div class="fmt-banner-kicker">${
            isHi
              ? 'राजस्थान सरकार · वित्त विभाग (7वां वेतन आयोग / IFMS 3.0 प्रारूप)'
              : 'GOVERNMENT OF RAJASTHAN · 7TH CPC / IFMS 3.0 SALARY SLIP FORMAT'
          }</div>
          <div class="fmt-banner-title">${
            isHi
              ? `मासिक वेतन पर्ची (SALARY SLIP) — ${escapeHtml(data.salaryMonth)}`
              : `MONTHLY SALARY SLIP — ${escapeHtml(data.salaryMonth)}`
          }</div>
          <div class="fmt-banner-sub">${escapeHtml(
            data.schoolName || (isHi ? 'राजकीय विद्यालय / कार्यालय, राजस्थान' : 'Government School / Office, Rajasthan')
          )}</div>
        </div>
      </div>

      <div class="fmt-meta-grid">
        <div class="fmt-meta-item"><strong>${isHi ? 'कार्मिक का नाम' : 'Employee Name'}:</strong> ${escapeHtml(data.empName || '________________________')}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'एम्प्लॉई आईडी (Emp ID)' : 'Employee ID'}:</strong> ${escapeHtml(data.empId || 'RJ________________')}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'पदनाम (Designation)' : 'Designation'}:</strong> ${escapeHtml(data.designation || (isHi ? 'राज्य कर्मचारी' : 'State Govt. Employee'))}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'पे-मैट्रिक्स लेवल' : 'Pay Matrix Level'}:</strong> ${escapeHtml(data.payLevel)}${data.payCell ? ` (Cell-${escapeHtml(String(data.payCell))})` : ''}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'वेतन माह' : 'Pay Period'}:</strong> ${escapeHtml(data.salaryMonth)}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'GPF / PRAN संख्या' : 'GPF / PRAN No.'}:</strong> ${escapeHtml(data.gpfPranNo || '—')}</div>
      </div>

      <div class="fmt-section-title">${
        isHi ? 'आय (Emoluments) एवं कटौतियों (Deductions) का विवरण' : 'Monthly Emoluments & Statutory Deductions Breakdown'
      }</div>

      <table class="gov-table">
        <thead>
          <tr>
            <th style="width: 34%;">${isHi ? 'आय / भत्ते का विवरण (Earnings)' : 'Earnings / Allowances'}</th>
            <th class="num" style="width: 16%;">${isHi ? 'राशि (₹)' : 'Amount (₹)'}</th>
            <th style="width: 34%;">${isHi ? 'कटौतियों का विवरण (Deductions)' : 'Statutory Deductions'}</th>
            <th class="num" style="width: 16%;">${isHi ? 'राशि (₹)' : 'Amount (₹)'}</th>
          </tr>
        </thead>
        <tbody>
          ${sideBySideRowsHtml}
          <tr class="total-row">
            <td>${isHi ? 'कुल सकल वेतन (Gross Emoluments)' : 'Gross Monthly Emoluments'}</td>
            <td class="num">₹${formatInr(data.grossPay)}</td>
            <td>${isHi ? 'कुल कटौतियाँ (Total Deductions)' : 'Total Deductions'}</td>
            <td class="num">₹${formatInr(data.totalDeductions)}</td>
          </tr>
        </tbody>
      </table>

      <div class="fmt-net-box">
        <div>
          <div class="fmt-net-label">${
            isHi ? 'शुद्ध देय वेतन (NET TAKE-HOME SALARY)' : 'NET TAKE-HOME SALARY PAYABLE'
          }</div>
          <div class="fmt-net-words"><strong>${isHi ? 'शब्दों में:' : 'In Words:'}</strong> ${escapeHtml(words)}</div>
        </div>
        <div class="fmt-net-amount">₹${formatInr(data.netPay)}</div>
      </div>

      <div class="fmt-note-box">
        <strong>${isHi ? 'टिप्पणी / सत्यापन:' : 'Verification Note:'}</strong>
        ${escapeHtml(
          data.note ||
            (isHi
              ? `यह वेतन पर्ची राजस्थान 7वें वेतन आयोग (DA ${data.daPercent}%, HRA ${data.hraPercent}%) के आधार पर तैयार की गई है। कोषागार बिल हेतु IFMS 3.0 / PayManager रिकॉर्ड से मिलान अवश्य करें।`
              : `Calculated under Rajasthan 7th CPC norms (DA ${data.daPercent}%, HRA ${data.hraPercent}%). Cross-verify statutory deductions against IFMS 3.0 / PayManager treasury records prior to official submission.`)
        )}
      </div>

      <div class="sig-row">
        <div class="sig-block">
          <strong>${isHi ? 'कार्मिक के हस्ताक्षर' : 'Employee Signature'}</strong>
          <div>${escapeHtml(data.empName || '')}</div>
        </div>
        <div class="sig-block">
          <strong>${isHi ? 'लेखा लिपिक / जांचकर्ता' : 'Bill Clerk / Accountant'}</strong>
        </div>
        <div class="sig-block">
          <strong>${isHi ? 'आहरण एवं वितरण अधिकारी (DDO / PEEO)' : 'Drawing & Disbursing Officer (DDO)'}</strong>
          <div>${escapeHtml(data.schoolName || '')}</div>
        </div>
      </div>
    </div>
  `;

  printOfficialDocumentHtml(bodyHtml, {
    title: isHi
      ? `वेतन पर्ची (Salary Slip) - ${data.salaryMonth}`
      : `Rajasthan Salary Slip - ${data.salaryMonth}`,
    orientation: 'portrait',
    lang,
    extraCss: SLIP_AND_FIXATION_EXTRA_CSS,
    fileName: `rajasthan-salary-slip-${safeEmpSlug || 'employee'}.pdf`,
  });
}

/**
 * Exports a clean, official Rajasthan Civil Services (Revised Pay) Rules, 2017 Pay Fixation Sheet PDF
 * via the global live A4 Preview Modal (with one-click Download PDF & Print).
 */
export function exportFormattedPayFixationSheetPdf(
  data: FormattedPayFixationData,
  lang: Language
): void {
  const isHi = lang === 'hi';
  const logoSrc = getLogoSrc();

  const oldDaAmt = data.isProbationOld ? 0 : Math.round((data.oldBasic * data.oldDaPercent) / 100);
  const oldHraAmt = data.isProbationOld ? 0 : Math.round((data.oldBasic * data.oldHraPercent) / 100);
  const oldGross = data.oldBasic + oldDaAmt + oldHraAmt;

  const newDaAmt = Math.round((data.newBasic * data.newDaPercent) / 100);
  const newHraAmt = Math.round((data.newBasic * data.newHraPercent) / 100);
  const newGross = data.newBasic + newDaAmt + newHraAmt;

  const basicGain = newGross > 0 ? data.newBasic - data.oldBasic : 0;
  const grossGain = newGross - oldGross;

  const arrearHtml = data.arrearSummary
    ? `
      <div class="fmt-section-title">${
        isHi
          ? `वेतन स्थिरीकरण एरियर सारांश (${formatDateDMY(data.arrearSummary.fromDate)} से ${formatDateDMY(data.arrearSummary.toDate)} · ${data.arrearSummary.monthsCount} माह)`
          : `Fixation Arrear Summary (${formatDateDMY(data.arrearSummary.fromDate)} to ${formatDateDMY(data.arrearSummary.toDate)} · ${data.arrearSummary.monthsCount} Months)`
      }</div>
      <div class="fmt-highlight-grid">
        <div class="fmt-kpi-card">
          <div class="fmt-kpi-label">${isHi ? 'कुल आहरित (Total Drawn)' : 'Total Drawn'}</div>
          <div class="fmt-kpi-val">₹${formatInr(data.arrearSummary.totalDrawn)}</div>
        </div>
        <div class="fmt-kpi-card">
          <div class="fmt-kpi-label">${isHi ? 'कुल देय (Total Due)' : 'Total Due'}</div>
          <div class="fmt-kpi-val">₹${formatInr(data.arrearSummary.totalDue)}</div>
        </div>
        <div class="fmt-kpi-card accent">
          <div class="fmt-kpi-label">${isHi ? 'शुद्ध देय नकद एरियर' : 'Net Cash Payable Arrear'}</div>
          <div class="fmt-kpi-val">₹${formatInr(data.arrearSummary.netCashArrear)}</div>
        </div>
      </div>
      <div class="small-note" style="margin-top:4px;">
        <strong>${isHi ? 'सकल एरियर:' : 'Gross Arrear:'}</strong> ₹${formatInr(data.arrearSummary.grossArrear)} &nbsp;|&nbsp;
        <strong>${isHi ? 'GPF / NPS जमा:' : 'GPF / NPS Credit:'}</strong> ₹${formatInr(data.arrearSummary.gpfNpsDeposit)} &nbsp;|&nbsp;
        <strong>TDS:</strong> ₹${formatInr(data.arrearSummary.tdsDeduction)} &nbsp;|&nbsp;
        <strong>${isHi ? 'शुद्ध नकद (शब्दों में):' : 'Net Cash in Words:'}</strong> ${escapeHtml(
          isHi
            ? numberToIndianWordsHi(data.arrearSummary.netCashArrear)
            : numberToIndianWordsEn(data.arrearSummary.netCashArrear)
        )}
      </div>
    `
    : '';

  const safeEmpSlug = (data.empId || data.empName || 'employee')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);

  const bodyHtml = `
    <div class="doc-page">
      <div class="fmt-banner">
        <img src="${escapeHtml(logoSrc)}" alt="Logo" class="fmt-banner-logo" />
        <div>
          <div class="fmt-banner-kicker">${
            isHi
              ? 'राजस्थान सिविल सेवा (पुनरीक्षित वेतन) नियम, 2017 · वेतन स्थिरीकरण प्रपत्र'
              : 'RAJASTHAN CIVIL SERVICES (REVISED PAY) RULES, 2017 · PAY FIXATION SHEET'
          }</div>
          <div class="fmt-banner-title">${
            isHi
              ? 'वेतन स्थिरीकरण एवं पे-मैट्रिक्स निर्धारण प्रपत्र (PAY FIXATION STATEMENT)'
              : 'OFFICIAL PAY FIXATION & PAY MATRIX FITTING STATEMENT'
          }</div>
          <div class="fmt-banner-sub">${escapeHtml(
            data.schoolName || (isHi ? 'राजकीय विद्यालय / कार्यालय, राजस्थान' : 'Government School / Office, Rajasthan')
          )}</div>
        </div>
      </div>

      ${
        data.orderNo || data.orderDate
          ? `<div class="order-meta">
              <span>${isHi ? 'क्रमांक:' : 'Order Ref. No.:'} ${escapeHtml(data.orderNo || '________________')}</span>
              <span>${isHi ? 'दिनांक:' : 'Date:'} ${escapeHtml(formatDateDMY(data.orderDate || getTodayISO()))}</span>
            </div>`
          : ''
      }

      <div class="fmt-section-title">${
        isHi ? '1. कार्मिक का सेवा एवं पहचान विवरण' : '1. Employee Service & Identification Particulars'
      }</div>
      <div class="fmt-meta-grid">
        <div class="fmt-meta-item"><strong>${isHi ? 'कार्मिक का नाम' : 'Employee Name'}:</strong> ${escapeHtml(data.empName || '________________________')}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'एम्प्लॉई आईडी' : 'Employee ID'}:</strong> ${escapeHtml(data.empId || 'RJ________________')}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'पदनाम (Post)' : 'Designation'}:</strong> ${escapeHtml(data.designation || '—')}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'स्थिरीकरण आधार' : 'Fixation Basis'}:</strong> ${escapeHtml(data.fixationReasonLabel)}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'स्थिरीकरण प्रभावी तिथि' : 'Effective Date'}:</strong> ${escapeHtml(formatDateDMY(data.effectiveDate))}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'आगामी वार्षिक वृद्धि तिथि' : 'Next Increment Date'}:</strong> ${escapeHtml(data.nextIncrementDate || (isHi ? '01 जुलाई (RSR अनुसार)' : '01 July (as per RSR)'))}</div>
        ${data.dob ? `<div class="fmt-meta-item"><strong>${isHi ? 'जन्म तिथि (DOB)' : 'Date of Birth'}:</strong> ${escapeHtml(formatDateDMY(data.dob))}</div>` : ''}
        ${data.doj ? `<div class="fmt-meta-item"><strong>${isHi ? 'प्रथम कार्यग्रहण तिथि' : 'Date of Joining'}:</strong> ${escapeHtml(formatDateDMY(data.doj))}</div>` : ''}
        ${data.gpfPranNo ? `<div class="fmt-meta-item"><strong>GPF / PRAN:</strong> ${escapeHtml(data.gpfPranNo)}</div>` : ''}
      </div>

      <div class="fmt-section-title">${
        isHi
          ? '2. पूर्व बनाम संशोधित वेतन स्थिरीकरण तुलना तालिका (RPS-2017)'
          : '2. Pre-Fixation vs Revised Pay Fixation Comparison (RPS-2017)'
      }</div>

      <table class="gov-table">
        <thead>
          <tr>
            <th style="width: 34%;">${isHi ? 'वेतन घटक / विवरण' : 'Pay Component / Parameter'}</th>
            <th class="num" style="width: 22%;">${isHi ? 'पूर्व वेतन (Existing)' : 'Pre-Fixation (Existing)'}</th>
            <th class="num" style="width: 22%;">${isHi ? 'संशोधित वेतन (Fixed)' : 'Post-Fixation (Revised)'}</th>
            <th class="num" style="width: 22%;">${isHi ? 'मासिक वृद्धि (Gain)' : 'Monthly Gain'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${isHi ? 'पे-मैट्रिक्स लेवल व सेल' : 'Pay Matrix Level & Cell'}</strong></td>
            <td class="num">${escapeHtml(data.oldLevel)}${data.oldCell ? ` / Cell-${escapeHtml(String(data.oldCell))}` : ''}${data.isProbationOld ? ' (Probation)' : ''}</td>
            <td class="num"><strong>${escapeHtml(data.newLevel)}${data.newCell ? ` / Cell-${escapeHtml(String(data.newCell))}` : ''}</strong></td>
            <td class="num">${data.oldLevel === data.newLevel ? (isHi ? 'समान लेवल' : 'Same Level') : `${escapeHtml(data.oldLevel)} → ${escapeHtml(data.newLevel)}`}</td>
          </tr>
          ${
            data.notionalBasic && data.notionalBasic > 0
              ? `<tr>
                  <td>${isHi ? 'नोशनल वेतन वृद्धि चरण (+1 सेल)' : 'Notional Increment Step (+1 Cell)'}</td>
                  <td class="num">₹${formatInr(data.oldBasic)}</td>
                  <td class="num">₹${formatInr(data.notionalBasic)}${data.notionalCell ? ` (Cell-${escapeHtml(String(data.notionalCell))})` : ''}</td>
                  <td class="num">+₹${formatInr(data.notionalBasic - data.oldBasic)}</td>
                </tr>`
              : ''
          }
          <tr>
            <td><strong>${isHi ? 'मूल वेतन (Basic Pay)' : 'Basic Pay'}</strong></td>
            <td class="num">₹${formatInr(data.oldBasic)}</td>
            <td class="num"><strong>₹${formatInr(data.newBasic)}</strong></td>
            <td class="num"><strong>${basicGain >= 0 ? '+' : ''}₹${formatInr(basicGain)}</strong></td>
          </tr>
          <tr>
            <td>${isHi ? `महंगाई भत्ता (DA @ ${data.newDaPercent}%)` : `Dearness Allowance (DA @ ${data.newDaPercent}%)`}</td>
            <td class="num">${data.isProbationOld ? '₹0 (0%)' : `₹${formatInr(oldDaAmt)} (${data.oldDaPercent}%)`}</td>
            <td class="num">₹${formatInr(newDaAmt)} (${data.newDaPercent}%)</td>
            <td class="num">+₹${formatInr(newDaAmt - oldDaAmt)}</td>
          </tr>
          <tr>
            <td>${isHi ? `मकान किराया भत्ता (HRA)` : 'House Rent Allowance (HRA)'}</td>
            <td class="num">${data.isProbationOld ? '₹0 (0%)' : `₹${formatInr(oldHraAmt)} (${data.oldHraPercent}%)`}</td>
            <td class="num">₹${formatInr(newHraAmt)} (${data.newHraPercent}%)</td>
            <td class="num">+₹${formatInr(newHraAmt - oldHraAmt)}</td>
          </tr>
          <tr class="total-row">
            <td>${isHi ? 'कुल सकल मासिक वेतन (Gross Pay)' : 'Total Gross Monthly Pay'}</td>
            <td class="num">₹${formatInr(oldGross)}</td>
            <td class="num">₹${formatInr(newGross)}</td>
            <td class="num">+₹${formatInr(grossGain)} / mo</td>
          </tr>
        </tbody>
      </table>

      <div class="fmt-net-box">
        <div>
          <div class="fmt-net-label">${
            isHi
              ? `निर्धारित नवीन मूल वेतन (${escapeHtml(data.newLevel)})`
              : `REVISED FIXED BASIC PAY (${escapeHtml(data.newLevel)})`
          }</div>
          <div class="fmt-net-words"><strong>${isHi ? 'शब्दों में:' : 'In Words:'}</strong> ${escapeHtml(
            isHi ? numberToIndianWordsHi(data.newBasic) : numberToIndianWordsEn(data.newBasic)
          )}</div>
        </div>
        <div class="fmt-net-amount">₹${formatInr(data.newBasic)}</div>
      </div>

      ${arrearHtml}

      <div class="fmt-note-box">
        <strong>${isHi ? 'अंडरटेकिंग एवं सत्यापन प्रमाण-पत्र (Undertaking):' : 'Undertaking & Audit Verification:'}</strong>
        ${
          isHi
            ? 'प्रमाणित किया जाता है कि उपरोक्त वेतन स्थिरीकरण राजस्थान सिविल सेवा (पुनरीक्षित वेतन) नियम, 2017 के प्रावधानों के अनुसार सही है। यदि भविष्य में कोषागार या अंकेक्षण (Audit) में किसी त्रुटिवश अधिक भुगतान पाया जाता है, तो संबंधित कार्मिक एकमुश्त/वेतन से वसूली हेतु बाध्य रहेगा।'
            : 'Certified that the above pay fixation has been calculated strictly in accordance with the Rajasthan Civil Services (Revised Pay) Rules, 2017. The employee undertakes to refund any excess payment detected subsequently during Treasury or Audit scrutiny.'
        }
      </div>

      <div class="sig-row">
        <div class="sig-block">
          <strong>${isHi ? 'कार्मिक के हस्ताक्षर' : 'Employee Signature'}</strong>
          <div>${escapeHtml(data.empName || '')}</div>
        </div>
        <div class="sig-block">
          <strong>${isHi ? 'लेखाकार / जांचकर्ता' : 'Accountant / Verifier'}</strong>
        </div>
        <div class="sig-block">
          <strong>${isHi ? 'आहरण एवं वितरण अधिकारी (DDO / PEEO)' : 'DDO / Principal / PEEO'}</strong>
          <div>${escapeHtml(data.schoolName || '')}</div>
        </div>
      </div>
    </div>
  `;

  printOfficialDocumentHtml(bodyHtml, {
    title: isHi
      ? 'वेतन स्थिरीकरण प्रपत्र (Pay Fixation Sheet)'
      : 'Rajasthan Pay Fixation Sheet (RPS-2017)',
    orientation: 'portrait',
    lang,
    extraCss: SLIP_AND_FIXATION_EXTRA_CSS,
    fileName: `rajasthan-pay-fixation-sheet-${safeEmpSlug || 'employee'}.pdf`,
  });
}

/**
 * Exports a clean, official Landscape A4 Month-by-Month 60% to 63% DA Arrear Bill Statement PDF
 * via the global live A4 Preview Modal (with one-click Download PDF & Print).
 */
export function exportFormattedDaArrearBillPdf(
  data: FormattedDaArrearBillData,
  lang: Language
): void {
  const isHi = lang === 'hi';
  const logoSrc = getLogoSrc();
  const diffPct = data.dueRate - data.drawnRate;

  const rowsHtml = data.rows
    .map(
      (r, idx) => `
        <tr>
          <td class="ctr">${idx + 1}</td>
          <td><strong>${escapeHtml(r.monthLabel)}</strong>${
            r.hasJulyIncrement
              ? `<span class="fmt-badge">${isHi ? '1 जुलाई वृद्धि' : 'Jul Incr'}</span>`
              : ''
          }</td>
          <td class="ctr">${r.days}/${r.totalDays}</td>
          <td class="num">₹${formatInr(r.basicPay)}</td>
          <td class="num">₹${formatInr(r.drawnDa)}</td>
          <td class="num">₹${formatInr(r.dueDa)}</td>
          <td class="num"><strong>+₹${formatInr(r.diffDa)}</strong></td>
          <td class="num">₹${formatInr(r.gpfDeposit)}</td>
          <td class="num">₹${formatInr(r.tds)}</td>
          <td class="num"><strong>₹${formatInr(r.netCash)}</strong></td>
          <td class="num">₹${formatInr(r.cumulativeArrear)}</td>
        </tr>
      `
    )
    .join('');

  const words = isHi
    ? numberToIndianWordsHi(data.totals.diffDa)
    : numberToIndianWordsEn(data.totals.diffDa);

  const bodyHtml = `
    <div class="doc-page">
      <div class="fmt-banner">
        <img src="${escapeHtml(logoSrc)}" alt="Logo" class="fmt-banner-logo" />
        <div>
          <div class="fmt-banner-kicker">${
            isHi
              ? `राजस्थान सरकार · वित्त विभाग (नियम) आदेश संदर्भ: ${escapeHtml(data.orderRef)}`
              : `GOVERNMENT OF RAJASTHAN · FINANCE DEPT (RULES) ORDER REF: ${escapeHtml(data.orderRef)}`
          }</div>
          <div class="fmt-banner-title">${
            isHi
              ? `माहवार महंगाई भत्ता एरियर गणना शीट (DA ${data.drawnRate}% से ${data.dueRate}% | +${diffPct}%)`
              : `MONTH-BY-MONTH DA ARREAR CALCULATION STATEMENT (${data.drawnRate}% TO ${data.dueRate}% | +${diffPct}%)`
          }</div>
          <div class="fmt-banner-sub">${escapeHtml(data.schoolName)} · ${escapeHtml(data.periodLabel)} · ${escapeHtml(data.creditModeLabel)}</div>
        </div>
      </div>

      <div class="fmt-meta-grid-3">
        <div class="fmt-meta-item"><strong>${isHi ? 'कार्मिक नाम' : 'Employee Name'}:</strong> ${escapeHtml(data.empName || '________________________')}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'एम्प्लॉई आईडी' : 'Employee ID'}:</strong> ${escapeHtml(data.empId || 'RJ________________')}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'पदनाम व लेवल' : 'Post & Level'}:</strong> ${escapeHtml(data.designation)} (${escapeHtml(data.payLevel)})</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'एरियर अवधि' : 'Arrear Period'}:</strong> ${escapeHtml(data.periodLabel)} (${data.rows.length} ${isHi ? 'माह' : 'Months'})</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'जमा / भुगतान मोड' : 'Credit Mode'}:</strong> ${escapeHtml(data.creditModeLabel)}</div>
        <div class="fmt-meta-item"><strong>${isHi ? 'कुल एरियर राशि' : 'Total DA Arrear'}:</strong> ₹${formatInr(data.totals.diffDa)}</div>
      </div>

      <table class="gov-table">
        <thead>
          <tr>
            <th class="ctr" style="width:4%;">${isHi ? 'क्र.' : '#'}</th>
            <th style="width:13%;">${isHi ? 'माह (Month)' : 'Month'}</th>
            <th class="ctr" style="width:7%;">${isHi ? 'दिवस' : 'Days'}</th>
            <th class="num" style="width:10%;">${isHi ? 'मूल वेतन' : 'Basic Pay'}</th>
            <th class="num" style="width:10%;">${isHi ? `आहरित DA (${data.drawnRate}%)` : `Drawn DA (${data.drawnRate}%)`}</th>
            <th class="num" style="width:10%;">${isHi ? `देय DA (${data.dueRate}%)` : `Due DA (${data.dueRate}%)`}</th>
            <th class="num" style="width:10%;">${isHi ? `DA अंतर (+${diffPct}%)` : `DA Diff (+${diffPct}%)`}</th>
            <th class="num" style="width:9%;">${isHi ? 'GPF जमा' : 'GPF Credit'}</th>
            <th class="num" style="width:7%;">TDS</th>
            <th class="num" style="width:10%;">${isHi ? 'नकद देय' : 'Net Cash'}</th>
            <th class="num" style="width:10%;">${isHi ? 'संचित योग' : 'Cumulative'}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr class="total-row">
            <td colspan="4">${isHi ? 'महायोग (GRAND TOTAL)' : 'GRAND TOTAL'}</td>
            <td class="num">₹${formatInr(data.totals.drawnDa)}</td>
            <td class="num">₹${formatInr(data.totals.dueDa)}</td>
            <td class="num">+₹${formatInr(data.totals.diffDa)}</td>
            <td class="num">₹${formatInr(data.totals.gpfDeposit)}</td>
            <td class="num">₹${formatInr(data.totals.tds)}</td>
            <td class="num">₹${formatInr(data.totals.netCash)}</td>
            <td class="num">₹${formatInr(data.totals.diffDa)}</td>
          </tr>
        </tbody>
      </table>

      <div class="fmt-net-box">
        <div>
          <div class="fmt-net-label">${
            isHi
              ? `कुल स्वीकृत DA एरियर (GPF जमा: ₹${formatInr(data.totals.gpfDeposit)} | नकद देय: ₹${formatInr(data.totals.netCash)})`
              : `TOTAL DA ARREAR PAYABLE (GPF Credit: ₹${formatInr(data.totals.gpfDeposit)} | Net Cash: ₹${formatInr(data.totals.netCash)})`
          }</div>
          <div class="fmt-net-words"><strong>${isHi ? 'शब्दों में:' : 'In Words:'}</strong> ${escapeHtml(words)}</div>
        </div>
        <div class="fmt-net-amount">₹${formatInr(data.totals.diffDa)}</div>
      </div>

      <div class="fmt-note-box">
        <strong>${isHi ? 'डीडीओ प्रमाण-पत्र (DDO Certificate):' : 'DDO Verification Note:'}</strong>
        ${
          isHi
            ? `प्रमाणित किया जाता है कि उपरोक्त माहवार महंगाई भत्ता (${data.drawnRate}% से ${data.dueRate}%) अंतर राशि की गणना राजस्थान वित्त विभाग के आदेश एवं सटीक Math.round विभागीय सूत्र से की गई है तथा इसका पूर्व में आहरण नहीं किया गया है।`
            : `Certified that the above month-by-month Dearness Allowance arrear (${data.drawnRate}% to ${data.dueRate}%) has been computed strictly per Rajasthan Finance Department orders using rounded rupee norms and has not been drawn previously.`
        }
      </div>

      <div class="sig-row">
        <div class="sig-block">
          <strong>${isHi ? 'कार्मिक हस्ताक्षर' : 'Employee Signature'}</strong>
          <div>${escapeHtml(data.empName || '')}</div>
        </div>
        <div class="sig-block">
          <strong>${isHi ? 'बिल लिपिक / लेखाकार' : 'Bill Clerk / Accountant'}</strong>
        </div>
        <div class="sig-block">
          <strong>${isHi ? 'आहरण एवं वितरण अधिकारी (DDO / PEEO)' : 'Drawing & Disbursing Officer (DDO)'}</strong>
          <div>${escapeHtml(data.schoolName)}</div>
        </div>
      </div>
    </div>
  `;

  printOfficialDocumentHtml(bodyHtml, {
    title: isHi
      ? `माहवार DA एरियर शीट (${data.drawnRate}% से ${data.dueRate}%)`
      : `Month-by-Month DA Arrear Bill (${data.drawnRate}% to ${data.dueRate}%)`,
    orientation: 'landscape',
    lang,
    extraCss: SLIP_AND_FIXATION_EXTRA_CSS,
    fileName: `rajasthan-da-arrear-${data.drawnRate}-to-${data.dueRate}-${data.payLevel.toLowerCase()}.pdf`,
  });
}
