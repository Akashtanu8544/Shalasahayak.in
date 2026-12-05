import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileDown,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { RAJASTHAN_DEPT_POSTS } from '../../data/employeeSuiteCatalog';
import {
  GIS_GPA_SLABS,
  GPF_SLABS,
  RAJASTHAN_PAY_MATRIX,
  RGHS_SLABS,
  SI_SLABS,
  getAllowedSiAmounts,
  getGpfMinimumSlab,
  getPayLevelInfo,
  getRghsSlab,
  getSiStandardSlab,
} from '../../data/rajasthanPayMatrix';
import type { Language } from '../../types/portal';
import { exportTablePdf } from '../../utils/pdfExport';

interface StatutoryAuditStudioProps {
  mode: 'slabs-salary' | 'audit';
  preset: string;
  lang: Language;
}

function formatInr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function StatutoryAuditStudio({ mode, preset, lang }: StatutoryAuditStudioProps) {
  // Live Salary & Slab Lookup state
  const [selectedLevel, setSelectedLevel] = useState('L-10');
  const [basicPay, setBasicPay] = useState(38100);
  const [daRate, setDaRate] = useState<60 | 63>(63);
  const [hraPct, setHraPct] = useState<10 | 20 | 9 | 18>(10);
  const [isProbation, setIsProbation] = useState(false);
  const [gpaOption, setGpaOption] = useState<350 | 700 | 1400 | 2100>(700);
  const [fitmentFactor, setFitmentFactor] = useState(2.28);
  const [deptSearch, setDeptSearch] = useState('');
  const [matrixFilter, setMatrixFilter] = useState('');

  // Audit actual entered figures
  const [actualBasic, setActualBasic] = useState(38100);
  const [actualDa, setActualDa] = useState(22860); // intentionally 60% so user sees 63% mismatch flag immediately!
  const [actualHra, setActualHra] = useState(3810);
  const [actualRghs, setActualRghs] = useState(440);
  const [actualGpf, setActualGpf] = useState(2100);
  const [actualSi, setActualSi] = useState(2200);
  const [actualGpa, setActualGpa] = useState(700);
  const [auditMonth, setAuditMonth] = useState<'regular' | 'march' | 'april'>(
    preset === 'audit-si' ? 'march' : preset === 'audit-gpa' ? 'april' : 'regular'
  );

  const levelInfo = useMemo(() => getPayLevelInfo(selectedLevel), [selectedLevel]);

  const effectiveBasic = isProbation ? levelInfo.probationFixedPay : basicPay;

  const liveSalary = useMemo(() => {
    const da = isProbation ? 0 : Math.round((effectiveBasic * daRate) / 100);
    const hra = isProbation ? 0 : Math.round((effectiveBasic * hraPct) / 100);
    const gross = effectiveBasic + da + hra;
    const rghs = getRghsSlab(effectiveBasic);
    const gpf = getGpfMinimumSlab(effectiveBasic, isProbation);
    const si = isProbation ? 0 : getSiStandardSlab(effectiveBasic);
    const totalDeductions = rghs + gpf + si;
    const netInHand = gross - totalDeductions;
    return { da, hra, gross, rghs, gpf, si, totalDeductions, netInHand };
  }, [effectiveBasic, daRate, hraPct, isProbation]);

  const eighthCpc = useMemo(() => {
    const projectedBasic = Math.round((basicPay * fitmentFactor) / 100) * 100;
    const projectedHra = Math.round((projectedBasic * hraPct) / 100);
    const projectedGross = projectedBasic + projectedHra;
    const currentGross = basicPay + Math.round((basicPay * daRate) / 100) + Math.round((basicPay * hraPct) / 100);
    const currentPension = Math.round(basicPay * 0.5);
    const projectedPension = Math.round(projectedBasic * 0.5);
    return {
      projectedBasic,
      projectedHra,
      projectedGross,
      currentGross,
      grossGain: projectedGross - currentGross,
      currentPension,
      projectedPension,
      pensionGain: projectedPension - currentPension,
    };
  }, [basicPay, fitmentFactor, hraPct, daRate]);

  // Audit evaluation engine (Section 08)
  const auditChecks = useMemo(() => {
    const expectedBasic = isProbation ? levelInfo.probationFixedPay : basicPay;
    const expectedDa = isProbation ? 0 : Math.round((expectedBasic * daRate) / 100);
    const expectedHra = isProbation ? 0 : Math.round((expectedBasic * hraPct) / 100);
    const expectedRghs = getRghsSlab(expectedBasic);
    const expectedGpf = getGpfMinimumSlab(expectedBasic, isProbation);
    const expectedSiMin = isProbation ? 0 : getSiStandardSlab(expectedBasic);
    const allowedSi = isProbation ? [0] : getAllowedSiAmounts(expectedBasic);
    const validGpaValues = [350, 700, 1400, 2100];

    const items = [
      {
        id: 'basic',
        label: lang === 'hi' ? 'मूल वेतन (Basic Pay)' : 'Basic Pay',
        expected: formatInr(expectedBasic),
        actual: formatInr(actualBasic),
        ok: actualBasic === expectedBasic,
        diff: actualBasic - expectedBasic,
        note:
          actualBasic === expectedBasic
            ? lang === 'hi' ? 'पे-मैट्रिक्स से सटीक मेल' : 'Matches Pay Matrix'
            : lang === 'hi' ? `अंतर ${formatInr(actualBasic - expectedBasic)} — पे-मैट्रिक्स सेल जांचें` : `Diff ${formatInr(actualBasic - expectedBasic)} — verify Pay Matrix cell`,
      },
      {
        id: 'da',
        label: lang === 'hi' ? `महंगाई भत्ता (DA ${daRate}%)` : `Dearness Allowance (DA ${daRate}%)`,
        expected: formatInr(expectedDa),
        actual: formatInr(actualDa),
        ok: actualDa === expectedDa,
        diff: actualDa - expectedDa,
        note:
          actualDa === expectedDa
            ? lang === 'hi' ? `सक्रिय ${daRate}% दर से मेल` : `Matches active ${daRate}% DA`
            : lang === 'hi' ? `${daRate}% DA के अनुसार ${formatInr(expectedDa - actualDa)} अंतर` : `Mismatch of ${formatInr(expectedDa - actualDa)} vs ${daRate}% FD order`,
      },
      {
        id: 'hra',
        label: lang === 'hi' ? `मकान किराया भत्ता (HRA ${hraPct}%)` : `House Rent Allowance (HRA ${hraPct}%)`,
        expected: formatInr(expectedHra),
        actual: formatInr(actualHra),
        ok: actualHra === expectedHra,
        diff: actualHra - expectedHra,
        note:
          actualHra === expectedHra
            ? lang === 'hi' ? `${hraPct}% शहर स्लैब सही है` : `Matches ${hraPct}% city slab`
            : lang === 'hi' ? `Y(20%)/Z(10%) श्रेणी जांचें` : `Check Y(20%) / Z(10%) city slab`,
      },
      {
        id: 'rghs',
        label: 'RGHS Subscription',
        expected: formatInr(expectedRghs),
        actual: formatInr(actualRghs),
        ok: actualRghs === expectedRghs,
        diff: actualRghs - expectedRghs,
        note:
          actualRghs === expectedRghs
            ? lang === 'hi' ? 'वैधानिक RGHS स्लैब सही है' : 'Matches statutory RGHS slab'
            : lang === 'hi' ? `मूल वेतन हेतु देय RGHS ${formatInr(expectedRghs)} है` : `Expected RGHS slab is ${formatInr(expectedRghs)}`,
      },
      {
        id: 'gpf',
        label: isProbation ? 'GPF-SAB (Probation)' : 'GPF / GPF-2004 Minimum',
        expected: `>= ${formatInr(expectedGpf)}`,
        actual: formatInr(actualGpf),
        ok: actualGpf >= expectedGpf,
        diff: actualGpf - expectedGpf,
        note:
          actualGpf >= expectedGpf
            ? lang === 'hi' ? 'न्यूनतम GPF स्लैब पूर्ण' : 'Meets minimum GPF slab'
            : lang === 'hi' ? `कम कटौती! न्यूनतम ${formatInr(expectedGpf)} अनिवार्य` : `Shortfall! Minimum ${formatInr(expectedGpf)} required`,
      },
      {
        id: 'si',
        label: auditMonth === 'march' ? 'State Insurance (SI — March Slab Check)' : 'State Insurance (SI)',
        expected: isProbation ? '₹0 (Probation)' : `${allowedSi.map(formatInr).join(' / ')}`,
        actual: formatInr(actualSi),
        ok: isProbation ? actualSi === 0 : actualSi >= expectedSiMin && actualSi <= 7000,
        diff: actualSi - expectedSiMin,
        note:
          isProbation
            ? actualSi === 0
              ? 'No SI during probation'
              : 'SI should not be deducted during probation'
            : actualSi >= expectedSiMin && actualSi <= 7000
              ? auditMonth === 'march'
                ? 'Valid March SI slab (max ₹7,000)'
                : 'Valid SI slab'
              : `Must be at least ${formatInr(expectedSiMin)} and max ₹7,000 (update in March bill)`,
      },
      {
        id: 'gpa',
        label: auditMonth === 'april' ? 'GIS / GPA (Mandatory April Deduction)' : 'GIS / GPA (Annual April Check)',
        expected: '₹350 / ₹700 / ₹1,400 / ₹2,100',
        actual: formatInr(actualGpa),
        ok: auditMonth === 'april' ? validGpaValues.includes(actualGpa) : actualGpa === 0 || validGpaValues.includes(actualGpa),
        diff: 0,
        note:
          auditMonth === 'april'
            ? validGpaValues.includes(actualGpa)
              ? 'Valid April GPA deduction option'
              : 'April bill must deduct ₹350, ₹700, ₹1,400 or ₹2,100 GPA'
            : 'Deducted annually in April salary bill',
      },
    ];

    if (preset === 'audit-rghs') return items.filter((i) => i.id === 'basic' || i.id === 'rghs');
    if (preset === 'audit-gpf' || preset === 'audit-gpf-probation') return items.filter((i) => i.id === 'basic' || i.id === 'gpf');
    if (preset === 'audit-si') return items.filter((i) => i.id === 'basic' || i.id === 'si');
    if (preset === 'audit-gpa') return items.filter((i) => i.id === 'basic' || i.id === 'gpa');
    return items;
  }, [isProbation, levelInfo, basicPay, daRate, hraPct, actualBasic, actualDa, actualHra, actualRghs, actualGpf, actualSi, actualGpa, auditMonth, preset, lang]);

  // =========================================================================
  // RENDER AUDIT ENGINE (SECTION 08)
  // =========================================================================
  if (mode === 'audit') {
    const mismatchCount = auditChecks.filter((c) => !c.ok).length;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Pay Level</span>
            <select
              value={selectedLevel}
              onChange={(e) => {
                setSelectedLevel(e.target.value);
                const info = getPayLevelInfo(e.target.value);
                setBasicPay(info.cells[0]);
                setActualBasic(info.cells[0]);
              }}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
            >
              {RAJASTHAN_PAY_MATRIX.map((l) => <option key={l.level} value={l.level}>{l.level}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Expected Basic Pay (₹)</span>
            <input type="number" value={basicPay} onChange={(e) => setBasicPay(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-semibold" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Active DA %</span>
            <select value={daRate} onChange={(e) => setDaRate(Number(e.target.value) as 60 | 63)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs">
              <option value={63}>63% (Active FD Order)</option>
              <option value={60}>60% (Previous)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Audit Bill Month</span>
            <select value={auditMonth} onChange={(e) => setAuditMonth(e.target.value as 'regular' | 'march' | 'april')} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs">
              <option value="regular">Regular Month</option>
              <option value="march">March (SI Slab Revision)</option>
              <option value="april">April (Annual GPA Check)</option>
            </select>
          </label>
        </div>

        {/* Actual Payslip / GA-55 Inputs */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {[
            { label: 'Actual Basic', val: actualBasic, set: setActualBasic },
            { label: 'Actual DA', val: actualDa, set: setActualDa },
            { label: 'Actual HRA', val: actualHra, set: setActualHra },
            { label: 'Actual RGHS', val: actualRghs, set: setActualRghs },
            { label: 'Actual GPF', val: actualGpf, set: setActualGpf },
            { label: 'Actual SI', val: actualSi, set: setActualSi },
            { label: 'Actual GPA', val: actualGpa, set: setActualGpa },
          ].map((f) => (
            <label key={f.label} className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{f.label}</span>
              <input
                type="number"
                value={f.val}
                onChange={(e) => f.set(Number(e.target.value) || 0)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs"
              />
            </label>
          ))}
        </div>

        {/* Audit Status Banner */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
            mismatchCount === 0
              ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50/70 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {mismatchCount === 0 ? (
              <ShieldCheck className="h-5 w-5 shrink-0" />
            ) : (
              <ShieldAlert className="h-5 w-5 shrink-0" />
            )}
            <div>
              <p className="text-sm font-bold">
                {mismatchCount === 0
                  ? lang === 'hi'
                    ? 'ऑडिट उत्तीर्ण — सभी प्रविष्टियाँ राजस्थान वैधानिक नियमों के अनुरूप हैं'
                    : 'AUDIT PASSED — All entered figures match Rajasthan statutory rules'
                  : lang === 'hi'
                    ? `${mismatchCount} विसंगति(याँ) चिन्हित — बिल लॉक करने से पूर्व सुधार करें`
                    : `${mismatchCount} Mismatch(es) Flagged — Correct before IFMS 3.0 bill lock`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              exportTablePdf({
                lang,
                title: lang === 'hi' ? 'वेतन एवं कटौती ऑडिट रिपोर्ट (IFMS 3.0 / GA-55)' : 'Salary & Statutory Deduction Audit Report (IFMS 3.0 / GA-55)',
                subtitle: `Level ${selectedLevel} | Expected Basic ${formatInr(basicPay)} | DA ${daRate}% | HRA ${hraPct}%`,
                columns: ['Check Head', 'Statutory Expected', 'Actual Entered', 'Status', 'Audit Remark'],
                rows: auditChecks.map((c) => [c.label, c.expected, c.actual, c.ok ? 'PASS' : 'MISMATCH', c.note]),
                orientation: 'landscape',
                fileName: `${preset}-report.pdf`,
              })
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'ऑडिट रिपोर्ट PDF' : 'Export Audit PDF'}</span>
          </button>
        </div>

        {/* Audit Findings Table */}
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2.5">Audit Parameter</th>
                <th className="px-3 py-2.5">Expected (Statutory)</th>
                <th className="px-3 py-2.5">Actual Entered</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Finding / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {auditChecks.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2.5 font-semibold text-[var(--text-primary)]">{c.label}</td>
                  <td className="px-3 py-2.5 font-mono-tabular">{c.expected}</td>
                  <td className="px-3 py-2.5 font-mono-tabular font-semibold">{c.actual}</td>
                  <td className="px-3 py-2.5">
                    {c.ok ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> PASS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                        <AlertTriangle className="h-3 w-3" /> MISMATCH
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--text-secondary)]">{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SECTION 06 & 07 RENDERERS
  // =========================================================================
  if (preset === 'pay-matrix-full') {
    const filteredLevels = RAJASTHAN_PAY_MATRIX.filter(
      (l) =>
        !matrixFilter.trim() ||
        l.level.toLowerCase().includes(matrixFilter.toLowerCase()) ||
        l.typicalPosts.en.toLowerCase().includes(matrixFilter.toLowerCase()) ||
        l.typicalPosts.hi.includes(matrixFilter) ||
        String(l.gradePay).includes(matrixFilter)
    );
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={matrixFilter}
              onChange={(e) => setMatrixFilter(e.target.value)}
              placeholder={lang === 'hi' ? 'लेवल (L-10), ग्रेड-पे (3600) या पद खोजें...' : 'Filter by Level (L-10), Grade Pay (3600), or post...'}
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              exportTablePdf({
                lang,
                title: lang === 'hi' ? 'राजस्थान 7वां वेतन आयोग पे-मैट्रिक्स (L-1 से L-24)' : 'Rajasthan 7th CPC Pay Matrix Table (L-1 to L-24)',
                columns: ['Level', 'GP', 'Probation', 'Cell-1', 'Cell-2', 'Cell-3', 'Cell-5', 'Cell-8', 'Cell-10', 'Cell-15'],
                rows: filteredLevels.map((l) => [
                  l.level,
                  `₹${l.gradePay}`,
                  formatInr(l.probationFixedPay),
                  formatInr(l.cells[0]),
                  formatInr(l.cells[1]),
                  formatInr(l.cells[2]),
                  formatInr(l.cells[4]),
                  formatInr(l.cells[7]),
                  formatInr(l.cells[9]),
                  formatInr(l.cells[14] ?? l.cells[l.cells.length - 1]),
                ]),
                orientation: 'landscape',
                fileName: 'rajasthan-pay-matrix-l1-l24.pdf',
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>PDF</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2.5">Level</th>
                <th className="px-3 py-2.5">GP</th>
                <th className="px-3 py-2.5">Probation</th>
                {[1, 2, 3, 4, 5, 6, 8, 10, 12, 15].map((c) => (
                  <th key={c} className="px-2.5 py-2.5 font-mono-tabular">C-{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {filteredLevels.map((l) => (
                <tr key={l.level} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="px-3 py-2 font-mono-tabular font-bold text-[var(--accent-primary)]">{l.level}</td>
                  <td className="px-3 py-2 font-mono-tabular">{l.gradePay}</td>
                  <td className="px-3 py-2 font-mono-tabular text-[var(--text-muted)]">{l.probationFixedPay.toLocaleString('en-IN')}</td>
                  {[0, 1, 2, 3, 4, 5, 7, 9, 11, 14].map((idx) => (
                    <td key={idx} className="px-2.5 py-2 font-mono-tabular">
                      {(l.cells[idx] ?? l.cells[l.cells.length - 1]).toLocaleString('en-IN')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (preset === 'departments-directory') {
    const filtered = RAJASTHAN_DEPT_POSTS.filter(
      (d) =>
        !deptSearch.trim() ||
        d.department.en.toLowerCase().includes(deptSearch.toLowerCase()) ||
        d.department.hi.includes(deptSearch) ||
        d.post.en.toLowerCase().includes(deptSearch.toLowerCase()) ||
        d.post.hi.includes(deptSearch) ||
        d.level.toLowerCase().includes(deptSearch.toLowerCase())
    );
    return (
      <div className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={deptSearch}
            onChange={(e) => setDeptSearch(e.target.value)}
            placeholder={lang === 'hi' ? 'विभाग, पदनाम या लेवल खोजें (जैसे Teacher, Lecturer, RAS, L-12)...' : 'Search department, post, or level (e.g. Teacher, Lecturer, RAS, L-12)...'}
            className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs"
          />
        </div>
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2.5">{lang === 'hi' ? 'विभाग' : 'Department'}</th>
                <th className="px-3 py-2.5">{lang === 'hi' ? 'पदनाम (Designation)' : 'Designation / Post'}</th>
                <th className="px-3 py-2.5">Level</th>
                <th className="px-3 py-2.5">Grade Pay</th>
                <th className="px-3 py-2.5">Entry Cell-1</th>
                <th className="px-3 py-2.5">Probation Pay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {filtered.map((item, i) => (
                <tr key={i}>
                  <td className="px-3 py-2 font-medium text-[var(--text-secondary)]">{item.department[lang]}</td>
                  <td className="px-3 py-2 font-semibold text-[var(--text-primary)]">{item.post[lang]}</td>
                  <td className="px-3 py-2 font-mono-tabular font-bold text-[var(--accent-primary)]">{item.level}</td>
                  <td className="px-3 py-2 font-mono-tabular">₹{item.gradePay}</td>
                  <td className="px-3 py-2 font-mono-tabular font-semibold">{formatInr(item.entryPay)}</td>
                  <td className="px-3 py-2 font-mono-tabular text-[var(--text-muted)]">{formatInr(item.probationPay)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (preset === 'eighth-cpc-quick') {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Current 7th CPC Level</span>
            <select
              value={selectedLevel}
              onChange={(e) => {
                setSelectedLevel(e.target.value);
                setBasicPay(getPayLevelInfo(e.target.value).cells[0]);
              }}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
            >
              {RAJASTHAN_PAY_MATRIX.map((l) => <option key={l.level} value={l.level}>{l.level} (Entry {l.cells[0]})</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Current 7th Basic Pay (₹)</span>
            <input type="number" value={basicPay} onChange={(e) => setBasicPay(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              Fitment Factor ({fitmentFactor.toFixed(2)}x)
            </span>
            <input
              type="range"
              min={1.92}
              max={2.86}
              step={0.02}
              value={fitmentFactor}
              onChange={(e) => setFitmentFactor(Number(e.target.value))}
              className="mt-2.5 w-full accent-[var(--accent-primary)]"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">HRA City Category</span>
            <select value={hraPct} onChange={(e) => setHraPct(Number(e.target.value) as 10 | 20)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs">
              <option value={10}>10% (Z-Category)</option>
              <option value={20}>20% (Y-Category)</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[1.92, 2.08, 2.28, 2.57, 2.86].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFitmentFactor(f)}
              className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-xs font-semibold ${
                Math.abs(fitmentFactor - f) < 0.01
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              {f.toFixed(2)}x
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
            <p className="text-[11px] font-semibold text-[var(--accent-primary)]">Projected 8th CPC Basic Pay</p>
            <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[var(--accent-primary)]">{formatInr(eighthCpc.projectedBasic)}</p>
            <p className="text-[11px] text-[var(--text-secondary)]">Fitment {fitmentFactor.toFixed(2)}x</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">Projected Gross (Basic + HRA)</p>
            <p className="mt-1 font-mono-tabular text-xl font-bold">{formatInr(eighthCpc.projectedGross)}</p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
              {eighthCpc.grossGain >= 0 ? `+${formatInr(eighthCpc.grossGain)}` : formatInr(eighthCpc.grossGain)} vs 7th CPC ({daRate}% DA)
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">Projected OPS Pension (50%)</p>
            <p className="mt-1 font-mono-tabular text-xl font-bold">{formatInr(eighthCpc.projectedPension)}</p>
            <p className="text-[11px] text-[var(--text-muted)]">Current 7th Pension: {formatInr(eighthCpc.currentPension)}</p>
          </div>
        </div>
      </div>
    );
  }

  if (preset === 'probation-remuneration') {
    return (
      <div className="space-y-4">
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2.5">Level</th>
                <th className="px-3 py-2.5">Grade Pay</th>
                <th className="px-3 py-2.5">2-Year Fixed Pay</th>
                <th className="px-3 py-2.5">GPF-SAB (Prob.)</th>
                <th className="px-3 py-2.5">RGHS</th>
                <th className="px-3 py-2.5">Est. Net In-Hand</th>
                <th className="px-3 py-2.5">Post-Confirm Cell-1</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {RAJASTHAN_PAY_MATRIX.map((l) => {
                const gpfP = getGpfMinimumSlab(l.probationFixedPay, true);
                const rghsP = getRghsSlab(l.probationFixedPay);
                const netP = l.probationFixedPay - gpfP - rghsP;
                return (
                  <tr key={l.level}>
                    <td className="px-3 py-2 font-mono-tabular font-bold text-[var(--accent-primary)]">{l.level}</td>
                    <td className="px-3 py-2 font-mono-tabular">₹{l.gradePay}</td>
                    <td className="px-3 py-2 font-mono-tabular font-semibold">{formatInr(l.probationFixedPay)}</td>
                    <td className="px-3 py-2 font-mono-tabular">{formatInr(gpfP)}</td>
                    <td className="px-3 py-2 font-mono-tabular">{formatInr(rghsP)}</td>
                    <td className="px-3 py-2 font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300">{formatInr(netP)}</td>
                    <td className="px-3 py-2 font-mono-tabular">{formatInr(l.cells[0])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Statutory Slab tables (RGHS, GPF, GPF Probation, SI, GIS/GPA, Summary) OR Live Employee Salary Calculator
  const isSlabView = preset.startsWith('slab-') || preset === 'slabs-summary' || preset === 'probation-gpf-guide';

  return (
    <div className="space-y-5">
      {/* Live Rajasthan Govt Employee Salary Calculator Header */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-5">
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Pay Level</span>
          <select
            value={selectedLevel}
            onChange={(e) => {
              setSelectedLevel(e.target.value);
              setBasicPay(getPayLevelInfo(e.target.value).cells[0]);
            }}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
          >
            {RAJASTHAN_PAY_MATRIX.map((l) => <option key={l.level} value={l.level}>{l.level} (₹{l.cells[0]})</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Basic Pay (₹)</span>
          <input
            type="number"
            disabled={isProbation}
            value={effectiveBasic}
            onChange={(e) => setBasicPay(Number(e.target.value) || 0)}
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold disabled:opacity-60"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">DA Rate</span>
          <select value={daRate} onChange={(e) => setDaRate(Number(e.target.value) as 60 | 63)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs font-semibold">
            <option value={63}>63% (Active FD Order)</option>
            <option value={60}>60% (Prior)</option>
          </select>
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">HRA Category</span>
          <select value={hraPct} onChange={(e) => setHraPct(Number(e.target.value) as 10 | 20 | 9 | 18)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs">
            <option value={10}>10% (Z-Category)</option>
            <option value={20}>20% (Y-City: JPR/JDH/KOTA/BKN/AJM)</option>
            <option value={9}>9% (Reference)</option>
            <option value={18}>18% (Reference)</option>
          </select>
        </label>
        <label className="flex items-end pb-1.5">
          <span className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <input type="checkbox" checked={isProbation} onChange={(e) => setIsProbation(e.target.checked)} />
            <span>{lang === 'hi' ? 'परिवीक्षा (Probation)' : 'Probation Trainee'}</span>
          </span>
        </label>
      </div>

      {/* Live Salary Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">Gross Salary</p>
          <p className="mt-1 font-mono-tabular text-lg font-bold">{formatInr(liveSalary.gross)}</p>
          <p className="text-[10px] text-[var(--text-muted)]">DA {formatInr(liveSalary.da)} · HRA {formatInr(liveSalary.hra)}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">RGHS Slab</p>
          <p className="mt-1 font-mono-tabular text-lg font-bold">{formatInr(liveSalary.rghs)}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">{isProbation ? 'GPF-SAB' : 'Min GPF'}</p>
          <p className="mt-1 font-mono-tabular text-lg font-bold">{formatInr(liveSalary.gpf)}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">Standard SI</p>
          <p className="mt-1 font-mono-tabular text-lg font-bold">{formatInr(liveSalary.si)}</p>
        </div>
        <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-3.5">
          <p className="text-[11px] font-semibold text-[var(--accent-primary)]">Net In-Hand Salary</p>
          <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[var(--accent-primary)]">{formatInr(liveSalary.netInHand)}</p>
          <p className="text-[10px] text-[var(--text-secondary)]">April GPA opt: ₹{gpaOption}</p>
        </div>
      </div>

      {/* Statutory Reference Tables Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {(preset === 'slab-rghs' || !isSlabView || preset === 'slabs-summary') && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h4 className="text-xs font-bold text-[var(--text-primary)]">RGHS Monthly Subscription Slabs</h4>
            <table className="mt-2.5 w-full text-left text-xs">
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {RGHS_SLABS.map((s) => (
                  <tr key={s.label} className={liveSalary.rghs === s.amount ? 'bg-[var(--accent-primary-soft)] font-semibold' : ''}>
                    <td className="py-1.5">{lang === 'hi' ? s.labelHi : s.label}</td>
                    <td className="py-1.5 text-right font-mono-tabular text-[var(--accent-primary)]">₹{s.amount}/mo</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(preset === 'slab-gpf' || preset === 'slab-gpf-probation' || preset === 'probation-gpf-guide' || !isSlabView || preset === 'slabs-summary') && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h4 className="text-xs font-bold text-[var(--text-primary)]">GPF / GPF-2004 Minimum Deduction Slabs</h4>
            <table className="mt-2.5 w-full text-left text-xs">
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {GPF_SLABS.map((s) => (
                  <tr key={s.label} className={!isProbation && liveSalary.gpf === s.minDeduction ? 'bg-[var(--accent-primary-soft)] font-semibold' : ''}>
                    <td className="py-1.5">{lang === 'hi' ? s.labelHi : s.label}</td>
                    <td className="py-1.5 text-right font-mono-tabular text-[var(--accent-primary)]">Min ₹{s.minDeduction}/mo</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(preset === 'slab-si' || !isSlabView || preset === 'slabs-summary') && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h4 className="text-xs font-bold text-[var(--text-primary)]">State Insurance (SI) Slabs (March Revision up to ₹7,000)</h4>
            <table className="mt-2.5 w-full text-left text-xs">
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {SI_SLABS.map((s) => (
                  <tr key={s.label} className={liveSalary.si === s.standard ? 'bg-[var(--accent-primary-soft)] font-semibold' : ''}>
                    <td className="py-1.5">{lang === 'hi' ? s.labelHi : s.label}</td>
                    <td className="py-1.5 text-right font-mono-tabular">Std ₹{s.standard} (Max ₹{s.maxStep2})</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(preset === 'slab-gpa' || !isSlabView || preset === 'slabs-summary') && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h4 className="text-xs font-bold text-[var(--text-primary)]">GIS / GPA Annual Accident Insurance (April Bill)</h4>
            <table className="mt-2.5 w-full text-left text-xs">
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {GIS_GPA_SLABS.map((s) => (
                  <tr
                    key={s.premium}
                    onClick={() => setGpaOption(s.premium)}
                    className={`cursor-pointer ${gpaOption === s.premium ? 'bg-[var(--accent-primary-soft)] font-semibold' : ''}`}
                  >
                    <td className="py-1.5">{s.label[lang]}</td>
                    <td className="py-1.5 text-right font-mono-tabular text-[var(--accent-primary)]">{s.coverLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() =>
          exportTablePdf({
            lang,
            title: lang === 'hi' ? 'राजस्थान कर्मचारी वेतन एवं वैधानिक कटौती स्लिप' : 'Rajasthan Govt Employee Salary & Statutory Slabs Slip',
            subtitle: `Pay Level ${selectedLevel} | Basic ${formatInr(effectiveBasic)} | DA ${daRate}% | HRA ${hraPct}%`,
            columns: ['Component', 'Monthly Amount (₹)'],
            rows: [
              ['Basic Pay', formatInr(effectiveBasic)],
              [`Dearness Allowance (${daRate}%)`, formatInr(liveSalary.da)],
              [`House Rent Allowance (${hraPct}%)`, formatInr(liveSalary.hra)],
              ['Gross Monthly Salary', formatInr(liveSalary.gross)],
              ['RGHS Deduction', `-${formatInr(liveSalary.rghs)}`],
              ['GPF / GPF-2004 Minimum', `-${formatInr(liveSalary.gpf)}`],
              ['State Insurance (SI)', `-${formatInr(liveSalary.si)}`],
              ['Net Payable In-Hand', formatInr(liveSalary.netInHand)],
            ],
            fileName: 'rajasthan-employee-salary-slip.pdf',
          })
        }
        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
      >
        <FileDown className="h-3.5 w-3.5" />
        <span>{lang === 'hi' ? 'वेतन स्लिप PDF प्रीव्यू' : 'Preview & Export Salary Slip PDF'}</span>
      </button>
    </div>
  );
}
