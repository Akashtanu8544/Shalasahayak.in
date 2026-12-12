import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, FileDown, Plus, Search, Trash2 } from 'lucide-react';
import { RAJASTHAN_PAY_MATRIX, getPayLevelInfo } from '../../data/rajasthanPayMatrix';
import type { Language } from '../../types/portal';
import { exportTablePdf } from '../../utils/pdfExport';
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

function LinkCta({ href, label, onNavigatePath }: { href: string; label: string; onNavigatePath?: (p: string) => void }) {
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

interface CityHraEntry {
  city: string;
  cityHi: string;
  category: 'Y' | 'Z';
  pre50Rate: number;
  post50Rate: number;
  remarks: string;
}

const RAJASTHAN_HRA_CITIES: CityHraEntry[] = [
  { city: 'Jaipur (Municipal Corp / JDA Limit)', cityHi: 'जयपुर (नगर निगम सीमा)', category: 'Y', pre50Rate: 18, post50Rate: 20, remarks: 'Y-Class City — 20% after DA >= 50%' },
  { city: 'Jodhpur (Municipal Corp)', cityHi: 'जोधपुर (नगर निगम)', category: 'Y', pre50Rate: 18, post50Rate: 20, remarks: 'Y-Class City — 20% after DA >= 50%' },
  { city: 'Kota (Municipal Corp)', cityHi: 'कोटा (नगर निगम)', category: 'Y', pre50Rate: 18, post50Rate: 20, remarks: 'Y-Class City — 20% after DA >= 50%' },
  { city: 'Bikaner (Municipal Corp)', cityHi: 'बीकानेर (नगर निगम)', category: 'Y', pre50Rate: 18, post50Rate: 20, remarks: 'Y-Class City — 20% after DA >= 50%' },
  { city: 'Ajmer (Municipal Corp)', cityHi: 'अजमेर (नगर निगम)', category: 'Y', pre50Rate: 18, post50Rate: 20, remarks: 'Y-Class City — 20% after DA >= 50%' },
  { city: 'Udaipur', cityHi: 'उदयपुर', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class City — 10% after DA >= 50%' },
  { city: 'Alwar', cityHi: 'अलवर', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class City — 10% after DA >= 50%' },
  { city: 'Bhilwara', cityHi: 'भीलवाड़ा', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class City — 10% after DA >= 50%' },
  { city: 'Sikar', cityHi: 'सीकर', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class City — 10% after DA >= 50%' },
  { city: 'Sri Ganganagar', cityHi: 'श्रीगंगानगर', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class City — 10% after DA >= 50%' },
  { city: 'Bharatpur', cityHi: 'भरतपुर', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class City — 10% after DA >= 50%' },
  { city: 'Pali', cityHi: 'पाली', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class City — 10% after DA >= 50%' },
  { city: 'Barmer / Jaisalmer / Jalore', cityHi: 'बाड़मेर / जैसलमेर / जालौर', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class + Hard Duty / Border rules separate' },
  { city: 'Churu / Jhunjhunu / Nagaur', cityHi: 'चूरू / झुंझुनूं / नागौर', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class — 10% after DA >= 50%' },
  { city: 'All Rural Villages & Gram Panchayats', cityHi: 'समस्त ग्रामीण विद्यालय एवं ग्राम पंचायतें', category: 'Z', pre50Rate: 9, post50Rate: 10, remarks: 'Z-Class Rural — 10% after DA >= 50%' },
];

export function HraRateChecker({ lang, onBack, onNavigatePath }: ToolProps) {
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<CityHraEntry>(RAJASTHAN_HRA_CITIES[0]);
  const [payLevel, setPayLevel] = useState('L-10');
  const [basicPay, setBasicPay] = useState(41100);

  const levelInfo = useMemo(() => getPayLevelInfo(payLevel), [payLevel]);
  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return RAJASTHAN_HRA_CITIES;
    return RAJASTHAN_HRA_CITIES.filter(
      (c) => c.city.toLowerCase().includes(q) || c.cityHi.includes(q) || c.category.toLowerCase() === q
    );
  }, [query]);

  const oldMonthly = Math.round((basicPay * selectedCity.pre50Rate) / 100);
  const newMonthly = Math.round((basicPay * selectedCity.post50Rate) / 100);
  const monthlyGain = newMonthly - oldMonthly;
  const annualGain = monthlyGain * 12;

  const buildPdf = () => ({
    title: isHi ? 'राजस्थान HRA शहर श्रेणी एवं DA 50%+ संशोधित स्लैब पत्रक' : 'Rajasthan HRA City Classification & DA-Linked Slab Sheet',
    subtitle: 'Finance Dept Revised HRA Notification (9%/18% → 10%/20%) · ShalaSahayak.in',
    metaRows: [
      { label: isHi ? 'चयनित शहर / क्षेत्र' : 'Posting City / Area', value: isHi ? selectedCity.cityHi : selectedCity.city },
      { label: isHi ? 'शहर श्रेणी (HRA Class)' : 'City Class', value: `${selectedCity.category}-Class` },
      { label: isHi ? 'पे-लेवल व मूल वेतन' : 'Pay Level & Basic Pay', value: `${payLevel} · ${fmtInr(basicPay)}` },
      { label: isHi ? 'वर्तमान मासिक HRA' : 'Active Monthly HRA (DA>=50%)', value: `${fmtInr(newMonthly)} (${selectedCity.post50Rate}%)` },
    ],
    columns: [isHi ? 'HRA स्लैब अवस्था' : 'HRA Slab Stage', isHi ? 'दर (%)' : 'Rate (%)', isHi ? 'मासिक HRA' : 'Monthly HRA', isHi ? 'वार्षिक HRA' : 'Annual HRA'],
    rows: [
      [isHi ? 'पूर्व स्लैब (DA 50% से कम)' : 'Pre-50% DA Slab', `${selectedCity.pre50Rate}%`, fmtInr(oldMonthly), fmtInr(oldMonthly * 12)],
      [isHi ? 'संशोधित स्लैब (DA 50% से अधिक — सक्रिय)' : 'Revised Slab (DA >= 50% — Active)', `${selectedCity.post50Rate}%`, fmtInr(newMonthly), fmtInr(newMonthly * 12)],
      [isHi ? 'शुद्ध HRA वृद्धि अंतर' : 'Net HRA Revision Gain', `+${selectedCity.post50Rate - selectedCity.pre50Rate}%`, `+${fmtInr(monthlyGain)}`, `+${fmtInr(annualGain)}`],
    ],
    signatures: [isHi ? 'कार्मिक' : 'Employee', isHi ? 'डीडीओ / संस्थाप्रधान' : 'DDO / Principal'],
    orientation: 'portrait' as const,
    fileName: `Rajasthan-HRA-Rate-Sheet-${selectedCity.category}-Class.pdf`,
    lang,
  });

  return (
    <div className="mx-auto w-full max-w-[1140px] px-4 py-6 sm:px-7 lg:px-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold">
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'राजस्थान वित्त विभाग HRA नियम · Y-श्रेणी (20%) बनाम Z-श्रेणी (10%)' : 'Rajasthan Finance Dept HRA Rules · Y-Class (20%) vs Z-Class (10%)'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi ? 'राजस्थान HRA शहर श्रेणी एवं स्लैब चेकर (9%/10% → 18%/20%)' : 'Rajasthan HRA City Category & DA-Linked Slab Checker'}
            </h1>
          </div>
        </div>
        <button type="button" onClick={() => exportTablePdf(buildPdf())} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950">
          <FileDown className="h-3.5 w-3.5" />
          {isHi ? 'HRA पत्रक PDF' : 'Export HRA Sheet PDF'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-6">
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'जिला या शहर खोजें (जैसे Jaipur, Udaipur, Sikar)...' : 'Search Rajasthan city or district (e.g. Jaipur, Kota, Sikar)...'}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs"
            />
          </div>
          <div className="max-h-[380px] divide-y divide-[var(--border-subtle)] overflow-y-auto">
            {filteredCities.map((c) => {
              const active = c.city === selectedCity.city;
              return (
                <button
                  key={c.city}
                  type="button"
                  onClick={() => setSelectedCity(c)}
                  className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-xs transition-colors ${
                    active ? 'bg-[var(--accent-primary)]/10 font-bold text-[var(--accent-primary)]' : 'hover:bg-[var(--bg-canvas)]'
                  }`}
                >
                  <div>
                    <div className="text-[var(--text-primary)]">{isHi ? c.cityHi : c.city}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{c.remarks}</div>
                  </div>
                  <span className="shrink-0 font-mono font-bold tabular-nums">{c.category} · {c.post50Rate}%</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <Building2 className="h-4 w-4 text-[var(--accent-primary)]" />
              {isHi ? selectedCity.cityHi : selectedCity.city} — {selectedCity.category}-Class ({selectedCity.post50Rate}%)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'पे-लेवल' : 'Pay Level'}</span>
                <select
                  value={payLevel}
                  onChange={(e) => {
                    setPayLevel(e.target.value);
                    const info = getPayLevelInfo(e.target.value);
                    setBasicPay(info.cells[Math.min(6, info.cells.length - 1)]);
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold"
                >
                  {RAJASTHAN_PAY_MATRIX.map((l) => (
                    <option key={l.level} value={l.level}>{l.level}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'मूल वेतन (Basic Pay)' : 'Basic Pay (₹)'}</span>
                <select
                  value={levelInfo.cells.includes(basicPay) ? basicPay : levelInfo.cells[0]}
                  onChange={(e) => setBasicPay(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs font-semibold tabular-nums"
                >
                  {levelInfo.cells.map((c, idx) => (
                    <option key={c} value={c}>Cell {idx + 1} — ₹{c.toLocaleString('en-IN')}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="text-[11px] text-[var(--text-muted)]">Pre-50% DA ({selectedCity.pre50Rate}%)</p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums">{fmtInr(oldMonthly)}</p>
              </div>
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/[0.06] p-3">
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Active ({selectedCity.post50Rate}%)</p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-300">{fmtInr(newMonthly)}</p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="text-[11px] text-[var(--text-muted)]">{isHi ? 'वार्षिक वृद्धि' : 'Annual Gain'}</p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--accent-primary)]">+{fmtInr(annualGain)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3">
              <LinkCta href="/hra-sanction-order-maker" label={isHi ? 'HRA स्वीकृति आदेश फॉर्मेट खोलें' : 'Open HRA Sanction Order Format'} onNavigatePath={onNavigatePath} />
              <LinkCta href="/blog/rajasthan-da-arrear-60-to-63-ifms-3-bill-process" label={isHi ? 'DA 60% से 63% व वेतन गाइड पढ़ें' : 'Read DA 60% to 63% Guide'} onNavigatePath={onNavigatePath} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface UcVoucherRow {
  id: string;
  date: string;
  ppaNo: string;
  head: 'Swachhta (10%)' | 'Teaching Aids & Lab' | 'Minor Repair & Paint' | 'Sports & Stationery' | 'Electricity / Internet';
  payee: string;
  amount: number;
}

const DEFAULT_VOUCHERS: UcVoucherRow[] = [
  { id: 'v1', date: '2026-08-12', ppaNo: 'PPA/26-27/01', head: 'Swachhta (10%)', payee: 'Balaji Sanitary & Hygiene Store', amount: 6200 },
  { id: 'v2', date: '2026-09-18', ppaNo: 'PPA/26-27/02', head: 'Teaching Aids & Lab', payee: 'Rajasthan Educational Suppliers', amount: 18500 },
  { id: 'v3', date: '2026-11-04', ppaNo: 'PPA/26-27/03', head: 'Minor Repair & Paint', payee: 'Shree Hardware & Paints', amount: 14800 },
  { id: 'v4', date: '2027-01-19', ppaNo: 'PPA/26-27/04', head: 'Sports & Stationery', payee: 'Jaipur Pustak Bhandar', amount: 8500 },
];

function getCsgEntitlement(enrollment: number): number {
  if (enrollment <= 30) return 10000;
  if (enrollment <= 100) return 25000;
  if (enrollment <= 250) return 50000;
  if (enrollment <= 1000) return 75000;
  return 100000;
}

export function SamagraShikshaUcMaker({ lang, onBack, onNavigatePath }: ToolProps) {
  const isHi = lang === 'hi';
  const [schoolName, setSchoolName] = useState('Govt. Senior Secondary School, Block Bassi');
  const [udiseCode, setUdiseCode] = useState('08120301802');
  const [session, setSession] = useState('2026-27');
  const [enrollment, setEnrollment] = useState(210);
  const [sanctionLetterNo, setSanctionLetterNo] = useState('SamSa/CSG/2026-27/412');
  const [vouchers, setVouchers] = useState<UcVoucherRow[]>(DEFAULT_VOUCHERS);

  const grantAmount = useMemo(() => getCsgEntitlement(enrollment), [enrollment]);
  const minSwachhta = Math.round(grantAmount * 0.1);

  const summary = useMemo(() => {
    const totalSpent = vouchers.reduce((s, v) => s + Math.max(0, Number(v.amount) || 0), 0);
    const swachhtaSpent = vouchers.filter((v) => v.head === 'Swachhta (10%)').reduce((s, v) => s + Math.max(0, Number(v.amount) || 0), 0);
    const balance = grantAmount - totalSpent;
    const utilPct = grantAmount > 0 ? Math.round((totalSpent / grantAmount) * 1000) / 10 : 0;
    return { totalSpent, swachhtaSpent, swachhtaOk: swachhtaSpent >= minSwachhta, balance, utilPct };
  }, [grantAmount, minSwachhta, vouchers]);

  const addVoucher = () => {
    setVouchers((prev) => [
      ...prev,
      { id: `v-${Date.now()}`, date: '2027-02-10', ppaNo: `PPA/26-27/0${prev.length + 1}`, head: 'Sports & Stationery', payee: 'Local Vendor / Firm', amount: 2000 },
    ]);
  };

  const updateVoucher = (id: string, patch: Partial<UcVoucherRow>) => {
    setVouchers((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  };

  const buildUcPdf = () => ({
    title: isHi ? 'समग्र शिक्षा कम्पोजिट स्कूल ग्रांट उपयोगिता प्रमाण-पत्र (GFR-12A UC)' : 'Samagra Shiksha Composite School Grant Utilization Certificate (GFR-12A)',
    subtitle: `${schoolName} · UDISE+ ${udiseCode} · Session ${session} · PFMS / SNA`,
    metaRows: [
      { label: isHi ? 'स्वीकृति पत्र क्रमांक' : 'Sanction Letter No.', value: sanctionLetterNo },
      { label: isHi ? 'नामांकन (Enrollment)' : 'School Enrollment', value: `${enrollment} Students` },
      { label: isHi ? 'स्वीकृत अनुदान (CSG)' : 'Sanctioned Grant (CSG)', value: fmtInr(grantAmount) },
      { label: isHi ? 'कुल व्यय (PFMS/SNA)' : 'Total Expenditure', value: `${fmtInr(summary.totalSpent)} (${summary.utilPct}%)` },
      { label: isHi ? 'स्वच्छता व्यय (न्यूनतम 10%)' : 'Swachhta Action Plan (>=10%)', value: `${fmtInr(summary.swachhtaSpent)} (Req: ${fmtInr(minSwachhta)})` },
      { label: isHi ? 'अव्ययित शेष राशि' : 'Unspent Balance', value: fmtInr(summary.balance) },
    ],
    columns: [
      isHi ? 'दिनांक' : 'Date',
      isHi ? 'PFMS PPA / वाउचर नं.' : 'PFMS PPA / Voucher',
      isHi ? 'व्यय मद (Head)' : 'Expenditure Head',
      isHi ? 'फर्म / भुगतानकर्ता' : 'Payee / Vendor',
      isHi ? 'राशि (₹)' : 'Amount (₹)',
    ],
    rows: vouchers.map((v) => [v.date, v.ppaNo, v.head, v.payee, fmtInr(v.amount)]),
    summaryRow: ['Total', `${vouchers.length} Vouchers`, `Unspent: ${fmtInr(summary.balance)}`, 'Certified Expenditure', fmtInr(summary.totalSpent)],
    notes: [
      `Certified that out of ${fmtInr(grantAmount)} sanctioned under Samagra Shiksha Composite School Grant for FY ${session}, a sum of ${fmtInr(summary.totalSpent)} has been utilized strictly for approved purposes as per SDMC/SMC resolution and PFMS/SNA norms.`,
    ],
    signatures: [isHi ? 'अध्यक्ष SDMC / SMC' : 'President SDMC / SMC', isHi ? 'संस्थाप्रधान / PEEO (सील)' : 'Principal / Headmaster (Seal)', isHi ? 'सत्यापनकर्ता (CBEO)' : 'Verified By CBEO'],
    orientation: 'landscape' as const,
    fileName: `Samagra-Shiksha-UC-GFR12A-${session}.pdf`,
    lang,
  });

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-7 lg:px-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold">
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'समग्र शिक्षा राजस्थान · PFMS / SNA कैशबुक एवं GFR-12A उपयोगिता प्रमाण-पत्र' : 'Samagra Shiksha Rajasthan · PFMS / SNA Cashbook & GFR-12A UC Maker'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi ? 'समग्र शिक्षा कम्पोजिट ग्रांट एवं SNA UC रजिस्टर मेकर' : 'Samagra Shiksha Composite Grant & PFMS/SNA UC Maker'}
            </h1>
          </div>
        </div>
        <button type="button" onClick={() => exportTablePdf(buildUcPdf())} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950">
          <FileDown className="h-3.5 w-3.5" />
          {isHi ? 'GFR-12A UC व कैशबुक PDF' : 'Export GFR-12A UC PDF'}
        </button>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">{isHi ? 'नामांकन आधारित CSG स्लैब' : 'Eligible CSG Grant'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">{fmtInr(grantAmount)}</p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{enrollment} students slab</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">{isHi ? 'कुल PFMS/SNA व्यय' : 'Total SNA Expenditure'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">{fmtInr(summary.totalSpent)}</p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{summary.utilPct}% utilized</p>
        </div>
        <div className={`rounded-xl border p-4 ${summary.swachhtaOk ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'border-amber-500/40 bg-amber-500/[0.06]'}`}>
          <p className="text-xs font-semibold text-[var(--text-muted)]">{isHi ? 'स्वच्छता एक्शन प्लान (10%)' : 'Swachhta Earmark (>=10%)'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">{fmtInr(summary.swachhtaSpent)}</p>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)]">
            <CheckCircle2 className="h-3 w-3" />
            {isHi ? 'न्यूनतम:' : 'Min req:'} {fmtInr(minSwachhta)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">{isHi ? 'अव्ययित शेष (Unspent)' : 'Unspent Balance'}</p>
          <p className={`mt-1 font-mono text-2xl font-bold tabular-nums ${summary.balance < 0 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-300'}`}>{fmtInr(summary.balance)}</p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{summary.balance < 0 ? 'Exceeds sanctioned grant!' : 'Within SNA limit'}</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="block text-xs lg:col-span-2">
          <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'विद्यालय का नाम' : 'School Name'}</span>
          <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs" />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">UDISE+ Code</span>
          <input type="text" value={udiseCode} onChange={(e) => setUdiseCode(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs" />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'कुल नामांकन' : 'Enrollment'}</span>
          <input type="number" min={1} max={5000} value={enrollment} onChange={(e) => setEnrollment(Math.max(1, Number(e.target.value) || 1))} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs font-bold tabular-nums" />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'स्वीकृति क्रमांक' : 'Sanction Ref'}</span>
          <input type="text" value={sanctionLetterNo} onChange={(e) => setSanctionLetterNo(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs" />
        </label>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">{isHi ? 'PFMS / SNA वाउचर व्यय पंजिका (Cashbook)' : 'PFMS / SNA Voucher Expenditure Register'}</h2>
          <div className="flex items-center gap-2">
            <input type="text" value={session} onChange={(e) => setSession(e.target.value)} className="h-8 w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs" />
            <button type="button" onClick={addVoucher} className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-3 text-xs font-bold text-[var(--accent-primary)]">
              <Plus className="h-3.5 w-3.5" />
              {isHi ? 'वाउचर जोड़ें' : 'Add Voucher'}
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-2 pr-2">Date</th>
                <th className="py-2 pr-2">PFMS PPA No.</th>
                <th className="py-2 pr-2">Grant Head</th>
                <th className="py-2 pr-2">Vendor / Payee</th>
                <th className="py-2 pr-2 text-right">Amount (₹)</th>
                <th className="w-8 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {vouchers.map((v) => (
                <tr key={v.id}>
                  <td className="py-2 pr-2"><input type="date" value={v.date} onChange={(e) => updateVoucher(v.id, { date: e.target.value })} className="h-8 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs" /></td>
                  <td className="py-2 pr-2"><input type="text" value={v.ppaNo} onChange={(e) => updateVoucher(v.id, { ppaNo: e.target.value })} className="h-8 w-32 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs" /></td>
                  <td className="py-2 pr-2">
                    <select value={v.head} onChange={(e) => updateVoucher(v.id, { head: e.target.value as UcVoucherRow['head'] })} className="h-8 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs">
                      <option value="Swachhta (10%)">Swachhta (10%)</option>
                      <option value="Teaching Aids & Lab">Teaching Aids & Lab</option>
                      <option value="Minor Repair & Paint">Minor Repair & Paint</option>
                      <option value="Sports & Stationery">Sports & Stationery</option>
                      <option value="Electricity / Internet">Electricity / Internet</option>
                    </select>
                  </td>
                  <td className="py-2 pr-2"><input type="text" value={v.payee} onChange={(e) => updateVoucher(v.id, { payee: e.target.value })} className="h-8 w-full min-w-[180px] rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="py-2 pr-2 text-right"><input type="number" min={0} step={100} value={v.amount} onChange={(e) => updateVoucher(v.id, { amount: Math.max(0, Number(e.target.value) || 0) })} className="h-8 w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono text-xs font-bold tabular-nums" /></td>
                  <td className="py-2 text-right">
                    <button type="button" onClick={() => setVouchers((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== v.id) : prev))} className="p-1 text-[var(--text-muted)] hover:text-rose-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3">
          <LinkCta href="/ddo-budget-allotment-tracker" label={isHi ? 'DDO बजट व SNA ट्रैकर खोलें' : 'Open DDO Budget & SNA Tracker'} onNavigatePath={onNavigatePath} />
          <LinkCta href="/blog/pm-poshan-mdm-rajasthan-cooking-cost-2026-register-guide" label={isHi ? 'PM POSHAN MDM व स्कूल ग्रांट गाइड' : 'Read MDM & School Grant Guide'} onNavigatePath={onNavigatePath} />
        </div>
      </div>
    </div>
  );
}
