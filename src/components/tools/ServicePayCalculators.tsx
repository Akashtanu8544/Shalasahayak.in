import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FileDown,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  RAJASTHAN_PAY_MATRIX,
  calculateMacpFixation,
  getNextIncrementPay,
  getPayLevelInfo,
} from '../../data/rajasthanPayMatrix';
import type { Language } from '../../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../../utils/pdfExport';
import { isPlainLeftClick } from '../../utils/routes';

interface ToolProps {
  lang: Language;
  onBack: () => void;
  onNavigatePath?: (path: string) => void;
}

function fmtInr(val: number): string {
  const safe = Math.round(Number.isFinite(val) ? val : 0);
  return `${safe < 0 ? '-' : ''}₹${Math.abs(safe).toLocaleString('en-IN')}`;
}

function ToolLink({
  href,
  label,
  onNavigatePath,
}: {
  href: string;
  label: string;
  onNavigatePath?: (p: string) => void;
}) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (onNavigatePath && isPlainLeftClick(e)) {
          e.preventDefault();
          onNavigatePath(href);
        }
      }}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
    >
      {label}
      <ArrowRight className="h-3.5 w-3.5" />
    </a>
  );
}

/* ============================================================================
 * P0 Tool #3: Rajasthan RTE 25% Admission Age Calculator
 * Canonical URL: /rte-admission-age-calculator
 * ============================================================================ */

function diffYmd(fromIso: string, toIso: string): { years: number; months: number; days: number; totalDays: number } | null {
  const start = new Date(`${fromIso}T00:00:00`);
  const end = new Date(`${toIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return null;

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
  const totalDays = Math.floor((end.getTime() - start.getTime()) / 86400000);
  return { years, months, days, totalDays };
}

const RTE_CLASSES = [
  { id: 'pp3', nameEn: 'PP3+ (Pre-Primary / Nursery)', nameHi: 'PP3+ (प्री-प्राइमरी / नर्सरी)', minY: 3, maxY: 4, noteEn: '3 years or more, less than 4 years', noteHi: '3 वर्ष या अधिक, 4 वर्ष से कम' },
  { id: 'pp4', nameEn: 'PP4+ (LKG)', nameHi: 'PP4+ (एलकेजी)', minY: 4, maxY: 5, noteEn: '4 years or more, less than 5 years', noteHi: '4 वर्ष या अधिक, 5 वर्ष से कम' },
  { id: 'pp5', nameEn: 'PP5+ (UKG)', nameHi: 'PP5+ (यूकेजी)', minY: 5, maxY: 6, noteEn: '5 years or more, less than 6 years', noteHi: '5 वर्ष या अधिक, 6 वर्ष से कम' },
  { id: 'class1', nameEn: 'Class 1 (NEP 2020 / RTE)', nameHi: 'कक्षा 1 (NEP 2020 / RTE)', minY: 6, maxY: 7, noteEn: '6 years or more, less than 7 years', noteHi: '6 वर्ष या अधिक, 7 वर्ष से कम' },
] as const;

export function RteAdmissionAgeCalculator({ lang, onBack, onNavigatePath }: ToolProps) {
  const isHi = lang === 'hi';
  const [childName, setChildName] = useState('Aarav Sharma');
  const [dob, setDob] = useState('2022-08-15');
  const [cutoffDate, setCutoffDate] = useState('2026-03-31');
  const [category, setCategory] = useState<'disadvantaged' | 'weaker'>('weaker');

  const age = useMemo(() => diffYmd(dob, cutoffDate), [dob, cutoffDate]);

  const classMatrix = useMemo(() => {
    return RTE_CLASSES.map((cls) => {
      if (!age) return { ...cls, eligible: false };
      const exactAgeYears = age.years + (age.months > 0 || age.days > 0 ? 0.001 : 0);
      const eligible = age.years >= cls.minY && exactAgeYears < cls.maxY;
      return { ...cls, eligible };
    });
  }, [age]);

  const eligibleClasses = classMatrix.filter((c) => c.eligible);

  const docsList =
    category === 'disadvantaged'
      ? [
          isHi ? 'बालक/बालिका का जन्म प्रमाण-पत्र (अस्पताल / नगर पालिका / ग्राम पंचायत)' : 'Child Birth Certificate (Municipal / Gram Panchayat / Hospital)',
          isHi ? 'मूल निवास / राशन कार्ड / जन-आधार / वोटर आईडी (वार्ड/ग्राम कैचमेंट प्रमाण)' : 'Residence / Catchment Proof (Jan Aadhaar, Ration Card, Voter ID, Electricity Bill)',
          isHi ? 'जाति प्रमाण-पत्र (SC / ST / OBC-NCL / MBC) या अनाथ/युद्ध विधवा/HIV प्रमाण-पत्र' : 'Caste Certificate (SC / ST / OBC-NCL / MBC) or BPL / Orphan / Divyang Proof',
          isHi ? 'अभिभावक का आधार कार्ड एवं सक्रिय मोबाइल नंबर (OTP हेतु)' : 'Parent Aadhaar Card & Active Mobile Number (for RTE Portal OTP)',
        ]
      : [
          isHi ? 'बालक/बालिका का आयु प्रमाण-पत्र (Birth Certificate)' : 'Child Birth Certificate (for exact DOB verification)',
          isHi ? 'वार्षिक पारिवारिक आय प्रमाण-पत्र (₹2.50 लाख या उससे कम — अद्यतन)' : 'Annual Family Income Certificate (₹2.50 Lakh or below — valid format)',
          isHi ? 'मूल निवास / कैचमेंट क्षेत्र प्रमाण (जन-आधार / राशन कार्ड / बिजली बिल)' : 'Residence / Ward Catchment Proof (Jan Aadhaar, Ration Card, Utility Bill)',
          isHi ? 'अभिभावक का आधार कार्ड व बालक का पासपोर्ट फोटो' : 'Parent Aadhaar Card & Child Passport Photograph',
        ];

  const buildPdf = () => ({
    title: isHi ? 'राजस्थान RTE 25% प्रवेश आयु पात्रता प्रमाण-पत्रक' : 'Rajasthan RTE 25% Admission Age Eligibility Report',
    subtitle: `DSE Bikaner RTE Portal (rajpsp.nic.in) · Cut-off ${cutoffDate} · ShalaSahayak.in`,
    metaRows: [
      { label: isHi ? 'बालक/बालिका का नाम' : 'Child Name', value: childName || '—' },
      { label: isHi ? 'जन्म तिथि (DOB)' : 'Date of Birth', value: dob },
      { label: isHi ? 'आयु गणना तिथि (Cut-off)' : 'Cut-off Date', value: cutoffDate },
      {
        label: isHi ? 'सटीक आयु' : 'Exact Age on Cut-off',
        value: age ? `${age.years} Yrs, ${age.months} Months, ${age.days} Days` : 'Invalid Date',
      },
      {
        label: isHi ? 'पात्र कक्षा' : 'Eligible Entry Class',
        value: eligibleClasses.length > 0 ? eligibleClasses.map((c) => c.nameEn).join(', ') : 'Not Eligible for RTE Entry Classes',
      },
      {
        label: isHi ? 'प्रवेश वर्ग' : 'RTE Group',
        value: category === 'disadvantaged' ? 'Disadvantaged Group (असुविधाग्रस्त समूह)' : 'Weaker Section (दुर्बल वर्ग <= ₹2.5L)',
      },
    ],
    columns: [
      isHi ? 'प्रवेश कक्षा (RTE Entry Class)' : 'RTE Entry Class',
      isHi ? 'निर्धारित आयु सीमा' : 'Required Age Band',
      isHi ? 'पात्रता स्थिति' : 'Eligibility Status',
    ],
    rows: classMatrix.map((c) => [
      isHi ? c.nameHi : c.nameEn,
      isHi ? c.noteHi : c.noteEn,
      c.eligible ? (isHi ? 'पात्र (ELIGIBLE)' : 'ELIGIBLE') : (isHi ? 'अपात्र' : 'Not Eligible'),
    ]),
    notes: docsList,
    signatures: [isHi ? 'अभिभावक हस्ताक्षर' : 'Parent Signature', isHi ? 'विद्यालय सत्यापन प्रभारी' : 'School Verification In-Charge'],
    orientation: 'portrait' as const,
    fileName: `Rajasthan-RTE-Age-Eligibility-${dob}.pdf`,
    lang,
  });

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 py-6 sm:px-7 lg:px-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'निदेशालय प्रारंभिक शिक्षा बीकानेर · RTE 25% प्रवेश' : 'DSE Bikaner · Rajasthan RTE 25% Free Admission'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi ? 'राजस्थान RTE 25% प्रवेश आयु कैलकुलेटर (2026–27)' : 'Rajasthan RTE 25% Admission Age Calculator (2026–27)'}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => printBilingualPdfSheet(buildPdf())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            <Printer className="h-3.5 w-3.5" />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
          <button
            type="button"
            onClick={() => exportTablePdf(buildPdf())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" />
            {isHi ? 'पात्रता PDF डाउनलोड' : 'Export Eligibility PDF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {isHi ? 'बालक/बालिका की जन्म तिथि व कट-ऑफ चुनें' : 'Child Date of Birth & Cut-Off Date'}
          </h2>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'बालक/बालिका का नाम' : 'Child Name (for PDF)'}</span>
            <input
              type="text"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'जन्म तिथि (DOB)' : 'Date of Birth (DOB)'}</span>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-sm font-semibold text-[var(--text-primary)]"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'आयु गणना की कट-ऑफ तिथि' : 'RTE Age Cut-Off Date'}</span>
            <input
              type="date"
              value={cutoffDate}
              onChange={(e) => setCutoffDate(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-sm font-semibold text-[var(--text-primary)]"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { label: '31 Mar 2026', val: '2026-03-31' },
              { label: '31 Jul 2026', val: '2026-07-31' },
              { label: '31 Mar 2027', val: '2027-03-31' },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setCutoffDate(p.val)}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  cutoffDate === p.val
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="pt-2">
            <span className="block text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? 'RTE प्रवेश प्राथमिकता श्रेणी' : 'RTE Priority Category'}
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCategory('weaker')}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold ${
                  category === 'weaker'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {isHi ? 'दुर्बल वर्ग (आय <= ₹2.5L)' : 'Weaker Section (<= ₹2.5L)'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('disadvantaged')}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold ${
                  category === 'disadvantaged'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {isHi ? 'असुविधाग्रस्त समूह (SC/ST/BPL)' : 'Disadvantaged (SC/ST/BPL)'}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          {/* Result Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="text-xs font-semibold text-[var(--text-muted)]">
              {isHi ? `दिनांक ${cutoffDate} को सटीक आयु` : `Exact Age as on ${cutoffDate}`}
            </p>
            {age ? (
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[var(--text-primary)]">
                {age.years} <span className="text-base font-medium text-[var(--text-secondary)]">{isHi ? 'वर्ष' : 'Years'}</span>{' '}
                {age.months} <span className="text-base font-medium text-[var(--text-secondary)]">{isHi ? 'माह' : 'Months'}</span>{' '}
                {age.days} <span className="text-base font-medium text-[var(--text-secondary)]">{isHi ? 'दिन' : 'Days'}</span>
              </p>
            ) : (
              <p className="mt-1 text-sm font-semibold text-rose-600">
                {isHi ? 'कृपया मान्य जन्म तिथि चुनें (कट-ऑफ से पहले)।' : 'Please select a valid Date of Birth before the cut-off date.'}
              </p>
            )}

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th className="py-2 pr-3 font-semibold">{isHi ? 'कक्षा' : 'Entry Class'}</th>
                    <th className="py-2 pr-3 font-semibold">{isHi ? 'आयु मानदंड' : 'Age Criterion'}</th>
                    <th className="py-2 text-right font-semibold">{isHi ? 'स्थिति' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {classMatrix.map((c) => (
                    <tr key={c.id} className={c.eligible ? 'bg-emerald-500/[0.06]' : ''}>
                      <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)]">{isHi ? c.nameHi : c.nameEn}</td>
                      <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? c.noteHi : c.noteEn}</td>
                      <td className="py-2.5 text-right">
                        {c.eligible ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {isHi ? 'पात्र' : 'Eligible'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                            <XCircle className="h-3.5 w-3.5" />
                            {isHi ? 'अपात्र' : 'Not Eligible'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Document Checklist */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {isHi ? 'आवश्यक दस्तावेज़ चेकलिस्ट (ऑनलाइन लॉटरी हेतु)' : 'Required Documents Checklist (RTE Rajasthan)'}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
              {docsList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3">
              <ToolLink
                href="/blog/rajasthan-rte-admission-2026-27-age-limit-documents-guide"
                label={isHi ? 'राजस्थान RTE प्रवेश 2026–27 संपूर्ण गाइड पढ़ें' : 'Read RTE 2026–27 Complete Guide'}
                onNavigatePath={onNavigatePath}
              />
              <ToolLink
                href="/school-tc-bonafide-certificate-maker"
                label={isHi ? 'TC व बोनाफाइड प्रमाण-पत्र मेकर' : 'TC & Bonafide Certificate Maker'}
                onNavigatePath={onNavigatePath}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * P1 Tool #4: Rajasthan Pension, DCRG Gratuity & Commutation Calculator (OPS)
 * Canonical URL: /rajasthan-pension-gratuity-calculator
 * ============================================================================ */

const COMMUTATION_FACTORS: Record<number, number> = {
  55: 8.627,
  56: 8.572,
  57: 8.512,
  58: 8.446,
  59: 8.371,
  60: 8.287,
  61: 8.194,
  62: 8.093,
};

export function PensionGratuityCalculator({ lang, onBack, onNavigatePath }: ToolProps) {
  const isHi = lang === 'hi';
  const [employeeName, setEmployeeName] = useState('Ramesh Chandra Verma');
  const [payLevel, setPayLevel] = useState('L-12');
  const [lastBasic, setLastBasic] = useState(74300);
  const [drRate, setDrRate] = useState(63);
  const [qualifyingYears, setQualifyingYears] = useState(30);
  const [ageNextBirthday, setAgeNextBirthday] = useState(61);
  const [commutationPct, setCommutationPct] = useState(40);
  const [plDays, setPlDays] = useState(300);
  const [dcrgCap, setDcrgCap] = useState(2500000);

  const levelInfo = useMemo(() => getPayLevelInfo(payLevel), [payLevel]);

  const calc = useMemo(() => {
    const basic = Math.max(0, lastBasic);
    const drOnBasic = Math.round(basic * (drRate / 100));
    const serviceFactor = qualifyingYears >= 28 ? 1 : Math.max(0, qualifyingYears) / 28;
    const basicPension = qualifyingYears < 10 ? 0 : Math.max(8850, Math.round((basic / 2) * serviceFactor));
    const fullDrOnPension = Math.round(basicPension * (drRate / 100));
    const fullMonthlyPension = basicPension + fullDrOnPension;

    const commFactor = COMMUTATION_FACTORS[ageNextBirthday] ?? 8.194;
    const commutedPortion = Math.round(basicPension * (Math.min(40, Math.max(0, commutationPct)) / 100));
    const commutationLumpSum = Math.round(commutedPortion * 12 * commFactor);
    const reducedBasicPension = basicPension - commutedPortion;
    const monthlyInHandWithCommutation = reducedBasicPension + fullDrOnPension;

    const halfYears = Math.min(66, Math.max(0, Math.round(qualifyingYears * 2)));
    const rawDcrg = Math.round(((basic + drOnBasic) * halfYears) / 4);
    const dcrgAmount = Math.min(dcrgCap, rawDcrg);

    const encashablePl = Math.min(300, Math.max(0, plDays));
    const plEncashment = Math.round(((basic + drOnBasic) / 30) * encashablePl);

    const familyPensionNormal = Math.max(8850, Math.round(basic * 0.3));
    const familyPensionEnhanced = basicPension;

    const totalLumpSum = commutationLumpSum + dcrgAmount + plEncashment;

    return {
      drOnBasic,
      basicPension,
      fullDrOnPension,
      fullMonthlyPension,
      commFactor,
      commutedPortion,
      commutationLumpSum,
      reducedBasicPension,
      monthlyInHandWithCommutation,
      halfYears,
      rawDcrg,
      dcrgAmount,
      plEncashment,
      familyPensionNormal,
      familyPensionEnhanced,
      totalLumpSum,
    };
  }, [ageNextBirthday, commutationPct, dcrgCap, drRate, lastBasic, plDays, qualifyingYears]);

  const buildPdf = () => ({
    title: isHi ? 'राजस्थान OPS पेंशन, DCRG ग्रेच्युटी एवं कम्यूटेशन गणना पत्रक' : 'Rajasthan OPS Pension, DCRG Gratuity & Commutation Estimate',
    subtitle: `RCS (Pension) Rules 1996 · ${payLevel} · DR ${drRate}% · ShalaSahayak.in`,
    metaRows: [
      { label: isHi ? 'कार्मिक का नाम' : 'Employee Name', value: employeeName || '—' },
      { label: isHi ? 'पे-लेवल व अंतिम मूल वेतन' : 'Pay Level & Last Basic', value: `${payLevel} · ${fmtInr(lastBasic)}` },
      { label: isHi ? 'अर्हकारी सेवा अवधि' : 'Qualifying Service', value: `${qualifyingYears} Years (${calc.halfYears} Six-Monthly Periods)` },
      { label: isHi ? 'महँगाई राहत (DR %)' : 'Dearness Relief (DR)', value: `${drRate}%` },
      { label: isHi ? 'मासिक इन-हैंड पेंशन (कम्यूटेशन सहित)' : 'Monthly Pension (with Commutation)', value: fmtInr(calc.monthlyInHandWithCommutation) },
      { label: isHi ? 'कुल एकमुश्त सेवानिवृत्ति राशि' : 'Total Lump-Sum Corpus', value: fmtInr(calc.totalLumpSum) },
    ],
    columns: [
      isHi ? 'सेवानिवृत्ति परिलाभ घटक' : 'Retirement Benefit Component',
      isHi ? 'गणना सूत्र / आधार' : 'Formula / Basis',
      isHi ? 'अनुमानित राशि (₹)' : 'Calculated Amount (₹)',
    ],
    rows: [
      [isHi ? 'मूल पेंशन (Basic OPS Pension)' : 'Basic OPS Pension (50% at >=28 yrs)', `50% of ${fmtInr(lastBasic)}`, fmtInr(calc.basicPension)],
      [isHi ? `महँगाई राहत (DR @ ${drRate}% पूर्ण मूल पेंशन पर)` : `Dearness Relief (DR @ ${drRate}% on Full Basic Pension)`, `${drRate}% × ${fmtInr(calc.basicPension)}`, fmtInr(calc.fullDrOnPension)],
      [isHi ? `कम्यूटेड भाग (${commutationPct}% मासिक कटौती — 15 वर्ष)` : `Commuted Portion (${commutationPct}% deducted for 15 yrs)`, `${commutationPct}% × ${fmtInr(calc.basicPension)}`, `-${fmtInr(calc.commutedPortion)}`],
      [isHi ? 'मासिक इन-हैंड पेंशन (कम्यूटेशन पश्चात्)' : 'Net Monthly In-Hand Pension (First 15 Years)', 'Reduced Basic + Full DR', fmtInr(calc.monthlyInHandWithCommutation)],
      [isHi ? '15 वर्ष पश्चात् पूर्ण मासिक पेंशन (Restoration)' : 'Full Monthly Pension (After 15-Year Restoration)', 'Full Basic + Full DR', fmtInr(calc.fullMonthlyPension)],
      [isHi ? 'कम्यूटेशन एकमुश्त राशि (Tax-Free)' : 'Commutation Lump-Sum (Tax-Free u/s 10(10A))', `${fmtInr(calc.commutedPortion)} × 12 × ${calc.commFactor}`, fmtInr(calc.commutationLumpSum)],
      [isHi ? 'DCRG ग्रेच्युटी (अधिकतम सीमा सहित)' : 'DCRG Retirement Gratuity (Tax-Free)', `(${fmtInr(lastBasic + calc.drOnBasic)} × ${calc.halfYears})/4 (Cap ${fmtInr(dcrgCap)})`, fmtInr(calc.dcrgAmount)],
      [isHi ? `PL नकदीकरण (${plDays} दिवस — Tax-Free)` : `Retirement PL Encashment (${plDays} days — Tax-Free)`, `((Basic + DR) / 30) × ${Math.min(300, plDays)}`, fmtInr(calc.plEncashment)],
      [isHi ? 'पारिवारिक पेंशन (सामान्य 30% / वर्धित 50%)' : 'Family Pension (Normal 30% / Enhanced 50%)', 'Plus applicable DR', `${fmtInr(calc.familyPensionNormal)} / ${fmtInr(calc.familyPensionEnhanced)}`],
    ],
    summaryRow: [
      isHi ? 'कुल एकमुश्त सेवानिवृत्ति भुगतान (Commutation + DCRG + PL)' : 'Total Lump-Sum Retirement Corpus',
      '100% Tax-Exempt for State Govt Employees',
      fmtInr(calc.totalLumpSum),
    ],
    notes: [
      'As per Rajasthan Finance Dept OPS amendment (2023), full 50% pension is admissible upon completion of 28 years of qualifying service.',
      'Commutation Purchase Factor is applied as per Age on Next Birthday (Age 61 = 8.194 for retirement at age 60).',
    ],
    signatures: [isHi ? 'कार्मिक हस्ताक्षर' : 'Employee Signature', isHi ? 'डीडीओ / संस्थाप्रधान' : 'DDO / Principal'],
    orientation: 'portrait' as const,
    fileName: `Rajasthan-OPS-Pension-DCRG-Estimate-${payLevel}.pdf`,
    lang,
  });

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-7 lg:px-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'राजस्थान सिविल सेवा (पेंशन) नियम 1996 · OPS 28-वर्ष नियम' : 'Rajasthan Civil Services (Pension) Rules 1996 · OPS 28-Yr Norm'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi ? 'राजस्थान पेंशन, DCRG ग्रेच्युटी एवं कम्यूटेशन कैलकुलेटर' : 'Rajasthan Pension, DCRG Gratuity & Commutation Calculator'}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => printBilingualPdfSheet(buildPdf())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            <Printer className="h-3.5 w-3.5" />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
          <button
            type="button"
            onClick={() => exportTablePdf(buildPdf())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" />
            {isHi ? 'पेंशन शीट PDF डाउनलोड' : 'Export Pension PDF'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/[0.06] p-4">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {isHi ? 'कुल एकमुश्त भुगतान' : 'Total Lump-Sum Corpus'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
            {fmtInr(calc.totalLumpSum)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">Commutation + DCRG + PL</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? 'मासिक इन-हैंड पेंशन' : 'Monthly Pension (In-Hand)'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {fmtInr(calc.monthlyInHandWithCommutation)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {isHi ? 'पूर्ण (15 वर्ष बाद):' : 'After 15 yrs:'} {fmtInr(calc.fullMonthlyPension)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? 'DCRG ग्रेच्युटी राशि' : 'DCRG Gratuity'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {fmtInr(calc.dcrgAmount)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {isHi ? 'सीमा:' : 'Cap:'} {fmtInr(dcrgCap)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? `PL नकदीकरण (${plDays} दिन)` : `PL Encashment (${plDays} Days)`}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {fmtInr(calc.plEncashment)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {isHi ? 'कम्यूटेशन:' : 'Commutation:'} {fmtInr(calc.commutationLumpSum)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {isHi ? 'सेवानिवृत्ति वेतन एवं सेवा विवरण' : 'Retirement Pay & Service Inputs'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs sm:col-span-2">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'पे-लेवल (L-1 से L-24)' : 'Pay Level'}</span>
              <select
                value={payLevel}
                onChange={(e) => {
                  const next = e.target.value;
                  setPayLevel(next);
                  const info = getPayLevelInfo(next);
                  setLastBasic(info.cells[Math.min(15, info.cells.length - 1)]);
                }}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                {RAJASTHAN_PAY_MATRIX.map((lvl) => (
                  <option key={lvl.level} value={lvl.level}>
                    {lvl.level} (GP {lvl.gradePay})
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'अंतिम मूल वेतन (₹)' : 'Last Drawn Basic Pay (₹)'}</span>
              <select
                value={levelInfo.cells.includes(lastBasic) ? lastBasic : levelInfo.cells[0]}
                onChange={(e) => setLastBasic(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]"
              >
                {levelInfo.cells.map((cell, i) => (
                  <option key={cell} value={cell}>
                    Cell {i + 1} — ₹{cell.toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'महँगाई राहत (DR %)' : 'Dearness Relief (DR %)'}</span>
              <input
                type="number"
                min={0}
                max={120}
                value={drRate}
                onChange={(e) => setDrRate(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'अर्हकारी सेवा (वर्ष)' : 'Qualifying Service (Yrs)'}</span>
              <input
                type="number"
                min={10}
                max={42}
                value={qualifyingYears}
                onChange={(e) => setQualifyingYears(Math.max(0, Math.min(42, Number(e.target.value) || 0)))}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'अगले जन्मदिन पर आयु' : 'Age on Next Birthday'}</span>
              <select
                value={ageNextBirthday}
                onChange={(e) => setAgeNextBirthday(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs font-semibold text-[var(--text-primary)]"
              >
                {Object.entries(COMMUTATION_FACTORS).map(([ageKey, factor]) => (
                  <option key={ageKey} value={ageKey}>
                    Age {ageKey} (Factor {factor})
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'कम्यूटेशन % (0–40%)' : 'Commutation % (Max 40%)'}</span>
              <input
                type="number"
                min={0}
                max={40}
                value={commutationPct}
                onChange={(e) => setCommutationPct(Math.max(0, Math.min(40, Number(e.target.value) || 0)))}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'संचित PL (अधिकतम 300)' : 'Accumulated PL (Max 300)'}</span>
              <input
                type="number"
                min={0}
                max={300}
                value={plDays}
                onChange={(e) => setPlDays(Math.max(0, Math.min(300, Number(e.target.value) || 0)))}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'DCRG अधिकतम सीमा' : 'DCRG Gratuity Cap'}</span>
              <select
                value={dcrgCap}
                onChange={(e) => setDcrgCap(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value={2500000}>₹25,00,000 (DA 50%+ Revised)</option>
                <option value={2000000}>₹20,00,000 (Pre-50% DA Cap)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="mb-3 text-sm font-bold text-[var(--text-primary)]">
              {isHi ? 'विस्तृत पेंशन व ग्रेच्युटी विवरण' : 'Detailed OPS Retirement Benefit Breakdown'}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th className="py-2 pr-3 font-semibold">{isHi ? 'मद' : 'Benefit Head'}</th>
                    <th className="py-2 pr-3 font-semibold">{isHi ? 'नियम / गणना' : 'Rule Basis'}</th>
                    <th className="py-2 text-right font-semibold">{isHi ? 'राशि' : 'Amount'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-[var(--text-primary)]">{isHi ? 'मूल पेंशन (Basic Pension)' : 'Basic Monthly Pension'}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">50% at ≥28 yrs</td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--text-primary)]">{fmtInr(calc.basicPension)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? `महँगाई राहत (DR @ ${drRate}%)` : `Dearness Relief (DR @ ${drRate}%)`}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">On Full Basic Pension</td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-[var(--text-primary)]">+{fmtInr(calc.fullDrOnPension)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? `कम्यूटेशन मासिक कटौती (${commutationPct}%)` : `Commutation Deduction (${commutationPct}%)`}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">Restored after 15 yrs</td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-amber-600 dark:text-amber-400">−{fmtInr(calc.commutedPortion)}</td>
                  </tr>
                  <tr className="bg-[var(--bg-canvas)]/70 font-bold">
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">{isHi ? 'मासिक शुद्ध पेंशन (प्रथम 15 वर्ष)' : 'Net Monthly In-Hand Pension'}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">Reduced Basic + Full DR</td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">{fmtInr(calc.monthlyInHandWithCommutation)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-[var(--text-primary)]">{isHi ? 'कम्यूटेशन एकमुश्त राशि' : 'Commutation Lump-Sum'}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">Factor {calc.commFactor} × 12</td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--text-primary)]">{fmtInr(calc.commutationLumpSum)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-[var(--text-primary)]">{isHi ? 'DCRG सेवानिवृत्ति ग्रेच्युटी' : 'DCRG Retirement Gratuity'}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">{calc.halfYears} half-yrs / 4</td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--text-primary)]">{fmtInr(calc.dcrgAmount)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-[var(--text-primary)]">{isHi ? `PL नकदीकरण (${plDays} दिन)` : `Retirement PL Encashment`}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">((Basic+DR)/30) × {plDays}</td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--text-primary)]">{fmtInr(calc.plEncashment)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'पारिवारिक पेंशन (सामान्य / वर्धित)' : 'Family Pension (Normal / Enhanced)'}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">30% / 50% + DR</td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-[var(--text-secondary)]">{fmtInr(calc.familyPensionNormal)} / {fmtInr(calc.familyPensionEnhanced)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3">
              <ToolLink
                href="/blog/rajasthan-teacher-retirement-pension-dcrg-pl-encashment-guide"
                label={isHi ? 'राजस्थान सेवानिवृत्ति पेंशन व DCRG गाइड पढ़ें' : 'Read Retirement Pension & DCRG Guide'}
                onNavigatePath={onNavigatePath}
              />
              <ToolLink
                href="/pl-retirement-encashment-order-maker"
                label={isHi ? '300-दिन PL नकदीकरण फॉर्म भरें' : 'Open 300-Day PL Encashment Form'}
                onNavigatePath={onNavigatePath}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * P1 Tool #5: Shivira Working Days & Teaching Hours Counter (2026-27)
 * Canonical URL: /shivira-working-days-calculator
 * ============================================================================ */

interface ShiviraMonthRow {
  id: string;
  monthEn: string;
  monthHi: string;
  totalDays: number;
  sundays: number;
  gazetted: number;
  vacations: number;
  localHolidays: number;
}

const DEFAULT_SHIVIRA_MONTHS: ShiviraMonthRow[] = [
  { id: 'apr', monthEn: 'April 2026', monthHi: 'अप्रैल 2026', totalDays: 30, sundays: 4, gazetted: 3, vacations: 0, localHolidays: 0 },
  { id: 'may', monthEn: 'May 2026', monthHi: 'मई 2026', totalDays: 31, sundays: 5, gazetted: 1, vacations: 13, localHolidays: 0 },
  { id: 'jun', monthEn: 'June 2026', monthHi: 'जून 2026', totalDays: 30, sundays: 4, gazetted: 0, vacations: 26, localHolidays: 0 },
  { id: 'jul', monthEn: 'July 2026', monthHi: 'जुलाई 2026', totalDays: 31, sundays: 4, gazetted: 1, vacations: 0, localHolidays: 0 },
  { id: 'aug', monthEn: 'August 2026', monthHi: 'अगस्त 2026', totalDays: 31, sundays: 5, gazetted: 3, vacations: 0, localHolidays: 1 },
  { id: 'sep', monthEn: 'September 2026', monthHi: 'सितंबर 2026', totalDays: 30, sundays: 4, gazetted: 2, vacations: 0, localHolidays: 0 },
  { id: 'oct', monthEn: 'October 2026', monthHi: 'अक्टूबर 2026', totalDays: 31, sundays: 4, gazetted: 3, vacations: 5, localHolidays: 0 },
  { id: 'nov', monthEn: 'November 2026', monthHi: 'नवंबर 2026', totalDays: 30, sundays: 5, gazetted: 2, vacations: 6, localHolidays: 0 },
  { id: 'dec', monthEn: 'December 2026', monthHi: 'दिसंबर 2026', totalDays: 31, sundays: 4, gazetted: 1, vacations: 6, localHolidays: 0 },
  { id: 'jan', monthEn: 'January 2027', monthHi: 'जनवरी 2027', totalDays: 31, sundays: 5, gazetted: 2, vacations: 4, localHolidays: 1 },
  { id: 'feb', monthEn: 'February 2027', monthHi: 'फरवरी 2027', totalDays: 28, sundays: 4, gazetted: 1, vacations: 0, localHolidays: 0 },
  { id: 'mar', monthEn: 'March 2027', monthHi: 'मार्च 2027', totalDays: 31, sundays: 4, gazetted: 3, vacations: 0, localHolidays: 0 },
];

export function ShiviraWorkingDaysCalculator({ lang, onBack, onNavigatePath }: ToolProps) {
  const isHi = lang === 'hi';
  const [schoolLevel, setSchoolLevel] = useState<'primary' | 'upper-primary' | 'secondary'>('upper-primary');
  const [hoursPerDay, setHoursPerDay] = useState(5.5);
  const [months, setMonths] = useState<ShiviraMonthRow[]>(DEFAULT_SHIVIRA_MONTHS);

  const rteNorm = schoolLevel === 'primary' ? { days: 200, hours: 800 } : { days: 220, hours: 1000 };

  const totals = useMemo(() => {
    const computed = months.map((m) => {
      const off = m.sundays + m.gazetted + m.vacations + m.localHolidays;
      const working = Math.max(0, m.totalDays - off);
      const teachingHours = Math.round(working * hoursPerDay * 10) / 10;
      return { ...m, working, teachingHours };
    });
    return {
      rows: computed,
      totalDays: computed.reduce((s, r) => s + r.totalDays, 0),
      sundays: computed.reduce((s, r) => s + r.sundays, 0),
      gazetted: computed.reduce((s, r) => s + r.gazetted, 0),
      vacations: computed.reduce((s, r) => s + r.vacations, 0),
      localHolidays: computed.reduce((s, r) => s + r.localHolidays, 0),
      workingDays: computed.reduce((s, r) => s + r.working, 0),
      teachingHours: Math.round(computed.reduce((s, r) => s + r.teachingHours, 0)),
    };
  }, [hoursPerDay, months]);

  const updateCell = (id: string, field: keyof Pick<ShiviraMonthRow, 'gazetted' | 'vacations' | 'localHolidays'>, val: number) => {
    setMonths((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: Math.max(0, Math.min(31, val)) } : m)));
  };

  const buildPdf = () => ({
    title: isHi ? 'शिविरा पंचांग 2026–27 कार्य दिवस एवं शिक्षण घंटे रजिस्टर' : 'Shivira Panchang 2026–27 Working Days & Teaching Hours Register',
    subtitle: `RTE Norm: ${rteNorm.days} Working Days / ${rteNorm.hours} Hours · ShalaSahayak.in`,
    metaRows: [
      { label: isHi ? 'विद्यालय स्तर' : 'School Level', value: schoolLevel === 'primary' ? 'Primary (1–5)' : schoolLevel === 'upper-primary' ? 'Upper Primary (6–8)' : 'Secondary / Sr. Sec (9–12)' },
      { label: isHi ? 'प्रतिदिन शिक्षण घंटे' : 'Daily Teaching Hours', value: `${hoursPerDay} hrs/day` },
      { label: isHi ? 'कुल कार्य दिवस' : 'Total Net Working Days', value: `${totals.workingDays} Days (RTE Norm: ${rteNorm.days})` },
      { label: isHi ? 'कुल शिक्षण घंटे' : 'Total Instructional Hours', value: `${totals.teachingHours} Hours (RTE Norm: ${rteNorm.hours})` },
    ],
    columns: [
      isHi ? 'माह' : 'Month',
      isHi ? 'कुल दिन' : 'Days',
      isHi ? 'रविवार' : 'Sundays',
      isHi ? 'राजपत्रित' : 'Gazetted',
      isHi ? 'मध्यावधि/ग्रीष्म' : 'Vacations',
      isHi ? 'स्थानीय' : 'Local',
      isHi ? 'कार्य दिवस' : 'Working Days',
      isHi ? 'शिक्षण घंटे' : 'Teaching Hrs',
    ],
    rows: totals.rows.map((r) => [
      isHi ? r.monthHi : r.monthEn,
      r.totalDays,
      r.sundays,
      r.gazetted,
      r.vacations,
      r.localHolidays,
      r.working,
      r.teachingHours,
    ]),
    summaryRow: [
      isHi ? 'वार्षिक कुल योग' : 'Annual Total',
      totals.totalDays,
      totals.sundays,
      totals.gazetted,
      totals.vacations,
      totals.localHolidays,
      totals.workingDays,
      totals.teachingHours,
    ],
    signatures: [isHi ? 'समय-सारणी प्रभारी' : 'Time-Table In-Charge', isHi ? 'संस्थाप्रधान / PEEO' : 'Principal / PEEO'],
    orientation: 'landscape' as const,
    fileName: 'Shivira-Working-Days-2026-27.pdf',
    lang,
  });

  const daysCompliant = totals.workingDays >= rteNorm.days;
  const hrsCompliant = totals.teachingHours >= rteNorm.hours;

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-7 lg:px-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'शिविरा पंचांग 2026–27 · RTE अधिनियम अनुपालना' : 'Shivira Panchang 2026–27 · RTE Compliance Counter'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi ? 'शिविरा कार्य दिवस एवं शिक्षण घंटे कैलकुलेटर (2026–27)' : 'Shivira Working Days & Teaching Hours Counter (2026–27)'}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMonths(DEFAULT_SHIVIRA_MONTHS)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-secondary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isHi ? 'रीसेट' : 'Reset'}
          </button>
          <button
            type="button"
            onClick={() => exportTablePdf(buildPdf())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" />
            {isHi ? 'रजिस्टर PDF डाउनलोड' : 'Export Working Days PDF'}
          </button>
        </div>
      </div>

      {/* Controls & KPI */}
      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <span className="text-xs font-semibold text-[var(--text-muted)]">{isHi ? 'विद्यालय स्तर व दैनिक घंटे' : 'School Level & Daily Hrs'}</span>
          <select
            value={schoolLevel}
            onChange={(e) => {
              const v = e.target.value as 'primary' | 'upper-primary' | 'secondary';
              setSchoolLevel(v);
              setHoursPerDay(v === 'primary' ? 5 : 5.5);
            }}
            className="mt-1.5 h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="primary">{isHi ? 'प्राथमिक (1–5) — 200 दिन' : 'Primary (1–5) — 200 Days'}</option>
            <option value="upper-primary">{isHi ? 'उच्च प्राथमिक (6–8) — 220 दिन' : 'Upper Primary (6–8) — 220 Days'}</option>
            <option value="secondary">{isHi ? 'माध्यमिक/उ.मा. (9–12) — 220 दिन' : 'Secondary / Sr. Sec (9–12)'}</option>
          </select>
          <input
            type="number"
            min={3}
            max={8}
            step={0.5}
            value={hoursPerDay}
            onChange={(e) => setHoursPerDay(Math.max(3, Math.min(8, Number(e.target.value) || 5)))}
            className="mt-2 h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs font-semibold text-[var(--text-primary)]"
          />
        </div>

        <div className={`rounded-xl border p-4 ${daysCompliant ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'border-amber-500/40 bg-amber-500/[0.06]'}`}>
          <p className="text-xs font-semibold text-[var(--text-muted)]">{isHi ? 'कुल शुद्ध कार्य दिवस' : 'Total Net Working Days'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">{totals.workingDays}</p>
          <p className="mt-1 text-[11px] font-semibold text-[var(--text-secondary)]">
            RTE Norm: {rteNorm.days} · {daysCompliant ? (isHi ? 'अनुपालित' : 'Compliant') : (isHi ? `${rteNorm.days - totals.workingDays} दिन कम` : `${rteNorm.days - totals.workingDays} days short`)}
          </p>
        </div>

        <div className={`rounded-xl border p-4 ${hrsCompliant ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'border-amber-500/40 bg-amber-500/[0.06]'}`}>
          <p className="text-xs font-semibold text-[var(--text-muted)]">{isHi ? 'कुल शिक्षण घंटे' : 'Total Teaching Hours'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">{totals.teachingHours}</p>
          <p className="mt-1 text-[11px] font-semibold text-[var(--text-secondary)]">
            RTE Norm: {rteNorm.hours} hrs · {hrsCompliant ? (isHi ? 'पूर्ण' : 'Met') : (isHi ? 'अपूर्ण' : 'Short')}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-semibold text-[var(--text-muted)]">{isHi ? 'कुल अवकाश (रविवार + अन्य)' : 'Total Non-Working Days'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {totals.totalDays - totals.workingDays}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {totals.sundays} Sun · {totals.gazetted} Gaz · {totals.vacations} Vac · {totals.localHolidays} Local
          </p>
        </div>
      </div>

      {/* Month Table */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" />
            {isHi ? 'माहवार कार्य दिवस तालिका (जिला कलेक्टर / PEEO स्थानीय अवकाश संपादित करें)' : 'Month-Wise Shivira Working Days Breakdown (Editable)'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-2 pr-3 font-semibold">{isHi ? 'माह' : 'Month'}</th>
                <th className="py-2 pr-3 text-right font-semibold">{isHi ? 'कुल दिन' : 'Total'}</th>
                <th className="py-2 pr-3 text-right font-semibold">{isHi ? 'रविवार' : 'Sundays'}</th>
                <th className="py-2 pr-3 text-right font-semibold">{isHi ? 'राजपत्रित' : 'Gazetted'}</th>
                <th className="py-2 pr-3 text-right font-semibold">{isHi ? 'मध्यावधि/ग्रीष्म' : 'Vacations'}</th>
                <th className="py-2 pr-3 text-right font-semibold">{isHi ? 'स्थानीय अवकाश' : 'Local'}</th>
                <th className="py-2 pr-3 text-right font-semibold">{isHi ? 'कार्य दिवस' : 'Working Days'}</th>
                <th className="py-2 text-right font-semibold">{isHi ? 'शिक्षण घंटे' : 'Hours'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {totals.rows.map((r) => (
                <tr key={r.id} className="hover:bg-[var(--bg-canvas)]/60">
                  <td className="py-2 pr-3 font-semibold text-[var(--text-primary)]">{isHi ? r.monthHi : r.monthEn}</td>
                  <td className="py-2 pr-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">{r.totalDays}</td>
                  <td className="py-2 pr-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">{r.sundays}</td>
                  <td className="py-2 pr-3 text-right">
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={r.gazetted}
                      onChange={(e) => updateCell(r.id, 'gazetted', Number(e.target.value) || 0)}
                      className="h-7 w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-right font-mono text-xs tabular-nums"
                    />
                  </td>
                  <td className="py-2 pr-3 text-right">
                    <input
                      type="number"
                      min={0}
                      max={31}
                      value={r.vacations}
                      onChange={(e) => updateCell(r.id, 'vacations', Number(e.target.value) || 0)}
                      className="h-7 w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-right font-mono text-xs tabular-nums"
                    />
                  </td>
                  <td className="py-2 pr-3 text-right">
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={r.localHolidays}
                      onChange={(e) => updateCell(r.id, 'localHolidays', Number(e.target.value) || 0)}
                      className="h-7 w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-right font-mono text-xs tabular-nums"
                    />
                  </td>
                  <td className="py-2 pr-3 text-right font-mono font-bold tabular-nums text-[var(--text-primary)]">{r.working}</td>
                  <td className="py-2 text-right font-mono tabular-nums text-[var(--text-secondary)]">{r.teachingHours}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-bold">
                <td className="py-2.5 pr-3 text-[var(--text-primary)]">{isHi ? 'सत्र 2026–27 कुल योग' : 'Session 2026–27 Total'}</td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{totals.totalDays}</td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{totals.sundays}</td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{totals.gazetted}</td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{totals.vacations}</td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{totals.localHolidays}</td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-[var(--accent-primary)]">{totals.workingDays}</td>
                <td className="py-2.5 text-right font-mono tabular-nums text-[var(--accent-primary)]">{totals.teachingHours}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3">
          <ToolLink
            href="/blog/shivira-panchang-2026-27-working-days-holidays-no-bag-day"
            label={isHi ? 'शिविरा पंचांग 2026–27 अवकाश व नो-बैग डे गाइड' : 'Read Shivira Panchang 2026–27 Guide'}
            onNavigatePath={onNavigatePath}
          />
          <ToolLink
            href="/shivira-annual-holidays-pdf"
            label={isHi ? 'शिविरा राजपत्रित अवकाश कैलेंडर खोलें' : 'Open Shivira Holidays Calendar'}
            onNavigatePath={onNavigatePath}
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * P1 Tool #6: RSR Promotion / Transfer Pay Fixation Calculator (Rule 24/26)
 * Canonical URL: /promotion-pay-fixation-calculator
 * ============================================================================ */

export function PromotionPayFixationCalculator({ lang, onBack, onNavigatePath }: ToolProps) {
  const isHi = lang === 'hi';
  const [employeeName, setEmployeeName] = useState('Mahendra Singh Rathore');
  const [feederLevel, setFeederLevel] = useState('L-10');
  const [feederBasic, setFeederBasic] = useState(41100);
  const [promoLevel, setPromoLevel] = useState('L-11');
  const [promoDate, setPromoDate] = useState('2026-04-15');
  const [daRate, setDaRate] = useState(63);
  const [hraRate, setHraRate] = useState(10);
  const [alreadyInPromoLevelViaAcp, setAlreadyInPromoLevelViaAcp] = useState(false);

  const feederInfo = useMemo(() => getPayLevelInfo(feederLevel), [feederLevel]);
  const promoInfo = useMemo(() => getPayLevelInfo(promoLevel), [promoLevel]);

  const calc = useMemo(() => {
    const grossMult = 1 + (daRate + hraRate) / 100;

    if (alreadyInPromoLevelViaAcp) {
      return {
        opt1Immediate: feederBasic,
        opt1Cell: feederInfo.cells.indexOf(feederBasic) + 1 || 1,
        opt1AfterJuly: getNextIncrementPay(promoLevel, feederBasic).nextBasic,
        opt2Immediate: feederBasic,
        opt2AfterJuly: getNextIncrementPay(promoLevel, feederBasic).nextBasic,
        opt2Cell: getNextIncrementPay(promoLevel, feederBasic).nextCell,
        notionalStep: feederBasic,
        recommended: 'acp-overlap' as const,
        monthlyGrossGainOpt1: 0,
        monthlyGrossGainOpt2July: 0,
      };
    }

    // Option-I: Fixation directly from Date of Promotion (+1 notional increment in feeder -> promo level)
    const opt1Fix = calculateMacpFixation(feederLevel, feederBasic, promoLevel);
    const promoMonth = Number(promoDate.split('-')[1] || 4);
    // Under Rajasthan rules, if promoted between Jan 2 and Jul 1 (less than 6 months before 1st July), next increment is 1st July of NEXT year.
    const eligibleForSameYearJulyInc = promoMonth >= 7 && promoMonth <= 12 ? false : promoMonth <= 1;
    const opt1AfterJuly = eligibleForSameYearJulyInc
      ? getNextIncrementPay(promoLevel, opt1Fix.fixedBasic).nextBasic
      : opt1Fix.fixedBasic;

    // Option-II (RSR Rule 26 Proviso): Wait till 1st July DNI
    // On promotion date -> equal or immediate next higher cell in promo level (NO notional increment yet)
    const equalOrHigherIdx = promoInfo.cells.findIndex((c) => c >= feederBasic);
    const opt2Immediate = promoInfo.cells[equalOrHigherIdx === -1 ? promoInfo.cells.length - 1 : equalOrHigherIdx];
    // On 1st July DNI -> grant annual increment in feeder level + 1 promotional notional increment in feeder level, then fix in promo level
    const feederAfterAnnual = getNextIncrementPay(feederLevel, feederBasic).nextBasic;
    const opt2JulyFix = calculateMacpFixation(feederLevel, feederAfterAnnual, promoLevel);

    const recommended: 'option1' | 'option2' = opt2JulyFix.fixedBasic > opt1AfterJuly ? 'option2' : 'option1';

    return {
      opt1Immediate: opt1Fix.fixedBasic,
      opt1Cell: opt1Fix.fixedCell,
      opt1AfterJuly,
      opt2Immediate,
      opt2AfterJuly: opt2JulyFix.fixedBasic,
      opt2Cell: opt2JulyFix.fixedCell,
      notionalStep: opt1Fix.notionalBasic,
      recommended,
      monthlyGrossGainOpt1: Math.round((opt1Fix.fixedBasic - feederBasic) * grossMult),
      monthlyGrossGainOpt2July: Math.round((opt2JulyFix.fixedBasic - feederBasic) * grossMult),
    };
  }, [alreadyInPromoLevelViaAcp, daRate, feederBasic, feederInfo.cells, feederLevel, hraRate, promoDate, promoInfo.cells, promoLevel]);

  const buildPdf = () => ({
    title: isHi ? 'RSR नियम 24 / 26 पदोन्नति वेतन स्थिरीकरण (Pay Fixation) पत्रक' : 'RSR Rule 24 / 26 Promotion Pay Fixation Option Sheet',
    subtitle: `${feederLevel} → ${promoLevel} · Promotion Date ${promoDate} · ShalaSahayak.in`,
    metaRows: [
      { label: isHi ? 'कार्मिक का नाम' : 'Employee Name', value: employeeName || '—' },
      { label: isHi ? 'फीडर पद लेवल व मूल वेतन' : 'Feeder Level & Basic', value: `${feederLevel} · ${fmtInr(feederBasic)}` },
      { label: isHi ? 'पदोन्नत पे-लेवल' : 'Promotional Level', value: `${promoLevel} (GP ${promoInfo.gradePay})` },
      { label: isHi ? 'पदोन्नति कार्यग्रहण तिथि' : 'Promotion Joining Date', value: promoDate },
      { label: isHi ? 'विकल्प-I (तुरंत स्थिरीकरण)' : 'Option-I (Immediate)', value: `${fmtInr(calc.opt1Immediate)} (Cell ${calc.opt1Cell})` },
      { label: isHi ? 'विकल्प-II (1 जुलाई DNI पर)' : 'Option-II (On 1st July DNI)', value: `${fmtInr(calc.opt2AfterJuly)} (Cell ${calc.opt2Cell})` },
    ],
    columns: [
      isHi ? 'स्थिरीकरण चरण' : 'Fixation Stage',
      isHi ? 'विकल्प-I (पदोन्नति तिथि से)' : 'Option-I (Date of Promotion)',
      isHi ? 'विकल्प-II (1 जुलाई DNI से)' : 'Option-II (From 1st July DNI)',
    ],
    rows: [
      [isHi ? 'पदोन्नति से पूर्व मूल वेतन' : 'Pre-Promotion Basic Pay', fmtInr(feederBasic), fmtInr(feederBasic)],
      [isHi ? 'पदोन्नति तिथि पर मूल वेतन' : 'Basic Pay on Date of Promotion', fmtInr(calc.opt1Immediate), fmtInr(calc.opt2Immediate)],
      [isHi ? 'आगामी 1 जुलाई (DNI) पर मूल वेतन' : 'Basic Pay on Next 1st July (DNI)', fmtInr(calc.opt1AfterJuly), fmtInr(calc.opt2AfterJuly)],
      [isHi ? 'मासिक सकल वेतन वृद्धि (DA+HRA सहित)' : 'Est. Monthly Gross Gain (incl. DA+HRA)', `+${fmtInr(calc.monthlyGrossGainOpt1)}`, `+${fmtInr(calc.monthlyGrossGainOpt2July)}`],
    ],
    notes: [
      alreadyInPromoLevelViaAcp
        ? 'RSR Rule 26A Overlap Note: Employee is already drawing the promotional Pay Level via ACP/MACP; no second promotional increment is admissible on functional promotion to the same level.'
        : 'Under RSR Rule 26 Proviso, an employee may submit Option-II within 1 month of promotion to defer promotional pay fixation until the Date of Next Increment (1st July) for higher long-term basic pay.',
    ],
    signatures: [isHi ? 'कार्मिक के हस्ताक्षर' : 'Signature of Employee', isHi ? 'डीडीओ / कार्यालयाध्यक्ष' : 'DDO / Controlling Officer'],
    orientation: 'portrait' as const,
    fileName: `RSR-Promotion-Pay-Fixation-${feederLevel}-to-${promoLevel}.pdf`,
    lang,
  });

  return (
    <div className="mx-auto w-full max-w-[1140px] px-4 py-6 sm:px-7 lg:px-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'राजस्थान सेवा नियम (RSR) नियम 24 एवं 26 · DPC पदोन्नति स्थिरीकरण' : 'Rajasthan Service Rules (RSR) Rule 24 & 26 · DPC Promotion Fixation'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi ? 'RSR पदोन्नति वेतन स्थिरीकरण कैलकुलेटर (विकल्प-I बनाम II)' : 'RSR Promotion Pay Fixation Calculator (Rule 24/26)'}
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => exportTablePdf(buildPdf())}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
        >
          <FileDown className="h-3.5 w-3.5" />
          {isHi ? 'स्थिरीकरण पत्रक PDF' : 'Export Fixation Sheet PDF'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {isHi ? 'पदोन्नति एवं फीडर वेतन विवरण' : 'Feeder & Promotional Level Inputs'}
          </h2>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
            <input
              type="text"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'वर्तमान फीडर लेवल' : 'Feeder Pay Level'}</span>
              <select
                value={feederLevel}
                onChange={(e) => {
                  const next = e.target.value;
                  setFeederLevel(next);
                  const info = getPayLevelInfo(next);
                  setFeederBasic(info.cells[Math.min(6, info.cells.length - 1)]);
                }}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                {RAJASTHAN_PAY_MATRIX.map((l) => (
                  <option key={l.level} value={l.level}>{l.level} (GP {l.gradePay})</option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'पदोन्नत पे-लेवल' : 'Promotional Level'}</span>
              <select
                value={promoLevel}
                onChange={(e) => setPromoLevel(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                {RAJASTHAN_PAY_MATRIX.map((l) => (
                  <option key={l.level} value={l.level}>{l.level} (GP {l.gradePay})</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'वर्तमान मूल वेतन (Pay Matrix Cell)' : 'Current Feeder Basic Pay'}</span>
            <select
              value={feederInfo.cells.includes(feederBasic) ? feederBasic : feederInfo.cells[0]}
              onChange={(e) => setFeederBasic(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]"
            >
              {feederInfo.cells.map((c, idx) => (
                <option key={c} value={c}>Cell {idx + 1} — ₹{c.toLocaleString('en-IN')}</option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'पदोन्नति तिथि' : 'Promo Date'}</span>
              <input
                type="date"
                value={promoDate}
                onChange={(e) => setPromoDate(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">DA %</span>
              <input
                type="number"
                value={daRate}
                onChange={(e) => setDaRate(Number(e.target.value) || 0)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs font-semibold"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">HRA %</span>
              <select
                value={hraRate}
                onChange={(e) => setHraRate(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs font-semibold"
              >
                <option value={10}>10% (Z)</option>
                <option value={20}>20% (Y)</option>
                <option value={9}>9% (Old Z)</option>
                <option value={18}>18% (Old Y)</option>
              </select>
            </label>
          </div>
          <label className="flex items-start gap-2 pt-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={alreadyInPromoLevelViaAcp}
              onChange={(e) => setAlreadyInPromoLevelViaAcp(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-[var(--accent-primary)]"
            />
            <span>
              {isHi
                ? 'क्या कार्मिक ACP / MACP द्वारा पहले से ही इसी पदोन्नत लेवल में वेतन आहरित कर रहा है?'
                : 'Already drawing this exact promotional Pay Level via prior ACP / MACP?'}
            </span>
          </label>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/[0.06] p-4">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
              {calc.recommended === 'acp-overlap'
                ? isHi
                  ? 'ACP / MACP ओवरलैप नियम (RSR Rule 26A)'
                  : 'ACP / MACP Overlap Guard (RSR Rule 26A)'
                : calc.recommended === 'option2'
                  ? isHi
                    ? 'अधिक लाभकारी: विकल्प-II (1 जुलाई DNI पर स्थिरीकरण)'
                    : 'Recommended: Option-II (Fixation from 1st July DNI)'
                  : isHi
                    ? 'अधिक लाभकारी: विकल्प-I (पदोन्नति तिथि से तुरंत स्थिरीकरण)'
                    : 'Recommended: Option-I (Immediate Fixation from Promotion Date)'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {calc.recommended === 'acp-overlap'
                ? isHi
                  ? 'चूँकि समान पे-लेवल का वित्तीय लाभ ACP/MACP में पहले मिल चुका है, कार्यात्मक पदोन्नति पर पुनः नोशनल वेतनवृद्धि देय नहीं होगी।'
                  : 'Because the financial upgradation to this Pay Level was already availed under ACP/MACP, no second promotional notional increment is payable.'
                : calc.recommended === 'option2'
                  ? isHi
                    ? `1 जुलाई (DNI) का विकल्प चुनने पर आपका मूल वेतन ${fmtInr(calc.opt2AfterJuly)} (Cell ${calc.opt2Cell}) पर स्थिर होगा, जो विकल्प-I (${fmtInr(calc.opt1AfterJuly)}) से अधिक है।`
                    : `Deferring fixation to 1st July DNI sets your Basic Pay at ${fmtInr(calc.opt2AfterJuly)} (Cell ${calc.opt2Cell}) vs ${fmtInr(calc.opt1AfterJuly)} under Option-I.`
                  : isHi
                    ? `पदोन्नति तिथि से तुरंत स्थिरीकरण पर मूल वेतन ${fmtInr(calc.opt1Immediate)} (Cell ${calc.opt1Cell}) होगा (नोशनल चरण ${fmtInr(calc.notionalStep)})।`
                    : `Immediate fixation sets your Basic Pay at ${fmtInr(calc.opt1Immediate)} (Cell ${calc.opt1Cell}) after 1 notional increment (${fmtInr(calc.notionalStep)}) in ${feederLevel}.`}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-semibold">{isHi ? 'स्थिरीकरण मापदंड' : 'Fixation Stage'}</th>
                  <th className="py-2 px-3 text-right font-semibold">{isHi ? 'विकल्प-I (तुरंत)' : 'Option-I (Promo Date)'}</th>
                  <th className="py-2 pl-3 text-right font-semibold">{isHi ? 'विकल्प-II (1 जुलाई DNI)' : 'Option-II (1st July DNI)'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                <tr>
                  <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'पदोन्नति से पूर्व मूल वेतन' : 'Existing Feeder Basic'}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{fmtInr(feederBasic)}</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums">{fmtInr(feederBasic)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--text-primary)]">{isHi ? 'पदोन्नति तिथि पर मूल वेतन' : 'Basic Pay on Promotion Date'}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-[var(--text-primary)]">{fmtInr(calc.opt1Immediate)}</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">{fmtInr(calc.opt2Immediate)}</td>
                </tr>
                <tr className="bg-[var(--bg-canvas)]/70 font-bold">
                  <td className="py-2.5 pr-3 text-[var(--text-primary)]">{isHi ? '1 जुलाई (DNI) पर संशोधित मूल वेतन' : 'Basic Pay on 1st July (DNI)'}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">{fmtInr(calc.opt1AfterJuly)}</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-300">{fmtInr(calc.opt2AfterJuly)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{isHi ? 'मासिक सकल वेतन वृद्धि (DA+HRA सहित)' : 'Est. Monthly Gross Gain'}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--accent-primary)]">+{fmtInr(calc.monthlyGrossGainOpt1)}</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[var(--accent-primary)]">+{fmtInr(calc.monthlyGrossGainOpt2July)}</td>
                </tr>
              </tbody>
            </table>

            <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3">
              <ToolLink
                href="/blog/macp-9-18-27-option-form-pay-fixation-rules-rajasthan"
                label={isHi ? 'MACP 9-18-27 व ऑप्शन फॉर्म नियम पढ़ें' : 'Read MACP & Fixation Option Rules'}
                onNavigatePath={onNavigatePath}
              />
              <ToolLink
                href="/auto-fixation-arrear-calculator"
                label={isHi ? 'वेतन स्थिरीकरण एरियर शीट मेकर' : 'Open Pay Fixation Arrear Sheet'}
                onNavigatePath={onNavigatePath}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
