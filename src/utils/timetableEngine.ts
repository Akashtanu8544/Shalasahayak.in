export type SchoolWing = '1-5' | '6-8' | '9-12';

export type SubjectCategory = 'hard' | 'medium' | 'light' | 'parallel' | 'orf-remedial';

export interface TeacherRecord {
  id: string;
  name: string;
  shortCode: string;
  primarySubject: string;
  designation?: string;
}

export interface ClassSubjectMapping {
  id: string;
  classId: string;
  subject: string;
  teacherId: string;
  /** Optional second teacher for parallel subjects (e.g. Pol.Sci / Eco.) or split-day ORF/Remedial */
  secondaryTeacherId?: string;
  secondarySubject?: string;
  isParallel?: boolean;
  /** Days label as printed on Rajasthan Govt timetables: e.g. '1-6', '1-3, 4-6' */
  daysLabel: string;
  /** Number of periods per day for this mapping (usually 1; 2 for XI-XII electives if configured) */
  periodsPerDay: number;
  category: SubjectCategory;
  /** Optional locked 1-based period (1..8) */
  lockedPeriod?: number | null;
}

export interface PeriodPreferenceRule {
  id: string;
  teacherId: string;
  mode: 'prefer-morning' | 'prefer-afternoon' | 'avoid-period' | 'lock-period';
  period?: number; // 1..8
  classId?: string;
  note?: string;
}

export interface TimetableRuleConfig {
  hardSubjectsFirst: boolean;
  classTeacherFirstPeriod: boolean;
  syncClass1And2: boolean;
  syncClass3To5: boolean;
  orfRemedialLastTwo: boolean;
  parallelPolEco: boolean;
  recessAfter: number; // default 4
  periodTimings: string[];
}

export interface TimetableCell {
  mappingId: string;
  subject: string;
  secondarySubject?: string;
  teacherId: string;
  teacherName: string;
  teacherCode: string;
  secondaryTeacherId?: string;
  secondaryTeacherName?: string;
  secondaryTeacherCode?: string;
  isParallel: boolean;
  isClassTeacherSlot: boolean;
  daysLabel: string;
  category: SubjectCategory;
  isManualOverride?: boolean;
}

export interface TeacherPeriodSlot {
  classId: string;
  subject: string;
  daysLabel: string;
  isClassTeacherSlot: boolean;
  isParallel: boolean;
}

export interface TimetableStats {
  totalSlots: number;
  filledSlots: number;
  classTeacherP1Matched: number;
  classTeacherP1Total: number;
  hardPreRecessPct: number;
  hardTotal: number;
  hardPreRecess: number;
  parallelPolEcoSynced: number;
  clashes: number;
  orfRemedialInLastTwoPct: number;
}

export interface TimetableResult {
  activeClasses: string[];
  grid: Record<string, (TimetableCell | null)[]>;
  teacherSchedule: Record<string, (TeacherPeriodSlot | null)[]>;
  stats: TimetableStats;
  unplaced: Array<{ classId: string; subject: string; teacherName: string }>;
}

export interface ClassMeta {
  id: string;
  labelEn: string;
  labelHi: string;
  shortRoman: string;
  wing: SchoolWing;
}

export const ALL_CLASS_META: ClassMeta[] = [
  { id: 'XII', labelEn: 'Class XII', labelHi: 'कक्षा 12', shortRoman: 'XII', wing: '9-12' },
  { id: 'XI', labelEn: 'Class XI', labelHi: 'कक्षा 11', shortRoman: 'XI', wing: '9-12' },
  { id: 'X', labelEn: 'Class X', labelHi: 'कक्षा 10', shortRoman: 'X', wing: '9-12' },
  { id: 'IX', labelEn: 'Class IX', labelHi: 'कक्षा 9', shortRoman: 'IX', wing: '9-12' },
  { id: 'VIII', labelEn: 'Class VIII', labelHi: 'कक्षा 8', shortRoman: 'VIII', wing: '6-8' },
  { id: 'VII', labelEn: 'Class VII', labelHi: 'कक्षा 7', shortRoman: 'VII', wing: '6-8' },
  { id: 'VI', labelEn: 'Class VI', labelHi: 'कक्षा 6', shortRoman: 'VI', wing: '6-8' },
  { id: 'V', labelEn: 'Class V', labelHi: 'कक्षा 5', shortRoman: 'V', wing: '1-5' },
  { id: 'IV', labelEn: 'Class IV', labelHi: 'कक्षा 4', shortRoman: 'IV', wing: '1-5' },
  { id: 'III', labelEn: 'Class III', labelHi: 'कक्षा 3', shortRoman: 'III', wing: '1-5' },
  { id: 'II', labelEn: 'Class II', labelHi: 'कक्षा 2', shortRoman: 'II', wing: '1-5' },
  { id: 'I', labelEn: 'Class I', labelHi: 'कक्षा 1', shortRoman: 'I', wing: '1-5' },
];

export const DEFAULT_PERIOD_TIMINGS: string[] = [
  '07:45 – 08:25',
  '08:25 – 09:05',
  '09:05 – 09:45',
  '09:45 – 10:25',
  '10:50 – 11:30',
  '11:30 – 12:10',
  '12:10 – 12:50',
  '12:50 – 01:30',
];

export const DEFAULT_RULE_CONFIG: TimetableRuleConfig = {
  hardSubjectsFirst: true,
  classTeacherFirstPeriod: true,
  syncClass1And2: true,
  syncClass3To5: true,
  orfRemedialLastTwo: true,
  parallelPolEco: true,
  recessAfter: 4,
  periodTimings: [...DEFAULT_PERIOD_TIMINGS],
};

export function makeShortCode(name: string): string {
  const cleaned = name
    .replace(/^(sh\.?|smt\.?|shri|ms\.?|mr\.?|mrs\.?|dr\.?|कु\.?|श्री|श्रीमती)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TR';
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  if (parts.length === 2) return (parts[0][0] + parts[1][0] + (parts[1][1] ?? '')).toUpperCase();
  return parts
    .slice(0, 3)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export function inferSubjectCategory(subject: string, classId: string): SubjectCategory {
  const s = subject.toLowerCase();
  if (
    s.includes('pol') && (s.includes('eco') || s.includes('/'))
  ) {
    return 'parallel';
  }
  if (
    s.includes('orf') ||
    s.includes('remedial') ||
    s.includes('उपचारात्मक')
  ) {
    return 'orf-remedial';
  }
  const isSixToTen = ['VI', 'VII', 'VIII', 'IX', 'X'].includes(classId);
  const isPrimary = ['I', 'II', 'III', 'IV', 'V'].includes(classId);
  if (
    (isSixToTen && (s.includes('math') || s.includes('science') || s.includes('english') || s.includes('गणित') || s.includes('विज्ञान') || s.includes('अंग्रेजी'))) ||
    (isPrimary && (s.includes('math') || s.includes('english') || s.includes('गणित') || s.includes('अंग्रेजी')))
  ) {
    return 'hard';
  }
  if (
    s.includes('english') ||
    s.includes('math') ||
    s.includes('science') ||
    s.includes('physics') ||
    s.includes('chemistry')
  ) {
    return 'hard';
  }
  if (
    s.includes('supw') ||
    s.includes('game') ||
    s.includes('phy. edu') ||
    s.includes('ph.ed') ||
    s.includes('art') ||
    s.includes('raj.st') ||
    s.includes('sw.bharat') ||
    s.includes('comp')
  ) {
    return 'light';
  }
  return 'medium';
}

export function createInitialTeachers(): TeacherRecord[] {
  return [
    { id: 't-sk', name: 'Sh. Suresh Kumar', shortCode: 'SK', primarySubject: 'English', designation: 'Lecturer (English)' },
    { id: 't-slp', name: 'Sh. Sohan Lal Prajapat', shortCode: 'SLP', primarySubject: 'Geography / Maths', designation: 'Lecturer (Geography)' },
    { id: 't-opc', name: 'Sh. Om Prakash Choudhary', shortCode: 'OPC', primarySubject: 'Hindi / Hindi Lit.', designation: 'Lecturer (Hindi)' },
    { id: 't-dk', name: 'Sh. Dinesh Kumar', shortCode: 'DK', primarySubject: 'Political Science', designation: 'Lecturer (Pol.Sci)' },
    { id: 't-ms', name: 'Sh. Mahendra Singh', shortCode: 'MS', primarySubject: 'Economics / Sst', designation: 'Lecturer (Economics)' },
    { id: 't-as', name: 'Sh. Ashok Sharma', shortCode: 'AS', primarySubject: 'Science / Maths', designation: 'Sr. Teacher (Science)' },
    { id: 't-sc', name: 'Sh. Sunil Chauhan', shortCode: 'SC', primarySubject: 'Maths', designation: 'Sr. Teacher (Maths)' },
    { id: 't-glr', name: 'Sh. Girdhari Lal Regar', shortCode: 'GLR', primarySubject: 'Sanskrit', designation: 'Sr. Teacher (Sanskrit)' },
    { id: 't-skr', name: 'Sh. Satish Kumar Rao', shortCode: 'SKR', primarySubject: 'Sst / Hindi', designation: 'Sr. Teacher (Sst)' },
    { id: 't-rlt', name: 'Smt. Rekha Lata Tailor', shortCode: 'RLT', primarySubject: 'Science / Maths', designation: 'Teacher L-2 (Sci-Math)' },
    { id: 't-rsc', name: 'Sh. Rajeshwar Singh Chauhan', shortCode: 'RSC', primarySubject: 'English', designation: 'Teacher L-2 (English)' },
    { id: 't-rns', name: 'Sh. Ram Niwas Saini', shortCode: 'RNS', primarySubject: 'Hindi / Sst', designation: 'Teacher L-2 (Hindi)' },
    { id: 't-mkt', name: 'Sh. Mukesh Kumar Tiwari', shortCode: 'MKT', primarySubject: 'Phy. Edu / SUPW', designation: 'PTI' },
    { id: 't-asc', name: 'Sh. Anil Singh Charan', shortCode: 'ASC', primarySubject: 'Maths / English (L-1)', designation: 'Teacher L-1' },
    { id: 't-mr', name: 'Smt. Meena Rathore', shortCode: 'MR', primarySubject: 'Hindi / EVS (L-1)', designation: 'Teacher L-1' },
    { id: 't-cj', name: 'Smt. Chanchal Jain', shortCode: 'CJ', primarySubject: 'English / EVS (L-1)', designation: 'Teacher L-1' },
  ];
}

export function createInitialClassTeachers(): Record<string, string> {
  return {
    XII: 't-sk',
    XI: 't-dk',
    X: 't-glr',
    IX: 't-opc',
    VIII: 't-rlt',
    VII: 't-rns',
    VI: 't-rsc',
    V: 't-asc',
    IV: 't-asc',
    III: 't-asc',
    II: 't-mr',
    I: 't-mr',
  };
}

/**
 * Default Subject & Class Mappings strictly following the user's Rajasthan school rules:
 * - 11-12: English, Hindi Literature, Hindi, Geography, Political Science / Economics (Parallel!)
 * - 9-10: Science, Maths, English, Sst, Hindi, Sanskrit (+ Sci/Maths practice & Raj.St/Comp/Phy.Edu for 8 periods)
 * - 6-8: Science, Maths, English, Sst, Hindi, Sanskrit, ORF (Hindi / English), Remedial (8 periods)
 * - 1-5: Hindi, English, EVS, Math (x2 or core + practice) + Last 2 periods: ORF (Hindi / English) & Remedial
 *   with 1-2 synchronized identical timetable and 3-5 synchronized identical timetable.
 */
export function createInitialMappings(): ClassSubjectMapping[] {
  const list: ClassSubjectMapping[] = [];
  let seq = 1;
  const add = (
    classId: string,
    subject: string,
    teacherId: string,
    opts?: Partial<Omit<ClassSubjectMapping, 'id' | 'classId' | 'subject' | 'teacherId'>>
  ) => {
    list.push({
      id: `map-${seq++}`,
      classId,
      subject,
      teacherId,
      daysLabel: opts?.daysLabel ?? '1-6',
      periodsPerDay: opts?.periodsPerDay ?? 1,
      category: opts?.category ?? inferSubjectCategory(subject, classId),
      secondaryTeacherId: opts?.secondaryTeacherId,
      secondarySubject: opts?.secondarySubject,
      isParallel: opts?.isParallel ?? false,
      lockedPeriod: opts?.lockedPeriod ?? null,
    });
  };

  // CLASS XII (8 periods: English, Geography x2, Hindi, Hindi Lit x2, Pol.Sci/Eco Parallel x2)
  add('XII', 'English', 't-sk', { category: 'hard', periodsPerDay: 1 });
  add('XII', 'Geography', 't-slp', { category: 'medium', periodsPerDay: 2 });
  add('XII', 'Hindi', 't-opc', { category: 'medium', periodsPerDay: 1 });
  add('XII', 'Political Science', 't-dk', {
    secondarySubject: 'Economics',
    secondaryTeacherId: 't-ms',
    isParallel: true,
    category: 'parallel',
    periodsPerDay: 2,
  });
  add('XII', 'Hindi Literature', 't-opc', { category: 'medium', periodsPerDay: 2 });

  // CLASS XI (8 periods: Pol.Sci/Eco Parallel x2, English, Geography x2, Hindi Lit x2, Hindi)
  add('XI', 'Political Science', 't-dk', {
    secondarySubject: 'Economics',
    secondaryTeacherId: 't-ms',
    isParallel: true,
    category: 'parallel',
    periodsPerDay: 2,
  });
  add('XI', 'English', 't-sk', { category: 'hard', periodsPerDay: 1 });
  add('XI', 'Geography', 't-slp', { category: 'medium', periodsPerDay: 2 });
  add('XI', 'Hindi Literature', 't-opc', { category: 'medium', periodsPerDay: 2 });
  add('XI', 'Hindi', 't-skr', { category: 'medium', periodsPerDay: 1 });

  // CLASS X (8 periods: Hard first — Science, Maths, English + Sst, Hindi, Sanskrit + Sci/Maths Lab + Raj.St/Comp/Phy.Edu)
  add('X', 'Sanskrit', 't-glr', { category: 'medium', daysLabel: '1-5, 6' });
  add('X', 'Science', 't-as', { category: 'hard' });
  add('X', 'Maths', 't-sc', { category: 'hard' });
  add('X', 'English', 't-sk', { category: 'hard' });
  add('X', 'Sst', 't-skr', { category: 'medium' });
  add('X', 'Hindi', 't-rns', { category: 'medium' });
  add('X', 'Science / Maths', 't-as', {
    secondaryTeacherId: 't-sc',
    daysLabel: '1-3, 4-6',
    category: 'light',
    lockedPeriod: 7,
  });
  add('X', 'Raj.St / Comp / Phy.Edu', 't-mkt', {
    daysLabel: '1-2, 3-4, 5-6',
    category: 'light',
    lockedPeriod: 8,
  });

  // CLASS IX (8 periods: Hard first — Maths, Science, English + Hindi, Sst, Sanskrit + Maths/Sci + Raj.St/Comp/Phy.Edu)
  add('IX', 'Hindi', 't-opc', { category: 'medium' });
  add('IX', 'Maths', 't-sc', { category: 'hard' });
  add('IX', 'Science', 't-as', { category: 'hard' });
  add('IX', 'English', 't-sk', { category: 'hard' });
  add('IX', 'Sst', 't-ms', { category: 'medium' });
  add('IX', 'Sanskrit', 't-glr', { category: 'medium', daysLabel: '1-5, 6' });
  add('IX', 'Maths / Science', 't-sc', {
    secondaryTeacherId: 't-as',
    daysLabel: '1-3, 4-6',
    category: 'light',
    lockedPeriod: 7,
  });
  add('IX', 'Raj.St / Comp / Phy.Edu', 't-mkt', {
    daysLabel: '1-2, 3-4, 5-6',
    category: 'light',
    lockedPeriod: 8,
  });

  // CLASS VIII (8 periods: Science, English, Maths [Hard] + Hindi, Sanskrit, Sst + P7 ORF (Hindi/Eng) + P8 Remedial)
  add('VIII', 'Science', 't-rlt', { category: 'hard' });
  add('VIII', 'English', 't-rsc', { category: 'hard' });
  add('VIII', 'Maths', 't-as', { category: 'hard' });
  add('VIII', 'Hindi', 't-rns', { category: 'medium' });
  add('VIII', 'Sanskrit', 't-glr', { category: 'medium' });
  add('VIII', 'Sst', 't-skr', { category: 'medium' });
  add('VIII', 'ORF (Hindi / English)', 't-rns', {
    secondaryTeacherId: 't-rsc',
    daysLabel: '1-3, 4-6',
    category: 'orf-remedial',
    lockedPeriod: 7,
  });
  add('VIII', 'Remedial', 't-rlt', {
    daysLabel: '1-6',
    category: 'orf-remedial',
    lockedPeriod: 8,
  });

  // CLASS VII (8 periods: Hindi [CT], English, Science, Maths [Hard], Sanskrit, Sst + P7 ORF + P8 Remedial)
  add('VII', 'Hindi', 't-rns', { category: 'medium' });
  add('VII', 'English', 't-rsc', { category: 'hard' });
  add('VII', 'Science', 't-rlt', { category: 'hard' });
  add('VII', 'Maths', 't-sc', { category: 'hard' });
  add('VII', 'Sanskrit', 't-glr', { category: 'medium' });
  add('VII', 'Sst', 't-skr', { category: 'medium' });
  add('VII', 'ORF (Hindi / English)', 't-skr', {
    secondaryTeacherId: 't-rsc',
    daysLabel: '1-3, 4-6',
    category: 'orf-remedial',
    lockedPeriod: 7,
  });
  add('VII', 'Remedial', 't-glr', {
    daysLabel: '1-6',
    category: 'orf-remedial',
    lockedPeriod: 8,
  });

  // CLASS VI (8 periods: English [CT], Maths, Science [Hard], Hindi, Sst, Sanskrit + P7 ORF + P8 Remedial)
  add('VI', 'English', 't-rsc', { category: 'hard' });
  add('VI', 'Maths', 't-rlt', { category: 'hard' });
  add('VI', 'Science', 't-as', { category: 'hard' });
  add('VI', 'Hindi', 't-rns', { category: 'medium' });
  add('VI', 'Sst', 't-skr', { category: 'medium' });
  add('VI', 'Sanskrit', 't-glr', { category: 'medium' });
  add('VI', 'ORF (Hindi / English)', 't-rsc', {
    secondaryTeacherId: 't-rns',
    daysLabel: '1-3, 4-6',
    category: 'orf-remedial',
    lockedPeriod: 7,
  });
  add('VI', 'Remedial', 't-mkt', {
    daysLabel: '1-6',
    category: 'orf-remedial',
    lockedPeriod: 8,
  });

  // PRIMARY 3-5 (III, IV, V share the same template — Math, English, Hindi, EVS + P7 ORF (Hindi/Eng) + P8 Remedial)
  for (const cls of ['V', 'IV', 'III']) {
    add(cls, 'Maths', 't-asc', { category: 'hard', periodsPerDay: 2 });
    add(cls, 'English', 't-cj', { category: 'hard', periodsPerDay: 2 });
    add(cls, 'EVS', 't-mr', { category: 'medium', periodsPerDay: 1 });
    add(cls, 'Hindi', 't-mr', { category: 'medium', periodsPerDay: 1 });
    add(cls, 'ORF (Hindi / English)', 't-cj', {
      daysLabel: '1-3, 4-6',
      category: 'orf-remedial',
      lockedPeriod: 7,
    });
    add(cls, 'Remedial', 't-asc', {
      daysLabel: '1-6',
      category: 'orf-remedial',
      lockedPeriod: 8,
    });
  }

  // PRIMARY 1-2 (I, II share the same template — Hindi, English, Maths, EVS + P7 ORF (Hindi/Eng) + P8 Remedial)
  for (const cls of ['II', 'I']) {
    add(cls, 'Hindi', 't-mr', { category: 'medium', periodsPerDay: 2 });
    add(cls, 'English', 't-cj', { category: 'hard', periodsPerDay: 2 });
    add(cls, 'Maths', 't-asc', { category: 'hard', periodsPerDay: 1 });
    add(cls, 'EVS', 't-mr', { category: 'medium', periodsPerDay: 1 });
    add(cls, 'ORF (Hindi / English)', 't-mr', {
      daysLabel: '1-3, 4-6',
      category: 'orf-remedial',
      lockedPeriod: 7,
    });
    add(cls, 'Remedial', 't-cj', {
      daysLabel: '1-6',
      category: 'orf-remedial',
      lockedPeriod: 8,
    });
  }

  return list;
}

export function getClassesForWings(wings: SchoolWing[]): string[] {
  return ALL_CLASS_META.filter((c) => wings.includes(c.wing)).map((c) => c.id);
}

interface PendingTask {
  mapping: ClassSubjectMapping;
  classId: string;
  occurrence: number;
  priorityScore: number;
}

/**
 * Generates an 8-period Rajasthan Government School Timetable with:
 * 1. First Lecture (P1) = Class Teacher for every class
 * 2. Hard Subjects First (English, Math, Science for 6-10; Math/English for 1-5) in morning pre-recess periods
 * 3. Parallel Political Science / Economics in Class 11 & 12 occupying the same period with both teachers free
 * 4. ORF (Hindi / English) & Remedial placed in P7 & P8 for 1-5 and 6-8
 * 5. Class 1-2 Same Timetable & Class 3-5 Same Timetable (synced automatically!)
 * 6. Teacher Period Preferences (Prefer Morning, Prefer Afternoon, Lock Period, Avoid Period)
 * 7. Zero teacher clashes across every period (checking both primary & parallel secondary teacher)
 */
export function generateSchoolTimetable(params: {
  wings: SchoolWing[];
  teachers: TeacherRecord[];
  classTeachers: Record<string, string>;
  mappings: ClassSubjectMapping[];
  preferences: PeriodPreferenceRule[];
  rules: TimetableRuleConfig;
  manualOverrides: Record<string, TimetableCell>; // key `${classId}::${pIdx}`
  seed: number;
}): TimetableResult {
  const { wings, teachers, classTeachers, mappings, preferences, rules, manualOverrides, seed } = params;
  const PERIODS = 8;
  const activeClasses = getClassesForWings(wings);

  const teacherMap = new Map<string, TeacherRecord>();
  teachers.forEach((t) => teacherMap.set(t.id, t));

  const grid: Record<string, (TimetableCell | null)[]> = {};
  activeClasses.forEach((cls) => {
    grid[cls] = Array.from({ length: PERIODS }, () => null);
  });

  // Determine which classes are "leader" vs "mirrored" for 1-2 and 3-5 sync rules
  // Leader for 1-2: 'I' (or 'II' if 'I' missing) -> mirrors to 'II'
  // Leader for 3-5: 'III' (or 'IV'/'V') -> mirrors to 'IV' and 'V'
  const mirroredInto = new Map<string, string[]>(); // leader -> followers
  const isFollower = new Set<string>();

  if (rules.syncClass1And2 && activeClasses.includes('I') && activeClasses.includes('II')) {
    mirroredInto.set('I', ['II']);
    isFollower.add('II');
  }
  if (rules.syncClass3To5 && activeClasses.includes('III')) {
    const followers = ['IV', 'V'].filter((c) => activeClasses.includes(c));
    if (followers.length > 0) {
      mirroredInto.set('III', followers);
      followers.forEach((f) => isFollower.add(f));
    }
  }

  const solveClasses = activeClasses.filter((c) => !isFollower.has(c));

  // Track busy teachers per period: busy[pIdx] = Set<teacherId>
  // Note: for synced primary groups (1-2 combined, 3-5 combined), the same teacher teaches the combined group in that period, so only 1 teacher slot is booked!
  const busy: Set<string>[] = Array.from({ length: PERIODS }, () => new Set<string>());

  const getInvolvedTeacherIds = (m: ClassSubjectMapping): string[] => {
    const ids: string[] = [];
    if (m.teacherId && teacherMap.has(m.teacherId)) ids.push(m.teacherId);
    if (
      m.secondaryTeacherId &&
      teacherMap.has(m.secondaryTeacherId) &&
      (m.isParallel || rules.parallelPolEco)
    ) {
      // For parallel Pol.Sci/Eco BOTH teachers are teaching simultaneously so both are busy in that period.
      // For split-day (1-3, 4-6) like ORF (Hindi/Eng), we also prefer both free, or fallback to primary free.
      if (m.isParallel) {
        ids.push(m.secondaryTeacherId);
      }
    }
    return ids;
  };

  const buildCell = (m: ClassSubjectMapping, isClassTeacherSlot: boolean): TimetableCell => {
    const t1 = teacherMap.get(m.teacherId);
    const t2 = m.secondaryTeacherId ? teacherMap.get(m.secondaryTeacherId) : undefined;
    const isParallel = Boolean(m.isParallel && rules.parallelPolEco && m.secondarySubject);
    return {
      mappingId: m.id,
      subject: isParallel ? `${m.subject} / ${m.secondarySubject}` : m.subject,
      secondarySubject: m.secondarySubject,
      teacherId: m.teacherId,
      teacherName: t1?.name ?? 'Staff',
      teacherCode: t1?.shortCode ?? 'STF',
      secondaryTeacherId: t2?.id,
      secondaryTeacherName: t2?.name,
      secondaryTeacherCode: t2?.shortCode,
      isParallel,
      isClassTeacherSlot,
      daysLabel: m.daysLabel || '1-6',
      category: m.category,
    };
  };

  const bookSlot = (cls: string, pIdx: number, cell: TimetableCell) => {
    grid[cls][pIdx] = cell;
    if (cell.teacherId) busy[pIdx].add(cell.teacherId);
    if (cell.isParallel && cell.secondaryTeacherId) {
      busy[pIdx].add(cell.secondaryTeacherId);
    }
  };

  // Step 0: Apply Manual Overrides first
  solveClasses.forEach((cls) => {
    for (let pIdx = 0; pIdx < PERIODS; pIdx++) {
      const override = manualOverrides[`${cls}::${pIdx}`];
      if (override) {
        bookSlot(cls, pIdx, { ...override, isManualOverride: true });
      }
    }
  });

  // Build pending tasks per class
  const classTasks = new Map<string, PendingTask[]>();
  solveClasses.forEach((cls) => {
    const clsMappings = mappings.filter((m) => m.classId === cls);
    const expanded: PendingTask[] = [];
    clsMappings.forEach((m) => {
      const count = Math.max(1, Math.min(4, m.periodsPerDay || 1));
      for (let occ = 0; occ < count; occ++) {
        // Compute priority score (higher = placed earlier in solver)
        // Hard Subjects & Locked slots place FIRST so English/Maths/Science claim P1-P4 before medium subjects!
        let score = 50;
        if (m.category === 'hard') score += rules.hardSubjectsFirst ? 130 : 15;
        if (m.lockedPeriod) score += 110;
        if (m.category === 'parallel') score += 90; // needs 2 teachers free simultaneously
        if (m.category === 'orf-remedial') score += 75; // targeted at P7-P8
        if (m.category === 'medium') score += 20;
        if (m.category === 'light') score += 5;
        expanded.push({ mapping: m, classId: cls, occurrence: occ, priorityScore: score });
      }
    });
    classTasks.set(cls, expanded);
  });

  const consumedTaskKeys = new Set<string>();
  const taskKey = (t: PendingTask) => `${t.classId}::${t.mapping.id}::${t.occurrence}`;

  // Step 1: Class Teacher First Period (Period 1 = index 0)
  if (rules.classTeacherFirstPeriod) {
    solveClasses.forEach((cls) => {
      if (grid[cls][0] !== null) return;
      const ctId = classTeachers[cls];
      if (!ctId || !teacherMap.has(ctId)) return;

      const tasks = classTasks.get(cls) ?? [];
      // Find a task in this class taught by the Class Teacher (prefer Hard subject first, then parallel/medium)
      const ctCandidates = tasks
        .filter((t) => {
          const m = t.mapping;
          const teaches = m.teacherId === ctId || (m.isParallel && m.secondaryTeacherId === ctId);
          return teaches && m.category !== 'orf-remedial';
        })
        .sort((a, b) => {
          const aHard = a.mapping.category === 'hard' ? 1 : 0;
          const bHard = b.mapping.category === 'hard' ? 1 : 0;
          return bHard - aHard;
        });

      const chosen = ctCandidates[0];
      if (chosen) {
        const neededIds = getInvolvedTeacherIds(chosen.mapping);
        const allFree = neededIds.every((id) => !busy[0].has(id));
        if (allFree) {
          bookSlot(cls, 0, buildCell(chosen.mapping, true));
          consumedTaskKeys.add(taskKey(chosen));
          return;
        }
      }

      // If the class teacher isn't mapped to a subject in this class yet (or busy), still place them in P1 with their primary subject if free!
      const ctTeacher = teacherMap.get(ctId)!;
      if (!busy[0].has(ctId)) {
        bookSlot(cls, 0, {
          mappingId: `ct-auto-${cls}`,
          subject: ctTeacher.primarySubject || 'General',
          teacherId: ctTeacher.id,
          teacherName: ctTeacher.name,
          teacherCode: ctTeacher.shortCode,
          isParallel: false,
          isClassTeacherSlot: true,
          daysLabel: '1-6',
          category: inferSubjectCategory(ctTeacher.primarySubject || '', cls),
        });
      }
    });
  }

  // Helper: Check if a teacher has preference rules for a period
  const getPreferenceBonus = (teacherId: string, cls: string, pIdx: number): { allowed: boolean; score: number } => {
    const pNum = pIdx + 1;
    let score = 0;
    let allowed = true;

    for (const pref of preferences) {
      if (pref.teacherId !== teacherId) continue;
      if (pref.classId && pref.classId !== cls) continue;

      if (pref.mode === 'avoid-period' && pref.period === pNum) {
        allowed = false;
      } else if (pref.mode === 'lock-period' && pref.period === pNum) {
        score += 120;
      } else if (pref.mode === 'prefer-morning') {
        score += pIdx < rules.recessAfter ? 35 : -15;
      } else if (pref.mode === 'prefer-afternoon') {
        score += pIdx >= rules.recessAfter ? 35 : -15;
      }
    }
    return { allowed, score };
  };

  // Helper: score how desirable period `pIdx` is for a given PendingTask
  const scorePeriodForTask = (task: PendingTask, pIdx: number): number => {
    const m = task.mapping;
    const cls = task.classId;
    const pNum = pIdx + 1;
    let score = 0;

    // Locked period preference on mapping
    if (m.lockedPeriod) {
      if (m.lockedPeriod === pNum) score += 200;
      else score -= 80;
    }

    // ORF & Remedial strictly last two periods (P7 & P8)
    if (m.category === 'orf-remedial' && rules.orfRemedialLastTwo) {
      if (pIdx === 6 || pIdx === 7) {
        score += 180;
        // Prefer ORF in P7 and Remedial in P8
        if (m.subject.toLowerCase().includes('orf') && pIdx === 6) score += 25;
        if (m.subject.toLowerCase().includes('remedial') && pIdx === 7) score += 25;
      } else {
        score -= 120;
      }
    }

    // Hard subjects FIRST (pre-recess morning periods P1..P4, earlier = higher score)
    if (m.category === 'hard') {
      if (rules.hardSubjectsFirst) {
        if (pIdx < rules.recessAfter) {
          score += 140 - pIdx * 18; // P1=140, P2=122, P3=104, P4=86
        } else {
          score -= 60 + pIdx * 5;
        }
      } else {
        score += 20 - pIdx * 2;
      }
    }

    // Medium subjects: middle periods (P2..P6)
    if (m.category === 'medium') {
      if (pIdx >= 1 && pIdx <= 5) score += 50;
      else score += 15;
    }

    // Light subjects: afternoon post-recess periods (P5..P8)
    if (m.category === 'light') {
      if (pIdx >= rules.recessAfter) score += 70 + pIdx * 4;
      else score -= 35;
    }

    // Parallel electives (XI-XII Pol.Sci/Eco): spread across day, avoid consecutive same subject if 2 periods/day
    if (m.category === 'parallel') {
      score += 40;
    }

    // Avoid consecutive identical subject in same class when a mapping has 2 periods/day (e.g. Geography in XII)
    const prevCell = pIdx > 0 ? grid[cls][pIdx - 1] : null;
    const nextCell = pIdx < PERIODS - 1 ? grid[cls][pIdx + 1] : null;
    if (prevCell?.mappingId === m.id || nextCell?.mappingId === m.id) {
      score -= 45;
    }

    // Teacher Period Preferences
    const prefCheck = getPreferenceBonus(m.teacherId, cls, pIdx);
    score += prefCheck.score;
    if (!prefCheck.allowed) score -= 500;

    if (m.isParallel && m.secondaryTeacherId) {
      const pref2 = getPreferenceBonus(m.secondaryTeacherId, cls, pIdx);
      score += pref2.score;
      if (!pref2.allowed) score -= 500;
    }

    // Small deterministic tie-breaker based on seed so "Auto Shuffle" explores valid alternatives
    const hash = ((cls.charCodeAt(0) * 31 + pIdx * 17 + m.id.charCodeAt(m.id.length - 1) * 13 + seed * 29) % 11) - 5;
    return score + hash * 0.4;
  };

  // Collect all remaining tasks sorted by priority (Locked -> Parallel -> Hard -> ORF/Remedial -> Medium -> Light)
  const remainingTasks: PendingTask[] = [];
  solveClasses.forEach((cls, cIdx) => {
    const tasks = (classTasks.get(cls) ?? []).filter((t) => !consumedTaskKeys.has(taskKey(t)));
    tasks.forEach((t, tIdx) => {
      remainingTasks.push({
        ...t,
        priorityScore: t.priorityScore + ((cIdx + tIdx + seed) % 5) * 0.1,
      });
    });
  });

  remainingTasks.sort((a, b) => b.priorityScore - a.priorityScore);

  const unplaced: Array<{ classId: string; subject: string; teacherName: string }> = [];

  // Step 2: Greedy Priority Placement with 1-step Swap Recovery for Zero Clashes
  for (const task of remainingTasks) {
    const cls = task.classId;
    const m = task.mapping;
    const neededTeachers = getInvolvedTeacherIds(m);

    // Find all free periods in this class where all needed teachers are free
    const candidatePeriods: Array<{ pIdx: number; score: number }> = [];
    for (let pIdx = 0; pIdx < PERIODS; pIdx++) {
      if (grid[cls][pIdx] !== null) continue;
      if (neededTeachers.every((tid) => !busy[pIdx].has(tid))) {
        candidatePeriods.push({ pIdx, score: scorePeriodForTask(task, pIdx) });
      }
    }

    if (candidatePeriods.length > 0) {
      candidatePeriods.sort((a, b) => b.score - a.score);
      bookSlot(cls, candidatePeriods[0].pIdx, buildCell(m, false));
      consumedTaskKeys.add(taskKey(task));
      continue;
    }

    // Swap Recovery: look for an empty slot `pEmpty` in `cls` and an occupied non-CT, non-override slot `pOcc` in `cls`
    // where `task` fits in `pOcc` (teachers free at `pOcc`) AND the occupant of `pOcc` fits in `pEmpty` (its teachers free at `pEmpty`)!
    let recovered = false;
    const emptySlots: number[] = [];
    for (let pIdx = 0; pIdx < PERIODS; pIdx++) {
      if (grid[cls][pIdx] === null) emptySlots.push(pIdx);
    }

    for (const pEmpty of emptySlots) {
      if (recovered) break;
      for (let pOcc = 0; pOcc < PERIODS; pOcc++) {
        const occ = grid[cls][pOcc];
        if (!occ || occ.isClassTeacherSlot || occ.isManualOverride) continue;

        const occTeachers = [occ.teacherId, ...(occ.isParallel && occ.secondaryTeacherId ? [occ.secondaryTeacherId] : [])];
        const occCanMoveToEmpty = occTeachers.every((tid) => !busy[pEmpty].has(tid));
        if (!occCanMoveToEmpty) continue;

        // Check if `task`'s teachers are free at `pOcc` once `occ` leaves `pOcc`
        const taskCanTakeOcc = neededTeachers.every(
          (tid) => !busy[pOcc].has(tid) || occTeachers.includes(tid)
        );
        if (!taskCanTakeOcc) continue;

        // Perform the swap cleanly!
        occTeachers.forEach((tid) => busy[pOcc].delete(tid));
        grid[cls][pOcc] = null;

        bookSlot(cls, pEmpty, occ);
        bookSlot(cls, pOcc, buildCell(m, false));
        consumedTaskKeys.add(taskKey(task));
        recovered = true;
        break;
      }
    }

    if (!recovered) {
      const t1 = teacherMap.get(m.teacherId);
      unplaced.push({
        classId: cls,
        subject: m.isParallel && m.secondarySubject ? `${m.subject} / ${m.secondarySubject}` : m.subject,
        teacherName: t1?.name ?? 'Teacher',
      });
    }
  }

  // Step 3: Mirror Class 1-2 & Class 3-5 Synchronized Timetables
  mirroredInto.forEach((followers, leader) => {
    const leaderRow = grid[leader];
    followers.forEach((follower) => {
      grid[follower] = leaderRow.map((cell) => (cell ? { ...cell } : null));
    });
  });

  // Step 4: Build Teacher-Wise Schedule & Compute Compliance Audit Stats
  const teacherSchedule: Record<string, (TeacherPeriodSlot | null)[]> = {};
  teachers.forEach((t) => {
    teacherSchedule[t.id] = Array.from({ length: PERIODS }, () => null);
  });

  const displayClassLabel = (cls: string): string => {
    if (cls === 'I' && mirroredInto.has('I')) return 'I–II';
    if (cls === 'III' && mirroredInto.has('III')) return 'III–V';
    return cls;
  };

  let clashes = 0;
  // Build teacherSchedule over solveClasses (so combined I-II or III-V shows cleanly as 'I–II' / 'III–V' without false clash)
  solveClasses.forEach((cls) => {
    const clsLabel = displayClassLabel(cls);
    grid[cls].forEach((cell, pIdx) => {
      if (!cell) return;
      if (teacherSchedule[cell.teacherId]) {
        if (teacherSchedule[cell.teacherId][pIdx] !== null) {
          clashes += 1;
        } else {
          teacherSchedule[cell.teacherId][pIdx] = {
            classId: clsLabel,
            subject: cell.isParallel ? cell.subject.split('/')[0].trim() : cell.subject,
            daysLabel: cell.daysLabel,
            isClassTeacherSlot: cell.isClassTeacherSlot,
            isParallel: cell.isParallel,
          };
        }
      }
      if (cell.isParallel && cell.secondaryTeacherId && teacherSchedule[cell.secondaryTeacherId]) {
        if (teacherSchedule[cell.secondaryTeacherId][pIdx] !== null) {
          clashes += 1;
        } else {
          teacherSchedule[cell.secondaryTeacherId][pIdx] = {
            classId: clsLabel,
            subject: cell.secondarySubject || cell.subject,
            daysLabel: cell.daysLabel,
            isClassTeacherSlot: false,
            isParallel: true,
          };
        }
      }
    });
  });

  let filledSlots = 0;
  let classTeacherP1Matched = 0;
  let classTeacherP1Total = 0;
  let hardTotal = 0;
  let hardPreRecess = 0;
  let parallelPolEcoSynced = 0;
  let orfTotal = 0;
  let orfInLastTwo = 0;

  activeClasses.forEach((cls) => {
    if (classTeachers[cls]) classTeacherP1Total += 1;
    if (grid[cls][0]?.isClassTeacherSlot) classTeacherP1Matched += 1;

    grid[cls].forEach((cell, pIdx) => {
      if (!cell) return;
      filledSlots += 1;
      if (cell.category === 'hard') {
        hardTotal += 1;
        if (pIdx < rules.recessAfter) hardPreRecess += 1;
      }
      if (cell.isParallel) {
        parallelPolEcoSynced += 1;
      }
      if (cell.category === 'orf-remedial') {
        orfTotal += 1;
        if (pIdx >= 6) orfInLastTwo += 1;
      }
    });
  });

  return {
    activeClasses,
    grid,
    teacherSchedule,
    stats: {
      totalSlots: activeClasses.length * PERIODS,
      filledSlots,
      classTeacherP1Matched,
      classTeacherP1Total,
      hardPreRecessPct: hardTotal > 0 ? Math.round((hardPreRecess / hardTotal) * 100) : 100,
      hardTotal,
      hardPreRecess,
      parallelPolEcoSynced,
      clashes,
      orfRemedialInLastTwoPct: orfTotal > 0 ? Math.round((orfInLastTwo / orfTotal) * 100) : 100,
    },
    unplaced,
  };
}
