import { useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  GraduationCap,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Users,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { ImportedEmployee, ImportedStudent, Language } from '../types/portal';
import { triggerHaptic } from '../utils/haptics';
import { RAJASTHAN_CITY_THEMES } from '../utils/rajasthanThemes';

export interface ProfilePageProps {
  lang: Language;
  onNavigatePath?: (path: string) => void;
}

const BACKUP_PREFIX = 'shalasahayak_';

export function ProfilePage({ lang }: ProfilePageProps) {
  const isHi = lang === 'hi';
  const city = RAJASTHAN_CITY_THEMES.ajmer;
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

  const accountMode: 'individual' | 'school' =
    schoolProfile.accountMode === 'school' ? 'school' : 'individual';

  const [savedNotice, setSavedNotice] = useState('');
  const [importNotice, setImportNotice] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Add Employee form state (School Admin only)
  const [empName, setEmpName] = useState('');
  const [empId, setEmpId] = useState('');
  const [empPost, setEmpPost] = useState('');
  const [empPayLevel, setEmpPayLevel] = useState('L-10');
  const [empBasic, setEmpBasic] = useState('');

  // Add Student form state (School Admin only)
  const [stuName, setStuName] = useState('');
  const [stuClass, setStuClass] = useState('Class 6');
  const [stuRoll, setStuRoll] = useState('');
  const [stuFather, setStuFather] = useState('');

  const flashSaved = (msg: string) => {
    setSavedNotice(msg);
    triggerHaptic('success');
    window.setTimeout(() => setSavedNotice(''), 2800);
  };

  const handleModeSwitch = (mode: 'individual' | 'school') => {
    triggerHaptic('selection');
    updateSchoolProfile({ accountMode: mode });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolProfile({
      profileCompleted: Boolean((schoolProfile.userName || '').trim() || (schoolProfile.schoolName || '').trim()),
    });
    flashSaved(
      isHi
        ? 'प्रोफ़ाइल सुरक्षित! अब आपका नाम होमपेज और सभी टूल्स में दिखेगा।'
        : 'Profile saved! Your details now autofill on Home & across all tools.'
    );
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) return;
    const next: ImportedEmployee = {
      id: `emp-${Date.now()}`,
      empId: empId.trim() || `RJ-${Math.floor(100000 + Math.random() * 899999)}`,
      name: empName.trim(),
      post: empPost.trim() || 'Teacher Gr-III',
      subject: '',
      payLevel: empPayLevel,
      basicPay: empBasic.trim() || '33800',
      joiningDate: '',
      dob: '',
      school: schoolProfile.schoolName || '',
      mobile: '',
      gpfPran: '',
      status: 'Regular',
    };
    setEmployees([next, ...employees], false);
    setEmpName('');
    setEmpId('');
    setEmpPost('');
    setEmpBasic('');
    flashSaved(isHi ? 'कार्मिक जोड़ा गया।' : 'Employee added.');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim()) return;
    const next: ImportedStudent = {
      id: `stu-${Date.now()}`,
      srNo: String(students.length + 1001),
      rollNo: stuRoll.trim() || String(students.length + 1),
      name: stuName.trim(),
      className: stuClass,
      section: 'A',
      fatherName: stuFather.trim(),
      motherName: '',
      dob: '',
      gender: '',
      category: 'GEN',
      penAadhaar: '',
      distanceKm: '',
    };
    setStudents([next, ...students], false);
    setStuName('');
    setStuRoll('');
    setStuFather('');
    flashSaved(isHi ? 'विद्यार्थी जोड़ा गया।' : 'Student added.');
  };

  // Full Export of ALL ShalaSahayak localStorage keys + Profile + School DB
  const handleExportAll = () => {
    triggerHaptic('success');
    const storageDump: Record<string, string> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(BACKUP_PREFIX)) {
          const val = localStorage.getItem(key);
          if (val !== null) storageDump[key] = val;
        }
      }
    } catch {
      // Ignore storage read errors
    }

    const payload = {
      app: 'ShalaSahayak.in',
      exportedAt: new Date().toISOString(),
      schoolProfile,
      employees,
      students,
      localStorage: storageDump,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shalasahayak-workspace-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashSaved(isHi ? 'बैकअप JSON फ़ाइल डाउनलोड हो गई।' : 'Backup JSON file downloaded.');
  };

  const handleImportAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.localStorage && typeof parsed.localStorage === 'object') {
          for (const [k, v] of Object.entries(parsed.localStorage)) {
            if (k.startsWith(BACKUP_PREFIX) && typeof v === 'string') {
              localStorage.setItem(k, v);
            }
          }
        }
        if (parsed.schoolProfile && typeof parsed.schoolProfile === 'object') {
          updateSchoolProfile(parsed.schoolProfile);
        }
        if (Array.isArray(parsed.employees)) {
          setEmployees(parsed.employees, false);
        }
        if (Array.isArray(parsed.students)) {
          setStudents(parsed.students, false);
        }
        triggerHaptic('success');
        setImportNotice(
          isHi
            ? 'सफल! आपका सारा डेटा इम्पोर्ट हो गया है।'
            : 'Success! All workspace data has been imported.'
        );
        window.setTimeout(() => setImportNotice(''), 4000);
      } catch {
        setImportNotice(
          isHi ? 'अमान्य JSON फ़ाइल। कृपया सही बैकअप चुनें।' : 'Invalid JSON backup file.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmClear = () => {
    triggerHaptic('medium');
    clearAllData();
    setConfirmClear(false);
    flashSaved(isHi ? 'सभी डेटा हटाया गया।' : 'Local workspace cache cleared.');
  };

  const classCounts = students.reduce<Record<string, number>>((acc, s) => {
    acc[s.className] = (acc[s.className] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 pt-5 pb-14 sm:px-6 lg:px-8">
      {/* Ajmer Indigo Dotted Hero */}
      <section className={`rj-hero-base ${city.heroClass} rounded-3xl px-5 py-7 text-center sm:px-10 sm:py-9`}>
        <p className={`text-[11px] font-semibold uppercase tracking-widest ${city.accentText}`}>
          {isHi ? `${city.nameHi} · ${city.taglineHi}` : `${city.nameEn} · ${city.taglineEn}`}
        </p>
        <h1 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
          {schoolProfile.userName?.trim()
            ? schoolProfile.userName
            : isHi
              ? 'अपना वर्कस्पेस सेट करें'
              : 'Set Your Workspace'}
        </h1>
        <p className="mx-auto mt-1.5 max-w-2xl text-xs opacity-80 sm:text-[13px]">
          {isHi
            ? 'अपनी जानकारी एक बार सेव करें — सभी टूल्स व PDF में ऑटो-फ़िल होगी। 100% ब्राउज़र में सुरक्षित (कैश साफ़ होने तक)।'
            : 'Save details once to autofill across every calculator & form. Stored privately on your device until cache is cleared.'}
        </p>

        {/* Clean Individual vs School Admin Switch */}
        <div className="mx-auto mt-5 inline-flex rounded-2xl border border-indigo-200/80 bg-white/90 p-1 shadow-sm dark:border-indigo-700/60 dark:bg-slate-900/90">
          <button
            type="button"
            onClick={() => handleModeSwitch('individual')}
            className={`haptic-tap inline-flex items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-medium sm:px-5 ${
              accountMode === 'individual'
                ? 'bg-[#111827] text-white shadow-sm dark:bg-[#fde68a] dark:text-[#111827]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'व्यक्तिगत शिक्षक' : 'Individual User'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('school')}
            className={`haptic-tap inline-flex items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-medium sm:px-5 ${
              accountMode === 'school'
                ? 'bg-[#111827] text-white shadow-sm dark:bg-[#fde68a] dark:text-[#111827]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'विद्यालय एडमिन' : 'School Admin'}</span>
          </button>
        </div>
      </section>

      {/* Status Toast */}
      {(savedNotice || importNotice) && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-center text-sm font-bold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>{savedNotice || importNotice}</span>
        </div>
      )}

      {/* Personal & School Details Form */}
      <form
        onSubmit={handleSaveProfile}
        className="mt-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7"
      >
        <div className="mb-5 text-center">
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
            {accountMode === 'school'
              ? isHi
                ? 'प्रधानाचार्य / DDO एवं विद्यालय विवरण'
                : 'School Admin & Institution Details'
              : isHi
                ? 'शिक्षक एवं विद्यालय विवरण'
                : 'My Teacher & School Details'}
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {isHi
              ? 'कोई सर्वर अपलोड नहीं — डेटा केवल आपके ब्राउज़र में सहेजा जाता है।'
              : 'Zero server upload — saved strictly in your browser storage.'}
            {lastUpdated && (
              <span className="ml-2 tabular-nums">
                ({isHi ? 'अंतिम सेव' : 'Saved'}: {new Date(lastUpdated).toLocaleDateString()})
              </span>
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              {isHi ? 'आपका नाम (होमपेज पर दिखेगा)' : 'Your Full Name (Shown on Home)'}
            </span>
            <input
              type="text"
              value={schoolProfile.userName || ''}
              onChange={(e) => updateSchoolProfile({ userName: e.target.value })}
              placeholder={isHi ? 'जैसे: श्री रमेश कुमार शर्मा' : 'e.g. Ramesh Kumar Sharma'}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              {isHi ? 'पद (Designation)' : 'Designation'}
            </span>
            <input
              type="text"
              value={schoolProfile.designation || ''}
              onChange={(e) => updateSchoolProfile({ designation: e.target.value })}
              placeholder={isHi ? 'व्याख्याता / वरिष्ठ अध्यापक / शिक्षक' : 'Lecturer / Sr. Teacher / Teacher'}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              {isHi ? 'विद्यालय का नाम' : 'School Name'}
            </span>
            <input
              type="text"
              value={schoolProfile.schoolName}
              onChange={(e) => updateSchoolProfile({ schoolName: e.target.value })}
              placeholder={isHi ? 'रा.उ.मा.वि. ...' : 'Govt. Sr. Sec. School...'}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              {isHi ? 'Employee ID' : 'Employee ID'}
            </span>
            <input
              type="text"
              value={schoolProfile.empId || ''}
              onChange={(e) => updateSchoolProfile({ empId: e.target.value })}
              placeholder="RJJA2020..."
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              {isHi ? 'ब्लॉक' : 'Block'}
            </span>
            <input
              type="text"
              value={schoolProfile.block}
              onChange={(e) => updateSchoolProfile({ block: e.target.value })}
              placeholder={isHi ? 'सांगानेर' : 'e.g. Sanganer'}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              {isHi ? 'जिला' : 'District'}
            </span>
            <input
              type="text"
              value={schoolProfile.district}
              onChange={(e) => updateSchoolProfile({ district: e.target.value })}
              placeholder={isHi ? 'जयपुर' : 'e.g. Jaipur'}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          {accountMode === 'school' && (
            <>
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  {isHi ? 'UDISE कोड' : 'UDISE Code'}
                </span>
                <input
                  type="text"
                  value={schoolProfile.udiseCode}
                  onChange={(e) => updateSchoolProfile({ udiseCode: e.target.value })}
                  placeholder="081201..."
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  {isHi ? 'PEEO कार्यालय नाम' : 'PEEO Office Name'}
                </span>
                <input
                  type="text"
                  value={schoolProfile.peeoName}
                  onChange={(e) => updateSchoolProfile({ peeoName: e.target.value })}
                  placeholder={isHi ? 'PEEO ...' : 'PEEO School Name'}
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  {isHi ? 'सत्र' : 'Academic Session'}
                </span>
                <input
                  type="text"
                  value={schoolProfile.session}
                  onChange={(e) => updateSchoolProfile({ session: e.target.value })}
                  placeholder="2026-27"
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </label>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="submit"
            className="haptic-tap inline-flex h-11 items-center gap-2 rounded-xl bg-[#111827] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#1e293b] dark:bg-[#fde68a] dark:text-[#111827]"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'विवरण सुरक्षित करें' : 'Save Profile Details'}</span>
          </button>
        </div>
      </form>

      {/* SCHOOL ADMIN ONLY: Employee Management + Student Strength */}
      {accountMode === 'school' && (
        <div className="mt-6 space-y-6">
          {/* Employee Management */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                    {isHi ? `कार्मिक प्रबंधन (${employees.length})` : `Employee Management (${employees.length})`}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {isHi ? 'साल भर वेतन, छुट्टी व प्रपत्रों के लिए स्टाफ सूची' : 'Year-round staff roster for bills, leave & orders'}
                  </p>
                </div>
              </div>
              {employees.length === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    loadSampleData();
                  }}
                  className="haptic-tap rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200"
                >
                  {isHi ? 'नमूना डेटा लोड करें' : 'Load Sample Staff & Students'}
                </button>
              )}
            </div>

            <form onSubmit={handleAddEmployee} className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
              <input
                type="text"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                placeholder={isHi ? 'कार्मिक नाम *' : 'Staff Name *'}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs sm:col-span-2"
              />
              <input
                type="text"
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
                placeholder="Employee ID"
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs tabular-nums"
              />
              <input
                type="text"
                value={empPost}
                onChange={(e) => setEmpPost(e.target.value)}
                placeholder={isHi ? 'पद' : 'Post'}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  value={empBasic}
                  onChange={(e) => setEmpBasic(e.target.value)}
                  placeholder="Basic"
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs tabular-nums"
                />
                <button
                  type="submit"
                  aria-label="Add Employee"
                  className="haptic-tap flex h-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-3 text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </form>

            {employees.length > 0 && (
              <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-3.5 py-2.5 font-bold">{isHi ? 'नाम' : 'Name'}</th>
                      <th className="px-3.5 py-2.5 font-bold">Employee ID</th>
                      <th className="px-3.5 py-2.5 font-bold">{isHi ? 'पद' : 'Post'}</th>
                      <th className="px-3.5 py-2.5 font-bold">{isHi ? 'लेवल / बेसिक' : 'Level / Basic'}</th>
                      <th className="px-3.5 py-2.5 text-right font-bold">{isHi ? 'हटाएँ' : 'Remove'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {employees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-[var(--bg-canvas)]">
                        <td className="px-3.5 py-2.5 font-bold text-[var(--text-primary)]">{emp.name}</td>
                        <td className="px-3.5 py-2.5 tabular-nums text-[var(--text-secondary)]">{emp.empId}</td>
                        <td className="px-3.5 py-2.5 text-[var(--text-secondary)]">{emp.post}</td>
                        <td className="px-3.5 py-2.5 tabular-nums text-[var(--text-secondary)]">
                          {emp.payLevel} · ₹{emp.basicPay}
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic('light');
                              removeEmployee(emp.id);
                            }}
                            aria-label={`Remove ${emp.name}`}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Student Management */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                    {isHi ? `विद्यार्थी प्रबंधन (${students.length})` : `Student Management (${students.length})`}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {Object.entries(classCounts)
                      .map(([cls, count]) => `${cls}: ${count}`)
                      .join(' · ') ||
                      (isHi ? 'MDM, TC, परीक्षा व छात्रवृत्ति हेतु विद्यार्थी सूची' : 'For MDM, TC, exams & scholarship forms')}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleAddStudent} className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <input
                type="text"
                value={stuName}
                onChange={(e) => setStuName(e.target.value)}
                placeholder={isHi ? 'विद्यार्थी का नाम *' : 'Student Name *'}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                value={stuClass}
                onChange={(e) => setStuClass(e.target.value)}
                placeholder="Class 6"
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                value={stuFather}
                onChange={(e) => setStuFather(e.target.value)}
                placeholder={isHi ? 'पिता का नाम' : "Father's Name"}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={stuRoll}
                  onChange={(e) => setStuRoll(e.target.value)}
                  placeholder="Roll No."
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs tabular-nums"
                />
                <button
                  type="submit"
                  aria-label="Add Student"
                  className="haptic-tap flex h-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 px-3 text-white hover:bg-teal-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </form>

            {students.length > 0 && (
              <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-3.5 py-2.5 font-bold">{isHi ? 'रोल नं.' : 'Roll'}</th>
                      <th className="px-3.5 py-2.5 font-bold">{isHi ? 'नाम' : 'Name'}</th>
                      <th className="px-3.5 py-2.5 font-bold">{isHi ? 'कक्षा' : 'Class'}</th>
                      <th className="px-3.5 py-2.5 font-bold">{isHi ? 'पिता का नाम' : "Father's Name"}</th>
                      <th className="px-3.5 py-2.5 text-right font-bold">{isHi ? 'हटाएँ' : 'Remove'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {students.map((stu) => (
                      <tr key={stu.id} className="hover:bg-[var(--bg-canvas)]">
                        <td className="px-3.5 py-2.5 tabular-nums text-[var(--text-secondary)]">{stu.rollNo}</td>
                        <td className="px-3.5 py-2.5 font-bold text-[var(--text-primary)]">{stu.name}</td>
                        <td className="px-3.5 py-2.5 text-[var(--text-secondary)]">{stu.className}</td>
                        <td className="px-3.5 py-2.5 text-[var(--text-secondary)]">{stu.fatherName}</td>
                        <td className="px-3.5 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic('light');
                              removeStudent(stu.id);
                            }}
                            aria-label={`Remove ${stu.name}`}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Full Data Import / Export Backup Section (Available to both modes) */}
      <section className="mt-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center shadow-[var(--tile-shadow)] sm:p-7">
        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
          {isHi ? 'पूर्ण डेटा इम्पोर्ट एवं एक्सपोर्ट (JSON बैकअप)' : 'Import & Export All Workspace Data'}
        </h2>
        <p className="mx-auto mt-1 max-w-xl text-xs text-[var(--text-muted)] sm:text-sm">
          {isHi
            ? 'दूसरी डिवाइस पर ले जाने या सुरक्षित रखने के लिए सारा डेटा एक JSON फ़ाइल में डाउनलोड/अपलोड करें।'
            : 'Export your profile, preferences & school records into one JSON file or restore anytime.'}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleExportAll}
            className="haptic-tap inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'बैकअप एक्सपोर्ट करें' : 'Export JSON Backup'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="haptic-tap inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'बैकअप इम्पोर्ट करें' : 'Import JSON Backup'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportAll}
            className="hidden"
          />

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setConfirmClear(true);
              }}
              className="haptic-tap inline-flex h-11 items-center gap-2 rounded-xl border border-rose-200 px-4 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'डेटा साफ़ करें' : 'Clear Cache'}</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs dark:border-rose-700 dark:bg-rose-950/50">
              <span className="font-bold text-rose-700 dark:text-rose-200">
                {isHi ? 'पक्का हटाएँ?' : 'Clear all saved data?'}
              </span>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white"
              >
                {isHi ? 'हाँ' : 'Yes'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg bg-white px-2.5 py-1 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {isHi ? 'नहीं' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
