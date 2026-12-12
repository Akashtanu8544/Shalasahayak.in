import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Database,
  ExternalLink,
  FileDown,
  FileText,
  Landmark,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { RAJASTHAN_PAY_MATRIX } from '../data/rajasthanPayMatrix';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';
import { DaArrearMonthTable } from './DaArrearMonthTable';
import { AnimatedNumber } from './ui/AnimatedNumber';

interface DaOrdersIfmsHubProps {
  lang: Language;
  onBack: () => void;
  onOpenDataHub: () => void;
  onNavigatePath: (href: string) => void;
}

interface DaOrderRow {
  id: string;
  revision: string;
  hikePct: number;
  effectiveFrom: string;
  orderRef: string;
  cashRule: { en: string; hi: string };
  gpfRule: { en: string; hi: string };
}

const RAJASTHAN_DA_ORDERS: DaOrderRow[] = [
  {
    id: 'da-60-63',
    revision: '60% → 63%',
    hikePct: 3,
    effectiveFrom: '01-01-2026',
    orderRef: 'FD (Rules) F.6(3)FD/Rules/2017',
    cashRule: {
      en: 'Cash paid in regular salary from notification month onward',
      hi: 'आदेश माह से नियमित वेतन में नकद भुगतान',
    },
    gpfRule: {
      en: 'Arrear period deposited to GPF / GPF-2004 / GPF-SAB per FD order',
      hi: 'एरियर अवधि की राशि नियमानुसार GPF / GPF-2004 / GPF-SAB में जमा',
    },
  },
  {
    id: 'da-58-60',
    revision: '58% → 60%',
    hikePct: 2,
    effectiveFrom: '01-07-2025',
    orderRef: 'FD (Rules) F.6(3)FD/Rules/2017',
    cashRule: {
      en: 'Cash with salary from issue month; arrear via IFMS 3.0',
      hi: 'आदेश माह से नकद वेतन में; एरियर IFMS 3.0 से तैयार',
    },
    gpfRule: {
      en: 'Pre-2004 GPF & post-2004 GPF-2004 / SAB credit per Finance Dept.',
      hi: '2004 पूर्व GPF व 2004 पश्चात GPF-2004 / SAB खाते में जमा',
    },
  },
  {
    id: 'da-55-58',
    revision: '55% → 58%',
    hikePct: 3,
    effectiveFrom: '01-01-2025',
    orderRef: 'FD (Rules) F.6(3)FD/Rules/2017',
    cashRule: {
      en: 'Cash from March/April salary bill',
      hi: 'मार्च/अप्रैल वेतन बिल से नकद भुगतान',
    },
    gpfRule: {
      en: 'Arrear credited to GPF / GPF-2004 account',
      hi: 'एरियर GPF / GPF-2004 खाते में जमा',
    },
  },
  {
    id: 'da-53-55',
    revision: '53% → 55%',
    hikePct: 2,
    effectiveFrom: '01-07-2024',
    orderRef: 'FD (Rules) F.6(3)FD/Rules/2017',
    cashRule: {
      en: 'Cash from October salary onward',
      hi: 'अक्टूबर वेतन से नकद भुगतान',
    },
    gpfRule: {
      en: 'July–Sept arrear credited to GPF / GPF-2004',
      hi: 'जुलाई–सितंबर एरियर GPF / GPF-2004 में जमा',
    },
  },
  {
    id: 'da-50-53',
    revision: '50% → 53%',
    hikePct: 3,
    effectiveFrom: '01-07-2024',
    orderRef: 'FD (Rules) F.6(3)FD/Rules/2017',
    cashRule: {
      en: 'Cash payment on revised DA base (53%)',
      hi: 'संशोधित 53% DA दर से नकद भुगतान',
    },
    gpfRule: {
      en: '3-month arrear credit in GPF / GPF-SAB',
      hi: '3 माह का एरियर GPF / GPF-SAB में जमा',
    },
  },
];

const IFMS_SLIP_STEPS = [
  {
    step: '01',
    enTitle: 'Sign in via Rajasthan SSO (sso.rajasthan.gov.in)',
    hiTitle: 'राजस्थान SSO पोर्टल (sso.rajasthan.gov.in) पर लॉगिन करें',
    enBody:
      'Use your Employee SSO ID (RJ...) and password, then open the "IFMS 3.0" application tile under Government-to-Employee (G2E) apps.',
    hiBody:
      'अपनी कर्मचारी SSO ID (RJ...) व पासवर्ड से लॉगिन करें और G2E ऐप्स में "IFMS 3.0" आइकन खोलें।',
  },
  {
    step: '02',
    enTitle: 'Select "Access Workspace" → "Employee Self Service (ESS)"',
    hiTitle: '"Access Workspace" → "Employee Self Service (ESS)" चुनें',
    enBody:
      'After OTP verification on your registered Jan-Aadhaar / ShalaDarpan mobile number, open the ESS dashboard from the left sidebar.',
    hiBody:
      'पंजीकृत मोबाइल नंबर पर OTP सत्यापन के बाद बाईं ओर के मेनू से ESS डैशबोर्ड खोलें।',
  },
  {
    step: '03',
    enTitle: 'Open Reports → Pay Slip / GA-55 Annual Statement',
    hiTitle: 'Reports → Pay Slip / GA-55 वार्षिक विवरण खोलें',
    enBody:
      'Select Financial Year (2025–26 or 2026–27) and Month, verify Basic Pay, DA (60% / 63%), HRA (9% / 18%), GPF, SI, and RGHS deductions, and click "Download PDF".',
    hiBody:
      'वित्तीय वर्ष (2025–26 या 2026–27) व माह चुनें, मूल वेतन, DA (60%/63%), HRA (9%/18%), GPF, SI व RGHS जांचें और "Download PDF" पर क्लिक करें।',
  },
  {
    step: '04',
    enTitle: 'Legacy Slips (Pre-2024): Use PayManager Employee Login',
    hiTitle: 'पुराने बिल (2024 से पूर्व): PayManager Employee लॉगिन उपयोग करें',
    enBody:
      'For pre-IFMS 3.0 salary slips and older GA-55 records, sign in at paymanager.rajasthan.gov.in using Employee ID and last 4 digits of bank account as default password.',
    hiBody:
      'IFMS 3.0 से पहले की वेतन पर्ची व पुराने GA-55 हेतु paymanager.rajasthan.gov.in पर Employee ID से लॉगिन कर PDF डाउनलोड करें।',
  },
];

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function DaOrdersIfmsHub({
  lang,
  onBack,
  onOpenDataHub,
  onNavigatePath,
}: DaOrdersIfmsHubProps) {
  const isHi = lang === 'hi';
  const { employees, schoolProfile } = useSchoolData();

  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empId, setEmpId] = useState('');
  const [payLevel, setPayLevel] = useState('L-10');
  const [basicPay, setBasicPay] = useState<number>(38000);
  const [revisionKey, setRevisionKey] = useState<'60-63' | '58-60'>('60-63');
  const [arrearMonths, setArrearMonths] = useState<number>(3);
  const [gpfMode, setGpfMode] = useState<'gpf-2004' | 'gpf-pre2004' | 'cash'>('gpf-2004');

  const handleLinkNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleSelectEmployee = (id: string) => {
    setSelectedEmpId(id);
    if (!id) {
      setEmpName('');
      setEmpId('');
      return;
    }
    const found = employees.find((e) => e.id === id);
    if (!found) return;
    setEmpName(found.name);
    setEmpId(found.empId);
    if (found.payLevel && RAJASTHAN_PAY_MATRIX.some((m) => m.level === found.payLevel)) {
      setPayLevel(found.payLevel);
    }
    if (found.basicPay && Number(found.basicPay) > 0) {
      setBasicPay(Number(found.basicPay));
    }
  };

  const handleLevelChange = (level: string) => {
    setPayLevel(level);
    const info = RAJASTHAN_PAY_MATRIX.find((m) => m.level === level);
    if (info) setBasicPay(info.cells[0]);
  };

  const arrearCalc = useMemo(() => {
    const oldPct = revisionKey === '60-63' ? 60 : 58;
    const newPct = revisionKey === '60-63' ? 63 : 60;
    const diffPct = newPct - oldPct;
    const base = Math.max(0, Number(basicPay) || 0);
    const months = Math.max(1, Math.min(12, Number(arrearMonths) || 1));

    const drawnDa = Math.round((base * oldPct) / 100);
    const dueDa = Math.round((base * newPct) / 100);
    const monthlyDiff = dueDa - drawnDa;
    const totalArrear = monthlyDiff * months;
    const cashPart = gpfMode === 'cash' ? totalArrear : 0;
    const gpfDeposit = gpfMode === 'cash' ? 0 : totalArrear;

    const monthRows = Array.from({ length: months }, (_, idx) => ({
      idx: idx + 1,
      basic: base,
      drawnDa,
      dueDa,
      diff: monthlyDiff,
    }));

    return {
      oldPct,
      newPct,
      diffPct,
      base,
      months,
      drawnDa,
      dueDa,
      monthlyDiff,
      totalArrear,
      cashPart,
      gpfDeposit,
      monthRows,
    };
  }, [basicPay, revisionKey, arrearMonths, gpfMode]);

  const handleExportArrearPdf = (mode: 'download' | 'print') => {
    const payload = {
      title: isHi
        ? `राजस्थान महंगाई भत्ता (DA ${arrearCalc.oldPct}%→${arrearCalc.newPct}%) एरियर शीट`
        : `Rajasthan DA Arrear Calculation Sheet (${arrearCalc.oldPct}% → ${arrearCalc.newPct}%)`,
      subtitle: `${schoolProfile.schoolName || 'Rajasthan Education Department'} · ${
        gpfMode === 'cash'
          ? 'Cash Payment'
          : gpfMode === 'gpf-2004'
            ? 'GPF-2004 / GPF-SAB Credit'
            : 'GPF (Pre-2004) Credit'
      }`,
      metaRows: [
        { label: isHi ? 'कार्मिक नाम' : 'Employee Name', value: empName },
        { label: 'Employee ID', value: empId },
        { label: isHi ? 'पे लेवल' : 'Pay Level', value: payLevel },
        { label: isHi ? 'मूल वेतन' : 'Basic Pay', value: formatInr(arrearCalc.base) },
        { label: isHi ? 'एरियर माह' : 'Arrear Months', value: `${arrearCalc.months} Months` },
        { label: isHi ? 'कुल एरियर' : 'Total Arrear', value: formatInr(arrearCalc.totalArrear) },
      ],
      columns: [
        isHi ? 'माह क्रम' : 'Month #',
        isHi ? 'मूल वेतन' : 'Basic Pay',
        `Drawn DA (${arrearCalc.oldPct}%)`,
        `Due DA (${arrearCalc.newPct}%)`,
        isHi ? 'अंतर (Diff)' : 'Monthly Diff',
      ],
      rows: arrearCalc.monthRows.map((r) => [
        isHi ? `माह ${r.idx}` : `Month ${r.idx}`,
        formatInr(r.basic),
        formatInr(r.drawnDa),
        formatInr(r.dueDa),
        formatInr(r.diff),
      ]),
      summaryRow: [
        isHi ? 'कुल योग' : 'Grand Total',
        '—',
        formatInr(arrearCalc.drawnDa * arrearCalc.months),
        formatInr(arrearCalc.dueDa * arrearCalc.months),
        formatInr(arrearCalc.totalArrear),
      ],
      notes: [
        isHi
          ? 'आधिकारिक वित्त विभाग (Rules) आदेश के अनुसार बिल IFMS 3.0 (DDO) पोर्टल से सत्यापित कर प्रस्तुत करें।'
          : 'Verify final arrear credit mode (Cash vs GPF/GPF-2004) with the latest Rajasthan Finance Department (Rules) circular on IFMS 3.0.',
      ],
      signatures: isHi ? ['कार्मिक हस्ताक्षर', 'आहरण एवं वितरण अधिकारी (DDO)'] : ['Employee Signature', 'DDO / Principal'],
      orientation: 'portrait' as const,
      lang,
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({
        ...payload,
        fileName: `rajasthan-da-arrear-${arrearCalc.oldPct}-to-${arrearCalc.newPct}-${payLevel}.pdf`,
      });
    }
  };

  const handleExportOrderArchivePdf = () => {
    exportTablePdf({
      title: isHi
        ? 'राजस्थान वित्त विभाग महंगाई भत्ता (DA) आदेश सारांश तालिका'
        : 'Rajasthan Finance Department DA Order Reference Archive (50% to 63%)',
      subtitle: 'ShalaSahayak.in · Official DA Revision & Cash/GPF Credit Summary',
      columns: [
        isHi ? 'DA संशोधन' : 'DA Revision',
        isHi ? 'वृद्धि' : 'Hike',
        isHi ? 'प्रभावी तिथि' : 'Effective From',
        isHi ? 'आदेश संदर्भ' : 'FD Order Ref',
        isHi ? 'भुगतान / GPF नियम' : 'Payment / GPF Rule',
      ],
      rows: RAJASTHAN_DA_ORDERS.map((o) => [
        o.revision,
        `+${o.hikePct}%`,
        o.effectiveFrom,
        o.orderRef,
        `${o.cashRule[lang]} | ${o.gpfRule[lang]}`,
      ]),
      signatures: [],
      orientation: 'landscape',
      fileName: 'rajasthan-da-order-tracker-2026.pdf',
      lang,
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      {/* Header Banner */}
      <div className="desk-banner rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={isHi ? 'वापस जाएँ' : 'Back'}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[var(--banner-title)] sm:text-xl">
                {isHi
                  ? 'राजस्थान DA आदेश (58%→60%, 60%→63%) एवं IFMS 3.0 सैलरी स्लिप गाइड'
                  : 'Rajasthan DA Order Tracker (58%→60%, 60%→63%) & IFMS 3.0 Salary Slip Guide'}
              </h1>
              <p className="mt-0.5 text-xs text-[var(--banner-subtitle)]">
                {isHi
                  ? 'वित्त विभाग DA आदेश तालिका, Due/Drawn एरियर कैलकुलेटर PDF और IFMS 3.0 / PayManager वेतन पर्ची डाउनलोड चरण'
                  : 'Finance Department DA order tracker, live Due/Drawn arrear sheet PDF, and IFMS 3.0 / PayManager pay slip steps'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportOrderArchivePdf}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'DA आदेश तालिका PDF' : 'DA Table PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportArrearPdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-3.5 py-2 text-xs font-bold text-slate-950 hover:opacity-90"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'एरियर शीट PDF' : 'Arrear Sheet PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportArrearPdf('print')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'प्रिंट' : 'Print'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Featured Snippet Direct Answer Box (40-50 words) */}
      <section
        aria-label={isHi ? 'DA व IFMS सैलरी स्लिप त्वरित उत्तर' : 'Quick DA & IFMS Salary Slip Answer'}
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]"
      >
        <p>
          <strong className="text-[var(--text-primary)]">
            {isHi
              ? 'राजस्थान DA आदेश व IFMS 3.0 सैलरी स्लिप डाउनलोड: '
              : 'Rajasthan DA Orders & IFMS 3.0 Salary Slip PDF: '}
          </strong>
          {isHi
            ? 'राजस्थान वित्त विभाग ने 58% से 60% (+2%) तथा 60% से 63% (+3%) महंगाई भत्ता (DA) संशोधन जारी किए हैं। वेतन पर्ची डाउनलोड करने हेतु sso.rajasthan.gov.in पर लॉगिन कर IFMS 3.0 → ESS → Reports → Pay Slip से PDF प्राप्त करें।'
            : 'Rajasthan Finance Department DA revisions move rates from 58% to 60% (+2%) and 60% to 63% (+3%), with arrear deposited to GPF/GPF-2004 per FD rules. To download your IFMS 3.0 PayManager salary slip PDF, sign in to Rajasthan SSO → IFMS 3.0 → ESS → Reports → Pay Slip.'}
        </p>
      </section>

      {/* Main 2-Column Interactive DA Arrear Calculator + Official DA Order Archive */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Interactive DA Arrear Breakdown Calculator */}
        <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <Calculator className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{isHi ? 'DA एरियर कैलकुलेटर (Due / Drawn)' : 'DA Arrear Calculator (Due / Drawn)'}</span>
            </h2>
            <button
              type="button"
              onClick={onOpenDataHub}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'लोकल DB' : 'Local DB'}</span>
            </button>
          </div>

          {employees.length > 0 && (
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'लोकल डेटाबेस से कार्मिक चुनें' : 'Auto-fill from Local DB'}
              </span>
              <select
                value={selectedEmpId}
                onChange={(e) => handleSelectEmployee(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                <option value="">{isHi ? '— मैन्युअल प्रविष्टि —' : '— Manual Entry —'}</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name || emp.empId} {emp.payLevel ? `(${emp.payLevel})` : ''}{' '}
                    {emp.basicPay ? `₹${emp.basicPay}` : ''}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Revision Toggle */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? 'DA संशोधन आदेश चुनें' : 'Select DA Revision Order'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: '60-63', label: '60% → 63% (+3%)' },
                  { id: '58-60', label: '58% → 60% (+2%)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRevisionKey(opt.id)}
                  className={`rounded-xl border px-3 py-2 font-mono-tabular text-xs font-bold transition ${
                    revisionKey === opt.id
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'पे लेवल (L-1 से L-16)' : 'Pay Matrix Level'}
              </span>
              <select
                value={payLevel}
                onChange={(e) => handleLevelChange(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                {RAJASTHAN_PAY_MATRIX.map((m) => (
                  <option key={m.level} value={m.level}>
                    {m.label[lang]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'मूल वेतन (Basic Pay ₹)' : 'Basic Pay (₹)'}
              </span>
              <input
                type="number"
                value={basicPay}
                onChange={(e) => setBasicPay(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm font-bold text-[var(--text-primary)]"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'एरियर माह (1–12)' : 'Arrear Months (1–12)'}
              </span>
              <div className="flex items-center gap-1.5">
                {[3, 4, 6].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setArrearMonths(m)}
                    className={`rounded-lg px-2.5 py-1.5 font-mono-tabular text-xs font-bold ${
                      arrearMonths === m
                        ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                    }`}
                  >
                    {m}M
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={arrearMonths}
                  onChange={(e) => setArrearMonths(Number(e.target.value))}
                  className="w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
                />
              </div>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'क्रेडिट मोड (Cash / GPF)' : 'Credit Mode (Cash / GPF)'}
              </span>
              <select
                value={gpfMode}
                onChange={(e) => setGpfMode(e.target.value as 'gpf-2004' | 'gpf-pre2004' | 'cash')}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="gpf-2004">
                  {isHi ? 'GPF-2004 / GPF-SAB जमा' : 'GPF-2004 / GPF-SAB Deposit'}
                </option>
                <option value="gpf-pre2004">
                  {isHi ? 'GPF (2004 से पूर्व) जमा' : 'GPF (Pre-2004) Deposit'}
                </option>
                <option value="cash">{isHi ? 'नकद भुगतान (Cash)' : 'Direct Cash Credit'}</option>
              </select>
            </label>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">
                {isHi ? 'मासिक DA वृद्धि' : 'Monthly Hike'}
              </div>
              <div className="mt-0.5 font-mono-tabular text-base font-bold text-[var(--accent-primary)]">
                <AnimatedNumber value={arrearCalc.monthlyDiff} format={formatInr} prefix="+" />
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">
                {isHi ? `कुल ${arrearCalc.months} माह एरियर` : `${arrearCalc.months}-Mo Arrear`}
              </div>
              <div className="mt-0.5 font-mono-tabular text-base font-bold text-[var(--text-primary)]">
                <AnimatedNumber value={arrearCalc.totalArrear} format={formatInr} />
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">
                {gpfMode === 'cash' ? (isHi ? 'नकद देय' : 'Cash Credit') : 'GPF Deposit'}
              </div>
              <div className="mt-0.5 font-mono-tabular text-base font-bold text-[var(--accent-heritage)]">
                <AnimatedNumber
                  value={gpfMode === 'cash' ? arrearCalc.cashPart : arrearCalc.gpfDeposit}
                  format={formatInr}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Right: Rajasthan Finance Department DA Order Archive Table */}
        <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] sm:text-base">
                <Landmark className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>
                  {isHi
                    ? 'राजस्थान वित्त विभाग (FD Rules) DA आदेश ट्रैकर तालिका'
                    : 'Rajasthan Finance Department (FD Rules) DA Order Tracker'}
                </span>
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {isHi
                  ? '50% से 63% तक सभी प्रमुख राज्य कर्मचारी महंगाई भत्ता संशोधन व नकद/GPF नियम'
                  : 'Chronological Rajasthan Government DA revisions from 50% to 63% with cash vs GPF deposit rules'}
              </p>
            </div>
            <a
              href="https://finance.rajasthan.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>finance.rajasthan.gov.in</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-muted)]">
                  <th className="py-2 pr-3">{isHi ? 'DA दर संशोधन' : 'DA Revision'}</th>
                  <th className="py-2 pr-3">{isHi ? 'प्रभावी तिथि' : 'Effective'}</th>
                  <th className="py-2 pr-3">{isHi ? 'आदेश क्रमांक' : 'FD Circular Ref'}</th>
                  <th className="py-2">{isHi ? 'नकद / GPF नियम' : 'Cash vs GPF Rule'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {RAJASTHAN_DA_ORDERS.map((order) => (
                  <tr key={order.id} className="align-top">
                    <td className="py-2.5 pr-3 font-mono-tabular font-bold text-[var(--text-primary)]">
                      {order.revision}
                      <span className="ml-1.5 text-[11px] text-[var(--accent-primary)]">
                        (+{order.hikePct}%)
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono-tabular text-[var(--text-secondary)]">
                      {order.effectiveFrom}
                    </td>
                    <td className="py-2.5 pr-3 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                      {order.orderRef}
                    </td>
                    <td className="py-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {order.cashRule[lang]}
                      </span>
                      {' · '}
                      <span>{order.gpfRule[lang]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Detailed Month-by-Month 60% → 63% DA Arrear Breakdown Table & Direct PDF Export */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
              {isHi
                ? `माह-वार DA एरियर गणना तालिका (${arrearCalc.oldPct}% → ${arrearCalc.newPct}%) व संशोधित वेतन पर्ची PDF`
                : `Detailed Month-by-Month DA Arrear Breakdown (${arrearCalc.oldPct}% → ${arrearCalc.newPct}%) & Revised Salary Slip PDF`}
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
              {isHi
                ? 'प्रत्येक माह के कार्यदिवस (Pro-Rata), मूल वेतन, 1 जुलाई (+3%) वार्षिक वेतन वृद्धि, GPF-2004 / नकद विभाजन व संचयी एरियर सहित आधिकारिक बिल PDF डाउनलोड करें।'
                : 'Edit payable days (pro-rata) or basic pay per month, toggle automatic 1st July +3% annual increment, inspect GPF-2004 vs Cash split, and export formatted A4 PDFs.'}
            </p>
          </div>
        </div>

        <DaArrearMonthTable
          key={`${revisionKey}-${arrearMonths}-${gpfMode}`}
          lang={lang}
          empName={empName}
          empId={empId}
          designation={
            employees.find((e) => e.id === selectedEmpId)?.post ||
            (isHi ? `राज्य कर्मचारी (${payLevel})` : `Rajasthan Govt. Employee (${payLevel})`)
          }
          schoolName={schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan'}
          payLevel={payLevel}
          basicPay={basicPay}
          drawnRate={arrearCalc.oldPct}
          dueRate={arrearCalc.newPct}
          onDrawnRateChange={(r) => setRevisionKey(r <= 58 ? '58-60' : '60-63')}
          onDueRateChange={(r) => setRevisionKey(r <= 60 ? '58-60' : '60-63')}
          initialStartMonth={revisionKey === '58-60' ? '2025-07' : '2026-07'}
          initialMonths={arrearCalc.months}
          initialCreditMode={gpfMode}
          showRateControls={false}
        />
      </section>

      {/* Step-by-Step IFMS 3.0 & PayManager Salary Slip PDF Download Guide */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] sm:text-base">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {isHi
                  ? 'IFMS 3.0 (SSO ESS) एवं PayManager से वेतन पर्ची (Salary Slip PDF) कैसे डाउनलोड करें?'
                  : 'Step-by-Step Guide: Download Salary Slip PDF on IFMS 3.0 & PayManager Rajasthan'}
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <a
              href="https://sso.rajasthan.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>Rajasthan SSO</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
            <a
              href="https://ifms.rajasthan.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>IFMS 3.0</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
            <a
              href="https://paymanager.rajasthan.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>PayManager</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {IFMS_SLIP_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
            >
              <div className="font-mono-tabular text-[11px] font-bold text-[var(--accent-heritage)]">
                STEP {item.step}
              </div>
              <h3 className="mt-1 text-xs font-bold leading-snug text-[var(--text-primary)]">
                {isHi ? item.hiTitle : item.enTitle}
              </h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                {isHi ? item.hiBody : item.enBody}
              </p>
            </div>
          ))}
        </div>

        {/* Direct Internal Links to Cluster 1 & Cluster 3 */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs">
          <a
            href="/8th-pay-commission-salary-calculator"
            onClick={(e) => handleLinkNav(e, '/8th-pay-commission-salary-calculator')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? '8वां वेतन आयोग सैलरी कैलकुलेटर' : 'Rajasthan 8th CPC Salary Calculator'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
          <a
            href="/macp-9-18-27-selection-grade-forms"
            onClick={(e) => handleLinkNav(e, '/macp-9-18-27-selection-grade-forms')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? 'MACP व 9-18-27 चयनित वेतनमान फ़ॉर्म PDF' : 'MACP & 9-18-27 Selection Grade Forms PDF'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
          <a
            href="/compare/ifms-3-vs-paymanager-rajasthan"
            onClick={(e) => handleLinkNav(e, '/compare/ifms-3-vs-paymanager-rajasthan')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? 'IFMS 3.0 बनाम PayManager तुलना' : 'IFMS 3.0 vs PayManager Comparison'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
