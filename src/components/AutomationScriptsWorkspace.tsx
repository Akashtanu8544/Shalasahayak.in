import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Cpu,
  Database,
  FileDown,
  FileSpreadsheet,
  Printer,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

export type SdToolTab = 'sd-ict' | 'sd-attendance' | 'sd-marks' | 'sd-admission';

interface AutomationScriptsWorkspaceProps {
  lang: Language;
  initialTab: SdToolTab;
  onBack: () => void;
  onOpenDataHub: () => void;
}

export function AutomationScriptsWorkspace({
  lang,
  initialTab,
  onBack,
  onOpenDataHub,
}: AutomationScriptsWorkspaceProps) {
  const { schoolProfile, employees, students } = useSchoolData();
  const [activeTab, setActiveTab] = useState<SdToolTab>(initialTab);
  const [copied, setCopied] = useState(false);

  // ICT Smart Lab Fields
  const [ictDate, setIctDate] = useState(new Date().toISOString().slice(0, 10));
  const [ictClass, setIctClass] = useState('Class 8');
  const [ictTopic, setIctTopic] = useState('NCERT Digital Smart Board Module');
  const [ictPeriods, setIctPeriods] = useState('2');
  const [ictPresent, setIctPresent] = useState('34');

  // Staff Attendance Status Map
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [staffStatus, setStaffStatus] = useState<Record<string, string>>({});

  // Marks Auto Update Map
  const [marksExam, setMarksExam] = useState('First Test (10 Marks)');
  const [marksSubject, setMarksSubject] = useState('Mathematics');
  const [studentMarks, setStudentMarks] = useState<Record<string, string>>({});

  const generatedScript = useMemo(() => {
    if (activeTab === 'sd-ict') {
      return `// ShalaDarpan Smart ICT Lab Auto-Entry Helper\n(function(){\n  const data = ${JSON.stringify(
        {
          date: ictDate,
          className: ictClass,
          topic: ictTopic,
          periods: ictPeriods,
          studentsPresent: ictPresent,
        },
        null,
        2
      )};\n  console.log('[ShalaSahayak ICT Helper]', data);\n  document.querySelectorAll('input[type="text"], textarea').forEach(el => {\n    if (/topic|activity/i.test(el.name + el.id)) { el.value = data.topic; el.dispatchEvent(new Event('input', {bubbles:true})); }\n    if (/student|count/i.test(el.name + el.id)) { el.value = data.studentsPresent; el.dispatchEvent(new Event('input', {bubbles:true})); }\n  });\n})();`;
    }

    if (activeTab === 'sd-attendance') {
      const payload = employees.map((e) => ({
        empId: e.empId,
        name: e.name,
        status: staffStatus[e.id] || 'Present',
      }));
      return `// ShalaDarpan Daily Staff Attendance Auto-Selector (${attendanceDate})\n(function(){\n  const list = ${JSON.stringify(payload, null, 2)};\n  document.querySelectorAll('table tr').forEach(tr => {\n    const text = tr.innerText || '';\n    const match = list.find(item => (item.empId && text.includes(item.empId)) || (item.name && text.includes(item.name)));\n    if (!match) return;\n    const sel = tr.querySelector('select');\n    if (sel) {\n      const opt = Array.from(sel.options).find(o => o.text.toLowerCase().includes(match.status.toLowerCase()));\n      if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event('change', {bubbles:true})); }\n    }\n  });\n})();`;
    }

    if (activeTab === 'sd-marks') {
      const payload = students.map((s) => ({
        srNo: s.srNo,
        rollNo: s.rollNo,
        name: s.name,
        marks: studentMarks[s.id] ?? '',
      }));
      return `// ShalaDarpan Marks Auto Update Helper (${marksExam} - ${marksSubject})\n(function(){\n  const marksList = ${JSON.stringify(payload, null, 2)};\n  document.querySelectorAll('table tr').forEach(tr => {\n    const rowText = tr.innerText || '';\n    const stu = marksList.find(s => (s.srNo && rowText.includes(s.srNo)) || (s.name && rowText.includes(s.name)));\n    if (!stu || stu.marks === '') return;\n    const inp = tr.querySelector('input[type="text"], input[type="number"]');\n    if (inp) { inp.value = stu.marks; inp.dispatchEvent(new Event('input', {bubbles:true})); }\n  });\n})();`;
    }

    // sd-admission
    const firstBatch = students.slice(0, 15).map((s) => ({
      srNo: s.srNo,
      name: s.name,
      fatherName: s.fatherName,
      motherName: s.motherName,
      dob: s.dob,
      gender: s.gender,
      category: s.category,
      className: s.className,
    }));
    return `// ShalaDarpan Admission Auto Filler Batch Queue\nwindow.__SHALA_SAHAYAK_ADMISSIONS__ = ${JSON.stringify(firstBatch, null, 2)};\nwindow.fillAdmissionRow = function(index = 0){\n  const r = window.__SHALA_SAHAYAK_ADMISSIONS__[index];\n  if (!r) return;\n  const set = (re, val) => {\n    if (!val) return;\n    const el = Array.from(document.querySelectorAll('input,select')).find(i => re.test((i.id + i.name).toLowerCase()));\n    if (el) { el.value = val; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); }\n  };\n  set(/srno|scholar/, r.srNo);\n  set(/studentname|txtname/, r.name);\n  set(/father/, r.fatherName);\n  set(/mother/, r.motherName);\n  set(/dob|birth/, r.dob);\n};\nconsole.log('Loaded', window.__SHALA_SAHAYAK_ADMISSIONS__.length, 'students. Run fillAdmissionRow(0).');`;
  }, [
    activeTab,
    ictDate,
    ictClass,
    ictTopic,
    ictPeriods,
    ictPresent,
    employees,
    staffStatus,
    attendanceDate,
    students,
    studentMarks,
    marksExam,
    marksSubject,
  ]);

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(generatedScript);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const exportStagingPdf = (mode: 'download' | 'print') => {
    let title = 'SHALADARPAN AUTOMATION BATCH SHEET';
    let columns: string[] = [];
    let rows: (string | number)[][] = [];
    let fileName = 'shaladarpan-batch.pdf';

    if (activeTab === 'sd-ict') {
      title = 'SHALADARPAN SMART ICT LAB REGISTER ENTRY';
      columns = ['Date', 'Class', 'Digital Topic / Content', 'Periods', 'Students Present'];
      rows = [[ictDate, ictClass, ictTopic, ictPeriods, ictPresent]];
      fileName = `sd-ict-log-${ictDate}.pdf`;
    } else if (activeTab === 'sd-attendance') {
      title = 'SHALADARPAN DAILY STAFF ATTENDANCE SHEET';
      columns = ['#', 'Emp ID', 'Employee Name', 'Post', 'Attendance Status'];
      rows = employees.map((e, i) => [i + 1, e.empId, e.name, e.post, staffStatus[e.id] || 'Present']);
      fileName = `sd-staff-attendance-${attendanceDate}.pdf`;
    } else if (activeTab === 'sd-marks') {
      title = `SHALADARPAN MARKS ENTRY SHEET — ${marksSubject}`;
      columns = ['#', 'SR No', 'Roll', 'Student Name', 'Class', 'Marks'];
      rows = students.map((s, i) => [i + 1, s.srNo, s.rollNo, s.name, s.className, studentMarks[s.id] ?? '']);
      fileName = `sd-marks-${marksSubject.toLowerCase()}.pdf`;
    } else {
      title = 'SHALADARPAN ADMISSION AUTO-FILL VERIFICATION REGISTER';
      columns = ['#', 'SR No', 'Student Name', 'Class', 'Father Name', 'DOB', 'Gender', 'Cat'];
      rows = students.map((s, i) => [
        i + 1,
        s.srNo,
        s.name,
        s.className,
        s.fatherName,
        s.dob,
        s.gender,
        s.category,
      ]);
      fileName = 'sd-admission-batch.pdf';
    }

    const payload = {
      title,
      subtitle: schoolProfile.schoolName || 'ShalaDarpan Portal Helper Desk',
      metaRows: [
        { label: 'School', value: schoolProfile.schoolName },
        { label: 'UDISE', value: schoolProfile.udiseCode },
        { label: 'Records', value: String(rows.length) },
      ],
      columns,
      rows,
      signatures: ['ShalaDarpan Incharge', 'Principal / HM'],
      orientation: 'landscape' as const,
    };

    if (mode === 'print') printBilingualPdfSheet(payload);
    else exportTablePdf({ ...payload, fileName });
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
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#f6c445] sm:text-xl">
                {lang === 'en'
                  ? 'ShalaDarpan Auto Helper Scripts & Batch Tools'
                  : 'शालादर्पण ऑटो स्क्रिप्ट्स एवं बैच टूल्स'}
              </h1>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Smart ICT Auto • Staff Attendance Auto • Marks Auto Update • Admission Auto Filler'
                  : 'स्मार्ट ICT • कार्मिक उपस्थिति • अंक अद्यतन • प्रवेश ऑटो फ़िलर'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenDataHub}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Database className="h-4 w-4 text-[#f6c445]" />
              <span>DB ({employees.length}/{students.length})</span>
            </button>
            <button
              type="button"
              onClick={() => exportStagingPdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportStagingPdf('print')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Print' : 'प्रिंट'}</span>
            </button>
          </div>
        </div>

        {/* 4 Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
          {[
            { id: 'sd-ict' as const, icon: Cpu, en: 'Smart ICT Auto', hi: 'स्मार्ट ICT ऑटो' },
            { id: 'sd-attendance' as const, icon: UserCheck, en: 'Staff Attendance Auto', hi: 'स्टाफ़ उपस्थिति ऑटो' },
            { id: 'sd-marks' as const, icon: FileSpreadsheet, en: 'Marks Auto Update', hi: 'अंक ऑटो अपडेट' },
            { id: 'sd-admission' as const, icon: UserPlus, en: 'Admission Auto Filler', hi: 'प्रवेश ऑटो फ़िलर' },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                  activeTab === t.id
                    ? 'bg-[#f6c445] text-slate-950'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{lang === 'en' ? t.en : t.hi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          {activeTab === 'sd-ict' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Date</span>
                <input
                  type="date"
                  value={ictDate}
                  onChange={(e) => setIctDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Class</span>
                <input
                  value={ictClass}
                  onChange={(e) => setIctClass(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Smart ICT Lab Topic / Module
                </span>
                <input
                  value={ictTopic}
                  onChange={(e) => setIctTopic(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Periods</span>
                <input
                  value={ictPeriods}
                  onChange={(e) => setIctPeriods(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Students Present
                </span>
                <input
                  value={ictPresent}
                  onChange={(e) => setIctPresent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>
          )}

          {activeTab === 'sd-attendance' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="date"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <span className="text-xs text-slate-500">
                  {employees.length} Local DB Employees
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                      <th className="px-3 py-2">Emp ID</th>
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {employees.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-3 py-8 text-center text-slate-400">
                          Import Employees in Local Data Hub first.
                        </td>
                      </tr>
                    ) : (
                      employees.map((e) => (
                        <tr key={e.id}>
                          <td className="px-3 py-2 font-mono-tabular">{e.empId}</td>
                          <td className="px-3 py-2 font-medium">{e.name}</td>
                          <td className="px-3 py-1.5">
                            <select
                              value={staffStatus[e.id] || 'Present'}
                              onChange={(ev) =>
                                setStaffStatus((prev) => ({ ...prev, [e.id]: ev.target.value }))
                              }
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                            >
                              <option value="Present">Present</option>
                              <option value="CL">CL</option>
                              <option value="PL">PL</option>
                              <option value="On Duty">On Duty</option>
                              <option value="Training">Training</option>
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'sd-marks' && (
            <div className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  value={marksExam}
                  onChange={(e) => setMarksExam(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={marksSubject}
                  onChange={(e) => setMarksSubject(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                      <th className="px-3 py-2">SR</th>
                      <th className="px-3 py-2">Student Name</th>
                      <th className="px-3 py-2">Class</th>
                      <th className="px-3 py-2">Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-8 text-center text-slate-400">
                          Import Students in Local Data Hub first.
                        </td>
                      </tr>
                    ) : (
                      students.map((s) => (
                        <tr key={s.id}>
                          <td className="px-3 py-2 font-mono-tabular">{s.srNo}</td>
                          <td className="px-3 py-2 font-medium">{s.name}</td>
                          <td className="px-3 py-2">{s.className}</td>
                          <td className="px-3 py-1.5">
                            <input
                              value={studentMarks[s.id] ?? ''}
                              onChange={(ev) =>
                                setStudentMarks((prev) => ({ ...prev, [s.id]: ev.target.value }))
                              }
                              placeholder=""
                              className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                            />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'sd-admission' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {lang === 'en'
                    ? `Staged Admission Queue (${students.length} Local DB Students)`
                    : `प्रवेश ऑटो फ़िलर सूची (${students.length} विद्यार्थी)`}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    exportCsvFile(
                      ['SRNo', 'Name', 'Class', 'FatherName', 'MotherName', 'DOB', 'Gender', 'Category'],
                      students.map((s) => [
                        s.srNo,
                        s.name,
                        s.className,
                        s.fatherName,
                        s.motherName,
                        s.dob,
                        s.gender,
                        s.category,
                      ]),
                      'sd-admission-queue.csv'
                    )
                  }
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                >
                  CSV
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                      <th className="px-3 py-2">SR</th>
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">Father</th>
                      <th className="px-3 py-2">DOB</th>
                      <th className="px-3 py-2">Class</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-8 text-center text-slate-400">
                          Import Students in Local Data Hub to stage admission records.
                        </td>
                      </tr>
                    ) : (
                      students.map((s) => (
                        <tr key={s.id}>
                          <td className="px-3 py-2 font-mono-tabular">{s.srNo}</td>
                          <td className="px-3 py-2 font-medium">{s.name}</td>
                          <td className="px-3 py-2">{s.fatherName}</td>
                          <td className="px-3 py-2 font-mono-tabular">{s.dob}</td>
                          <td className="px-3 py-2">{s.className}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Copyable Auto Script Box */}
        <div className="flex flex-col space-y-3 rounded-2xl border border-slate-200 bg-slate-950 p-5 text-slate-100 shadow-sm lg:col-span-5 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#f6c445]">
              {lang === 'en' ? 'Ready-to-Use ShalaDarpan Helper Script' : 'शालादर्पण ऑटो हेल्पर स्क्रिप्ट'}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyScript()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : lang === 'en' ? 'Copy Script' : 'कॉपी करें'}</span>
            </button>
          </div>
          <pre className="max-h-80 flex-1 overflow-auto rounded-xl bg-slate-900/90 p-3 font-mono-tabular text-[11px] leading-relaxed text-emerald-300">
            {generatedScript}
          </pre>
          <p className="text-[11px] text-slate-400">
            {lang === 'en'
              ? 'Open the relevant ShalaDarpan page → Press F12 (Console) → Paste script to auto-fill staged values locally.'
              : 'शालादर्पण का संबंधित पृष्ठ खोलें → F12 (Console) दबाएं → स्क्रिप्ट पेस्ट करके डेटा स्वतः भरें।'}
          </p>
        </div>
      </div>
    </div>
  );
}
