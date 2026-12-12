import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarOff,
  Check,
  Database,
  Edit3,
  FileDown,
  FileSpreadsheet,
  FileText,
  GitFork,
  Layers,
  Pencil,
  Pin,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import type { Language } from '../types/portal';
import {
  exportCsvFile,
  exportTablePdf,
  printBilingualPdfSheet,
} from '../utils/pdfExport';
import { exportTimetableDocx } from '../utils/timetableDocxExport';
import { exportSimpleTableXlsx, exportTimetableXlsx } from '../utils/xlsxExport';
import {
  ALL_CLASS_META,
  createInitialClassTeachers,
  createInitialMappings,
  createInitialTeachers,
  DEFAULT_PERIOD_TIMINGS,
  DEFAULT_RULE_CONFIG,
  generateSchoolTimetable,
  getSchoolDisplayRows,
  getSyncedPrimaryClasses,
  inferSubjectCategory,
  makeShortCode,
  type ClassSubjectMapping,
  type PeriodPreferenceRule,
  type PrimaryGroupMode,
  type SchoolWing,
  type SeniorStream,
  type SplitPeriodPart,
  type SubjectCategory,
  type TeacherRecord,
  type TimetableCell,
  type TimetableRuleConfig,
} from '../utils/timetableEngine';
import {
  MultiSelectDropdown,
  type MultiSelectOption,
} from './ui/MultiSelectDropdown';
import {
  StepWizardBar,
  StepWizardNavFooter,
  type WizardStepItem,
} from './ui/StepWizard';

interface TimetableMakerProps {
  lang: Language;
  onBack: () => void;
  onNavigatePath?: (href: string) => void;
}

type OutputViewMode = 'school' | 'class' | 'teacher' | 'substitution';

interface SubstitutionAssignment {
  id: string;
  periodIdx: number; // 0..7
  classId: string;
  subject: string;
  substituteTeacherId: string;
}

interface LeaveSubstitutionPlan {
  id: string;
  absentTeacherId: string;
  fromDate: string;
  toDate: string;
  reason: string;
  assignments: SubstitutionAssignment[];
}

const WINTER_TIMINGS = [
  '10:00 – 10:40',
  '10:40 – 11:20',
  '11:20 – 12:00',
  '12:00 – 12:40',
  '01:05 – 01:45',
  '01:45 – 02:25',
  '02:25 – 03:05',
  '03:05 – 03:45',
];

type SubjectPeriodDays = 2 | 3 | 6;

const SUBJECT_DAY_CHOICES: Array<{
  days: SubjectPeriodDays;
  value: string;
  labelEn: string;
  labelHi: string;
}> = [
  { days: 2, value: '2 Days', labelEn: '2 Days', labelHi: '2 दिन' },
  { days: 3, value: '3 Days', labelEn: '3 Days', labelHi: '3 दिन' },
  { days: 6, value: '6 Days', labelEn: '6 Days', labelHi: '6 दिन' },
];

function parseSubjectPeriodDays(daysLabel?: string): SubjectPeriodDays {
  const clean = (daysLabel ?? '').trim().toLowerCase();
  if (clean.startsWith('2') || clean === '1-2' || clean === '3-4' || clean === '5-6') {
    return 2;
  }
  if (clean.startsWith('3') || clean === '1-3' || clean === '4-6') {
    return 3;
  }
  return 6;
}

function formatSubjectDaysLabel(days: SubjectPeriodDays): string {
  return `${days} Days`;
}

const INITIAL_SCHOOL_SUBJECTS = [
  'Hindi',
  'English',
  'Maths',
  'Science',
  'Sst',
  'Sanskrit',
  'EVS',
  'Physics',
  'Chemistry',
  'Biology',
  'Hindi Literature',
  'Geography',
  'Political Science',
  'Economics',
  'Computer',
  'Library',
  'Physical Education',
  'ORF (Hindi / English)',
  'Remedial',
  'Computer / Phy.Edu / Library',
];

const TIMETABLE_DRAFT_STORAGE_KEY = 'shalasetu_timetable_draft_v2';

interface SavedTimetableDraft {
  step: number;
  schoolName: string;
  peeoName: string;
  session: string;
  udiseCode: string;
  blockDistrict: string;
  activeWings: SchoolWing[];
  teachers: TeacherRecord[];
  classTeachers: Record<string, string>;
  schoolSubjects: string[];
  mappings: ClassSubjectMapping[];
  teacherDraftSubjects: Record<string, string[]>;
  teacherSubjectDays: Record<string, SubjectPeriodDays>;
  preferences: PeriodPreferenceRule[];
  rules: TimetableRuleConfig;
  manualOverrides: Record<string, TimetableCell>;
  leavePlans: LeaveSubstitutionPlan[];
  seed: number;
  showShortCodes: boolean;
  savedAt: string;
}

function loadSavedTimetableDraft(): SavedTimetableDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(TIMETABLE_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedTimetableDraft>;
    if (!parsed || !Array.isArray(parsed.teachers) || !Array.isArray(parsed.mappings)) {
      return null;
    }
    return parsed as SavedTimetableDraft;
  } catch {
    return null;
  }
}

const TIMETABLE_STEPS: WizardStepItem[] = [
  {
    id: 'step-1',
    label: { hi: 'शिक्षक, कक्षाध्यापक व विषय', en: 'Teachers, Class Teachers & Subjects' },
    shortLabel: { hi: 'शिक्षक व विषय', en: 'Teachers & Subjects' },
  },
  {
    id: 'step-2',
    label: { hi: 'विद्यालय नाम व विषय-कक्षा मैपिंग', en: 'School Name & Subject-Class Mapping' },
    shortLabel: { hi: 'विद्यालय व मैपिंग', en: 'School & Mapping' },
  },
  {
    id: 'step-3',
    label: { hi: 'अवकाश प्रतिस्थापन', en: 'Leave Substitution' },
    shortLabel: { hi: 'अवकाश प्रतिस्थापन', en: 'Substitution' },
    optional: true,
  },
  {
    id: 'step-4',
    label: { hi: 'प्रीव्यू एवं डाउनलोड', en: 'Preview & Export' },
    shortLabel: { hi: 'प्रीव्यू', en: 'Preview' },
  },
];

function calcInclusiveDays(fromISO: string, toISO: string): number {
  const s = new Date(`${fromISO}T00:00:00`);
  const e = new Date(`${toISO}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return 1;
  return Math.round((e.getTime() - s.getTime()) / 86_400_000) + 1;
}

export function TimetableMaker({ lang, onBack }: TimetableMakerProps) {
  const isHi = lang === 'hi';
  const { employees: dbEmployees, schoolProfile, loadSampleData } = useSchoolData();
  const { isPinned, togglePin } = useUserPrefs();
  const pinned = isPinned('ws:timetable');

  const initialDraft = useMemo(() => loadSavedTimetableDraft(), []);

  // 4-Step Wizard State (0..3)
  const [step, setStep] = useState<number>(() =>
    typeof initialDraft?.step === 'number' && initialDraft.step >= 0 && initialDraft.step <= 3
      ? initialDraft.step
      : 0
  );

  // Save Progress State
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => initialDraft?.savedAt ?? null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [saveToastMsg, setSaveToastMsg] = useState<string | null>(null);
  const isFirstRenderRef = useRef<boolean>(true);

  // Step 2A: School & PEEO Header Info
  const [schoolName, setSchoolName] = useState(
    () =>
      initialDraft?.schoolName ||
      schoolProfile.schoolName ||
      (isHi ? 'राजकीय उच्च माध्यमिक विद्यालय, राजस्थान' : 'Govt. Senior Secondary School, Rajasthan')
  );
  const [peeoName, setPeeoName] = useState(
    () =>
      initialDraft?.peeoName ||
      schoolProfile.peeoName ||
      (isHi ? 'पीईईओ, रा.उ.मा.वि.' : 'PEEO, Govt. Sr. Sec. School')
  );
  const [session, setSession] = useState(() => initialDraft?.session || schoolProfile.session || '2026-27');
  const [udiseCode, setUdiseCode] = useState(() => initialDraft?.udiseCode ?? schoolProfile.udiseCode ?? '');
  const [blockDistrict, setBlockDistrict] = useState(
    () =>
      initialDraft?.blockDistrict ||
      [schoolProfile.block, schoolProfile.district].filter(Boolean).join(', ') ||
      'Rajasthan Education Dept.'
  );

  // Step 1: Wings, Teachers, Class Teachers & School Subjects Master
  const [activeWings, setActiveWings] = useState<SchoolWing[]>(
    () => (initialDraft?.activeWings?.length ? initialDraft.activeWings : ['1-5', '6-8', '9-12'])
  );
  const [teachers, setTeachers] = useState<TeacherRecord[]>(
    () => (initialDraft?.teachers?.length ? initialDraft.teachers : createInitialTeachers())
  );
  const [classTeachers, setClassTeachers] = useState<Record<string, string>>(
    () => initialDraft?.classTeachers ?? createInitialClassTeachers()
  );
  const [schoolSubjects, setSchoolSubjects] = useState<string[]>(
    () => (initialDraft?.schoolSubjects?.length ? initialDraft.schoolSubjects : INITIAL_SCHOOL_SUBJECTS)
  );
  const [newSchoolSubjectInput, setNewSchoolSubjectInput] = useState('');

  // Step 2B: Subject-Class-Teacher Mappings & Optional Preferences
  const [mappings, setMappings] = useState<ClassSubjectMapping[]>(
    () => (initialDraft?.mappings?.length ? initialDraft.mappings : createInitialMappings())
  );
  const [preferences, setPreferences] = useState<PeriodPreferenceRule[]>(
    () => initialDraft?.preferences ?? []
  );
  const [rules, setRules] = useState<TimetableRuleConfig>(() => initialDraft?.rules ?? DEFAULT_RULE_CONFIG);
  const [manualOverrides, setManualOverrides] = useState<Record<string, TimetableCell>>(
    () => initialDraft?.manualOverrides ?? {}
  );
  const [seed, setSeed] = useState(() => initialDraft?.seed ?? 0);

  // Step 3: Optional Multi-Day Leave Substitution Plans
  const todayISO = new Date().toISOString().slice(0, 10);
  const [leavePlans, setLeavePlans] = useState<LeaveSubstitutionPlan[]>(
    () => initialDraft?.leavePlans ?? []
  );
  const [leaveTeacherId, setLeaveTeacherId] = useState<string>('');
  const [leaveFromDate, setLeaveFromDate] = useState<string>(todayISO);
  const [leaveToDate, setLeaveToDate] = useState<string>(todayISO);
  const [leaveReason, setLeaveReason] = useState<string>('CL / आकस्मिक अवकाश');
  const [overlaySubstitutions, setOverlaySubstitutions] = useState<boolean>(true);
  const [extraSubPlanId, setExtraSubPlanId] = useState<string | null>(null);
  const [extraSubPeriod, setExtraSubPeriod] = useState<number>(0);
  const [extraSubClass, setExtraSubClass] = useState<string>('X');
  const [extraSubSubject, setExtraSubSubject] = useState<string>('Hindi');
  const [extraSubTeacherId, setExtraSubTeacherId] = useState<string>('');

  // Step 4: Preview Controls
  const [viewMode, setViewMode] = useState<OutputViewMode>('school');
  const [selectedClass, setSelectedClass] = useState<string>('XII');
  const [mappingClassFilter, setMappingClassFilter] = useState<string>('XII');
  const [showShortCodes, setShowShortCodes] = useState<boolean>(
    () => initialDraft?.showShortCodes ?? true
  );
  const [exportingDocx, setExportingDocx] = useState<boolean>(false);
  const [exportingXlsx, setExportingXlsx] = useState<boolean>(false);

  // Add / Edit Teacher Form State
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherCode, setNewTeacherCode] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState('');
  const [teacherStatusMsg, setTeacherStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [editTName, setEditTName] = useState('');
  const [editTCode, setEditTCode] = useState('');
  const [editTSubject, setEditTSubject] = useState('');

  // Add Mapping Row State (Step 2 Advanced)
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjTeacherId, setNewSubjTeacherId] = useState('');
  const [newSubjDays, setNewSubjDays] = useState('6 Days');
  const [newSubjPeriods, setNewSubjPeriods] = useState(1);

  // Step 2C: Split-Week Shared Period & Parallel Stream Class Builder State
  const [specialMappingTab, setSpecialMappingTab] = useState<'split' | 'parallel'>('split');
  const [splitTargetClasses, setSplitTargetClasses] = useState<string[]>(['X']);
  const [splitLockPeriod, setSplitLockPeriod] = useState<number | ''>(8);
  const [splitPartsDraft, setSplitPartsDraft] = useState<
    Array<{ subject: string; teacherId: string; days: 2 | 3 }>
  >([
    { subject: 'Computer', teacherId: 't-cmp', days: 2 },
    { subject: 'Library', teacherId: 't-lib', days: 2 },
    { subject: 'Physical Education', teacherId: 't-mkt', days: 2 },
  ]);
  const [specialStatusMsg, setSpecialStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [parallelTargetClasses, setParallelTargetClasses] = useState<string[]>(['XII']);
  const [parallelSubjA, setParallelSubjA] = useState<string>('Economics');
  const [parallelTeacherA, setParallelTeacherA] = useState<string>('t-ms');
  const [parallelSubjB, setParallelSubjB] = useState<string>('Political Science');
  const [parallelTeacherB, setParallelTeacherB] = useState<string>('t-dk');
  const [parallelDays, setParallelDays] = useState<SubjectPeriodDays>(6);
  const [parallelPeriodsPerDay, setParallelPeriodsPerDay] = useState<number>(1);
  const [parallelLockPeriod, setParallelLockPeriod] = useState<number | ''>('');

  // Preference Form State (Step 2 optional)
  const [prefTeacherId, setPrefTeacherId] = useState('');
  const [prefMode, setPrefMode] = useState<PeriodPreferenceRule['mode']>('prefer-morning');
  const [prefPeriod, setPrefPeriod] = useState<number>(1);

  // Cell Quick-Edit Modal (Step 4)
  const [editingCell, setEditingCell] = useState<{
    classId: string;
    pIdx: number;
    subject: string;
    daysLabel: string;
    teacherId: string;
  } | null>(null);

  // Generate Base 8-Period Rajasthan Timetable
  const result = useMemo(
    () =>
      generateSchoolTimetable({
        wings: activeWings,
        teachers,
        classTeachers,
        mappings,
        preferences,
        rules,
        manualOverrides,
        seed,
      }),
    [activeWings, teachers, classTeachers, mappings, preferences, rules, manualOverrides, seed]
  );

  const effectiveSelectedClass = result.activeClasses.includes(selectedClass)
    ? selectedClass
    : (result.activeClasses[0] ?? 'X');

  const effectiveMappingClass = result.activeClasses.includes(mappingClassFilter)
    ? mappingClassFilter
    : (result.activeClasses[0] ?? 'X');

  const schoolDisplayRows = useMemo(
    () => getSchoolDisplayRows(result.activeClasses, rules.primaryGroupMode, isHi),
    [result.activeClasses, rules.primaryGroupMode, isHi]
  );

  // Map substitutions by `${classId}::${pIdx}` for Step 4 Preview overlay
  const substitutionLookup = useMemo(() => {
    const map = new Map<
      string,
      { absentName: string; absentCode: string; subTeacher: TeacherRecord; days: number }
    >();
    for (const plan of leavePlans) {
      const absent = teachers.find((t) => t.id === plan.absentTeacherId);
      if (!absent) continue;
      const days = calcInclusiveDays(plan.fromDate, plan.toDate);
      for (const a of plan.assignments) {
        if (!a.substituteTeacherId) continue;
        const sub = teachers.find((t) => t.id === a.substituteTeacherId);
        if (!sub) continue;
        map.set(`${a.classId}::${a.periodIdx}`, {
          absentName: absent.name,
          absentCode: absent.shortCode,
          subTeacher: sub,
          days,
        });
      }
    }
    return map;
  }, [leavePlans, teachers]);

  const totalSubstitutedSlots = useMemo(
    () =>
      leavePlans.reduce(
        (acc, p) => acc + p.assignments.filter((a) => Boolean(a.substituteTeacherId)).length,
        0
      ),
    [leavePlans]
  );

  const absentTeacherIds = useMemo(
    () => new Set(leavePlans.map((p) => p.absentTeacherId)),
    [leavePlans]
  );

  // Find teachers who are FREE in a given period (0..7) and NOT on leave
  const getFreeTeachersForPeriod = (periodIdx: number, excludeTeacherId?: string): TeacherRecord[] => {
    return teachers.filter((t) => {
      if (t.id === excludeTeacherId || absentTeacherIds.has(t.id)) return false;
      const slot = result.teacherSchedule[t.id]?.[periodIdx];
      return !slot;
    });
  };

  // --- STEP 1 HANDLERS ---
  const toggleWing = (wing: SchoolWing) => {
    setActiveWings((prev) => {
      if (prev.includes(wing)) {
        return prev.length > 1 ? prev.filter((w) => w !== wing) : prev;
      }
      return [...prev, wing];
    });
  };

  const applyTwoTeacherPrimaryPreset = () => {
    const t1: TeacherRecord = {
      id: 'pt-1',
      name: isHi ? 'शिक्षक-1 (L-1 हिंदी/पर्यावरण)' : 'Teacher 1 (L-1 Hindi / EVS)',
      shortCode: 'T1',
      primarySubject: 'Hindi / EVS',
    };
    const t2: TeacherRecord = {
      id: 'pt-2',
      name: isHi ? 'शिक्षक-2 (L-1 गणित/अंग्रेजी)' : 'Teacher 2 (L-1 Maths / English)',
      shortCode: 'T2',
      primarySubject: 'Maths / English',
    };
    const nextClassTeachers: Record<string, string> = {
      I: 'pt-1',
      II: 'pt-1',
      III: 'pt-2',
      IV: 'pt-2',
      V: 'pt-2',
    };
    const planA: Array<{ subj: string; tid: string; p: number; cat: SubjectCategory }> = [
      { subj: 'Hindi', tid: 'pt-1', p: 1, cat: 'medium' },
      { subj: 'Maths', tid: 'pt-2', p: 2, cat: 'hard' },
      { subj: 'English', tid: 'pt-2', p: 3, cat: 'hard' },
      { subj: 'EVS', tid: 'pt-1', p: 4, cat: 'medium' },
      { subj: 'ORF (Hindi / English)', tid: 'pt-1', p: 5, cat: 'orf-remedial' },
      { subj: 'Maths', tid: 'pt-2', p: 6, cat: 'medium' },
      { subj: 'English', tid: 'pt-2', p: 7, cat: 'medium' },
      { subj: 'Remedial', tid: 'pt-1', p: 8, cat: 'orf-remedial' },
    ];
    const planB: Array<{ subj: string; tid: string; p: number; cat: SubjectCategory }> = [
      { subj: 'Maths', tid: 'pt-2', p: 1, cat: 'hard' },
      { subj: 'Hindi', tid: 'pt-1', p: 2, cat: 'medium' },
      { subj: 'EVS', tid: 'pt-1', p: 3, cat: 'medium' },
      { subj: 'English', tid: 'pt-2', p: 4, cat: 'hard' },
      { subj: 'Maths', tid: 'pt-2', p: 5, cat: 'medium' },
      { subj: 'ORF (Hindi / English)', tid: 'pt-1', p: 6, cat: 'orf-remedial' },
      { subj: 'Hindi', tid: 'pt-1', p: 7, cat: 'medium' },
      { subj: 'Remedial', tid: 'pt-2', p: 8, cat: 'orf-remedial' },
    ];
    const nextMappings: ClassSubjectMapping[] = [];
    ['I', 'II'].forEach((cls) => {
      planA.forEach((item, idx) => {
        nextMappings.push({
          id: `2t-${cls}-${idx}`,
          classId: cls,
          subject: item.subj,
          teacherId: item.tid,
          daysLabel: '1-6',
          periodsPerDay: 1,
          category: item.cat,
          lockedPeriod: item.p,
        });
      });
    });
    ['III', 'IV', 'V'].forEach((cls) => {
      planB.forEach((item, idx) => {
        nextMappings.push({
          id: `2t-${cls}-${idx}`,
          classId: cls,
          subject: item.subj,
          teacherId: item.tid,
          daysLabel: '1-6',
          periodsPerDay: 1,
          category: item.cat,
          lockedPeriod: item.p,
        });
      });
    });

    setActiveWings(['1-5']);
    setRules((prev) => ({ ...prev, primaryGroupMode: '12_35' }));
    setTeachers([t1, t2]);
    setClassTeachers(nextClassTeachers);
    setMappings(nextMappings);
    setTeacherDraftSubjects({});
    setTeacherSubjectDays({});
    setLeavePlans([]);
    setManualOverrides({});
    setSelectedClass('I');
    setMappingClassFilter('I');
    setTeacherStatusMsg({
      type: 'ok',
      text: isHi ? '2-शिक्षक प्राथमिक विद्यालय प्रीसेट लोड हुआ।' : 'Loaded 2-Teacher Primary School preset.',
    });
  };

  const applyUpperPrimaryPreset = () => {
    setActiveWings(['1-5', '6-8']);
    setRules((prev) => ({ ...prev, primaryGroupMode: '12_35' }));
    setTeachers(createInitialTeachers().slice(0, 6));
    setClassTeachers(createInitialClassTeachers());
    setMappings(createInitialMappings());
    setTeacherDraftSubjects({});
    setTeacherSubjectDays({});
    setLeavePlans([]);
    setManualOverrides({});
    setSelectedClass('VIII');
    setMappingClassFilter('VIII');
    setTeacherStatusMsg({
      type: 'ok',
      text: isHi ? 'उच्च प्राथमिक (1–8) प्रीसेट लोड हुआ।' : 'Loaded Upper Primary (1–8) preset.',
    });
  };

  const handleResetAll = () => {
    setActiveWings(['1-5', '6-8', '9-12']);
    setTeachers(createInitialTeachers());
    setClassTeachers(createInitialClassTeachers());
    setSchoolSubjects(INITIAL_SCHOOL_SUBJECTS);
    setMappings(createInitialMappings());
    setTeacherDraftSubjects({});
    setTeacherSubjectDays({});
    setPreferences([]);
    setRules(DEFAULT_RULE_CONFIG);
    setLeavePlans([]);
    setManualOverrides({});
    setSeed(0);
    setTeacherStatusMsg(null);
    setSpecialStatusMsg(null);
    setLastSavedAt(null);
    setHasUnsavedChanges(false);
    try {
      window.localStorage.removeItem(TIMETABLE_DRAFT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleImportFromSchoolSettings = () => {
    if (dbEmployees.length === 0) {
      loadSampleData();
      setTeacherStatusMsg({
        type: 'ok',
        text: isHi
          ? 'डेमो स्टाफ विद्यालय सेटिंग में लोड हुआ — अब पुनः "शिक्षक लोड करें" दबाएँ।'
          : 'Sample staff loaded into School Settings — click Load Teachers again.',
      });
      return;
    }
    if (schoolProfile.schoolName) setSchoolName(schoolProfile.schoolName);
    if (schoolProfile.peeoName) setPeeoName(schoolProfile.peeoName);
    if (schoolProfile.udiseCode) setUdiseCode(schoolProfile.udiseCode);
    const imported: TeacherRecord[] = dbEmployees.map((emp, idx) => ({
      id: `db-tr-${emp.id || idx}`,
      name: emp.name || emp.empId,
      shortCode: makeShortCode(emp.name || emp.empId),
      primarySubject: emp.subject || emp.post || 'General',
      designation: emp.post,
    }));
    setTeachers(imported);
    const nextCT: Record<string, string> = {};
    result.activeClasses.forEach((cls, idx) => {
      nextCT[cls] = imported[idx % imported.length].id;
    });
    setClassTeachers(nextCT);
    setMappings((prev) =>
      prev.map((m, idx) => {
        const matched = imported.find((t) =>
          t.primarySubject.toLowerCase().includes(m.subject.toLowerCase().slice(0, 4))
        );
        return { ...m, teacherId: (matched ?? imported[idx % imported.length]).id };
      })
    );
    setTeacherDraftSubjects({});
    setTeacherSubjectDays({});
    setLeavePlans([]);
    setTeacherStatusMsg({
      type: 'ok',
      text: isHi
        ? `विद्यालय सेटिंग से ${imported.length} शिक्षक लोड किए गए।`
        : `Loaded ${imported.length} teachers from School Settings.`,
    });
  };

  const handleAddTeacherSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTeacherName.trim();
    if (!trimmed) {
      setTeacherStatusMsg({
        type: 'err',
        text: isHi ? 'कृपया शिक्षक का नाम लिखें।' : 'Please enter the teacher name.',
      });
      return;
    }
    const baseCode = (newTeacherCode.trim() || makeShortCode(trimmed)).toUpperCase().slice(0, 5);
    const existingCodes = new Set(teachers.map((t) => t.shortCode.toUpperCase()));
    let finalCode = baseCode;
    let suffix = 2;
    while (existingCodes.has(finalCode)) {
      finalCode = `${baseCode.slice(0, 3)}${suffix++}`;
    }
    const subj = newTeacherSubject.trim() || 'General';
    const newRecord: TeacherRecord = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      shortCode: finalCode,
      primarySubject: subj,
    };
    setTeachers((prev) => [newRecord, ...prev]);
    if (subj !== 'General' && !schoolSubjects.some((s) => s.toLowerCase() === subj.toLowerCase())) {
      setSchoolSubjects((prev) => [...prev, subj]);
    }
    setTeacherStatusMsg({
      type: 'ok',
      text: isHi ? `"${trimmed}" (${finalCode}) जोड़ा गया।` : `Added "${trimmed}" (${finalCode}).`,
    });
    setNewTeacherName('');
    setNewTeacherCode('');
    setNewTeacherSubject('');
  };

  const saveEditTeacher = (id: string) => {
    const trimmed = editTName.trim();
    if (!trimmed) return;
    const code = (editTCode.trim() || makeShortCode(trimmed)).toUpperCase().slice(0, 5);
    setTeachers((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, name: trimmed, shortCode: code, primarySubject: editTSubject.trim() || 'General' } : t
      )
    );
    setEditingTeacherId(null);
  };

  const handleDeleteTeacher = (id: string) => {
    if (teachers.length <= 1) return;
    const fallbackId = teachers.find((t) => t.id !== id)?.id ?? '';
    setTeachers((prev) => prev.filter((t) => t.id !== id));
    setClassTeachers((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((cls) => {
        if (next[cls] === id) next[cls] = '';
      });
      return next;
    });
    setMappings((prev) =>
      prev.map((m) => ({
        ...m,
        teacherId: m.teacherId === id ? fallbackId : m.teacherId,
        secondaryTeacherId: m.secondaryTeacherId === id ? undefined : m.secondaryTeacherId,
      }))
    );
    setLeavePlans((prev) => prev.filter((p) => p.absentTeacherId !== id));
  };

  const handleSetClassTeacher = (classId: string, teacherId: string) => {
    const synced = getSyncedPrimaryClasses(classId, rules.primaryGroupMode);
    setClassTeachers((prev) => {
      const next = { ...prev };
      synced.forEach((cls) => {
        next[cls] = teacherId;
      });
      return next;
    });
  };

  const handleAddSchoolSubject = (e: FormEvent) => {
    e.preventDefault();
    const clean = newSchoolSubjectInput.trim();
    if (!clean) return;
    if (!schoolSubjects.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSchoolSubjects((prev) => [...prev, clean]);
    }
    setNewSchoolSubjectInput('');
  };

  const handleRemoveSchoolSubject = (subj: string) => {
    setSchoolSubjects((prev) => prev.filter((s) => s !== subj));
  };

  // --- STEP 2 HANDLERS ---
  const [teacherDraftSubjects, setTeacherDraftSubjects] = useState<Record<string, string[]>>(
    () => initialDraft?.teacherDraftSubjects ?? {}
  );
  const [teacherSubjectDays, setTeacherSubjectDays] = useState<Record<string, SubjectPeriodDays>>(
    () => initialDraft?.teacherSubjectDays ?? {}
  );

  // Track unsaved changes after initial mount
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    setHasUnsavedChanges(true);
  }, [
    step,
    schoolName,
    peeoName,
    session,
    udiseCode,
    blockDistrict,
    activeWings,
    teachers,
    classTeachers,
    schoolSubjects,
    mappings,
    teacherDraftSubjects,
    teacherSubjectDays,
    preferences,
    rules,
    manualOverrides,
    leavePlans,
    seed,
    showShortCodes,
  ]);

  const handleSaveProgress = () => {
    const nowTime = new Date().toLocaleTimeString(isHi ? 'hi-IN' : 'en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const draft: SavedTimetableDraft = {
      step,
      schoolName,
      peeoName,
      session,
      udiseCode,
      blockDistrict,
      activeWings,
      teachers,
      classTeachers,
      schoolSubjects,
      mappings,
      teacherDraftSubjects,
      teacherSubjectDays,
      preferences,
      rules,
      manualOverrides,
      leavePlans,
      seed,
      showShortCodes,
      savedAt: nowTime,
    };
    try {
      window.localStorage.setItem(TIMETABLE_DRAFT_STORAGE_KEY, JSON.stringify(draft));
      setLastSavedAt(nowTime);
      setHasUnsavedChanges(false);
      setSaveToastMsg(
        isHi ? `प्रगति सहेजी गई (${nowTime})` : `Progress saved (${nowTime})`
      );
      window.setTimeout(() => {
        setSaveToastMsg((prev) =>
          prev && prev.includes(nowTime) ? null : prev
        );
      }, 3200);
    } catch {
      setSaveToastMsg(
        isHi ? 'ब्राउज़र स्टोरेज में सहेजने में त्रुटि।' : 'Unable to save in browser storage.'
      );
    }
  };

  const classDropdownOptions = useMemo<MultiSelectOption[]>(
    () =>
      result.activeClasses.map((cls) => {
        const meta = ALL_CLASS_META.find((c) => c.id === cls);
        return {
          value: cls,
          label: isHi ? `कक्षा ${cls}` : `Class ${cls}`,
          meta: meta?.wing,
        };
      }),
    [result.activeClasses, isHi]
  );

  const subjectDropdownOptions = useMemo<MultiSelectOption[]>(() => {
    const seen = new Set<string>();
    const list: MultiSelectOption[] = [];
    const addUnique = (subj: string) => {
      const clean = subj.trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      list.push({ value: clean, label: clean });
    };
    schoolSubjects.forEach(addUnique);
    mappings.forEach((m) => addUnique(m.subject));
    return list;
  }, [schoolSubjects, mappings]);

  const isSpecialMapping = (m: ClassSubjectMapping) =>
    Boolean(m.isParallel || (m.splitParts && m.splitParts.length > 0));

  const getTeacherSelectedClasses = (teacherId: string): string[] =>
    result.activeClasses.filter((cls) =>
      mappings.some(
        (m) => !isSpecialMapping(m) && m.teacherId === teacherId && m.classId === cls
      )
    );

  const getTeacherSelectedSubjects = (teacherId: string): string[] => {
    const mappedSubjects: string[] = [];
    for (const m of mappings) {
      if (
        !isSpecialMapping(m) &&
        m.teacherId === teacherId &&
        result.activeClasses.includes(m.classId) &&
        !mappedSubjects.includes(m.subject)
      ) {
        mappedSubjects.push(m.subject);
      }
    }
    if (mappedSubjects.length > 0) return mappedSubjects;

    if (teacherDraftSubjects[teacherId] !== undefined) {
      return teacherDraftSubjects[teacherId];
    }

    const teacher = teachers.find((t) => t.id === teacherId);
    if (teacher && teacher.primarySubject && teacher.primarySubject.toLowerCase() !== 'general') {
      const parts = teacher.primarySubject
        .split(/[/,]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const matched = parts
        .map((p) => {
          const exact = subjectDropdownOptions.find(
            (opt) => opt.value.toLowerCase() === p.toLowerCase()
          );
          return exact ? exact.value : p;
        })
        .filter((v, idx, arr) => arr.indexOf(v) === idx);
      if (matched.length > 0) return matched;
    }

    return [];
  };

  const getTeacherSubjectDays = (teacherId: string, subject: string): SubjectPeriodDays => {
    const key = `${teacherId}::${subject}`;
    if (teacherSubjectDays[key] !== undefined) {
      return teacherSubjectDays[key];
    }
    const existing = mappings.find(
      (m) =>
        !isSpecialMapping(m) &&
        m.teacherId === teacherId &&
        m.subject === subject &&
        result.activeClasses.includes(m.classId)
    );
    if (existing) {
      return parseSubjectPeriodDays(existing.daysLabel);
    }
    return 6;
  };

  const handleTeacherSubjectDaysChange = (
    teacherId: string,
    subject: string,
    days: SubjectPeriodDays
  ) => {
    const key = `${teacherId}::${subject}`;
    setTeacherSubjectDays((prev) => ({ ...prev, [key]: days }));
    const nextLabel = formatSubjectDaysLabel(days);
    setMappings((prev) =>
      prev.map((m) =>
        !isSpecialMapping(m) && m.teacherId === teacherId && m.subject === subject
          ? { ...m, daysLabel: nextLabel }
          : m
      )
    );
  };

  const handleTeacherClassesChange = (teacherId: string, nextClasses: string[]) => {
    const currentSubjects = getTeacherSelectedSubjects(teacherId);
    const subjectsToUse =
      currentSubjects.length > 0 ? currentSubjects : [schoolSubjects[0] || 'Hindi'];

    // Preserve chosen subjects in draft state even if all classes are temporarily cleared
    if (nextClasses.length === 0) {
      setTeacherDraftSubjects((prev) => ({
        ...prev,
        [teacherId]: currentSubjects,
      }));
    }

    setMappings((prev) => {
      const kept = prev.filter(
        (m) => isSpecialMapping(m) || m.teacherId !== teacherId || nextClasses.includes(m.classId)
      );
      const additions: ClassSubjectMapping[] = [];
      const stamp = Date.now();

      nextClasses.forEach((cls, cIdx) => {
        const alreadyHasClass = kept.some(
          (m) => !isSpecialMapping(m) && m.teacherId === teacherId && m.classId === cls
        );
        if (!alreadyHasClass) {
          subjectsToUse.forEach((subj, sIdx) => {
            const days = getTeacherSubjectDays(teacherId, subj);
            additions.push({
              id: `tm-${stamp}-${teacherId}-${cls}-${cIdx}-${sIdx}`,
              classId: cls,
              subject: subj,
              teacherId,
              daysLabel: formatSubjectDaysLabel(days),
              periodsPerDay: 1,
              category: inferSubjectCategory(subj, cls),
              lockedPeriod: null,
            });
          });
        }
      });

      return [...kept, ...additions];
    });
  };

  const handleTeacherSubjectsChange = (teacherId: string, nextSubjects: string[]) => {
    setTeacherDraftSubjects((prev) => ({
      ...prev,
      [teacherId]: nextSubjects,
    }));

    const assignedClasses = getTeacherSelectedClasses(teacherId);
    if (assignedClasses.length === 0) return;

    setMappings((prev) => {
      const kept = prev.filter(
        (m) => isSpecialMapping(m) || m.teacherId !== teacherId || nextSubjects.includes(m.subject)
      );
      const additions: ClassSubjectMapping[] = [];
      const stamp = Date.now();

      assignedClasses.forEach((cls, cIdx) => {
        nextSubjects.forEach((subj, sIdx) => {
          const exists = kept.some(
            (m) =>
              !isSpecialMapping(m) &&
              m.teacherId === teacherId &&
              m.classId === cls &&
              m.subject === subj
          );
          if (!exists) {
            const days = getTeacherSubjectDays(teacherId, subj);
            additions.push({
              id: `tms-${stamp}-${teacherId}-${cls}-${cIdx}-${sIdx}`,
              classId: cls,
              subject: subj,
              teacherId,
              daysLabel: formatSubjectDaysLabel(days),
              periodsPerDay: 1,
              category: inferSubjectCategory(subj, cls),
              lockedPeriod: null,
            });
          }
        });
      });

      return [...kept, ...additions];
    });
  };

  // --- STEP 2C HANDLERS: SPLIT-WEEK SHARED PERIODS & PARALLEL STREAM CLASSES ---
  const splitMappings = useMemo(
    () =>
      mappings.filter(
        (m) => m.splitParts && m.splitParts.length > 0 && result.activeClasses.includes(m.classId)
      ),
    [mappings, result.activeClasses]
  );

  const parallelMappings = useMemo(
    () =>
      mappings.filter(
        (m) => m.isParallel && m.secondarySubject && result.activeClasses.includes(m.classId)
      ),
    [mappings, result.activeClasses]
  );

  const splitTotalDays = splitPartsDraft.reduce((acc, p) => acc + p.days, 0);

  const findTeacherForKeyword = (keyword: string, fallbackIdx: number): string => {
    const low = keyword.toLowerCase();
    const match = teachers.find(
      (t) =>
        t.primarySubject.toLowerCase().includes(low) ||
        (t.designation ?? '').toLowerCase().includes(low) ||
        t.name.toLowerCase().includes(low)
    );
    return match?.id ?? teachers[fallbackIdx % Math.max(1, teachers.length)]?.id ?? '';
  };

  const applyCompLibPhyPreset = () => {
    setSplitPartsDraft([
      { subject: 'Computer', teacherId: findTeacherForKeyword('comp', 0), days: 2 },
      { subject: 'Library', teacherId: findTeacherForKeyword('lib', 1), days: 2 },
      { subject: 'Physical Education', teacherId: findTeacherForKeyword('phy', 2), days: 2 },
    ]);
    setSplitLockPeriod(8);
    setSpecialStatusMsg(null);
  };

  const handleAddSplitSharedPeriod = () => {
    const validClasses = splitTargetClasses.filter((c) => result.activeClasses.includes(c));
    if (validClasses.length === 0) {
      setSpecialStatusMsg({
        type: 'err',
        text: isHi ? 'कृपया कम से कम एक कक्षा चुनें।' : 'Please select at least one class.',
      });
      return;
    }
    if (splitPartsDraft.length < 2) {
      setSpecialStatusMsg({
        type: 'err',
        text: isHi ? 'कम से कम 2 विषय जोड़ें।' : 'Add at least 2 subjects to share one period.',
      });
      return;
    }
    if (splitTotalDays > 6) {
      setSpecialStatusMsg({
        type: 'err',
        text: isHi
          ? `कुल दिवस ${splitTotalDays} हो गए हैं — एक कालांश में अधिकतम 6 दिन (2+2+2 या 3+3) हो सकते हैं।`
          : `Total days is ${splitTotalDays} — a single shared period can have at most 6 days (2+2+2 or 3+3).`,
      });
      return;
    }
    const invalidPart = splitPartsDraft.some((p) => !p.subject.trim() || !p.teacherId);
    if (invalidPart) {
      setSpecialStatusMsg({
        type: 'err',
        text: isHi ? 'प्रत्येक भाग के लिए विषय और शिक्षक चुनें।' : 'Select both subject and teacher for every part.',
      });
      return;
    }

    let cursor = 1;
    const resolvedParts: SplitPeriodPart[] = splitPartsDraft.map((p) => {
      const start = cursor;
      const end = Math.min(6, cursor + p.days - 1);
      cursor = end + 1;
      return {
        subject: p.subject.trim(),
        teacherId: p.teacherId,
        days: p.days,
        daysRange: `${start}-${end}`,
      };
    });

    const partSubjectsLower = new Set(resolvedParts.map((p) => p.subject.toLowerCase()));
    const stamp = Date.now();
    const lockNum = splitLockPeriod === '' ? null : Number(splitLockPeriod);

    setMappings((prev) => {
      // Remove conflicting standalone or old combined P8 optional entries for these same subjects in target classes
      const cleaned = prev.filter((m) => {
        if (!validClasses.includes(m.classId)) return true;
        if (m.lockedPeriod === 8 && lockNum === 8 && m.subject.toLowerCase().includes('computer') && m.subject.toLowerCase().includes('library')) {
          return false;
        }
        if (!isSpecialMapping(m) && partSubjectsLower.has(m.subject.toLowerCase())) {
          return false;
        }
        return true;
      });

      const created: ClassSubjectMapping[] = validClasses.map((cls, idx) => ({
        id: `split-${stamp}-${cls}-${idx}`,
        classId: cls,
        subject: resolvedParts.map((p) => p.subject).join(' / '),
        teacherId: resolvedParts[0].teacherId,
        splitParts: resolvedParts,
        daysLabel: resolvedParts.map((p) => p.daysRange).join(' · '),
        periodsPerDay: 1,
        category: 'light',
        lockedPeriod: lockNum,
      }));

      return [...cleaned, ...created];
    });

    setSpecialStatusMsg({
      type: 'ok',
      text: isHi
        ? `कक्षा ${validClasses.join(', ')} के लिए संयुक्त कालांश (${resolvedParts.map((p) => `${p.days} दिन ${p.subject}`).join(' + ')}) जोड़ा गया।`
        : `Added shared period (${resolvedParts.map((p) => `${p.days}d ${p.subject}`).join(' + ')}) for Class ${validClasses.join(', ')}.`,
    });
  };

  const handleAddParallelClass = () => {
    const validClasses = parallelTargetClasses.filter((c) => result.activeClasses.includes(c));
    if (validClasses.length === 0) {
      setSpecialStatusMsg({
        type: 'err',
        text: isHi ? 'कृपया कम से कम एक कक्षा चुनें।' : 'Please select at least one class.',
      });
      return;
    }
    const tA = parallelTeacherA || teachers[0]?.id;
    const tB = parallelTeacherB || teachers[1]?.id || teachers[0]?.id;
    if (!parallelSubjA.trim() || !parallelSubjB.trim() || !tA || !tB) {
      setSpecialStatusMsg({
        type: 'err',
        text: isHi ? 'दोनों समानांतर विषयों एवं शिक्षकों का चयन करें।' : 'Please choose both parallel subjects and teachers.',
      });
      return;
    }
    if (tA === tB) {
      setSpecialStatusMsg({
        type: 'err',
        text: isHi
          ? 'समानांतर कक्षा के लिए दो अलग-अलग शिक्षक चुनें (एक ही कालांश में दोनों समूह साथ चलेंगे)।'
          : 'Select two different teachers for a parallel class (both groups run simultaneously).',
      });
      return;
    }

    const subjALow = parallelSubjA.trim().toLowerCase();
    const subjBLow = parallelSubjB.trim().toLowerCase();
    const stamp = Date.now();
    const lockNum = parallelLockPeriod === '' ? null : Number(parallelLockPeriod);

    setMappings((prev) => {
      // Remove duplicate standalone or prior identical parallel pair in the target classes
      const cleaned = prev.filter((m) => {
        if (!validClasses.includes(m.classId)) return true;
        const mSub = m.subject.toLowerCase();
        const mSec = (m.secondarySubject ?? '').toLowerCase();
        if (m.isParallel && ((mSub === subjALow && mSec === subjBLow) || (mSub === subjBLow && mSec === subjALow))) {
          return false;
        }
        if (!isSpecialMapping(m) && (mSub === subjALow || mSub === subjBLow)) {
          return false;
        }
        return true;
      });

      const created: ClassSubjectMapping[] = validClasses.map((cls, idx) => ({
        id: `par-${stamp}-${cls}-${idx}`,
        classId: cls,
        subject: parallelSubjA.trim(),
        teacherId: tA,
        secondarySubject: parallelSubjB.trim(),
        secondaryTeacherId: tB,
        isParallel: true,
        daysLabel: formatSubjectDaysLabel(parallelDays),
        periodsPerDay: parallelPeriodsPerDay,
        category: 'parallel',
        lockedPeriod: lockNum,
      }));

      return [...cleaned, ...created];
    });

    setSpecialStatusMsg({
      type: 'ok',
      text: isHi
        ? `कक्षा ${validClasses.join(', ')} में समानांतर कक्षा (${parallelSubjA} ∥ ${parallelSubjB}) जोड़ी गई।`
        : `Added parallel class (${parallelSubjA} ∥ ${parallelSubjB}) for Class ${validClasses.join(', ')}.`,
    });
  };

  const filteredMappings = useMemo(
    () => mappings.filter((m) => m.classId === effectiveMappingClass),
    [mappings, effectiveMappingClass]
  );

  const handleUpdateMapping = (
    mappingId: string,
    patch: Partial<Omit<ClassSubjectMapping, 'id' | 'classId'>>
  ) => {
    setMappings((prev) => {
      const target = prev.find((m) => m.id === mappingId);
      if (!target) return prev;
      const syncedClasses = getSyncedPrimaryClasses(target.classId, rules.primaryGroupMode);
      return prev.map((m) => {
        if (m.id === mappingId) return { ...m, ...patch };
        if (syncedClasses.length > 1 && syncedClasses.includes(m.classId) && m.subject === target.subject) {
          return { ...m, ...patch };
        }
        return m;
      });
    });
  };

  const handleAddMapping = () => {
    const subj = (newSubjName || schoolSubjects[0] || '').trim();
    const tid = newSubjTeacherId || teachers[0]?.id;
    if (!subj || !tid) return;

    const targets = getSyncedPrimaryClasses(effectiveMappingClass, rules.primaryGroupMode);
    const created: ClassSubjectMapping[] = targets.map((cls, idx) => ({
      id: `map-${Date.now()}-${idx}`,
      classId: cls,
      subject: subj,
      teacherId: tid,
      daysLabel: newSubjDays.trim() || '1-6',
      periodsPerDay: newSubjPeriods,
      category: inferSubjectCategory(subj, cls),
      lockedPeriod: null,
    }));
    setMappings((prev) => [...prev, ...created]);
    setNewSubjName('');
    setNewSubjDays('1-6');
    setNewSubjPeriods(1);
  };

  const handleDeleteMapping = (mappingId: string) => {
    setMappings((prev) => {
      const target = prev.find((m) => m.id === mappingId);
      if (!target) return prev;
      const syncedClasses = getSyncedPrimaryClasses(target.classId, rules.primaryGroupMode);
      return prev.filter((m) => {
        if (m.id === mappingId) return false;
        if (syncedClasses.length > 1 && syncedClasses.includes(m.classId) && m.subject === target.subject) {
          return false;
        }
        return true;
      });
    });
  };

  const handleAddPreference = () => {
    const tid = prefTeacherId || teachers[0]?.id;
    if (!tid) return;
    setPreferences((prev) => [
      ...prev,
      {
        id: `pref-${Date.now()}`,
        teacherId: tid,
        mode: prefMode,
        period: prefMode === 'avoid-period' || prefMode === 'lock-period' ? prefPeriod : undefined,
      },
    ]);
  };

  // --- STEP 3 HANDLERS (LEAVE SUBSTITUTION — OPTIONAL) ---
  const handleAddTeacherOnLeave = (e: FormEvent) => {
    e.preventDefault();
    const targetId = leaveTeacherId || teachers.find((t) => !absentTeacherIds.has(t.id))?.id;
    if (!targetId) return;
    if (leavePlans.some((p) => p.absentTeacherId === targetId)) return;

    const slots = result.teacherSchedule[targetId] ?? [];
    const autoAssignments: SubstitutionAssignment[] = [];
    slots.forEach((slot, pIdx) => {
      if (!slot) return;
      const freeTeachers = getFreeTeachersForPeriod(pIdx, targetId);
      autoAssignments.push({
        id: `sub-${Date.now()}-${pIdx}`,
        periodIdx: pIdx,
        classId: slot.classId,
        subject: slot.subject,
        substituteTeacherId: freeTeachers[0]?.id ?? '',
      });
    });

    const newPlan: LeaveSubstitutionPlan = {
      id: `leave-${Date.now()}`,
      absentTeacherId: targetId,
      fromDate: leaveFromDate,
      toDate: leaveToDate < leaveFromDate ? leaveFromDate : leaveToDate,
      reason: leaveReason,
      assignments: autoAssignments,
    };
    setLeavePlans((prev) => [newPlan, ...prev]);
    setLeaveTeacherId('');
  };

  const handleUpdateSubAssignment = (
    planId: string,
    assignmentId: string,
    patch: Partial<SubstitutionAssignment>
  ) => {
    setLeavePlans((prev) =>
      prev.map((plan) =>
        plan.id !== planId
          ? plan
          : {
              ...plan,
              assignments: plan.assignments.map((a) =>
                a.id === assignmentId ? { ...a, ...patch } : a
              ),
            }
      )
    );
  };

  const handleAutoAssignPlan = (planId: string) => {
    setLeavePlans((prev) =>
      prev.map((plan) => {
        if (plan.id !== planId) return plan;
        const loadCounter = new Map<string, number>();
        return {
          ...plan,
          assignments: plan.assignments.map((a) => {
            const free = getFreeTeachersForPeriod(a.periodIdx, plan.absentTeacherId);
            if (free.length === 0) return a;
            // Pick the free teacher with the lowest existing + substitution workload
            const picked = [...free].sort((t1, t2) => {
              const l1 =
                (result.teacherSchedule[t1.id]?.filter(Boolean).length ?? 0) +
                (loadCounter.get(t1.id) ?? 0);
              const l2 =
                (result.teacherSchedule[t2.id]?.filter(Boolean).length ?? 0) +
                (loadCounter.get(t2.id) ?? 0);
              return l1 - l2;
            })[0];
            loadCounter.set(picked.id, (loadCounter.get(picked.id) ?? 0) + 1);
            return { ...a, substituteTeacherId: picked.id };
          }),
        };
      })
    );
  };

  const handleAddManualSubRow = (planId: string) => {
    const newRow: SubstitutionAssignment = {
      id: `sub-man-${Date.now()}`,
      periodIdx: extraSubPeriod,
      classId: extraSubClass,
      subject: extraSubSubject,
      substituteTeacherId: extraSubTeacherId || getFreeTeachersForPeriod(extraSubPeriod)[0]?.id || '',
    };
    setLeavePlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, assignments: [...p.assignments, newRow] } : p))
    );
    setExtraSubPlanId(null);
  };

  const handleDeleteSubRow = (planId: string, assignmentId: string) => {
    setLeavePlans((prev) =>
      prev.map((p) =>
        p.id === planId
          ? { ...p, assignments: p.assignments.filter((a) => a.id !== assignmentId) }
          : p
      )
    );
  };

  const handleRemoveLeavePlan = (planId: string) => {
    setLeavePlans((prev) => prev.filter((p) => p.id !== planId));
  };

  // --- STEP 4 HANDLERS (PREVIEW & EXPORT) ---
  const handleSaveCellOverride = () => {
    if (!editingCell) return;
    const t1 = teachers.find((t) => t.id === editingCell.teacherId);
    if (!t1) return;
    const newCell: TimetableCell = {
      mappingId: `manual-${editingCell.classId}-${editingCell.pIdx}`,
      subject: editingCell.subject.trim() || 'Subject',
      teacherId: t1.id,
      teacherName: t1.name,
      teacherCode: t1.shortCode,
      isParallel: false,
      isClassTeacherSlot: editingCell.pIdx === 0 && classTeachers[editingCell.classId] === t1.id,
      daysLabel: editingCell.daysLabel.trim() || '1-6',
      category: inferSubjectCategory(editingCell.subject, editingCell.classId),
      isManualOverride: true,
    };
    const targets = getSyncedPrimaryClasses(editingCell.classId, rules.primaryGroupMode);
    setManualOverrides((prev) => {
      const next = { ...prev };
      targets.forEach((cls) => {
        next[`${cls}::${editingCell.pIdx}`] = { ...newCell };
      });
      return next;
    });
    setEditingCell(null);
  };

  const formatCellTeacher = (cell: TimetableCell) => {
    if (showShortCodes) {
      return cell.secondaryTeacherCode
        ? `${cell.teacherCode} / ${cell.secondaryTeacherCode}`
        : cell.teacherCode;
    }
    return cell.secondaryTeacherName
      ? `${cell.teacherName} / ${cell.secondaryTeacherName}`
      : cell.teacherName;
  };

  const buildSubstitutionExportRows = () => {
    const rows: string[][] = [];
    leavePlans.forEach((plan) => {
      const absent = teachers.find((t) => t.id === plan.absentTeacherId);
      const days = calcInclusiveDays(plan.fromDate, plan.toDate);
      plan.assignments.forEach((a) => {
        const sub = teachers.find((t) => t.id === a.substituteTeacherId);
        rows.push([
          absent ? `${absent.name} (${absent.shortCode})` : '—',
          `${plan.fromDate} → ${plan.toDate} (${days}d)`,
          `P${a.periodIdx + 1} (${rules.periodTimings[a.periodIdx] || ''})`,
          a.classId,
          a.subject,
          sub ? `${sub.name} (${sub.shortCode})` : isHi ? 'अनिर्धारित' : 'Unassigned',
          '',
        ]);
      });
    });
    return rows;
  };

  const buildExportPayload = () => {
    const legendNote = `${isHi ? 'शिक्षक कोड' : 'Staff Codes'}: ${teachers
      .map((t) => `${t.shortCode}=${t.name}`)
      .join(' | ')}`;
    const peeoSegment = peeoName.trim() ? ` · ${isHi ? 'पीईईओ' : 'PEEO'}: ${peeoName.trim()}` : '';

    if (viewMode === 'substitution') {
      return {
        title: schoolName,
        subtitle: isHi
          ? `अवकाश प्रतिस्थापन (वैकल्पिक शिक्षण व्यवस्था) आदेश${peeoSegment} · सत्र ${session}`
          : `Leave Substitution Arrangement Order${peeoSegment} · Session ${session}`,
        columns: isHi
          ? ['अवकाश पर शिक्षक', 'अवधि (दिवस)', 'कालांश', 'कक्षा', 'विषय', 'वैकल्पिक शिक्षक', 'हस्ताक्षर']
          : ['Teacher on Leave', 'Leave Period', 'Period', 'Class', 'Subject', 'Substitute Teacher', 'Sign'],
        rows: buildSubstitutionExportRows(),
        notes: [isHi ? 'नोट: संबंधित वैकल्पिक शिक्षक निर्धारित कालांश में शिक्षण कार्य सुनिश्चित करें।' : 'Note: Assigned substitute teachers are requested to engage the classes as scheduled.'],
        orientation: 'landscape' as const,
        fileName: `leave-substitution-order-${session}.pdf`,
      };
    }

    if (viewMode === 'school') {
      const columns = [
        isHi ? 'कक्षा \\ कालांश' : 'CLASS \\ PERIOD',
        ...Array.from({ length: 8 }, (_, i) => `${i + 1}\n${rules.periodTimings[i] || ''}`),
      ];
      const rows = schoolDisplayRows.map(({ label, classId }) => [
        label,
        ...(result.grid[classId] ?? []).map((cell, pIdx) => {
          if (!cell) return '—';
          const sub = overlaySubstitutions ? substitutionLookup.get(`${classId}::${pIdx}`) : undefined;
          if (!sub && cell.splitParts && cell.splitParts.length > 0) {
            return cell.splitParts
              .map(
                (p) =>
                  `${p.subject} (${p.daysRange}) · ${showShortCodes ? p.teacherCode : p.teacherName}`
              )
              .join('\n');
          }
          const teacherDisplay = sub
            ? `${showShortCodes ? sub.subTeacher.shortCode : sub.subTeacher.name} (Sub)`
            : formatCellTeacher(cell);
          return `${cell.subject}\n${cell.daysLabel}\n${teacherDisplay}`;
        }),
      ]);
      return {
        title: schoolName,
        subtitle: isHi
          ? `विद्यालय मास्टर समय-सारणी (8 कालांश)${peeoSegment} · सत्र ${session}`
          : `School Master Time Table (8 Periods)${peeoSegment} · Session ${session}`,
        columns,
        rows,
        notes: [legendNote],
        orientation: 'landscape' as const,
        fileName: `school-master-timetable-${session}.pdf`,
      };
    }

    if (viewMode === 'class') {
      const ct = teachers.find((t) => t.id === classTeachers[effectiveSelectedClass]);
      const columns = [
        isHi ? 'कालांश' : 'Period',
        isHi ? 'समय' : 'Timing',
        isHi ? 'विषय' : 'Subject',
        isHi ? 'दिवस' : 'Days',
        isHi ? 'शिक्षक' : 'Teacher',
      ];
      const rows = (result.grid[effectiveSelectedClass] ?? []).map((cell, idx) => {
        const sub = overlaySubstitutions
          ? substitutionLookup.get(`${effectiveSelectedClass}::${idx}`)
          : undefined;
        if (!sub && cell?.splitParts && cell.splitParts.length > 0) {
          return [
            `P${idx + 1}`,
            rules.periodTimings[idx] ?? '—',
            cell.splitParts.map((p) => p.subject).join('\n'),
            cell.splitParts.map((p) => p.daysRange).join('\n'),
            cell.splitParts.map((p) => `${p.teacherName} (${p.teacherCode})`).join('\n'),
          ];
        }
        return [
          `P${idx + 1}`,
          rules.periodTimings[idx] ?? '—',
          cell ? cell.subject : 'Free',
          cell ? cell.daysLabel : '—',
          sub
            ? `${sub.subTeacher.name} (${isHi ? 'प्रतिस्थापन' : 'Sub'})`
            : cell
              ? cell.isParallel && cell.secondaryTeacherName
                ? `${cell.teacherName} (${cell.teacherCode}) / ${cell.secondaryTeacherName} (${cell.secondaryTeacherCode ?? ''})`
                : `${cell.teacherName} (${cell.teacherCode})`
              : '—',
        ];
      });
      return {
        title: schoolName,
        subtitle: isHi
          ? `कक्षा-वार समय-सारणी — कक्षा ${effectiveSelectedClass}${peeoSegment} · कक्षाध्यापक: ${ct ? ct.name : '—'}`
          : `Class-Wise Time Table — Class ${effectiveSelectedClass}${peeoSegment} · Class Teacher: ${ct ? ct.name : '—'}`,
        columns,
        rows,
        notes: [legendNote],
        orientation: 'portrait' as const,
        fileName: `class-${effectiveSelectedClass.toLowerCase()}-timetable-${session}.pdf`,
      };
    }

    const ctByTeacher = new Map<string, string[]>();
    Object.entries(classTeachers).forEach(([cls, tid]) => {
      if (!tid || !result.activeClasses.includes(cls)) return;
      const arr = ctByTeacher.get(tid) ?? [];
      arr.push(cls);
      ctByTeacher.set(tid, arr);
    });
    const columns = [
      isHi ? 'शिक्षक (कोड)' : 'Teacher (Code)',
      isHi ? 'कक्षाध्यापक' : 'Class Tr',
      ...Array.from({ length: 8 }, (_, i) => `P${i + 1}`),
      isHi ? 'भार' : 'Load',
    ];
    const rows = teachers.map((t) => {
      const slots = result.teacherSchedule[t.id] ?? [];
      const load = slots.filter(Boolean).length;
      return [
        `${t.name} (${t.shortCode})`,
        ctByTeacher.get(t.id)?.join(', ') || '—',
        ...slots.map((s) => (s ? `${s.classId}\n${s.subject}` : 'Free')),
        `${load}/8`,
      ];
    });
    return {
      title: schoolName,
      subtitle: isHi
        ? `शिक्षक-वार समय-सारणी एवं कार्यभार${peeoSegment} · सत्र ${session}`
        : `Teacher-Wise Master Schedule${peeoSegment} · Session ${session}`,
      columns,
      rows,
      notes: [legendNote],
      orientation: 'landscape' as const,
      fileName: `teacher-wise-timetable-${session}.pdf`,
    };
  };

  const buildMetaRows = () => [
    { label: isHi ? 'विद्यालय' : 'School', value: schoolName },
    ...(peeoName.trim() ? [{ label: isHi ? 'पीईईओ' : 'PEEO', value: peeoName.trim() }] : []),
    { label: isHi ? 'सत्र' : 'Session', value: session },
    ...(udiseCode.trim() ? [{ label: 'UDISE', value: udiseCode.trim() }] : []),
  ];

  const handleExportPdf = () => {
    const payload = buildExportPayload();
    exportTablePdf({
      title: payload.title,
      subtitle: payload.subtitle,
      metaRows: buildMetaRows(),
      columns: payload.columns,
      rows: payload.rows,
      notes: payload.notes,
      signatures: isHi
        ? ['समय-सारणी प्रभारी', `प्रधानाचार्य / पीईईओ (${peeoName || 'PEEO'})`]
        : ['Timetable In-charge', `Principal / PEEO (${peeoName || 'PEEO'})`],
      orientation: payload.orientation,
      fileName: payload.fileName,
      lang,
    });
  };

  const handlePrintSheet = () => {
    const payload = buildExportPayload();
    printBilingualPdfSheet({
      title: payload.title,
      subtitle: payload.subtitle,
      metaRows: buildMetaRows(),
      columns: payload.columns,
      rows: payload.rows,
      notes: payload.notes,
      signatures: isHi
        ? ['समय-सारणी प्रभारी', `प्रधानाचार्य / पीईईओ (${peeoName || 'PEEO'})`]
        : ['Timetable In-charge', `Principal / PEEO (${peeoName || 'PEEO'})`],
      orientation: payload.orientation,
      lang,
    });
  };

  const handleExportXlsx = async (mode: 'school' | 'class' | 'teacher' | 'all' | 'substitution') => {
    setExportingXlsx(true);
    try {
      if (mode === 'substitution') {
        const payload = buildExportPayload();
        exportSimpleTableXlsx({
          sheetName: 'Substitution',
          title: payload.title,
          subtitle: payload.subtitle,
          columns: payload.columns,
          rows: payload.rows,
          fileName: payload.fileName.replace('.pdf', '.xlsx'),
        });
      } else {
        await exportTimetableXlsx({
          schoolName,
          peeoName,
          session,
          udiseCode,
          blockDistrict,
          mode,
          selectedClass: effectiveSelectedClass,
          showShortCodes,
          lang,
          teachers,
          classTeachers,
          result,
          rules,
        });
      }
    } finally {
      setExportingXlsx(false);
    }
  };

  const handleExportDocx = async (mode: 'school' | 'class' | 'teacher' | 'all') => {
    setExportingDocx(true);
    try {
      await exportTimetableDocx({
        schoolName,
        peeoName,
        session,
        udiseCode,
        blockDistrict,
        mode,
        selectedClass: effectiveSelectedClass,
        showShortCodes,
        lang,
        teachers,
        classTeachers,
        result,
        rules,
      });
    } finally {
      setExportingDocx(false);
    }
  };

  const handleExportCsv = () => {
    const payload = buildExportPayload();
    exportCsvFile(
      payload.columns.map((c) => c.replace(/\n/g, ' ')),
      payload.rows.map((r) => r.map((c) => String(c).replace(/\n/g, ' | '))),
      payload.fileName.replace('.pdf', '.csv')
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 py-3.5 sm:px-7 sm:py-6 lg:px-10">
      {/* Compact Header Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 sm:mb-4 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={isHi ? 'वापस' : 'Back'}
            className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] sm:h-9 sm:w-9"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
              {isHi ? 'विद्यालय समय-सारणी मेकर' : 'School Timetable Maker'}
            </h1>
            <p className="hidden truncate text-xs text-[var(--text-muted)] sm:block">
              {isHi
                ? '4 सरल चरण: शिक्षक व विषय → विद्यालय व मैपिंग → अवकाश प्रतिस्थापन → प्रीव्यू व PDF/XLSX'
                : '4 simple steps: Teachers & Subjects → School & Mapping → Leave Substitution → Preview & Export'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleSaveProgress}
            className={`inline-flex h-8.5 items-center gap-1.5 rounded-xl px-3 text-xs font-bold whitespace-nowrap transition-colors sm:h-9 sm:px-3.5 ${
              hasUnsavedChanges
                ? 'bg-[var(--accent-primary)] text-white hover:opacity-90 dark:text-slate-950'
                : 'border border-emerald-500/40 bg-emerald-50 text-emerald-800 hover:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200'
            }`}
          >
            {hasUnsavedChanges ? (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {hasUnsavedChanges
                ? isHi
                  ? 'प्रगति सहेजें'
                  : 'Save Progress'
                : lastSavedAt
                  ? isHi
                    ? `सहेजा · ${lastSavedAt}`
                    : `Saved · ${lastSavedAt}`
                  : isHi
                    ? 'प्रगति सहेजें'
                    : 'Save Progress'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => togglePin('ws:timetable')}
            aria-label={pinned ? (isHi ? 'अनपिन करें' : 'Unpin') : isHi ? 'पिन करें' : 'Pin'}
            className={`inline-flex h-8.5 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9 sm:px-3 ${
              pinned
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">{pinned ? (isHi ? 'पिन किया गया' : 'Pinned') : isHi ? 'पिन करें' : 'Pin'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            title={isHi ? 'रीसेट करें' : 'Reset'}
            aria-label={isHi ? 'रीसेट करें' : 'Reset'}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] sm:h-9 sm:px-3"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{isHi ? 'रीसेट' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {saveToastMsg && (
        <div
          role="status"
          className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {saveToastMsg}
          </span>
          <button
            type="button"
            onClick={() => setSaveToastMsg(null)}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            className="text-emerald-700 hover:opacity-75 dark:text-emerald-300"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* UNIFIED 4-STEP WIZARD BAR */}
      <StepWizardBar
        steps={TIMETABLE_STEPS}
        currentStep={step}
        onStepChange={setStep}
        lang={lang}
      />

      {/* ================================================================= */}
      {/* STEP 1: Add/Load Teacher, Class Teacher Mapping, Add School Subjects */}
      {/* ================================================================= */}
      {step === 0 && (
        <section className="mt-4 space-y-5">
          {/* Quick Presets & Load from School Settings */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleImportFromSchoolSettings}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white whitespace-nowrap hover:opacity-90 dark:text-slate-950"
              >
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {dbEmployees.length > 0
                    ? isHi
                      ? `विद्यालय सेटिंग से शिक्षक लोड करें (${dbEmployees.length})`
                      : `Load Teachers from School Settings (${dbEmployees.length})`
                    : isHi
                      ? 'डेमो शिक्षक लोड करें'
                      : 'Load Sample Teachers'}
                </span>
              </button>

              <button
                type="button"
                onClick={applyTwoTeacherPrimaryPreset}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHi ? '2-शिक्षक प्राथमिक (1–5)' : '2-Teacher Primary (1–5)'}</span>
              </button>

              <button
                type="button"
                onClick={applyUpperPrimaryPreset}
                className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                {isHi ? 'उच्च प्राथमिक (1–8)' : 'Upper Primary (1–8)'}
              </button>
            </div>

            {/* Active School Wings */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {isHi ? 'कक्षा वर्ग:' : 'Wings:'}
              </span>
              {(['1-5', '6-8', '9-12'] as SchoolWing[]).map((w) => {
                const active = activeWings.includes(w);
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => toggleWing(w)}
                    className={`h-8 rounded-lg px-2.5 font-mono-tabular text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
          </div>

          {teacherStatusMsg && (
            <div
              role="status"
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                teacherStatusMsg.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200'
              }`}
            >
              {teacherStatusMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* 1A. Add / Manage Teachers */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] lg:col-span-6">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <Users className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>
                  {isHi ? '1A. शिक्षक जोड़ें / संपादित करें' : '1A. Add / Load Teachers'} ({teachers.length})
                </span>
              </h2>

              <form onSubmit={handleAddTeacherSubmit} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  placeholder={isHi ? 'शिक्षक का नाम' : 'Teacher Name'}
                  className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:col-span-5"
                />
                <input
                  type="text"
                  value={newTeacherCode}
                  onChange={(e) => setNewTeacherCode(e.target.value)}
                  placeholder={isHi ? 'कोड (उदा. RK)' : 'Code (e.g. RK)'}
                  maxLength={5}
                  className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs uppercase text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:col-span-2"
                />
                <select
                  value={newTeacherSubject}
                  onChange={(e) => setNewTeacherSubject(e.target.value)}
                  aria-label={isHi ? 'मुख्य विषय' : 'Primary Subject'}
                  className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:col-span-3"
                >
                  <option value="">{isHi ? 'मुख्य विषय चुनें' : 'Primary Subject'}</option>
                  {schoolSubjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950 sm:col-span-2"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isHi ? 'जोड़ें' : 'Add'}</span>
                </button>
              </form>

              <div className="mt-3 max-h-[300px] divide-y divide-[var(--border-subtle)] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                {teachers.map((t) => {
                  const isEditing = editingTeacherId === t.id;
                  return (
                    <div key={t.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                      {isEditing ? (
                        <div className="flex flex-1 flex-wrap items-center gap-1.5">
                          <input
                            type="text"
                            value={editTName}
                            onChange={(e) => setEditTName(e.target.value)}
                            className="h-7 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                          />
                          <input
                            type="text"
                            value={editTCode}
                            onChange={(e) => setEditTCode(e.target.value)}
                            maxLength={5}
                            className="h-7 w-14 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs uppercase"
                          />
                          <input
                            type="text"
                            value={editTSubject}
                            onChange={(e) => setEditTSubject(e.target.value)}
                            className="h-7 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => saveEditTeacher(t.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingTeacherId(null)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="min-w-0 flex-1">
                            <span className="font-mono-tabular font-bold text-[var(--accent-primary)]">
                              {t.shortCode}
                            </span>
                            <span className="mx-1.5 text-[var(--text-muted)]">·</span>
                            <span className="font-semibold text-[var(--text-primary)]">{t.name}</span>
                            <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">
                              ({t.primarySubject})
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTeacherId(t.id);
                                setEditTName(t.name);
                                setEditTCode(t.shortCode);
                                setEditTSubject(t.primarySubject);
                              }}
                              aria-label="Edit teacher"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent-primary)]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTeacher(t.id)}
                              disabled={teachers.length <= 1}
                              aria-label="Delete teacher"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 1B. Class Teacher Mapping & 1C. Add Subject in School */}
            <div className="space-y-5 lg:col-span-6">
              {/* 1B: Class Teacher Mapping */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                    <UserCheck className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{isHi ? '1B. कक्षाध्यापक मैपिंग (P1 लॉक)' : '1B. Class Teacher Mapping'}</span>
                  </h2>
                  <div className="flex items-center gap-2 text-xs">
                    {activeWings.includes('1-5') && (
                      <select
                        value={rules.primaryGroupMode}
                        onChange={(e) =>
                          setRules((prev) => ({
                            ...prev,
                            primaryGroupMode: e.target.value as PrimaryGroupMode,
                          }))
                        }
                        aria-label={isHi ? 'प्राथमिक समूह' : 'Primary group'}
                        className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px] font-semibold text-[var(--text-primary)]"
                      >
                        <option value="1_23_45">{isHi ? 'कक्षा 1, 2-3, 4-5' : '1, 2-3, 4-5'}</option>
                        <option value="12_35">{isHi ? 'कक्षा 1-2, 3-5' : '1-2, 3-5'}</option>
                        <option value="individual">{isHi ? '1–5 अलग-अलग' : '1–5 Separate'}</option>
                      </select>
                    )}
                    {activeWings.includes('9-12') && (
                      <select
                        value={rules.seniorStream}
                        onChange={(e) =>
                          setRules((prev) => ({
                            ...prev,
                            seniorStream: e.target.value as SeniorStream,
                          }))
                        }
                        aria-label={isHi ? 'संकाय' : '11-12 Stream'}
                        className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px] font-semibold text-[var(--text-primary)]"
                      >
                        <option value="both">{isHi ? 'कला + विज्ञान' : 'Arts + Science'}</option>
                        <option value="arts">{isHi ? 'केवल कला' : 'Arts Only'}</option>
                        <option value="science">{isHi ? 'केवल विज्ञान' : 'Science Only'}</option>
                      </select>
                    )}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {schoolDisplayRows.map(({ label, classId }) => (
                    <div
                      key={classId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
                    >
                      <span className="shrink-0 text-xs font-bold text-[var(--text-primary)]">
                        {label}
                      </span>
                      <select
                        value={classTeachers[classId] || ''}
                        onChange={(e) => handleSetClassTeacher(classId, e.target.value)}
                        aria-label={`Class teacher for ${label}`}
                        className="h-8 min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
                      >
                        <option value="">{isHi ? '— चुनें —' : '— Select —'}</option>
                        {teachers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.shortCode} — {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* 1C: Add Subject in School */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
                <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>
                    {isHi ? '1C. विद्यालय में विषय जोड़ें' : '1C. Add Subject in School'} ({schoolSubjects.length})
                  </span>
                </h2>

                <form onSubmit={handleAddSchoolSubject} className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={newSchoolSubjectInput}
                    onChange={(e) => setNewSchoolSubjectInput(e.target.value)}
                    placeholder={
                      isHi
                        ? 'नया विषय लिखें (उदा. कंप्यूटर, चित्रकला, उर्दू, संगीत)...'
                        : 'Add school subject (e.g. Computer, Drawing, Urdu, Music)...'
                    }
                    className="h-9 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isHi ? 'विषय जोड़ें' : 'Add Subject'}</span>
                  </button>
                </form>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {schoolSubjects.map((subj) => (
                    <span
                      key={subj}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <span>{subj}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSchoolSubject(subj)}
                        aria-label={`Remove ${subj}`}
                        className="text-[var(--text-muted)] hover:text-rose-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={TIMETABLE_STEPS.length}
            onPrev={() => setStep((s) => Math.max(0, s - 1))}
            onNext={() => setStep(1)}
            lang={lang}
          />
        </section>
      )}

      {/* ================================================================= */}
      {/* STEP 2: School Name & Teacher Mapping (Subject ↔ Class)           */}
      {/* ================================================================= */}
      {step === 1 && (
        <section className="mt-4 space-y-5">
          {/* 2A: School Name & Session Details */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <Building2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{isHi ? '2A. विद्यालय का नाम एवं समय-सारणी विवरण' : '2A. School Name & Details'}</span>
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRules((prev) => ({ ...prev, periodTimings: DEFAULT_PERIOD_TIMINGS }))}
                  className="h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  {isHi ? 'ग्रीष्मकालीन (7:30)' : 'Summer (7:30)'}
                </button>
                <button
                  type="button"
                  onClick={() => setRules((prev) => ({ ...prev, periodTimings: WINTER_TIMINGS }))}
                  className="h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  {isHi ? 'शीतकालीन (10:00)' : 'Winter (10:00)'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <label className="block lg:col-span-4">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'विद्यालय का नाम *' : 'School Name *'}
                </span>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </label>

              <label className="block lg:col-span-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'पीईईओ / प्रधानाचार्य' : 'PEEO / Principal'}
                </span>
                <input
                  type="text"
                  value={peeoName}
                  onChange={(e) => setPeeoName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'सत्र' : 'Session'}
                </span>
                <input
                  type="text"
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
                />
              </label>

              <label className="block lg:col-span-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'UDISE / ब्लॉक-जिला' : 'UDISE / Block-District'}
                </span>
                <input
                  type="text"
                  value={udiseCode || blockDistrict}
                  onChange={(e) => setUdiseCode(e.target.value)}
                  placeholder="08xxxxxxxxx"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]"
                />
              </label>
            </div>
          </div>

          {/* 2B: Teacher Mapping — Class Mapping & Subject Mapping (Teacher List with 2 Rows) */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>
                    {isHi
                      ? '2B. शिक्षक सूची — कक्षा मैपिंग एवं विषय मैपिंग'
                      : '2B. Teacher List — Class Mapping & Subject Mapping'}
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {isHi
                    ? 'प्रत्येक शिक्षक के सामने ड्रॉपडाउन से एक से अधिक कक्षाएँ एवं विषय चुनें — समय-सारणी स्वतः अपडेट होगी।'
                    : 'Choose multiple classes and subjects from the dropdowns in front of each teacher — the timetable updates live.'}
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
                {teachers.length} {isHi ? 'शिक्षक' : 'Teachers'} · {result.activeClasses.length}{' '}
                {isHi ? 'कक्षाएँ' : 'Classes'} · {mappings.length} {isHi ? 'मैपिंग' : 'Mappings'}
              </span>
            </div>

            {/* Teacher List with Two Structured Rows in Front: Row 1 Class Mapping, Row 2 Subject Mapping */}
            <div className="mt-3.5 space-y-2.5">
              {teachers.map((t, index) => {
                const selectedClasses = getTeacherSelectedClasses(t.id);
                const selectedSubjects = getTeacherSelectedSubjects(t.id);
                const scheduledLoad = (result.teacherSchedule[t.id] ?? []).filter(Boolean).length;

                return (
                  <div
                    key={t.id}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-3 transition-colors hover:border-[var(--accent-primary)]/40 md:grid-cols-12 md:items-center"
                  >
                    {/* Teacher Info Column */}
                    <div className="flex items-start gap-2.5 md:col-span-4">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono-tabular text-[11px] font-bold text-[var(--text-muted)]">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                            {t.name}
                          </span>
                          <span className="font-mono-tabular text-[11px] font-bold text-[var(--accent-primary)]">
                            ({t.shortCode})
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--text-muted)]">
                          <span>{t.designation || t.primarySubject}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono-tabular font-semibold ${
                              scheduledLoad >= 7
                                ? 'text-amber-600 dark:text-amber-400'
                                : scheduledLoad > 0
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {scheduledLoad}/8 {isHi ? 'कालांश' : 'Periods'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Two Rows in Front of Teacher: Row 1 Class Mapping, Row 2 Subject Mapping */}
                    <div className="space-y-2 md:col-span-8">
                      {/* Row 1: Class Mapping (Multi-Class Dropdown) */}
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[124px_minmax(0,1fr)] sm:items-center">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                          {isHi ? 'कक्षा मैपिंग' : 'Class Mapping'}
                        </span>
                        <MultiSelectDropdown
                          options={classDropdownOptions}
                          selected={selectedClasses}
                          onChange={(next) => handleTeacherClassesChange(t.id, next)}
                          placeholder={
                            isHi
                              ? 'कक्षाएँ चुनें (एक से अधिक चुन सकते हैं)...'
                              : 'Choose classes (select multiple)...'
                          }
                          ariaLabel={
                            isHi
                              ? `${t.name} के लिए कक्षा मैपिंग`
                              : `Class Mapping for ${t.name}`
                          }
                          lang={lang}
                          columns={3}
                        />
                      </div>

                      {/* Row 2: Subject Mapping (Multi-Subject Dropdown + No. of Days per Subject: 2 / 3 / 6 Days) */}
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[124px_minmax(0,1fr)] sm:items-start">
                        <span className="pt-2 text-[11px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                          {isHi ? 'विषय मैपिंग' : 'Subject Mapping'}
                        </span>
                        <div className="space-y-2">
                          <MultiSelectDropdown
                            options={subjectDropdownOptions}
                            selected={selectedSubjects}
                            onChange={(next) => handleTeacherSubjectsChange(t.id, next)}
                            placeholder={
                              isHi
                                ? 'विषय चुनें (एक या अधिक)...'
                                : 'Choose subjects (one or more)...'
                            }
                            ariaLabel={
                              isHi
                                ? `${t.name} के लिए विषय मैपिंग`
                                : `Subject Mapping for ${t.name}`
                            }
                            lang={lang}
                            columns={2}
                          />

                          {/* Per-Subject No. of Days Taken (2 Days / 3 Days / 6 Days) */}
                          {selectedSubjects.length > 0 && (
                            <div className="flex flex-col gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                {isHi
                                  ? 'सप्ताह में कितने दिन कालांश (विषय-वार)'
                                  : 'No. of Days Period Taken (Per Subject)'}
                              </span>
                              <div className="flex flex-col gap-1.5">
                                {selectedSubjects.map((subj) => {
                                  const activeDays = getTeacherSubjectDays(t.id, subj);
                                  return (
                                    <div
                                      key={subj}
                                      className="flex flex-wrap items-center justify-between gap-2"
                                    >
                                      <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                                        {subj}
                                      </span>
                                      <div
                                        role="group"
                                        aria-label={
                                          isHi
                                            ? `${subj} के लिए सप्ताह में दिवस`
                                            : `Days per week for ${subj}`
                                        }
                                        className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
                                      >
                                        {SUBJECT_DAY_CHOICES.map((opt) => {
                                          const isSelected = activeDays === opt.days;
                                          return (
                                            <button
                                              key={opt.days}
                                              type="button"
                                              onClick={() =>
                                                handleTeacherSubjectDaysChange(t.id, subj, opt.days)
                                              }
                                              aria-pressed={isSelected}
                                              className={`h-6 rounded-md px-2 font-mono-tabular text-[11px] font-bold whitespace-nowrap transition-colors ${
                                                isSelected
                                                  ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                                                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                              }`}
                                            >
                                              {isHi ? opt.labelHi : opt.labelEn}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Collapsible Advanced Class-Wise Detailed Table (Days / Periods per Day / Custom Row) */}
            <details className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
              <summary className="cursor-pointer text-xs font-semibold text-[var(--text-secondary)]">
                {isHi
                  ? `उन्नत: कक्षा-वार दिवस एवं कालांश संपादन (कक्षा ${effectiveMappingClass} · ${filteredMappings.length} विषय)`
                  : `Advanced: Fine-Tune Class-Wise Days & Periods (Class ${effectiveMappingClass} · ${filteredMappings.length} Subjects)`}
              </summary>

              {/* Class Selector Strip */}
              <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
                {result.activeClasses.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setMappingClassFilter(cls)}
                    className={`h-8 rounded-xl px-3 font-mono-tabular text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                      effectiveMappingClass === cls
                        ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>

              {/* Existing Subject -> Teacher rows for selected class */}
              <div className="mt-3 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">{isHi ? 'विषय' : 'Subject'}</th>
                      <th className="px-3 py-2 font-semibold">{isHi ? 'शिक्षक' : 'Assigned Teacher'}</th>
                      <th className="px-3 py-2 font-semibold">{isHi ? 'दिवस' : 'Days'}</th>
                      <th className="px-3 py-2 font-semibold">{isHi ? 'कालांश/दिन' : 'Periods/Day'}</th>
                      <th className="px-3 py-2 text-right font-semibold">{isHi ? 'हटाएँ' : 'Remove'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredMappings.map((m) => (
                      <tr key={m.id} className="hover:bg-[var(--bg-canvas)]/60">
                        <td className="px-3 py-2 font-semibold text-[var(--text-primary)]">
                          {m.subject}
                          {m.secondarySubject ? ` / ${m.secondarySubject}` : ''}
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={m.teacherId}
                            onChange={(e) => handleUpdateMapping(m.id, { teacherId: e.target.value })}
                            className="h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                          >
                            {teachers.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.shortCode} — {t.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={formatSubjectDaysLabel(parseSubjectPeriodDays(m.daysLabel))}
                            onChange={(e) => handleUpdateMapping(m.id, { daysLabel: e.target.value })}
                            aria-label={isHi ? 'दिवस संख्या चुनें' : 'Select No. of Days'}
                            className="h-8 w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs text-[var(--text-primary)]"
                          >
                            {SUBJECT_DAY_CHOICES.map((opt) => (
                              <option key={opt.days} value={opt.value}>
                                {isHi ? opt.labelHi : opt.labelEn}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={m.periodsPerDay}
                            onChange={(e) =>
                              handleUpdateMapping(m.id, { periodsPerDay: Number(e.target.value) || 1 })
                            }
                            className="h-8 w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                          >
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                          </select>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteMapping(m.id)}
                            aria-label="Delete mapping"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add New Subject-Teacher Mapping to Selected Class */}
              <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:grid-cols-12">
                <select
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  aria-label={isHi ? 'विषय चुनें' : 'Select Subject'}
                  className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] sm:col-span-4"
                >
                  <option value="">{isHi ? '— विषय चुनें —' : '— Select Subject —'}</option>
                  {schoolSubjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <select
                  value={newSubjTeacherId}
                  onChange={(e) => setNewSubjTeacherId(e.target.value)}
                  aria-label={isHi ? 'शिक्षक चुनें' : 'Select Teacher'}
                  className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] sm:col-span-4"
                >
                  <option value="">{isHi ? '— शिक्षक चुनें —' : '— Select Teacher —'}</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.shortCode} — {t.name}
                    </option>
                  ))}
                </select>

                <select
                  value={formatSubjectDaysLabel(parseSubjectPeriodDays(newSubjDays))}
                  onChange={(e) => setNewSubjDays(e.target.value)}
                  aria-label={isHi ? 'सप्ताह में दिवस' : 'No. of Days'}
                  className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs text-[var(--text-primary)] sm:col-span-2"
                >
                  {SUBJECT_DAY_CHOICES.map((opt) => (
                    <option key={opt.days} value={opt.value}>
                      {isHi ? opt.labelHi : opt.labelEn}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleAddMapping}
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950 sm:col-span-2"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isHi ? 'जोड़ें' : 'Add'}</span>
                </button>
              </div>
            </details>

            {/* Optional Collapsible Period Preferences */}
            <details className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
              <summary className="cursor-pointer text-xs font-semibold text-[var(--text-secondary)]">
                {isHi
                  ? `वैकल्पिक: शिक्षक कालांश वरीयता (${preferences.length})`
                  : `Optional: Teacher Period Preferences (${preferences.length})`}
              </summary>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <select
                  value={prefTeacherId}
                  onChange={(e) => setPrefTeacherId(e.target.value)}
                  className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.shortCode} — {t.name}
                    </option>
                  ))}
                </select>
                <select
                  value={prefMode}
                  onChange={(e) => setPrefMode(e.target.value as PeriodPreferenceRule['mode'])}
                  className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                >
                  <option value="prefer-morning">{isHi ? 'सुबह के कालांश (1-4)' : 'Prefer Morning (1-4)'}</option>
                  <option value="prefer-afternoon">{isHi ? 'मध्यांतर बाद (5-8)' : 'Prefer Afternoon (5-8)'}</option>
                  <option value="avoid-period">{isHi ? 'इस कालांश से बचें' : 'Avoid Period'}</option>
                  <option value="lock-period">{isHi ? 'कालांश लॉक करें' : 'Lock Period'}</option>
                </select>
                {(prefMode === 'avoid-period' || prefMode === 'lock-period') && (
                  <select
                    value={prefPeriod}
                    onChange={(e) => setPrefPeriod(Number(e.target.value))}
                    className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                      <option key={p} value={p}>
                        P{p}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={handleAddPreference}
                  className="h-8 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-bold text-white dark:text-slate-950"
                >
                  + {isHi ? 'जोड़ें' : 'Add'}
                </button>
              </div>
              {preferences.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {preferences.map((p) => {
                    const tr = teachers.find((t) => t.id === p.teacherId);
                    return (
                      <span
                        key={p.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px]"
                      >
                        <strong>{tr?.shortCode}</strong>: {p.mode}
                        {p.period ? ` P${p.period}` : ''}
                        <button
                          type="button"
                          onClick={() => setPreferences((prev) => prev.filter((x) => x.id !== p.id))}
                          className="text-rose-500"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </details>
          </div>

          {/* 2C: Shared Split-Week Period (2+2+2 / 3+3) & Parallel Stream Class (e.g. Economics ∥ Pol. Science) */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <GitFork className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>
                    {isHi
                      ? '2C. एक कालांश में संयुक्त (2+2+2) एवं समानांतर (Parallel) विषय मैपिंग'
                      : '2C. Shared Split-Week (2+2+2) & Parallel Stream Periods'}
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {isHi
                    ? 'एक ही कालांश में 2-3 विषय बाँटें (जैसे 2 दिन कंप्यूटर + 2 दिन पुस्तकालय + 2 दिन शारीरिक शिक्षा) या एक साथ चलने वाले संकाय विषय (Economics ∥ Political Science) जोड़ें।'
                    : 'Share one period across 2–3 subjects (e.g. 2d Computer + 2d Library + 2d Phy. Edu) or map parallel streams (Economics ∥ Political Science) held simultaneously.'}
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setSpecialMappingTab('split');
                    setSpecialStatusMsg(null);
                  }}
                  className={`h-8 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                    specialMappingTab === 'split'
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isHi ? `विभाजित कालांश (${splitMappings.length})` : `Split-Week (${splitMappings.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSpecialMappingTab('parallel');
                    setSpecialStatusMsg(null);
                  }}
                  className={`h-8 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                    specialMappingTab === 'parallel'
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isHi ? `समानांतर कक्षा (${parallelMappings.length})` : `Parallel Class (${parallelMappings.length})`}
                </button>
              </div>
            </div>

            {specialStatusMsg && (
              <div
                className={`mt-3 rounded-xl px-3 py-2 text-xs font-semibold ${
                  specialStatusMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                {specialStatusMsg.text}
              </div>
            )}

            {/* TAB 1: SPLIT-WEEK SHARED PERIOD BUILDER (2+2+2 or 3+3 in 1 Period) */}
            {specialMappingTab === 'split' && (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      {isHi
                        ? 'नया साप्ताहिक विभाजित कालांश बनाएँ (अधिकतम 6 दिन)'
                        : 'Create Shared Split-Week Period (Max 6 Days in 1 Period)'}
                    </span>
                    <button
                      type="button"
                      onClick={applyCompLibPhyPreset}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] px-2.5 text-[11px] font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10"
                    >
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {isHi
                          ? 'प्रीसेट: 2d कंप्यूटर + 2d पुस्तकालय + 2d शा.शि.'
                          : 'Preset: 2d Computer + 2d Library + 2d Phy.Edu'}
                      </span>
                    </button>
                  </div>

                  {/* Target Classes & Period Lock */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-8">
                      <span className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                        {isHi ? 'कक्षाएँ चुनें (एक से अधिक चुन सकते हैं)' : 'Choose Classes (Multiple Allowed)'}
                      </span>
                      <MultiSelectDropdown
                        options={classDropdownOptions}
                        selected={splitTargetClasses}
                        onChange={setSplitTargetClasses}
                        placeholder={isHi ? 'कक्षाएँ चुनें...' : 'Select classes...'}
                        ariaLabel={isHi ? 'विभाजित कालांश के लिए कक्षाएँ' : 'Classes for shared split period'}
                        lang={lang}
                        columns={3}
                      />
                    </div>
                    <label className="block sm:col-span-4">
                      <span className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                        {isHi ? 'कालांश लॉक (वैकल्पिक)' : 'Lock Period (Optional)'}
                      </span>
                      <select
                        value={splitLockPeriod}
                        onChange={(e) =>
                          setSplitLockPeriod(e.target.value === '' ? '' : Number(e.target.value))
                        }
                        className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs text-[var(--text-primary)]"
                      >
                        <option value="">{isHi ? 'स्वतः (Auto)' : 'Auto Place'}</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                          <option key={p} value={p}>
                            {isHi ? `कालांश ${p} (P${p})` : `Period ${p} (P${p})`}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* 2–3 Subject Parts sharing the same period */}
                  <div className="space-y-2">
                    {(() => {
                      let dayCursor = 1;
                      return splitPartsDraft.map((part, idx) => {
                        const start = dayCursor;
                        const end = Math.min(6, start + part.days - 1);
                        dayCursor = end + 1;
                        return (
                          <div
                            key={idx}
                            className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 sm:grid-cols-12 sm:items-center"
                          >
                            <div className="font-mono-tabular text-[11px] font-bold text-[var(--accent-primary)] sm:col-span-2">
                              {isHi ? `दिवस ${start}-${end}` : `Days ${start}-${end}`}
                            </div>
                            <select
                              value={part.subject}
                              onChange={(e) =>
                                setSplitPartsDraft((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, subject: e.target.value } : item
                                  )
                                )
                              }
                              aria-label={isHi ? `भाग ${idx + 1} विषय` : `Part ${idx + 1} Subject`}
                              className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)] sm:col-span-4"
                            >
                              {subjectDropdownOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <select
                              value={part.teacherId}
                              onChange={(e) =>
                                setSplitPartsDraft((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, teacherId: e.target.value } : item
                                  )
                                )
                              }
                              aria-label={isHi ? `भाग ${idx + 1} शिक्षक` : `Part ${idx + 1} Teacher`}
                              className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)] sm:col-span-3"
                            >
                              {teachers.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.shortCode} — {t.name}
                                </option>
                              ))}
                            </select>
                            <div className="flex items-center justify-between gap-1.5 sm:col-span-3 sm:justify-end">
                              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
                                {([2, 3] as const).map((d) => (
                                  <button
                                    key={d}
                                    type="button"
                                    onClick={() =>
                                      setSplitPartsDraft((prev) =>
                                        prev.map((item, i) => (i === idx ? { ...item, days: d } : item))
                                      )
                                    }
                                    className={`h-6 rounded-md px-2 font-mono-tabular text-[11px] font-bold ${
                                      part.days === d
                                        ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                                        : 'text-[var(--text-secondary)]'
                                    }`}
                                  >
                                    {d} {isHi ? 'दिन' : 'd'}
                                  </button>
                                ))}
                              </div>
                              {splitPartsDraft.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSplitPartsDraft((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  aria-label={isHi ? 'भाग हटाएँ' : 'Remove part'}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>

                  {/* Footer Controls for Split Builder */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`font-mono-tabular text-xs font-bold ${
                          splitTotalDays > 6
                            ? 'text-rose-600 dark:text-rose-400'
                            : splitTotalDays === 6
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {isHi ? 'कुल दिवस' : 'Total Days'}: {splitTotalDays}/6
                      </span>
                      {splitPartsDraft.length < 3 && splitTotalDays <= 4 && (
                        <button
                          type="button"
                          onClick={() =>
                            setSplitPartsDraft((prev) => [
                              ...prev,
                              {
                                subject: schoolSubjects[0] || 'Library',
                                teacherId: teachers[0]?.id ?? '',
                                days: 2,
                              },
                            ])
                          }
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
                        >
                          <Plus className="h-3 w-3" />
                          <span>{isHi ? 'तीसरा विषय जोड़ें' : 'Add 3rd Subject'}</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleAddSplitSharedPeriod}
                      disabled={splitTotalDays > 6}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white hover:opacity-90 disabled:opacity-40 dark:text-slate-950"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isHi ? 'संयुक्त कालांश जोड़ें' : 'Add Shared Period'}</span>
                    </button>
                  </div>
                </div>

                {/* List of Existing Split-Week Shared Periods */}
                {splitMappings.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {isHi ? 'निर्धारित साप्ताहिक विभाजित कालांश' : 'Configured Shared Split-Week Periods'}
                    </div>
                    {splitMappings.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 px-3 py-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tabular font-bold text-[var(--text-primary)]">
                            {isHi ? `कक्षा ${m.classId}` : `Class ${m.classId}`}
                          </span>
                          {m.lockedPeriod && (
                            <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)]">
                              (P{m.lockedPeriod})
                            </span>
                          )}
                          <span className="text-[var(--text-muted)]">→</span>
                          <span className="text-[var(--text-secondary)]">
                            {(m.splitParts ?? [])
                              .map((p) => {
                                const tr = teachers.find((t) => t.id === p.teacherId);
                                return `${p.subject} (${p.daysRange || `${p.days}d`} · ${tr?.shortCode ?? 'STF'})`;
                              })
                              .join('  +  ')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMapping(m.id)}
                          aria-label={isHi ? 'हटाएँ' : 'Remove'}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PARALLEL STREAM / ELECTIVE CLASS BUILDER (e.g., Economics ∥ Political Science) */}
            {specialMappingTab === 'parallel' && (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3.5 space-y-3">
                  <div className="text-xs font-bold text-[var(--text-primary)]">
                    {isHi
                      ? 'समानांतर कक्षा जोड़ें (दो समूह एक ही कालांश में अलग-अलग शिक्षकों के साथ)'
                      : 'Add Parallel Class (Two Stream Groups Held Simultaneously in One Period)'}
                  </div>

                  {/* Target Classes + Days + Periods/Day + Lock */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <span className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                        {isHi ? 'कक्षाएँ चुनें' : 'Choose Classes'}
                      </span>
                      <MultiSelectDropdown
                        options={classDropdownOptions}
                        selected={parallelTargetClasses}
                        onChange={setParallelTargetClasses}
                        placeholder={isHi ? 'कक्षा चुनें (जैसे XI, XII)...' : 'Select classes (e.g. XI, XII)...'}
                        ariaLabel={isHi ? 'समानांतर कक्षा के लिए कक्षाएँ' : 'Classes for parallel period'}
                        lang={lang}
                        columns={3}
                      />
                    </div>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                        {isHi ? 'दिवस' : 'Days'}
                      </span>
                      <select
                        value={parallelDays}
                        onChange={(e) => setParallelDays(Number(e.target.value) as SubjectPeriodDays)}
                        className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs text-[var(--text-primary)]"
                      >
                        {SUBJECT_DAY_CHOICES.map((opt) => (
                          <option key={opt.days} value={opt.days}>
                            {isHi ? opt.labelHi : opt.labelEn}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                        {isHi ? 'कालांश/दिन' : 'Periods/Day'}
                      </span>
                      <select
                        value={parallelPeriodsPerDay}
                        onChange={(e) => setParallelPeriodsPerDay(Number(e.target.value) || 1)}
                        className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs text-[var(--text-primary)]"
                      >
                        <option value={1}>1</option>
                        <option value={2}>2</option>
                      </select>
                    </label>
                    <label className="block sm:col-span-3">
                      <span className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                        {isHi ? 'कालांश लॉक' : 'Lock Period'}
                      </span>
                      <select
                        value={parallelLockPeriod}
                        onChange={(e) =>
                          setParallelLockPeriod(e.target.value === '' ? '' : Number(e.target.value))
                        }
                        className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs text-[var(--text-primary)]"
                      >
                        <option value="">{isHi ? 'स्वतः (Auto)' : 'Auto Place'}</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                          <option key={p} value={p}>
                            P{p}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Stream Group A & Stream Group B */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                        {isHi ? 'समूह A (जैसे Economics)' : 'Group A (e.g. Economics)'}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <select
                          value={parallelSubjA}
                          onChange={(e) => setParallelSubjA(e.target.value)}
                          aria-label={isHi ? 'समूह A विषय' : 'Group A Subject'}
                          className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                        >
                          {subjectDropdownOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={parallelTeacherA}
                          onChange={(e) => setParallelTeacherA(e.target.value)}
                          aria-label={isHi ? 'समूह A शिक्षक' : 'Group A Teacher'}
                          className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                        >
                          {teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.shortCode} — {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-heritage)]">
                        {isHi ? 'समूह B (जैसे Political Science)' : 'Group B (e.g. Political Science)'}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <select
                          value={parallelSubjB}
                          onChange={(e) => setParallelSubjB(e.target.value)}
                          aria-label={isHi ? 'समूह B विषय' : 'Group B Subject'}
                          className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                        >
                          {subjectDropdownOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={parallelTeacherB}
                          onChange={(e) => setParallelTeacherB(e.target.value)}
                          aria-label={isHi ? 'समूह B शिक्षक' : 'Group B Teacher'}
                          className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                        >
                          {teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.shortCode} — {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddParallelClass}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isHi ? 'समानांतर कक्षा जोड़ें' : 'Add Parallel Class'}</span>
                    </button>
                  </div>
                </div>

                {/* Existing Configured Parallel Stream Classes */}
                {parallelMappings.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {isHi ? 'निर्धारित समानांतर कक्षाएँ' : 'Configured Parallel Classes'}
                    </div>
                    {parallelMappings.map((m) => {
                      const tA = teachers.find((t) => t.id === m.teacherId);
                      const tB = teachers.find((t) => t.id === m.secondaryTeacherId);
                      return (
                        <div
                          key={m.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 px-3 py-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-tabular font-bold text-[var(--text-primary)]">
                              {isHi ? `कक्षा ${m.classId}` : `Class ${m.classId}`}
                            </span>
                            <span className="font-semibold text-[var(--accent-primary)]">
                              {m.subject} ({tA?.shortCode ?? 'STF'})
                            </span>
                            <span className="font-mono-tabular font-bold text-[var(--text-muted)]">∥</span>
                            <span className="font-semibold text-[var(--accent-heritage)]">
                              {m.secondarySubject} ({tB?.shortCode ?? 'STF'})
                            </span>
                            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                              · {m.daysLabel} · {m.periodsPerDay}x/{isHi ? 'दिन' : 'day'}
                              {m.lockedPeriod ? ` · P${m.lockedPeriod}` : ''}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteMapping(m.id)}
                            aria-label={isHi ? 'हटाएँ' : 'Remove'}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
            <span className="text-xs text-[var(--text-muted)]">
              {lastSavedAt
                ? isHi
                  ? `अंतिम बार सहेजा गया: ${lastSavedAt}`
                  : `Last saved at: ${lastSavedAt}`
                : isHi
                  ? 'बदलाव सुरक्षित रखने के लिए "प्रगति सहेजें" पर क्लिक करें।'
                  : 'Click Save Progress to keep your timetable mapping safe in this browser.'}
            </span>
            <button
              type="button"
              onClick={handleSaveProgress}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-3 text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white dark:hover:text-slate-950"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'प्रगति सहेजें' : 'Save Progress'}</span>
            </button>
          </div>

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={TIMETABLE_STEPS.length}
            onPrev={() => setStep(0)}
            onNext={() => setStep(2)}
            lang={lang}
          />
        </section>
      )}

      {/* ================================================================= */}
      {/* STEP 3: Leave Substitution (Optional)                             */}
      {/* ================================================================= */}
      {step === 2 && (
        <section className="mt-4 space-y-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] sm:text-base">
                  <CalendarOff className="h-4 w-4 text-[var(--accent-heritage)]" aria-hidden="true" />
                  <span>
                    {isHi
                      ? 'अवकाश प्रतिस्थापन व्यवस्था (वैकल्पिक)'
                      : 'Teacher Leave Substitution (Optional)'}
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {isHi
                    ? 'यदि कोई शिक्षक कई दिनों के अवकाश पर है तो उसे जोड़ें — उसकी सभी कक्षाएँ स्वतः दिखेंगी और आप खाली शिक्षक आवंटित कर सकते हैं।'
                    : 'If any teacher is on leave for multiple days, add them here — all their scheduled classes load automatically so you can assign substitute teachers.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                {isHi ? 'छोड़ें व प्रीव्यू देखें →' : 'Skip to Preview →'}
              </button>
            </div>

            {/* Add Teacher on Leave Form */}
            <form
              onSubmit={handleAddTeacherOnLeave}
              className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12"
            >
              <label className="block sm:col-span-4">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'अवकाश पर शिक्षक' : 'Teacher on Leave'}
                </span>
                <select
                  value={leaveTeacherId}
                  onChange={(e) => setLeaveTeacherId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="">{isHi ? '— शिक्षक चुनें —' : '— Select Teacher —'}</option>
                  {teachers
                    .filter((t) => !absentTeacherIds.has(t.id))
                    .map((t) => {
                      const clsCount = result.teacherSchedule[t.id]?.filter(Boolean).length ?? 0;
                      return (
                        <option key={t.id} value={t.id}>
                          {t.shortCode} — {t.name} ({clsCount} {isHi ? 'कालांश' : 'periods'})
                        </option>
                      );
                    })}
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'दिनांक से' : 'From Date'}
                </span>
                <input
                  type="date"
                  value={leaveFromDate}
                  onChange={(e) => setLeaveFromDate(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs text-[var(--text-primary)]"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'दिनांक तक' : 'To Date'}
                </span>
                <input
                  type="date"
                  value={leaveToDate}
                  min={leaveFromDate}
                  onChange={(e) => setLeaveToDate(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs text-[var(--text-primary)]"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'अवकाश प्रकार' : 'Leave Type'}
                </span>
                <select
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                >
                  <option value="CL / आकस्मिक अवकाश">{isHi ? 'CL (आकस्मिक)' : 'Casual Leave (CL)'}</option>
                  <option value="PL / उपार्जित अवकाश">{isHi ? 'PL (उपार्जित)' : 'Privilege Leave (PL)'}</option>
                  <option value="Medical / चिकित्सा अवकाश">{isHi ? 'चिकित्सा (Medical)' : 'Medical Leave'}</option>
                  <option value="Training / Duty">{isHi ? 'प्रशिक्षण / ड्यूटी' : 'Training / Duty'}</option>
                </select>
              </label>

              <div className="flex items-end sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isHi ? 'जोड़ें' : 'Add Leave'}</span>
                </button>
              </div>
            </form>

            {/* Active Leave Plans & Period-by-Period Substitute Assignment */}
            {leavePlans.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-8 text-center">
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi
                    ? 'अभी कोई शिक्षक अवकाश पर नहीं जोड़ा गया है (यह चरण वैकल्पिक है)।'
                    : 'No teacher on leave added yet (this step is optional).'}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {isHi
                    ? 'ऊपर से अवकाश पर शिक्षक चुनें या सीधे "प्रीव्यू देखें" पर जाएँ।'
                    : 'Select a teacher on leave above or proceed directly to Preview.'}
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {leavePlans.map((plan) => {
                  const absent = teachers.find((t) => t.id === plan.absentTeacherId);
                  const days = calcInclusiveDays(plan.fromDate, plan.toDate);
                  return (
                    <div
                      key={plan.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                        <div className="min-w-0">
                          <h3 className="text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                            {absent?.name} ({absent?.shortCode})
                            <span className="ml-2 font-mono-tabular text-[11px] font-semibold text-[var(--accent-heritage)]">
                              {plan.fromDate} → {plan.toDate} ({days} {isHi ? 'दिन' : 'days'})
                            </span>
                          </h3>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {plan.reason} · {plan.assignments.length} {isHi ? 'कक्षाएँ प्रभावित' : 'classes affected'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAutoAssignPlan(plan.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-2.5 text-[11px] font-bold text-white hover:opacity-90 dark:text-slate-950"
                          >
                            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isHi ? 'खाली शिक्षक स्वतः चुनें' : 'Auto-Assign Free Staff'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setExtraSubPlanId((prev) => (prev === plan.id ? null : plan.id))
                            }
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)]"
                          >
                            <Plus className="h-3 w-3" />
                            <span>{isHi ? 'अतिरिक्त कक्षा' : 'Add Class'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveLeavePlan(plan.id)}
                            aria-label="Remove leave plan"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Table of this absent teacher's classes & assigned substitute teachers */}
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[520px] text-left text-xs">
                          <thead className="text-[11px] text-[var(--text-muted)]">
                            <tr>
                              <th className="pb-2 pr-2 font-semibold">{isHi ? 'कालांश' : 'Period'}</th>
                              <th className="pb-2 pr-2 font-semibold">{isHi ? 'कक्षा' : 'Class'}</th>
                              <th className="pb-2 pr-2 font-semibold">{isHi ? 'विषय' : 'Subject'}</th>
                              <th className="pb-2 pr-2 font-semibold">
                                {isHi ? 'कौन-सा शिक्षक कक्षा लेगा (प्रतिस्थापन)' : 'Substitute Teacher Taking Class'}
                              </th>
                              <th className="pb-2 text-right font-semibold">{isHi ? 'हटाएँ' : 'Remove'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-subtle)]">
                            {plan.assignments.map((a) => {
                              const freeList = getFreeTeachersForPeriod(a.periodIdx, plan.absentTeacherId);
                              const freeIds = new Set(freeList.map((f) => f.id));
                              return (
                                <tr key={a.id}>
                                  <td className="py-2 pr-2 font-mono-tabular font-bold text-[var(--accent-primary)]">
                                    P{a.periodIdx + 1}
                                  </td>
                                  <td className="py-2 pr-2 font-semibold text-[var(--text-primary)]">
                                    {a.classId}
                                  </td>
                                  <td className="py-2 pr-2 text-[var(--text-secondary)]">{a.subject}</td>
                                  <td className="py-2 pr-2">
                                    <select
                                      value={a.substituteTeacherId}
                                      onChange={(e) =>
                                        handleUpdateSubAssignment(plan.id, a.id, {
                                          substituteTeacherId: e.target.value,
                                        })
                                      }
                                      className="h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
                                    >
                                      <option value="">
                                        {isHi ? '— वैकल्पिक शिक्षक चुनें —' : '— Select Substitute —'}
                                      </option>
                                      {teachers
                                        .filter((t) => t.id !== plan.absentTeacherId && !absentTeacherIds.has(t.id))
                                        .sort((t1, t2) => Number(freeIds.has(t2.id)) - Number(freeIds.has(t1.id)))
                                        .map((t) => (
                                          <option key={t.id} value={t.id}>
                                            {freeIds.has(t.id) ? '★ ' : ''}
                                            {t.shortCode} — {t.name}{' '}
                                            {freeIds.has(t.id)
                                              ? isHi
                                                ? '(खाली)'
                                                : '(Free)'
                                              : isHi
                                                ? '(व्यस्त)'
                                                : '(Busy)'}
                                          </option>
                                        ))}
                                    </select>
                                  </td>
                                  <td className="py-2 text-right">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSubRow(plan.id, a.id)}
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-rose-600"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Optional Manual Add Extra Class/Period Row */}
                      {extraSubPlanId === plan.id && (
                        <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 sm:grid-cols-12">
                          <select
                            value={extraSubPeriod}
                            onChange={(e) => setExtraSubPeriod(Number(e.target.value))}
                            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs sm:col-span-2"
                          >
                            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                              <option key={i} value={i}>
                                P{i + 1}
                              </option>
                            ))}
                          </select>
                          <select
                            value={extraSubClass}
                            onChange={(e) => setExtraSubClass(e.target.value)}
                            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs sm:col-span-2"
                          >
                            {result.activeClasses.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <select
                            value={extraSubSubject}
                            onChange={(e) => setExtraSubSubject(e.target.value)}
                            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs sm:col-span-3"
                          >
                            {schoolSubjects.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <select
                            value={extraSubTeacherId}
                            onChange={(e) => setExtraSubTeacherId(e.target.value)}
                            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs sm:col-span-3"
                          >
                            <option value="">{isHi ? 'स्वतः चुनें' : 'Auto Free'}</option>
                            {teachers
                              .filter((t) => t.id !== plan.absentTeacherId)
                              .map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.shortCode} — {t.name}
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleAddManualSubRow(plan.id)}
                            className="h-8 rounded-lg bg-[var(--accent-primary)] px-2 text-xs font-bold text-white dark:text-slate-950 sm:col-span-2"
                          >
                            {isHi ? 'जोड़ें' : 'Add'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={TIMETABLE_STEPS.length}
            onPrev={() => setStep(1)}
            onNext={() => setStep(3)}
            lang={lang}
          />
        </section>
      )}

      {/* ================================================================= */}
      {/* STEP 4: PREVIEW & EXPORT (Master / Class / Teacher / Substitution) */}
      {/* ================================================================= */}
      {step === 3 && (
        <section className="mt-4 space-y-4">
          {/* Preview Action & View Switcher Toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)] lg:flex-row lg:items-center lg:justify-between">
            {/* View Tabs */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  { id: 'school', hi: 'विद्यालय मास्टर', en: 'School Master' },
                  { id: 'class', hi: 'कक्षा-वार', en: 'Class-Wise' },
                  { id: 'teacher', hi: 'शिक्षक-वार', en: 'Teacher-Wise' },
                  {
                    id: 'substitution',
                    hi: `अवकाश प्रतिस्थापन (${totalSubstitutedSlots})`,
                    en: `Substitution (${totalSubstitutedSlots})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`h-9 rounded-xl px-3 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    viewMode === tab.id
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isHi ? tab.hi : tab.en}
                </button>
              ))}
            </div>

            {/* Export Controls */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSeed((s) => s + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{isHi ? 'पुनः क्रम' : 'Shuffle'}</span>
              </button>

              <button
                type="button"
                disabled={exportingXlsx}
                onClick={() => void handleExportXlsx(viewMode === 'substitution' ? 'substitution' : viewMode)}
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-emerald-700 px-3 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>XLSX</span>
              </button>

              {viewMode !== 'substitution' && (
                <>
                  <button
                    type="button"
                    disabled={exportingXlsx}
                    onClick={() => void handleExportXlsx('all')}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>{isHi ? 'ऑल XLSX' : 'All XLSX'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={exportingDocx}
                    onClick={() => void handleExportDocx(viewMode)}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>DOCX</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                CSV
              </button>

              <button
                type="button"
                onClick={handlePrintSheet}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{isHi ? 'प्रिंट' : 'Print'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>PDF</span>
              </button>
            </div>
          </div>

          {/* Printable Preview Sheet Card */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
            {/* Official School Header inside Preview */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">
                  {schoolName}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {peeoName} · {isHi ? 'सत्र' : 'Session'} {session}
                  {udiseCode ? ` · UDISE: ${udiseCode}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-300">
                  {isHi ? 'क्लैश' : 'Clashes'}: {result.stats.clashes}
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={showShortCodes}
                    onChange={(e) => setShowShortCodes(e.target.checked)}
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>{isHi ? 'शॉर्ट कोड' : 'Short Codes'}</span>
                </label>
                {leavePlans.length > 0 && viewMode !== 'substitution' && (
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--accent-heritage)]">
                    <input
                      type="checkbox"
                      checked={overlaySubstitutions}
                      onChange={(e) => setOverlaySubstitutions(e.target.checked)}
                      className="accent-[var(--accent-primary)]"
                    />
                    <span>{isHi ? 'प्रतिस्थापन दिखाएँ' : 'Show Substitutions'}</span>
                  </label>
                )}
              </div>
            </div>

            {/* VIEW 1: SCHOOL MASTER TABLE */}
            {viewMode === 'school' && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                      <th className="border border-[var(--border-subtle)] px-2.5 py-2 text-left font-bold">
                        {isHi ? 'कक्षा \\ कालांश' : 'CLASS \\ PERIOD'}
                      </th>
                      {Array.from({ length: 8 }, (_, idx) => (
                        <th
                          key={idx}
                          className="border border-[var(--border-subtle)] px-2 py-2 text-center font-bold"
                        >
                          <div className="font-mono-tabular">P{idx + 1}</div>
                          <div className="font-mono-tabular text-[10px] font-normal text-[var(--text-muted)]">
                            {rules.periodTimings[idx]}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {schoolDisplayRows.map(({ label, classId }) => (
                      <tr key={classId} className="hover:bg-[var(--bg-canvas)]/40">
                        <td className="border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 px-2.5 py-2 font-bold text-[var(--text-primary)] whitespace-nowrap">
                          {label}
                        </td>
                        {(result.grid[classId] ?? []).map((cell, pIdx) => {
                          const sub = overlaySubstitutions
                            ? substitutionLookup.get(`${classId}::${pIdx}`)
                            : undefined;
                          return (
                            <td
                              key={pIdx}
                              onClick={() =>
                                setEditingCell({
                                  classId,
                                  pIdx,
                                  subject: cell?.subject ?? schoolSubjects[0] ?? 'Hindi',
                                  daysLabel: cell?.daysLabel ?? '1-6',
                                  teacherId: cell?.teacherId ?? teachers[0]?.id ?? '',
                                })
                              }
                              title={isHi ? 'संपादित करने के लिए क्लिक करें' : 'Click to edit cell'}
                              className={`cursor-pointer border border-[var(--border-subtle)] px-2 py-2 text-center transition-colors hover:bg-[var(--accent-primary)]/10 ${
                                sub ? 'bg-amber-50/80 dark:bg-amber-950/35' : ''
                              }`}
                            >
                              {cell ? (
                                cell.splitParts && cell.splitParts.length > 0 && !sub ? (
                                  <div className="space-y-1 text-left">
                                    {cell.splitParts.map((part, sIdx) => (
                                      <div
                                        key={sIdx}
                                        className={
                                          sIdx > 0
                                            ? 'border-t border-dashed border-[var(--border-subtle)] pt-1'
                                            : ''
                                        }
                                      >
                                        <div className="flex items-baseline justify-between gap-1 leading-tight">
                                          <span className="font-semibold text-[var(--text-primary)]">
                                            {part.subject}
                                          </span>
                                          <span className="shrink-0 font-mono-tabular text-[10px] text-[var(--text-muted)]">
                                            {part.daysRange}
                                          </span>
                                        </div>
                                        <div className="font-mono-tabular text-[10px] font-bold text-[var(--accent-primary)]">
                                          {showShortCodes ? part.teacherCode : part.teacherName}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : cell.isParallel && cell.secondarySubject && !sub ? (
                                  <div className="space-y-1">
                                    <div className="leading-tight">
                                      <div className="font-semibold text-[var(--text-primary)]">
                                        {cell.subject.split('/')[0].trim()}
                                      </div>
                                      <div className="font-mono-tabular text-[10px] font-bold text-[var(--accent-primary)]">
                                        {showShortCodes ? cell.teacherCode : cell.teacherName}
                                      </div>
                                    </div>
                                    <div className="border-t border-dashed border-[var(--border-subtle)] pt-1 leading-tight">
                                      <div className="font-semibold text-[var(--text-primary)]">
                                        {cell.secondarySubject}
                                      </div>
                                      <div className="font-mono-tabular text-[10px] font-bold text-[var(--accent-heritage)]">
                                        {showShortCodes
                                          ? cell.secondaryTeacherCode
                                          : cell.secondaryTeacherName}
                                      </div>
                                    </div>
                                    <div className="font-mono-tabular text-[9px] text-[var(--text-muted)]">
                                      {cell.daysLabel}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="space-y-0.5">
                                    <div className="font-semibold text-[var(--text-primary)]">
                                      {cell.subject}
                                    </div>
                                    <div className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                                      {cell.daysLabel}
                                    </div>
                                    {sub ? (
                                      <div className="font-mono-tabular text-[11px] font-bold text-amber-800 dark:text-amber-300">
                                        {showShortCodes ? sub.subTeacher.shortCode : sub.subTeacher.name}{' '}
                                        <span className="text-[9px] font-normal">
                                          ({isHi ? 'प्र.' : 'Sub'})
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="font-mono-tabular text-[11px] font-bold text-[var(--accent-primary)]">
                                        {formatCellTeacher(cell)}
                                      </div>
                                    )}
                                  </div>
                                )
                              ) : (
                                <span className="text-[var(--text-muted)]">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Edit3 className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {isHi
                      ? 'किसी भी कालांश को बदलने के लिए उस सेल पर क्लिक करें।'
                      : 'Click any cell in the matrix to manually adjust subject or teacher.'}
                  </span>
                </p>
              </div>
            )}

            {/* VIEW 2: CLASS-WISE SHEET */}
            {viewMode === 'class' && (
              <div>
                <div className="no-scrollbar mb-3 flex items-center gap-1.5 overflow-x-auto">
                  {result.activeClasses.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setSelectedClass(cls)}
                      className={`h-8 rounded-lg px-3 font-mono-tabular text-xs font-bold whitespace-nowrap ${
                        effectiveSelectedClass === cls
                          ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-xs">
                    <thead>
                      <tr className="bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                        <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'कालांश' : 'Period'}</th>
                        <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'समय' : 'Timing'}</th>
                        <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'विषय' : 'Subject'}</th>
                        <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'दिवस' : 'Days'}</th>
                        <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'शिक्षक' : 'Teacher'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(result.grid[effectiveSelectedClass] ?? []).map((cell, idx) => {
                        const sub = overlaySubstitutions
                          ? substitutionLookup.get(`${effectiveSelectedClass}::${idx}`)
                          : undefined;
                        return (
                          <tr key={idx}>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular font-bold">
                              P{idx + 1}
                            </td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular text-[var(--text-muted)]">
                              {rules.periodTimings[idx]}
                            </td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 font-semibold">
                              {cell?.splitParts && cell.splitParts.length > 0 ? (
                                <div className="space-y-0.5">
                                  {cell.splitParts.map((p, sIdx) => (
                                    <div key={sIdx}>{p.subject}</div>
                                  ))}
                                </div>
                              ) : (
                                cell?.subject ?? 'Free'
                              )}
                            </td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular">
                              {cell?.splitParts && cell.splitParts.length > 0 ? (
                                <div className="space-y-0.5">
                                  {cell.splitParts.map((p, sIdx) => (
                                    <div key={sIdx}>{p.daysRange}</div>
                                  ))}
                                </div>
                              ) : (
                                cell?.daysLabel ?? '—'
                              )}
                            </td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 font-semibold text-[var(--accent-primary)]">
                              {sub ? (
                                `${sub.subTeacher.name} (${isHi ? 'प्रतिस्थापन' : 'Substitute'})`
                              ) : cell?.splitParts && cell.splitParts.length > 0 ? (
                                <div className="space-y-0.5">
                                  {cell.splitParts.map((p, sIdx) => (
                                    <div key={sIdx}>
                                      {p.teacherName} ({p.teacherCode})
                                    </div>
                                  ))}
                                </div>
                              ) : cell ? (
                                cell.isParallel && cell.secondaryTeacherName ? (
                                  `${cell.teacherName} (${cell.teacherCode}) ∥ ${cell.secondaryTeacherName} (${cell.secondaryTeacherCode ?? ''})`
                                ) : (
                                  `${cell.teacherName} (${cell.teacherCode})`
                                )
                              ) : (
                                '—'
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VIEW 3: TEACHER-WISE WORKLOAD */}
            {viewMode === 'teacher' && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] border-collapse text-xs">
                  <thead>
                    <tr className="bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                      <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'शिक्षक' : 'Teacher'}</th>
                      {Array.from({ length: 8 }, (_, i) => (
                        <th key={i} className="border border-[var(--border-subtle)] px-2 py-2 text-center font-mono-tabular">
                          P{i + 1}
                        </th>
                      ))}
                      <th className="border border-[var(--border-subtle)] px-2.5 py-2 text-center">{isHi ? 'भार' : 'Load'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teachers.map((t) => {
                      const slots = result.teacherSchedule[t.id] ?? [];
                      const load = slots.filter(Boolean).length;
                      const isOnLeave = absentTeacherIds.has(t.id);
                      return (
                        <tr key={t.id} className={isOnLeave ? 'bg-amber-50/50 dark:bg-amber-950/20' : ''}>
                          <td className="border border-[var(--border-subtle)] px-3 py-2 font-semibold whitespace-nowrap">
                            <span className="font-mono-tabular text-[var(--accent-primary)]">{t.shortCode}</span> · {t.name}
                            {isOnLeave && (
                              <span className="ml-1.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                ({isHi ? 'अवकाश' : 'Leave'})
                              </span>
                            )}
                          </td>
                          {slots.map((s, idx) => (
                            <td key={idx} className="border border-[var(--border-subtle)] px-2 py-2 text-center">
                              {s ? (
                                <div>
                                  <div className="font-mono-tabular font-bold">{s.classId}</div>
                                  <div className="truncate text-[10px] text-[var(--text-muted)]">{s.subject}</div>
                                </div>
                              ) : (
                                <span className="text-[var(--text-muted)]">—</span>
                              )}
                            </td>
                          ))}
                          <td className="border border-[var(--border-subtle)] px-2.5 py-2 text-center font-mono-tabular font-bold">
                            {load}/8
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* VIEW 4: LEAVE SUBSTITUTION ORDER PREVIEW */}
            {viewMode === 'substitution' && (
              <div>
                {leavePlans.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-8 text-center">
                    <p className="text-xs text-[var(--text-muted)]">
                      {isHi
                        ? 'कोई अवकाश प्रतिस्थापन नहीं जोड़ा गया है।'
                        : 'No leave substitutions configured yet.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="mt-3 inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-bold text-white dark:text-slate-950"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{isHi ? 'चरण 3 में अवकाश प्रतिस्थापन जोड़ें' : 'Add Leave Substitution in Step 3'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-xs">
                      <thead>
                        <tr className="bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                          <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'अवकाश पर शिक्षक' : 'Teacher on Leave'}</th>
                          <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'अवधि' : 'Leave Dates'}</th>
                          <th className="border border-[var(--border-subtle)] px-3 py-2 text-center">{isHi ? 'कालांश' : 'Period'}</th>
                          <th className="border border-[var(--border-subtle)] px-3 py-2 text-center">{isHi ? 'कक्षा' : 'Class'}</th>
                          <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'विषय' : 'Subject'}</th>
                          <th className="border border-[var(--border-subtle)] px-3 py-2 text-left">{isHi ? 'वैकल्पिक शिक्षक' : 'Substitute Teacher'}</th>
                          <th className="border border-[var(--border-subtle)] px-3 py-2 text-center">{isHi ? 'हस्ताक्षर' : 'Sign'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {buildSubstitutionExportRows().map((row, idx) => (
                          <tr key={idx}>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 font-semibold">{row[0]}</td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular">{row[1]}</td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 text-center font-mono-tabular font-bold">{row[2]}</td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 text-center font-bold">{row[3]}</td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2">{row[4]}</td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 font-semibold text-[var(--accent-primary)]">{row[5]}</td>
                            <td className="border border-[var(--border-subtle)] px-3 py-2 text-center text-[var(--text-muted)]">______</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={TIMETABLE_STEPS.length}
            onPrev={() => setStep(2)}
            onNext={() => setStep(3)}
            lang={lang}
          />
        </section>
      )}

      {/* Quick Cell Edit Modal (Step 4) */}
      {editingCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {isHi
                  ? `कालांश संपादित करें — कक्षा ${editingCell.classId} (P${editingCell.pIdx + 1})`
                  : `Edit Slot — Class ${editingCell.classId} (P${editingCell.pIdx + 1})`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'विषय' : 'Subject'}
                </span>
                <select
                  value={editingCell.subject}
                  onChange={(e) => setEditingCell({ ...editingCell, subject: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
                >
                  {schoolSubjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'शिक्षक' : 'Teacher'}
                </span>
                <select
                  value={editingCell.teacherId}
                  onChange={(e) => setEditingCell({ ...editingCell, teacherId: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.shortCode} — {t.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'दिवस' : 'Days'}
                </span>
                <input
                  type="text"
                  value={editingCell.daysLabel}
                  onChange={(e) => setEditingCell({ ...editingCell, daysLabel: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs"
                />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="h-9 rounded-xl border border-[var(--border-subtle)] px-4 text-xs font-semibold"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSaveCellOverride}
                className="h-9 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
              >
                {isHi ? 'सहेजें' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
