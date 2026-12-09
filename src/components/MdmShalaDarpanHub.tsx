import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Database,
  ExternalLink,
  FileDown,
  Globe,
  Plus,
  Printer,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';

interface MdmShalaDarpanHubProps {
  lang: Language;
  onBack: () => void;
  onOpenDataHub: () => void;
  onNavigatePath: (href: string) => void;
}

interface CookRow {
  id: string;
  name: string;
  category: string;
  bankLast4: string;
  workingDays: number;
}

const MDM_DUTIES_CHECKLIST = [
  {
    en: 'Daily PM POSHAN / MDM attendance & grain consumption entry on Shala Darpan portal before 2:00 PM',
    hi: 'प्रतिदिन दोपहर 2:00 बजे से पूर्व शाला दर्पण पोर्टल पर पीएम पोषण / MDM छात्र उपस्थिति व खाद्यान्न प्रविष्टि',
  },
  {
    en: 'Maintain Stock Register (Wheat/Rice), Milk (Balgopal) & Cooking Conversion Cost cashbook',
    hi: 'गेहूँ/चावल स्टॉक रजिस्टर, बाल गोपाल दूध एवं कुकिंग कन्वर्जन कॉस्ट रोकड़ बही का संधारण',
  },
  {
    en: 'Taste-test prepared meal before distribution and record daily Tasting Register signature',
    hi: 'वितरण से पूर्व भोजन की गुणवत्ता चखना व प्रतिदिन टेस्टिंग रजिस्टर में हस्ताक्षर दर्ज करना',
  },
  {
    en: 'Verify Cook-cum-Helper (कुक-कम-हेल्पर) monthly attendance and forward honorarium bill to PEEO/CBEO',
    hi: 'कुक-कम-हेल्पर की मासिक उपस्थिति सत्यापित कर मानदेय बिल PEEO / CBEO कार्यालय को प्रेषित करना',
  },
];

const STAFF_WINDOW_ACTIONS = [
  {
    id: 'staff-login',
    enTitle: 'Shala Darpan Staff Window Login (NIC-SD ID)',
    hiTitle: 'शाला दर्पण स्टाफ विंडो लॉगिन (NIC-SD ID)',
    enDesc: 'Direct official portal for Udaipur & all 41 Rajasthan districts using 7-digit Staff NIC-SD ID.',
    hiDesc: 'उदयपुर सहित सभी 41 जिलों के शिक्षकों हेतु 7-अंकीय Staff NIC-SD ID से सीधा आधिकारिक लॉगिन।',
    href: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
  },
  {
    id: 'cl-pl',
    enTitle: 'Apply CL / PL / Medical Leave & Joining',
    hiTitle: 'ऑनलाइन CL / PL / मेडिकल अवकाश एवं कार्यग्रहण',
    enDesc: 'Staff Window → Apply → Leave Application → select leave type & forward to Principal/PEEO.',
    hiDesc: 'स्टाफ विंडो → Apply → Leave Application → अवकाश प्रकार चुनें व संस्था प्रधान को अग्रेषित करें।',
    href: 'https://rajshaladarpan.rajasthan.gov.in',
  },
  {
    id: 'apar',
    enTitle: 'APAR (वार्षिक कार्य मूल्यांकन प्रतिवेदन) & TA-10',
    hiTitle: 'APAR (वार्षिक मूल्यांकन) एवं प्रपत्र-10 सत्यापन',
    enDesc: 'Submit annual APAR hierarchy (Reporting / Reviewing / Accepting Officer) and verify Form-10.',
    hiDesc: 'वार्षिक APAR चैनल (प्रतिवेदक / समीक्षक / स्वीकारकर्ता) भरें व प्रपत्र-10 की प्रविष्टियाँ जांचें।',
    href: 'https://rajshaladarpan.rajasthan.gov.in',
  },
  {
    id: 'mdm-entry',
    enTitle: 'MDM / PM POSHAN Monthly Bill & Cook Entry',
    hiTitle: 'MDM / पीएम पोषण मासिक बिल व कुक मानदेय प्रविष्टि',
    enDesc: 'School Login → Schemes → Mid-Day Meal → enter monthly working days & Cook-cum-Helper roster.',
    hiDesc: 'स्कूल लॉगिन → योजनाएँ → मिड डे मील → मासिक कार्यदिवस व कुक-कम-हेल्पर मानदेय विवरण भरें।',
    href: 'https://rajshaladarpan.rajasthan.gov.in',
  },
];

function formatInr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function MdmShalaDarpanHub({
  lang,
  onBack,
  onOpenDataHub,
  onNavigatePath,
}: MdmShalaDarpanHubProps) {
  const isHi = lang === 'hi';
  const { employees, schoolProfile } = useSchoolData();

  const [schoolName, setSchoolName] = useState(
    schoolProfile.schoolName || (isHi ? 'राजकीय उच्च प्राथमिक विद्यालय' : 'Govt. Upper Primary School')
  );
  const [udiseCode, setUdiseCode] = useState(schoolProfile.udiseCode || '');
  const [district, setDistrict] = useState(schoolProfile.district || 'Udaipur');
  const [mdmInchargeName, setMdmInchargeName] = useState('');
  const [mdmInchargePost, setMdmInchargePost] = useState('Teacher Grade-III');
  const [orderNumber, setOrderNumber] = useState('MDM/2026-27/01');
  const [monthLabel, setMonthLabel] = useState('April 2026');
  const [monthlyHonorarium, setMonthlyHonorarium] = useState<number>(2143);
  const [workingMonthsYear, setWorkingMonthsYear] = useState<number>(10);

  const [cooks, setCooks] = useState<CookRow[]>([
    { id: 'c-1', name: isHi ? 'श्रीमती कमला देवी' : 'Smt. Kamla Devi', category: 'Cook-cum-Helper', bankLast4: '4821', workingDays: 24 },
    { id: 'c-2', name: isHi ? 'श्रीमती गीता बाई' : 'Smt. Geeta Bai', category: 'Cook-cum-Helper', bankLast4: '7390', workingDays: 24 },
  ]);

  const handleLinkNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleAddCook = () => {
    setCooks((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        name: '',
        category: 'Cook-cum-Helper',
        bankLast4: '',
        workingDays: 24,
      },
    ]);
  };

  const handleUpdateCook = (id: string, field: keyof CookRow, value: string | number) => {
    setCooks((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const handleRemoveCook = (id: string) => {
    setCooks((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
  };

  const totals = useMemo(() => {
    const rate = Math.max(0, Number(monthlyHonorarium) || 0);
    const months = Math.max(1, Math.min(12, Number(workingMonthsYear) || 10));
    const monthlyTotal = rate * cooks.length;
    const annualTotal = monthlyTotal * months;
    return { rate, months, monthlyTotal, annualTotal };
  }, [monthlyHonorarium, workingMonthsYear, cooks.length]);

  const handleExportMdmPdf = (mode: 'download' | 'print') => {
    const payload = {
      title: isHi
        ? 'मिड डे मील (PM POSHAN) प्रभारी आदेश एवं कुक-कम-हेल्पर मानदेय बिल — 2026'
        : 'Mid-Day Meal (PM POSHAN) In-Charge Order & Cook Honorarium Bill — 2026',
      subtitle: `${schoolName} (${district}, Rajasthan) · ${monthLabel}`,
      metaRows: [
        { label: isHi ? 'विद्यालय का नाम' : 'School Name', value: schoolName },
        { label: 'UDISE Code', value: udiseCode },
        { label: isHi ? 'जिला (District)' : 'District', value: district },
        { label: isHi ? 'आदेश क्रमांक' : 'Order No.', value: orderNumber },
        {
          label: isHi ? 'मिड डे मील प्रभारी का नाम' : 'MDM In-Charge Name',
          value: mdmInchargeName ? `${mdmInchargeName} (${mdmInchargePost})` : '',
        },
        {
          label: isHi ? 'मासिक मानदेय दर' : 'Monthly Rate / Cook',
          value: `${formatInr(totals.rate)} × ${totals.months} Months`,
        },
      ],
      columns: [
        isHi ? 'क्र.सं.' : 'S.No.',
        isHi ? 'कुक-कम-हेल्पर का नाम' : 'Cook-cum-Helper Name',
        isHi ? 'पद / श्रेणी' : 'Role',
        isHi ? 'खाता (अंतिम 4 अंक)' : 'Bank A/C (Last 4)',
        isHi ? 'कार्यदिवस' : 'Days',
        isHi ? 'मासिक मानदेय' : 'Monthly Amount',
        isHi ? `वार्षिक (${totals.months} माह)` : `Annual (${totals.months}M)`,
      ],
      rows: cooks.map((c, idx) => [
        String(idx + 1),
        c.name || '—',
        c.category,
        c.bankLast4 ? `XXXX${c.bankLast4}` : '—',
        String(c.workingDays),
        formatInr(totals.rate),
        formatInr(totals.rate * totals.months),
      ]),
      summaryRow: [
        '',
        isHi ? `कुल कुक: ${cooks.length}` : `Total Cooks: ${cooks.length}`,
        '',
        '',
        '',
        formatInr(totals.monthlyTotal),
        formatInr(totals.annualTotal),
      ],
      notes: [
        isHi
          ? `प्रमाणित किया जाता है कि सत्र 2026–27 हेतु श्री/श्रीमती ${mdmInchargeName || '________'} को विद्यालय में मिड डे मील (पीएम पोषण) योजना का प्रभारी नियुक्त किया जाता है तथा उपर्युक्त कुक-कम-हेल्पर ने नियमित भोजन निर्माण कार्य किया है।`
          : `Certified that ${mdmInchargeName || '________'} is appointed as School Mid-Day Meal (PM POSHAN) In-Charge for 2026–27 and the above Cook-cum-Helpers performed regular duties during ${monthLabel}.`,
      ],
      signatures: isHi
        ? ['मिड डे मील प्रभारी हस्ताक्षर', 'संस्था प्रधान / पीईईओ मुहर']
        : ['MDM In-Charge Signature', 'Headmaster / Principal / PEEO'],
      orientation: 'landscape' as const,
      lang,
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({ ...payload, fileName: `mdm-cook-salary-incharge-order-2026.pdf` });
    }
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
                  ? 'मिड डे मील कुक मानदेय 2026 PDF, MDM प्रभारी आदेश एवं शाला दर्पण स्टाफ लॉगिन हब'
                  : 'Mid-Day Meal Cook Salary 2026 PDF, MDM In-Charge Order & Shala Darpan Staff Hub'}
              </h1>
              <p className="mt-0.5 text-xs text-[var(--banner-subtitle)]">
                {isHi
                  ? 'राजस्थान पीएम पोषण कुक-कम-हेल्पर मानदेय बिल, मिड डे मील प्रभारी का नाम आदेश पत्र व उदयपुर सहित सभी जिलों का स्टाफ विंडो लॉगिन'
                  : 'Generate 2026 Rajasthan PM POSHAN cook honorarium bills, MDM In-Charge orders, and access Shala Darpan Staff Window workflows'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleExportMdmPdf('print')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'प्रिंट' : 'Print'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportMdmPdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-3.5 py-2 text-xs font-bold text-slate-950 hover:opacity-90"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'कुक मानदेय व प्रभारी PDF' : 'Download Cook Salary PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Featured Snippet Direct Answer Box (Hindi + English) */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
        <p>
          <strong className="text-[var(--text-primary)]">
            {isHi
              ? 'मिड डे मील कुक मानदेय 2026 व प्रभारी विवरण: '
              : 'Rajasthan Mid-Day Meal (PM POSHAN) Cook Salary 2026 & MDM In-Charge: '}
          </strong>
          {isHi
            ? 'राजस्थान राजकीय विद्यालयों में कुक-कम-हेल्पर को शैक्षणिक सत्र के 10 कार्यशील माह का राज्य संशोधित मासिक मानदेय (₹2,143+ / आदेशानुसार संशोधित दर) सीधे बैंक खाते में मिलता है। विद्यालय स्तर पर संस्था प्रधान द्वारा नामित वरिष्ठ शिक्षक "मिड डे मील योजना के प्रभारी" होते हैं।'
            : 'In Rajasthan Government schools, PM POSHAN Cook-cum-Helpers receive revised monthly honorarium (₹2,143/month baseline, editable per latest 2026 Finance Dept. revision) for 10 school working months via DBT. At school level, the Principal/Headmaster appoints a senior teacher as MDM In-Charge (मिड डे मील प्रभारी).'}
        </p>
      </section>

      {/* Main Grid: Left Cook Honorarium & MDM In-Charge Generator, Right Shala Darpan Staff Window Hub */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: MDM Cook Salary 2026 & In-Charge Order PDF Generator */}
        <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <UtensilsCrossed className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {isHi
                  ? '2026 कुक-कम-हेल्पर मानदेय एवं मिड डे मील प्रभारी का नाम (ऑर्डर/बिल मेकर)'
                  : '2026 MDM Cook Honorarium Bill & MDM In-Charge Order Generator'}
              </span>
            </h2>
            <button
              type="button"
              onClick={onOpenDataHub}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'स्टाफ डेटाबेस' : 'Staff DB'}</span>
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'विद्यालय का नाम' : 'School Name'}
              </span>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'जिला (जैसे: उदयपुर)' : 'District (e.g. Udaipur)'}
              </span>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'मिड डे मील प्रभारी का नाम' : 'MDM In-Charge Name'}
              </span>
              <input
                type="text"
                value={mdmInchargeName}
                onChange={(e) => setMdmInchargeName(e.target.value)}
                list="mdm-staff-suggestions"
                placeholder={isHi ? 'प्रभारी शिक्षक का नाम लिखें' : 'Enter MDM In-Charge teacher'}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              />
              {employees.length > 0 && (
                <datalist id="mdm-staff-suggestions">
                  {employees.map((e) => (
                    <option key={e.id} value={e.name} />
                  ))}
                </datalist>
              )}
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'प्रभारी पदनाम' : 'In-Charge Post'}
              </span>
              <input
                type="text"
                value={mdmInchargePost}
                onChange={(e) => setMdmInchargePost(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">UDISE Code</span>
              <input
                type="text"
                value={udiseCode}
                onChange={(e) => setUdiseCode(e.target.value)}
                placeholder="08..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'मासिक मानदेय (₹ / कुक)' : 'Monthly Honorarium (₹ / Cook)'}
              </span>
              <input
                type="number"
                value={monthlyHonorarium}
                onChange={(e) => setMonthlyHonorarium(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'वार्षिक कार्यशील माह' : 'Working Months / Year'}
              </span>
              <input
                type="number"
                min={1}
                max={12}
                value={workingMonthsYear}
                onChange={(e) => setWorkingMonthsYear(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'बिल माह / आदेश क्र.' : 'Bill Month / Order No.'}
              </span>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={monthLabel}
                  onChange={(e) => setMonthLabel(e.target.value)}
                  className="w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-2 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
                />
              </div>
            </label>
          </div>

          {/* Cook Roster Editable Table */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {isHi ? `कुक-कम-हेल्पर सूची (${cooks.length})` : `Cook-cum-Helper Roster (${cooks.length})`}
              </span>
              <button
                type="button"
                onClick={handleAddCook}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHi ? 'कुक जोड़ें' : 'Add Cook'}</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-muted)]">
                    <th className="py-1.5 pr-2">{isHi ? 'नाम' : 'Cook Name'}</th>
                    <th className="py-1.5 pr-2">{isHi ? 'खाता (अंतिम 4)' : 'A/C Last 4'}</th>
                    <th className="py-1.5 pr-2">{isHi ? 'दिवस' : 'Days'}</th>
                    <th className="py-1.5 pr-2 text-right">{isHi ? 'मासिक' : 'Monthly'}</th>
                    <th className="py-1.5 text-right">{isHi ? 'हटाएँ' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {cooks.map((c) => (
                    <tr key={c.id}>
                      <td className="py-1.5 pr-2">
                        <input
                          type="text"
                          value={c.name}
                          onChange={(e) => handleUpdateCook(c.id, 'name', e.target.value)}
                          placeholder={isHi ? 'कुक का नाम' : 'Cook name'}
                          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-xs text-[var(--text-primary)]"
                        />
                      </td>
                      <td className="py-1.5 pr-2">
                        <input
                          type="text"
                          maxLength={4}
                          value={c.bankLast4}
                          onChange={(e) => handleUpdateCook(c.id, 'bankLast4', e.target.value)}
                          placeholder="1234"
                          className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tabular text-xs text-[var(--text-primary)]"
                        />
                      </td>
                      <td className="py-1.5 pr-2">
                        <input
                          type="number"
                          min={0}
                          max={31}
                          value={c.workingDays}
                          onChange={(e) => handleUpdateCook(c.id, 'workingDays', Number(e.target.value))}
                          className="w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tabular text-xs text-[var(--text-primary)]"
                        />
                      </td>
                      <td className="py-1.5 pr-2 text-right font-mono-tabular font-semibold text-[var(--accent-primary)]">
                        {formatInr(totals.rate)}
                      </td>
                      <td className="py-1.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveCook(c.id)}
                          aria-label="Remove cook row"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">
                  {isHi ? 'कुल मासिक मानदेय बिल' : 'Total Monthly Bill'}
                </div>
                <div className="mt-0.5 font-mono-tabular text-lg font-bold text-[var(--accent-primary)]">
                  {formatInr(totals.monthlyTotal)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">
                  {isHi ? `वार्षिक बजट (${totals.months} कार्यशील माह)` : `Annual Total (${totals.months} Months)`}
                </div>
                <div className="mt-0.5 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                  {formatInr(totals.annualTotal)}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Shala Darpan Staff Window Directory + MDM In-Charge Duties Register */}
        <section className="space-y-4 lg:col-span-5">
          {/* Shala Darpan Staff Login Workflow Directory */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <Globe className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>
                    {isHi
                      ? 'शाला दर्पण : स्टाफ लॉगिन (उदयपुर व समस्त राजस्थान)'
                      : 'Shala Darpan : Staff Login & Quick Workflows (Udaipur & All Districts)'}
                  </span>
                </h2>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {isHi
                    ? 'अवकाश (CL/PL), APAR, प्रपत्र-10 एवं MDM दैनिक उपस्थिति हेतु आधिकारिक लिंक'
                    : 'Direct official portal links for Staff Window NIC-SD ID login, CL/PL, APAR, and daily MDM entry'}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              {STAFF_WINDOW_ACTIONS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 transition-colors hover:border-[var(--accent-primary)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {isHi ? item.hiTitle : item.enTitle}
                    </span>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {isHi ? item.hiDesc : item.enDesc}
                  </p>
                </a>
              ))}
            </div>
          </div>

          {/* MDM In-Charge Duties Register Checklist */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
              <ClipboardList className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {isHi
                  ? 'मिड डे मील प्रभारी (MDM In-Charge) प्रमुख दायित्व चेकलिस्ट'
                  : 'MDM In-Charge (मिड डे मील प्रभारी) Duties Checklist'}
              </span>
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs text-[var(--text-secondary)]">
              {MDM_DUTIES_CHECKLIST.map((duty, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{isHi ? duty.hi : duty.en}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <a
                href="/mdm-pm-poshan-calculator.html"
                onClick={(e) => handleLinkNav(e, '/mdm-pm-poshan-calculator.html')}
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <span>{isHi ? 'MDM खाद्यान्न व कन्वर्जन कॉस्ट कैलकुलेटर' : 'MDM Grain & Conversion Cost Calculator'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
              <a
                href="/school-timetable-maker.html"
                onClick={(e) => handleLinkNav(e, '/school-timetable-maker.html')}
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <span>{isHi ? '2-शिक्षक व कक्षा समय-सारणी PDF' : 'School Timetable & 2-Teacher PDF'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
