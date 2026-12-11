import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Database,
  Download,
  FileDown,
  FileSpreadsheet,
  Pin,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import { getNextIncrementPay, RAJASTHAN_PAY_MATRIX } from '../data/rajasthanPayMatrix';
import type { Language } from '../types/portal';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { StepWizardBar, StepWizardNavFooter, type WizardStepItem } from './ui/StepWizard';

const INC_STEPS: WizardStepItem[] = [
  { id: 'setup', label: { hi: 'आदेश व डेटा लोड', en: 'Order & Load Staff' }, shortLabel: { hi: 'आदेश व लोड', en: 'Setup & Load' } },
  { id: 'staff', label: { hi: 'स्टाफ वेतन वृद्धि जाँच', en: 'Verify Staff List' }, shortLabel: { hi: 'स्टाफ सूची', en: 'Staff List' } },
  { id: 'preview', label: { hi: 'प्रीव्यू एवं PDF / प्रिंट', en: 'Preview & Print PDF' }, shortLabel: { hi: 'प्रीव्यू / PDF', en: 'Preview' } },
];

interface IncrementMakerProps {
  lang: Language;
  onBack: () => void;
}

interface StaffRecord {
  id: string;
  empId: string;
  name: string;
  post: string;
  level: string;
  currentBasic: number;
  joiningDate: string; // YYYY-MM-DD
  onProbation: boolean;
  forceEligible?: boolean;
}

const SAMPLE_STAFF: StaffRecord[] = [
  {
    id: 's1',
    empId: 'RJJAI2016100421',
    name: 'Sh. Ramesh Kumar Sharma',
    post: 'Lecturer (Hindi)',
    level: 'L-12',
    currentBasic: 52000,
    joiningDate: '2016-07-12',
    onProbation: false,
  },
  {
    id: 's2',
    empId: 'RJJAI2018104892',
    name: 'Smt. Anita Meena',
    post: 'Sr. Teacher Gr-II',
    level: 'L-11',
    currentBasic: 43800,
    joiningDate: '2018-09-18',
    onProbation: false,
  },
  {
    id: 's3',
    empId: 'RJJAI2020112345',
    name: 'Sh. Mukesh Choudhary',
    post: 'Teacher Gr-III (L2)',
    level: 'L-10',
    currentBasic: 36900,
    joiningDate: '2020-08-05',
    onProbation: false,
  },
  {
    id: 's4',
    empId: 'RJJAI2022119022',
    name: 'Smt. Pooja Kumari',
    post: 'Teacher Gr-III (L1)',
    level: 'L-10',
    currentBasic: 34800,
    joiningDate: '2022-06-21',
    onProbation: false,
  },
  {
    id: 's5',
    empId: 'RJJAI2025124401',
    name: 'Sh. Deepak Saini',
    post: 'Teacher Gr-III (L1)',
    level: 'L-10',
    currentBasic: 23700,
    joiningDate: '2025-10-14',
    onProbation: true,
  },
  {
    id: 's6',
    empId: 'RJJAI2019108874',
    name: 'Sh. Lokesh Verma',
    post: 'Junior Assistant',
    level: 'L-5',
    currentBasic: 23500,
    joiningDate: '2019-03-11',
    onProbation: false,
  },
];

function monthsBetween(startISO: string, endISO: string): number {
  const s = new Date(`${startISO}T00:00:00`);
  const e = new Date(`${endISO}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 12;
  return (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
}

function normalizeLevel(raw: unknown): string {
  const str = String(raw ?? 'L-10').trim().toUpperCase();
  const match = str.match(/L-?\d+/);
  if (match) {
    const num = match[0].replace(/[^0-9]/g, '');
    return `L-${num}`;
  }
  const numOnly = str.match(/^\d+$/);
  if (numOnly) return `L-${numOnly[0]}`;
  return 'L-10';
}

export function IncrementMaker({ lang, onBack }: IncrementMakerProps) {
  const { employees: dbEmployees, schoolProfile } = useSchoolData();
  const { isPinned, togglePin } = useUserPrefs();
  const pinned = isPinned('ws:increment');
  const [step, setStep] = useState(0);
  const [peeoOffice, setPeeoOffice] = useState(
    schoolProfile.peeoName || schoolProfile.schoolName || 'Office of PEEO, Govt. Sr. Sec. School, Jaipur'
  );
  const [orderNo, setOrderNo] = useState('PEEO/INC/2026-27/104');
  const [effectiveDate, setEffectiveDate] = useState('2026-07-01');
  const [staff, setStaff] = useState<StaffRecord[]>(SAMPLE_STAFF);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLoadFromLocalDb = () => {
    if (dbEmployees.length === 0) return;
    if (schoolProfile.peeoName || schoolProfile.schoolName) {
      setPeeoOffice(schoolProfile.peeoName || schoolProfile.schoolName);
    }
    const mapped: StaffRecord[] = dbEmployees.map((emp, idx) => {
      const parsedBasic = Number(emp.basicPay);
      const hasBasic = emp.basicPay.trim() !== '' && Number.isFinite(parsedBasic) && parsedBasic > 0;
      const lvl = emp.payLevel ? normalizeLevel(emp.payLevel) : '';
      const statusLower = emp.status.toLowerCase();
      return {
        id: `db-${emp.id}-${idx}`,
        empId: emp.empId,
        name: emp.name,
        post: emp.post,
        level: lvl || 'L-10',
        currentBasic: hasBasic ? Math.round(parsedBasic) : 0,
        joiningDate: emp.joiningDate,
        onProbation: statusLower.includes('prob') || statusLower.includes('fixed'),
      };
    });
    setStaff(mapped);
    setUploadStatus(
      lang === 'hi'
        ? `लोकल डेटाबेस से ${mapped.length} कार्मिक लोड हो गए।`
        : `Loaded ${mapped.length} staff from Local Data Hub (missing values kept blank/0).`
    );
  };

  // Manual Add State
  const [newEmpId, setNewEmpId] = useState('');
  const [newName, setNewName] = useState('');
  const [newPost, setNewPost] = useState('Teacher Gr-III');
  const [newLevel, setNewLevel] = useState('L-10');
  const [newBasic, setNewBasic] = useState('35800');
  const [newDoj, setNewDoj] = useState('2021-07-15');

  const computedRows = useMemo(() => {
    const effYear = Number(effectiveDate.slice(0, 4)) || 2026;
    const nextDate = `${effYear + 1}-07-01`;

    return staff.map((emp) => {
      const serviceMonths = monthsBetween(emp.joiningDate, effectiveDate);
      const autoEligible = !emp.onProbation && serviceMonths >= 6;
      const eligible = emp.forceEligible !== undefined ? emp.forceEligible : autoEligible;
      const inc = getNextIncrementPay(emp.level, emp.currentBasic);
      const newBasicPay = eligible ? inc.nextBasic : emp.currentBasic;
      const diff = newBasicPay - emp.currentBasic;
      const remark = eligible
        ? `Cell ${inc.currentCell} -> ${inc.nextCell}`
        : emp.onProbation
          ? 'Probation (Fixed Pay)'
          : 'Service < 6 Months';

      return {
        ...emp,
        eligible,
        newBasicPay,
        diff,
        nextIncrementDate: eligible ? nextDate : 'On Confirmation',
        remark,
      };
    });
  }, [staff, effectiveDate]);

  const totals = useMemo(() => {
    return computedRows.reduce(
      (acc, r) => ({
        eligibleCount: acc.eligibleCount + (r.eligible ? 1 : 0),
        totalOld: acc.totalOld + r.currentBasic,
        totalNew: acc.totalNew + r.newBasicPay,
        totalDiff: acc.totalDiff + r.diff,
      }),
      { eligibleCount: 0, totalOld: 0, totalNew: 0, totalDiff: 0 }
    );
  }, [computedRows]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

      const parsed: StaffRecord[] = jsonRows
        .map((row, idx) => {
          const keys = Object.keys(row);
          const pick = (patterns: string[]) => {
            const found = keys.find((k) =>
              patterns.some((p) => k.toLowerCase().includes(p.toLowerCase()))
            );
            return found ? row[found] : '';
          };

          const name = String(pick(['name', 'employee name', 'कार्मिक', 'नाम'])).trim();
          if (!name) return null;

          const empId = String(pick(['emp', 'id', 'employee id', 'आईडी']) || `EMP-${idx + 1}`).trim();
          const post = String(pick(['post', 'desig', 'पद']) || 'Teacher').trim();
          const level = normalizeLevel(pick(['level', 'matrix', 'लेवल']));
          const rawBasic = Number(String(pick(['basic', 'pay', 'मूल वेतन'])).replace(/[^0-9.]/g, ''));
          const currentBasic = Number.isFinite(rawBasic) && rawBasic > 0 ? Math.round(rawBasic) : 33800;
          const dojRaw = String(pick(['join', 'doj', 'date', 'तिथि']) || '2020-07-01').trim();
          const joiningDate = /^\d{4}-\d{2}-\d{2}$/.test(dojRaw) ? dojRaw : '2020-07-01';
          const statusStr = String(pick(['status', 'probation', 'remark', 'स्थिति'])).toLowerCase();
          const onProbation = statusStr.includes('prob') || statusStr.includes('fixed') || currentBasic <= 26500 && level === 'L-10';

          return {
            id: `upload-${Date.now()}-${idx}`,
            empId,
            name,
            post,
            level,
            currentBasic,
            joiningDate,
            onProbation,
          };
        })
        .filter((item): item is StaffRecord => item !== null);

      if (parsed.length > 0) {
        setStaff(parsed);
        setUploadStatus(
          lang === 'hi'
            ? `${file.name} से ${parsed.length} कार्मिक स्वतः लोड हो गए।`
            : `Loaded ${parsed.length} staff records from ${file.name}.`
        );
      } else {
        setUploadStatus(
          lang === 'hi'
            ? 'फ़ाइल में मान्य कॉलम नहीं मिले (Name, Emp ID, Level, Basic)।'
            : 'No valid rows detected. Use Name, Emp ID, Level, Basic columns.'
        );
      }
    } catch {
      setUploadStatus(
        lang === 'hi' ? 'फ़ाइल पढ़ने में त्रुटि हुई।' : 'Could not parse uploaded file.'
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadSampleTemplate = () => {
    exportCsvFile(
      ['Emp ID', 'Employee Name', 'Designation', 'Pay Level', 'Current Basic', 'Joining Date', 'Status'],
      SAMPLE_STAFF.map((s) => [
        s.empId,
        s.name,
        s.post,
        s.level,
        s.currentBasic,
        s.joiningDate,
        s.onProbation ? 'Probation' : 'Regular',
      ]),
      'peeo-increment-upload-template.csv'
    );
  };

  const handleAddStaff = () => {
    if (!newName.trim()) return;
    const basicNum = Math.max(10000, Number(newBasic) || 33800);
    setStaff((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        empId: newEmpId.trim() || `RJ${Math.floor(100000 + Math.random() * 900000)}`,
        name: newName.trim(),
        post: newPost.trim() || 'Teacher',
        level: newLevel,
        currentBasic: basicNum,
        joiningDate: newDoj,
        onProbation: false,
      },
    ]);
    setNewEmpId('');
    setNewName('');
  };

  const columns = [
    'S.No',
    'Emp ID',
    'Employee Name',
    'Designation',
    'Level',
    'Existing Basic',
    'New Basic',
    'Inc (+)',
    'Effective Date',
    'Next Inc',
    'Remarks',
  ];

  const tableRows = computedRows.map((r, i) => [
    i + 1,
    r.empId,
    r.name,
    r.post,
    r.level,
    r.currentBasic.toLocaleString('en-IN'),
    r.newBasicPay.toLocaleString('en-IN'),
    r.diff > 0 ? `+${r.diff.toLocaleString('en-IN')}` : '0',
    r.eligible ? effectiveDate : '—',
    r.nextIncrementDate,
    r.remark,
  ]);

  const summaryRow = [
    '',
    'TOTAL',
    `${totals.eligibleCount}/${computedRows.length} Eligible`,
    '',
    '',
    totals.totalOld.toLocaleString('en-IN'),
    totals.totalNew.toLocaleString('en-IN'),
    `+${totals.totalDiff.toLocaleString('en-IN')}`,
    '',
    '',
    '',
  ];

  const handleExportPdf = () => {
    exportTablePdf({
      title: 'PEEO Annual Grade Increment Order Sheet',
      subtitle: `${peeoOffice} | Order No: ${orderNo}`,
      metaRows: [
        { label: 'PEEO Office', value: peeoOffice },
        { label: 'Order No', value: orderNo },
        { label: 'Effective Date', value: effectiveDate },
      ],
      columns,
      rows: tableRows,
      summaryRow,
      notes: [
        'Sanctioned under Rajasthan Civil Services (Revised Pay) Rules, 2017 (1st July annual increment rule with minimum 6 months qualifying service).',
        'Probationers drawing fixed remuneration remain unchanged until confirmation/fixation.',
      ],
      signatures: ['Prepared By (Clerk)', 'Accountant / Checker', 'PEEO / DDO Signature & Seal'],
      orientation: 'landscape',
      fileName: `peeo-increment-order-${effectiveDate}.pdf`,
    });
  };

  const handlePrintHindi = () => {
    printBilingualPdfSheet({
      title: lang === 'hi' ? 'पीईईओ वार्षिक वेतन वृद्धि आदेश प्रपत्र' : 'PEEO Annual Grade Increment Order Sheet',
      subtitle: `${peeoOffice} · ${orderNo}`,
      metaRows: [
        { label: lang === 'hi' ? 'कार्यालय' : 'Office', value: peeoOffice },
        { label: lang === 'hi' ? 'आदेश क्रमांक' : 'Order No', value: orderNo },
        { label: lang === 'hi' ? 'प्रभावी तिथि' : 'Effective Date', value: effectiveDate },
      ],
      columns,
      rows: tableRows,
      summaryRow,
      signatures: lang === 'hi' ? ['लिपिक / तैयारकर्ता', 'पीईईओ / आहरण एवं वितरण अधिकारी'] : ['Prepared By', 'PEEO / DDO'],
      orientation: 'landscape',
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {lang === 'hi' ? 'वापस जाएँ' : 'Back to Hub'}
      </button>

      {/* Dark Emerald-to-Navy Banner */}
      <div className="desk-banner flex flex-col justify-between gap-4 rounded-2xl px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:px-7">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--banner-title)] sm:text-xl">
            {lang === 'hi' ? 'पीईईओ स्वचालित वार्षिक वेतन वृद्धि मेकर' : 'PEEO Auto Annual Increment Maker'}
          </h1>
          <p className="mt-1 text-xs text-[var(--banner-subtitle)] sm:text-sm">
            {lang === 'hi'
              ? 'Excel / CSV डेटा अपलोड करें और 7वें पे-मैट्रिक्स से 1 जुलाई वेतन वृद्धि आदेश PDF तैयार करें'
              : 'Upload Excel / CSV staff data to auto-compute 1st July Rajasthan 7th Pay Matrix increments & export PDF'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => togglePin('ws:increment')}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap ${
              pinned
                ? 'border-amber-300/60 bg-amber-400/20 text-amber-100'
                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
            <span>{pinned ? (lang === 'hi' ? 'पिन' : 'Pinned') : lang === 'hi' ? 'पिन करें' : 'Pin'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStaff(SAMPLE_STAFF);
              setUploadStatus('');
            }}
            title="Reset Sample"
            aria-label="Reset Staff List"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exportCsvFile(columns, tableRows, `peeo-increment-${effectiveDate}.csv`)}
            title="Export CSV"
            aria-label="Export CSV"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <FileSpreadsheet className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handlePrintHindi}
            title="Print Sheet"
            aria-label="Print Increment Order"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-4 text-xs font-bold text-slate-950 hover:opacity-90"
          >
            <FileDown className="h-4 w-4" />
            PDF
          </button>
        </div>
      </div>

      {/* Unified Step-by-Step Progress Bar */}
      <div className="mt-4">
        <StepWizardBar steps={INC_STEPS} currentStep={step} onStepChange={setStep} lang={lang} />
      </div>

      {/* STEP 1: Upload & Order Metadata Strip */}
      {step === 0 && (
      <div className="mt-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                {lang === 'hi' ? 'पीईईओ / विद्यालय कार्यालय नाम' : 'PEEO / School Office'}
              </span>
              <input
                type="text"
                value={peeoOffice}
                onChange={(e) => setPeeoOffice(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                {lang === 'hi' ? 'प्रभावी तिथि' : 'Increment Date'}
              </span>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs"
              />
            </label>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={orderNo}
              onChange={(e) => setOrderNo(e.target.value)}
              placeholder="Order No."
              className="h-9 w-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs"
            />
            <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span>
                {lang === 'hi' ? 'पात्र:' : 'Eligible:'}{' '}
                <strong className="font-mono-tabular text-[var(--accent-primary)]">
                  {totals.eligibleCount}/{computedRows.length}
                </strong>
              </span>
              <span>
                {lang === 'hi' ? 'मासिक वृद्धि:' : 'Monthly Inc:'}{' '}
                <strong className="font-mono-tabular text-emerald-600 dark:text-emerald-400">
                  +₹{totals.totalDiff.toLocaleString('en-IN')}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Excel / CSV Data Upload Box */}
        <div className="flex flex-col justify-between rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">
                {lang === 'hi' ? 'कार्मिक डेटा अपलोड (.xlsx / .csv)' : 'Upload Staff Sheet (.xlsx / .csv)'}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {uploadStatus ||
                  (lang === 'hi'
                    ? 'PayManager / IFMS / ShalaDarpan एक्सेल अपलोड करें'
                    : 'Auto-reads Name, Emp ID, Level, Basic & DOJ')}
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] dark:text-slate-950"
            >
              <Upload className="h-3.5 w-3.5" />
              {lang === 'hi' ? 'फ़ाइल अपलोड करें' : 'Upload File'}
            </button>
            <button
              type="button"
              onClick={handleLoadFromLocalDb}
              disabled={dbEmployees.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-45 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <Database className="h-3.5 w-3.5" />
              <span>DB ({dbEmployees.length})</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSampleTemplate}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <Download className="h-3.5 w-3.5" />
              {lang === 'hi' ? 'सैंपल' : 'Template'}
            </button>
          </div>
        </div>
      </div>
      <StepWizardNavFooter
        currentStep={step}
        totalSteps={INC_STEPS.length}
        onPrev={() => setStep(0)}
        onNext={() => setStep(1)}
        lang={lang}
        nextLabel={lang === 'hi' ? 'चरण 2: स्टाफ सूची जाँचें' : 'Step 2: Review Staff List'}
      />
      </div>
      )}

      {/* STEP 2: Auto-Computed Increment Order Table */}
      {step === 1 && (
      <section className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <th className="border border-[var(--border-subtle)] px-2.5 py-2.5">#</th>
                <th className="border border-[var(--border-subtle)] px-2.5 py-2.5">Emp ID & Name</th>
                <th className="border border-[var(--border-subtle)] px-2.5 py-2.5">Level</th>
                <th className="border border-[var(--border-subtle)] px-2.5 py-2.5">Existing Basic</th>
                <th className="border border-[var(--border-subtle)] px-2.5 py-2.5">New Basic</th>
                <th className="border border-[var(--border-subtle)] px-2.5 py-2.5">Increment</th>
                <th className="border border-[var(--border-subtle)] px-2.5 py-2.5">Status</th>
                <th className="border border-[var(--border-subtle)] px-2 py-2.5 text-center">Del</th>
              </tr>
            </thead>
            <tbody>
              {computedRows.map((row, idx) => (
                <tr key={row.id} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="border border-[var(--border-subtle)] px-2.5 py-2 font-mono-tabular">
                    {idx + 1}
                  </td>
                  <td className="border border-[var(--border-subtle)] px-2.5 py-2">
                    <p className="font-semibold text-[var(--text-primary)]">{row.name}</p>
                    <p className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      {row.empId} · {row.post}
                    </p>
                  </td>
                  <td className="border border-[var(--border-subtle)] px-2.5 py-2">
                    <select
                      value={row.level}
                      onChange={(e) =>
                        setStaff((prev) =>
                          prev.map((s) => (s.id === row.id ? { ...s, level: e.target.value } : s))
                        )
                      }
                      aria-label={`Pay level for ${row.name}`}
                      className="h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 font-mono-tabular text-xs"
                    >
                      {RAJASTHAN_PAY_MATRIX.map((lvl) => (
                        <option key={lvl.level} value={lvl.level}>
                          {lvl.level}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-[var(--border-subtle)] px-2.5 py-2">
                    <input
                      type="number"
                      step={100}
                      value={row.currentBasic}
                      onChange={(e) =>
                        setStaff((prev) =>
                          prev.map((s) =>
                            s.id === row.id ? { ...s, currentBasic: Math.max(0, Number(e.target.value) || 0) } : s
                          )
                        )
                      }
                      aria-label={`Current basic for ${row.name}`}
                      className="h-7 w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                    />
                  </td>
                  <td className="border border-[var(--border-subtle)] px-2.5 py-2 font-mono-tabular font-bold text-[var(--accent-primary)]">
                    ₹{row.newBasicPay.toLocaleString('en-IN')}
                  </td>
                  <td className="border border-[var(--border-subtle)] px-2.5 py-2 font-mono-tabular font-semibold text-emerald-600 dark:text-emerald-400">
                    {row.diff > 0 ? `+₹${row.diff.toLocaleString('en-IN')}` : '₹0'}
                  </td>
                  <td className="border border-[var(--border-subtle)] px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() =>
                        setStaff((prev) =>
                          prev.map((s) =>
                            s.id === row.id ? { ...s, forceEligible: !row.eligible } : s
                          )
                        )
                      }
                      className={`text-left text-[11px] font-semibold ${
                        row.eligible
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {row.remark}
                    </button>
                  </td>
                  <td className="border border-[var(--border-subtle)] px-2 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => setStaff((prev) => prev.filter((s) => s.id !== row.id))}
                      aria-label={`Delete ${row.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Inline Add Employee Row */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-7">
          <input
            type="text"
            value={newEmpId}
            onChange={(e) => setNewEmpId(e.target.value)}
            placeholder="Emp ID"
            className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs"
          />
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={lang === 'hi' ? 'कार्मिक नाम' : 'Employee Name'}
            className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs sm:col-span-2"
          />
          <input
            type="text"
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Post"
            className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
          />
          <select
            value={newLevel}
            onChange={(e) => setNewLevel(e.target.value)}
            aria-label="New Employee Pay Level"
            className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
          >
            {RAJASTHAN_PAY_MATRIX.map((lvl) => (
              <option key={lvl.level} value={lvl.level}>
                {lvl.level}
              </option>
            ))}
          </select>
          <input
            type="number"
            step={100}
            value={newBasic}
            onChange={(e) => setNewBasic(e.target.value)}
            placeholder="Basic"
            className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs"
          />
          <button
            type="button"
            onClick={handleAddStaff}
            className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] dark:text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'जोड़ें' : 'Add'}
          </button>
        </div>

        <StepWizardNavFooter
          currentStep={step}
          totalSteps={INC_STEPS.length}
          onPrev={() => setStep(0)}
          onNext={() => setStep(2)}
          lang={lang}
          nextLabel={lang === 'hi' ? 'चरण 3: प्रीव्यू एवं PDF' : 'Step 3: Preview & Export'}
        />
      </section>
      )}

      {/* STEP 3: PREVIEW & PRINT / PDF */}
      {step === 2 && (
        <section className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {lang === 'hi' ? 'पीईईओ वार्षिक वेतन वृद्धि आदेश — प्रीव्यू' : 'PEEO Annual Increment Order — Preview'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {peeoOffice} · {orderNo} · {effectiveDate} · {totals.eligibleCount}/{computedRows.length} {lang === 'hi' ? 'पात्र' : 'Eligible'} (+₹{totals.totalDiff.toLocaleString('en-IN')})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrintHindi}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <Printer className="h-4 w-4" />
                <span>{lang === 'hi' ? 'प्रिंट / हिंदी PDF' : 'Print Order'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
              >
                <FileDown className="h-4 w-4" />
                <span>{lang === 'hi' ? 'आदेश PDF डाउनलोड' : 'Download Order PDF'}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                <tr>
                  {columns.map((c) => (
                    <th key={c} className="border-b border-[var(--border-subtle)] px-2.5 py-2 font-bold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {tableRows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((val, cIdx) => (
                      <td key={cIdx} className={`px-2.5 py-2 ${cIdx >= 4 && cIdx <= 7 ? 'font-mono-tabular' : ''}`}>
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-[var(--bg-canvas)] font-bold">
                  {summaryRow.map((val, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-2.5 font-mono-tabular text-[var(--accent-primary)]">
                      {val}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={INC_STEPS.length}
            onPrev={() => setStep(1)}
            onNext={() => setStep(2)}
            lang={lang}
            prevLabel={lang === 'hi' ? 'स्टाफ सूची संपादित करें' : 'Edit Staff List'}
          />
        </section>
      )}
    </div>
  );
}
