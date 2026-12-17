import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Database,
  DatabaseBackup,
  Download,
  FileDown,
  FileSpreadsheet,
  GraduationCap,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { ImportedEmployee, ImportedStudent, Language } from '../types/portal';
import { parseEmployeeFile, parseStudentFile } from '../utils/dataParser';
import { exportAllWebsiteData, importAllWebsiteData } from '../utils/masterBackup';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

interface DataHubWorkspaceProps {
  lang: Language;
  onBack: () => void;
}

type HubTab = 'employees' | 'students' | 'profile';

export function DataHubWorkspace({ lang, onBack }: DataHubWorkspaceProps) {
  const {
    schoolProfile,
    employees,
    students,
    lastUpdated,
    updateSchoolProfile,
    setEmployees,
    setStudents,
    removeEmployee,
    removeStudent,
    loadSampleData,
    clearAllData,
  } = useSchoolData();

  const [activeTab, setActiveTab] = useState<HubTab>('employees');
  const [mergeMode, setMergeMode] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [errorNotice, setErrorNotice] = useState<string>('');

  const empFileRef = useRef<HTMLInputElement | null>(null);
  const stuFileRef = useRef<HTMLInputElement | null>(null);
  const masterImportRef = useRef<HTMLInputElement | null>(null);

  const handleEmployeeImport = async (file: File | undefined) => {
    if (!file) return;
    setErrorNotice('');
    try {
      const parsed = await parseEmployeeFile(file);
      if (parsed.length === 0) {
        setErrorNotice(
          lang === 'en'
            ? 'No employee rows detected. Ensure columns like Name or EmpID exist.'
            : 'कोई कार्मिक रिकॉर्ड नहीं मिला। कृपया Name या EmpID कॉलम जांचें।'
        );
        return;
      }
      setEmployees(parsed, mergeMode);
      setStatusNotice(
        lang === 'en'
          ? `Imported ${parsed.length} employees locally. Missing columns kept blank.`
          : `${parsed.length} कार्मिक लोकल डेटाबेस में सेव हो गए। अनुपलब्ध कॉलम रिक्त रखे गए हैं।`
      );
    } catch {
      setErrorNotice(
        lang === 'en'
          ? 'Unable to parse file. Supported formats: .xlsx, .xls, .csv, .tsv, .json'
          : 'फ़ाइल पार्स करने में त्रुटि। समर्थित प्रारूप: .xlsx, .xls, .csv, .tsv, .json'
      );
    }
  };

  const handleStudentImport = async (file: File | undefined) => {
    if (!file) return;
    setErrorNotice('');
    try {
      const parsed = await parseStudentFile(file);
      if (parsed.length === 0) {
        setErrorNotice(
          lang === 'en'
            ? 'No student rows detected. Ensure columns like Name, SR No, or Roll No exist.'
            : 'कोई विद्यार्थी रिकॉर्ड नहीं मिला। कृपया Name, SR No या Roll No कॉलम जांचें।'
        );
        return;
      }
      setStudents(parsed, mergeMode);
      setStatusNotice(
        lang === 'en'
          ? `Imported ${parsed.length} students locally. Missing columns kept blank.`
          : `${parsed.length} विद्यार्थी लोकल डेटाबेस में सेव हो गए। अनुपलब्ध कॉलम रिक्त रखे गए हैं।`
      );
    } catch {
      setErrorNotice(
        lang === 'en'
          ? 'Unable to parse file. Supported formats: .xlsx, .xls, .csv, .tsv, .json'
          : 'फ़ाइल पार्स करने में त्रुटि। समर्थित प्रारूप: .xlsx, .xls, .csv, .tsv, .json'
      );
    }
  };

  const handleAddBlankEmployee = () => {
    const newRow: ImportedEmployee = {
      id: `emp-manual-${Date.now()}`,
      empId: '',
      name: '',
      post: '',
      subject: '',
      payLevel: '',
      basicPay: '',
      joiningDate: '',
      dob: '',
      school: '',
      mobile: '',
      gpfPran: '',
      status: '',
    };
    setEmployees([...employees, newRow], false);
  };

  const handleUpdateEmployeeField = (
    id: string,
    field: keyof ImportedEmployee,
    value: string
  ) => {
    setEmployees(
      employees.map((emp) => (emp.id === id ? { ...emp, [field]: value } : emp)),
      false
    );
  };

  const handleAddBlankStudent = () => {
    const newRow: ImportedStudent = {
      id: `stu-manual-${Date.now()}`,
      srNo: '',
      rollNo: '',
      name: '',
      className: '',
      section: '',
      fatherName: '',
      motherName: '',
      dob: '',
      gender: '',
      category: '',
      penAadhaar: '',
      distanceKm: '',
    };
    setStudents([...students, newRow], false);
  };

  const handleUpdateStudentField = (
    id: string,
    field: keyof ImportedStudent,
    value: string
  ) => {
    setStudents(
      students.map((stu) => (stu.id === id ? { ...stu, [field]: value } : stu)),
      false
    );
  };

  const downloadEmployeeTemplate = () => {
    exportCsvFile(
      [
        'EmpID',
        'Name',
        'Post',
        'Subject',
        'PayLevel',
        'BasicPay',
        'JoiningDate',
        'DOB',
        'School',
        'Mobile',
        'GPF_PRAN',
        'Status',
      ],
      [
        [
          'RJJAI2018104892',
          'Smt. Sunita Meena',
          'Sr. Teacher Gr-II',
          'Science',
          'L-11',
          '43800',
          '2018-09-18',
          '1987-11-22',
          'Govt. Sr. Sec. School, Sanganer',
          '',
          'GPF-RJ-91204',
          'Regular',
        ],
      ],
      'shalasahayak-employee-template.csv'
    );
  };

  const downloadStudentTemplate = () => {
    exportCsvFile(
      [
        'SRNo',
        'RollNo',
        'Name',
        'Class',
        'Section',
        'FatherName',
        'MotherName',
        'DOB',
        'Gender',
        'Category',
        'PEN_Aadhaar',
        'DistanceKm',
      ],
      [
        [
          '1041',
          '601',
          'Aarav Sharma',
          'Class 6',
          'A',
          'Sh. Mohan Sharma',
          'Smt. Rekha',
          '2015-04-12',
          'Male',
          'GEN',
          '21450988101',
          '1.5',
        ],
      ],
      'shalasahayak-student-template.csv'
    );
  };

  const exportDatabasePdf = (mode: 'download' | 'print') => {
    const isEmp = activeTab !== 'students';
    const title = isEmp
      ? lang === 'en'
        ? 'Local Employee Master Register'
        : 'लोकल कार्मिक मास्टर रजिस्टर'
      : lang === 'en'
        ? 'Local Student Master Register'
        : 'लोकल विद्यार्थी मास्टर रजिस्टर';

    const columns = isEmp
      ? ['S.No', 'Emp ID', 'Name', 'Post', 'Subject', 'Level', 'Basic', 'DOJ', 'Status']
      : ['S.No', 'SR No', 'Roll', 'Student Name', 'Class', 'Father Name', 'Gender', 'Cat', 'PEN/Aadhaar'];

    const rows = isEmp
      ? employees.map((e, i) => [
          i + 1,
          e.empId,
          e.name,
          e.post,
          e.subject,
          e.payLevel,
          e.basicPay,
          e.joiningDate,
          e.status,
        ])
      : students.map((s, i) => [
          i + 1,
          s.srNo,
          s.rollNo,
          s.name,
          `${s.className}${s.section ? `-${s.section}` : ''}`,
          s.fatherName,
          s.gender,
          s.category,
          s.penAadhaar,
        ]);

    const payload = {
      title,
      subtitle: schoolProfile.schoolName || 'ShalaSahayak Local Data Hub',
      metaRows: [
        { label: 'School', value: schoolProfile.schoolName },
        { label: 'UDISE Code', value: schoolProfile.udiseCode },
        { label: 'PEEO / Block', value: schoolProfile.peeoName || schoolProfile.block },
        { label: 'Records', value: String(rows.length) },
      ],
      columns,
      rows,
      orientation: 'landscape' as const,
      signatures: ['Data Incharge', 'Principal / PEEO'],
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({
        ...payload,
        fileName: isEmp ? 'local-employee-register.pdf' : 'local-student-register.pdf',
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      {/* Dark Emerald-Navy Desk Banner */}
      <div className="desk-banner rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
              aria-label={lang === 'en' ? 'Back to Hub' : 'हब पर वापस'}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-[#f6c445]" />
                <h1 className="text-lg font-bold tracking-tight text-[#f6c445] sm:text-xl">
                  {lang === 'en'
                    ? 'Local Data Hub & Smart File Parser'
                    : 'लोकल डेटा हब एवं स्मार्ट फ़ाइल पार्सर'}
                </h1>
              </div>
              <p className="mt-0.5 text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Import Excel / CSV / JSON once — auto-fill across all 10 ShalaSahayak modules. Missing fields stay strictly blank.'
                  : 'Excel / CSV / JSON एक बार इम्पोर्ट करें — सभी 10 मॉड्यूल में स्वतः भरें। अनुपलब्ध फ़ील्ड सदैव रिक्त रहेंगे।'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                loadSampleData();
                setStatusNotice(
                  lang === 'en'
                    ? 'Loaded Rajasthan sample school, 6 staff & 12 students locally.'
                    : 'नमूना विद्यालय, 6 कार्मिक एवं 12 विद्यार्थी डेटा लोकल रूप से लोड किया गया।'
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-[#eab308]"
            >
              <Sparkles className="h-4 w-4" />
              <span>{lang === 'en' ? 'Load Demo Data' : 'डेमो डेटा लोड करें'}</span>
            </button>

            <button
              type="button"
              onClick={() => exportDatabasePdf('download')}
              disabled={activeTab === 'students' ? students.length === 0 : employees.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-40"
            >
              <FileDown className="h-4 w-4" />
              <span>PDF</span>
            </button>

            <button
              type="button"
              onClick={() => exportDatabasePdf('print')}
              disabled={activeTab === 'students' ? students.length === 0 : employees.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-40"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Print' : 'प्रिंट'}</span>
            </button>

            <input
              ref={masterImportRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                void importAllWebsiteData(file)
                  .then((res) => {
                    setErrorNotice('');
                    setStatusNotice(
                      lang === 'en'
                        ? `Master backup restored (${res.importedKeys} items, ${res.employees} staff, ${res.students} students).`
                        : `मास्टर बैकअप पुनर्स्थापित (${res.importedKeys} रिकॉर्ड, ${res.employees} कार्मिक, ${res.students} छात्र)।`
                    );
                  })
                  .catch(() => {
                    setErrorNotice(
                      lang === 'en'
                        ? 'Invalid master backup JSON file.'
                        : 'अमान्य मास्टर बैकअप फ़ाइल।'
                    );
                  });
              }}
            />

            <button
              type="button"
              onClick={() => {
                const payload = exportAllWebsiteData();
                setStatusNotice(
                  lang === 'en'
                    ? `Master backup exported (${payload.recordSummary.totalKeys} stored items).`
                    : `मास्टर बैकअप एक्सपोर्ट हो गया (${payload.recordSummary.totalKeys} सेव्ड आइटम)।`
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <DatabaseBackup className="h-4 w-4 text-[#f6c445]" />
              <span>{lang === 'en' ? 'Export Master' : 'मास्टर एक्सपोर्ट'}</span>
            </button>

            <button
              type="button"
              onClick={() => masterImportRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Upload className="h-4 w-4" />
              <span>{lang === 'en' ? 'Import Master' : 'मास्टर इम्पोर्ट'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                clearAllData();
                setStatusNotice(
                  lang === 'en' ? 'Cleared all local data.' : 'सभी लोकल डेटा हटा दिया गया।'
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/35"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{lang === 'en' ? 'Clear' : 'साफ़ करें'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Local Storage KPI Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('employees')}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
            activeTab === 'employees'
              ? 'border-[#0b453c] bg-white shadow-md ring-2 ring-[#0b453c]/15 dark:border-emerald-500 dark:bg-slate-900'
              : 'border-slate-200 bg-white/95 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80'
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'en' ? 'Employees' : 'कार्मिक डेटा'}
            </p>
            <p className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
              {employees.length}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('students')}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
            activeTab === 'students'
              ? 'border-[#0b453c] bg-white shadow-md ring-2 ring-[#0b453c]/15 dark:border-emerald-500 dark:bg-slate-900'
              : 'border-slate-200 bg-white/95 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80'
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'en' ? 'Students' : 'विद्यार्थी डेटा'}
            </p>
            <p className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
              {students.length}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
            activeTab === 'profile'
              ? 'border-[#0b453c] bg-white shadow-md ring-2 ring-[#0b453c]/15 dark:border-emerald-500 dark:bg-slate-900'
              : 'border-slate-200 bg-white/95 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80'
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'en' ? 'School Profile' : 'विद्यालय प्रोफ़ाइल'}
            </p>
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
              {schoolProfile.schoolName || (lang === 'en' ? 'Not set' : 'रिक्त')}
            </p>
          </div>
        </button>
      </div>

      {/* Notices */}
      {statusNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusNotice}</span>
          {lastUpdated && (
            <span className="ml-auto font-mono-tabular text-[11px] opacity-75">
              {new Date(lastUpdated).toLocaleTimeString('en-IN')}
            </span>
          )}
        </div>
      )}
      {errorNotice && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
          {errorNotice}
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'employees' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={empFileRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv,.json"
                className="hidden"
                onChange={(e) => {
                  void handleEmployeeImport(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => empFileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b453c] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#08352e]"
              >
                <Upload className="h-4 w-4" />
                <span>
                  {lang === 'en' ? 'Import Employee File (Excel/CSV/JSON)' : 'कार्मिक फ़ाइल इम्पोर्ट करें'}
                </span>
              </button>

              <button
                type="button"
                onClick={downloadEmployeeTemplate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                <span>{lang === 'en' ? 'Sample CSV' : 'नमूना CSV'}</span>
              </button>

              <button
                type="button"
                onClick={handleAddBlankEmployee}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                <span>{lang === 'en' ? 'Add Row' : 'नई पंक्ति'}</span>
              </button>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={mergeMode}
                onChange={(e) => setMergeMode(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0b453c]"
              />
              <span>{lang === 'en' ? 'Append to existing rows' : 'मौजूदा डेटा में जोड़ें'}</span>
            </label>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <strong>{lang === 'en' ? 'Strict Blank-Field Rule:' : 'रिक्त फ़ील्ड नियम:'}</strong>{' '}
            {lang === 'en'
              ? 'Only columns present in your uploaded file are saved. Unavailable fields stay blank across all order makers & calculators.'
              : 'केवल आपकी फ़ाइल में उपलब्ध कॉलम ही भरे जाते हैं। अनुपलब्ध फ़ील्ड सभी ऑर्डर मेकर व कैलकुलेटर में रिक्त रहेंगे।'}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">Emp ID</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Name' : 'नाम'}</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Post' : 'पद'}</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Subject' : 'विषय'}</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Level' : 'लेवल'}</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Basic' : 'मूल वेतन'}</th>
                  <th className="px-3 py-2.5 font-semibold">DOJ</th>
                  <th className="px-3 py-2.5 font-semibold">GPF/PRAN</th>
                  <th className="px-3 py-2.5 text-center font-semibold">
                    {lang === 'en' ? 'Del' : 'हटाएं'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-10 text-center text-slate-400">
                      <FileSpreadsheet className="mx-auto mb-2 h-8 w-8 opacity-40" />
                      {lang === 'en'
                        ? 'No employees imported yet. Upload an Excel/CSV file or click "Load Demo Data".'
                        : 'अभी कोई कार्मिक डेटा नहीं है। Excel/CSV फ़ाइल अपलोड करें या "डेमो डेटा लोड करें" चुनें।'}
                    </td>
                  </tr>
                ) : (
                  employees.map((emp, idx) => (
                    <tr key={emp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-mono-tabular text-slate-400">{idx + 1}</td>
                      <td className="px-2 py-1.5">
                        <input
                          value={emp.empId}
                          onChange={(e) => handleUpdateEmployeeField(emp.id, 'empId', e.target.value)}
                          placeholder="—"
                          className="w-32 rounded-lg border border-transparent bg-transparent px-2 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:border-slate-600 dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={emp.name}
                          onChange={(e) => handleUpdateEmployeeField(emp.id, 'name', e.target.value)}
                          placeholder="—"
                          className="w-44 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs font-medium focus:border-slate-300 focus:bg-white dark:focus:border-slate-600 dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={emp.post}
                          onChange={(e) => handleUpdateEmployeeField(emp.id, 'post', e.target.value)}
                          placeholder="—"
                          className="w-32 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs focus:border-slate-300 focus:bg-white dark:focus:border-slate-600 dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={emp.subject}
                          onChange={(e) => handleUpdateEmployeeField(emp.id, 'subject', e.target.value)}
                          placeholder="—"
                          className="w-28 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs focus:border-slate-300 focus:bg-white dark:focus:border-slate-600 dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={emp.payLevel}
                          onChange={(e) => handleUpdateEmployeeField(emp.id, 'payLevel', e.target.value)}
                          placeholder="—"
                          className="w-16 rounded-lg border border-transparent bg-transparent px-2 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:border-slate-600 dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={emp.basicPay}
                          onChange={(e) => handleUpdateEmployeeField(emp.id, 'basicPay', e.target.value)}
                          placeholder="—"
                          className="w-20 rounded-lg border border-transparent bg-transparent px-2 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:border-slate-600 dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={emp.joiningDate}
                          onChange={(e) =>
                            handleUpdateEmployeeField(emp.id, 'joiningDate', e.target.value)
                          }
                          placeholder="—"
                          className="w-24 rounded-lg border border-transparent bg-transparent px-2 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:border-slate-600 dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={emp.gpfPran}
                          onChange={(e) => handleUpdateEmployeeField(emp.id, 'gpfPran', e.target.value)}
                          placeholder="—"
                          className="w-28 rounded-lg border border-transparent bg-transparent px-2 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:border-slate-600 dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeEmployee(emp.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'students' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={stuFileRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv,.json"
                className="hidden"
                onChange={(e) => {
                  void handleStudentImport(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => stuFileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b453c] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#08352e]"
              >
                <Upload className="h-4 w-4" />
                <span>
                  {lang === 'en' ? 'Import Student File (Excel/CSV/JSON)' : 'विद्यार्थी फ़ाइल इम्पोर्ट करें'}
                </span>
              </button>

              <button
                type="button"
                onClick={downloadStudentTemplate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                <span>{lang === 'en' ? 'Sample CSV' : 'नमूना CSV'}</span>
              </button>

              <button
                type="button"
                onClick={handleAddBlankStudent}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                <span>{lang === 'en' ? 'Add Row' : 'नई पंक्ति'}</span>
              </button>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={mergeMode}
                onChange={(e) => setMergeMode(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0b453c]"
              />
              <span>{lang === 'en' ? 'Append to existing rows' : 'मौजूदा डेटा में जोड़ें'}</span>
            </label>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[960px] border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">SR No</th>
                  <th className="px-3 py-2.5 font-semibold">Roll</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Student Name' : 'नाम'}</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Class' : 'कक्षा'}</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Father Name' : 'पिता'}</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Gender' : 'लिंग'}</th>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Cat' : 'श्रेणी'}</th>
                  <th className="px-3 py-2.5 font-semibold">PEN / Aadhaar</th>
                  <th className="px-3 py-2.5 font-semibold">Km</th>
                  <th className="px-3 py-2.5 text-center font-semibold">
                    {lang === 'en' ? 'Del' : 'हटाएं'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-10 text-center text-slate-400">
                      <GraduationCap className="mx-auto mb-2 h-8 w-8 opacity-40" />
                      {lang === 'en'
                        ? 'No students imported yet. Upload ShalaDarpan student Excel/CSV or load demo data.'
                        : 'अभी कोई विद्यार्थी डेटा नहीं है। शालादर्पण Excel/CSV अपलोड करें या डेमो डेटा लोड करें।'}
                    </td>
                  </tr>
                ) : (
                  students.map((stu, idx) => (
                    <tr key={stu.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-mono-tabular text-slate-400">{idx + 1}</td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.srNo}
                          onChange={(e) => handleUpdateStudentField(stu.id, 'srNo', e.target.value)}
                          placeholder="—"
                          className="w-16 rounded-lg border border-transparent bg-transparent px-1.5 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.rollNo}
                          onChange={(e) => handleUpdateStudentField(stu.id, 'rollNo', e.target.value)}
                          placeholder="—"
                          className="w-16 rounded-lg border border-transparent bg-transparent px-1.5 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.name}
                          onChange={(e) => handleUpdateStudentField(stu.id, 'name', e.target.value)}
                          placeholder="—"
                          className="w-36 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs font-medium focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.className}
                          onChange={(e) =>
                            handleUpdateStudentField(stu.id, 'className', e.target.value)
                          }
                          placeholder="—"
                          className="w-20 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.fatherName}
                          onChange={(e) =>
                            handleUpdateStudentField(stu.id, 'fatherName', e.target.value)
                          }
                          placeholder="—"
                          className="w-36 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.gender}
                          onChange={(e) => handleUpdateStudentField(stu.id, 'gender', e.target.value)}
                          placeholder="—"
                          className="w-16 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.category}
                          onChange={(e) =>
                            handleUpdateStudentField(stu.id, 'category', e.target.value)
                          }
                          placeholder="—"
                          className="w-14 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.penAadhaar}
                          onChange={(e) =>
                            handleUpdateStudentField(stu.id, 'penAadhaar', e.target.value)
                          }
                          placeholder="—"
                          className="w-28 rounded-lg border border-transparent bg-transparent px-1.5 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          value={stu.distanceKm}
                          onChange={(e) =>
                            handleUpdateStudentField(stu.id, 'distanceKm', e.target.value)
                          }
                          placeholder="—"
                          className="w-12 rounded-lg border border-transparent bg-transparent px-1.5 py-1 font-mono-tabular text-xs focus:border-slate-300 focus:bg-white dark:focus:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeStudent(stu.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">
            {lang === 'en'
              ? 'School / PEEO Master Header (Auto-fills Orders & PDFs)'
              : 'विद्यालय / पीईईओ विवरण (आदेश एवं PDF में स्वतः भरने हेतु)'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                key: 'schoolName' as const,
                en: 'School Name',
                hi: 'विद्यालय का नाम',
                ph: 'Govt. Sr. Sec. School, ...',
              },
              {
                key: 'peeoName' as const,
                en: 'PEEO / UCEEO Office',
                hi: 'पीईईओ / यूसीईईओ कार्यालय',
                ph: 'PEEO Sanganer, Jaipur',
              },
              {
                key: 'udiseCode' as const,
                en: 'UDISE+ Code (11 Digit)',
                hi: 'UDISE+ कोड',
                ph: '08120504201',
              },
              { key: 'block' as const, en: 'Block / CBEO', hi: 'ब्लॉक / CBEO', ph: 'Sanganer' },
              { key: 'district' as const, en: 'District', hi: 'जिला', ph: 'Jaipur' },
              { key: 'session' as const, en: 'Academic Session', hi: 'शैक्षणिक सत्र', ph: '2026-27' },
            ].map((field) => (
              <label key={field.key} className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {lang === 'en' ? field.en : field.hi}
                </span>
                <input
                  value={schoolProfile[field.key]}
                  onChange={(e) => updateSchoolProfile({ [field.key]: e.target.value })}
                  placeholder={field.ph}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0b453c] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
