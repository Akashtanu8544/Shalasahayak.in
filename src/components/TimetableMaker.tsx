import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Database,
  FileDown,
  FileSpreadsheet,
  GraduationCap,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

interface TimetableMakerProps {
  lang: Language;
  onBack: () => void;
}

type SubjectTier = 'hard' | 'medium' | 'light';
type ViewMode = 'school' | 'class' | 'teacher';

interface TeacherEntry {
  id: string;
  name: string;
  subject: string;
  tier: SubjectTier;
  classes: string[];
  classTeacherOf: string; // '' or class name
}

interface SlotCell {
  teacherId: string;
  teacherName: string;
  subject: string;
  tier: SubjectTier;
  isClassTeacherSlot: boolean;
}

const DEFAULT_CLASSES = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];

const HARD_KEYWORDS = ['math', 'गणित', 'science', 'विज्ञान', 'english', 'अंग्रेज़ी', 'physics', 'chemistry', 'account'];
const LIGHT_KEYWORDS = ['sanskrit', 'संस्कृत', 'game', 'sport', 'खेल', 'supw', 'art', 'कला', 'pt', 'moral', 'yoga'];

function inferSubjectTier(subject: string): SubjectTier {
  const s = subject.toLowerCase();
  if (HARD_KEYWORDS.some((k) => s.includes(k))) return 'hard';
  if (LIGHT_KEYWORDS.some((k) => s.includes(k))) return 'light';
  return 'medium';
}

const INITIAL_TEACHERS: TeacherEntry[] = [
  {
    id: 't1',
    name: 'Sh. Rajesh Sharma',
    subject: 'Mathematics',
    tier: 'hard',
    classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    classTeacherOf: 'Class 10',
  },
  {
    id: 't2',
    name: 'Smt. Sunita Meena',
    subject: 'Science',
    tier: 'hard',
    classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    classTeacherOf: 'Class 9',
  },
  {
    id: 't3',
    name: 'Sh. Vikram Rathore',
    subject: 'English',
    tier: 'hard',
    classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    classTeacherOf: 'Class 8',
  },
  {
    id: 't4',
    name: 'Smt. Kavita Choudhary',
    subject: 'Hindi',
    tier: 'medium',
    classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    classTeacherOf: 'Class 7',
  },
  {
    id: 't5',
    name: 'Sh. Mahendra Bishnoi',
    subject: 'Social Science',
    tier: 'medium',
    classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    classTeacherOf: 'Class 6',
  },
  {
    id: 't6',
    name: 'Sh. Pradeep Joshi',
    subject: 'Sanskrit',
    tier: 'light',
    classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    classTeacherOf: '',
  },
  {
    id: 't7',
    name: 'Smt. Rekha Verma',
    subject: 'Computer / ICT',
    tier: 'medium',
    classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    classTeacherOf: '',
  },
  {
    id: 't8',
    name: 'Sh. Dinesh Gurjar',
    subject: 'SUPW / Games',
    tier: 'light',
    classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    classTeacherOf: '',
  },
];

const PERIOD_TIMINGS = [
  '07:45 – 08:25',
  '08:25 – 09:05',
  '09:05 – 09:45',
  '09:45 – 10:25',
  '10:50 – 11:30',
  '11:30 – 12:10',
  '12:10 – 12:50',
  '12:50 – 01:30',
];

/**
 * Rajasthan Government School Rule-Based Timetable Engine:
 * 1. Period 1 of every class is reserved for that class's Class Teacher (कक्षाध्यापक).
 * 2. Hard subjects (Math, Science, English) are placed in pre-recess morning periods (1..recessAfter).
 * 3. Medium subjects fill middle periods, Light/Co-curricular subjects fill post-recess afternoon periods.
 * 4. Strict zero-clash teacher check across all classes in every period.
 */
function generateRajasthanTimetable(
  classes: string[],
  teachers: TeacherEntry[],
  periodsCount: number,
  recessAfter: number,
  seed: number
) {
  // grid[className][periodIdx] => SlotCell | null
  const grid: Record<string, (SlotCell | null)[]> = {};
  // busy[periodIdx] => Set of teacherIds
  const busy: Set<string>[] = Array.from({ length: periodsCount }, () => new Set<string>());

  classes.forEach((cls) => {
    grid[cls] = Array.from({ length: periodsCount }, () => null);
  });

  // Track which (class, teacher) assignments are already placed
  const assignedPairs = new Set<string>();

  // Step 1: Class Teacher Period First (Period 1 = index 0)
  classes.forEach((cls) => {
    const classTeacher = teachers.find((t) => t.classTeacherOf === cls);
    if (classTeacher && !busy[0].has(classTeacher.id)) {
      grid[cls][0] = {
        teacherId: classTeacher.id,
        teacherName: classTeacher.name,
        subject: classTeacher.subject,
        tier: classTeacher.tier,
        isClassTeacherSlot: true,
      };
      busy[0].add(classTeacher.id);
      assignedPairs.add(`${cls}::${classTeacher.id}`);
    }
  });

  // Helper to place a list of tasks into preferred period indices first, then fallback periods
  const placeTasks = (
    tierFilter: SubjectTier,
    preferredPeriods: number[],
    fallbackPeriods: number[]
  ) => {
    const tasks: { cls: string; teacher: TeacherEntry }[] = [];
    classes.forEach((cls, cIdx) => {
      const eligible = teachers.filter(
        (t) =>
          t.tier === tierFilter &&
          t.classes.includes(cls) &&
          !assignedPairs.has(`${cls}::${t.id}`)
      );
      // Slight deterministic rotation based on seed + class index to spread teacher loads evenly
      const rotated = eligible.map((_, idx) => eligible[(idx + cIdx + seed) % eligible.length]);
      rotated.forEach((teacher) => tasks.push({ cls, teacher }));
    });

    const orderedPeriods = [...preferredPeriods, ...fallbackPeriods];

    tasks.forEach(({ cls, teacher }) => {
      for (const pIdx of orderedPeriods) {
        if (pIdx < 0 || pIdx >= periodsCount) continue;
        if (grid[cls][pIdx] === null && !busy[pIdx].has(teacher.id)) {
          grid[cls][pIdx] = {
            teacherId: teacher.id,
            teacherName: teacher.name,
            subject: teacher.subject,
            tier: teacher.tier,
            isClassTeacherSlot: false,
          };
          busy[pIdx].add(teacher.id);
          assignedPairs.add(`${cls}::${teacher.id}`);
          break;
        }
      }
    });
  };

  const morningPeriods = Array.from({ length: Math.min(recessAfter, periodsCount) }, (_, i) => i);
  const afternoonPeriods = Array.from(
    { length: Math.max(0, periodsCount - recessAfter) },
    (_, i) => i + recessAfter
  );

  // Step 2: Hard Subjects STRICTLY morning first
  placeTasks('hard', morningPeriods, afternoonPeriods);
  // Step 3: Medium Subjects middle/afternoon
  placeTasks('medium', [...morningPeriods.slice(1), ...afternoonPeriods], [0]);
  // Step 4: Light / Co-curricular Subjects strictly afternoon first
  placeTasks('light', afternoonPeriods, [...morningPeriods].reverse());

  // Metrics & Rule Compliance Audit
  let totalFilled = 0;
  let classTeacherP1Count = 0;
  let totalClassTeachers = 0;
  let hardTotal = 0;
  let hardPreRecess = 0;

  classes.forEach((cls) => {
    if (teachers.some((t) => t.classTeacherOf === cls)) totalClassTeachers += 1;
    if (grid[cls][0]?.isClassTeacherSlot) classTeacherP1Count += 1;

    grid[cls].forEach((cell, pIdx) => {
      if (cell) {
        totalFilled += 1;
        if (cell.tier === 'hard') {
          hardTotal += 1;
          if (pIdx < recessAfter) hardPreRecess += 1;
        }
      }
    });
  });

  // Build Teacher-Wise lookup: teacherSchedule[teacherId][periodIdx] => { cls, subject, isClassTeacherSlot } | null
  const teacherSchedule: Record<
    string,
    ({ cls: string; subject: string; isClassTeacherSlot: boolean } | null)[]
  > = {};
  teachers.forEach((t) => {
    teacherSchedule[t.id] = Array.from({ length: periodsCount }, () => null);
  });
  classes.forEach((cls) => {
    grid[cls].forEach((cell, pIdx) => {
      if (cell && teacherSchedule[cell.teacherId]) {
        teacherSchedule[cell.teacherId][pIdx] = {
          cls,
          subject: cell.subject,
          isClassTeacherSlot: cell.isClassTeacherSlot,
        };
      }
    });
  });

  return {
    grid,
    teacherSchedule,
    stats: {
      totalFilled,
      totalSlots: classes.length * periodsCount,
      classTeacherP1Count,
      totalClassTeachers,
      hardPreRecessPct: hardTotal > 0 ? Math.round((hardPreRecess / hardTotal) * 100) : 100,
    },
  };
}

export function TimetableMaker({ lang, onBack }: TimetableMakerProps) {
  const { employees: dbEmployees, schoolProfile } = useSchoolData();
  const [schoolName, setSchoolName] = useState(
    schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan'
  );
  const [session, setSession] = useState(schoolProfile.session || '2026-27');
  const [classes, setClasses] = useState<string[]>(DEFAULT_CLASSES);
  const [periodsCount, setPeriodsCount] = useState(8);
  const [recessAfter, setRecessAfter] = useState(4);
  const [teachers, setTeachers] = useState<TeacherEntry[]>(INITIAL_TEACHERS);
  const [viewMode, setViewMode] = useState<ViewMode>('school');
  const [selectedClass, setSelectedClass] = useState<string>(DEFAULT_CLASSES[0]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(INITIAL_TEACHERS[0].id);
  const [seed, setSeed] = useState(0);

  const handleImportFromLocalDb = () => {
    if (dbEmployees.length === 0) return;
    if (schoolProfile.schoolName) setSchoolName(schoolProfile.schoolName);
    const mapped: TeacherEntry[] = dbEmployees.map((emp, idx) => ({
      id: `db-tt-${emp.id}`,
      name: emp.name || emp.empId,
      subject: emp.subject,
      tier: emp.subject ? inferSubjectTier(emp.subject) : 'medium',
      classes: [...classes],
      classTeacherOf: idx < classes.length ? classes[idx] : '',
    }));
    setTeachers(mapped);
    if (mapped[0]) setSelectedTeacherId(mapped[0].id);
  };

  // Add Teacher form state
  const [newName, setNewName] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newTier, setNewTier] = useState<SubjectTier>('hard');
  const [newClassTeacherOf, setNewClassTeacherOf] = useState('');
  const [newClasses, setNewClasses] = useState<string[]>(DEFAULT_CLASSES);

  const schedule = useMemo(
    () => generateRajasthanTimetable(classes, teachers, periodsCount, recessAfter, seed),
    [classes, teachers, periodsCount, recessAfter, seed]
  );

  const handleAddTeacher = () => {
    const trimmedName = newName.trim();
    const trimmedSubject = newSubject.trim();
    if (!trimmedName || !trimmedSubject) return;

    const id = `t-${Date.now()}`;
    const updatedTeachers = teachers.map((t) =>
      newClassTeacherOf && t.classTeacherOf === newClassTeacherOf
        ? { ...t, classTeacherOf: '' }
        : t
    );

    setTeachers([
      ...updatedTeachers,
      {
        id,
        name: trimmedName,
        subject: trimmedSubject,
        tier: newTier,
        classes: newClasses.length > 0 ? newClasses : [...classes],
        classTeacherOf: newClassTeacherOf,
      },
    ]);
    setNewName('');
    setNewSubject('');
    setNewClassTeacherOf('');
  };

  const handleRemoveTeacher = (id: string) => {
    setTeachers((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAssignClassTeacher = (teacherId: string, cls: string) => {
    setTeachers((prev) =>
      prev.map((t) => {
        if (t.id === teacherId) return { ...t, classTeacherOf: cls };
        if (cls && t.classTeacherOf === cls) return { ...t, classTeacherOf: '' };
        return t;
      })
    );
  };

  const toggleTeacherClass = (teacherId: string, cls: string) => {
    setTeachers((prev) =>
      prev.map((t) => {
        if (t.id !== teacherId) return t;
        const exists = t.classes.includes(cls);
        return {
          ...t,
          classes: exists ? t.classes.filter((c) => c !== cls) : [...t.classes, cls],
        };
      })
    );
  };

  const handleReset = () => {
    setClasses(DEFAULT_CLASSES);
    setTeachers(INITIAL_TEACHERS);
    setPeriodsCount(8);
    setRecessAfter(4);
    setSeed(0);
  };

  const buildExportPayload = () => {
    if (viewMode === 'school') {
      const cols = [
        'Class',
        ...Array.from({ length: periodsCount }, (_, i) =>
          i + 1 === recessAfter ? `P${i + 1} (Pre-Recess)` : `P${i + 1}`
        ),
      ];
      const rows = classes.map((cls) => [
        cls,
        ...schedule.grid[cls].map((cell) =>
          cell ? `${cell.subject}\n(${cell.teacherName})${cell.isClassTeacherSlot ? ' [CT]' : ''}` : 'Vacant'
        ),
      ]);
      return {
        title: `${schoolName} — School-Wise Master Timetable`,
        subtitle: `Session ${session} | Rajasthan Govt Rules: Class Teacher P1 First & Hard Subjects Pre-Recess`,
        columns: cols,
        rows,
        fileName: `school-master-timetable-${session}.pdf`,
      };
    }

    if (viewMode === 'class') {
      const cls = classes.includes(selectedClass) ? selectedClass : classes[0];
      const ct = teachers.find((t) => t.classTeacherOf === cls);
      const cols = ['Period', 'Timing', 'Subject', 'Teacher Name', 'Rule Tag'];
      const rows = schedule.grid[cls].map((cell, idx) => [
        `Period ${idx + 1}${idx + 1 === recessAfter ? ' (Before Recess)' : ''}`,
        PERIOD_TIMINGS[idx] ?? `Period ${idx + 1}`,
        cell ? cell.subject : 'Free / Library',
        cell ? cell.teacherName : '—',
        cell?.isClassTeacherSlot
          ? 'Class Teacher P1'
          : cell?.tier === 'hard'
            ? 'Core / Hard'
            : cell?.tier === 'medium'
              ? 'Standard'
              : 'Light / Activity',
      ]);
      return {
        title: `${schoolName} — Class-Wise Timetable (${cls})`,
        subtitle: `Session ${session} | Class Teacher: ${ct ? ct.name : 'Not Assigned'}`,
        columns: cols,
        rows,
        fileName: `class-timetable-${cls.toLowerCase().replace(/\s+/g, '-')}.pdf`,
      };
    }

    // teacher-wise
    const cols = ['Teacher', 'Subject', 'Class Teacher', ...Array.from({ length: periodsCount }, (_, i) => `P${i + 1}`), 'Load'];
    const rows = teachers.map((t) => {
      const slots = schedule.teacherSchedule[t.id] ?? [];
      const load = slots.filter(Boolean).length;
      return [
        t.name,
        t.subject,
        t.classTeacherOf || '—',
        ...slots.map((s) => (s ? `${s.cls}${s.isClassTeacherSlot ? ' (CT)' : ''}` : 'Free')),
        `${load}/${periodsCount}`,
      ];
    });
    return {
      title: `${schoolName} — Teacher-Wise Master Schedule`,
      subtitle: `Session ${session} | Zero-Clash Automated Teacher Allocation`,
      columns: cols,
      rows,
      fileName: `teacher-wise-timetable-${session}.pdf`,
    };
  };

  const handleExportPdf = () => {
    const payload = buildExportPayload();
    exportTablePdf({
      title: payload.title,
      subtitle: payload.subtitle,
      metaRows: [
        { label: 'School', value: schoolName },
        { label: 'Session', value: session },
        { label: 'Periods / Recess', value: `${periodsCount} Periods (Recess after P${recessAfter})` },
      ],
      columns: payload.columns,
      rows: payload.rows,
      notes: [
        'Generated per Rajasthan Education Department norms: Period 1 mapped to Class Teacher; Mathematics, Science & English scheduled pre-recess.',
      ],
      signatures: ['Timetable In-charge', 'Principal / PEEO'],
      orientation: viewMode === 'class' ? 'portrait' : 'landscape',
      fileName: payload.fileName,
    });
  };

  const handlePrintHindi = () => {
    const payload = buildExportPayload();
    printBilingualPdfSheet({
      title: lang === 'hi' ? `${schoolName} — समय-सारणी (${session})` : payload.title,
      subtitle:
        lang === 'hi'
          ? 'राजस्थान राजकीय नियम: प्रथम कालांश कक्षाध्यापक एवं कठिन विषय (गणित/विज्ञान/अंग्रेज़ी) मध्यांतर पूर्व'
          : payload.subtitle,
      metaRows: [
        { label: lang === 'hi' ? 'विद्यालय' : 'School', value: schoolName },
        { label: lang === 'hi' ? 'सत्र' : 'Session', value: session },
      ],
      columns: payload.columns,
      rows: payload.rows,
      signatures: lang === 'hi' ? ['समय-सारणी प्रभारी', 'संस्थाप्रधान / पीईईओ'] : ['Timetable In-charge', 'Principal / PEEO'],
      orientation: viewMode === 'class' ? 'portrait' : 'landscape',
    });
  };

  const handleExportCsv = () => {
    const payload = buildExportPayload();
    exportCsvFile(
      payload.columns,
      payload.rows.map((r) => r.map((c) => String(c).replace(/\n/g, ' '))),
      payload.fileName.replace('.pdf', '.csv')
    );
  };

  const activeTeacher = teachers.find((t) => t.id === selectedTeacherId) ?? teachers[0];

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      {/* Top Return Breadcrumb */}
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {lang === 'hi' ? 'वापस जाएँ' : 'Back to Hub'}
      </button>

      {/* Dark Emerald-to-Navy Header Banner */}
      <div className="desk-banner flex flex-col justify-between gap-4 rounded-2xl px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:px-7">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--banner-title)] sm:text-xl">
            {lang === 'hi' ? 'स्वचालित विद्यालय समय-सारणी मेकर' : 'Auto School Timetable Maker'}
          </h1>
          <p className="mt-1 text-xs text-[var(--banner-subtitle)] sm:text-sm">
            {lang === 'hi'
              ? 'राजस्थान नियम: प्रथम कालांश कक्षाध्यापक · कठिन विषय मध्यांतर पूर्व · शून्य टकराव'
              : 'Rajasthan Govt Rules: Class Teacher P1 First · Hard Subjects Pre-Recess · Zero Clash'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            title={lang === 'hi' ? 'पुनः व्यवस्थित करें' : 'Shuffle & Re-generate'}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{lang === 'hi' ? 'पुनः बनाएँ' : 'Auto'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            title={lang === 'hi' ? 'रीसेट' : 'Reset'}
            aria-label="Reset Timetable"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            title="CSV"
            aria-label="Export CSV"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <FileSpreadsheet className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handlePrintHindi}
            title={lang === 'hi' ? 'प्रिंट / हिंदी PDF' : 'Print / Bilingual PDF'}
            aria-label="Print Sheet"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-4 text-xs font-bold text-slate-950 transition-opacity hover:opacity-90"
          >
            <FileDown className="h-4 w-4" />
            PDF
          </button>
        </div>
      </div>

      {/* Rule Compliance KPI Bar */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {lang === 'hi' ? 'कक्षाध्यापक कालांश-1' : 'Class Teacher P1'}
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-mono-tabular text-lg font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {schedule.stats.classTeacherP1Count}/{schedule.stats.totalClassTeachers}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {lang === 'hi' ? 'कठिन विषय मध्यांतर पूर्व' : 'Hard Pre-Recess'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--accent-primary)]">
            {schedule.stats.hardPreRecessPct}%
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {lang === 'hi' ? 'आवंटित कालांश' : 'Filled Periods'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
            {schedule.stats.totalFilled}/{schedule.stats.totalSlots}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {lang === 'hi' ? 'शिक्षक टकराव' : 'Teacher Clashes'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-emerald-600 dark:text-emerald-400">
            0
          </p>
        </div>
      </div>

      {/* View Switcher & Generated Timetable Output */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
            {(
              [
                { id: 'school', icon: Building2, en: 'School-Wise', hi: 'विद्यालय वार' },
                { id: 'class', icon: GraduationCap, en: 'Class-Wise', hi: 'कक्षा वार' },
                { id: 'teacher', icon: Users, en: 'Teacher-Wise', hi: 'शिक्षक वार' },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab[lang]}
                </button>
              );
            })}
          </div>

          {viewMode === 'class' && (
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              aria-label="Select Class"
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          )}

          {viewMode === 'teacher' && (
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              aria-label="Select Teacher"
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.subject})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* School-Wise Master Table */}
        {viewMode === 'school' && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <th className="border border-[var(--border-subtle)] px-3 py-2.5 font-semibold">
                    {lang === 'hi' ? 'कक्षा' : 'Class'}
                  </th>
                  {Array.from({ length: periodsCount }, (_, idx) => (
                    <th
                      key={idx}
                      className={`border border-[var(--border-subtle)] px-2.5 py-2.5 text-center font-mono-tabular font-semibold ${
                        idx + 1 === recessAfter ? 'border-r-2 border-r-amber-400' : ''
                      }`}
                    >
                      P{idx + 1}
                      {idx === 0 && (
                        <span className="block text-[10px] font-normal text-[var(--accent-primary)]">
                          CT
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {classes.map((cls) => (
                  <tr key={cls} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {cls}
                    </td>
                    {schedule.grid[cls].map((cell, idx) => (
                      <td
                        key={idx}
                        className={`border border-[var(--border-subtle)] px-2.5 py-2 align-top ${
                          idx + 1 === recessAfter ? 'border-r-2 border-r-amber-400' : ''
                        } ${cell?.isClassTeacherSlot ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : ''}`}
                      >
                        {cell ? (
                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">{cell.subject}</p>
                            <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                              {cell.teacherName}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Class-Wise View */}
        {viewMode === 'class' && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <th className="border border-[var(--border-subtle)] px-3 py-2.5">Period</th>
                  <th className="border border-[var(--border-subtle)] px-3 py-2.5">Timing</th>
                  <th className="border border-[var(--border-subtle)] px-3 py-2.5">Subject</th>
                  <th className="border border-[var(--border-subtle)] px-3 py-2.5">Teacher</th>
                  <th className="border border-[var(--border-subtle)] px-3 py-2.5">Priority</th>
                </tr>
              </thead>
              <tbody>
                {(schedule.grid[selectedClass] ?? []).map((cell, idx) => (
                  <tr key={idx} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-mono-tabular font-semibold">
                      P{idx + 1} {idx + 1 === recessAfter ? '· Recess After' : ''}
                    </td>
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-mono-tabular text-[var(--text-muted)]">
                      {PERIOD_TIMINGS[idx] ?? '—'}
                    </td>
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-semibold text-[var(--text-primary)]">
                      {cell ? cell.subject : 'Free / Library'}
                    </td>
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 text-[var(--text-secondary)]">
                      {cell ? cell.teacherName : '—'}
                    </td>
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 text-[var(--text-muted)]">
                      {cell?.isClassTeacherSlot
                        ? 'Class Teacher (P1)'
                        : cell?.tier === 'hard'
                          ? 'Hard · Pre-Recess'
                          : cell?.tier === 'medium'
                            ? 'Medium'
                            : 'Light'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Teacher-Wise View */}
        {viewMode === 'teacher' && (
          <div className="mt-4 space-y-5">
            {activeTeacher && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {activeTeacher.name} · {activeTeacher.subject}
                  {activeTeacher.classTeacherOf ? ` · CT: ${activeTeacher.classTeacherOf}` : ''}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                  {(schedule.teacherSchedule[activeTeacher.id] ?? []).map((slot, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg border p-2.5 text-center text-xs ${
                        slot
                          ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                          : 'border-dashed border-[var(--border-subtle)] bg-transparent opacity-70'
                      }`}
                    >
                      <p className="font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)]">
                        P{idx + 1}
                      </p>
                      <p className="mt-1 font-semibold text-[var(--text-primary)]">
                        {slot ? slot.cls : 'Free'}
                      </p>
                      {slot && (
                        <p className="truncate text-[10px] text-[var(--accent-primary)]">
                          {slot.isClassTeacherSlot ? 'Class Teacher' : slot.subject}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Teachers Matrix */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <th className="border border-[var(--border-subtle)] px-3 py-2">Teacher</th>
                    {Array.from({ length: periodsCount }, (_, idx) => (
                      <th key={idx} className="border border-[var(--border-subtle)] px-2 py-2 text-center font-mono-tabular">
                        P{idx + 1}
                      </th>
                    ))}
                    <th className="border border-[var(--border-subtle)] px-2.5 py-2 text-center">Load</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t) => {
                    const row = schedule.teacherSchedule[t.id] ?? [];
                    const load = row.filter(Boolean).length;
                    return (
                      <tr key={t.id} className="hover:bg-[var(--bg-subtle)]/40">
                        <td className="border border-[var(--border-subtle)] px-3 py-2 font-semibold text-[var(--text-primary)]">
                          {t.name}
                          <span className="block text-[10px] font-normal text-[var(--text-muted)]">
                            {t.subject}
                          </span>
                        </td>
                        {row.map((slot, idx) => (
                          <td
                            key={idx}
                            className="border border-[var(--border-subtle)] px-2 py-2 text-center text-[11px]"
                          >
                            {slot ? (
                              <span className="font-semibold text-[var(--text-primary)]">
                                {slot.cls}
                              </span>
                            ) : (
                              <span className="text-[var(--text-muted)]">Free</span>
                            )}
                          </td>
                        ))}
                        <td className="border border-[var(--border-subtle)] px-2.5 py-2 text-center font-mono-tabular font-semibold text-[var(--accent-primary)]">
                          {load}/{periodsCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* School Settings + Teacher & Class Mapping Editor */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Add Teacher Panel */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] lg:col-span-4">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {lang === 'hi' ? 'विद्यालय व शिक्षक जोड़ें' : 'School & Teacher Mapping'}
          </h2>

          <div className="mt-4 space-y-3">
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="School Name"
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={session}
                onChange={(e) => setSession(e.target.value)}
                placeholder="2026-27"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs"
              />
              <select
                value={periodsCount}
                onChange={(e) => setPeriodsCount(Number(e.target.value))}
                aria-label="Periods"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
              >
                {[6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} Periods
                  </option>
                ))}
              </select>
              <select
                value={recessAfter}
                onChange={(e) => setRecessAfter(Number(e.target.value))}
                aria-label="Recess After"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
              >
                {[3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    Recess P{n}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-3">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={lang === 'hi' ? 'शिक्षक का नाम' : 'Teacher Name'}
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => {
                    setNewSubject(e.target.value);
                    setNewTier(inferSubjectTier(e.target.value));
                  }}
                  placeholder={lang === 'hi' ? 'विषय (गणित/विज्ञान)' : 'Subject (Math/Sci)'}
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
                />
                <select
                  value={newTier}
                  onChange={(e) => setNewTier(e.target.value as SubjectTier)}
                  aria-label="Subject Difficulty Tier"
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                >
                  <option value="hard">Hard (Morning)</option>
                  <option value="medium">Medium</option>
                  <option value="light">Light (Afternoon)</option>
                </select>
              </div>

              <select
                value={newClassTeacherOf}
                onChange={(e) => setNewClassTeacherOf(e.target.value)}
                aria-label="Class Teacher Assignment"
                className="mt-2 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
              >
                <option value="">{lang === 'hi' ? 'कक्षाध्यापक: कोई नहीं' : 'Class Teacher: None'}</option>
                {classes.map((cls) => (
                  <option key={cls} value={cls}>
                    {lang === 'hi' ? `कक्षाध्यापक: ${cls}` : `Class Teacher: ${cls}`}
                  </option>
                ))}
              </select>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {classes.map((cls) => {
                  const checked = newClasses.includes(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() =>
                        setNewClasses((prev) =>
                          prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
                        )
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium ${
                        checked
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {cls}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAddTeacher}
                className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] dark:text-slate-950"
              >
                <Plus className="h-4 w-4" />
                {lang === 'hi' ? 'शिक्षक जोड़ें' : 'Add Teacher'}
              </button>
            </div>
          </div>
        </div>

        {/* Active Teachers Mapping Table */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {lang === 'hi' ? `मैप किए गए शिक्षक (${teachers.length})` : `Mapped Teachers (${teachers.length})`}
            </h2>
            <button
              type="button"
              onClick={handleImportFromLocalDb}
              disabled={dbEmployees.length === 0}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-45 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <Database className="h-3.5 w-3.5" />
              <span>
                {lang === 'hi'
                  ? `लोकल डेटाबेस से शिक्षक लोड (${dbEmployees.length})`
                  : `Load Staff from Local DB (${dbEmployees.length})`}
              </span>
            </button>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Teacher & Subject</th>
                  <th className="py-2 pr-3">Class Teacher (P1)</th>
                  <th className="py-2 pr-3">Mapped Classes</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {teachers.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-[var(--text-primary)]">{t.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {t.subject} · {t.tier}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3">
                      <select
                        value={t.classTeacherOf}
                        onChange={(e) => handleAssignClassTeacher(t.id, e.target.value)}
                        aria-label={`Class Teacher for ${t.name}`}
                        className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px]"
                      >
                        <option value="">—</option>
                        {classes.map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex flex-wrap gap-1">
                        {classes.map((cls) => {
                          const on = t.classes.includes(cls);
                          return (
                            <button
                              key={cls}
                              type="button"
                              onClick={() => toggleTeacherClass(t.id, cls)}
                              className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                on
                                  ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-55'
                              }`}
                            >
                              {cls.replace('Class ', 'C')}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveTeacher(t.id)}
                        aria-label={`Remove ${t.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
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
      </section>
    </div>
  );
}
