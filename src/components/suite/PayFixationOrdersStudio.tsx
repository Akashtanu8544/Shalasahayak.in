import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  Scale,
  TrendingUp,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useSchoolData } from '../../context/SchoolDataContext';
import {
  GIS_GPA_SLABS,
  GPF_SLABS,
  HRA_CITY_SLABS,
  RAJASTHAN_PAY_MATRIX,
  RGHS_SLABS,
  SI_SLABS,
  calculateDaArrear,
  calculateMacpFixation,
  getGpfMinimumSlab,
  getPayLevelInfo,
  getRghsSlab,
  getSiStandardSlab,
} from '../../data/rajasthanPayMatrix';
import type { Language } from '../../types/portal';
import { exportTablePdf } from '../../utils/pdfExport';
import {
  exportFormattedPayFixationSheetPdf,
  exportFormattedSalarySlipPdf,
} from '../../utils/salaryAndFixationPdf';

interface PayFixationOrdersStudioProps {
  preset: string;
  lang: Language;
}

function formatInr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

function downloadWordTemplate(fileName: string, title: string, htmlBody: string) {
  const fullHtml = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="en"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:'Noto Sans Devanagari',Calibri,Arial,sans-serif;font-size:11pt;color:#0f172a;line-height:1.55;margin:28px;}h1,h2,h3{color:#0b4139;margin:6px 0;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #94a3b8;padding:6px 8px;text-align:left;font-size:10pt;}th{background:#f1f5f9;font-weight:700;}</style></head><body>${htmlBody}</body></html>`;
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

export function PayFixationOrdersStudio({ preset, lang }: PayFixationOrdersStudioProps) {
  const { employees, schoolProfile } = useSchoolData();

  const [empName, setEmpName] = useState('');
  const [empId, setEmpId] = useState('');
  const [empPost, setEmpPost] = useState('Teacher Grade III');
  const [schoolName, setSchoolName] = useState(
    schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan'
  );
  const [orderNo, setOrderNo] = useState('ESTT/ORDER/2026-27/215');
  const [effectiveDate, setEffectiveDate] = useState('2026-07-01');

  // Probation & MACP states
  const [currentLevel, setCurrentLevel] = useState('L-10');
  const [currentBasic, setCurrentBasic] = useState(42800);
  const [upgradedLevel, setUpgradedLevel] = useState('L-11');
  const [macpScheme, setMacpScheme] = useState<'9-18-27' | '10-20-30'>('9-18-27');
  const [macpMilestone, setMacpMilestone] = useState('9 Years (1st MACP)');
  const [joiningDate, setJoiningDate] = useState('2024-07-01');
  const [eolBeyond30Days, setEolBeyond30Days] = useState(0);

  // Orders states (HRA, PL Surrender, Superannuation)
  const [hraCity, setHraCity] = useState<'Y' | 'Z'>('Y');
  const [useHistoricalHra, setUseHistoricalHra] = useState(false);
  const [daRate, setDaRate] = useState(63);
  const [dob, setDob] = useState('1966-08-15');
  const [chargeHandoverTo, setChargeHandoverTo] = useState('Senior-most Lecturer / Vice Principal');

  const handlePickEmployee = (id: string) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    setEmpName(emp.name);
    setEmpId(emp.empId);
    setEmpPost(emp.post);
    if (emp.payLevel) setCurrentLevel(emp.payLevel);
    const parsedBasic = Number(emp.basicPay.replace(/[^0-9.]/g, ''));
    if (parsedBasic > 0) setCurrentBasic(parsedBasic);
    if (emp.joiningDate) setJoiningDate(emp.joiningDate);
    if (emp.dob) setDob(emp.dob);
    if (emp.school) setSchoolName(emp.school);
  };

  const currentLevelInfo = useMemo(() => getPayLevelInfo(currentLevel), [currentLevel]);

  // Confirmation date (+2 years + EOL beyond 30 days)
  const probationConfirmation = useMemo(() => {
    const base = new Date(joiningDate || '2024-07-01');
    const confirmDate = new Date(base.getTime());
    confirmDate.setFullYear(confirmDate.getFullYear() + 2);
    if (eolBeyond30Days > 0) {
      confirmDate.setDate(confirmDate.getDate() + eolBeyond30Days);
    }
    const cell1 = currentLevelInfo.cells[0];
    const daAmt = Math.round((cell1 * daRate) / 100);
    const hraPct = hraCity === 'Y' ? 20 : 10;
    const hraAmt = Math.round((cell1 * hraPct) / 100);
    const grossPostConfirm = cell1 + daAmt + hraAmt;
    return {
      confirmDateISO: Number.isNaN(confirmDate.getTime())
        ? '2026-07-01'
        : confirmDate.toISOString().slice(0, 10),
      fixedRemuneration: currentLevelInfo.probationFixedPay,
      cell1,
      daAmt,
      hraAmt,
      grossPostConfirm,
      monthlyGrossJump: grossPostConfirm - currentLevelInfo.probationFixedPay,
    };
  }, [joiningDate, eolBeyond30Days, currentLevelInfo, daRate, hraCity]);

  // MACP / ACP Calculation
  const macpResult = useMemo(
    () => calculateMacpFixation(currentLevel, currentBasic, upgradedLevel),
    [currentLevel, currentBasic, upgradedLevel]
  );

  // Retirement Date Calculation (RSR Rule 56: Age 60 month-end; 1st day born retires previous month-end)
  const retirementInfo = useMemo(() => {
    const d = new Date(dob || '1966-08-15');
    if (Number.isNaN(d.getTime())) return { retireDateISO: '2026-08-31', ruleNote: '' };
    const day = d.getDate();
    const retireYear = d.getFullYear() + 60;
    const retireMonth = d.getMonth();
    const finalDate =
      day === 1 ? new Date(retireYear, retireMonth, 0) : new Date(retireYear, retireMonth + 1, 0);
    return {
      retireDateISO: `${finalDate.getFullYear()}-${String(finalDate.getMonth() + 1).padStart(2, '0')}-${String(finalDate.getDate()).padStart(2, '0')}`,
      ruleNote:
        day === 1
          ? lang === 'hi'
            ? '1 तारीख को जन्म होने के कारण पूर्व माह के अंतिम दिन सेवानिवृत्ति (RSR नियम 56)'
            : 'Born on 1st of month → retires on last day of preceding month (RSR Rule 56)'
          : lang === 'hi'
            ? '60 वर्ष पूर्ण होने के माह के अंतिम दिन सेवानिवृत्ति (RSR नियम 56)'
            : 'Retires on last day of month of attaining age 60 (RSR Rule 56)',
    };
  }, [dob, lang]);

  const renderStaffPicker = () => (
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-2 lg:grid-cols-4">
      {employees.length > 0 && (
        <label className="block sm:col-span-2 lg:col-span-4">
          <span className="text-[11px] font-semibold text-[var(--accent-primary)]">
            {lang === 'hi' ? 'लोकल डेटाबेस से कार्मिक चुनें' : 'Auto-Fill from Local Data Hub'}
          </span>
          <select
            onChange={(e) => handlePickEmployee(e.target.value)}
            defaultValue=""
            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
          >
            <option value="">{lang === 'hi' ? '— कार्मिक चुनें —' : '— Select Employee —'}</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} {e.empId ? `(${e.empId})` : ''}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="block">
        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{lang === 'hi' ? 'कार्मिक नाम' : 'Employee Name'}</span>
        <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="e.g. Suresh Verma" className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs" />
      </label>
      <label className="block">
        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{lang === 'hi' ? 'एम्प्लॉई आईडी' : 'Employee ID'}</span>
        <input type="text" value={empId} onChange={(e) => setEmpId(e.target.value)} placeholder="RJJP2016..." className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
      </label>
      <label className="block">
        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{lang === 'hi' ? 'पदनाम' : 'Designation'}</span>
        <input type="text" value={empPost} onChange={(e) => setEmpPost(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs" />
      </label>
      <label className="block">
        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{lang === 'hi' ? 'विद्यालय / कार्यालय' : 'School / Office'}</span>
        <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs" />
      </label>
    </div>
  );

  // =========================================================================
  // SECTION 02: 1. Probation Confirmation & Cell-1 Fitting
  // =========================================================================
  if (preset === 'probation-fixation') {
    return (
      <div className="space-y-5">
        {renderStaffPicker()}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'पद का पे-लेवल (L-1 से L-24)' : 'Post Pay Level (L-1 to L-24)'}
            </span>
            <select value={currentLevel} onChange={(e) => setCurrentLevel(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs">
              {RAJASTHAN_PAY_MATRIX.map((l) => (
                <option key={l.level} value={l.level}>{l.label[lang]}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'प्रथम कार्यग्रहण तिथि' : 'First Joining Date'}
            </span>
            <input type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? '30 दिन से अधिक EOL (दिन)' : 'EOL Beyond 30 Days'}
            </span>
            <input type="number" min={0} value={eolBeyond30Days} onChange={(e) => setEolBeyond30Days(Math.max(0, Number(e.target.value) || 0))} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'शहर श्रेणी (HRA)' : 'HRA Category'}
            </span>
            <select value={hraCity} onChange={(e) => setHraCity(e.target.value as 'Y' | 'Z')} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs">
              <option value="Z">Z-Category (10% HRA)</option>
              <option value="Y">Y-Category (20% HRA)</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">{lang === 'hi' ? 'परिवीक्षा नियत वेतन' : 'Probation Fixed Pay'}</p>
            <p className="mt-1 font-mono-tabular text-lg font-bold">{formatInr(probationConfirmation.fixedRemuneration)}</p>
          </div>
          <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
            <p className="text-[11px] font-semibold text-[var(--accent-primary)]">{lang === 'hi' ? `स्थायीकरण सेल-1 (${currentLevel})` : `Confirmation Cell-1 (${currentLevel})`}</p>
            <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[var(--accent-primary)]">{formatInr(probationConfirmation.cell1)}</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">{lang === 'hi' ? 'स्थायीकरण तिथि' : 'Confirmation Date'}</p>
            <p className="mt-1 font-mono-tabular text-lg font-bold">{probationConfirmation.confirmDateISO}</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">{lang === 'hi' ? `सकल वेतन (DA ${daRate}% + HRA)` : `Post-Confirm Gross (DA ${daRate}%)`}</p>
            <p className="mt-1 font-mono-tabular text-lg font-bold text-emerald-700 dark:text-emerald-300">
              {formatInr(probationConfirmation.grossPostConfirm)}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">+{formatInr(probationConfirmation.monthlyGrossJump)}/mo jump</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              exportFormattedPayFixationSheetPdf(
                {
                  schoolName,
                  orderNo,
                  empName,
                  empId,
                  designation: empPost,
                  doj: joiningDate,
                  fixationReasonLabel:
                    lang === 'hi'
                      ? 'परिवीक्षा पूर्ण स्थायीकरण (2 वर्ष · Cell-1)'
                      : 'Probation Confirmation & Cell-1 Fitting (2 Years)',
                  effectiveDate: probationConfirmation.confirmDateISO,
                  nextIncrementDate: lang === 'hi' ? '01 जुलाई (RSR नियमानुसार)' : '01 July (per Rajasthan Service Rules)',
                  oldLevel: currentLevel,
                  oldBasic: probationConfirmation.fixedRemuneration,
                  oldDaPercent: 0,
                  oldHraPercent: 0,
                  isProbationOld: true,
                  newLevel: currentLevel,
                  newCell: 1,
                  newBasic: probationConfirmation.cell1,
                  newDaPercent: daRate,
                  newHraPercent: hraCity === 'Y' ? 20 : 10,
                },
                lang
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'फॉर्मेटेड स्थिरीकरण शीट PDF' : 'Formatted Pay Fixation Sheet PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const basic = probationConfirmation.cell1;
              const hraPct = hraCity === 'Y' ? 20 : 10;
              const gpf = getGpfMinimumSlab(basic);
              const si = getSiStandardSlab(basic);
              const rghs = getRghsSlab(basic);
              exportFormattedSalarySlipPdf(
                {
                  schoolName,
                  empName,
                  empId,
                  designation: empPost,
                  payLevel: currentLevel,
                  payCell: 1,
                  salaryMonth: `${lang === 'hi' ? 'स्थायीकरण वेतन पर्ची' : 'Post-Confirmation Slip'} (${probationConfirmation.confirmDateISO.slice(0, 7)})`,
                  hraCategoryLabel: hraCity === 'Y' ? 'Y-Class City' : 'Z-Class / Other',
                  basicPay: basic,
                  daPercent: daRate,
                  daAmount: probationConfirmation.daAmt,
                  hraPercent: hraPct,
                  hraAmount: probationConfirmation.hraAmt,
                  grossPay: probationConfirmation.grossPostConfirm,
                  gpfDeduction: gpf,
                  siDeduction: si,
                  rghsDeduction: rghs,
                  totalDeductions: gpf + si + rghs,
                  netPay: Math.max(0, probationConfirmation.grossPostConfirm - (gpf + si + rghs)),
                },
                lang
              );
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{lang === 'hi' ? 'स्थायीकरण सैलरी स्लिप PDF' : 'Confirmed Salary Slip PDF'}</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SECTION 02: 2. MACP / ACP (9/18/27 & 10/20/30 Yrs) Calculator
  // =========================================================================
  if (preset === 'macp-calculator') {
    return (
      <div className="space-y-5">
        {renderStaffPicker()}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'MACP योजना श्रेणी' : 'MACP / ACP Cadre Rule'}
            </span>
            <select
              value={macpScheme}
              onChange={(e) => {
                const v = e.target.value as '9-18-27' | '10-20-30';
                setMacpScheme(v);
                setMacpMilestone(v === '9-18-27' ? '9 Years (1st MACP)' : '10 Years (1st State Service ACP)');
              }}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
            >
              <option value="9-18-27">9 / 18 / 27 Yrs (Subordinate / Teacher)</option>
              <option value="10-20-30">10 / 20 / 30 Yrs (State Service)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'उन्नयन चरण (Milestone)' : 'Milestone'}
            </span>
            <select value={macpMilestone} onChange={(e) => setMacpMilestone(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs">
              {macpScheme === '9-18-27' ? (
                <>
                  <option>9 Years (1st MACP)</option>
                  <option>18 Years (2nd MACP)</option>
                  <option>27 Years (3rd MACP)</option>
                </>
              ) : (
                <>
                  <option>10 Years (1st State Service ACP)</option>
                  <option>20 Years (2nd State Service ACP)</option>
                  <option>30 Years (3rd State Service ACP)</option>
                </>
              )}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'वर्तमान पे-लेवल' : 'Existing Pay Level'}
            </span>
            <select
              value={currentLevel}
              onChange={(e) => {
                setCurrentLevel(e.target.value);
                const info = getPayLevelInfo(e.target.value);
                setCurrentBasic(info.cells[Math.min(8, info.cells.length - 1)]);
                const nextNum = Math.min(24, info.levelNumber + 1);
                setUpgradedLevel(`L-${nextNum}`);
              }}
              className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
            >
              {RAJASTHAN_PAY_MATRIX.map((l) => (
                <option key={l.level} value={l.level}>{l.level} (Entry {l.cells[0].toLocaleString('en-IN')})</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'वर्तमान मूल वेतन (Cell)' : 'Current Basic Pay (₹)'}
            </span>
            <select value={currentBasic} onChange={(e) => setCurrentBasic(Number(e.target.value))} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs">
              {currentLevelInfo.cells.slice(0, 30).map((c, idx) => (
                <option key={c} value={c}>Cell-{idx + 1}: ₹{c.toLocaleString('en-IN')}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'उन्नत पे-लेवल (Upgraded)' : 'Upgraded Pay Level'}
            </span>
            <select value={upgradedLevel} onChange={(e) => setUpgradedLevel(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--accent-primary)]">
              {RAJASTHAN_PAY_MATRIX.map((l) => (
                <option key={l.level} value={l.level}>{l.level} (Entry {l.cells[0].toLocaleString('en-IN')})</option>
              ))}
            </select>
          </label>
        </div>

        {/* Visual 3-Step Rajasthan MACP Fixation Result */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {lang === 'hi' ? 'चरण 1 · वर्तमान स्थिति' : 'Step 1 · Existing Pay'}
            </span>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-[var(--text-primary)]">
              {formatInr(currentBasic)}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {currentLevel} · Cell-{macpResult.currentCell}
            </p>
          </div>
          <div className="rounded-xl border border-amber-300/70 bg-amber-50/50 p-4 dark:border-amber-800/60 dark:bg-amber-950/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {lang === 'hi' ? 'चरण 2 · 1 नोशनल वृद्धि (नीचे 1 सेल)' : 'Step 2 · +1 Vertical Notional Cell'}
            </span>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-[var(--text-primary)]">
              {formatInr(macpResult.notionalBasic)}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              {currentLevel} · Cell-{macpResult.notionalCell}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              {lang === 'hi' ? `चरण 3 · ${upgradedLevel} में निर्धारित वेतन` : `Step 3 · Fixed Pay in ${upgradedLevel}`}
            </span>
            <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[var(--accent-primary)]">
              {formatInr(macpResult.fixedBasic)}
            </p>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              {upgradedLevel} · Cell-{macpResult.fixedCell} (+{formatInr(macpResult.monthlyBasicGain)} Basic/mo)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              const hraPct = hraCity === 'Y' ? 20 : 10;
              exportFormattedPayFixationSheetPdf(
                {
                  schoolName,
                  orderNo,
                  empName,
                  empId,
                  designation: empPost,
                  fixationReasonLabel: `MACP / ACP — ${macpMilestone}`,
                  effectiveDate,
                  nextIncrementDate: lang === 'hi' ? '01 जुलाई (RSR नियमानुसार)' : '01 July (per Rajasthan Service Rules)',
                  oldLevel: currentLevel,
                  oldCell: macpResult.currentCell,
                  oldBasic: currentBasic,
                  oldDaPercent: daRate,
                  oldHraPercent: hraPct,
                  notionalBasic: macpResult.notionalBasic,
                  notionalCell: macpResult.notionalCell,
                  newLevel: upgradedLevel,
                  newCell: macpResult.fixedCell,
                  newBasic: macpResult.fixedBasic,
                  newDaPercent: daRate,
                  newHraPercent: hraPct,
                },
                lang
              );
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'फॉर्मेटेड MACP स्थिरीकरण शीट PDF' : 'Formatted MACP Fixation Sheet PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const basic = macpResult.fixedBasic;
              const hraPct = hraCity === 'Y' ? 20 : 10;
              const daAmt = Math.round((basic * daRate) / 100);
              const hraAmt = Math.round((basic * hraPct) / 100);
              const gross = basic + daAmt + hraAmt;
              const gpf = getGpfMinimumSlab(basic);
              const si = getSiStandardSlab(basic);
              const rghs = getRghsSlab(basic);
              exportFormattedSalarySlipPdf(
                {
                  schoolName,
                  empName,
                  empId,
                  designation: empPost,
                  payLevel: upgradedLevel,
                  payCell: macpResult.fixedCell,
                  salaryMonth: `${lang === 'hi' ? 'संशोधित वेतन पर्ची (MACP)' : 'Revised Salary Slip (MACP)'} · ${effectiveDate.slice(0, 7)}`,
                  hraCategoryLabel: hraCity === 'Y' ? 'Y-Class City' : 'Z-Class / Other',
                  basicPay: basic,
                  daPercent: daRate,
                  daAmount: daAmt,
                  hraPercent: hraPct,
                  hraAmount: hraAmt,
                  grossPay: gross,
                  gpfDeduction: gpf,
                  siDeduction: si,
                  rghsDeduction: rghs,
                  totalDeductions: gpf + si + rghs,
                  netPay: Math.max(0, gross - (gpf + si + rghs)),
                },
                lang
              );
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{lang === 'hi' ? 'संशोधित सैलरी स्लिप PDF' : 'Revised Salary Slip PDF'}</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SECTION 04: Government Office Orders (HRA, 15-Day PL Surrender, Superannuation)
  // =========================================================================
  if (preset === 'hra-order' || preset === 'pl-order' || preset === 'retirement-order') {
    const selectedHraSlab = HRA_CITY_SLABS.find((h) => h.id === hraCity) ?? HRA_CITY_SLABS[0];
    const activeHraPct = useHistoricalHra ? selectedHraSlab.historicalRate : selectedHraSlab.currentRate;
    const hraMonthlyAmt = Math.round((currentBasic * activeHraPct) / 100);
    const plBasicHalf = Math.round((currentBasic / 30) * 15);
    const plDaHalf = Math.round((plBasicHalf * daRate) / 100);
    const plEncashTotal = plBasicHalf + plDaHalf;

    const exportOrderPdf = () => {
      if (preset === 'hra-order') {
        exportTablePdf({
          lang,
          title: lang === 'hi' ? 'कार्यालय आदेश — मकान किराया भत्ता (HRA) स्वीकृति' : 'OFFICE ORDER — House Rent Allowance (HRA) Sanction',
          subtitle: `${schoolName} | Order No.: ${orderNo} | Effective: ${effectiveDate}`,
          columns: lang === 'hi' ? ['विवरण', 'स्वीकृत मान'] : ['Particulars', 'Sanctioned Details'],
          rows: [
            [lang === 'hi' ? 'कार्मिक का नाम व पद' : 'Employee Name & Post', `${empName || '____________'} (${empPost})`],
            [lang === 'hi' ? 'एम्प्लॉई आईडी व पे-लेवल' : 'Employee ID & Pay Level', `${empId || 'RJ________'} / ${currentLevel}`],
            [lang === 'hi' ? 'मूल वेतन' : 'Basic Pay', formatInr(currentBasic)],
            [lang === 'hi' ? 'शहर वर्गीकरण' : 'City Classification', selectedHraSlab.name[lang]],
            [lang === 'hi' ? 'स्वीकृत HRA दर व मासिक राशि' : 'Sanctioned HRA Rate & Monthly Amount', `${activeHraPct}% (${formatInr(hraMonthlyAmt)} / month)`],
          ],
          signatures: [lang === 'hi' ? 'पीईईओ / प्रधानाचार्य (DDO)' : 'PEEO / Principal (DDO)'],
          fileName: 'hra-sanction-office-order.pdf',
        });
      } else if (preset === 'pl-order') {
        exportTablePdf({
          lang,
          title: lang === 'hi' ? 'कार्यालय आदेश — 15 दिवस पीएल समर्पण स्वीकृति' : 'OFFICE ORDER — 15-Day Privilege Leave (PL) Surrender Sanction',
          subtitle: `${schoolName} | Order No.: ${orderNo} | Date: ${effectiveDate}`,
          columns: lang === 'hi' ? ['विवरण', 'राशि / विवरण'] : ['Particulars', 'Amount / Details'],
          rows: [
            [lang === 'hi' ? 'कार्मिक नाम व आईडी' : 'Employee Name & ID', `${empName || '____________'} (${empId || 'RJ________'})`],
            [lang === 'hi' ? 'पद व पे-लेवल' : 'Designation & Level', `${empPost} (${currentLevel})`],
            [lang === 'hi' ? 'मूल वेतन (Basic Pay)' : 'Basic Pay', formatInr(currentBasic)],
            [lang === 'hi' ? '15 दिवस मूल वेतन भाग' : '15-Day Basic Component', formatInr(plBasicHalf)],
            [lang === 'hi' ? `15 दिवस DA (${daRate}%)` : `15-Day DA (${daRate}%)`, formatInr(plDaHalf)],
            [lang === 'hi' ? 'कुल स्वीकृत समर्पण नकदीकरण राशि' : 'Total PL Surrender Encashment', formatInr(plEncashTotal)],
          ],
          signatures: [lang === 'hi' ? 'सेवा पुस्तिका प्रभारी' : 'Service Book Clerk', lang === 'hi' ? 'पीईईओ / प्रधानाचार्य (DDO)' : 'PEEO / Principal (DDO)'],
          fileName: '15-day-pl-surrender-order.pdf',
        });
      } else {
        exportTablePdf({
          lang,
          title: lang === 'hi' ? 'कार्यालय आदेश — अधिवार्षिकी सेवानिवृत्ति एवं कार्यमुक्ति आदेश' : 'OFFICE ORDER — Superannuation, Retirement & Relieving Order',
          subtitle: `${schoolName} | Order No.: ${orderNo} | Relieving Date: ${retirementInfo.retireDateISO}`,
          columns: lang === 'hi' ? ['सेवा विवरण', 'मान'] : ['Service Particulars', 'Details'],
          rows: [
            [lang === 'hi' ? 'कार्मिक का नाम व आईडी' : 'Employee Name & ID', `${empName || '____________'} (${empId || 'RJ________'})`],
            [lang === 'hi' ? 'पदनाम व पे-लेवल' : 'Designation & Level', `${empPost} (${currentLevel} · ${formatInr(currentBasic)})`],
            [lang === 'hi' ? 'जन्म तिथि (DOB)' : 'Date of Birth', dob],
            [lang === 'hi' ? 'प्रथम नियुक्ति तिथि' : 'First Appointment Date', joiningDate],
            [lang === 'hi' ? 'सेवानिवृत्ति / कार्यमुक्ति तिथि (मध्याह्न पश्चात)' : 'Superannuation / Relieving Date (AN)', retirementInfo.retireDateISO],
            [lang === 'hi' ? 'प्रभार हस्तांतरण (Charge Handover)' : 'Charge Handed Over To', chargeHandoverTo],
            [lang === 'hi' ? 'अदेय प्रमाण-पत्र (No-Dues)' : 'No-Dues Clearance', lang === 'hi' ? 'पुस्तकालय, भण्डार, लेखा व विभागीय बकाया शून्य प्रमाणित।' : 'Certified NIL dues across Library, Store, Accounts & Vigilance.'],
          ],
          notes: [retirementInfo.ruleNote],
          signatures: [lang === 'hi' ? 'सेवानिवृत्त कार्मिक हस्ताक्षर' : 'Retiring Employee', lang === 'hi' ? 'पीईईओ / प्रधानाचार्य (DDO)' : 'PEEO / Principal (DDO)'],
          fileName: 'superannuation-retirement-relieving-order.pdf',
        });
      }
    };

    return (
      <div className="space-y-5">
        {renderStaffPicker()}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Order No.</span>
            <input type="text" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Pay Level</span>
            <select value={currentLevel} onChange={(e) => { setCurrentLevel(e.target.value); setCurrentBasic(getPayLevelInfo(e.target.value).cells[0]); }} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs">
              {RAJASTHAN_PAY_MATRIX.map((l) => <option key={l.level} value={l.level}>{l.level}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Basic Pay (₹)</span>
            <input type="number" value={currentBasic} onChange={(e) => setCurrentBasic(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
          </label>

          {preset === 'hra-order' && (
            <label className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">City Category</span>
              <select value={hraCity} onChange={(e) => setHraCity(e.target.value as 'Y' | 'Z')} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs">
                <option value="Y">Y-City (Jaipur/Jodhpur/Kota/Bikaner/Ajmer)</option>
                <option value="Z">Z-Category (Rest of Rajasthan)</option>
              </select>
            </label>
          )}
          {preset === 'pl-order' && (
            <label className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Active DA %</span>
              <input type="number" value={daRate} onChange={(e) => setDaRate(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
            </label>
          )}
          {preset === 'retirement-order' && (
            <label className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Date of Birth (DOB)</span>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
            </label>
          )}
        </div>

        {preset === 'hra-order' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
            <div>
              <p className="text-xs font-bold text-[var(--accent-primary)]">{selectedHraSlab.name[lang]}</p>
              <p className="mt-0.5 font-mono-tabular text-xl font-extrabold text-[var(--text-primary)]">
                {activeHraPct}% HRA = {formatInr(hraMonthlyAmt)} / month
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input type="checkbox" checked={useHistoricalHra} onChange={(e) => setUseHistoricalHra(e.target.checked)} />
              <span>{lang === 'hi' ? 'पूर्व संदर्भ दर (18%/9%) देखें' : 'Use reference 18%/9% rates'}</span>
            </label>
          </div>
        )}

        {preset === 'pl-order' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <p className="text-[11px] text-[var(--text-muted)]">15-Day Basic</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold">{formatInr(plBasicHalf)}</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <p className="text-[11px] text-[var(--text-muted)]">15-Day DA ({daRate}%)</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold">{formatInr(plDaHalf)}</p>
            </div>
            <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
              <p className="text-[11px] font-semibold text-[var(--accent-primary)]">Total 15-Day PL Encashment</p>
              <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[var(--accent-primary)]">{formatInr(plEncashTotal)}</p>
            </div>
          </div>
        )}

        {preset === 'retirement-order' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
              <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
                {lang === 'hi' ? 'अधिवार्षिकी सेवानिवृत्ति तिथि' : 'Superannuation / Relieving Date'}
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[var(--text-primary)]">{retirementInfo.retireDateISO}</p>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{retirementInfo.ruleNote}</p>
            </div>
            <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {lang === 'hi' ? 'प्रभार प्राप्तकर्ता अधिकारी' : 'Charge Handover Officer'}
              </span>
              <input type="text" value={chargeHandoverTo} onChange={(e) => setChargeHandoverTo(e.target.value)} className="mt-2 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs" />
            </label>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={exportOrderPdf} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950">
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'आदेश PDF प्रीव्यू' : 'Preview & Export Order PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadWordTemplate(
                `${preset}-shalasahayak.doc`,
                'Rajasthan Office Order',
                `<h2 style="text-align:center;">${schoolName}</h2><p><strong>Order No.:</strong> ${orderNo} | <strong>Date:</strong> ${effectiveDate}</p><p>Employee: <strong>${empName || '[Name]'}</strong> (${empId || '[ID]'}, ${empPost}, ${currentLevel}, Basic ${formatInr(currentBasic)})</p><p>${preset === 'hra-order' ? `Sanctioned HRA: ${activeHraPct}% (${formatInr(hraMonthlyAmt)}/mo) under ${selectedHraSlab.name.en}.` : preset === 'pl-order' ? `Sanctioned 15-Day PL Surrender Encashment: ${formatInr(plEncashTotal)} (Basic ${formatInr(plBasicHalf)} + DA ${daRate}% ${formatInr(plDaHalf)}).` : `Relieved on Superannuation (Age 60) w.e.f. ${retirementInfo.retireDateISO} (AN). Charge handed over to ${chargeHandoverTo}. Certified No-Dues.`}</p><p style="margin-top:32px;text-align:right;"><strong>PEEO / Principal (DDO)</strong></p>`
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <FileText className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
            <span>{lang === 'hi' ? 'Word (.DOC) डाउनलोड' : 'Download Word (.DOC)'}</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SECTION 05: All 10 Working Excel (.XLSX), PDF (.PDF) & Word (.DOCX) Generators
  // =========================================================================
  const handleGenerateDocumentAsset = () => {
    if (preset === 'xlsx-da-60-63') {
      const wb = XLSX.utils.book_new();
      const staffList =
        employees.length > 0
          ? employees.map((e) => ({
              name: e.name,
              id: e.empId || 'N/A',
              level: e.payLevel || 'L-10',
              basic: Number(e.basicPay.replace(/[^0-9.]/g, '')) || 38100,
            }))
          : [
              { name: empName || 'Sample Teacher 1', id: empId || 'RJJP2018001', level: 'L-10', basic: 38100 },
              { name: 'Sample Senior Teacher 2', id: 'RJJP2015002', level: 'L-11', basic: 49300 },
              { name: 'Sample Lecturer 3', id: 'RJJP2012003', level: 'L-12', basic: 58600 },
            ];
      const rows = [
        ['ShalaSahayak.in — DA Arrear Calculation Excel Sheet (60% to 63% | 3 Months)'],
        ['School / DDO', schoolName],
        [],
        ['S.No', 'Employee Name', 'Emp ID', 'Level', 'Basic Pay', 'Drawn DA 60%', 'Due DA 63%', 'Monthly Diff', '3-Mo Total Arrear'],
        ...staffList.map((s, idx) => {
          const r = calculateDaArrear(s.basic, 60, 63, 3);
          return [idx + 1, s.name, s.id, s.level, s.basic, r.drawnDA, r.dueDA, r.monthlyDiff, r.totalArrear];
        }),
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'DA 60-63 Arrear');
      XLSX.writeFile(wb, 'ShalaSahayak-DA-Arrear-60-to-63.xlsx');
      return;
    }

    if (preset === 'xlsx-ga55-tax') {
      const wb = XLSX.utils.book_new();
      const rows = [
        ['ShalaSahayak.in — GA-55 & Income Tax Master Workbook FY 2026-27'],
        ['Employee', empName || 'Employee Name', 'Level', currentLevel, 'Basic Pay', currentBasic],
        [],
        ['Month', 'Basic Pay', 'DA (63%)', 'HRA (10%)', 'Gross Pay', 'GPF', 'SI', 'RGHS'],
        ...['Mar 26', 'Apr 26', 'May 26', 'Jun 26', 'Jul 26', 'Aug 26', 'Sep 26', 'Oct 26', 'Nov 26', 'Dec 26', 'Jan 27', 'Feb 27'].map((m) => [
          m,
          currentBasic,
          Math.round(currentBasic * 0.63),
          Math.round(currentBasic * 0.1),
          currentBasic + Math.round(currentBasic * 0.63) + Math.round(currentBasic * 0.1),
          2100,
          2200,
          440,
        ]),
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'GA55 FY26-27');
      XLSX.writeFile(wb, 'ShalaSahayak-GA55-Income-Tax-Master-FY2026-27.xlsx');
      return;
    }

    if (preset === 'xlsx-macp-fixation') {
      const wb = XLSX.utils.book_new();
      const rows = [
        ['ShalaSahayak.in — MACP (9/18/27 Yrs) & Pay Fixation Automated Workbook'],
        [],
        ['Level', 'Grade Pay', 'Probation Fixed Pay', 'Cell-1', 'Cell-5', 'Cell-10', 'Cell-15', 'Cell-20'],
        ...RAJASTHAN_PAY_MATRIX.map((l) => [
          l.level,
          l.gradePay,
          l.probationFixedPay,
          l.cells[0],
          l.cells[4] ?? '',
          l.cells[9] ?? '',
          l.cells[14] ?? '',
          l.cells[19] ?? '',
        ]),
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Pay Matrix L1-L24');
      XLSX.writeFile(wb, 'ShalaSahayak-MACP-9-18-27-Pay-Fixation.xlsx');
      return;
    }

    if (preset === 'xlsx-multimonth-surrender') {
      const wb = XLSX.utils.book_new();
      const rows = [
        ['ShalaSahayak.in — Multi-Month Salary & 15-Day PL Surrender Arrear Sheet'],
        ['Employee', empName || 'Employee', 'Basic Pay', currentBasic],
        [],
        ['Month', 'Drawn Basic', 'Due Basic', 'Drawn DA%', 'Due DA%', 'Drawn Gross', 'Due Gross', 'Net Arrear'],
        ['Jan 2026', currentBasic, currentBasic, 60, 63, currentBasic + Math.round(currentBasic * 0.6), currentBasic + Math.round(currentBasic * 0.63), Math.round(currentBasic * 0.63) - Math.round(currentBasic * 0.6)],
        ['Feb 2026', currentBasic, currentBasic, 60, 63, currentBasic + Math.round(currentBasic * 0.6), currentBasic + Math.round(currentBasic * 0.63), Math.round(currentBasic * 0.63) - Math.round(currentBasic * 0.6)],
        ['15-Day PL Surrender Diff', Math.round(currentBasic / 2), Math.round(currentBasic / 2), 60, 63, '', '', Math.round((currentBasic / 2) * 0.63) - Math.round((currentBasic / 2) * 0.6)],
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Salary & Surrender');
      XLSX.writeFile(wb, 'ShalaSahayak-MultiMonth-Salary-Surrender-Arrear.xlsx');
      return;
    }

    if (preset === 'pdf-pay-matrix') {
      exportTablePdf({
        lang,
        title: lang === 'hi' ? 'राजस्थान 7वां वेतन आयोग आधिकारिक पे-मैट्रिक्स (L-1 से L-24)' : 'Rajasthan 7th CPC Official Pay Matrix Table (L-1 to L-24)',
        subtitle: 'ShalaSahayak.in · Entry Cell-1 through Cell-10, Grade Pay & Probation Remuneration',
        columns: ['Level', 'GP', 'Probation', 'Cell-1', 'Cell-2', 'Cell-3', 'Cell-4', 'Cell-5', 'Cell-6', 'Cell-8', 'Cell-10'],
        rows: RAJASTHAN_PAY_MATRIX.map((l) => [
          l.level,
          `₹${l.gradePay}`,
          formatInr(l.probationFixedPay),
          formatInr(l.cells[0]),
          formatInr(l.cells[1]),
          formatInr(l.cells[2]),
          formatInr(l.cells[3]),
          formatInr(l.cells[4]),
          formatInr(l.cells[5]),
          formatInr(l.cells[7]),
          formatInr(l.cells[9]),
        ]),
        orientation: 'landscape',
        fileName: 'rajasthan-7th-cpc-pay-matrix-l1-l24.pdf',
      });
      return;
    }

    if (preset === 'pdf-macp-checklist') {
      exportTablePdf({
        lang,
        title: lang === 'hi' ? 'MACP / ACP आवेदन एवं डीडीओ सत्यापन चेक-लिस्ट' : 'MACP / ACP Application & DDO Verification Check-List',
        subtitle: `${schoolName} | 9 / 18 / 27 & 10 / 20 / 30 Years Financial Upgradation`,
        columns: ['S.No', lang === 'hi' ? 'आवश्यक दस्तावेज़ / सत्यापन बिंदु' : 'Mandatory Verification Item', lang === 'hi' ? 'स्थिति' : 'Status'],
        rows: [
          ['1', 'Employee MACP Application Form & Pay Fixation Option Form', '[  ] Verified'],
          ['2', 'First Appointment Order & Joining Report (Attested Copy)', '[  ] Verified'],
          ['3', 'Probation Confirmation & Regularization Order Copy', '[  ] Verified'],
          ['4', 'Last 7 Years APAR Grading Certificate (Satisfactory / Good)', '[  ] Verified'],
          ['5', 'No-CCA / No-Disciplinary / No-Vigilance Inquiry Certificate', '[  ] Verified'],
          ['6', 'Child Declaration Certificate (Post 01.06.2002 norm)', '[  ] Verified'],
          ['7', 'Complete Service Book Leave & EOL Verification Summary', '[  ] Verified'],
          ['8', 'Previous ACP / Promotion Fixation Order (if 2nd / 3rd MACP)', '[  ] Verified'],
          ['9', 'Updated Shala Darpan Prapatra-10 & IFMS 3.0 Pay Verification', '[  ] Verified'],
        ],
        signatures: [lang === 'hi' ? 'कार्मिक हस्ताक्षर' : 'Applicant', lang === 'hi' ? 'पीईईओ / डीडीओ सत्यापन' : 'PEEO / DDO Verification'],
        fileName: 'macp-acp-ddo-verification-checklist.pdf',
      });
      return;
    }

    if (preset === 'pdf-statutory-slabs') {
      exportTablePdf({
        lang,
        title: lang === 'hi' ? 'राजस्थान वैधानिक कटौती स्लैब संग्रह (RGHS, GPF, SI व GPA)' : 'Rajasthan Statutory Deduction Slabs Compendium (RGHS, GPF, SI & GPA)',
        subtitle: 'ShalaSahayak.in · Office Reference Chart for IFMS 3.0 & DDO Salary Audit',
        columns: ['Scheme', 'Basic Pay Slab', 'Monthly / Annual Rate', 'Audit Check Rule'],
        rows: [
          ...RGHS_SLABS.map((s) => ['RGHS', s.label, `₹${s.amount} / month`, 'Monthly IFMS slab']),
          ...GPF_SLABS.map((s) => ['GPF / GPF-2004', s.label, `Min ₹${s.minDeduction} / month`, 'OPS mandatory min']),
          ...SI_SLABS.map((s) => ['State Insurance (SI)', s.label, `Std ₹${s.standard} (Max ₹${s.maxStep2})`, 'Mandatory March revision']),
          ...GIS_GPA_SLABS.map((s) => ['GIS / GPA', s.coverLabel + ' Cover', `₹${s.premium} / year`, 'Mandatory April deduction']),
        ],
        orientation: 'landscape',
        fileName: 'rajasthan-statutory-deduction-slabs.pdf',
      });
      return;
    }

    // DOCX / Word document templates
    if (preset === 'docx-probation-proposal') {
      downloadWordTemplate(
        'ShalaSahayak-Probation-Confirmation-Proposal.doc',
        'Probation Confirmation Proposal',
        `<h2 style="text-align:center;">${schoolName}</h2><h3 style="text-align:center;">PROPOSAL FOR 2-YEAR PROBATION CONFIRMATION & CELL-1 PAY FIXATION</h3><p><strong>Employee Name:</strong> ${empName || '____________________'} &nbsp;&nbsp; <strong>Emp ID:</strong> ${empId || 'RJ____________'}</p><p><strong>Designation:</strong> ${empPost} &nbsp;&nbsp; <strong>Pay Level:</strong> ${currentLevel} &nbsp;&nbsp; <strong>Joining Date:</strong> ${joiningDate}</p><p><strong>Confirmation Effective Date:</strong> ${probationConfirmation.confirmDateISO} &nbsp;&nbsp; <strong>Proposed Basic Pay:</strong> ${formatInr(probationConfirmation.cell1)} (Cell-1 of ${currentLevel})</p><p>It is certified that the work, conduct, and attendance of the above probation trainee during the 2-year probation period have been completely satisfactory and no departmental/vigilance inquiry is pending.</p><p style="margin-top:36px;text-align:right;"><strong>PEEO / Principal (DDO)</strong><br/>${schoolName}</p>`
      );
      return;
    }

    if (preset === 'docx-ddo-orders') {
      downloadWordTemplate(
        'ShalaSahayak-DDO-Orders-Templates-Pack.doc',
        'DDO Office Orders Pack',
        `<h2 style="text-align:center;">${schoolName}</h2><h3>TEMPLATE 1: 1ST JULY ANNUAL INCREMENT ORDER</h3><p>Sanction is accorded for 3% annual increment w.e.f. 01.07.2026 under Rajasthan 7th CPC Pay Rules for ${empName || '[Employee]'} (${currentLevel}).</p><hr/><h3>TEMPLATE 2: HRA SANCTION ORDER (Y/Z CITY)</h3><p>Sanction is accorded for payment of House Rent Allowance at ${hraCity === 'Y' ? '20% (Y-City)' : '10% (Z-Category)'} on Basic Pay ${formatInr(currentBasic)}.</p><hr/><h3>TEMPLATE 3: RELIEVING & NO-DUES ORDER</h3><p>${empName || '[Employee]'} is hereby relieved on transfer/superannuation with NIL departmental dues.</p>`
      );
      return;
    }

    downloadWordTemplate(
      'ShalaSahayak-Leave-Option-NOC-Templates.doc',
      'Employee Leave, Option & NOC Templates',
      `<h3>1. PRIVILEGE / CASUAL LEAVE APPLICATION (RSR)</h3><p>To, The Principal / PEEO, ${schoolName}. Subject: Application for sanction of CL/PL/CCL from ______ to ______. Respectfully submitted by ${empName || '[Name]'} (${empPost}, ${empId || '[ID]'}).</p><hr/><h3>2. PAY FIXATION OPTION FORM (MACP / PROMOTION)</h3><p>I, ${empName || '[Name]'}, hereby opt to have my pay fixed under 7th CPC Rules from the date of my promotion/MACP OR from the date of my next annual increment (1st July).</p><hr/><h3>3. NO OBJECTION CERTIFICATE (NOC) REQUEST</h3><p>Request for issuance of NOC for appearing in Higher Exam / Passport / Higher Studies without affecting school duties.</p>`
    );
  };

  const isXlsx = preset.startsWith('xlsx-');
  const isPdf = preset.startsWith('pdf-');

  return (
    <div className="space-y-5">
      {renderStaffPicker()}

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
              {isXlsx ? (
                <FileSpreadsheet className="h-5 w-5" />
              ) : isPdf ? (
                <Scale className="h-5 w-5" />
              ) : (
                <FileText className="h-5 w-5" />
              )}
            </span>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'hi'
                  ? 'ब्राउज़र में तुरंत तैयार व डाउनलोड योग्य फ़ाइल'
                  : 'Instant Client-Side Document & Workbook Generator'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'ऊपर कार्मिक व विद्यालय विवरण भरें — आपकी फ़ाइल सीधे आपके डिवाइस पर जनरेट होगी।'
                  : 'Customize staff/school details above — generates a live working file directly in your browser with zero server upload.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateDocumentAsset}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white transition-opacity hover:opacity-95 dark:text-slate-950"
          >
            {isXlsx ? (
              <Download className="h-4 w-4" aria-hidden="true" />
            ) : isPdf ? (
              <FileDown className="h-4 w-4" aria-hidden="true" />
            ) : (
              <FileText className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isXlsx
                ? lang === 'hi'
                  ? 'एक्सेल (.XLSX) जनरेट व डाउनलोड करें'
                  : 'Generate & Download .XLSX'
                : isPdf
                  ? lang === 'hi'
                    ? 'PDF प्रीव्यू व डाउनलोड करें'
                    : 'Preview & Download .PDF'
                  : lang === 'hi'
                    ? 'Word (.DOC) टेम्पलेट डाउनलोड करें'
                    : 'Generate & Download Word (.DOC)'}
            </span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-3">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
            <span>{lang === 'hi' ? '100% ऑफलाइन ब्राउज़र जनरेशन' : '100% Client-Side Generation'}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <TrendingUp className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
            <span>{lang === 'hi' ? '63% DA व L-1–L-24 पे-मैट्रिक्स अद्यतन' : 'Updated for 63% DA & L-1–L-24 Matrix'}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
            <span>{lang === 'hi' ? 'लोकल डेटा हब ऑटो-फ़िल समर्थित' : 'Local Data Hub Auto-Fill Ready'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
