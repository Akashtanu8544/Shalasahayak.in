import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Database,
  Edit3,
  FileDown,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import {
  exportCsvFile,
  exportTablePdf,
  printNativeBilingualPdf,
} from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';
import { exportTimetableDocx } from '../utils/timetableDocxExport';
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
  type SubjectCategory,
  type TeacherRecord,
  type TimetableCell,
  type TimetableRuleConfig,
} from '../utils/timetableEngine';

interface TimetableMakerProps {
  lang: Language;
  onBack: () => void;
  onNavigatePath?: (href: string) => void;
}

type SetupTab = 'class-teacher' | 'subject-mapping' | 'preferences';
type OutputViewMode = 'school' | 'class' | 'teacher';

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

const QUICK_SUBJECT_PRESETS: Record<SchoolWing, string[]> = {
  '1-5': ['Hindi', 'English', 'Maths', 'EVS', 'ORF (Hindi / English)', 'Remedial'],
  '6-8': ['English', 'Maths', 'Science', 'Hindi', 'Sst', 'Sanskrit', 'ORF (Hindi / English)', 'Remedial'],
  '9-12': [
    'English',
    'Maths',
    'Science',
    'Sst',
    'Hindi',
    'Sanskrit',
    'Physics',
    'Chemistry',
    'Biology',
    'Hindi Literature',
    'Geography',
    'Political Science',
    'Economics',
    'Computer / Phy.Edu / Library',
  ],
};

export function TimetableMaker({ lang, onBack, onNavigatePath }: TimetableMakerProps) {
  const isHi = lang === 'hi';
  const { employees: dbEmployees, schoolProfile } = useSchoolData();

  const handleLinkNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigatePath && isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  // School & PEEO Header Info (Displayed prominently above every table, Print, PDF & DOCX)
  const [schoolName, setSchoolName] = useState(
    schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan'
  );
  const [peeoName, setPeeoName] = useState(
    schoolProfile.peeoName || 'PEEO, Govt. Sr. Sec. School'
  );
  const [session, setSession] = useState(schoolProfile.session || '2026-27');
  const [udiseCode, setUdiseCode] = useState(schoolProfile.udiseCode || '');
  const [blockDistrict, setBlockDistrict] = useState(
    [schoolProfile.block, schoolProfile.district].filter(Boolean).join(', ') || 'Rajasthan Education Dept.'
  );

  // Active School Wings: 1-5, 6-8, 9-12
  const [activeWings, setActiveWings] = useState<SchoolWing[]>(['1-5', '6-8', '9-12']);

  // Core Timetable State
  const [teachers, setTeachers] = useState<TeacherRecord[]>(createInitialTeachers);
  const [classTeachers, setClassTeachers] = useState<Record<string, string>>(createInitialClassTeachers);
  const [mappings, setMappings] = useState<ClassSubjectMapping[]>(createInitialMappings);
  const [preferences, setPreferences] = useState<PeriodPreferenceRule[]>([]);
  const [rules, setRules] = useState<TimetableRuleConfig>(DEFAULT_RULE_CONFIG);
  const [manualOverrides, setManualOverrides] = useState<Record<string, TimetableCell>>({});
  const [seed, setSeed] = useState(0);

  // UI Navigation State
  const [setupTab, setSetupTab] = useState<SetupTab>('class-teacher');
  const [viewMode, setViewMode] = useState<OutputViewMode>('school');
  const [selectedClass, setSelectedClass] = useState<string>('XII');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('t-sk');
  const [mappingClassFilter, setMappingClassFilter] = useState<string>('XII');
  const [showShortCodes, setShowShortCodes] = useState<boolean>(true);
  const [exportingDocx, setExportingDocx] = useState<boolean>(false);

  // Add Teacher Form State (with optional Class Teacher & quick Class assignment + feedback!)
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherCode, setNewTeacherCode] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState('');
  const [newTeacherCTClass, setNewTeacherCTClass] = useState('');
  const [newTeacherClasses, setNewTeacherClasses] = useState<string[]>([]);
  const [teacherStatusMsg, setTeacherStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Inline Edit Teacher State
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [editTName, setEditTName] = useState('');
  const [editTCode, setEditTCode] = useState('');
  const [editTSubject, setEditTSubject] = useState('');

  // Add Subject Mapping Form State
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjTeacherId, setNewSubjTeacherId] = useState('');
  const [newSubjSecondTeacherId, setNewSubjSecondTeacherId] = useState('');
  const [newSubjSecondName, setNewSubjSecondName] = useState('');
  const [newSubjIsParallel, setNewSubjIsParallel] = useState(false);
  const [newSubjDays, setNewSubjDays] = useState('1-6');
  const [newSubjPeriods, setNewSubjPeriods] = useState(1);

  // Add Preference Form State
  const [prefTeacherId, setPrefTeacherId] = useState('');
  const [prefMode, setPrefMode] = useState<PeriodPreferenceRule['mode']>('prefer-morning');
  const [prefPeriod, setPrefPeriod] = useState<number>(1);
  const [prefClassId, setPrefClassId] = useState<string>('');

  // Cell Quick-Edit Modal State
  const [editingCell, setEditingCell] = useState<{
    classId: string;
    pIdx: number;
    subject: string;
    daysLabel: string;
    teacherId: string;
    secondaryTeacherId: string;
    isParallel: boolean;
  } | null>(null);

  // Generate 8-Period Rajasthan Timetable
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

  const activeTeacher = teachers.find((t) => t.id === selectedTeacherId) ?? teachers[0];

  // Toggle Wing Selection
  const toggleWing = (wing: SchoolWing) => {
    setActiveWings((prev) => {
      if (prev.includes(wing)) {
        return prev.length > 1 ? prev.filter((w) => w !== wing) : prev;
      }
      return [...prev, wing];
    });
  };

  const applyWingPreset = (wings: SchoolWing[], stream?: SeniorStream) => {
    setActiveWings(wings);
    const nextStream = stream ?? rules.seniorStream;
    if (stream) {
      setRules((prev) => ({ ...prev, seniorStream: stream }));
    }
    const firstCls = ALL_CLASS_META.find((c) => {
      if (!wings.includes(c.wing)) return false;
      if (c.stream && nextStream !== 'both' && c.stream !== nextStream) return false;
      return true;
    })?.id;
    if (firstCls) {
      setSelectedClass(firstCls);
      setMappingClassFilter(firstCls);
    }
  };

  // One-click 2-Teacher Primary School (Classes 1-5) clash-free multigrade preset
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
    const nextTeachers = [t1, t2];
    const nextClassTeachers: Record<string, string> = {
      I: 'pt-1',
      II: 'pt-1',
      III: 'pt-2',
      IV: 'pt-2',
      V: 'pt-2',
    };
    const groupA = ['I', 'II'];
    const groupB = ['III', 'IV', 'V'];
    const planA: Array<{ subj: string; tid: string; p: number; cat: SubjectCategory }> = [
      { subj: 'Hindi', tid: 'pt-1', p: 1, cat: 'medium' },
      { subj: 'Maths', tid: 'pt-2', p: 2, cat: 'hard' },
      { subj: 'English', tid: 'pt-2', p: 3, cat: 'hard' },
      { subj: 'EVS / Balgeet', tid: 'pt-1', p: 4, cat: 'medium' },
      { subj: 'ORF (Hindi)', tid: 'pt-1', p: 5, cat: 'orf-remedial' },
      { subj: 'Maths Practice', tid: 'pt-2', p: 6, cat: 'medium' },
      { subj: 'English Reading', tid: 'pt-2', p: 7, cat: 'medium' },
      { subj: 'Remedial / Khel', tid: 'pt-1', p: 8, cat: 'orf-remedial' },
    ];
    const planB: Array<{ subj: string; tid: string; p: number; cat: SubjectCategory }> = [
      { subj: 'Maths', tid: 'pt-2', p: 1, cat: 'hard' },
      { subj: 'Hindi', tid: 'pt-1', p: 2, cat: 'medium' },
      { subj: 'EVS', tid: 'pt-1', p: 3, cat: 'medium' },
      { subj: 'English', tid: 'pt-2', p: 4, cat: 'hard' },
      { subj: 'Maths Workbook', tid: 'pt-2', p: 5, cat: 'medium' },
      { subj: 'ORF (Hindi/Eng)', tid: 'pt-1', p: 6, cat: 'orf-remedial' },
      { subj: 'Hindi Writing', tid: 'pt-1', p: 7, cat: 'medium' },
      { subj: 'Remedial / Activity', tid: 'pt-2', p: 8, cat: 'orf-remedial' },
    ];
    const nextMappings: ClassSubjectMapping[] = [];
    groupA.forEach((cls) => {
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
    groupB.forEach((cls) => {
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

    setSchoolName(
      schoolProfile.schoolName ||
        (isHi ? 'राजकीय प्राथमिक विद्यालय (2-शिक्षक प्रारूप)' : 'Govt. Primary School (2-Teacher Format)')
    );
    setActiveWings(['1-5']);
    setRules((prev) => ({ ...prev, primaryGroupMode: '12_35' }));
    setTeachers(nextTeachers);
    setClassTeachers(nextClassTeachers);
    setMappings(nextMappings);
    setPreferences([]);
    setManualOverrides({});
    setSelectedClass('I');
    setMappingClassFilter('I');
    setSelectedTeacherId('pt-1');
    setViewMode('school');
  };

  // One-click 5-Teacher Upper Primary School (Classes 1-8) preset
  const applyUpperPrimaryPreset = () => {
    setActiveWings(['1-5', '6-8']);
    setRules((prev) => ({ ...prev, primaryGroupMode: '12_35' }));
    setTeachers(createInitialTeachers().slice(0, 6));
    setClassTeachers(createInitialClassTeachers());
    setMappings(createInitialMappings());
    setManualOverrides({});
    setSelectedClass('VIII');
    setMappingClassFilter('VIII');
    setViewMode('school');
  };

  // Add Teacher (works on Enter or Button click, deduplicates short codes, optionally maps CT & Classes right away!)
  const handleAddTeacherSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTeacherName.trim();
    if (!trimmed) {
      setTeacherStatusMsg({
        type: 'err',
        text: isHi ? 'कृपया शिक्षक का नाम दर्ज करें।' : 'Please enter the teacher name.',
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
    const newId = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newRecord: TeacherRecord = {
      id: newId,
      name: trimmed,
      shortCode: finalCode,
      primarySubject: subj,
    };

    // Insert at top so user sees the newly added teacher immediately
    setTeachers((prev) => [newRecord, ...prev]);
    setSelectedTeacherId(newId);

    // Optional Class Teacher assignment
    if (newTeacherCTClass) {
      handleSetClassTeacher(newTeacherCTClass, newId);
    }

    // Optional instant subject-class mapping for selected classes
    const classesToMap = new Set<string>(newTeacherClasses);
    if (newTeacherCTClass) classesToMap.add(newTeacherCTClass);

    if (classesToMap.size > 0 && newTeacherSubject.trim()) {
      const targetClasses = new Set<string>();
      classesToMap.forEach((cls) => {
        getSyncedPrimaryClasses(cls, rules.primaryGroupMode).forEach((s) => targetClasses.add(s));
      });

      setMappings((prev) => {
        const next = [...prev];
        const subjLower = subj.toLowerCase();
        targetClasses.forEach((cls) => {
          const existingIdx = next.findIndex(
            (m) =>
              m.classId === cls &&
              (m.subject.toLowerCase() === subjLower ||
                m.subject.toLowerCase().includes(subjLower.slice(0, 4)))
          );
          if (existingIdx >= 0) {
            next[existingIdx] = { ...next[existingIdx], teacherId: newId };
          } else {
            next.push({
              id: `map-${Date.now()}-${cls}-${Math.random().toString(36).slice(2, 5)}`,
              classId: cls,
              subject: subj,
              teacherId: newId,
              daysLabel: '1-6',
              periodsPerDay: 1,
              category: inferSubjectCategory(subj, cls),
              lockedPeriod: null,
            });
          }
        });
        return next;
      });
    }

    setTeacherStatusMsg({
      type: 'ok',
      text: isHi
        ? `शिक्षक "${trimmed}" (${finalCode}) जोड़ा गया${
            classesToMap.size > 0 ? ` व ${Array.from(classesToMap).join(', ')} में मैप किया गया` : ''
          }।`
        : `Added "${trimmed}" (${finalCode})${
            classesToMap.size > 0 ? ` and mapped to ${Array.from(classesToMap).join(', ')}` : ''
          }.`,
    });

    setNewTeacherName('');
    setNewTeacherCode('');
    setNewTeacherSubject('');
    setNewTeacherCTClass('');
    setNewTeacherClasses([]);
  };

  const startEditTeacher = (t: TeacherRecord) => {
    setEditingTeacherId(t.id);
    setEditTName(t.name);
    setEditTCode(t.shortCode);
    setEditTSubject(t.primarySubject);
  };

  const saveEditTeacher = (id: string) => {
    const trimmed = editTName.trim();
    if (!trimmed) return;
    const code = (editTCode.trim() || makeShortCode(trimmed)).toUpperCase().slice(0, 5);
    const subj = editTSubject.trim() || 'General';
    setTeachers((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, name: trimmed, shortCode: code, primarySubject: subj } : t
      )
    );
    setEditingTeacherId(null);
    setTeacherStatusMsg({
      type: 'ok',
      text: isHi ? `शिक्षक "${trimmed}" (${code}) अपडेट किया गया।` : `Updated "${trimmed}" (${code}).`,
    });
  };

  const handleDeleteTeacher = (id: string) => {
    if (teachers.length <= 1) return;
    const removed = teachers.find((t) => t.id === id);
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
    setPreferences((prev) => prev.filter((p) => p.teacherId !== id));
    if (selectedTeacherId === id && fallbackId) {
      setSelectedTeacherId(fallbackId);
    }
    if (removed) {
      setTeacherStatusMsg({
        type: 'ok',
        text: isHi ? `शिक्षक "${removed.name}" हटाया गया।` : `Removed "${removed.name}".`,
      });
    }
  };

  const handleImportFromLocalDb = () => {
    if (dbEmployees.length === 0) return;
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
    if (imported[0]) setSelectedTeacherId(imported[0].id);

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
        const primary = matched ?? imported[idx % imported.length];
        const secondary = m.secondaryTeacherId
          ? imported[(idx + 1) % imported.length].id
          : undefined;
        return {
          ...m,
          teacherId: primary.id,
          secondaryTeacherId: secondary,
        };
      })
    );
    setTeacherStatusMsg({
      type: 'ok',
      text: isHi
        ? `लोकल डेटाबेस से ${imported.length} शिक्षक लोड किए गए।`
        : `Loaded ${imported.length} staff members from Local DB.`,
    });
  };

  // Sync Class Teacher assignment for active primary group mode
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
        if (
          syncedClasses.length > 1 &&
          syncedClasses.includes(m.classId) &&
          m.subject === target.subject
        ) {
          return { ...m, ...patch };
        }
        return m;
      });
    });
  };

  const handleAddMapping = () => {
    const subj = newSubjName.trim();
    const tid = newSubjTeacherId || teachers[0]?.id;
    if (!subj || !tid) return;

    const targets = getSyncedPrimaryClasses(effectiveMappingClass, rules.primaryGroupMode);
    const created: ClassSubjectMapping[] = targets.map((cls, idx) => ({
      id: `map-${Date.now()}-${idx}`,
      classId: cls,
      subject: subj,
      teacherId: tid,
      secondaryTeacherId: newSubjSecondTeacherId || undefined,
      secondarySubject: newSubjIsParallel
        ? newSubjSecondName.trim() ||
          (cls.includes('Sci') ? 'Biology' : 'Economics')
        : undefined,
      isParallel: newSubjIsParallel,
      daysLabel: newSubjDays.trim() || '1-6',
      periodsPerDay: newSubjPeriods,
      category: newSubjIsParallel ? 'parallel' : inferSubjectCategory(subj, cls),
      lockedPeriod: null,
    }));

    setMappings((prev) => [...prev, ...created]);
    setNewSubjName('');
    setNewSubjSecondName('');
    setNewSubjSecondTeacherId('');
    setNewSubjIsParallel(false);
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
        if (
          syncedClasses.length > 1 &&
          syncedClasses.includes(m.classId) &&
          m.subject === target.subject
        ) {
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
        classId: prefClassId || undefined,
      },
    ]);
  };

  const handleDeletePreference = (id: string) => {
    setPreferences((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveCellOverride = () => {
    if (!editingCell) return;
    const t1 = teachers.find((t) => t.id === editingCell.teacherId);
    const t2 = editingCell.secondaryTeacherId
      ? teachers.find((t) => t.id === editingCell.secondaryTeacherId)
      : undefined;
    if (!t1) return;

    const newCell: TimetableCell = {
      mappingId: `manual-${editingCell.classId}-${editingCell.pIdx}`,
      subject: editingCell.subject.trim() || 'Subject',
      teacherId: t1.id,
      teacherName: t1.name,
      teacherCode: t1.shortCode,
      secondaryTeacherId: t2?.id,
      secondaryTeacherName: t2?.name,
      secondaryTeacherCode: t2?.shortCode,
      isParallel: editingCell.isParallel && Boolean(t2),
      isClassTeacherSlot: editingCell.pIdx === 0 && classTeachers[editingCell.classId] === t1.id,
      daysLabel: editingCell.daysLabel.trim() || '1-6',
      category: editingCell.isParallel
        ? 'parallel'
        : inferSubjectCategory(editingCell.subject, editingCell.classId),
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

  const handleClearCellOverride = (classId: string, pIdx: number) => {
    const targets = getSyncedPrimaryClasses(classId, rules.primaryGroupMode);
    setManualOverrides((prev) => {
      const next = { ...prev };
      targets.forEach((cls) => {
        delete next[`${cls}::${pIdx}`];
      });
      return next;
    });
    setEditingCell(null);
  };

  const handleResetAll = () => {
    setActiveWings(['1-5', '6-8', '9-12']);
    setTeachers(createInitialTeachers());
    setClassTeachers(createInitialClassTeachers());
    setMappings(createInitialMappings());
    setPreferences([]);
    setRules(DEFAULT_RULE_CONFIG);
    setManualOverrides({});
    setSeed(0);
    setTeacherStatusMsg(null);
  };

  const schoolDisplayRows = useMemo(
    () => getSchoolDisplayRows(result.activeClasses, rules.primaryGroupMode, isHi),
    [result.activeClasses, rules.primaryGroupMode, isHi]
  );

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

  // Build PDF / Print / CSV payload (with School Name + PEEO Name above, NO Rule Tag, NO Pre-Recess!)
  const buildExportPayload = () => {
    const legendNote = `${isHi ? 'शिक्षक कोड' : 'Staff Codes'}: ${teachers
      .map((t) => `${t.shortCode}=${t.name}`)
      .join(' | ')}`;
    const peeoSegment = peeoName.trim()
      ? ` · ${isHi ? 'पीईईओ' : 'PEEO'}: ${peeoName.trim()}`
      : '';

    if (viewMode === 'school') {
      const columns = [
        isHi ? 'कक्षा \\ कालांश' : 'CLASS \\ PERIOD',
        ...Array.from({ length: 8 }, (_, i) => `${i + 1}\n${rules.periodTimings[i] || ''}`),
      ];
      const rows = schoolDisplayRows.map(({ label, classId }) => [
        label,
        ...(result.grid[classId] ?? []).map((cell) =>
          cell ? `${cell.subject}\n${cell.daysLabel}\n${formatCellTeacher(cell)}` : '—'
        ),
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
      const rows = (result.grid[effectiveSelectedClass] ?? []).map((cell, idx) => [
        `P${idx + 1}`,
        rules.periodTimings[idx] ?? '—',
        cell ? cell.subject : 'Free',
        cell ? cell.daysLabel : '—',
        cell
          ? cell.secondaryTeacherName
            ? `${cell.teacherName} (${cell.teacherCode}) / ${cell.secondaryTeacherName} (${cell.secondaryTeacherCode})`
            : `${cell.teacherName} (${cell.teacherCode})`
          : '—',
      ]);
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

    // Teacher-Wise Master Table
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
        ? `शिक्षक-वार समय-सारणी एवं कार्यभार (8 कालांश)${peeoSegment} · सत्र ${session}`
        : `Teacher-Wise Master Schedule (8 Periods)${peeoSegment} · Session ${session}`,
      columns,
      rows,
      notes: [legendNote],
      orientation: 'landscape' as const,
      fileName: `teacher-wise-timetable-${session}.pdf`,
    };
  };

  const buildMetaRows = () => [
    { label: isHi ? 'विद्यालय का नाम' : 'School Name', value: schoolName },
    ...(peeoName.trim() ? [{ label: isHi ? 'पीईईओ (PEEO)' : 'PEEO Name', value: peeoName.trim() }] : []),
    { label: isHi ? 'सत्र' : 'Session', value: session },
    ...(udiseCode.trim() ? [{ label: 'UDISE', value: udiseCode.trim() }] : []),
    ...(blockDistrict.trim() ? [{ label: isHi ? 'ब्लॉक / जिला' : 'Block / District', value: blockDistrict.trim() }] : []),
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

  // Direct Native Print (prints crisp A4 sheet immediately without blank-iframe issues!)
  const handlePrintSheet = () => {
    const payload = buildExportPayload();
    printNativeBilingualPdf(
      {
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
      },
      lang
    );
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

  const filteredMappings = useMemo(
    () => mappings.filter((m) => m.classId === effectiveMappingClass),
    [mappings, effectiveMappingClass]
  );

  const currentMappingWing: SchoolWing =
    ALL_CLASS_META.find((c) => c.id === effectiveMappingClass)?.wing ?? '9-12';

  const cellCategoryStyle = (cell: TimetableCell) => {
    if (cell.isClassTeacherSlot) {
      return 'bg-emerald-50/90 dark:bg-emerald-950/35 border-l-2 border-l-emerald-500';
    }
    if (cell.isParallel) {
      return 'bg-sky-50/90 dark:bg-sky-950/35 border-l-2 border-l-sky-500';
    }
    if (cell.category === 'orf-remedial') {
      return 'bg-amber-50/80 dark:bg-amber-950/30 border-l-2 border-l-amber-500';
    }
    if (cell.category === 'hard') {
      return 'bg-teal-50/60 dark:bg-teal-950/25';
    }
    return '';
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      {/* Top Return Breadcrumb */}
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {isHi ? 'वापस जाएँ' : 'Back to Hub'}
      </button>

      {/* Dark Emerald-to-Navy Header Banner */}
      <div className="desk-banner flex flex-col justify-between gap-4 rounded-2xl px-5 py-5 shadow-sm lg:flex-row lg:items-center lg:px-7">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-[var(--banner-title)] sm:text-xl">
              {isHi
                ? 'राजस्थान विद्यालय 8-कालांश समय-सारणी मेकर'
                : 'Rajasthan School 8-Period Timetable Maker'}
            </h1>
            <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-white">
              PDF + DOCX + PRINT
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--banner-subtitle)] sm:text-sm">
            {isHi
              ? '1. कक्षाध्यापक मैपिंग · 2. विषय-कक्षा-शिक्षक मैपिंग · 3. कालांश वरीयता · 1–5 (1/2-3/4-5), 6–8, 9–10 व 11–12 (कला / विज्ञान)'
              : '1. Class Teacher Mapping · 2. Subject & Class Mapping · 3. Period Preferences · 1–5 (1/2-3/4-5), 6–8, 9–10 & 11–12 (Arts / Science)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            title={isHi ? 'नया कॉम्बिनेशन बनाएँ' : 'Auto Re-Generate'}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{isHi ? 'पुनः बनाएँ' : 'Auto'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            title={isHi ? 'डिफ़ॉल्ट रीसेट' : 'Reset Default Rules'}
            aria-label="Reset Timetable"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export CSV"
            aria-label="Export CSV"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <FileSpreadsheet className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handlePrintSheet}
            title={isHi ? 'सीधा प्रिंट करें (A4)' : 'Direct Print (A4)'}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-300/45 bg-emerald-500/25 px-3 text-xs font-bold text-white hover:bg-emerald-500/35"
          >
            <Printer className="h-4 w-4" />
            <span>{isHi ? 'प्रिंट' : 'Print'}</span>
          </button>
          <button
            type="button"
            disabled={exportingDocx}
            onClick={() => handleExportDocx(viewMode)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-300/40 bg-sky-400/20 px-3.5 text-xs font-bold text-white transition-colors hover:bg-sky-400/30 disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            <span>{isHi ? 'DOCX' : 'DOCX'}</span>
          </button>
          <button
            type="button"
            disabled={exportingDocx}
            onClick={() => handleExportDocx('all')}
            title={isHi ? 'विद्यालय + कक्षा + शिक्षक संपूर्ण DOCX' : 'Download Complete School + Class + Teacher Pack (.docx)'}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/12 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20 disabled:opacity-50"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{isHi ? 'ऑल DOCX' : 'All DOCX'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-4 text-xs font-bold text-slate-950 transition-opacity hover:opacity-90"
          >
            <FileDown className="h-4 w-4" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Featured Snippet Direct Answer Box + 1-Click 2-Teacher Primary / Upper Primary / Full Sr. Sec. Presets */}
      <section
        aria-label={isHi ? 'त्वरित समय-सारणी प्रीसेट' : 'Quick Timetable Presets'}
        className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5"
      >
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          <strong className="text-[var(--text-primary)]">
            {isHi
              ? 'विद्यालय समय-सारणी (कक्षा-वार, शिक्षक-वार व 2-शिक्षक प्राथमिक PDF): '
              : 'Class-Wise, Teacher-Wise & 2-Teacher Primary School Time Table PDF: '}
          </strong>
          {isHi
            ? 'राजस्थान प्राथमिक (1–5), उच्च प्राथमिक (1–8) व उच्च माध्यमिक (1–12) विद्यालयों के लिए बिना क्लैश वाली 8-कालांश समय-सारणी बनाएँ और एक क्लिक में A4 PDF, Word (DOCX) व प्रिंट शीट डाउनलोड करें।'
            : 'Generate clash-free 8-period Rajasthan school timetables for 2-Teacher Primary (Classes 1–5 multigrade I–II & III–V), Upper Primary (1–8), and Senior Secondary (1–12), then download Class-Wise and Teacher-Wise PDF or DOCX instantly.'}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
            {isHi ? '1-क्लिक तैयार टेम्पलेट:' : '1-Click Ready Presets:'}
          </span>
          <button
            type="button"
            onClick={applyTwoTeacherPrimaryPreset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isHi
                ? '2-शिक्षक प्राथमिक विद्यालय (कक्षा 1–5)'
                : '2-Teacher Primary School (Classes 1–5)'}
            </span>
          </button>
          <button
            type="button"
            onClick={applyUpperPrimaryPreset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <span>{isHi ? 'उच्च प्राथमिक (कक्षा 1–8)' : 'Upper Primary (Classes 1–8)'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <span>{isHi ? 'पूर्ण उ.मा.वि. (कक्षा 1–12)' : 'Full Sr. Sec. (Classes 1–12)'}</span>
          </button>
        </div>
      </section>

      {/* School Name, PEEO Name, UDISE, Wings, 11-12 Stream & 1-5 Grouping Controls */}
      <section className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {isHi ? 'विद्यालय का नाम (शीर्षक में प्रदर्शित)' : 'School Name (Header Above Table)'}
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="Govt. Senior Secondary School, ..."
              className="h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm font-bold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {isHi ? 'पीईईओ का नाम (PEEO Header)' : 'PEEO Name (Shown in Header)'}
            </label>
            <input
              type="text"
              value={peeoName}
              onChange={(e) => setPeeoName(e.target.value)}
              placeholder={isHi ? 'पीईईओ का नाम दर्ज करें' : 'Enter PEEO Name'}
              className="h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <div className="md:col-span-1">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {isHi ? 'सत्र' : 'Session'}
            </label>
            <input
              type="text"
              value={session}
              onChange={(e) => setSession(e.target.value)}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              UDISE
            </label>
            <input
              type="text"
              value={udiseCode}
              onChange={(e) => setUdiseCode(e.target.value)}
              placeholder="08..."
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {isHi ? 'ब्लॉक / जिला' : 'Block / District'}
            </label>
            <input
              type="text"
              value={blockDistrict}
              onChange={(e) => setBlockDistrict(e.target.value)}
              placeholder="Block, District"
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        {/* School Wings + 11-12 Stream (Arts / Science / Both) + 1-5 Grouping (1 / 2-3 / 4-5) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {isHi ? 'विद्यालय स्तर:' : 'Wings:'}
            </span>
            {(
              [
                { id: '1-5' as SchoolWing, en: '1–5', hi: '1–5' },
                { id: '6-8' as SchoolWing, en: '6–8', hi: '6–8' },
                { id: '9-12' as SchoolWing, en: '9–12', hi: '9–12' },
              ]
            ).map((w) => {
              const on = activeWings.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggleWing(w.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    on
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  <CheckCircle2 className={`h-3.5 w-3.5 ${on ? 'opacity-100' : 'opacity-35'}`} />
                  {isHi ? w.hi : w.en}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => applyWingPreset(['1-5', '6-8', '9-12'])}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
            >
              {isHi ? 'सभी (1–12)' : 'All (1–12)'}
            </button>
          </div>

          {/* 11-12 Stream Switcher: Arts / Science / Both */}
          {activeWings.includes('9-12') && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[var(--text-secondary)]">
                {isHi ? '11–12 संकाय:' : '11–12 Stream:'}
              </span>
              {(
                [
                  { id: 'arts' as SeniorStream, en: 'Arts', hi: 'कला (Arts)' },
                  { id: 'science' as SeniorStream, en: 'Science', hi: 'विज्ञान (Science)' },
                  { id: 'both' as SeniorStream, en: 'Arts + Science', hi: 'कला + विज्ञान' },
                ]
              ).map((st) => {
                const active = rules.seniorStream === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => applyWingPreset(activeWings, st.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-sky-500'
                    }`}
                  >
                    {isHi ? st.hi : st.en}
                  </button>
                );
              })}
            </div>
          )}

          {/* 1-5 Primary Grouping Mode: 1 / 2-3 / 4-5 | 1-2 & 3-5 | Separate */}
          {activeWings.includes('1-5') && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[var(--text-secondary)]">
                {isHi ? '1–5 समूह:' : '1–5 Group:'}
              </span>
              {(
                [
                  { id: '1_23_45' as PrimaryGroupMode, label: '1 / 2–3 / 4–5' },
                  { id: '12_35' as PrimaryGroupMode, label: '1–2 / 3–5' },
                  { id: 'individual' as PrimaryGroupMode, label: '1,2,3,4,5' },
                ]
              ).map((gm) => {
                const active = rules.primaryGroupMode === gm.id;
                return (
                  <button
                    key={gm.id}
                    type="button"
                    onClick={() =>
                      setRules((prev) => ({ ...prev, primaryGroupMode: gm.id }))
                    }
                    className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] font-bold transition-colors ${
                      active
                        ? 'border-amber-600 bg-amber-500 text-slate-950'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-amber-500'
                    }`}
                  >
                    {gm.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Rule Compliance KPI Strip */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {isHi ? 'प्रथम कालांश कक्षाध्यापक' : 'Class Teacher P1'}
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-mono-tabular text-lg font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {result.stats.classTeacherP1Matched}/{result.stats.classTeacherP1Total}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {isHi ? 'कठिन विषय प्रथम वरीयता' : 'Hard Subjects Early'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--accent-primary)]">
            {result.stats.hardPreRecessPct}%
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {rules.seniorStream === 'science'
              ? isHi
                ? 'Maths / Biology समानांतर'
                : 'Maths / Bio Parallel'
              : isHi
                ? 'समानांतर (Pol/Eco · Math/Bio)'
                : 'Parallel Electives (11–12)'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-sky-600 dark:text-sky-400">
            {result.stats.parallelSynced}{' '}
            <span className="text-xs font-normal text-[var(--text-muted)]">
              {isHi ? 'कालांश' : 'slots'}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {isHi ? 'ORF व Remedial (P7–P8)' : 'ORF & Remedial (P7–P8)'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-amber-600 dark:text-amber-400">
            {result.stats.orfRemedialInLastTwoPct}%
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {isHi ? 'शिक्षक टकराव (Clash)' : 'Teacher Clashes'}
          </p>
          <p
            className={`mt-1 font-mono-tabular text-lg font-bold ${
              result.stats.clashes === 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {result.stats.clashes}
          </p>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 3-COMPONENT CONFIGURATION STUDIO                                  */}
      {/* ================================================================= */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
            {(
              [
                {
                  id: 'class-teacher' as SetupTab,
                  icon: UserCheck,
                  en: '1. Class Teacher Mapping',
                  hi: '1. कक्षाध्यापक मैपिंग',
                },
                {
                  id: 'subject-mapping' as SetupTab,
                  icon: BookOpen,
                  en: '2. Subject & Class Mapping',
                  hi: '2. विषय एवं कक्षा मैपिंग',
                },
                {
                  id: 'preferences' as SetupTab,
                  icon: SlidersHorizontal,
                  en: '3. Period Preferences',
                  hi: '3. कालांश वरीयता व नियम',
                },
              ]
            ).map((tab) => {
              const Icon = tab.icon;
              const active = setupTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSetupTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{isHi ? tab.hi : tab.en}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleImportFromLocalDb}
            disabled={dbEmployees.length === 0}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-45 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <Database className="h-3.5 w-3.5" />
            <span>
              {isHi
                ? `लोकल डेटाबेस से स्टाफ लोड (${dbEmployees.length})`
                : `Load Staff from DB (${dbEmployees.length})`}
            </span>
          </button>
        </div>

        {/* TAB 1: CLASS TEACHER MAPPING + IMPROVED ADD / EDIT / DELETE TEACHER */}
        {setupTab === 'class-teacher' && (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Add, Edit & Delete Teachers */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:col-span-5">
              <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                {isHi
                  ? `शिक्षक जोड़ें / एडिट / हटाएँ (${teachers.length})`
                  : `Add / Edit / Delete Teachers (${teachers.length})`}
              </h2>

              <form onSubmit={handleAddTeacherSubmit} className="mt-3 space-y-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    value={newTeacherName}
                    onChange={(e) => {
                      setNewTeacherName(e.target.value);
                      if (teacherStatusMsg?.type === 'err') setTeacherStatusMsg(null);
                    }}
                    placeholder={isHi ? 'शिक्षक का नाम * (जैसे Sh. Ramesh)' : 'Teacher Name * (e.g. Sh. Ramesh)'}
                    className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:col-span-6"
                  />
                  <input
                    type="text"
                    value={newTeacherCode}
                    onChange={(e) => setNewTeacherCode(e.target.value.toUpperCase())}
                    placeholder={newTeacherName ? makeShortCode(newTeacherName) : 'Code'}
                    maxLength={5}
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs uppercase text-[var(--text-primary)] sm:col-span-3"
                  />
                  <input
                    type="text"
                    value={newTeacherSubject}
                    onChange={(e) => setNewTeacherSubject(e.target.value)}
                    placeholder={isHi ? 'विषय (Maths/Phy)' : 'Subject (Maths/Phy)'}
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] sm:col-span-3"
                  />
                </div>

                {/* Optional Immediate Class Teacher & Class Assignment right when adding! */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <select
                    value={newTeacherCTClass}
                    onChange={(e) => setNewTeacherCTClass(e.target.value)}
                    aria-label="Class Teacher Of"
                    className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)] sm:col-span-5"
                  >
                    <option value="">
                      {isHi ? 'कक्षाध्यापक (वैकल्पिक)' : 'Class Teacher (Optional)'}
                    </option>
                    {result.activeClasses.map((cls) => (
                      <option key={cls} value={cls}>
                        CT: {cls}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap items-center gap-1 sm:col-span-7">
                    <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                      {isHi ? 'कक्षाएँ:' : 'Map Classes:'}
                    </span>
                    {result.activeClasses.map((cls) => {
                      const picked = newTeacherClasses.includes(cls);
                      return (
                        <button
                          key={cls}
                          type="button"
                          onClick={() =>
                            setNewTeacherClasses((prev) =>
                              prev.includes(cls)
                                ? prev.filter((c) => c !== cls)
                                : [...prev, cls]
                            )
                          }
                          className={`rounded border px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold transition-colors ${
                            picked
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {cls}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isHi ? 'नया शिक्षक जोड़ें' : 'Add Teacher'}</span>
                </button>
              </form>

              {teacherStatusMsg && (
                <div
                  className={`mt-2.5 flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    teacherStatusMsg.type === 'ok'
                      ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                  }`}
                >
                  <span>{teacherStatusMsg.text}</span>
                  <button
                    type="button"
                    onClick={() => setTeacherStatusMsg(null)}
                    aria-label="Dismiss"
                    className="opacity-70 hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Active Teachers List with Inline Edit & Delete */}
              <div className="mt-3 max-h-[290px] space-y-1.5 overflow-y-auto pr-1">
                {teachers.map((t) => {
                  const isEditing = editingTeacherId === t.id;
                  if (isEditing) {
                    return (
                      <div
                        key={t.id}
                        className="space-y-1.5 rounded-lg border border-[var(--accent-primary)] bg-[var(--bg-surface)] p-2.5 text-xs"
                      >
                        <div className="grid grid-cols-12 gap-1.5">
                          <input
                            type="text"
                            value={editTName}
                            onChange={(e) => setEditTName(e.target.value)}
                            className="col-span-6 h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                          />
                          <input
                            type="text"
                            value={editTCode}
                            onChange={(e) => setEditTCode(e.target.value.toUpperCase())}
                            maxLength={5}
                            className="col-span-2 h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 font-mono-tabular text-xs uppercase"
                          />
                          <input
                            type="text"
                            value={editTSubject}
                            onChange={(e) => setEditTSubject(e.target.value)}
                            className="col-span-4 h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                          />
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingTeacherId(null)}
                            className="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px]"
                          >
                            {isHi ? 'रद्द' : 'Cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEditTeacher(t.id)}
                            className="inline-flex items-center gap-1 rounded bg-[var(--accent-primary)] px-2.5 py-0.5 text-[11px] font-bold text-white dark:text-slate-950"
                          >
                            <Check className="h-3 w-3" />
                            {isHi ? 'सेव' : 'Save'}
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="mr-2 inline-block rounded bg-[var(--accent-primary-soft)] px-1.5 py-0.5 font-mono-tabular text-[11px] font-bold text-[var(--accent-primary)]">
                          {t.shortCode}
                        </span>
                        <span className="font-semibold text-[var(--text-primary)]">{t.name}</span>
                        <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">
                          · {t.primarySubject}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEditTeacher(t)}
                          title={isHi ? 'एडिट करें' : 'Edit Teacher'}
                          aria-label={`Edit ${t.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-primary)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTeacher(t.id)}
                          disabled={teachers.length <= 1}
                          title={isHi ? 'शिक्षक हटाएँ' : 'Delete Teacher'}
                          aria-label={`Delete ${t.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600 disabled:opacity-35 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Class Teacher Mapping Grid (Period 1 Lock) */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                  {isHi
                    ? 'कक्षाध्यापक मैपिंग — प्रत्येक कक्षा का प्रथम कालांश (P1)'
                    : 'Class Teacher Mapping — Guaranteed Period 1 (First Lecture)'}
                </h2>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {isHi ? 'P1 स्वतः लॉक' : 'Auto P1 Lock'}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {result.activeClasses.map((cls) => {
                  const synced = getSyncedPrimaryClasses(cls, rules.primaryGroupMode);
                  const syncBadge =
                    synced.length > 1
                      ? `${synced[0]}–${synced[synced.length - 1]}`
                      : null;
                  return (
                    <div
                      key={cls}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[var(--text-primary)]">
                          {isHi ? `कक्षा ${cls}` : `Class ${cls}`}
                        </span>
                        {syncBadge && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                            {syncBadge} {isHi ? 'समान' : 'Same'}
                          </span>
                        )}
                      </div>
                      <select
                        value={classTeachers[cls] || ''}
                        onChange={(e) => handleSetClassTeacher(cls, e.target.value)}
                        aria-label={`Class Teacher for ${cls}`}
                        className="mt-2 h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-medium text-[var(--text-primary)]"
                      >
                        <option value="">{isHi ? '— चुनें —' : '— Select —'}</option>
                        {teachers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.shortCode} · {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SUBJECT AND CLASS MAPPING WITH TEACHER */}
        {setupTab === 'subject-mapping' && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {result.activeClasses.map((cls) => {
                  const active = cls === effectiveMappingClass;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setMappingClassFilter(cls)}
                      className={`rounded-lg border px-3 py-1.5 font-mono-tabular text-xs font-bold transition-colors ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      {cls}
                    </button>
                  );
                })}
              </div>

              <div className="text-xs font-medium text-[var(--text-muted)]">
                {['XI', 'XII'].includes(effectiveMappingClass) && (
                  <span className="rounded-md bg-sky-50 px-2.5 py-1 font-semibold text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                    {isHi
                      ? 'कला संकाय: राजनीति विज्ञान / अर्थशास्त्र समानांतर + अंतिम कालांश वैकल्पिक (1/सप्ताह)'
                      : 'Arts Stream: Political Science / Economics Parallel + Optional P8 (1/wk)'}
                  </span>
                )}
                {['XI-Sci', 'XII-Sci'].includes(effectiveMappingClass) && (
                  <span className="rounded-md bg-sky-50 px-2.5 py-1 font-semibold text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                    {isHi
                      ? 'विज्ञान संकाय: Physics, Chemistry + Maths / Biology समानांतर + अंतिम कालांश वैकल्पिक'
                      : 'Science Stream: Physics, Chemistry + Maths / Biology Parallel + Optional P8'}
                  </span>
                )}
                {['IX', 'X'].includes(effectiveMappingClass) && (
                  <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    {isHi
                      ? 'कक्षा 9–10 अंतिम कालांश (P8): Computer / Physical Education / Library'
                      : 'Class 9–10 Last Period (P8): Computer / Physical Education / Library'}
                  </span>
                )}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
              <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <th className="border-b border-[var(--border-subtle)] px-3 py-2.5">
                      {isHi ? 'विषय' : 'Subject'}
                    </th>
                    <th className="border-b border-[var(--border-subtle)] px-3 py-2.5">
                      {isHi ? 'प्रमुख शिक्षक' : 'Primary Teacher'}
                    </th>
                    <th className="border-b border-[var(--border-subtle)] px-3 py-2.5">
                      {isHi ? 'समानांतर / द्वितीय शिक्षक' : 'Parallel / 2nd Teacher'}
                    </th>
                    <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5">
                      {isHi ? 'दिवस' : 'Days'}
                    </th>
                    <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-center">
                      {isHi ? 'कालांश/दिन' : 'Per Day'}
                    </th>
                    <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5">
                      {isHi ? 'वरीयता' : 'Priority'}
                    </th>
                    <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5">
                      {isHi ? 'लॉक कालांश' : 'Lock Slot'}
                    </th>
                    <th className="border-b border-[var(--border-subtle)] px-2.5 py-2.5 text-right">
                      {isHi ? 'हटाएँ' : 'Del'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {filteredMappings.map((m) => (
                    <tr key={m.id} className="hover:bg-[var(--bg-subtle)]/35">
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={m.subject}
                          onChange={(e) => handleUpdateMapping(m.id, { subject: e.target.value })}
                          className="h-8 w-full min-w-[140px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold text-[var(--text-primary)]"
                        />
                        {m.isParallel && (
                          <div className="mt-1 flex items-center gap-1">
                            <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                              Parallel /
                            </span>
                            <input
                              type="text"
                              value={m.secondarySubject || ''}
                              onChange={(e) =>
                                handleUpdateMapping(m.id, { secondarySubject: e.target.value })
                              }
                              placeholder={effectiveMappingClass.includes('Sci') ? 'Biology' : 'Economics'}
                              className="h-6 flex-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-[11px]"
                            />
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={m.teacherId}
                          onChange={(e) => handleUpdateMapping(m.id, { teacherId: e.target.value })}
                          className="h-8 w-full min-w-[155px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                        >
                          {teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.shortCode} · {t.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={m.secondaryTeacherId || ''}
                          onChange={(e) =>
                            handleUpdateMapping(m.id, {
                              secondaryTeacherId: e.target.value || undefined,
                            })
                          }
                          className="h-8 w-full min-w-[140px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                        >
                          <option value="">— None —</option>
                          {teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.shortCode} · {t.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2.5 py-2">
                        <input
                          type="text"
                          value={m.daysLabel}
                          onChange={(e) => handleUpdateMapping(m.id, { daysLabel: e.target.value })}
                          className="h-8 w-24 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                        />
                      </td>
                      <td className="px-2.5 py-2 text-center">
                        <select
                          value={m.periodsPerDay}
                          onChange={(e) =>
                            handleUpdateMapping(m.id, { periodsPerDay: Number(e.target.value) })
                          }
                          className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                        >
                          <option value={1}>1</option>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                        </select>
                      </td>
                      <td className="px-2.5 py-2">
                        <select
                          value={m.category}
                          onChange={(e) => {
                            const cat = e.target.value as SubjectCategory;
                            handleUpdateMapping(m.id, {
                              category: cat,
                              isParallel: cat === 'parallel',
                              secondarySubject:
                                cat === 'parallel'
                                  ? m.secondarySubject ||
                                    (effectiveMappingClass.includes('Sci') ? 'Biology' : 'Economics')
                                  : m.secondarySubject,
                            });
                          }}
                          className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                        >
                          <option value="hard">Hard (First)</option>
                          <option value="parallel">Parallel (11–12)</option>
                          <option value="orf-remedial">ORF / Remedial (P7–P8)</option>
                          <option value="medium">Medium</option>
                          <option value="light">Light / Last Period</option>
                        </select>
                      </td>
                      <td className="px-2.5 py-2">
                        <select
                          value={m.lockedPeriod ?? ''}
                          onChange={(e) =>
                            handleUpdateMapping(m.id, {
                              lockedPeriod: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                          className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                        >
                          <option value="">Auto</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                            <option key={p} value={p}>
                              P{p}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2.5 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteMapping(m.id)}
                          aria-label={`Delete ${m.subject}`}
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

            {/* Quick Add Subject Row */}
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3.5">
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[var(--text-secondary)]">
                  {isHi
                    ? `कक्षा ${effectiveMappingClass} में नया विषय जोड़ें:`
                    : `Add Subject to Class ${effectiveMappingClass}:`}
                </span>
                {QUICK_SUBJECT_PRESETS[currentMappingWing].map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => {
                      setNewSubjName(subj);
                      if (subj === 'Political Science' && ['XI', 'XII'].includes(effectiveMappingClass)) {
                        setNewSubjIsParallel(true);
                        setNewSubjSecondName('Economics');
                      } else if (subj === 'Maths' && ['XI-Sci', 'XII-Sci'].includes(effectiveMappingClass)) {
                        setNewSubjIsParallel(true);
                        setNewSubjSecondName('Biology');
                      }
                    }}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    + {subj}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  placeholder={isHi ? 'विषय का नाम' : 'Subject Name'}
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs sm:col-span-3"
                />
                <select
                  value={newSubjTeacherId || teachers[0]?.id || ''}
                  onChange={(e) => setNewSubjTeacherId(e.target.value)}
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs sm:col-span-3"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.shortCode} · {t.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newSubjDays}
                  onChange={(e) => setNewSubjDays(e.target.value)}
                  placeholder="1-6"
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs sm:col-span-1"
                />
                <select
                  value={newSubjPeriods}
                  onChange={(e) => setNewSubjPeriods(Number(e.target.value))}
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs sm:col-span-1"
                >
                  <option value={1}>1x</option>
                  <option value={2}>2x</option>
                </select>
                <label className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={newSubjIsParallel}
                    onChange={(e) => setNewSubjIsParallel(e.target.checked)}
                  />
                  <span>{isHi ? 'समानांतर' : 'Parallel'}</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddMapping}
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950 sm:col-span-2"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isHi ? 'जोड़ें' : 'Add'}</span>
                </button>
              </div>
              {newSubjIsParallel && (
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={newSubjSecondName}
                    onChange={(e) => setNewSubjSecondName(e.target.value)}
                    placeholder={
                      effectiveMappingClass.includes('Sci')
                        ? 'Parallel Subject (e.g. Biology)'
                        : 'Parallel Subject (e.g. Economics)'
                    }
                    className="h-8 rounded-lg border border-sky-300 bg-[var(--bg-surface)] px-2.5 text-xs"
                  />
                  <select
                    value={newSubjSecondTeacherId}
                    onChange={(e) => setNewSubjSecondTeacherId(e.target.value)}
                    className="h-8 rounded-lg border border-sky-300 bg-[var(--bg-surface)] px-2 text-xs"
                  >
                    <option value="">
                      {isHi ? 'द्वितीय समानांतर शिक्षक चुनें' : 'Select 2nd Parallel Teacher'}
                    </option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.shortCode} · {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PERIOD PREFERENCES & RAJASTHAN RULES */}
        {setupTab === 'preferences' && (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:col-span-6">
              <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                {isHi ? 'राजस्थान राजकीय समय-सारणी नियम (8 कालांश)' : 'Rajasthan Govt 8-Period Rules'}
              </h2>
              <div className="mt-3 space-y-2.5 text-xs">
                {(
                  [
                    {
                      key: 'classTeacherFirstPeriod' as const,
                      en: 'First Lecture (Period 1) = Class Teacher',
                      hi: 'प्रथम कालांश (P1) = कक्षाध्यापक अनिवार्य',
                    },
                    {
                      key: 'hardSubjectsFirst' as const,
                      en: 'Hard Subjects First (English, Maths, Science / Physics, Chemistry)',
                      hi: 'कठिन विषय प्रथम वरीयता (अंग्रेज़ी, गणित, विज्ञान / भौतिकी, रसायन)',
                    },
                    {
                      key: 'parallelElectives11to12' as const,
                      en: 'Class 11–12 Parallel Electives (Pol.Sci / Eco in Arts · Maths / Bio in Science)',
                      hi: 'कक्षा 11–12 समानांतर विषय (कला: राजनीति/अर्थशास्त्र · विज्ञान: गणित/जीवविज्ञान)',
                    },
                    {
                      key: 'optionalLastPeriod9to12' as const,
                      en: 'Class 9–12 Last Period (P8): Computer / Phy.Edu / Library (Optional 1/wk for 11–12)',
                      hi: 'कक्षा 9–12 अंतिम कालांश (P8): Computer / Phy.Edu / Library (11–12 हेतु वैकल्पिक 1/सप्ताह)',
                    },
                    {
                      key: 'orfRemedialLastTwo' as const,
                      en: 'Class 1–5 & 6–8: Last 2 Periods (P7–P8) for ORF (Hindi/Eng) & Remedial',
                      hi: 'कक्षा 1–5 व 6–8: अंतिम 2 कालांश (P7–P8) ORF व Remedial हेतु',
                    },
                  ]
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5"
                  >
                    <span className="font-semibold text-[var(--text-primary)]">
                      {isHi ? item.hi : item.en}
                    </span>
                    <input
                      type="checkbox"
                      checked={rules[item.key]}
                      onChange={(e) =>
                        setRules((prev) => ({ ...prev, [item.key]: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[var(--accent-primary)]"
                    />
                  </label>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {isHi ? 'शिविरा समय प्रीसेट:' : 'Shivira Timing Preset:'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setRules((prev) => ({ ...prev, periodTimings: [...DEFAULT_PERIOD_TIMINGS] }))
                      }
                      className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--accent-primary)]"
                    >
                      {isHi ? 'ग्रीष्म 7:45' : 'Summer 7:45'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRules((prev) => ({ ...prev, periodTimings: [...WINTER_TIMINGS] }))
                      }
                      className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--accent-primary)]"
                    >
                      {isHi ? 'शीत 10:00' : 'Winter 10:00'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                  {isHi ? 'शिक्षक कालांश वरीयता जोड़ें' : 'Custom Teacher Period Preferences'}
                </h2>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <select
                    value={prefTeacherId || teachers[0]?.id || ''}
                    onChange={(e) => setPrefTeacherId(e.target.value)}
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs sm:col-span-4"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.shortCode} · {t.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={prefMode}
                    onChange={(e) =>
                      setPrefMode(e.target.value as PeriodPreferenceRule['mode'])
                    }
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs sm:col-span-4"
                  >
                    <option value="prefer-morning">Prefer Morning (P1–P4)</option>
                    <option value="prefer-afternoon">Prefer Afternoon (P5–P8)</option>
                    <option value="lock-period">Prefer Specific Period</option>
                    <option value="avoid-period">Avoid Period (Free)</option>
                  </select>
                  {(prefMode === 'avoid-period' || prefMode === 'lock-period') && (
                    <select
                      value={prefPeriod}
                      onChange={(e) => setPrefPeriod(Number(e.target.value))}
                      className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs sm:col-span-2"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                        <option key={p} value={p}>
                          P{p}
                        </option>
                      ))}
                    </select>
                  )}
                  <select
                    value={prefClassId}
                    onChange={(e) => setPrefClassId(e.target.value)}
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs sm:col-span-2"
                  >
                    <option value="">All Cls</option>
                    {result.activeClasses.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAddPreference}
                  className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isHi ? 'वरीयता जोड़ें' : 'Add Preference Rule'}</span>
                </button>

                {preferences.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {preferences.map((p) => {
                      const tr = teachers.find((t) => t.id === p.teacherId);
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
                        >
                          <span>
                            <strong className="text-[var(--accent-primary)]">
                              {tr?.shortCode} ({tr?.name})
                            </strong>{' '}
                            → {p.mode.replace('-', ' ')}
                            {p.period ? ` P${p.period}` : ''}
                            {p.classId ? ` [${p.classId}]` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeletePreference(p.id)}
                            className="text-[var(--text-muted)] hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                  {isHi ? '8 कालांश समय-सारणी समय (एडिटेबल)' : '8 Period Timings (Editable)'}
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {rules.periodTimings.map((timeStr, idx) => (
                    <div key={idx}>
                      <label className="block font-mono-tabular text-[10px] font-bold text-[var(--text-muted)]">
                        P{idx + 1}
                      </label>
                      <input
                        type="text"
                        value={timeStr}
                        onChange={(e) => {
                          const next = [...rules.periodTimings];
                          next[idx] = e.target.value;
                          setRules((prev) => ({ ...prev, periodTimings: next }));
                        }}
                        className="mt-0.5 h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* GENERATED TIMETABLE OUTPUT (SCHOOL-WISE / CLASS-WISE / TEACHER)   */}
      {/* ================================================================= */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
            {(
              [
                { id: 'school' as OutputViewMode, icon: Building2, en: 'School-Wise (All)', hi: 'विद्यालय वार (सभी)' },
                { id: 'class' as OutputViewMode, icon: GraduationCap, en: 'Class-Wise', hi: 'कक्षा वार' },
                { id: 'teacher' as OutputViewMode, icon: Users, en: 'Teacher-Wise', hi: 'शिक्षक वार' },
              ]
            ).map((tab) => {
              const Icon = tab.icon;
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{isHi ? tab.hi : tab.en}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewMode === 'school' && (
              <button
                type="button"
                onClick={() => setShowShortCodes((v) => !v)}
                className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
              >
                {showShortCodes
                  ? isHi
                    ? 'कोड: SK / DK'
                    : 'Show: Short Codes'
                  : isHi
                    ? 'पूरा नाम'
                    : 'Show: Full Names'}
              </button>
            )}

            {viewMode === 'class' && (
              <select
                value={effectiveSelectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                aria-label="Select Class"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)]"
              >
                {result.activeClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {isHi ? `कक्षा ${cls}` : `Class ${cls}`}
                  </option>
                ))}
              </select>
            )}

            {viewMode === 'teacher' && (
              <select
                value={activeTeacher?.id || ''}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                aria-label="Select Teacher"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)]"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.shortCode} · {t.name} ({t.primarySubject})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* OFFICIAL SCHOOL NAME + PEEO NAME HEADER ABOVE TIMETABLE */}
        <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3.5 text-center">
          <h2 className="text-base font-extrabold uppercase tracking-wide text-[var(--text-primary)] sm:text-lg">
            {schoolName}
          </h2>
          {peeoName.trim() && (
            <p className="mt-0.5 text-xs font-bold text-[var(--accent-primary)]">
              {isHi ? 'पीईईओ (PEEO): ' : 'PEEO: '}
              {peeoName}
            </p>
          )}
          <p className="mt-0.5 text-xs font-semibold text-[var(--text-secondary)]">
            {viewMode === 'school'
              ? isHi
                ? `विद्यालय मास्टर समय-सारणी (8 कालांश) · सत्र ${session}`
                : `SCHOOL MASTER TIME TABLE (8 PERIODS) · SESSION ${session}`
              : viewMode === 'class'
                ? isHi
                  ? `कक्षा-वार समय-सारणी — कक्षा ${effectiveSelectedClass} · सत्र ${session}`
                  : `CLASS-WISE TIME TABLE — CLASS ${effectiveSelectedClass} · SESSION ${session}`
                : isHi
                  ? `शिक्षक-वार समय-सारणी एवं कार्यभार · सत्र ${session}`
                  : `TEACHER-WISE TIME TABLE & WORKLOAD · SESSION ${session}`}
          </p>
          {(udiseCode || blockDistrict) && (
            <p className="mt-0.5 font-mono-tabular text-[11px] text-[var(--text-muted)]">
              {[udiseCode ? `UDISE: ${udiseCode}` : '', blockDistrict].filter(Boolean).join('  |  ')}
            </p>
          )}
        </div>

        {/* 1. SCHOOL-WISE MASTER TABLE (No Pre-Recess labels, clean 1..8 periods) */}
        {viewMode === 'school' && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                  {isHi ? 'कक्षाध्यापक (P1)' : 'Class Teacher (P1)'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-teal-500" />
                  {isHi ? 'कठिन विषय' : 'Hard Subject'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
                  {isHi ? 'समानांतर (11–12)' : 'Parallel (11–12)'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                  {isHi ? 'ORF / Remedial (P7–P8)' : 'ORF / Remedial (P7–P8)'}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)]">
                <Edit3 className="h-3 w-3" />
                {isHi ? 'किसी भी सेल पर क्लिक कर एडिट करें' : 'Click any cell to edit manually'}
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--border-strong)]">
              <table className="w-full min-w-[920px] border-collapse text-center text-xs">
                <thead>
                  <tr className="bg-[#0b453c] text-white">
                    <th className="w-24 border border-white/20 px-2.5 py-3 text-xs font-bold">
                      {isHi ? 'कक्षा \\ कालांश' : 'CLASS \\ PERIOD'}
                    </th>
                    {Array.from({ length: 8 }, (_, idx) => (
                      <th
                        key={idx}
                        className="border border-white/20 px-2 py-2.5 font-mono-tabular"
                      >
                        <div className="text-sm font-extrabold">{idx + 1}</div>
                        <div className="text-[10px] font-normal text-emerald-100/90">
                          {rules.periodTimings[idx]}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {schoolDisplayRows.map(({ label, classId, badge }) => (
                    <tr key={label} className="hover:bg-[var(--bg-subtle)]/30">
                      <td className="border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-2.5 py-2.5 font-mono-tabular text-sm font-extrabold text-[var(--text-primary)] whitespace-nowrap">
                        {label}
                        {badge && (
                          <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                            {badge}
                          </span>
                        )}
                      </td>
                      {(result.grid[classId] ?? []).map((cell, pIdx) => (
                        <td
                          key={pIdx}
                          onClick={() =>
                            setEditingCell({
                              classId,
                              pIdx,
                              subject: cell?.subject ?? '',
                              daysLabel: cell?.daysLabel ?? '1-6',
                              teacherId: cell?.teacherId ?? teachers[0]?.id ?? '',
                              secondaryTeacherId: cell?.secondaryTeacherId ?? '',
                              isParallel: Boolean(cell?.isParallel),
                            })
                          }
                          title={
                            cell
                              ? `${cell.subject} (${cell.daysLabel}) — ${cell.teacherName}${
                                  cell.secondaryTeacherName ? ` / ${cell.secondaryTeacherName}` : ''
                                } (Click to edit)`
                              : 'Click to assign period'
                          }
                          className={`cursor-pointer border border-[var(--border-subtle)] px-2 py-2 align-middle transition-colors hover:ring-2 hover:ring-inset hover:ring-[var(--accent-primary)] ${
                            cell ? cellCategoryStyle(cell) : ''
                          }`}
                        >
                          {cell ? (
                            <div className="space-y-0.5 leading-tight">
                              <p className="text-[11px] font-bold text-[var(--text-primary)]">
                                {cell.subject}
                              </p>
                              <p className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                                {cell.daysLabel}
                              </p>
                              <p className="font-mono-tabular text-[11px] font-extrabold text-[var(--accent-primary)]">
                                {formatCellTeacher(cell)}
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

            {/* Staff Short Code Legend */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                {isHi ? 'शिक्षक संक्षिप्त कोड सूची (Legend)' : 'Teacher Short-Code Legend'}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-primary)]">
                {teachers.map((t) => (
                  <span key={t.id}>
                    <strong className="font-mono-tabular text-[var(--accent-primary)]">
                      {t.shortCode}
                    </strong>{' '}
                    = {t.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. CLASS-WISE VIEW (Clean — Rule Tag & Pre-Recess Removed!) */}
        {viewMode === 'class' && (
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#0b453c] text-white">
                  <th className="border border-white/15 px-3 py-2.5">{isHi ? 'कालांश' : 'Period'}</th>
                  <th className="border border-white/15 px-3 py-2.5">{isHi ? 'समय' : 'Timing'}</th>
                  <th className="border border-white/15 px-3 py-2.5">{isHi ? 'विषय' : 'Subject'}</th>
                  <th className="border border-white/15 px-3 py-2.5">{isHi ? 'दिवस' : 'Days'}</th>
                  <th className="border border-white/15 px-3 py-2.5">{isHi ? 'शिक्षक' : 'Teacher'}</th>
                </tr>
              </thead>
              <tbody>
                {(result.grid[effectiveSelectedClass] ?? []).map((cell, idx) => (
                  <tr key={idx} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-mono-tabular font-bold">
                      P{idx + 1}
                    </td>
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-mono-tabular text-[var(--text-muted)]">
                      {rules.periodTimings[idx] ?? '—'}
                    </td>
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-bold text-[var(--text-primary)]">
                      {cell ? cell.subject : 'Free / Library'}
                    </td>
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-mono-tabular text-[var(--text-muted)]">
                      {cell ? cell.daysLabel : '—'}
                    </td>
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 text-[var(--text-primary)]">
                      {cell
                        ? cell.secondaryTeacherName
                          ? `${cell.teacherName} (${cell.teacherCode}) / ${cell.secondaryTeacherName} (${cell.secondaryTeacherCode})`
                          : `${cell.teacherName} (${cell.teacherCode})`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. TEACHER-WISE VIEW */}
        {viewMode === 'teacher' && (
          <div className="mt-4 space-y-5">
            {activeTeacher && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    <span className="mr-2 rounded bg-[var(--accent-primary)] px-2 py-0.5 font-mono-tabular text-xs text-white dark:text-slate-950">
                      {activeTeacher.shortCode}
                    </span>
                    {activeTeacher.name} · {activeTeacher.primarySubject}
                  </p>
                  <span className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
                    {isHi ? 'कुल कालांश:' : 'Load:'}{' '}
                    {(result.teacherSchedule[activeTeacher.id] ?? []).filter(Boolean).length}/8
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                  {(result.teacherSchedule[activeTeacher.id] ?? []).map((slot, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg border p-2.5 text-center text-xs ${
                        slot
                          ? slot.isClassTeacherSlot
                            ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                          : 'border-dashed border-[var(--border-subtle)] opacity-65'
                      }`}
                    >
                      <p className="font-mono-tabular text-[11px] font-bold text-[var(--text-muted)]">
                        P{idx + 1}
                      </p>
                      <p className="mt-1 font-mono-tabular text-sm font-extrabold text-[var(--text-primary)]">
                        {slot ? slot.classId : 'Free'}
                      </p>
                      {slot && (
                        <p className="mt-0.5 truncate text-[10px] font-semibold text-[var(--accent-primary)]">
                          {slot.subject}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
              <table className="w-full min-w-[840px] border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#0b453c] text-white">
                    <th className="border border-white/15 px-3 py-2.5">
                      {isHi ? 'शिक्षक (कोड)' : 'Teacher (Code)'}
                    </th>
                    {Array.from({ length: 8 }, (_, idx) => (
                      <th
                        key={idx}
                        className="border border-white/15 px-2 py-2.5 text-center font-mono-tabular"
                      >
                        P{idx + 1}
                      </th>
                    ))}
                    <th className="border border-white/15 px-2.5 py-2.5 text-center">
                      {isHi ? 'भार' : 'Load'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t) => {
                    const row = result.teacherSchedule[t.id] ?? [];
                    const load = row.filter(Boolean).length;
                    return (
                      <tr key={t.id} className="hover:bg-[var(--bg-subtle)]/40">
                        <td className="border border-[var(--border-subtle)] px-3 py-2">
                          <span className="mr-1.5 font-mono-tabular font-bold text-[var(--accent-primary)]">
                            {t.shortCode}
                          </span>
                          <span className="font-semibold text-[var(--text-primary)]">{t.name}</span>
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            {t.primarySubject}
                          </span>
                        </td>
                        {row.map((slot, idx) => (
                          <td
                            key={idx}
                            className={`border border-[var(--border-subtle)] px-2 py-2 text-center text-[11px] ${
                              slot?.isClassTeacherSlot ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : ''
                            }`}
                          >
                            {slot ? (
                              <>
                                <span className="block font-mono-tabular font-extrabold text-[var(--text-primary)]">
                                  {slot.classId}
                                </span>
                                <span className="block truncate text-[10px] text-[var(--accent-primary)]">
                                  {slot.subject}
                                </span>
                              </>
                            ) : (
                              <span className="text-[var(--text-muted)]">Free</span>
                            )}
                          </td>
                        ))}
                        <td className="border border-[var(--border-subtle)] px-2.5 py-2 text-center font-mono-tabular font-bold text-[var(--accent-primary)]">
                          {load}/8
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {result.unplaced.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="flex items-center gap-1.5 font-bold">
              <Sparkles className="h-4 w-4" />
              {isHi
                ? `${result.unplaced.length} कालांश शिक्षक की व्यस्तता के कारण समायोजित नहीं हो सके — कृपया अतिरिक्त शिक्षक मैप करें या Auto बटन दबाएँ:`
                : `${result.unplaced.length} slot(s) could not be placed because the assigned teacher has no free period left — map another teacher or click Auto:`}
            </p>
            <p className="mt-1">
              {result.unplaced.map((u) => `${u.classId}: ${u.subject} (${u.teacherName})`).join(' · ')}
            </p>
          </div>
        )}
      </section>

      {/* Inline Cell Quick-Edit Modal */}
      {editingCell && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {isHi
                  ? `कालांश एडिट करें — कक्षा ${editingCell.classId} · P${editingCell.pIdx + 1}`
                  : `Edit Cell — Class ${editingCell.classId} · Period ${editingCell.pIdx + 1}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'विषय' : 'Subject'}
                </label>
                <input
                  type="text"
                  value={editingCell.subject}
                  onChange={(e) => setEditingCell({ ...editingCell, subject: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'दिवस (जैसे 1-6)' : 'Days (e.g. 1-6)'}
                  </label>
                  <input
                    type="text"
                    value={editingCell.daysLabel}
                    onChange={(e) => setEditingCell({ ...editingCell, daysLabel: e.target.value })}
                    className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={editingCell.isParallel}
                      onChange={(e) =>
                        setEditingCell({ ...editingCell, isParallel: e.target.checked })
                      }
                    />
                    <span>{isHi ? 'समानांतर विषय' : 'Parallel Subject'}</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'प्रमुख शिक्षक' : 'Primary Teacher'}
                </label>
                <select
                  value={editingCell.teacherId}
                  onChange={(e) => setEditingCell({ ...editingCell, teacherId: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.shortCode} · {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'द्वितीय शिक्षक (वैकल्पिक / समानांतर)' : 'Secondary Teacher (Optional / Parallel)'}
                </label>
                <select
                  value={editingCell.secondaryTeacherId}
                  onChange={(e) =>
                    setEditingCell({ ...editingCell, secondaryTeacherId: e.target.value })
                  }
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5"
                >
                  <option value="">— None —</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.shortCode} · {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleClearCellOverride(editingCell.classId, editingCell.pIdx)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-rose-600"
              >
                {isHi ? 'ऑटो रीसेट' : 'Reset Auto'}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCell(null)}
                  className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveCellOverride}
                  className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white dark:text-slate-950"
                >
                  {isHi ? 'सेव करें' : 'Save Cell'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bilingual Exam Seating Plan vs Sitting Plan Meaning (Hindi & English) + Cluster 4/5 Internal Links */}
      <section
        aria-label={isHi ? 'परीक्षा बैठक व्यवस्था व संबंधित टूल्स' : 'Exam Seating Plan vs Sitting Plan Reference'}
        className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
              {isHi
                ? 'Sitting Plan या Seating Plan का हिंदी में सही अर्थ (परीक्षा बैठक व्यवस्था)'
                : 'Seating Plan vs Sitting Plan Meaning in Hindi (परीक्षा बैठक व्यवस्था)'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {isHi
                ? 'अंग्रेजी में विद्यालय व बोर्ड परीक्षा की कक्ष-वार रोल नंबर व्यवस्था के लिए सही शब्द "Seating Plan" (सीटिंग प्लान = बैठक व्यवस्था / आसन योजना) है। बोलचाल में अक्सर "Sitting Plan" खोजा जाता है, किंतु आधिकारिक RBSE व शाला दर्पण अभिलेखों में "Exam Seating Arrangement / परीक्षा बैठक व्यवस्था" लिखा जाता है।'
                : 'In official RBSE and Rajasthan school records, "Seating Plan" (बैठक व्यवस्था / आसन योजना) is the grammatically correct term for assigning student roll numbers to exam rooms and benches. "Sitting Plan" is a common everyday search spelling for the same room-wise examination seating chart.'}
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <a
            href="/board-exam-seating-arrangement.html"
            onClick={(e) => handleLinkNav(e, '/board-exam-seating-arrangement.html')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>
              {isHi ? 'RBSE बोर्ड परीक्षा बैठक व्यवस्था (Seating Plan PDF)' : 'RBSE Board Exam Seating Plan Maker'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
          <a
            href="/local-exam-seating-arrangement.html"
            onClick={(e) => handleLinkNav(e, '/local-exam-seating-arrangement.html')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>
              {isHi ? 'स्थानीय परीक्षा सीटिंग प्लान (कक्षा 1–9 व 11)' : 'Local Exam Seating Chart (Classes 1–9 & 11)'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <span className="text-[var(--border-strong)]" aria-hidden="true">·</span>
          <a
            href="/mdm-cook-salary-shaladarpan-staff-hub.html"
            onClick={(e) => handleLinkNav(e, '/mdm-cook-salary-shaladarpan-staff-hub.html')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>
              {isHi ? 'MDM कुक मानदेय 2026 व शाला दर्पण स्टाफ लॉगिन हब' : 'MDM Cook Honorarium 2026 & Shala Darpan Staff Hub'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
