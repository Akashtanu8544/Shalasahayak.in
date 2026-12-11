import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckSquare,
  Database,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  Plus,
  Printer,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { exportSimpleTableXlsx } from '../utils/xlsxExport';

interface PeeoOrderMakerProps {
  lang: Language;
  initialTab: 'class-teacher' | 'verification';
  onBack: () => void;
  onOpenDataHub: () => void;
}

interface ClassTeacherAssignment {
  id: string;
  empId: string;
  teacherName: string;
  post: string;
  subject: string;
  className: string;
  section: string;
  roomNo: string;
  remarks: string;
}

const VERIFICATION_ITEMS = [
  {
    id: 'v1',
    en: 'ShalaDarpan Staff Profile & Post Mapping Verified',
    hi: 'शालादर्पण कार्मिक प्रोफ़ाइल एवं पद मैपिंग सत्यापित',
  },
  {
    id: 'v2',
    en: 'Student Enrollment, SR Register & PEN/APAAR Matched',
    hi: 'विद्यार्थी नामांकन, एसआर रजिस्टर एवं PEN/APAAR मिलान पूर्ण',
  },
  {
    id: 'v3',
    en: 'UDISE+ School Infrastructure & Wash Facility Updated',
    hi: 'UDISE+ विद्यालय भौतिक संसाधन एवं स्वच्छता विवरण अद्यतन',
  },
  {
    id: 'v4',
    en: 'IFMS 3.0 / PayManager Employee Pay Matrix Reconciled',
    hi: 'IFMS 3.0 / पे-मैनेजर कार्मिक वेतन मैट्रिक्स सत्यापित',
  },
  {
    id: 'v5',
    en: 'FTB Textbook, Scholarship & Transport Eligibility Checked',
    hi: 'निःशुल्क पाठ्यपुस्तक, छात्रवृत्ति एवं ट्रांसपोर्ट पात्रता जांच पूर्ण',
  },
];

export function PeeoOrderMaker({
  lang,
  initialTab,
  onBack,
  onOpenDataHub,
}: PeeoOrderMakerProps) {
  const { schoolProfile, employees, students } = useSchoolData();
  const [activeTab, setActiveTab] = useState<'class-teacher' | 'verification'>(initialTab);

  // Common order header — strictly auto-filled ONLY from schoolProfile if present, else blank
  const [schoolName, setSchoolName] = useState(schoolProfile.schoolName);
  const [peeoOffice, setPeeoOffice] = useState(schoolProfile.peeoName);
  const [orderNo, setOrderNo] = useState('');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().slice(0, 10));
  const [session, setSession] = useState(schoolProfile.session);

  // Class Teacher Assignments
  const [assignments, setAssignments] = useState<ClassTeacherAssignment[]>(() => {
    if (employees.length > 0) {
      return employees.slice(0, 6).map((emp, idx) => ({
        id: `ct-${emp.id}`,
        empId: emp.empId,
        teacherName: emp.name,
        post: emp.post,
        subject: emp.subject,
        className: `Class ${idx + 6}`,
        section: 'A',
        roomNo: '',
        remarks: '',
      }));
    }
    return [
      {
        id: 'ct-blank-1',
        empId: '',
        teacherName: '',
        post: '',
        subject: '',
        className: 'Class 6',
        section: 'A',
        roomNo: '',
        remarks: '',
      },
    ];
  });

  // Verification checklist state
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({
    v1: true,
    v2: true,
    v3: true,
    v4: false,
    v5: false,
  });
  const [verificationRemarks, setVerificationRemarks] = useState('');
  const [verifierName, setVerifierName] = useState('');
  const [verifierPost, setVerifierPost] = useState('');

  const studentSummaryByClass = useMemo(() => {
    const map = new Map<string, { total: number; boys: number; girls: number; penFilled: number }>();
    students.forEach((s) => {
      const cls = s.className || 'Unspecified';
      const cur = map.get(cls) ?? { total: 0, boys: 0, girls: 0, penFilled: 0 };
      cur.total += 1;
      const g = s.gender.toLowerCase();
      if (g.startsWith('m') || g.includes('boy') || g.includes('पु')) cur.boys += 1;
      if (g.startsWith('f') || g.includes('girl') || g.includes('म') || g.includes('बा')) cur.girls += 1;
      if (s.penAadhaar.trim()) cur.penFilled += 1;
      map.set(cls, cur);
    });
    return Array.from(map.entries());
  }, [students]);

  const syncFromLocalDb = () => {
    if (schoolProfile.schoolName) setSchoolName(schoolProfile.schoolName);
    if (schoolProfile.peeoName) setPeeoOffice(schoolProfile.peeoName);
    if (schoolProfile.session) setSession(schoolProfile.session);

    if (employees.length > 0) {
      setAssignments(
        employees.map((emp, idx) => ({
          id: `ct-${emp.id}-${idx}`,
          empId: emp.empId,
          teacherName: emp.name,
          post: emp.post,
          subject: emp.subject,
          className: '',
          section: '',
          roomNo: '',
          remarks: '',
        }))
      );
    }
  };

  const handleSelectEmployeeForRow = (rowId: string, employeeId: string) => {
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp) return;
    // STRICT BLANK-FIELD RULE: copy exact fields from DB (blank stays blank)
    setAssignments((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
              ...row,
              empId: emp.empId,
              teacherName: emp.name,
              post: emp.post,
              subject: emp.subject,
            }
          : row
      )
    );
  };

  const updateRow = (rowId: string, field: keyof ClassTeacherAssignment, value: string) => {
    setAssignments((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, [field]: value } : row))
    );
  };

  const addRow = () => {
    setAssignments((prev) => [
      ...prev,
      {
        id: `ct-${Date.now()}`,
        empId: '',
        teacherName: '',
        post: '',
        subject: '',
        className: '',
        section: '',
        roomNo: '',
        remarks: '',
      },
    ]);
  };

  const removeRow = (rowId: string) => {
    setAssignments((prev) => prev.filter((r) => r.id !== rowId));
  };

  const exportClassTeacherPdf = (mode: 'download' | 'print') => {
    const payload = {
      title:
        lang === 'en'
          ? 'OFFICE ORDER — CLASS TEACHER APPOINTMENT'
          : 'कार्यालय आदेश — कक्षाध्यापक नियुक्ति',
      subtitle: schoolName || peeoOffice || 'Department of School Education, Rajasthan',
      metaRows: [
        { label: lang === 'en' ? 'School' : 'विद्यालय', value: schoolName },
        { label: lang === 'en' ? 'PEEO Office' : 'पीईईओ कार्यालय', value: peeoOffice },
        { label: lang === 'en' ? 'Order No.' : 'क्रमांक', value: orderNo },
        { label: lang === 'en' ? 'Date' : 'दिनांक', value: orderDate },
        { label: lang === 'en' ? 'Session' : 'सत्र', value: session },
      ],
      columns: [
        'S.No',
        'Emp ID',
        lang === 'en' ? 'Teacher Name' : 'शिक्षक का नाम',
        lang === 'en' ? 'Post' : 'पद',
        lang === 'en' ? 'Subject' : 'विषय',
        lang === 'en' ? 'Class' : 'कक्षा',
        lang === 'en' ? 'Sec' : 'वर्ग',
        lang === 'en' ? 'Room' : 'कक्ष',
        lang === 'en' ? 'Remarks' : 'विशेष',
      ],
      rows: assignments.map((r, i) => [
        i + 1,
        r.empId,
        r.teacherName,
        r.post,
        r.subject,
        r.className,
        r.section,
        r.roomNo,
        r.remarks,
      ]),
      notes: [
        lang === 'en'
          ? 'All nominated class teachers shall maintain daily attendance, Period 1 class duty, SR verification, and ShalaDarpan updates.'
          : 'समस्त नियुक्त कक्षाध्यापक दैनिक उपस्थिति, प्रथम कालांश दायित्व, एसआर सत्यापन एवं शालादर्पण अद्यतन सुनिश्चित करेंगे।',
      ],
      signatures: [
        lang === 'en' ? 'Time Table / Academic Incharge' : 'अकादमिक प्रभारी',
        lang === 'en' ? 'Principal / PEEO' : 'प्रधानाचार्य / पीईईओ',
      ],
      orientation: 'landscape' as const,
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({ ...payload, fileName: `class-teacher-order-${session || 'session'}.pdf` });
    }
  };

  const exportVerificationPdf = (mode: 'download' | 'print') => {
    const checklistRows = VERIFICATION_ITEMS.map((item, idx) => [
      idx + 1,
      lang === 'en' ? item.en : item.hi,
      checkedMap[item.id]
        ? lang === 'en'
          ? 'VERIFIED'
          : 'सत्यापित'
        : lang === 'en'
          ? 'PENDING'
          : 'लंबित',
    ]);

    const classRows = studentSummaryByClass.map(([cls, stat], i) => [
      VERIFICATION_ITEMS.length + i + 1,
      `${cls} — Total: ${stat.total} | Boys: ${stat.boys} | Girls: ${stat.girls} | PEN Filled: ${stat.penFilled}`,
      stat.penFilled === stat.total ? 'COMPLETE' : 'CHECK PEN',
    ]);

    const payload = {
      title:
        lang === 'en'
          ? 'SCHOOL DATA VERIFICATION CERTIFICATE & ORDER'
          : 'विद्यालय डेटा सत्यापन प्रमाण-पत्र एवं आदेश',
      subtitle: schoolName || peeoOffice || 'Rajasthan School Education Verification Desk',
      metaRows: [
        { label: lang === 'en' ? 'School Name' : 'विद्यालय', value: schoolName },
        { label: 'UDISE+ Code', value: schoolProfile.udiseCode },
        { label: lang === 'en' ? 'PEEO / Block' : 'पीईईओ / ब्लॉक', value: peeoOffice || schoolProfile.block },
        { label: lang === 'en' ? 'Order No.' : 'क्रमांक', value: orderNo },
        { label: lang === 'en' ? 'Date' : 'दिनांक', value: orderDate },
        {
          label: lang === 'en' ? 'DB Strength' : 'डेटा संख्या',
          value: `Staff: ${employees.length} | Students: ${students.length}`,
        },
        { label: lang === 'en' ? 'Verified By' : 'सत्यापनकर्ता', value: verifierName },
        { label: lang === 'en' ? 'Designation' : 'पदनाम', value: verifierPost },
      ],
      columns: [
        '#',
        lang === 'en' ? 'Verification Head / Class Summary' : 'सत्यापन बिंदु / कक्षा सारांश',
        lang === 'en' ? 'Status' : 'स्थिति',
      ],
      rows: [...checklistRows, ...classRows],
      notes: verificationRemarks ? [verificationRemarks] : [],
      signatures: [
        lang === 'en' ? 'Data Verification Officer' : 'डेटा सत्यापन प्रभारी',
        lang === 'en' ? 'Principal / PEEO' : 'प्रधानाचार्य / पीईईओ',
      ],
      orientation: 'portrait' as const,
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({
        ...payload,
        fileName: `school-data-verification-${orderDate}.pdf`,
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      {/* Banner */}
      <div className="desk-banner rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#f6c445] sm:text-xl">
                {activeTab === 'class-teacher'
                  ? lang === 'en'
                    ? 'Class Teacher Order Maker'
                    : 'कक्षाध्यापक नियुक्ति आदेश मेकर'
                  : lang === 'en'
                    ? 'School Data Verification & Order Maker'
                    : 'विद्यालय डेटा सत्यापन एवं आदेश मेकर'}
              </h1>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'PEEO / Principal Office Desk • Auto-fills from Local DB (blank fields stay blank)'
                  : 'पीईईओ / प्रधानाचार्य डेस्क • लोकल डेटाबेस से स्वतः भरें'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenDataHub}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Database className="h-4 w-4 text-[#f6c445]" />
              <span>
                {lang === 'en' ? 'Local DB' : 'डेटाबेस'} ({employees.length}/{students.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                activeTab === 'class-teacher'
                  ? exportClassTeacherPdf('download')
                  : exportVerificationPdf('download')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>PDF</span>
            </button>
            {activeTab === 'class-teacher' && (
              <button
                type="button"
                onClick={() =>
                  void exportSimpleTableXlsx({
                    title:
                      lang === 'en'
                        ? 'CLASS TEACHER ASSIGNMENT ORDER'
                        : 'कक्षाध्यापक नियुक्ति आदेश',
                    subtitle: [schoolName, peeoOffice].filter(Boolean).join(' • '),
                    metaLine: [
                      orderNo ? `Order No: ${orderNo}` : '',
                      orderDate ? `Date: ${orderDate}` : '',
                      session ? `Session: ${session}` : '',
                    ]
                      .filter(Boolean)
                      .join('  |  '),
                    sheetName: 'Class Teacher Order',
                    columns: [
                      '#',
                      'Emp ID',
                      lang === 'en' ? 'Teacher Name' : 'शिक्षक का नाम',
                      lang === 'en' ? 'Post' : 'पद',
                      lang === 'en' ? 'Subject' : 'विषय',
                      lang === 'en' ? 'Class' : 'कक्षा',
                      lang === 'en' ? 'Section' : 'वर्ग',
                      lang === 'en' ? 'Room No.' : 'कक्ष',
                      lang === 'en' ? 'Remarks' : 'टिप्पणी',
                    ],
                    rows: assignments.map((a, idx) => [
                      idx + 1,
                      a.empId,
                      a.teacherName,
                      a.post,
                      a.subject,
                      a.className,
                      a.section,
                      a.roomNo,
                      a.remarks,
                    ]),
                    fileName: `class-teacher-order-${session || '2026-27'}.xlsx`,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/45 bg-emerald-500/25 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500/35"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>XLSX</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                activeTab === 'class-teacher'
                  ? exportClassTeacherPdf('print')
                  : exportVerificationPdf('print')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Hindi Print' : 'प्रिंट'}</span>
            </button>
          </div>
        </div>

        {/* Sub-module switcher */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => setActiveTab('class-teacher')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'class-teacher'
                ? 'bg-[#f6c445] text-slate-950'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>{lang === 'en' ? 'Class Teacher Order' : 'कक्षाध्यापक आदेश'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('verification')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'verification'
                ? 'bg-[#f6c445] text-slate-950'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{lang === 'en' ? 'School Data Verification' : 'विद्यालय डेटा सत्यापन'}</span>
          </button>
        </div>
      </div>

      {/* Common Official Order Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block space-y-1 lg:col-span-2">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {lang === 'en' ? 'School Name' : 'विद्यालय का नाम'}
            </span>
            <input
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder=""
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {lang === 'en' ? 'PEEO Office' : 'पीईईओ कार्यालय'}
            </span>
            <input
              value={peeoOffice}
              onChange={(e) => setPeeoOffice(e.target.value)}
              placeholder=""
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {lang === 'en' ? 'Order No.' : 'आदेश क्रमांक'}
            </span>
            <input
              value={orderNo}
              onChange={(e) => setOrderNo(e.target.value)}
              placeholder=""
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {lang === 'en' ? 'Order Date' : 'आदेश दिनांक'}
            </span>
            <input
              type="date"
              value={orderDate}
              onChange={(e) => setOrderDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </label>
        </div>
      </div>

      {/* Tab 1: Class Teacher Order Maker */}
      {activeTab === 'class-teacher' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={syncFromLocalDb}
                disabled={employees.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b453c] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#08352e] disabled:opacity-40"
              >
                <Database className="h-4 w-4" />
                <span>
                  {lang === 'en'
                    ? `Load All Staff from Local DB (${employees.length})`
                    : `लोकल डेटाबेस से सभी शिक्षक लोड करें (${employees.length})`}
                </span>
              </button>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                <span>{lang === 'en' ? 'Add Class Row' : 'कक्षा जोड़ें'}</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void exportSimpleTableXlsx({
                    title:
                      lang === 'en'
                        ? 'CLASS TEACHER ASSIGNMENT ORDER'
                        : 'कक्षाध्यापक नियुक्ति आदेश',
                    subtitle: [schoolName, peeoOffice].filter(Boolean).join(' • '),
                    metaLine: [
                      orderNo ? `Order No: ${orderNo}` : '',
                      orderDate ? `Date: ${orderDate}` : '',
                      session ? `Session: ${session}` : '',
                    ]
                      .filter(Boolean)
                      .join('  |  '),
                    sheetName: 'Class Teacher Order',
                    columns: [
                      '#',
                      'Emp ID',
                      'Teacher',
                      'Post',
                      'Subject',
                      'Class',
                      'Section',
                      'Room',
                      'Remarks',
                    ],
                    rows: assignments.map((a, idx) => [
                      idx + 1,
                      a.empId,
                      a.teacherName,
                      a.post,
                      a.subject,
                      a.className,
                      a.section,
                      a.roomNo,
                      a.remarks,
                    ]),
                    fileName: `class-teacher-order-${session || '2026-27'}.xlsx`,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>XLSX</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  exportCsvFile(
                    ['EmpID', 'Teacher', 'Post', 'Subject', 'Class', 'Section', 'Room', 'Remarks'],
                    assignments.map((a) => [
                      a.empId,
                      a.teacherName,
                      a.post,
                      a.subject,
                      a.className,
                      a.section,
                      a.roomNo,
                      a.remarks,
                    ]),
                    'class-teacher-order.csv'
                  )
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[900px] border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
                <tr>
                  <th className="px-2.5 py-2.5">#</th>
                  {employees.length > 0 && (
                    <th className="px-2.5 py-2.5">{lang === 'en' ? 'Pick DB Staff' : 'डेटाबेस चुनें'}</th>
                  )}
                  <th className="px-2.5 py-2.5">Emp ID</th>
                  <th className="px-2.5 py-2.5">{lang === 'en' ? 'Teacher Name' : 'शिक्षक नाम'}</th>
                  <th className="px-2.5 py-2.5">{lang === 'en' ? 'Post' : 'पद'}</th>
                  <th className="px-2.5 py-2.5">{lang === 'en' ? 'Subject' : 'विषय'}</th>
                  <th className="px-2.5 py-2.5">{lang === 'en' ? 'Class' : 'कक्षा'}</th>
                  <th className="px-2.5 py-2.5">{lang === 'en' ? 'Sec' : 'वर्ग'}</th>
                  <th className="px-2.5 py-2.5">{lang === 'en' ? 'Room' : 'कक्ष'}</th>
                  <th className="px-2.5 py-2.5 text-center">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {assignments.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="px-2.5 py-2 font-mono-tabular text-slate-400">{idx + 1}</td>
                    {employees.length > 0 && (
                      <td className="px-2 py-1.5">
                        <select
                          defaultValue=""
                          onChange={(e) => handleSelectEmployeeForRow(row.id, e.target.value)}
                          className="w-36 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                        >
                          <option value="">{lang === 'en' ? 'Select...' : 'चुनें...'}</option>
                          {employees.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.name || emp.empId}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td className="px-2 py-1.5">
                      <input
                        value={row.empId}
                        onChange={(e) => updateRow(row.id, 'empId', e.target.value)}
                        className="w-28 rounded-lg border border-slate-200 bg-transparent px-2 py-1 font-mono-tabular text-xs dark:border-slate-700"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        value={row.teacherName}
                        onChange={(e) => updateRow(row.id, 'teacherName', e.target.value)}
                        className="w-40 rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs font-medium dark:border-slate-700"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        value={row.post}
                        onChange={(e) => updateRow(row.id, 'post', e.target.value)}
                        className="w-28 rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-slate-700"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        value={row.subject}
                        onChange={(e) => updateRow(row.id, 'subject', e.target.value)}
                        className="w-24 rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-slate-700"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        value={row.className}
                        onChange={(e) => updateRow(row.id, 'className', e.target.value)}
                        className="w-20 rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-slate-700"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        value={row.section}
                        onChange={(e) => updateRow(row.id, 'section', e.target.value)}
                        className="w-12 rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-slate-700"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        value={row.roomNo}
                        onChange={(e) => updateRow(row.id, 'roomNo', e.target.value)}
                        className="w-16 rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-slate-700"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: School Data Verification Order Maker */}
      {activeTab === 'verification' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-[#0b453c] dark:text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'en' ? 'Verification Checklist' : 'सत्यापन जांच सूची'}
              </h2>
            </div>

            <div className="space-y-2.5">
              {VERIFICATION_ITEMS.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedMap[item.id])}
                    onChange={(e) =>
                      setCheckedMap((prev) => ({ ...prev, [item.id]: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0b453c]"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {lang === 'en' ? item.en : item.hi}
                  </span>
                </label>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-500">
                  {lang === 'en' ? 'Verifier Officer (Optional from DB)' : 'सत्यापन अधिकारी'}
                </span>
                <select
                  value=""
                  onChange={(e) => {
                    const emp = employees.find((x) => x.id === e.target.value);
                    if (emp) {
                      setVerifierName(emp.name);
                      setVerifierPost(emp.post);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="">
                    {lang === 'en' ? 'Pick employee from Local DB...' : 'लोकल डेटाबेस से चुनें...'}
                  </option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name || emp.empId}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-500">
                  {lang === 'en' ? 'Officer Name' : 'अधिकारी का नाम'}
                </span>
                <input
                  value={verifierName}
                  onChange={(e) => setVerifierName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-500">
                {lang === 'en' ? 'Officer Post / Remarks' : 'पदनाम एवं टिप्पणी'}
              </span>
              <input
                value={verificationRemarks}
                onChange={(e) => setVerificationRemarks(e.target.value)}
                placeholder=""
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#0b453c] dark:text-emerald-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'en' ? 'Live Local DB Enrollment Audit' : 'लोकल डेटाबेस नामांकन सारांश'}
                </h2>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {employees.length} Staff • {students.length} Students
              </span>
            </div>

            {studentSummaryByClass.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400 dark:border-slate-700">
                {lang === 'en'
                  ? 'Import students in Local Data Hub to auto-audit class-wise strength and PEN/Aadhaar gaps.'
                  : 'कक्षा-वार नामांकन व PEN सत्यापन हेतु लोकल डेटा हब में विद्यार्थी डेटा इम्पोर्ट करें।'}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80">
                    <tr>
                      <th className="px-3 py-2">{lang === 'en' ? 'Class' : 'कक्षा'}</th>
                      <th className="px-3 py-2 text-right">{lang === 'en' ? 'Total' : 'कुल'}</th>
                      <th className="px-3 py-2 text-right">{lang === 'en' ? 'Boys' : 'छात्र'}</th>
                      <th className="px-3 py-2 text-right">{lang === 'en' ? 'Girls' : 'छात्रा'}</th>
                      <th className="px-3 py-2 text-right">PEN OK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono-tabular dark:divide-slate-800">
                    {studentSummaryByClass.map(([cls, stat]) => (
                      <tr key={cls}>
                        <td className="px-3 py-2 font-sans font-semibold">{cls}</td>
                        <td className="px-3 py-2 text-right">{stat.total}</td>
                        <td className="px-3 py-2 text-right">{stat.boys}</td>
                        <td className="px-3 py-2 text-right">{stat.girls}</td>
                        <td className="px-3 py-2 text-right">
                          <span
                            className={
                              stat.penFilled === stat.total
                                ? 'font-bold text-emerald-600'
                                : 'font-bold text-amber-600'
                            }
                          >
                            {stat.penFilled}/{stat.total}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
