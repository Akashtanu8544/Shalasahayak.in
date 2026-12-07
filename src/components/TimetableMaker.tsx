import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  Database,
  Edit3,
  FileDown,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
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
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { exportTimetableDocx } from '../utils/timetableDocxExport';
import {
  ALL_CLASS_META,
  createInitialClassTeachers,
  createInitialMappings,
  createInitialTeachers,
  DEFAULT_PERIOD_TIMINGS,
  DEFAULT_RULE_CONFIG,
  generateSchoolTimetable,
  inferSubjectCategory,
  makeShortCode,
  type ClassSubjectMapping,
  type PeriodPreferenceRule,
  type SchoolWing,
  type SubjectCategory,
  type TeacherRecord,
  type TimetableCell,
  type TimetableRuleConfig,
} from '../utils/timetableEngine';

interface TimetableMakerProps {
  lang: Language;
  onBack: () => void;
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
    'Hindi Literature',
    'Geography',
    'Political Science',
    'Economics',
    'Raj.St / Comp / Phy.Edu',
  ],
};

export function TimetableMaker({ lang, onBack }: TimetableMakerProps) {
  const isHi = lang === 'hi';
  const { employees: dbEmployees, schoolProfile } = useSchoolData();

  // School Info (Displayed prominently above every table, PDF & DOCX)
  const [schoolName, setSchoolName] = useState(
    schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan'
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
  const [groupPrimaryRows, setGroupPrimaryRows] = useState<boolean>(true);
  const [exportingDocx, setExportingDocx] = useState<boolean>(false);

  // Add Teacher Form State
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherCode, setNewTeacherCode] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState('');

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

  // Keep selected class & mapping class filter valid when wing changes
  const effectiveSelectedClass = result.activeClasses.includes(selectedClass)
    ? selectedClass
    : (result.activeClasses[0] ?? 'X');

  const effectiveMappingClass = result.activeClasses.includes(mappingClassFilter)
    ? mappingClassFilter
    : (result.activeClasses[0] ?? 'X');

  const activeTeacher = teachers.find((t) => t.id === selectedTeacherId) ?? teachers[0];

  // Toggle Wing Selection (always keep at least 1 wing active)
  const toggleWing = (wing: SchoolWing) => {
    setActiveWings((prev) => {
      if (prev.includes(wing)) {
        return prev.length > 1 ? prev.filter((w) => w !== wing) : prev;
      }
      return [...prev, wing];
    });
  };

  const applyWingPreset = (wings: SchoolWing[]) => {
    setActiveWings(wings);
    const firstCls = ALL_CLASS_META.find((c) => wings.includes(c.wing))?.id;
    if (firstCls) {
      setSelectedClass(firstCls);
      setMappingClassFilter(firstCls);
    }
  };

  // Add / Delete Teacher
  const handleAddTeacher = () => {
    const trimmed = newTeacherName.trim();
    if (!trimmed) return;
    const code = (newTeacherCode.trim() || makeShortCode(trimmed)).toUpperCase().slice(0, 5);
    const subj = newTeacherSubject.trim() || 'General';
    const newId = `t-${Date.now()}`;
    setTeachers((prev) => [
      ...prev,
      { id: newId, name: trimmed, shortCode: code, primarySubject: subj },
    ]);
    setNewTeacherName('');
    setNewTeacherCode('');
    setNewTeacherSubject('');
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
    setPreferences((prev) => prev.filter((p) => p.teacherId !== id));
    if (selectedTeacherId === id && fallbackId) {
      setSelectedTeacherId(fallbackId);
    }
  };

  const handleImportFromLocalDb = () => {
    if (dbEmployees.length === 0) return;
    if (schoolProfile.schoolName) setSchoolName(schoolProfile.schoolName);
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

    // Smartly assign imported teachers to active class teachers & mappings
    const nextCT: Record<string, string> = {};
    result.activeClasses.forEach((cls, idx) => {
      nextCT[cls] = imported[idx % imported.length].id;
    });
    setClassTeachers(nextCT);

    setMappings((prev) =>
      prev.map((m, idx) => {
        const matched = imported.find(
          (t) =>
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
  };

  // Sync Class Teacher assignment for 1-2 & 3-5 groups if enabled
  const handleSetClassTeacher = (classId: string, teacherId: string) => {
    setClassTeachers((prev) => {
      const next = { ...prev, [classId]: teacherId };
      if (rules.syncClass1And2 && ['I', 'II'].includes(classId)) {
        next.I = teacherId;
        next.II = teacherId;
      }
      if (rules.syncClass3To5 && ['III', 'IV', 'V'].includes(classId)) {
        next.III = teacherId;
        next.IV = teacherId;
        next.V = teacherId;
      }
      return next;
    });
  };

  // Helper to sync Primary 1-2 or 3-5 mappings when edited
  const getSyncedTargets = (classId: string): string[] => {
    if (rules.syncClass1And2 && ['I', 'II'].includes(classId)) return ['I', 'II'];
    if (rules.syncClass3To5 && ['III', 'IV', 'V'].includes(classId)) return ['III', 'IV', 'V'];
    return [classId];
  };

  const handleUpdateMapping = (
    mappingId: string,
    patch: Partial<Omit<ClassSubjectMapping, 'id' | 'classId'>>
  ) => {
    setMappings((prev) => {
      const target = prev.find((m) => m.id === mappingId);
      if (!target) return prev;
      const syncedClasses = getSyncedTargets(target.classId);

      return prev.map((m) => {
        if (m.id === mappingId) {
          return { ...m, ...patch };
        }
        // Mirror edit to sibling class in 1-2 or 3-5 group for matching subject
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

    const targets = getSyncedTargets(effectiveMappingClass);
    const created: ClassSubjectMapping[] = targets.map((cls, idx) => ({
      id: `map-${Date.now()}-${idx}`,
      classId: cls,
      subject: subj,
      teacherId: tid,
      secondaryTeacherId: newSubjSecondTeacherId || undefined,
      secondarySubject: newSubjIsParallel ? newSubjSecondName.trim() || 'Economics' : undefined,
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
      const syncedClasses = getSyncedTargets(target.classId);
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

  // Add / Delete Period Preference Rule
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

  // Cell Quick-Edit Override Save / Clear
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

    const targets = getSyncedTargets(editingCell.classId);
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
    const targets = getSyncedTargets(classId);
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
  };

  // Rows to render for School-Wise Master Table (grouped I-II / III-V or expanded I..V)
  const schoolDisplayRows = useMemo(() => {
    const rows: Array<{ label: string; classId: string; badge?: string }> = [];
    const seen = new Set<string>();
    for (const cls of result.activeClasses) {
      if (seen.has(cls)) continue;
      if (
        groupPrimaryRows &&
        rules.syncClass3To5 &&
        ['V', 'IV', 'III'].includes(cls) &&
        result.activeClasses.includes('III') &&
        result.activeClasses.includes('IV') &&
        result.activeClasses.includes('V')
      ) {
        rows.push({ label: 'III–V', classId: 'III', badge: isHi ? 'समान' : 'Same' });
        seen.add('III');
        seen.add('IV');
        seen.add('V');
        continue;
      }
      if (
        groupPrimaryRows &&
        rules.syncClass1And2 &&
        ['II', 'I'].includes(cls) &&
        result.activeClasses.includes('I') &&
        result.activeClasses.includes('II')
      ) {
        rows.push({ label: 'I–II', classId: 'I', badge: isHi ? 'समान' : 'Same' });
        seen.add('I');
        seen.add('II');
        continue;
      }
      rows.push({ label: cls, classId: cls });
      seen.add(cls);
    }
    return rows;
  }, [result.activeClasses, groupPrimaryRows, rules.syncClass1And2, rules.syncClass3To5, isHi]);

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

  // Build PDF / CSV export payload (ALWAYS with School Name above!)
  const buildExportPayload = () => {
    const legendNote = `${isHi ? 'शिक्षक कोड' : 'Staff Codes'}: ${teachers
      .map((t) => `${t.shortCode}=${t.name}`)
      .join(' | ')}`;

    if (viewMode === 'school') {
      const columns = [
        isHi ? 'कक्षा \\ कालांश' : 'CLASS \\ PERIOD',
        ...Array.from({ length: 8 }, (_, i) =>
          i === 0
            ? isHi
              ? '1 (कक्षाध्यापक)'
              : '1 (Class Tr)'
            : i + 1 === rules.recessAfter
              ? `${i + 1} (${isHi ? 'मध्यांतर पूर्व' : 'Pre-Recess'})`
              : `${i + 1}`
        ),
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
          ? `विद्यालय मास्टर समय-सारणी (8 कालांश) · सत्र ${session}${udiseCode ? ` · UDISE: ${udiseCode}` : ''}`
          : `School-Wise Master Time Table (8 Periods) · Session ${session}${udiseCode ? ` · UDISE: ${udiseCode}` : ''}`,
        columns,
        rows,
        notes: [
          legendNote,
          isHi
            ? 'नियम: प्रथम कालांश कक्षाध्यापक, कठिन विषय (अंग्रेज़ी/गणित/विज्ञान) मध्यांतर पूर्व, कक्षा 11-12 राजनीति विज्ञान/अर्थशास्त्र समानांतर, कक्षा 1-8 अंतिम 2 कालांश ORF व Remedial।'
            : 'Rules: Period 1 Class Teacher, Hard Subjects (English/Maths/Science) pre-recess, XI-XII Pol.Sci/Economics parallel, ORF & Remedial in P7-P8.',
        ],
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
        isHi ? 'श्रेणी' : 'Rule Tag',
      ];
      const rows = (result.grid[effectiveSelectedClass] ?? []).map((cell, idx) => [
        `P${idx + 1}${idx + 1 === rules.recessAfter ? (isHi ? ' (मध्यांतर पूर्व)' : ' (Pre-Recess)') : ''}`,
        rules.periodTimings[idx] ?? '—',
        cell ? cell.subject : 'Free',
        cell ? cell.daysLabel : '—',
        cell
          ? cell.secondaryTeacherName
            ? `${cell.teacherName} (${cell.teacherCode}) / ${cell.secondaryTeacherName} (${cell.secondaryTeacherCode})`
            : `${cell.teacherName} (${cell.teacherCode})`
          : '—',
        cell?.isClassTeacherSlot
          ? isHi
            ? 'कक्षाध्यापक (P1)'
            : 'Class Teacher (P1)'
          : cell?.isParallel
            ? isHi
              ? 'समानांतर'
              : 'Parallel'
            : cell?.category === 'hard'
              ? isHi
                ? 'कठिन (प्रथम वरीयता)'
                : 'Hard (Priority)'
              : cell?.category === 'orf-remedial'
                ? 'ORF / Remedial'
                : isHi
                  ? 'नियमित'
                  : 'Regular',
      ]);
      return {
        title: schoolName,
        subtitle: isHi
          ? `कक्षा-वार समय-सारणी — कक्षा ${effectiveSelectedClass} · कक्षाध्यापक: ${ct ? ct.name : '—'} · सत्र ${session}`
          : `Class-Wise Time Table — Class ${effectiveSelectedClass} · Class Teacher: ${ct ? ct.name : '—'} · Session ${session}`,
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
        ? `शिक्षक-वार समय-सारणी एवं कार्यभार (8 कालांश) · सत्र ${session}`
        : `Teacher-Wise Master Schedule & Workload (8 Periods) · Session ${session}`,
      columns,
      rows,
      notes: [legendNote],
      orientation: 'landscape' as const,
      fileName: `teacher-wise-timetable-${session}.pdf`,
    };
  };

  const handleExportPdf = () => {
    const payload = buildExportPayload();
    exportTablePdf({
      title: payload.title,
      subtitle: payload.subtitle,
      metaRows: [
        { label: isHi ? 'विद्यालय का नाम' : 'School Name', value: schoolName },
        { label: isHi ? 'सत्र' : 'Session', value: session },
        ...(udiseCode ? [{ label: 'UDISE', value: udiseCode }] : []),
        {
          label: isHi ? 'कक्षा स्तर' : 'School Wings',
          value: activeWings.join(', '),
        },
      ],
      columns: payload.columns,
      rows: payload.rows,
      notes: payload.notes,
      signatures: isHi
        ? ['समय-सारणी प्रभारी', 'प्रधानाचार्य / पीईईओ (PEEO)']
        : ['Timetable In-charge', 'Principal / PEEO'],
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
      metaRows: [
        { label: isHi ? 'विद्यालय' : 'School', value: schoolName },
        { label: isHi ? 'सत्र' : 'Session', value: session },
      ],
      columns: payload.columns,
      rows: payload.rows,
      notes: payload.notes,
      signatures: isHi
        ? ['समय-सारणी प्रभारी', 'प्रधानाचार्य / पीईईओ']
        : ['Timetable In-charge', 'Principal / PEEO'],
      orientation: payload.orientation,
      lang,
    });
  };

  const handleExportDocx = async (mode: 'school' | 'class' | 'teacher' | 'all') => {
    setExportingDocx(true);
    try {
      await exportTimetableDocx({
        schoolName,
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
      payload.columns,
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

  const cellCategoryBadge = (cell: TimetableCell) => {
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
              PDF + DOCX
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--banner-subtitle)] sm:text-sm">
            {isHi
              ? '1. कक्षाध्यापक मैपिंग · 2. विषय-कक्षा-शिक्षक मैपिंग · 3. कालांश वरीयता · कक्षा 1–5 (1–2, 3–5 समान), 6–8, 9–12 (Pol.Sci/Eco समानांतर)'
              : '1. Class Teacher Mapping · 2. Subject & Class Mapping · 3. Period Preferences · Wings 1–5 (1–2 & 3–5 Same), 6–8, 9–12 (Parallel Pol.Sci/Eco)'}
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
            title={isHi ? 'प्रिंट' : 'Print Preview'}
            aria-label="Print Sheet"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={exportingDocx}
            onClick={() => handleExportDocx(viewMode)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-300/40 bg-sky-400/20 px-3.5 text-xs font-bold text-white transition-colors hover:bg-sky-400/30 disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            <span>{isHi ? 'DOCX (एडिटेबल)' : 'DOCX (Editable)'}</span>
          </button>
          <button
            type="button"
            disabled={exportingDocx}
            onClick={() => handleExportDocx('all')}
            title={isHi ? 'विद्यालय + कक्षा + शिक्षक संपूर्ण DOCX' : 'Download Complete School + Class + Teacher Pack (.docx)'}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-emerald-400/20 px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-400/30 disabled:opacity-50"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{isHi ? 'ऑल-इन-वन DOCX' : 'All DOCX'}</span>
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

      {/* School Name, UDISE & Wing Selector Bar (School Name appears above every timetable & export) */}
      <section className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {isHi ? 'विद्यालय का नाम (प्रत्येक PDF व DOCX के ऊपर प्रदर्शित)' : 'School Name (Shown Above Every Table, PDF & DOCX)'}
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="Govt. Senior Secondary School, ..."
              className="h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm font-bold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {isHi ? 'सत्र' : 'Session'}
            </label>
            <input
              type="text"
              value={session}
              onChange={(e) => setSession(e.target.value)}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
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
          <div className="md:col-span-3">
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

        {/* School Level / Wing Controls: 1-5, 6-8, 9-12, All */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {isHi ? 'विद्यालय स्तर चुनें:' : 'School Wings:'}
            </span>
            {(
              [
                { id: '1-5' as SchoolWing, en: '1–5 (Primary)', hi: '1–5 (प्राथमिक)' },
                { id: '6-8' as SchoolWing, en: '6–8 (Upper Primary)', hi: '6–8 (उच्च प्राथमिक)' },
                { id: '9-12' as SchoolWing, en: '9–12 (Sec / Sr.Sec)', hi: '9–12 (माध्यमिक/उ.मा.)' },
              ]
            ).map((w) => {
              const on = activeWings.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggleWing(w.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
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
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              {isHi ? 'त्वरित प्रीसेट:' : 'Presets:'}
            </span>
            {(
              [
                { label: isHi ? 'संपूर्ण 1–12' : 'All (1–12)', wings: ['1-5', '6-8', '9-12'] as SchoolWing[] },
                { label: '1–5', wings: ['1-5'] as SchoolWing[] },
                { label: '6–8', wings: ['6-8'] as SchoolWing[] },
                { label: '9–12', wings: ['9-12'] as SchoolWing[] },
                { label: '6–12', wings: ['6-8', '9-12'] as SchoolWing[] },
              ]
            ).map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyWingPreset(p.wings)}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                {p.label}
              </button>
            ))}
          </div>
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
            {isHi ? 'कठिन विषय मध्यांतर पूर्व' : 'Hard Subjects First'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--accent-primary)]">
            {result.stats.hardPreRecessPct}%
            <span className="ml-1.5 text-[11px] font-normal text-[var(--text-muted)]">
              ({result.stats.hardPreRecess}/{result.stats.hardTotal})
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            {isHi ? 'Pol.Sci / Eco. समानांतर' : 'Pol.Sci / Eco Parallel'}
          </p>
          <p className="mt-1 font-mono-tabular text-lg font-bold text-sky-600 dark:text-sky-400">
            {result.stats.parallelPolEcoSynced}{' '}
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
      {/* 1. Class Teacher Mapping | 2. Subject & Class | 3. Preferences    */}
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

        {/* TAB 1: CLASS TEACHER MAPPING + ADD / DELETE TEACHERS */}
        {setupTab === 'class-teacher' && (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Add & Delete Teachers */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:col-span-5">
              <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                {isHi
                  ? `शिक्षक जोड़ें / हटाएँ (${teachers.length})`
                  : `Add / Delete Teachers (${teachers.length})`}
              </h2>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={newTeacherName}
                  onChange={(e) => {
                    setNewTeacherName(e.target.value);
                    if (!newTeacherCode) {
                      // live placeholder hint handled visually
                    }
                  }}
                  placeholder={isHi ? 'शिक्षक का नाम (जैसे Sh. Ramesh)' : 'Teacher Name (e.g. Sh. Ramesh)'}
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] sm:col-span-6"
                />
                <input
                  type="text"
                  value={newTeacherCode}
                  onChange={(e) => setNewTeacherCode(e.target.value.toUpperCase())}
                  placeholder={newTeacherName ? makeShortCode(newTeacherName) : 'Code (SK)'}
                  maxLength={5}
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs uppercase text-[var(--text-primary)] sm:col-span-3"
                />
                <input
                  type="text"
                  value={newTeacherSubject}
                  onChange={(e) => setNewTeacherSubject(e.target.value)}
                  placeholder={isHi ? 'विषय' : 'Subject'}
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] sm:col-span-3"
                />
              </div>
              <button
                type="button"
                onClick={handleAddTeacher}
                className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
              >
                <Plus className="h-4 w-4" />
                <span>{isHi ? 'नया शिक्षक जोड़ें' : 'Add Teacher'}</span>
              </button>

              {/* Active Teachers Scrollable List with Delete */}
              <div className="mt-3 max-h-[280px] space-y-1.5 overflow-y-auto pr-1">
                {teachers.map((t) => (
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
                    <button
                      type="button"
                      onClick={() => handleDeleteTeacher(t.id)}
                      disabled={teachers.length <= 1}
                      title={isHi ? 'शिक्षक हटाएँ' : 'Delete Teacher'}
                      aria-label={`Delete ${t.name}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600 disabled:opacity-35 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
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
                  const isSynced12 = rules.syncClass1And2 && ['I', 'II'].includes(cls);
                  const isSynced35 = rules.syncClass3To5 && ['III', 'IV', 'V'].includes(cls);
                  return (
                    <div
                      key={cls}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[var(--text-primary)]">
                          {isHi ? `कक्षा ${cls}` : `Class ${cls}`}
                        </span>
                        {isSynced12 && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                            1–2 {isHi ? 'समान' : 'Same'}
                          </span>
                        )}
                        {isSynced35 && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                            3–5 {isHi ? 'समान' : 'Same'}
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
            {/* Class Selector Strip */}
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
                      ? 'कक्षा 11–12 नियम: राजनीति विज्ञान व अर्थशास्त्र एक ही कालांश में समानांतर चलते हैं'
                      : '11–12 Rule: Political Science & Economics run Parallel in the same period'}
                  </span>
                )}
                {['I', 'II'].includes(effectiveMappingClass) && rules.syncClass1And2 && (
                  <span className="rounded-md bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                    {isHi
                      ? 'कक्षा 1–2 नियम: कक्षा 1 व 2 की समय-सारणी स्वतः समान रहेगी (अंतिम 2 कालांश ORF व Remedial)'
                      : '1–2 Sync Active: Changes apply identically to Class I & II (P7–P8 ORF & Remedial)'}
                  </span>
                )}
                {['III', 'IV', 'V'].includes(effectiveMappingClass) && rules.syncClass3To5 && (
                  <span className="rounded-md bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                    {isHi
                      ? 'कक्षा 3–5 नियम: कक्षा 3, 4 व 5 की समय-सारणी स्वतः समान रहेगी (अंतिम 2 कालांश ORF व Remedial)'
                      : '3–5 Sync Active: Changes apply identically to Class III, IV & V (P7–P8 ORF & Remedial)'}
                  </span>
                )}
              </div>
            </div>

            {/* Mappings Table for Selected Class */}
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
                      {isHi ? 'वरीयता / श्रेणी' : 'Category'}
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
                          className="h-8 w-full min-w-[130px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold text-[var(--text-primary)]"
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
                              placeholder="Economics"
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
                          className="h-8 w-20 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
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
                                cat === 'parallel' ? m.secondarySubject || 'Economics' : m.secondarySubject,
                            });
                          }}
                          className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                        >
                          <option value="hard">Hard (Morning 1st)</option>
                          <option value="parallel">Parallel (Pol/Eco)</option>
                          <option value="orf-remedial">ORF / Remedial (P7–P8)</option>
                          <option value="medium">Medium</option>
                          <option value="light">Light / Activity</option>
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

            {/* Quick Add Subject Row to Selected Class */}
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
                    placeholder={isHi ? 'समानांतर विषय (जैसे Economics)' : 'Parallel Subject (e.g. Economics)'}
                    className="h-8 rounded-lg border border-sky-300 bg-[var(--bg-surface)] px-2.5 text-xs"
                  />
                  <select
                    value={newSubjSecondTeacherId}
                    onChange={(e) => setNewSubjSecondTeacherId(e.target.value)}
                    className="h-8 rounded-lg border border-sky-300 bg-[var(--bg-surface)] px-2 text-xs"
                  >
                    <option value="">{isHi ? 'द्वितीय समानांतर शिक्षक चुनें' : 'Select 2nd Parallel Teacher'}</option>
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
            {/* Global Rajasthan Rules */}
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
                      en: 'Hard Subjects First (English, Maths, Science in Morning Pre-Recess)',
                      hi: 'कठिन विषय प्रथम वरीयता (अंग्रेज़ी, गणित, विज्ञान मध्यांतर पूर्व)',
                    },
                    {
                      key: 'parallelPolEco' as const,
                      en: 'Class 11–12: Political Science & Economics run Parallel in same period',
                      hi: 'कक्षा 11–12: राजनीति विज्ञान व अर्थशास्त्र एक साथ समानांतर',
                    },
                    {
                      key: 'orfRemedialLastTwo' as const,
                      en: 'Class 1–5 & 6–8: Last 2 Periods (P7–P8) for ORF (Hindi/Eng) & Remedial',
                      hi: 'कक्षा 1–5 व 6–8: अंतिम 2 कालांश (P7–P8) ORF व Remedial हेतु',
                    },
                    {
                      key: 'syncClass1And2' as const,
                      en: 'Class 1–2: Same Synchronized Timetable',
                      hi: 'कक्षा 1–2: समान समय-सारणी',
                    },
                    {
                      key: 'syncClass3To5' as const,
                      en: 'Class 3–5: Same Synchronized Timetable',
                      hi: 'कक्षा 3–5: समान समय-सारणी',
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
                    {isHi ? 'मध्यांतर (Recess) किस कालांश के बाद:' : 'Recess After Period:'}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={rules.recessAfter}
                      onChange={(e) =>
                        setRules((prev) => ({ ...prev, recessAfter: Number(e.target.value) }))
                      }
                      className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs font-bold"
                    >
                      <option value={3}>After P3</option>
                      <option value={4}>After P4 (Standard)</option>
                      <option value={5}>After P5</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setRules((prev) => ({ ...prev, periodTimings: [...DEFAULT_PERIOD_TIMINGS] }))
                      }
                      className="rounded-md border border-[var(--border-subtle)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--accent-primary)]"
                    >
                      {isHi ? 'ग्रीष्म 7:45' : 'Summer 7:45'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRules((prev) => ({ ...prev, periodTimings: [...WINTER_TIMINGS] }))
                      }
                      className="rounded-md border border-[var(--border-subtle)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--accent-primary)]"
                    >
                      {isHi ? 'शीत 10:00' : 'Winter 10:00'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Teacher Period Preferences + Editable Timings */}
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

              {/* Editable 8 Period Timings */}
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
        {/* View Mode Tabs & Display Options */}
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
              <>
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
                {activeWings.includes('1-5') && (
                  <button
                    type="button"
                    onClick={() => setGroupPrimaryRows((v) => !v)}
                    className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
                  >
                    {groupPrimaryRows
                      ? isHi
                        ? 'प्राथमिक: I–II, III–V'
                        : 'Primary: I–II, III–V'
                      : isHi
                        ? 'प्राथमिक: I, II, III, IV, V'
                        : 'Primary: Expanded I–V'}
                  </button>
                )}
              </>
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

        {/* OFFICIAL SCHOOL NAME HEADER ABOVE TIMETABLE */}
        <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3.5 text-center">
          <h2 className="text-base font-extrabold uppercase tracking-wide text-[var(--text-primary)] sm:text-lg">
            {schoolName}
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-[var(--accent-primary)]">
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

        {/* 1. SCHOOL-WISE MASTER TABLE (Authentic Rajasthan 3-Line Printed Format) */}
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
                  {isHi ? 'कठिन विषय (मध्यांतर पूर्व)' : 'Hard Subject'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
                  {isHi ? 'Pol.Sci / Eco. समानांतर' : 'Parallel (Pol.Sci / Eco)'}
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
                        className={`border border-white/20 px-2 py-2.5 font-mono-tabular ${
                          idx + 1 === rules.recessAfter ? 'border-r-[3px] border-r-amber-400' : ''
                        }`}
                      >
                        <div className="text-sm font-extrabold">{idx + 1}</div>
                        <div className="text-[10px] font-normal text-emerald-100/90">
                          {idx === 0
                            ? isHi
                              ? 'कक्षाध्यापक'
                              : 'Class Tr'
                            : idx + 1 === rules.recessAfter
                              ? isHi
                                ? 'मध्यांतर पूर्व'
                                : 'Pre-Recess'
                              : rules.periodTimings[idx]}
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
                            pIdx + 1 === rules.recessAfter ? 'border-r-[3px] border-r-amber-400' : ''
                          } ${cell ? cellCategoryBadge(cell) : ''}`}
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

            {/* Staff Short Code Legend (like official school board printouts) */}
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

        {/* 2. CLASS-WISE VIEW */}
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
                  <th className="border border-white/15 px-3 py-2.5">{isHi ? 'नियम / श्रेणी' : 'Rule Tag'}</th>
                </tr>
              </thead>
              <tbody>
                {(result.grid[effectiveSelectedClass] ?? []).map((cell, idx) => (
                  <tr
                    key={idx}
                    className={`hover:bg-[var(--bg-subtle)]/40 ${
                      idx + 1 === rules.recessAfter ? 'border-b-2 border-b-amber-400' : ''
                    }`}
                  >
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5 font-mono-tabular font-bold">
                      P{idx + 1}
                      {idx + 1 === rules.recessAfter && (
                        <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          {isHi ? 'मध्यांतर पूर्व' : 'Pre-Recess'}
                        </span>
                      )}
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
                    <td className="border border-[var(--border-subtle)] px-3 py-2.5">
                      {cell?.isClassTeacherSlot ? (
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {isHi ? 'कक्षाध्यापक (P1)' : 'Class Teacher (P1)'}
                        </span>
                      ) : cell?.isParallel ? (
                        <span className="rounded bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                          {isHi ? 'समानांतर (Pol.Sci / Eco)' : 'Parallel Elective'}
                        </span>
                      ) : cell?.category === 'hard' ? (
                        <span className="rounded bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                          {isHi ? 'कठिन विषय (प्रथम वरीयता)' : 'Hard Subject (Priority)'}
                        </span>
                      ) : cell?.category === 'orf-remedial' ? (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          ORF / Remedial
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">
                          {isHi ? 'नियमित' : 'Regular'}
                        </span>
                      )}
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

            {/* All Teachers Master Workload Table */}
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

        {/* Unplaced Warning Banner (if user assigns > 8 periods to one teacher across classes) */}
        {result.unplaced.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="flex items-center gap-1.5 font-bold">
              <Sparkles className="h-4 w-4" />
              {isHi
                ? `${result.unplaced.length} कालांश शिक्षक की व्यस्तता (8 से अधिक कालांश) के कारण समायोजित नहीं हो सके — कृपया अतिरिक्त शिक्षक मैप करें या Auto बटन दबाएँ:`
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
    </div>
  );
}
