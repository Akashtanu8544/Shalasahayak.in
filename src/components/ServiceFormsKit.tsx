import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Database,
  FileDown,
  FileText,
  Printer,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { RAJASTHAN_PAY_MATRIX } from '../data/rajasthanPayMatrix';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';

interface ServiceFormsKitProps {
  lang: Language;
  onBack: () => void;
  onOpenDataHub: () => void;
  onNavigatePath: (href: string) => void;
}

type FormTab = 'macp-english' | 'selection-hindi' | 'fixation-checker';

function formatInr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function ServiceFormsKit({
  lang,
  onBack,
  onOpenDataHub,
  onNavigatePath,
}: ServiceFormsKitProps) {
  const isHi = lang === 'hi';
  const { employees, schoolProfile } = useSchoolData();

  const [activeTab, setActiveTab] = useState<FormTab>('macp-english');
  const [selectedEmpId, setSelectedEmpId] = useState('');

  // Shared Fillable Employee Form Fields
  const [employeeName, setEmployeeName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [empCode, setEmpCode] = useState('');
  const [designation, setDesignation] = useState('Teacher Grade-III (Level-1)');
  const [schoolName, setSchoolName] = useState(schoolProfile.schoolName || '');
  const [peeoOffice, setPeeoOffice] = useState(schoolProfile.peeoName || '');
  const [district, setDistrict] = useState(schoolProfile.district || '');
  const [firstJoiningDate, setFirstJoiningDate] = useState('2016-09-15');
  const [benefitDueDate, setBenefitDueDate] = useState('2025-09-15');
  const [milestone, setMilestone] = useState<'9-Year' | '18-Year' | '27-Year'>('9-Year');
  const [currentLevel, setCurrentLevel] = useState('L-10');
  const [nextLevel, setNextLevel] = useState('L-11');
  const [currentBasic, setCurrentBasic] = useState<number>(42900);
  const [macpOption, setMacpOption] = useState<'option-1' | 'option-2'>('option-2');
  const [childrenAfter2002, setChildrenAfter2002] = useState('0');
  const [eolDays, setEolDays] = useState('0');

  const handleLinkNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleSelectEmployee = (id: string) => {
    setSelectedEmpId(id);
    if (!id) return;
    const found = employees.find((e) => e.id === id);
    if (!found) return;
    setEmployeeName(found.name);
    setEmpCode(found.empId);
    if (found.post) setDesignation(found.post);
    if (found.school) setSchoolName(found.school);
    if (found.joiningDate) setFirstJoiningDate(found.joiningDate);
    if (found.payLevel && RAJASTHAN_PAY_MATRIX.some((m) => m.level === found.payLevel)) {
      setCurrentLevel(found.payLevel);
      const curIdx = RAJASTHAN_PAY_MATRIX.findIndex((m) => m.level === found.payLevel);
      if (curIdx >= 0 && curIdx + 1 < RAJASTHAN_PAY_MATRIX.length) {
        setNextLevel(RAJASTHAN_PAY_MATRIX[curIdx + 1].level);
      }
    }
    if (found.basicPay && Number(found.basicPay) > 0) {
      setCurrentBasic(Number(found.basicPay));
    }
  };

  // Option-I (Date of MACP) vs Option-II (Date of Next Annual Increment — 1 July) Quick Comparison
  const optionCompare = useMemo(() => {
    const curMatrix = RAJASTHAN_PAY_MATRIX.find((m) => m.level === currentLevel) ?? RAJASTHAN_PAY_MATRIX[9];
    const nxtMatrix = RAJASTHAN_PAY_MATRIX.find((m) => m.level === nextLevel) ?? RAJASTHAN_PAY_MATRIX[10];

    const findNextCell = (cells: number[], target: number) =>
      cells.find((c) => c >= target) ?? cells[cells.length - 1];

    // Option I: 1 notional increment in current level on MACP date, then equal/next cell in higher level
    const curCellIdx = Math.max(
      0,
      curMatrix.cells.findIndex((c) => c >= currentBasic)
    );
    const notionalOpt1 = curMatrix.cells[Math.min(curMatrix.cells.length - 1, curCellIdx + 1)] ?? currentBasic;
    const fixedOpt1 = findNextCell(nxtMatrix.cells, notionalOpt1);
    const fixedOpt1AfterJuly = fixedOpt1; // DNI shifts or next July depending on 6-month qualifying service

    // Option II: Equal/next cell on MACP date (temporary), then on 1 July add 2 increments in old level & refix
    const tempOpt2 = findNextCell(nxtMatrix.cells, currentBasic);
    const oldAfterTwoInc =
      curMatrix.cells[Math.min(curMatrix.cells.length - 1, curCellIdx + 2)] ?? currentBasic;
    const refixedOpt2July = findNextCell(nxtMatrix.cells, oldAfterTwoInc);

    const opt2Better = refixedOpt2July > fixedOpt1AfterJuly;
    const monthlyDiffAfterJuly = refixedOpt2July - fixedOpt1AfterJuly;

    return {
      notionalOpt1,
      fixedOpt1,
      tempOpt2,
      oldAfterTwoInc,
      refixedOpt2July,
      opt2Better,
      monthlyDiffAfterJuly,
    };
  }, [currentLevel, nextLevel, currentBasic]);

  const exportMacpEnglishPdf = (mode: 'download' | 'print') => {
    const payload = {
      title: 'MACP / ACP PAY FIXATION OPTION FORM (RCS Revised Pay Rules, 2017)',
      subtitle: 'Under Rule 14 / Finance Department Rajasthan — Fillable Official English Proforma',
      metaRows: [
        { label: 'Name of Government Servant', value: employeeName },
        { label: 'Employee ID / SSO ID', value: empCode },
        { label: 'Designation', value: designation },
        { label: 'School / Office', value: schoolName },
        { label: 'PEEO / DDO Office', value: peeoOffice },
        { label: 'District', value: district },
      ],
      columns: ['Particulars', 'Filled Official Details'],
      rows: [
        ['1. Date of First Regular Appointment', firstJoiningDate],
        ['2. Due Date of MACP / Selection Grade', `${benefitDueDate} (${milestone})`],
        ['3. Existing Pay Matrix Level & Basic Pay', `${currentLevel} — ${formatInr(currentBasic)}`],
        ['4. Upgraded Pay Matrix Level under MACP', nextLevel],
        [
          '5. Selected Pay Fixation Option',
          macpOption === 'option-1'
            ? 'OPTION-I: Fix my pay from the date of grant of MACP / Promotion directly.'
            : 'OPTION-II: Fix my pay initially at equal/next cell on MACP date and re-fix from 1st July (date of next annual increment).',
        ],
        ['6. Extra-Ordinary Leave (EOL) without MC', `${eolDays} Days`],
        ['7. Children born on/after 01-06-2002', childrenAfter2002],
      ],
      notes: [
        'Declaration: I hereby opt for fixation of my pay under Rajasthan Civil Services (Revised Pay) Rules, 2017 as ticked above. I understand that the option once exercised shall be final.',
      ],
      signatures: ['Signature of Employee', 'Counter-Signed by Principal / PEEO / DDO'],
      orientation: 'portrait' as const,
      lang: 'en' as const,
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({ ...payload, fileName: `macp-option-form-rajasthan-english.pdf` });
    }
  };

  const exportSelectionHindiPdf = (mode: 'download' | 'print') => {
    const milestoneHi =
      milestone === '9-Year'
        ? '9 वर्षीय प्रथम चयनित वेतनमान (MACP-I)'
        : milestone === '18-Year'
          ? '18 वर्षीय द्वितीय चयनित वेतनमान (MACP-II)'
          : '27 वर्षीय तृतीय चयनित वेतनमान (MACP-III)';

    const payload = {
      title: '9 / 18 / 27 वर्षीय चयनित वेतनमान (MACP) आवेदन प्रपत्र — राजस्थान सरकार',
      subtitle: 'शिक्षा विभाग (माध्यमिक / प्रारंभिक) हेतु मानक हिंदी प्रपत्र',
      metaRows: [
        { label: 'कार्मिक का नाम', value: employeeName },
        { label: 'पिता / पति का नाम', value: fatherName },
        { label: 'एम्प्लॉई आईडी (Emp ID)', value: empCode },
        { label: 'पदनाम (Designation)', value: designation },
        { label: 'पदस्थापन विद्यालय', value: schoolName },
        { label: 'पीईईओ / जिला', value: [peeoOffice, district].filter(Boolean).join(', ') },
      ],
      columns: ['प्रविष्टि बिंदु', 'कार्मिक द्वारा भरा विवरण'],
      rows: [
        ['1. प्रथम नियमित नियुक्ति / कार्यग्रहण तिथि', firstJoiningDate],
        ['2. आवेदित चयनित वेतनमान (9/18/27 वर्ष)', milestoneHi],
        ['3. चयनित वेतनमान देय होने की तिथि', benefitDueDate],
        ['4. वर्तमान पे लेवल व मूल वेतन', `${currentLevel} — ${formatInr(currentBasic)}`],
        ['5. प्रस्तावित उच्चतर पे लेवल', nextLevel],
        [
          '6. वेतन स्थिरीकरण विकल्प (Option)',
          macpOption === 'option-1'
            ? 'विकल्प-1: चयनित वेतनमान देय तिथि से सीधा स्थिरीकरण'
            : 'विकल्प-2: आगामी वार्षिक वेतन वृद्धि (01 जुलाई) की तिथि से पुनर्स्थिरीकरण',
        ],
        ['7. असाधारण अवकाश (EOL) का विवरण', `${eolDays} दिवस`],
        ['8. 01-06-2002 के बाद संतान की संख्या', childrenAfter2002],
      ],
      notes: [
        'घोषणा: प्रमाणित किया जाता है कि उपर्युक्त विवरण सेवा पुस्तिका (Service Book) के अनुसार सत्य है तथा मेरे विरुद्ध कोई विभागीय जांच (16/17 CCA) लंबित नहीं है।',
        'संलग्नक: प्रथम नियुक्ति आदेश, स्थायीकरण आदेश, संतान घोषणा पत्र, शाला दर्पण सेवा विवरण व पिछले 7 वर्ष के APAR विवरण।',
      ],
      signatures: ['आवेदक कार्मिक के हस्ताक्षर', 'संस्था प्रधान / पीईईओ सत्यापन एवं मुहर'],
      orientation: 'portrait' as const,
      lang: 'hi' as const,
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({ ...payload, fileName: `9-18-27-selection-grade-form-rajasthan-hindi.pdf` });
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
                  ? 'राजस्थान MACP विकल्प प्रपत्र (English) एवं 9-18-27 चयनित वेतनमान फ़ॉर्म (Hindi PDF)'
                  : 'Rajasthan MACP Option Form (English PDF) & 9-18-27 Selection Grade Form (Hindi PDF)'}
              </h1>
              <p className="mt-0.5 text-xs text-[var(--banner-subtitle)]">
                {isHi
                  ? 'ऑनलाइन भरें, Option-I बनाम Option-II वेतन अंतर जांचें और तुरंत प्रिंट-रेडी PDF डाउनलोड करें'
                  : 'Fill details once, compare Option-I vs Option-II fixation gain, and download official English & Hindi PDFs'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportMacpEnglishPdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-3.5 py-2 text-xs font-bold text-slate-950 hover:opacity-90"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>MACP Option PDF (EN)</span>
            </button>
            <button
              type="button"
              onClick={() => exportSelectionHindiPdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>9-18-27 फ़ॉर्म PDF (HI)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Featured Snippet Direct Answer Box */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
        <p>
          <strong className="text-[var(--text-primary)]">
            {isHi
              ? 'MACP विकल्प व 9-18-27 चयनित वेतनमान नियम: '
              : 'Rajasthan MACP Option & 9-18-27 Selection Grade Rules: '}
          </strong>
          {isHi
            ? 'राजस्थान राज्य कर्मचारियों को 9, 18 व 27 वर्ष की संतोषजनक नियमित सेवा पूर्ण होने पर MACP / चयनित वेतनमान मिलता है। आदेश जारी होने के 1 माह के भीतर विकल्प प्रपत्र (Option-I या Option-II) भरकर DDO/PEEO को देना अनिवार्य है।'
            : 'Rajasthan Government teachers receive MACP / Selection Grade upon completing 9, 18, and 27 years of satisfactory regular service. Employees must submit the MACP Option Form (Option-I from MACP date or Option-II from 1 July increment date) to their DDO/PEEO within 1 month of order issue.'}
        </p>
      </section>

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
        >
          {(
            [
              {
                id: 'macp-english',
                label: isHi ? '1. MACP विकल्प फ़ॉर्म (English PDF)' : '1. MACP Option Form (English PDF)',
              },
              {
                id: 'selection-hindi',
                label: isHi ? '2. 9-18-27 चयनित वेतनमान (Hindi PDF)' : '2. 9-18-27 Selection Form (Hindi PDF)',
              },
              {
                id: 'fixation-checker',
                label: isHi ? '3. Option-I बनाम Option-II लाभ जांच' : '3. Option-I vs Option-II Fixation Checker',
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenDataHub}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
        >
          <Database className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isHi ? 'लोकल डेटाबेस से ऑटो-भरें' : 'Manage Local Employee DB'}</span>
        </button>
      </div>

      {/* Main Workspace Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Fillable Details Form */}
        <section className="space-y-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <FileText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{isHi ? 'कार्मिक एवं सेवा विवरण भरें' : 'Fill Employee & Service Particulars'}</span>
            </h2>
            {employees.length > 0 && (
              <select
                value={selectedEmpId}
                onChange={(e) => handleSelectEmployee(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
              >
                <option value="">{isHi ? 'डेटाबेस से चुनें' : 'Pick Employee'}</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name || e.empId}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'कार्मिक का नाम' : 'Employee Full Name'}
              </span>
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                placeholder={isHi ? 'जैसे: रमेश कुमार शर्मा' : 'e.g. Ramesh Kumar Sharma'}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'पिता / पति का नाम' : "Father's / Husband's Name"}
              </span>
              <input
                type="text"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'एम्प्लॉई आईडी (RJ...)' : 'Employee ID (RJ...)'}
              </span>
              <input
                type="text"
                value={empCode}
                onChange={(e) => setEmpCode(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'पदनाम (Designation)' : 'Designation'}
              </span>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'विद्यालय / कार्यालय का नाम' : 'School / Office Name'}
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
                {isHi ? 'प्रथम नियुक्ति तिथि' : 'First Regular Joining Date'}
              </span>
              <input
                type="date"
                value={firstJoiningDate}
                onChange={(e) => setFirstJoiningDate(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'MACP / चयनित वेतनमान देय तिथि' : 'MACP / Selection Due Date'}
              </span>
              <input
                type="date"
                value={benefitDueDate}
                onChange={(e) => setBenefitDueDate(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'सेवा अवधि चरण' : 'Service Milestone'}
              </span>
              <select
                value={milestone}
                onChange={(e) => setMilestone(e.target.value as '9-Year' | '18-Year' | '27-Year')}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="9-Year">9 Year (MACP-I)</option>
                <option value="18-Year">18 Year (MACP-II)</option>
                <option value="27-Year">27 Year (MACP-III)</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'वर्तमान मूल वेतन (₹)' : 'Current Basic Pay (₹)'}
              </span>
              <input
                type="number"
                value={currentBasic}
                onChange={(e) => setCurrentBasic(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'वर्तमान पे लेवल' : 'Current Pay Level'}
              </span>
              <select
                value={currentLevel}
                onChange={(e) => setCurrentLevel(e.target.value)}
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
                {isHi ? 'प्रस्तावित उच्चतर पे लेवल' : 'Upgraded MACP Pay Level'}
              </span>
              <select
                value={nextLevel}
                onChange={(e) => setNextLevel(e.target.value)}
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
                {isHi ? '01-06-2002 के बाद संतान' : 'Children After 01-06-2002'}
              </span>
              <input
                type="text"
                value={childrenAfter2002}
                onChange={(e) => setChildrenAfter2002(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isHi ? 'असाधारण अवकाश (EOL दिवस)' : 'EOL Days (Without MC)'}
              </span>
              <input
                type="text"
                value={eolDays}
                onChange={(e) => setEolDays(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
            </label>
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? 'फ़ॉर्म में चयनित विकल्प चुनें:' : 'Selected Pay Fixation Option for Form:'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMacpOption('option-1')}
                className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                  macpOption === 'option-1'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {isHi ? 'विकल्प-1 (MACP तिथि से)' : 'Option-I (Date of MACP)'}
              </button>
              <button
                type="button"
                onClick={() => setMacpOption('option-2')}
                className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                  macpOption === 'option-2'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {isHi ? 'विकल्प-2 (01 जुलाई वेतन वृद्धि से)' : 'Option-II (From 1 July DNI)'}
              </button>
            </div>
          </div>
        </section>

        {/* Right: Active Tab Output (Live Preview + Fixation Loss Checker) */}
        <section className="space-y-4 lg:col-span-6">
          {activeTab === 'fixation-checker' ? (
            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="border-b border-[var(--border-subtle)] pb-3">
                <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <Calculator className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>
                    {isHi
                      ? `Option-I बनाम Option-II स्थिरीकरण तुलना (${currentLevel} → ${nextLevel})`
                      : `Option-I vs Option-II Fixation Loss Checker (${currentLevel} → ${nextLevel})`}
                  </span>
                </h2>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {isHi
                    ? 'अधिकांश मामलों में यदि 01 जुलाई निकट है तो विकल्प-2 दीर्घकालिक मूल वेतन हानि से बचाता है।'
                    : 'Compare direct fixation on MACP date against re-fixation on 1 July annual increment date.'}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                  <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                    Option-I ({isHi ? 'MACP तिथि से' : 'From MACP Date'})
                  </div>
                  <div className="mt-1 font-mono-tabular text-xl font-extrabold text-[var(--text-primary)]">
                    {formatInr(optionCompare.fixedOpt1)}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
                    {isHi
                      ? `${currentLevel} में 1 काल्पनिक वृद्धि (${formatInr(optionCompare.notionalOpt1)}) → ${nextLevel} में अगला सेल`
                      : `1 notional increment in ${currentLevel} (${formatInr(optionCompare.notionalOpt1)}) → next cell in ${nextLevel}`}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/40 bg-emerald-50/50 p-4 dark:bg-emerald-950/25">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    Option-II ({isHi ? '01 जुलाई पुनर्स्थिरीकरण' : 'Refix on 1 July'})
                  </div>
                  <div className="mt-1 font-mono-tabular text-xl font-extrabold text-emerald-800 dark:text-emerald-200">
                    {formatInr(optionCompare.refixedOpt2July)}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
                    {isHi
                      ? `अस्थायी ${formatInr(optionCompare.tempOpt2)} → 01 जुलाई को 2 वृद्धि (${formatInr(optionCompare.oldAfterTwoInc)}) के बाद ${nextLevel}`
                      : `Initial ${formatInr(optionCompare.tempOpt2)} → on 1 July after 2 increments (${formatInr(optionCompare.oldAfterTwoInc)}) in ${nextLevel}`}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">
                  {isHi ? 'तुलना परिणाम: ' : 'Verdict: '}
                </strong>
                {optionCompare.opt2Better
                  ? isHi
                    ? `01 जुलाई के बाद Option-II में मूल वेतन ${formatInr(optionCompare.monthlyDiffAfterJuly)}/माह अधिक रहता है।`
                    : `Option-II gives +${formatInr(optionCompare.monthlyDiffAfterJuly)}/month higher Basic Pay after 1 July.`
                  : isHi
                    ? 'इस बेसिक पर दोनों विकल्प समान सेल पर आते हैं; त्वरित एरियर हेतु Option-I उपयुक्त हो सकता है।'
                    : 'Both options land on the same Pay Matrix cell for this basic; Option-I gives earlier monthly gain.'}
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {activeTab === 'macp-english'
                    ? 'Live Preview: MACP Option Form (English)'
                    : 'लाइव प्रीव्यू: 9-18-27 चयनित वेतनमान प्रपत्र (हिंदी)'}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      activeTab === 'macp-english'
                        ? exportMacpEnglishPdf('print')
                        : exportSelectionHindiPdf('print')
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isHi ? 'प्रिंट' : 'Print'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      activeTab === 'macp-english'
                        ? exportMacpEnglishPdf('download')
                        : exportSelectionHindiPdf('download')
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white dark:text-slate-950"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isHi ? 'PDF डाउनलोड' : 'Download PDF'}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
                <div className="font-bold text-[var(--text-primary)]">
                  {activeTab === 'macp-english'
                    ? 'OPTION FORM FOR FIXATION OF PAY ON GRANT OF MACP / ACP (RCS RP RULES, 2017)'
                    : 'राजस्थान सरकार — 9 / 18 / 27 वर्षीय चयनित वेतनमान (MACP) आवेदन प्रपत्र'}
                </div>
                <dl className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                  <div>
                    <dt className="text-[var(--text-muted)]">
                      {activeTab === 'macp-english' ? 'Employee Name' : 'कार्मिक का नाम'}
                    </dt>
                    <dd className="font-semibold text-[var(--text-primary)]">
                      {employeeName || '________________'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Emp ID</dt>
                    <dd className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {empCode || '________________'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">
                      {activeTab === 'macp-english' ? 'Joining / Due Date' : 'नियुक्ति / देय तिथि'}
                    </dt>
                    <dd className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {firstJoiningDate} → {benefitDueDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">
                      {activeTab === 'macp-english' ? 'Pay Matrix Upgrade' : 'पे लेवल उन्नयन'}
                    </dt>
                    <dd className="font-mono-tabular font-semibold text-[var(--accent-primary)]">
                      {currentLevel} ({formatInr(currentBasic)}) → {nextLevel}
                    </dd>
                  </div>
                </dl>
                <p className="border-t border-[var(--border-subtle)] pt-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {activeTab === 'macp-english'
                    ? macpOption === 'option-1'
                      ? 'Selected: OPTION-I — Pay fixation directly from the date of grant of MACP.'
                      : 'Selected: OPTION-II — Initial fixation at equal/next cell and re-fixation from 1st July annual increment.'
                    : macpOption === 'option-1'
                      ? 'चयनित विकल्प: विकल्प-1 — चयनित वेतनमान देय तिथि से सीधा वेतन स्थिरीकरण।'
                      : 'चयनित विकल्प: विकल्प-2 — आगामी 01 जुलाई वार्षिक वेतन वृद्धि की तिथि से पुनर्स्थिरीकरण।'}
                </p>
              </div>
            </div>
          )}

          {/* Common Mistakes & Official Verification Rules */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
              <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <span>
                {isHi
                  ? 'फ़ॉर्म भरते समय सामान्य त्रुटियाँ व आवश्यक संलग्नक'
                  : 'Common Mistakes & Mandatory Checklist Before Submission'}
              </span>
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li>
                •{' '}
                {isHi
                  ? 'प्रथम नियुक्ति तिथि की जगह परिवीक्षाकाल समाप्ति तिथि लिख देना — सेवा गणना नियमित प्रथम कार्यग्रहण तिथि से होती है।'
                  : 'Always count 9/18/27 years from first regular joining date (excluding non-qualifying EOL without MC).'}
              </li>
              <li>
                •{' '}
                {isHi
                  ? 'विकल्प प्रपत्र (Option Form) आदेश जारी होने के 1 माह में न देने पर डिफ़ॉल्ट रूप से MACP तिथि से स्थिरीकरण हो जाता है।'
                  : 'Submit the signed Option Form within 1 month of the MACP order; late options may not be accepted by audit.'}
              </li>
              <li>
                •{' '}
                {isHi
                  ? 'संतान संबंधी घोषणा (01-06-2002 के बाद 2 से अधिक संतान न होने का प्रमाण-पत्र) अनिवार्य रूप से संलग्न करें।'
                  : 'Attach the mandatory children declaration certificate (post 01-06-2002 rule) and last 7 years APAR summary.'}
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <a
                href="/da-order-rajasthan-ifms-salary-slip.html"
                onClick={(e) => handleLinkNav(e, '/da-order-rajasthan-ifms-salary-slip.html')}
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <span>{isHi ? 'IFMS 3.0 सैलरी स्लिप व DA आदेश' : 'IFMS 3.0 Slip & DA Orders'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
              <a
                href="/auto-fixation-arrear-calculator.html"
                onClick={(e) => handleLinkNav(e, '/auto-fixation-arrear-calculator.html')}
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <span>{isHi ? 'ऑटो स्थिरीकरण एरियर कैलकुलेटर' : 'Auto Fixation Arrear Sheet'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
              <a
                href="/mdm-cook-salary-shaladarpan-staff-hub.html"
                onClick={(e) => handleLinkNav(e, '/mdm-cook-salary-shaladarpan-staff-hub.html')}
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <span>{isHi ? 'शाला दर्पण स्टाफ लॉगिन हब' : 'Shala Darpan Staff Login Hub'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
