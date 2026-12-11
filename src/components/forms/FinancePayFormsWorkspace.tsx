import { useMemo, useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import {
  calculateMacpFixation,
  getNextIncrementPay,
  RAJASTHAN_PAY_MATRIX,
} from '../../data/rajasthanPayMatrix';
import type { ImportedEmployee, Language } from '../../types/portal';
import {
  escapeHtml,
  formatDateDMY,
  formatInr,
  getTodayISO,
  numberToIndianWordsEn,
  numberToIndianWordsHi,
  printOfficialDocumentHtml,
} from '../../utils/officialFormPrint';
import { exportSimpleTableXlsx } from '../../utils/xlsxExport';
import { OfficialFormShell } from './OfficialFormShell';

export type FinancePayFormId =
  | 'form-pl-retirement'
  | 'form-pl-surrender'
  | 'form-surrender-arrear'
  | 'form-acp-macp-fixation'
  | 'form-hindi-increment'
  | 'form-hra-sanction'
  | 'form-first-bill-checklist';

interface FinancePayFormsWorkspaceProps {
  formId: FinancePayFormId;
  lang: Language;
  onBack: () => void;
}

export function FinancePayFormsWorkspace({
  formId,
  lang,
  onBack,
}: FinancePayFormsWorkspaceProps) {
  switch (formId) {
    case 'form-pl-retirement':
      return <PlRetirementOrderTool lang={lang} onBack={onBack} />;
    case 'form-pl-surrender':
      return <PlSurrenderOrderTool lang={lang} onBack={onBack} />;
    case 'form-surrender-arrear':
      return <SurrenderArrearDiffTool lang={lang} onBack={onBack} />;
    case 'form-acp-macp-fixation':
      return <AcpMacpFixationOrderTool lang={lang} onBack={onBack} />;
    case 'form-hindi-increment':
      return <HindiAnnualIncrementTool lang={lang} onBack={onBack} />;
    case 'form-hra-sanction':
      return <HraSanctionOrderTool lang={lang} onBack={onBack} />;
    case 'form-first-bill-checklist':
      return <NewJoineeFirstBillChecklistTool lang={lang} onBack={onBack} />;
  }
}

// ============================================================================
// 1. PL ENCASHMENT ON RETIREMENT ORDER (RSR 244(1))
// ============================================================================

function PlRetirementOrderTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(
    schoolProfile.schoolName || 'कार्यालय प्रधानाचार्य एवं पीईईओ, राजकीय उच्च माध्यमिक विद्यालय'
  );
  const [orderNo, setOrderNo] = useState('राउमावि/संस्था/PL-नकद/2026-27/104');
  const [orderDate, setOrderDate] = useState(getTodayISO());
  const [empName, setEmpName] = useState('श्री रमेश कुमार शर्मा');
  const [empPost, setEmpPost] = useState('व्याख्याता (गणित)');
  const [postingPlace, setPostingPlace] = useState(schoolProfile.schoolName || 'रा.उ.मा.वि. सांगानेर, जयपुर');
  const [retirementDate, setRetirementDate] = useState('2026-08-31');
  const [basicPay, setBasicPay] = useState(76200);
  const [daPercent, setDaPercent] = useState(63);
  const [totalPlInServiceBook, setTotalPlInServiceBook] = useState(312);
  const [encashDays, setEncashDays] = useState(300);
  const [subTreasury, setSubTreasury] = useState('उप कोषाधिकारी, सांगानेर (जयपुर)');

  const cappedDays = Math.min(300, Math.max(0, Math.min(encashDays, totalPlInServiceBook)));
  const remainingPl = Math.max(0, totalPlInServiceBook - cappedDays);
  const basicComponent = Math.round((basicPay * cappedDays) / 30);
  const daComponent = Math.round((basicComponent * daPercent) / 100);
  const totalAmount = basicComponent + daComponent;
  const wordsHi = numberToIndianWordsHi(totalAmount);
  const wordsEn = numberToIndianWordsEn(totalAmount);

  const handlePickEmp = (emp: ImportedEmployee) => {
    setEmpName(emp.name);
    if (emp.post) setEmpPost(emp.post);
    if (emp.school) setPostingPlace(emp.school);
    const bp = Number(emp.basicPay);
    if (bp > 0) setBasicPay(bp);
  };

  const handlePrint = () => {
    const html = `
      <div class="doc-page">
        <div class="doc-header">
          <h1>${escapeHtml(officeName)}</h1>
        </div>
        <div class="order-meta">
          <span>क्रमांक :- ${escapeHtml(orderNo)}</span>
          <span>दिनांक :- ${escapeHtml(formatDateDMY(orderDate))}</span>
        </div>
        <div class="order-title">:: कार्यालय आदेश ::</div>
        <p class="para indent">
          राजस्थान सेवा नियम के नियम 244 (1) एवं वित्त विभाग के आदेश दिनांक 03.04.2002 एवं 26.03.2002 के अनुसरण में
          <strong>${escapeHtml(empName)}</strong>, पद <strong>${escapeHtml(empPost)}</strong>,
          पदस्थापन स्थान <strong>${escapeHtml(postingPlace)}</strong> के दिनांक <strong>${escapeHtml(formatDateDMY(retirementDate))}</strong>
          को अधिवार्षिकी आयु पूर्ण कर सेवानिवृत्त होने के फलस्वरूप उनकी सेवा पुस्तिका में अंकित एवं सत्यापित कुल
          <strong>${totalPlInServiceBook}</strong> दिवस के अप्रयुक्त उपार्जित अवकाशों (PL) में से अधिकतम सीमा के अंतर्गत
          <strong>${cappedDays} दिवस</strong> के उपार्जित अवकाश के बदले नकद भुगतान (Leave Encashment) की एतद्द्वारा स्वीकृति प्रदान की जाती है।
        </p>
        <p class="para">
          इस स्वीकृति के पश्चात संबंधित कार्मिक के उपार्जित अवकाश खाते में शेष अवकाश <strong>${remainingPl} दिवस</strong> रहेंगे।
          इस पर होने वाला व्यय बजट मद <strong>मांग संख्या 15 — 2071 पेंशन तथा अन्य सेवानिवृत्ति हितलाभ — 01 सिविल — 115 अवकाश नकदीकरण (आयोजना भिन्न)</strong> में विकलनीय होगा।
        </p>
        <table class="gov-table">
          <thead>
            <tr>
              <th>क्र.सं.</th>
              <th>कार्मिक का नाम व पद</th>
              <th class="num">मूल वेतन (₹)</th>
              <th class="ctr">महंगाई भत्ता (%)</th>
              <th class="ctr">स्वीकृत PL दिवस</th>
              <th class="num">मूल वेतन राशि (₹)</th>
              <th class="num">DA राशि (₹)</th>
              <th class="num">कुल देय राशि (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="ctr">1</td>
              <td>${escapeHtml(empName)}<br/>${escapeHtml(empPost)}</td>
              <td class="num">${formatInr(basicPay)}</td>
              <td class="ctr">${daPercent}%</td>
              <td class="ctr">${cappedDays}</td>
              <td class="num">${formatInr(basicComponent)}</td>
              <td class="num">${formatInr(daComponent)}</td>
              <td class="num"><strong>${formatInr(totalAmount)}</strong></td>
            </tr>
          </tbody>
        </table>
        <p class="para">
          <strong>कुल देय राशि शब्दों में :-</strong> ₹${formatInr(totalAmount)}/- (${escapeHtml(wordsHi)} / ${escapeHtml(wordsEn)})।
        </p>
        <p class="para">प्रमाणित किया जाता है कि उक्त उपार्जित अवकाशों का इन्द्राज संबंधित कार्मिक की सेवा पुस्तिका में कर दिया गया है तथा इस हेतु पूर्व में कोई भुगतान नहीं किया गया है।</p>
        <div class="sig-right">
          <div class="sig-block">
            <strong>आहरण एवं वितरण अधिकारी (DDO / प्रधानाचार्य)</strong>
            <span>${escapeHtml(officeName)}</span>
          </div>
        </div>
        <div class="order-meta" style="margin-top:20px;">
          <span>प्रतिलिपि सूचनार्थ एवं आवश्यक कार्यवाही हेतु :-</span>
          <span>दिनांक :- ${escapeHtml(formatDateDMY(orderDate))}</span>
        </div>
        <ol class="copy-list">
          <li>श्रीमान् ${escapeHtml(subTreasury)} को आवश्यक कार्यवाही हेतु।</li>
          <li>लेखा शाखा / बिल क्लर्क, स्थानीय कार्यालय को बिल निर्माण हेतु।</li>
          <li>संबंधित कार्मिक ${escapeHtml(empName)}, ${escapeHtml(empPost)} को सूचनार्थ।</li>
          <li>निजी पत्रावली / रक्षित पत्रावली।</li>
        </ol>
        <div class="sig-right">
          <div class="sig-block">
            <strong>आहरण एवं वितरण अधिकारी (DDO)</strong>
            <span>${escapeHtml(officeName)}</span>
          </div>
        </div>
      </div>`;
    printOfficialDocumentHtml(html, {
      title: `PL Retirement Encashment Order - ${empName}`,
      lang: 'hi',
    });
  };

  return (
    <OfficialFormShell
      formId="form-pl-retirement"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={handlePickEmp}
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] lg:col-span-7">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {isHi ? 'सेवानिवृत्ति उपार्जित अवकाश विवरण (RSR 244)' : 'Retirement PL Encashment Details (RSR 244)'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'कार्यालय का नाम' : 'Office / School Name'}
              </span>
              <input
                type="text"
                value={officeName}
                onChange={(e) => setOfficeName(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'आदेश क्रमांक' : 'Order No.'}
              </span>
              <input
                type="text"
                value={orderNo}
                onChange={(e) => setOrderNo(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'आदेश दिनांक' : 'Order Date'}
              </span>
              <input
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'सेवानिवृत्त कार्मिक का नाम' : 'Retiring Employee Name'}
              </span>
              <input
                type="text"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'पदनाम' : 'Designation / Post'}
              </span>
              <input
                type="text"
                value={empPost}
                onChange={(e) => setEmpPost(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'पदस्थापन स्थान' : 'Place of Posting'}
              </span>
              <input
                type="text"
                value={postingPlace}
                onChange={(e) => setPostingPlace(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'सेवानिवृत्ति तिथि' : 'Date of Retirement'}
              </span>
              <input
                type="date"
                value={retirementDate}
                onChange={(e) => setRetirementDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'अंतिम मूल वेतन (₹)' : 'Last Basic Pay (₹)'}
              </span>
              <input
                type="number"
                value={basicPay}
                onChange={(e) => setBasicPay(Math.max(0, Number(e.target.value) || 0))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'महंगाई भत्ता (DA %)' : 'Dearness Allowance (DA %)'}
              </span>
              <input
                type="number"
                value={daPercent}
                onChange={(e) => setDaPercent(Math.max(0, Number(e.target.value) || 0))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'सेवा पुस्तिका में कुल शेष PL (दिवस)' : 'Total Unutilized PL in Service Book'}
              </span>
              <input
                type="number"
                value={totalPlInServiceBook}
                onChange={(e) => setTotalPlInServiceBook(Math.max(0, Number(e.target.value) || 0))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'नकदीकरण PL दिवस (अधिकतम 300)' : 'Encashed PL Days (Max 300)'}
              </span>
              <input
                type="number"
                max={300}
                value={encashDays}
                onChange={(e) => setEncashDays(Math.max(0, Number(e.target.value) || 0))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'उप कोषागार का नाम' : 'Sub-Treasury Office'}
              </span>
              <input
                type="text"
                value={subTreasury}
                onChange={(e) => setSubTreasury(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
          </div>
        </div>

        {/* Live Calculation Summary */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] lg:col-span-5">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {isHi ? 'स्वतः नकदीकरण गणना (Head 2071-01-115)' : 'Auto Encashment Calculation (Head 2071-01-115)'}
          </h2>
          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-secondary)]">{isHi ? 'स्वीकृत PL दिवस (Cap 300)' : 'Admissible PL Days (Cap 300)'}</dt>
              <dd className="font-mono-tabular font-bold text-[var(--text-primary)]">{cappedDays} {isHi ? 'दिवस' : 'days'}</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-secondary)]">{isHi ? 'शेष PL बैलेंस' : 'Remaining PL Balance'}</dt>
              <dd className="font-mono-tabular font-semibold text-[var(--text-primary)]">{remainingPl} {isHi ? 'दिवस' : 'days'}</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-secondary)]">{isHi ? 'मूल वेतन घटक (Basic × Days / 30)' : 'Basic Pay Component (Basic × Days / 30)'}</dt>
              <dd className="font-mono-tabular font-bold text-[var(--text-primary)]">₹{formatInr(basicComponent)}</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-secondary)]">{isHi ? `महंगाई भत्ता (${daPercent}%)` : `Dearness Allowance (${daPercent}%)`}</dt>
              <dd className="font-mono-tabular font-bold text-[var(--text-primary)]">₹{formatInr(daComponent)}</dd>
            </div>
            <div className="flex justify-between rounded-xl bg-emerald-500/10 p-3 text-sm">
              <dt className="font-bold text-emerald-800 dark:text-emerald-300">{isHi ? 'कुल देय नकदीकरण राशि' : 'Total Payable Encashment'}</dt>
              <dd className="font-mono-tabular font-extrabold text-emerald-800 dark:text-emerald-300">₹{formatInr(totalAmount)}</dd>
            </div>
          </dl>
          <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">{wordsHi}</p>
            <p className="mt-1">{wordsEn}</p>
          </div>
          {encashDays > 300 && (
            <p className="mt-3 text-xs font-semibold text-amber-600 dark:text-amber-400">
              {isHi
                ? 'नोट: राजस्थान सेवा नियम के अनुसार अधिकतम 300 दिवस तक ही PL नकदीकरण देय है।'
                : 'Note: Rajasthan Service Rules cap retirement PL encashment at 300 days maximum.'}
            </p>
          )}
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 2. PL SURRENDER OFFICE ORDER (15 DAYS — MULTI-EMPLOYEE)
// ============================================================================

interface PlSurrenderRow {
  id: string;
  name: string;
  post: string;
  appDate: string;
  basicPay: number;
  totalPl: number;
  surrenderDays: number;
}

function PlSurrenderOrderTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(
    schoolProfile.schoolName || 'कार्यालय प्रधानाचार्य, राजकीय उच्च माध्यमिक विद्यालय'
  );
  const [orderNo, setOrderNo] = useState('राउमावि/संस्था/PL-समर्पण/2026-27/42');
  const [orderDate, setOrderDate] = useState(getTodayISO());
  const [financialYear, setFinancialYear] = useState('2026-27');
  const [monthLabel, setMonthLabel] = useState('अप्रैल 2026');
  const [daPercent, setDaPercent] = useState(63);
  const [rows, setRows] = useState<PlSurrenderRow[]>([
    {
      id: 'pls-1',
      name: 'श्री रमेश कुमार शर्मा',
      post: 'व्याख्याता',
      appDate: '2026-04-02',
      basicPay: 52000,
      totalPl: 145,
      surrenderDays: 15,
    },
    {
      id: 'pls-2',
      name: 'श्रीमती सुनीता मीणा',
      post: 'वरिष्ठ अध्यापक',
      appDate: '2026-04-03',
      basicPay: 43800,
      totalPl: 92,
      surrenderDays: 15,
    },
  ]);

  const computed = useMemo(() => {
    return rows.map((r) => {
      const rem = Math.max(0, r.totalPl - r.surrenderDays);
      const basicAmt = Math.round((r.basicPay * r.surrenderDays) / 30);
      const daAmt = Math.round((basicAmt * daPercent) / 100);
      const total = basicAmt + daAmt;
      return { ...r, remainingPl: rem, basicAmt, daAmt, total };
    });
  }, [rows, daPercent]);

  const grandTotal = computed.reduce((s, r) => s + r.total, 0);

  const handleImportAll = (list: ImportedEmployee[]) => {
    setRows(
      list.map((e, i) => ({
        id: `pls-imp-${i}-${Date.now()}`,
        name: e.name,
        post: e.post || 'अध्यापक',
        appDate: orderDate,
        basicPay: Number(e.basicPay) || 35800,
        totalPl: 120,
        surrenderDays: 15,
      }))
    );
  };

  const handleExportXlsx = async () => {
    await exportSimpleTableXlsx({
      title: `${officeName} — PL SURRENDER OFFICE ORDER (FY ${financialYear})`,
      subtitle: `Order No: ${orderNo} | Date: ${formatDateDMY(orderDate)} | DA: ${daPercent}%`,
      sheetName: 'PL Surrender Order',
      columns: ['S.No', 'Employee Name', 'Post', 'App Date', 'Basic Pay', 'Total PL', 'Surrender Days', 'Remaining PL', 'Basic Amt', `DA (${daPercent}%)`, 'Total Payable'],
      rows: [
        ...computed.map((r, i) => [
          i + 1, r.name, r.post, formatDateDMY(r.appDate), r.basicPay, r.totalPl, r.surrenderDays, r.remainingPl, r.basicAmt, r.daAmt, r.total,
        ]),
        ['', 'GRAND TOTAL', '', '', '', '', '', '', '', '', grandTotal],
      ],
      fileName: `pl-surrender-order-${financialYear}.xlsx`,
    });
  };

  const handlePrint = () => {
    const trHtml = computed
      .map(
        (r, i) => `
      <tr>
        <td class="ctr">${i + 1}</td>
        <td>${escapeHtml(r.name)}<br/><span class="small-note">${escapeHtml(r.post)}</span></td>
        <td class="ctr">${escapeHtml(formatDateDMY(r.appDate))}</td>
        <td class="num">${formatInr(r.basicPay)}</td>
        <td class="ctr">${r.totalPl}</td>
        <td class="ctr"><strong>${r.surrenderDays}</strong></td>
        <td class="ctr">${r.remainingPl}</td>
        <td class="num">${formatInr(r.basicAmt)}</td>
        <td class="num">${formatInr(r.daAmt)}</td>
        <td class="num"><strong>${formatInr(r.total)}</strong></td>
      </tr>`
      )
      .join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>${escapeHtml(officeName)}</h1>
        </div>
        <div class="order-meta">
          <span>क्रमांक :- ${escapeHtml(orderNo)}</span>
          <span>दिनांक :- ${escapeHtml(formatDateDMY(orderDate))}</span>
        </div>
        <div class="order-title">:: कार्यालय आदेश (उपार्जित अवकाश समर्पण / PL Surrender) ::</div>
        <p class="para indent">
          राजस्थान सरकार वित्त विभाग के आदेश क्रमांक <strong>F.1(12)FD/Rules/2005 दिनांक 06-02-2009</strong> एवं समय-समय पर जारी संशोधनों के अनुसार
          वित्तीय वर्ष / ब्लॉक वर्ष <strong>${escapeHtml(financialYear)}</strong> (माह ${escapeHtml(monthLabel)}) में निम्नांकित कार्मिकों द्वारा
          प्रस्तुत आवेदन-पत्रों के क्रम में उनके उपार्जित अवकाश खाते में से <strong>15 दिवस (या अंकित दिवस)</strong> का उपार्जित अवकाश समर्पण कर
          नकद भुगतान (महंगाई भत्ता ${daPercent}% सहित) की एतद्द्वारा स्वीकृति प्रदान की जाती है :-
        </p>
        <table class="gov-table">
          <thead>
            <tr>
              <th rowspan="2">क्र.सं.</th>
              <th rowspan="2">कार्मिक का नाम व पद</th>
              <th rowspan="2">आवेदन दिनांक</th>
              <th rowspan="2" class="num">मूल वेतन (₹)</th>
              <th colspan="3">समर्पित अवकाश विवरण (दिवस)</th>
              <th colspan="3">देय राशि विवरण (₹)</th>
            </tr>
            <tr>
              <th>कुल PL</th>
              <th>समर्पित</th>
              <th>शेष PL</th>
              <th class="num">मूल वेतन</th>
              <th class="num">DA (${daPercent}%)</th>
              <th class="num">कुल देय</th>
            </tr>
          </thead>
          <tbody>
            ${trHtml}
            <tr class="total-row">
              <td colspan="9" class="num">महायोग (कुल स्वीकृत राशि)</td>
              <td class="num">${formatInr(grandTotal)}</td>
            </tr>
          </tbody>
        </table>
        <p class="para"><strong>कुल स्वीकृत राशि शब्दों में :-</strong> ₹${formatInr(grandTotal)}/- (${escapeHtml(numberToIndianWordsHi(grandTotal))})।</p>
        <p class="para">प्रमाणित किया जाता है कि उक्त कार्मिकों ने वर्तमान ब्लॉक वर्ष ${escapeHtml(financialYear)} में इससे पूर्व उपार्जित अवकाश समर्पण का लाभ नहीं लिया है तथा समर्पित अवकाशों की प्रविष्टि सेवा पुस्तिका में लाल स्याही से कर दी गई है।</p>
        <div class="sig-right">
          <div class="sig-block">
            <strong>आहरण एवं वितरण अधिकारी (DDO)</strong>
            <span>${escapeHtml(officeName)}</span>
          </div>
        </div>
        <p class="para" style="margin-top:16px;"><strong>प्रतिलिपि सूचनार्थ एवं आवश्यक कार्यवाही हेतु :-</strong></p>
        <ol class="copy-list">
          <li>उप कोषाधिकारी महोदय, संबंधित उप कोषागार।</li>
          <li>लेखा शाखा / बिल क्लर्क को IFMS 3.0 पर समर्पण बिल निर्माण हेतु।</li>
          <li>संबंधित कार्मिक / निजी पत्रावली एवं रक्षित पत्रावली।</li>
        </ol>
      </div>`,
      { title: `PL Surrender Office Order ${financialYear}`, orientation: 'landscape', lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-pl-surrender"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onExportXlsx={handleExportXlsx}
      onImportAllEmployees={handleImportAll}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Office Name'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'क्रमांक' : 'Order No.'}</span>
            <input type="text" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'दिनांक' : 'Date'}</span>
            <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'ब्लॉक / वित्तीय वर्ष' : 'Block / FY'}</span>
            <input type="text" value={financialYear} onChange={(e) => setFinancialYear(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'DA % / माह' : 'DA % / Month'}</span>
            <div className="flex gap-1.5">
              <input type="number" value={daPercent} onChange={(e) => setDaPercent(Number(e.target.value) || 0)} className="h-9 w-16 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs font-bold text-[var(--text-primary)]" />
              <input type="text" value={monthLabel} onChange={(e) => setMonthLabel(e.target.value)} className="h-9 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
            </div>
          </label>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                <th className="px-2.5 py-2.5">#</th>
                <th className="px-2.5 py-2.5">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</th>
                <th className="px-2.5 py-2.5">{isHi ? 'पद' : 'Post'}</th>
                <th className="px-2.5 py-2.5">{isHi ? 'आवेदन दिनांक' : 'App Date'}</th>
                <th className="px-2.5 py-2.5 text-right">{isHi ? 'मूल वेतन (₹)' : 'Basic (₹)'}</th>
                <th className="px-2.5 py-2.5 text-center">{isHi ? 'कुल PL' : 'Total PL'}</th>
                <th className="px-2.5 py-2.5 text-center">{isHi ? 'समर्पित' : 'Surrender'}</th>
                <th className="px-2.5 py-2.5 text-center">{isHi ? 'शेष' : 'Rem.'}</th>
                <th className="px-2.5 py-2.5 text-right">{isHi ? 'मूल राशि' : 'Basic Amt'}</th>
                <th className="px-2.5 py-2.5 text-right">{isHi ? `DA (${daPercent}%)` : `DA (${daPercent}%)`}</th>
                <th className="px-2.5 py-2.5 text-right">{isHi ? 'कुल देय (₹)' : 'Total (₹)'}</th>
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {computed.map((r, i) => (
                <tr key={r.id}>
                  <td className="px-2.5 py-2 font-mono-tabular">{i + 1}</td>
                  <td className="px-2.5 py-2">
                    <input type="text" value={r.name} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, name: e.target.value } : x))} className="h-8 w-40 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2.5 py-2">
                    <input type="text" value={r.post} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, post: e.target.value } : x))} className="h-8 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2.5 py-2">
                    <input type="date" value={r.appDate} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, appDate: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2.5 py-2 text-right">
                    <input type="number" value={r.basicPay} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, basicPay: Number(e.target.value) || 0 } : x))} className="h-8 w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2.5 py-2 text-center">
                    <input type="number" value={r.totalPl} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, totalPl: Number(e.target.value) || 0 } : x))} className="h-8 w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-center font-mono-tabular text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2.5 py-2 text-center">
                    <input type="number" max={15} value={r.surrenderDays} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, surrenderDays: Math.min(15, Math.max(0, Number(e.target.value) || 0)) } : x))} className="h-8 w-14 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-center font-mono-tabular text-xs font-bold text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2.5 py-2 text-center font-mono-tabular font-semibold">{r.remainingPl}</td>
                  <td className="px-2.5 py-2 text-right font-mono-tabular">₹{formatInr(r.basicAmt)}</td>
                  <td className="px-2.5 py-2 text-right font-mono-tabular">₹{formatInr(r.daAmt)}</td>
                  <td className="px-2.5 py-2 text-right font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">₹{formatInr(r.total)}</td>
                  <td className="px-2 py-2 text-center">
                    <button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-rose-600" aria-label="Remove row">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-bold">
                <td colSpan={10} className="px-3 py-2.5 text-right">{isHi ? 'महायोग (GRAND TOTAL)' : 'GRAND TOTAL'}</td>
                <td className="px-2.5 py-2.5 text-right font-mono-tabular text-emerald-700 dark:text-emerald-400">₹{formatInr(grandTotal)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              setRows((p) => [
                ...p,
                { id: `pls-${Date.now()}`, name: '', post: 'अध्यापक', appDate: orderDate, basicPay: 36900, totalPl: 100, surrenderDays: 15 },
              ])
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
          >
            <Plus className="h-4 w-4" />
            <span>{isHi ? 'कार्मिक जोड़ें' : 'Add Employee Row'}</span>
          </button>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {numberToIndianWordsHi(grandTotal)}
          </p>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 3. SURRENDER ARREAR DIFFERENCE SHEET (DUE vs DRAWN)
// ============================================================================

interface SurrenderArrearRow {
  id: string;
  month: string;
  duePay: number;
  drawnPay: number;
  gpfDue: number;
  gpfDed: number;
  incomeTax: number;
}

function SurrenderArrearDiffTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan');
  const [empName, setEmpName] = useState('Sh. Ramesh Kumar Sharma');
  const [empPost, setEmpPost] = useState('Lecturer (Mathematics)');
  const [surrenderMonth, setSurrenderMonth] = useState('April 2026');
  const [basicExisting, setBasicExisting] = useState(52000);
  const [basicOld, setBasicOld] = useState(50500);
  const [daExisting, setDaExisting] = useState(63);
  const [daOld, setDaOld] = useState(60);

  const [rows, setRows] = useState<SurrenderArrearRow[]>([
    {
      id: 'sa-1',
      month: 'Apr 2026 (15 Days Surrender)',
      duePay: 26000,
      drawnPay: 25250,
      gpfDue: 0,
      gpfDed: 0,
      incomeTax: 0,
    },
  ]);

  const handleAutoCompute15DayRow = () => {
    const due15 = Math.round(basicExisting / 2);
    const drawn15 = Math.round(basicOld / 2);
    setRows([
      {
        id: `sa-${Date.now()}`,
        month: `${surrenderMonth} (15 Days PL Surrender)`,
        duePay: due15,
        drawnPay: drawn15,
        gpfDue: 0,
        gpfDed: 0,
        incomeTax: 0,
      },
    ]);
  };

  const computed = useMemo(() => {
    return rows.map((r) => {
      const dueDa = Math.round((r.duePay * daExisting) / 100);
      const dueTotal = r.duePay + dueDa;
      const drawnDa = Math.round((r.drawnPay * daOld) / 100);
      const drawnTotal = r.drawnPay + drawnDa;
      const diffPay = r.duePay - r.drawnPay;
      const diffDa = dueDa - drawnDa;
      const diffTotal = dueTotal - drawnTotal;
      const gpfDiff = r.gpfDue - r.gpfDed;
      const totalDed = gpfDiff + r.incomeTax;
      const netPay = diffTotal - totalDed;
      return { ...r, dueDa, dueTotal, drawnDa, drawnTotal, diffPay, diffDa, diffTotal, gpfDiff, totalDed, netPay };
    });
  }, [rows, daExisting, daOld]);

  const totals = useMemo(() => {
    return computed.reduce(
      (acc, r) => ({
        duePay: acc.duePay + r.duePay,
        dueDa: acc.dueDa + r.dueDa,
        dueTotal: acc.dueTotal + r.dueTotal,
        drawnPay: acc.drawnPay + r.drawnPay,
        drawnDa: acc.drawnDa + r.drawnDa,
        drawnTotal: acc.drawnTotal + r.drawnTotal,
        diffPay: acc.diffPay + r.diffPay,
        diffDa: acc.diffDa + r.diffDa,
        diffTotal: acc.diffTotal + r.diffTotal,
        gpfDiff: acc.gpfDiff + r.gpfDiff,
        incomeTax: acc.incomeTax + r.incomeTax,
        totalDed: acc.totalDed + r.totalDed,
        netPay: acc.netPay + r.netPay,
      }),
      { duePay: 0, dueDa: 0, dueTotal: 0, drawnPay: 0, drawnDa: 0, drawnTotal: 0, diffPay: 0, diffDa: 0, diffTotal: 0, gpfDiff: 0, incomeTax: 0, totalDed: 0, netPay: 0 }
    );
  }, [computed]);

  const handleExportXlsx = async () => {
    await exportSimpleTableXlsx({
      title: `SURRENDER ARREAR DIFFERENCE SHEET — ${empName} (${empPost})`,
      subtitle: `${officeName} | Basic Due: ₹${basicExisting} vs Old: ₹${basicOld} | DA Due: ${daExisting}% vs Old: ${daOld}%`,
      sheetName: 'Surrender Arrear Diff',
      columns: ['Month', 'Pay Due', `DA Due (${daExisting}%)`, 'Due Total', 'Pay Drawn', `DA Drawn (${daOld}%)`, 'Drawn Total', 'Diff Pay', 'Diff DA', 'Diff Total', 'GPF Diff', 'Income Tax', 'Total Ded.', 'Net Payment'],
      rows: [
        ...computed.map((r) => [
          r.month, r.duePay, r.dueDa, r.dueTotal, r.drawnPay, r.drawnDa, r.drawnTotal, r.diffPay, r.diffDa, r.diffTotal, r.gpfDiff, r.incomeTax, r.totalDed, r.netPay,
        ]),
        ['TOTAL', totals.duePay, totals.dueDa, totals.dueTotal, totals.drawnPay, totals.drawnDa, totals.drawnTotal, totals.diffPay, totals.diffDa, totals.diffTotal, totals.gpfDiff, totals.incomeTax, totals.totalDed, totals.netPay],
      ],
      fileName: `surrender-arrear-diff-sheet-${empName.toLowerCase().replace(/\s+/g, '-')}.xlsx`,
    });
  };

  const handlePrint = () => {
    const trs = computed
      .map(
        (r) => `
      <tr>
        <td>${escapeHtml(r.month)}</td>
        <td class="num">${formatInr(r.duePay)}</td>
        <td class="num">${formatInr(r.dueDa)}</td>
        <td class="num"><strong>${formatInr(r.dueTotal)}</strong></td>
        <td class="num">${formatInr(r.drawnPay)}</td>
        <td class="num">${formatInr(r.drawnDa)}</td>
        <td class="num"><strong>${formatInr(r.drawnTotal)}</strong></td>
        <td class="num">${formatInr(r.diffPay)}</td>
        <td class="num">${formatInr(r.diffDa)}</td>
        <td class="num"><strong>${formatInr(r.diffTotal)}</strong></td>
        <td class="num">${formatInr(r.gpfDue)}</td>
        <td class="num">${formatInr(r.gpfDed)}</td>
        <td class="num">${formatInr(r.gpfDiff)}</td>
        <td class="num">${formatInr(r.incomeTax)}</td>
        <td class="num">${formatInr(r.totalDed)}</td>
        <td class="num"><strong>${formatInr(r.netPay)}</strong></td>
      </tr>`
      )
      .join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>${escapeHtml(officeName)}</h1>
          <h2>SURRENDER ARREAR DIFFERENCE SHEET</h2>
          <p>Employee Name: <strong>${escapeHtml(empName)}</strong> (${escapeHtml(empPost)}) | Month: <strong>${escapeHtml(surrenderMonth)}</strong></p>
          <p>Basic Pay: Due ₹${formatInr(basicExisting)} / Drawn ₹${formatInr(basicOld)} | DA Rate: Due ${daExisting}% / Drawn ${daOld}%</p>
        </div>
        <table class="gov-table" style="font-size:9.5px;">
          <thead>
            <tr>
              <th rowspan="2">Month / Period</th>
              <th colspan="3">Pay Due (Revised)</th>
              <th colspan="3">Pay Drawn (Already Paid)</th>
              <th colspan="3">Pay Difference (Arrear)</th>
              <th colspan="3">GPF / E.Pen.F.</th>
              <th rowspan="2">Income Tax</th>
              <th rowspan="2">Total Ded.</th>
              <th rowspan="2">Net Payment</th>
            </tr>
            <tr>
              <th>Pay</th><th>DA (${daExisting}%)</th><th>Total</th>
              <th>Pay</th><th>DA (${daOld}%)</th><th>Total</th>
              <th>Pay</th><th>DA</th><th>Total</th>
              <th>Due</th><th>Ded.</th><th>Diff</th>
            </tr>
          </thead>
          <tbody>
            ${trs}
            <tr class="total-row">
              <td>TOTAL</td>
              <td class="num">${formatInr(totals.duePay)}</td>
              <td class="num">${formatInr(totals.dueDa)}</td>
              <td class="num">${formatInr(totals.dueTotal)}</td>
              <td class="num">${formatInr(totals.drawnPay)}</td>
              <td class="num">${formatInr(totals.drawnDa)}</td>
              <td class="num">${formatInr(totals.drawnTotal)}</td>
              <td class="num">${formatInr(totals.diffPay)}</td>
              <td class="num">${formatInr(totals.diffDa)}</td>
              <td class="num">${formatInr(totals.diffTotal)}</td>
              <td class="num">—</td>
              <td class="num">—</td>
              <td class="num">${formatInr(totals.gpfDiff)}</td>
              <td class="num">${formatInr(totals.incomeTax)}</td>
              <td class="num">${formatInr(totals.totalDed)}</td>
              <td class="num">${formatInr(totals.netPay)}</td>
            </tr>
          </tbody>
        </table>
        <p class="para"><strong>Net Payable Amount in Words:</strong> ₹${formatInr(totals.netPay)}/- (${escapeHtml(numberToIndianWordsEn(totals.netPay))})</p>
        <div class="sig-row">
          <div class="sig-block"><strong>Prepared By (Bill Clerk)</strong></div>
          <div class="sig-block"><strong>Drawing &amp; Disbursing Officer (DDO)</strong><span>With Office Seal</span></div>
        </div>
      </div>`,
      { title: `Surrender Arrear Difference Sheet - ${empName}`, orientation: 'landscape', lang: 'en' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-surrender-arrear"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onExportXlsx={handleExportXlsx}
      onPickEmployee={(emp) => {
        setEmpName(emp.name);
        if (emp.post) setEmpPost(emp.post);
        const bp = Number(emp.basicPay);
        if (bp > 0) {
          setBasicExisting(bp);
          setBasicOld(bp);
        }
      }}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Office / School Name'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
            <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पद / माह' : 'Post & Surrender Month'}</span>
            <div className="flex gap-1.5">
              <input type="text" value={empPost} onChange={(e) => setEmpPost(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
              <input type="text" value={surrenderMonth} onChange={(e) => setSurrenderMonth(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'संशोधित मूल वेतन (Due Basic)' : 'Revised Basic Pay (Due)'}</span>
            <input type="number" value={basicExisting} onChange={(e) => setBasicExisting(Number(e.target.value) || 0)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पूर्व मूल वेतन (Drawn Basic)' : 'Old Basic Pay (Drawn)'}</span>
            <input type="number" value={basicOld} onChange={(e) => setBasicOld(Number(e.target.value) || 0)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'देय DA % बनाम आहरित DA %' : 'Due DA % vs Drawn DA %'}</span>
            <div className="flex items-center gap-2">
              <input type="number" value={daExisting} onChange={(e) => setDaExisting(Number(e.target.value) || 0)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs font-bold text-[var(--text-primary)]" />
              <input type="number" value={daOld} onChange={(e) => setDaOld(Number(e.target.value) || 0)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs text-[var(--text-primary)]" />
            </div>
          </label>
          <div className="flex items-end">
            <button type="button" onClick={handleAutoCompute15DayRow} className="h-9 w-full rounded-xl bg-[var(--accent-primary)]/15 px-3 text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25">
              {isHi ? '15 दिवस अंतर स्वतः भरें' : 'Auto-Compute 15-Day Row'}
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                <th className="px-2 py-2.5">{isHi ? 'माह / अवधि' : 'Month'}</th>
                <th className="px-2 py-2.5 text-right">{isHi ? 'देय Pay' : 'Due Pay'}</th>
                <th className="px-2 py-2.5 text-right">Due DA</th>
                <th className="px-2 py-2.5 text-right">{isHi ? 'आहरित Pay' : 'Drawn Pay'}</th>
                <th className="px-2 py-2.5 text-right">Drawn DA</th>
                <th className="px-2 py-2.5 text-right">{isHi ? 'अंतर योग' : 'Diff Total'}</th>
                <th className="px-2 py-2.5 text-right">GPF Due</th>
                <th className="px-2 py-2.5 text-right">GPF Ded</th>
                <th className="px-2 py-2.5 text-right">{isHi ? 'आयकर' : 'IT Tax'}</th>
                <th className="px-2 py-2.5 text-right">{isHi ? 'शुद्ध देय (₹)' : 'Net Pay (₹)'}</th>
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {computed.map((r) => (
                <tr key={r.id}>
                  <td className="px-2 py-2">
                    <input type="text" value={r.month} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, month: e.target.value } : x))} className="h-8 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2 text-right">
                    <input type="number" value={r.duePay} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, duePay: Number(e.target.value) || 0 } : x))} className="h-8 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2 text-right font-mono-tabular">₹{formatInr(r.dueDa)}</td>
                  <td className="px-2 py-2 text-right">
                    <input type="number" value={r.drawnPay} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, drawnPay: Number(e.target.value) || 0 } : x))} className="h-8 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2 text-right font-mono-tabular">₹{formatInr(r.drawnDa)}</td>
                  <td className="px-2 py-2 text-right font-mono-tabular font-bold">₹{formatInr(r.diffTotal)}</td>
                  <td className="px-2 py-2 text-right">
                    <input type="number" value={r.gpfDue} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, gpfDue: Number(e.target.value) || 0 } : x))} className="h-8 w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-right font-mono-tabular text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2 text-right">
                    <input type="number" value={r.gpfDed} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, gpfDed: Number(e.target.value) || 0 } : x))} className="h-8 w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-right font-mono-tabular text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2 text-right">
                    <input type="number" value={r.incomeTax} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, incomeTax: Number(e.target.value) || 0 } : x))} className="h-8 w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-right font-mono-tabular text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2 text-right font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">₹{formatInr(r.netPay)}</td>
                  <td className="px-2 py-2">
                    <button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600" aria-label="Delete row">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-bold">
                <td colSpan={5} className="px-3 py-2.5 text-right">TOTAL</td>
                <td className="px-2 py-2.5 text-right font-mono-tabular">₹{formatInr(totals.diffTotal)}</td>
                <td colSpan={3} className="px-2 py-2.5 text-right font-mono-tabular">Ded: ₹{formatInr(totals.totalDed)}</td>
                <td className="px-2 py-2.5 text-right font-mono-tabular text-emerald-700 dark:text-emerald-400">₹{formatInr(totals.netPay)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              setRows((p) => [...p, { id: `sa-${Date.now()}`, month: 'Next Period', duePay: Math.round(basicExisting / 2), drawnPay: Math.round(basicOld / 2), gpfDue: 0, gpfDed: 0, incomeTax: 0 }])
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]"
          >
            <Plus className="h-4 w-4" />
            <span>{isHi ? 'अवधि पंक्ति जोड़ें' : 'Add Period Row'}</span>
          </button>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {numberToIndianWordsEn(Math.max(0, totals.netPay))}
          </p>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 4. ACP / MACP PAY FIXATION OFFICE ORDER (RPS-2017 AUTO-FIT)
// ============================================================================

function AcpMacpFixationOrderTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'कार्यालय प्रधानाचार्य, राजकीय उच्च माध्यमिक विद्यालय');
  const [orderNo, setOrderNo] = useState('राउमावि/वेतन-निर्धारण/MACP/2026-27/18');
  const [orderDate, setOrderDate] = useState(getTodayISO());
  const [sanctionAuthority, setSanctionAuthority] = useState('जिला शिक्षा अधिकारी (मुख्यालय) माध्यमिक शिक्षा, जयपुर');
  const [sanctionOrderNo, setSanctionOrderNo] = useState('जिशिअ/माध्य/संस्था/MACP/2026/741');
  const [sanctionOrderDate, setSanctionOrderDate] = useState('2026-07-15');
  const [empName, setEmpName] = useState('श्री विक्रम सिंह राठौड़');
  const [empPost, setEmpPost] = useState('अध्यापक ग्रेड-III (लेवल-2)');
  const [firstApptDate, setFirstApptDate] = useState('2017-07-20');
  const [acpType, setAcpType] = useState('प्रथम MACP (9 वर्ष)');
  const [acpEffectiveDate, setAcpEffectiveDate] = useState('2026-07-20');
  const [oldLevel, setOldLevel] = useState('L-10');
  const [oldBasic, setOldBasic] = useState(42800);
  const [newLevel, setNewLevel] = useState('L-11');
  const [nextIncrementDate, setNextIncrementDate] = useState('2027-07-01');

  const autoFix = useMemo(
    () => calculateMacpFixation(oldLevel, oldBasic, newLevel),
    [oldLevel, oldBasic, newLevel]
  );

  const handlePrint = () => {
    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>${escapeHtml(officeName)}</h1>
        </div>
        <div class="order-meta">
          <span>क्रमांक :- ${escapeHtml(orderNo)}</span>
          <span>दिनांक :- ${escapeHtml(formatDateDMY(orderDate))}</span>
        </div>
        <div class="order-title">:: कार्यालय आदेश (ACP / MACP वेतन निर्धारण) ::</div>
        <p class="para indent">
          राजस्थान सिविल सेवा (संशोधित वेतन) नियम 2017 दिनांक 30-10-2017 एवं संशोधन दिनांक 09-12-2017 तथा
          श्रीमान् <strong>${escapeHtml(sanctionAuthority)}</strong> के स्वीकृति आदेश क्रमांक <strong>${escapeHtml(sanctionOrderNo)}</strong>
          दिनांक <strong>${escapeHtml(formatDateDMY(sanctionOrderDate))}</strong> की अनुपालना में निम्नांकित कार्मिक को
          <strong>${escapeHtml(acpType)}</strong> स्वीकृत होने पर पे-मैट्रिक्स लेवल <strong>${escapeHtml(newLevel)}</strong> में
          वेतन निर्धारण निम्नानुसार किया जाता है :-
        </p>
        <table class="gov-table">
          <thead>
            <tr>
              <th>कार्मिक का नाम व पद</th>
              <th>प्रथम नियुक्ति तिथि</th>
              <th>स्वीकृत ACP / MACP</th>
              <th>प्रभावी दिनांक</th>
              <th>पूर्व वेतन व पे-लेवल</th>
              <th>निर्धारित नवीन मूल वेतन व लेवल</th>
              <th>आगामी वेतन वृद्धि दिनांक</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>${escapeHtml(empName)}</strong><br/>${escapeHtml(empPost)}</td>
              <td class="ctr">${escapeHtml(formatDateDMY(firstApptDate))}</td>
              <td class="ctr">${escapeHtml(acpType)}</td>
              <td class="ctr">${escapeHtml(formatDateDMY(acpEffectiveDate))}</td>
              <td class="ctr">₹${formatInr(oldBasic)}<br/>(${escapeHtml(oldLevel)}, Cell ${autoFix.currentCell})</td>
              <td class="ctr"><strong>₹${formatInr(autoFix.fixedBasic)}</strong><br/>(${escapeHtml(newLevel)}, Cell ${autoFix.fixedCell})</td>
              <td class="ctr">${escapeHtml(formatDateDMY(nextIncrementDate))}</td>
            </tr>
          </tbody>
        </table>
        <p class="para">
          <strong>गणना टिप्पणी :-</strong> पूर्व लेवल ${escapeHtml(oldLevel)} में एक काल्पनिक वेतन वृद्धि (Notional Increment) ₹${formatInr(autoFix.notionalBasic)} प्रदान करते हुए
          उच्चतर पे-मैट्रिक्स लेवल ${escapeHtml(newLevel)} में समान अथवा ठीक अगली उच्चतर कोष्ठिका <strong>₹${formatInr(autoFix.fixedBasic)} (Cell ${autoFix.fixedCell})</strong> पर वेतन निर्धारित किया गया।
          अधिक भुगतान पाये जाने की स्थिति में नियमानुसार वसूली योग्य होगा।
        </p>
        <div class="sig-right">
          <div class="sig-block">
            <strong>आहरण एवं वितरण अधिकारी (DDO)</strong>
            <span>${escapeHtml(officeName)}</span>
          </div>
        </div>
        <p class="para" style="margin-top:14px;"><strong>प्रतिलिपि सूचनार्थ एवं आवश्यक कार्यवाही हेतु :-</strong></p>
        <ol class="copy-list">
          <li>उप कोषाधिकारी महोदय, संबंधित उप कोषागार।</li>
          <li>संबंधित कार्मिक ${escapeHtml(empName)}, ${escapeHtml(empPost)}।</li>
          <li>लेखा शाखा / सेवा पुस्तिका प्रविष्टि एवं निजी पत्रावली।</li>
          <li>रक्षित प्रति (Guard File)।</li>
        </ol>
      </div>`,
      { title: `ACP-MACP Pay Fixation Order - ${empName}`, orientation: 'landscape', lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-acp-macp-fixation"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={(emp) => {
        setEmpName(emp.name);
        if (emp.post) setEmpPost(emp.post);
        if (emp.joiningDate) setFirstApptDate(emp.joiningDate);
        if (emp.payLevel) {
          setOldLevel(emp.payLevel);
          const num = parseInt(emp.payLevel.replace(/\D/g, ''), 10);
          if (num >= 1 && num < 24) setNewLevel(`L-${num + 1}`);
        }
        const bp = Number(emp.basicPay);
        if (bp > 0) setOldBasic(bp);
      }}
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] lg:col-span-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block sm:col-span-2 lg:col-span-3">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Office / School Name'}</span>
              <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'आदेश क्रमांक' : 'Order No.'}</span>
              <input type="text" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'आदेश दिनांक' : 'Order Date'}</span>
              <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'स्वीकृत ACP / MACP' : 'ACP / MACP Stage'}</span>
              <select value={acpType} onChange={(e) => setAcpType(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]">
                <option value="प्रथम MACP (9 वर्ष)">प्रथम MACP (9 वर्ष)</option>
                <option value="द्वितीय MACP (18 वर्ष)">द्वितीय MACP (18 वर्ष)</option>
                <option value="तृतीय MACP (27 वर्ष)">तृतीय MACP (27 वर्ष)</option>
                <option value="प्रथम ACP (10 वर्ष)">प्रथम ACP (10 वर्ष)</option>
                <option value="द्वितीय ACP (20 वर्ष)">द्वितीय ACP (20 वर्ष)</option>
                <option value="तृतीय ACP (30 वर्ष)">तृतीय ACP (30 वर्ष)</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'स्वीकृति जारीकर्ता अधिकारी (DEO / JD)' : 'Sanctioning Authority (DEO / JD)'}</span>
              <input type="text" value={sanctionAuthority} onChange={(e) => setSanctionAuthority(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'स्वीकृति आदेश क्रमांक व दिनांक' : 'Sanction Order No. & Date'}</span>
              <div className="flex gap-1.5">
                <input type="text" value={sanctionOrderNo} onChange={(e) => setSanctionOrderNo(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                <input type="date" value={sanctionOrderDate} onChange={(e) => setSanctionOrderDate(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
              <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पदनाम' : 'Post'}</span>
              <input type="text" value={empPost} onChange={(e) => setEmpPost(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'प्रथम नियुक्ति तिथि' : 'First Appointment Date'}</span>
              <input type="date" value={firstApptDate} onChange={(e) => setFirstApptDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पूर्व पे-लेवल' : 'Existing Pay Level'}</span>
              <select value={oldLevel} onChange={(e) => setOldLevel(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]">
                {RAJASTHAN_PAY_MATRIX.map((l) => (
                  <option key={l.level} value={l.level}>{l.level} (GP {l.gradePay})</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पूर्व मूल वेतन (₹)' : 'Existing Basic Pay (₹)'}</span>
              <input type="number" value={oldBasic} onChange={(e) => setOldBasic(Number(e.target.value) || 0)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'उच्चतर पे-लेवल (MACP/ACP)' : 'Upgraded Pay Level'}</span>
              <select value={newLevel} onChange={(e) => setNewLevel(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)]">
                {RAJASTHAN_PAY_MATRIX.map((l) => (
                  <option key={l.level} value={l.level}>{l.level} (GP {l.gradePay})</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'ACP/MACP प्रभावी तिथि' : 'ACP/MACP Effective Date'}</span>
              <input type="date" value={acpEffectiveDate} onChange={(e) => setAcpEffectiveDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'आगामी वेतन वृद्धि तिथि' : 'Next Increment Date'}</span>
              <input type="date" value={nextIncrementDate} onChange={(e) => setNextIncrementDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] lg:col-span-4">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {isHi ? 'RPS-2017 स्वतः वेतन निर्धारण परिणाम' : 'Auto RPS-2017 Pay Fixation Result'}
          </h2>
          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-secondary)]">{isHi ? 'वर्तमान स्थिति' : 'Existing Stage'}</dt>
              <dd className="font-mono-tabular font-semibold">{oldLevel} · Cell {autoFix.currentCell} · ₹{formatInr(oldBasic)}</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-secondary)]">{isHi ? 'काल्पनिक वृद्धि (Step-1)' : 'Notional Increment (Step 1)'}</dt>
              <dd className="font-mono-tabular font-semibold">₹{formatInr(autoFix.notionalBasic)} (Cell {autoFix.notionalCell})</dd>
            </div>
            <div className="flex justify-between rounded-xl bg-emerald-500/10 p-3 text-sm">
              <dt className="font-bold text-emerald-800 dark:text-emerald-300">{isHi ? `निर्धारित वेतन (${newLevel})` : `Fixed Pay (${newLevel})`}</dt>
              <dd className="font-mono-tabular font-extrabold text-emerald-800 dark:text-emerald-300">₹{formatInr(autoFix.fixedBasic)}</dd>
            </div>
            <div className="flex justify-between pt-1">
              <dt className="text-[var(--text-secondary)]">{isHi ? 'नवीन कोष्ठिका व मासिक लाभ' : 'New Cell & Basic Gain'}</dt>
              <dd className="font-mono-tabular font-bold text-[var(--accent-primary)]">Cell {autoFix.fixedCell} (+₹{formatInr(autoFix.monthlyBasicGain)}/m)</dd>
            </div>
          </dl>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 5. HINDI ANNUAL INCREMENT ORDER (सामयिक वेतन वृद्धि आदेश — 9-COL)
// ============================================================================

interface HindiIncRow {
  id: string;
  name: string;
  post: string;
  nature: 'स्थायी' | 'अस्थायी';
  payLevel: string;
  basicAsOn30June: number;
}

function HindiAnnualIncrementTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'कार्यालय प्रधानाचार्य, राजकीय उच्च माध्यमिक विद्यालय');
  const [orderNo, setOrderNo] = useState('राउमावि/वेतन-वृद्धि/2026/101');
  const [orderDate, setOrderDate] = useState('2026-07-01');
  const [incrementYear, setIncrementYear] = useState(2026);
  const [rows, setRows] = useState<HindiIncRow[]>([
    { id: 'hi-1', name: 'श्री रमेश कुमार शर्मा', post: 'व्याख्याता', nature: 'स्थायी', payLevel: 'L-12', basicAsOn30June: 52000 },
    { id: 'hi-2', name: 'श्रीमती सुनीता मीणा', post: 'वरिष्ठ अध्यापक', nature: 'स्थायी', payLevel: 'L-11', basicAsOn30June: 43800 },
    { id: 'hi-3', name: 'श्री विक्रम सिंह राठौड़', post: 'अध्यापक ग्रेड-III', nature: 'स्थायी', payLevel: 'L-10', basicAsOn30June: 36900 },
  ]);

  const computed = useMemo(() => {
    return rows.map((r) => {
      const inc = getNextIncrementPay(r.payLevel, r.basicAsOn30June);
      return { ...r, nextBasic: inc.nextBasic, nextCell: inc.nextCell };
    });
  }, [rows]);

  const handleImportAll = (list: ImportedEmployee[]) => {
    setRows(
      list.map((e, i) => ({
        id: `hi-imp-${i}-${Date.now()}`,
        name: e.name,
        post: e.post || 'अध्यापक',
        nature: e.status.toLowerCase().includes('prob') ? 'अस्थायी' : 'स्थायी',
        payLevel: e.payLevel || 'L-10',
        basicAsOn30June: Number(e.basicPay) || 33800,
      }))
    );
  };

  const handleExportXlsx = async () => {
    await exportSimpleTableXlsx({
      title: `${officeName} — सामयिक वेतन वृद्धि आदेश (01 जुलाई ${incrementYear})`,
      subtitle: `क्रमांक: ${orderNo} | दिनांक: ${formatDateDMY(orderDate)}`,
      sheetName: `वेतन वृद्धि ${incrementYear}`,
      columns: ['क्र.सं.', 'अधिकारी/कर्मचारी का नाम', 'पद', 'स्थायी/अस्थायी', 'पे-लेवल', `30 जून ${incrementYear} मूल वेतन`, 'वेतन वृद्धि दिनांक', 'नवीन मूल वेतन', 'आगामी वेतन वृद्धि दिनांक'],
      rows: computed.map((r, i) => [
        i + 1, r.name, r.post, r.nature, r.payLevel, r.basicAsOn30June, `01-07-${incrementYear}`, r.nextBasic, `01-07-${incrementYear + 1}`,
      ]),
      fileName: `samayik-vetan-vriddhi-adesh-${incrementYear}.xlsx`,
    });
  };

  const handlePrint = () => {
    const trHtml = computed
      .map(
        (r, i) => `
      <tr>
        <td class="ctr">${i + 1}</td>
        <td>${escapeHtml(r.name)}</td>
        <td>${escapeHtml(r.post)}</td>
        <td class="ctr">${escapeHtml(r.nature)}</td>
        <td class="ctr">${escapeHtml(r.payLevel)}</td>
        <td class="num">${formatInr(r.basicAsOn30June)}</td>
        <td class="ctr">01-07-${incrementYear}</td>
        <td class="num"><strong>${formatInr(r.nextBasic)}</strong></td>
        <td class="ctr">01-07-${incrementYear + 1}</td>
      </tr>`
      )
      .join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>${escapeHtml(officeName)}</h1>
        </div>
        <div class="order-meta">
          <span>क्रमांक :- ${escapeHtml(orderNo)}</span>
          <span>दिनांक :- ${escapeHtml(formatDateDMY(orderDate))}</span>
        </div>
        <div class="order-title">:: सामयिक वेतन वृद्धि कार्यालय आदेश ::</div>
        <p class="para indent">
          राजस्थान सरकार वित्त विभाग के आदेश क्रमांक <strong>F.15(1)FD(Rules)/2017 दिनांक 30 अक्टूबर 2017</strong> एवं द्वितीय संशोधन आदेश दिनांक
          <strong>09-12-2017</strong> के अनुसरण में इस कार्यालय / विद्यालय के निम्नांकित अधिकारियों एवं कर्मचारियों को उनके नाम के सम्मुख अंकित तिथि
          <strong>01 जुलाई ${incrementYear}</strong> से राजस्थान सिविल सेवा (संशोधित वेतन) नियम 2017 के पे-मैट्रिक्स अनुसार वार्षिक सामयिक वेतन वृद्धि स्वीकृत की जाती है :-
        </p>
        <table class="gov-table">
          <thead>
            <tr>
              <th>क्र.सं.</th>
              <th>अधिकारी / कर्मचारी का नाम</th>
              <th>पद</th>
              <th>स्थायी / अस्थायी</th>
              <th>पे-लेवल</th>
              <th class="num">30 जून ${incrementYear} को मूल वेतन</th>
              <th>वर्तमान वेतन वृद्धि तिथि</th>
              <th class="num">नवीन मूल वेतन (01 जुलाई से)</th>
              <th>आगामी वेतन वृद्धि दिनांक</th>
            </tr>
          </thead>
          <tbody>${trHtml}</tbody>
        </table>
        <p class="para">
          <strong>प्रमाण-पत्र :-</strong> प्रमाणित किया जाता है कि उपरोक्त वर्णित कार्मिकों द्वारा गत वेतन वृद्धि से वर्तमान वेतन वृद्धि की अवधि में कोई ऐसा
          असाधारण / अवैतनिक अवकाश नहीं लिया गया है जिससे उनकी वार्षिक वेतन वृद्धि प्रभावित होती हो। यदि कोई कार्मिक दिनांक 01 जुलाई ${incrementYear} को अवकाश पर हो तो
          उक्त वेतन वृद्धि का आर्थिक लाभ अवकाश से कार्यग्रहण करने की दिनांक से देय होगा।
        </p>
        <div class="sig-right">
          <div class="sig-block">
            <strong>आहरण एवं वितरण अधिकारी / प्रधानाचार्य</strong>
            <span>${escapeHtml(officeName)}</span>
          </div>
        </div>
        <p class="para" style="margin-top:14px;"><strong>प्रतिलिपि सूचनार्थ एवं आवश्यक कार्यवाही हेतु :-</strong></p>
        <ol class="copy-list">
          <li>उप कोषाधिकारी महोदय को आवश्यक कार्यवाही हेतु।</li>
          <li>लेखा शाखा / IFMS 3.0 वेतन बिल प्रभारी को प्रविष्टि हेतु।</li>
          <li>समस्त संबंधित कार्मिक एवं सेवा पुस्तिका / रक्षित पत्रावली।</li>
        </ol>
      </div>`,
      { title: `सामयिक वेतन वृद्धि आदेश ${incrementYear}`, orientation: 'landscape', lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-hindi-increment"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onExportXlsx={handleExportXlsx}
      onImportAllEmployees={handleImportAll}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Office Name (Hindi)'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'क्रमांक व दिनांक' : 'Order No. & Date'}</span>
            <div className="flex gap-1.5">
              <input type="text" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
              <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'वेतन वृद्धि वर्ष (01 जुलाई)' : 'Increment Year (01 July)'}</span>
            <input type="number" value={incrementYear} onChange={(e) => setIncrementYear(Number(e.target.value) || 2026)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]" />
          </label>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                <th className="px-2 py-2.5">#</th>
                <th className="px-2 py-2.5">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</th>
                <th className="px-2 py-2.5">{isHi ? 'पद' : 'Post'}</th>
                <th className="px-2 py-2.5">{isHi ? 'स्थायी/अस्थायी' : 'Status'}</th>
                <th className="px-2 py-2.5">{isHi ? 'पे-लेवल' : 'Pay Level'}</th>
                <th className="px-2 py-2.5 text-right">{isHi ? `30 जून ${incrementYear} मूल वेतन` : `Basic (30 Jun ${incrementYear})`}</th>
                <th className="px-2 py-2.5 text-right">{isHi ? `नवीन मूल वेतन (01 जुलाई)` : `New Basic (01 Jul)`}</th>
                <th className="px-2 py-2.5 text-center">{isHi ? 'आगामी वृद्धि' : 'Next Inc.'}</th>
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {computed.map((r, i) => (
                <tr key={r.id}>
                  <td className="px-2 py-2 font-mono-tabular">{i + 1}</td>
                  <td className="px-2 py-2">
                    <input type="text" value={r.name} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, name: e.target.value } : x))} className="h-8 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2">
                    <input type="text" value={r.post} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, post: e.target.value } : x))} className="h-8 w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2">
                    <select value={r.nature} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, nature: e.target.value as 'स्थायी' | 'अस्थायी' } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]">
                      <option value="स्थायी">स्थायी</option>
                      <option value="अस्थायी">अस्थायी</option>
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <select value={r.payLevel} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, payLevel: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs text-[var(--text-primary)]">
                      {RAJASTHAN_PAY_MATRIX.map((l) => (
                        <option key={l.level} value={l.level}>{l.level}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2 text-right">
                    <input type="number" value={r.basicAsOn30June} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, basicAsOn30June: Number(e.target.value) || 0 } : x))} className="h-8 w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2 text-right font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                    ₹{formatInr(r.nextBasic)}
                  </td>
                  <td className="px-2 py-2 text-center font-mono-tabular text-[var(--text-secondary)]">
                    01-07-{incrementYear + 1}
                  </td>
                  <td className="px-2 py-2">
                    <button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600" aria-label="Remove employee">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={() =>
            setRows((p) => [...p, { id: `hi-${Date.now()}`, name: '', post: 'अध्यापक', nature: 'स्थायी', payLevel: 'L-10', basicAsOn30June: 35800 }])
          }
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]"
        >
          <Plus className="h-4 w-4" />
          <span>{isHi ? 'कार्मिक जोड़ें' : 'Add Employee Row'}</span>
        </button>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 6. HRA SANCTION OFFICE ORDER (RAJASTHAN HRA RULE 5)
// ============================================================================

interface HraRow {
  id: string;
  name: string;
  post: string;
  joiningDate: string;
  applicationDate: string;
  effectiveDate: string;
}

function HraSanctionOrderTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'कार्यालय प्रधानाचार्य, राजकीय उच्च माध्यमिक विद्यालय');
  const [orderNo, setOrderNo] = useState('राउमावि/HRA-स्वीकृति/2026-27/29');
  const [orderDate, setOrderDate] = useState(getTodayISO());
  const [hraPercent, setHraPercent] = useState<'10%' | '20%' | '9%' | '18%'>('10%');
  const [rows, setRows] = useState<HraRow[]>([
    {
      id: 'hra-1',
      name: 'श्री दीपक सैनी',
      post: 'अध्यापक ग्रेड-III (लेवल-1)',
      joiningDate: '2025-10-14',
      applicationDate: '2026-04-05',
      effectiveDate: '2026-04-05',
    },
  ]);

  const handleImportAll = (list: ImportedEmployee[]) => {
    setRows(
      list.map((e, i) => ({
        id: `hra-imp-${i}-${Date.now()}`,
        name: e.name,
        post: e.post || 'अध्यापक',
        joiningDate: e.joiningDate || orderDate,
        applicationDate: orderDate,
        effectiveDate: orderDate,
      }))
    );
  };

  const handlePrint = () => {
    const trHtml = rows
      .map(
        (r, i) => `
      <tr>
        <td class="ctr">${i + 1}</td>
        <td><strong>${escapeHtml(r.name)}</strong><br/>${escapeHtml(r.post)}</td>
        <td class="ctr">${escapeHtml(formatDateDMY(r.joiningDate))}</td>
        <td class="ctr">${escapeHtml(formatDateDMY(r.applicationDate))}</td>
        <td class="ctr"><strong>${escapeHtml(formatDateDMY(r.effectiveDate))}</strong></td>
      </tr>`
      )
      .join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>${escapeHtml(officeName)}</h1>
        </div>
        <div class="order-meta">
          <span>क्रमांक :- ${escapeHtml(orderNo)}</span>
          <span>दिनांक :- ${escapeHtml(formatDateDMY(orderDate))}</span>
        </div>
        <div class="order-title">:: मकान किराया भत्ता (HRA) स्वीकृति कार्यालय आदेश ::</div>
        <p class="para indent">
          राजस्थान मकान किराया भत्ता नियम (नियम 5) के प्रावधानों के अंतर्गत निम्नांकित कार्मिकों द्वारा प्रस्तुत आवेदन-पत्र एवं घोषणा-पत्र के आधार पर
          उन्हें राजकीय आवास आवंटित नहीं होने की दशा में उनके नाम के सम्मुख अंकित प्रभावी तिथि से नियमानुसार
          <strong>मकान किराया भत्ता (${escapeHtml(hraPercent)})</strong> आहरित करने की एतद्द्वारा स्वीकृति प्रदान की जाती है :-
        </p>
        <table class="gov-table">
          <thead>
            <tr>
              <th>क्र.सं.</th>
              <th>कार्मिक का नाम एवं पद</th>
              <th>कार्यग्रहण / नियमित वेतन तिथि</th>
              <th>HRA आवेदन दिनांक</th>
              <th>मकान किराया भत्ता प्रभावी तिथि</th>
            </tr>
          </thead>
          <tbody>${trHtml}</tbody>
        </table>
        <p class="para">नोट :- संबंधित कार्मिक को भविष्य में राजकीय आवास आवंटित होने अथवा पति/पत्नी द्वारा राजकीय आवास उपयोग किए जाने पर इसकी सूचना तत्काल कार्यालय को देनी होगी।</p>
        <div class="sig-right">
          <div class="sig-block">
            <strong>आहरण एवं वितरण अधिकारी (DDO)</strong>
            <span>मय कार्यालय मोहर · ${escapeHtml(officeName)}</span>
          </div>
        </div>
        <p class="para" style="margin-top:16px;"><strong>प्रतिलिपि सूचनार्थ एवं आवश्यक कार्यवाही हेतु :-</strong></p>
        <ol class="copy-list">
          <li>उप कोषाधिकारी महोदय, संबंधित उप कोषागार।</li>
          <li>संबंधित कार्मिक को सूचनार्थ।</li>
          <li>निजी पत्रावली / लेखा शाखा (IFMS 3.0 वेतन भत्ता अद्यतन हेतु)।</li>
        </ol>
      </div>`,
      { title: 'HRA Sanction Office Order', lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-hra-sanction"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onImportAllEmployees={handleImportAll}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Office Name'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'आदेश क्रमांक' : 'Order No.'}</span>
            <input type="text" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'आदेश दिनांक' : 'Order Date'}</span>
            <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'HRA दर श्रेणी' : 'HRA Rate Slab'}</span>
            <select value={hraPercent} onChange={(e) => setHraPercent(e.target.value as '10%' | '20%' | '9%' | '18%')} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)]">
              <option value="10%">10% (Z-Category / Rural)</option>
              <option value="20%">20% (Y-Category Cities)</option>
              <option value="9%">9% (Legacy Z-Category)</option>
              <option value="18%">18% (Legacy Y-Category)</option>
            </select>
          </label>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                <th className="px-2 py-2.5">#</th>
                <th className="px-2 py-2.5">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</th>
                <th className="px-2 py-2.5">{isHi ? 'पद' : 'Post'}</th>
                <th className="px-2 py-2.5">{isHi ? 'कार्यग्रहण तिथि' : 'Joining Date'}</th>
                <th className="px-2 py-2.5">{isHi ? 'आवेदन तिथि' : 'Application Date'}</th>
                <th className="px-2 py-2.5">{isHi ? 'HRA प्रभावी तिथि' : 'Effective Date'}</th>
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td className="px-2 py-2 font-mono-tabular">{i + 1}</td>
                  <td className="px-2 py-2">
                    <input type="text" value={r.name} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, name: e.target.value } : x))} className="h-8 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2">
                    <input type="text" value={r.post} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, post: e.target.value } : x))} className="h-8 w-36 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2">
                    <input type="date" value={r.joiningDate} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, joiningDate: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2">
                    <input type="date" value={r.applicationDate} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, applicationDate: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2">
                    <input type="date" value={r.effectiveDate} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, effectiveDate: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
                  </td>
                  <td className="px-2 py-2">
                    <button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600" aria-label="Remove row">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={() =>
            setRows((p) => [...p, { id: `hra-${Date.now()}`, name: '', post: 'अध्यापक', joiningDate: orderDate, applicationDate: orderDate, effectiveDate: orderDate }])
          }
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]"
        >
          <Plus className="h-4 w-4" />
          <span>{isHi ? 'कार्मिक जोड़ें' : 'Add Employee'}</span>
        </button>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 7. NEW JOINEE FIRST SALARY BILL 24-POINT CHECKLIST
// ============================================================================

const FIRST_BILL_CHECKLIST_ITEMS: Array<{ code: string; hi: string; en: string }> = [
  { code: '1A', hi: 'GPA (समूह व्यक्तिगत दुर्घटना बीमा) प्रस्ताव पत्र की प्रति संलग्न है।', en: 'GPA (Group Personal Accident) Proposal copy attached.' },
  { code: '1B', hi: 'GPA प्रीमियम ऑनलाइन ई-ग्रास / कटौती चालान की प्रति संलग्न है।', en: 'GPA online e-GRAS / premium challan copy attached.' },
  { code: '2', hi: 'शाला दर्पण पोर्टल पर ऑनलाइन कार्यग्रहण (Joining) प्रपत्र की प्रति।', en: 'ShalaDarpan online joining report copy.' },
  { code: '3', hi: 'नियुक्ति / चयन आदेश एवं प्रेषण क्रमांक का मूल आदेश से मिलान।', en: 'Appointment / selection order & dispatch number verified.' },
  { code: '4', hi: 'निर्धारित समयावधि में कार्यग्रहण अथवा सक्षम अधिकारी का अवधि वृद्धि आदेश।', en: 'Joined within deadline or competent extension order attached.' },
  { code: '5', hi: 'शैक्षणिक एवं प्रशैक्षणिक योग्यता प्रमाण-पत्रों की सत्यापित प्रतियाँ।', en: 'Attested academic & professional qualification certificates.' },
  { code: '6', hi: 'पूर्व राजकीय सेवा होने पर अंतिम वेतन प्रमाण-पत्र (LPC) एवं HRA आदेश।', en: 'Previous govt service LPC & HRA order (if applicable).' },
  { code: '7', hi: 'वेतन संरक्षण (Pay Protection) विकल्प पत्र एवं स्वीकृति आदेश।', en: 'Pay protection option & sanction order (if applicable).' },
  { code: '8', hi: 'बैंक पासबुक के प्रथम पृष्ठ / निरस्त चैक (Cancelled Cheque) की प्रति।', en: 'Bank passbook front page / cancelled cheque copy.' },
  { code: '9', hi: 'जन्म तिथि सत्यापन हेतु माध्यमिक (10वीं) बोर्ड अंकतालिका / प्रमाण-पत्र।', en: '10th Board certificate for Date of Birth verification.' },
  { code: '10', hi: 'संतान संबंधी घोषणा-पत्र / शपथ-पत्र (कार्मिक विभाग 2001 प्रारूप)।', en: 'Children declaration / affidavit (DOP 2001 format).' },
  { code: '11', hi: 'PRAN / GPF खाता संख्या आवंटन प्रपत्र की प्रति।', en: 'PRAN / GPF account allotment copy.' },
  { code: '12', hi: 'पैन कार्ड (PAN Card) की स्वप्रमाणित प्रति।', en: 'Self-attested PAN Card copy.' },
  { code: '13', hi: 'आधार कार्ड (Aadhaar Card) की स्वप्रमाणित प्रति।', en: 'Self-attested Aadhaar Card copy.' },
  { code: '14A', hi: 'सक्षम चिकित्सा अधिकारी / मेडिकल बोर्ड द्वारा जारी स्वास्थ्य प्रमाण-पत्र।', en: 'Medical Fitness Certificate from Competent Authority / Board.' },
  { code: '14B', hi: 'चिकित्सा प्रमाण-पत्र में नाम, जन्मतिथि व हस्ताक्षर का मिलान।', en: 'Name, DOB & doctor seal verified on Medical Certificate.' },
  { code: '15A', hi: 'जिला पुलिस अधीक्षक द्वारा जारी पुलिस चरित्र सत्यापन रिपोर्ट।', en: 'Police character verification report from SP office.' },
  { code: '15B', hi: 'पुलिस सत्यापन में कोई प्रतिकूल प्रविष्टि नहीं होने की पुष्टि।', en: 'Confirmed no adverse remark in police verification.' },
  { code: '16', hi: 'आरक्षित वर्ग / दिव्यांग / भूतपूर्व सैनिक / विधवा कोटा प्रमाण-पत्र व शपथ-पत्र।', en: 'Category / Divyang / Ex-Serviceman / Widow certificates & affidavits.' },
  { code: '17', hi: 'प्रथम वेतन बिल विलंब से प्रस्तुत होने पर DDO का विलंब कारण प्रमाण-पत्र।', en: 'DDO delay reason certificate (if first bill is delayed).' },
  { code: '18', hi: 'दिसंबर माह का बिल होने पर हितकारी निधि कटौती की जाँच।', en: 'Hitkari Nidhi deduction verified (if December bill).' },
  { code: '19', hi: 'DDO द्वारा नियत वेतन (Probation Fixed Pay) व GPF/RGHS/SI कटौतियों की जाँच।', en: 'DDO verified probation fixed pay & GPF/RGHS/SI slabs.' },
  { code: '20', hi: 'आंशिक माह के वेतन की दिवस-वार (Day-wise) गणना का सत्यापन।', en: 'Day-wise partial month salary calculation verified.' },
  { code: '21', hi: 'सभी दस्तावेजों, IFMS 3.0 एवं बैंक खाते में कार्मिक के नाम की एकरूपता।', en: 'Employee name consistency across all docs, IFMS 3.0 & Bank.' },
  { code: '22', hi: 'नियुक्ति आदेश में अंकित किसी भी विशेष शर्त की पूर्ण पालना।', en: 'Compliance with special conditions in appointment order.' },
  { code: '23', hi: 'समस्त नियुक्ति शर्तों की पूर्ति का संस्थाप्रधान / DDO प्रमाण-पत्र।', en: 'Head of Institution / DDO compliance certificate attached.' },
  { code: '24', hi: 'IFMS 3.0 पर अपलोड किए गए सभी स्कैन दस्तावेज़ पूर्णतः स्पष्ट एवं पठनीय हैं।', en: 'All scanned attachments on IFMS 3.0 are legible & complete.' },
];

type CheckStatus = 'हाँ' | 'नहीं' | 'लागू नहीं';

function NewJoineeFirstBillChecklistTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [empName, setEmpName] = useState('श्री दीपक सैनी');
  const [empPost, setEmpPost] = useState('अध्यापक ग्रेड-III (लेवल-1)');
  const [postingPlace, setPostingPlace] = useState(schoolProfile.schoolName || 'रा.उ.मा.वि. सांगानेर, जयपुर');
  const [firstApptDate, setFirstApptDate] = useState('2025-10-14');
  const [empId, setEmpId] = useState('RJJAI2025124401');
  const [monthlyPayRate, setMonthlyPayRate] = useState('₹23,700/- (परिवीक्षाकाल नियत वेतन)');
  const [statuses, setStatuses] = useState<Record<string, CheckStatus>>(() =>
    Object.fromEntries(FIRST_BILL_CHECKLIST_ITEMS.map((item) => [item.code, 'हाँ']))
  );

  const summary = useMemo(() => {
    const vals = Object.values(statuses);
    const yes = vals.filter((v) => v === 'हाँ').length;
    const no = vals.filter((v) => v === 'नहीं').length;
    const na = vals.filter((v) => v === 'लागू नहीं').length;
    return { yes, no, na, total: vals.length };
  }, [statuses]);

  const handlePrint = () => {
    const trHtml = FIRST_BILL_CHECKLIST_ITEMS.map(
      (item) => `
      <tr>
        <td class="ctr"><strong>${escapeHtml(item.code)}</strong></td>
        <td>${escapeHtml(item.hi)}</td>
        <td class="ctr"><strong>${escapeHtml(statuses[item.code] ?? 'हाँ')}</strong></td>
      </tr>`
    ).join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>नव नियुक्ति कार्मिक के प्रथम वेतन बिल की पूर्ति चैक लिस्ट</h1>
          <p>${escapeHtml(postingPlace)}</p>
        </div>
        <table class="gov-table">
          <tbody>
            <tr>
              <td><strong>कार्मिक का नाम व पद :-</strong> ${escapeHtml(empName)} (${escapeHtml(empPost)})</td>
              <td><strong>Employee ID :-</strong> ${escapeHtml(empId)}</td>
            </tr>
            <tr>
              <td><strong>प्रथम नियुक्ति / कार्यग्रहण तिथि :-</strong> ${escapeHtml(formatDateDMY(firstApptDate))}</td>
              <td><strong>मासिक वेतन दर :-</strong> ${escapeHtml(monthlyPayRate)}</td>
            </tr>
          </tbody>
        </table>
        <table class="gov-table" style="font-size:10px;">
          <thead>
            <tr>
              <th style="width:48px;">क्र.सं.</th>
              <th>सत्यापन बिंदु (दस्तावेज़ / शर्त विवरण)</th>
              <th style="width:92px;">हाँ / नहीं / लागू नहीं</th>
            </tr>
          </thead>
          <tbody>${trHtml}</tbody>
        </table>
        <p class="para">प्रमाणित किया जाता है कि उपरोक्त समस्त दस्तावेज़ों का मूल प्रतियों से मिलान कर लिया गया है तथा प्रथम वेतन बिल नियमानुसार आहरण हेतु सही है।</p>
        <div class="sig-row">
          <div class="sig-block"><strong>बिल लिपिक / कनिष्ठ सहायक</strong></div>
          <div class="sig-block"><strong>आहरण एवं वितरण अधिकारी (DDO)</strong><span>हस्ताक्षर मय कार्यालय मोहर</span></div>
        </div>
      </div>`,
      { title: `First Salary Bill Checklist - ${empName}`, lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-first-bill-checklist"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={(emp) => {
        setEmpName(emp.name);
        if (emp.post) setEmpPost(emp.post);
        if (emp.school) setPostingPlace(emp.school);
        if (emp.joiningDate) setFirstApptDate(emp.joiningDate);
        if (emp.empId) setEmpId(emp.empId);
        if (emp.basicPay) setMonthlyPayRate(`₹${formatInr(Number(emp.basicPay))}/-`);
      }}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'नव नियुक्त कार्मिक का नाम' : 'New Joinee Name'}</span>
            <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पदनाम' : 'Post'}</span>
            <input type="text" value={empPost} onChange={(e) => setEmpPost(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'एम्प्लॉई आईडी (Employee ID)' : 'Employee ID'}</span>
            <input type="text" value={empId} onChange={(e) => setEmpId(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पदस्थापन स्थान' : 'Place of Posting'}</span>
            <input type="text" value={postingPlace} onChange={(e) => setPostingPlace(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'प्रथम कार्यग्रहण तिथि' : 'First Appointment Date'}</span>
            <input type="date" value={firstApptDate} onChange={(e) => setFirstApptDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'मासिक वेतन दर' : 'Monthly Pay Rate'}</span>
            <input type="text" value={monthlyPayRate} onChange={(e) => setMonthlyPayRate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>
              {isHi
                ? `पूर्ण: ${summary.yes} · अपूर्ण: ${summary.no} · लागू नहीं: ${summary.na} (कुल ${summary.total} बिंदु)`
                : `Verified: ${summary.yes} · Pending: ${summary.no} · N/A: ${summary.na} (${summary.total} items)`}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStatuses(Object.fromEntries(FIRST_BILL_CHECKLIST_ITEMS.map((i) => [i.code, 'हाँ'])))}
              className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              {isHi ? 'सभी "हाँ" करें' : 'Mark All Yes'}
            </button>
          </div>
        </div>

        <div className="mt-3 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
          {FIRST_BILL_CHECKLIST_ITEMS.map((item) => {
            const val = statuses[item.code] ?? 'हाँ';
            return (
              <div key={item.code} className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5 text-xs">
                  <span className="mt-0.5 w-8 shrink-0 font-mono-tabular font-bold text-[var(--accent-primary)]">
                    {item.code}
                  </span>
                  <span className="text-[var(--text-primary)]">{isHi ? item.hi : item.en}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1 rounded-lg bg-[var(--bg-canvas)] p-0.5">
                  {(['हाँ', 'नहीं', 'लागू नहीं'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setStatuses((p) => ({ ...p, [item.code]: opt }))}
                      className={`h-7 rounded-md px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        val === opt
                          ? opt === 'हाँ'
                            ? 'bg-emerald-600 text-white'
                            : opt === 'नहीं'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-600 text-white'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </OfficialFormShell>
  );
}
