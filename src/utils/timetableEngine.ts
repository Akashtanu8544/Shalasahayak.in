export type SchoolWing = '1-5' | '6-8' | '9-12';

export type SeniorStream = 'arts' | 'science' | 'both';

export type PrimaryGroupMode = '1_23_45' | '12_35' | 'individual';

export type SubjectCategory = 'hard' | 'medium' | 'light' | 'parallel' | 'orf-remedial';

export interface TeacherRecord {
  id: string;
  name: string;
  shortCode: string;
  primarySubject: string;
  designation?: string;
}

export interface SplitPeriodPart {
  subject: string;
  teacherId: string;
  /** Number of days per week for this part (2 or 3) */
  days: 2 | 3;
  /** Optional explicit day range such as '1-2', '3-4', '5-6', '1-3', '4-6' */
  daysRange?: string;
}

export interface TimetableSplitCellPart {
  subject: string;
  teacherId: string;
  teacherName: string;
  teacherCode: string;
  days: 2 | 3;
  daysRange: string;
}

export interface ClassSubjectMapping {
  id: string;
  classId: string;
  subject: string;
  teacherId: string;
  /** Optional second teacher for parallel subjects (Pol.Sci/Eco, Maths/Biology) or split-day ORF/Remedial */
  secondaryTeacherId?: string;
  secondarySubject?: string;
  isParallel?: boolean;
  /** Optional shared split-week parts (e.g. 2d Computer + 2d Library + 2d Physical Education in ONE period) */
  splitParts?: SplitPeriodPart[];
  /** Days label as printed on Rajasthan Govt timetables: e.g. '1-6', '1-2, 3-4, 5-6', '2 Days', '3 Days', '6 Days' */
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
  primaryGroupMode: PrimaryGroupMode;
  seniorStream: SeniorStream;
  orfRemedialLastTwo: boolean;
  parallelElectives11to12: boolean;
  /** 9-10 Computer / Physical Education / Library in P8 + optional weekly P8 for 9-12 */
  optionalLastPeriod9to12: boolean;
  recessAfter: number; // used internally for morning hard-subject priority (default 4)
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
  /** Present when multiple partial-week subjects (e.g. 2d Comp + 2d Lib + 2d Phy.Edu) share this single period */
  splitParts?: TimetableSplitCellPart[];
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
  parallelSynced: number;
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
  stream?: 'arts' | 'science';
}

export const ALL_CLASS_META: ClassMeta[] = [
  { id: 'XII-Sci', labelEn: 'Class XII (Science)', labelHi: 'कक्षा 12 (विज्ञान)', shortRoman: 'XII-Sci', wing: '9-12', stream: 'science' },
  { id: 'XI-Sci', labelEn: 'Class XI (Science)', labelHi: 'कक्षा 11 (विज्ञान)', shortRoman: 'XI-Sci', wing: '9-12', stream: 'science' },
  { id: 'XII', labelEn: 'Class XII (Arts)', labelHi: 'कक्षा 12 (कला)', shortRoman: 'XII', wing: '9-12', stream: 'arts' },
  { id: 'XI', labelEn: 'Class XI (Arts)', labelHi: 'कक्षा 11 (कला)', shortRoman: 'XI', wing: '9-12', stream: 'arts' },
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
  primaryGroupMode: '1_23_45',
  seniorStream: 'arts',
  orfRemedialLastTwo: true,
  parallelElectives11to12: true,
  optionalLastPeriod9to12: true,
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
    (s.includes('pol') && (s.includes('eco') || s.includes('/'))) ||
    (s.includes('math') && s.includes('bio'))
  ) {
    return 'parallel';
  }
  if (s.includes('orf') || s.includes('remedial') || s.includes('उपचारात्मक')) {
    return 'orf-remedial';
  }
  const isSixToTen = ['VI', 'VII', 'VIII', 'IX', 'X'].includes(classId);
  const isPrimary = ['I', 'II', 'III', 'IV', 'V'].includes(classId);
  if (
    (isSixToTen &&
      (s.includes('math') ||
        s.includes('science') ||
        s.includes('english') ||
        s.includes('गणित') ||
        s.includes('विज्ञान') ||
        s.includes('अंग्रेजी'))) ||
    (isPrimary &&
      (s.includes('math') || s.includes('english') || s.includes('गणित') || s.includes('अंग्रेजी')))
  ) {
    return 'hard';
  }
  if (
    s.includes('english') ||
    s.includes('math') ||
    s.includes('science') ||
    s.includes('physics') ||
    s.includes('chemistry') ||
    s.includes('biology')
  ) {
    return 'hard';
  }
  if (
    s.includes('computer') ||
    s.includes('library') ||
    s.includes('supw') ||
    s.includes('game') ||
    s.includes('phy. edu') ||
    s.includes('physical') ||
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
    { id: 't-slp', name: 'Sh. Sohan Lal Prajapat', shortCode: 'SLP', primarySubject: 'Geography', designation: 'Lecturer (Geography)' },
    { id: 't-opc', name: 'Sh. Om Prakash Choudhary', shortCode: 'OPC', primarySubject: 'Hindi / Hindi Lit.', designation: 'Lecturer (Hindi)' },
    { id: 't-dk', name: 'Sh. Dinesh Kumar', shortCode: 'DK', primarySubject: 'Political Science', designation: 'Lecturer (Pol.Sci)' },
    { id: 't-ms', name: 'Sh. Mahendra Singh', shortCode: 'MS', primarySubject: 'Economics / Sst', designation: 'Lecturer (Economics)' },
    { id: 't-phy', name: 'Sh. Rajeshwar Verma', shortCode: 'RV', primarySubject: 'Physics', designation: 'Lecturer (Physics)' },
    { id: 't-chm', name: 'Smt. Kavita Sharma', shortCode: 'KS', primarySubject: 'Chemistry', designation: 'Lecturer (Chemistry)' },
    { id: 't-mth', name: 'Sh. Pawan Kumar Gupta', shortCode: 'PKG', primarySubject: 'Mathematics (Sr.)', designation: 'Lecturer (Maths)' },
    { id: 't-bio', name: 'Smt. Neha Agarwal', shortCode: 'NA', primarySubject: 'Biology', designation: 'Lecturer (Biology)' },
    { id: 't-as', name: 'Sh. Ashok Sharma', shortCode: 'AS', primarySubject: 'Science / Maths', designation: 'Sr. Teacher (Science)' },
    { id: 't-sc', name: 'Sh. Sunil Chauhan', shortCode: 'SC', primarySubject: 'Maths', designation: 'Sr. Teacher (Maths)' },
    { id: 't-glr', name: 'Sh. Girdhari Lal Regar', shortCode: 'GLR', primarySubject: 'Sanskrit', designation: 'Sr. Teacher (Sanskrit)' },
    { id: 't-skr', name: 'Sh. Satish Kumar Rao', shortCode: 'SKR', primarySubject: 'Sst / Hindi', designation: 'Sr. Teacher (Sst)' },
    { id: 't-rlt', name: 'Smt. Rekha Lata Tailor', shortCode: 'RLT', primarySubject: 'Science / Maths', designation: 'Teacher L-2 (Sci-Math)' },
    { id: 't-rsc', name: 'Sh. Rajeshwar Singh Chauhan', shortCode: 'RSC', primarySubject: 'English', designation: 'Teacher L-2 (English)' },
    { id: 't-rns', name: 'Sh. Ram Niwas Saini', shortCode: 'RNS', primarySubject: 'Hindi / Sst', designation: 'Teacher L-2 (Hindi)' },
    { id: 't-mkt', name: 'Sh. Mukesh Kumar Tiwari', shortCode: 'MKT', primarySubject: 'Phy. Edu / Library', designation: 'PTI' },
    { id: 't-cmp', name: 'Sh. Vikas Meena', shortCode: 'VM', primarySubject: 'Computer / Library', designation: 'Computer Instructor' },
    { id: 't-lib', name: 'Sh. Mahesh Chand Sharma', shortCode: 'MCS', primarySubject: 'Library / Computer', designation: 'Librarian' },
    { id: 't-asc', name: 'Sh. Anil Singh Charan', shortCode: 'ASC', primarySubject: 'Maths / English (L-1)', designation: 'Teacher L-1' },
    { id: 't-mr', name: 'Smt. Meena Rathore', shortCode: 'MR', primarySubject: 'Hindi / EVS (L-1)', designation: 'Teacher L-1' },
    { id: 't-cj', name: 'Smt. Chanchal Jain', shortCode: 'CJ', primarySubject: 'English / EVS (L-1)', designation: 'Teacher L-1' },
  ];
}

export function createInitialClassTeachers(): Record<string, string> {
  return {
    'XII-Sci': 't-phy',
    'XI-Sci': 't-chm',
    XII: 't-sk',
    XI: 't-dk',
    X: 't-glr',
    IX: 't-opc',
    VIII: 't-rlt',
    VII: 't-rns',
    VI: 't-rsc',
    V: 't-asc',
    IV: 't-asc',
    III: 't-cj',
    II: 't-cj',
    I: 't-mr',
  };
}

/**
 * Default Subject & Class Mappings strictly following the user's Rajasthan rules:
 * - 11-12 Arts: English, Hindi Literature, Hindi, Geography, Political Science / Economics (Parallel!) + Optional P8 (Computer/Phy.Edu/Library 1/wk)
 * - 11-12 Science: English, Hindi, Physics, Chemistry, Maths / Biology (Parallel!) + Optional P8 (Computer/Phy.Edu/Library 1/wk)
 * - 9-10: Science, Maths, English, Sst, Hindi, Sanskrit + P7 Sci/Maths + P8 Computer / Physical Education / Library
 * - 6-8: Science, Maths, English, Sst, Hindi, Sanskrit + P7 ORF (Hindi/English) + P8 Remedial
 * - 1-5: Hindi, English, EVS, Maths + P7 ORF (Hindi/English) + P8 Remedial (supports 1 / 2-3 / 4-5 OR 1-2 / 3-5 OR individual!)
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

  // CLASS XII (SCIENCE STREAM — Physics, Chemistry, Maths/Biology Parallel, English, Hindi + Optional P8)
  add('XII-Sci', 'Physics', 't-phy', { category: 'hard', periodsPerDay: 2 });
  add('XII-Sci', 'Chemistry', 't-chm', { category: 'hard', periodsPerDay: 2 });
  add('XII-Sci', 'Maths', 't-mth', {
    secondarySubject: 'Biology',
    secondaryTeacherId: 't-bio',
    isParallel: true,
    category: 'parallel',
    periodsPerDay: 1,
  });
  add('XII-Sci', 'English', 't-sk', { category: 'hard', periodsPerDay: 1 });
  add('XII-Sci', 'Hindi', 't-opc', { category: 'medium', periodsPerDay: 1 });
  add('XII-Sci', 'Computer / Phy.Edu / Library', 't-mth', {
    secondaryTeacherId: 't-cmp',
    daysLabel: '1/wk (Opt.)',
    category: 'light',
    lockedPeriod: 8,
  });

  // CLASS XI (SCIENCE STREAM — Chemistry, Physics, Maths/Biology Parallel, English, Hindi + Optional P8)
  add('XI-Sci', 'Chemistry', 't-chm', { category: 'hard', periodsPerDay: 2 });
  add('XI-Sci', 'Physics', 't-phy', { category: 'hard', periodsPerDay: 2 });
  add('XI-Sci', 'Maths', 't-mth', {
    secondarySubject: 'Biology',
    secondaryTeacherId: 't-bio',
    isParallel: true,
    category: 'parallel',
    periodsPerDay: 1,
  });
  add('XI-Sci', 'English', 't-sk', { category: 'hard', periodsPerDay: 1 });
  add('XI-Sci', 'Hindi', 't-skr', { category: 'medium', periodsPerDay: 1 });
  add('XI-Sci', 'Computer / Phy.Edu / Library', 't-bio', {
    secondaryTeacherId: 't-mkt',
    daysLabel: '1/wk (Opt.)',
    category: 'light',
    lockedPeriod: 8,
  });

  // CLASS XII (ARTS STREAM — English, Geography x2, Hindi, Hindi Lit, Pol.Sci/Eco Parallel x2 + Optional P8)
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
  add('XII', 'Hindi Literature', 't-opc', { category: 'medium', periodsPerDay: 1 });
  add('XII', 'Computer / Phy.Edu / Library', 't-lib', {
    secondaryTeacherId: 't-cmp',
    daysLabel: '1/wk (Opt.)',
    category: 'light',
    lockedPeriod: 8,
  });

  // CLASS XI (ARTS STREAM — Pol.Sci/Eco Parallel x2, English, Geography x2, Hindi Lit, Hindi + Optional P8)
  add('XI', 'Political Science', 't-dk', {
    secondarySubject: 'Economics',
    secondaryTeacherId: 't-ms',
    isParallel: true,
    category: 'parallel',
    periodsPerDay: 2,
  });
  add('XI', 'English', 't-sk', { category: 'hard', periodsPerDay: 1 });
  add('XI', 'Geography', 't-slp', { category: 'medium', periodsPerDay: 2 });
  add('XI', 'Hindi Literature', 't-opc', { category: 'medium', periodsPerDay: 1 });
  add('XI', 'Hindi', 't-skr', { category: 'medium', periodsPerDay: 1 });
  add('XI', 'Computer / Phy.Edu / Library', 't-slp', {
    secondaryTeacherId: 't-mkt',
    daysLabel: '1/wk (Opt.)',
    category: 'light',
    lockedPeriod: 8,
  });

  // CLASS X (8 periods: Hard first + Sst, Hindi, Sanskrit + P7 Sci/Maths + P8 Computer / Phy.Edu / Library)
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
  add('X', 'Computer / Phy.Edu / Library', 't-cmp', {
    secondaryTeacherId: 't-mkt',
    daysLabel: '1-2, 3-4, 5-6',
    category: 'light',
    lockedPeriod: 8,
  });

  // CLASS IX (8 periods: Hard first + Hindi, Sst, Sanskrit + P7 Maths/Sci + P8 Computer / Phy.Edu / Library)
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
  add('IX', 'Computer / Phy.Edu / Library', 't-mkt', {
    secondaryTeacherId: 't-cmp',
    daysLabel: '1-2, 3-4, 5-6',
    category: 'light',
    lockedPeriod: 8,
  });

  // CLASS VIII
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

  // CLASS VII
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

  // CLASS VI
  add('VI', 'English', 't-rsc', { category: 'hard' });
  add('VI', 'Maths', 't-rlt', { category: 'hard' });
  add('VI', 'Science', 't-as', { category: 'hard' });
  add('VI', 'Hindi', 't-rns', { category: 'medium' });
  add('VI', 'Sst', 't-slp', { category: 'medium' });
  add('VI', 'Sanskrit', 't-glr', { category: 'medium' });
  add('VI', 'ORF (Hindi / English)', 't-rsc', {
    secondaryTeacherId: 't-rns',
    daysLabel: '1-3, 4-6',
    category: 'orf-remedial',
    lockedPeriod: 7,
  });
  add('VI', 'Remedial', 't-rns', {
    daysLabel: '1-6',
    category: 'orf-remedial',
    lockedPeriod: 8,
  });

  // PRIMARY IV-V (4-5 group)
  for (const cls of ['V', 'IV']) {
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

  // PRIMARY II-III (2-3 group)
  for (const cls of ['III', 'II']) {
    add(cls, 'English', 't-cj', { category: 'hard', periodsPerDay: 2 });
    add(cls, 'Maths', 't-asc', { category: 'hard', periodsPerDay: 2 });
    add(cls, 'Hindi', 't-mr', { category: 'medium', periodsPerDay: 1 });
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

  // PRIMARY I (Class 1 — balanced 8/8/8 across t-asc, t-cj, t-mr for 1 / 2-3 / 4-5)
  add('I', 'Hindi', 't-mr', { category: 'medium', periodsPerDay: 2 });
  add('I', 'Maths', 't-asc', { category: 'hard', periodsPerDay: 2 });
  add('I', 'English', 't-cj', { category: 'hard', periodsPerDay: 1 });
  add('I', 'EVS', 't-cj', { category: 'medium', periodsPerDay: 1 });
  add('I', 'ORF (Hindi / English)', 't-asc', {
    daysLabel: '1-3, 4-6',
    category: 'orf-remedial',
    lockedPeriod: 7,
  });
  add('I', 'Remedial', 't-mr', {
    daysLabel: '1-6',
    category: 'orf-remedial',
    lockedPeriod: 8,
  });

  return list;
}

export function getClassesForWings(wings: SchoolWing[], seniorStream: SeniorStream = 'arts'): string[] {
  return ALL_CLASS_META.filter((c) => {
    if (!wings.includes(c.wing)) return false;
    if (c.stream) {
      if (seniorStream === 'both') return true;
      return c.stream === seniorStream;
    }
    return true;
  }).map((c) => c.id);
}

/**
 * Returns display row groups for School-Wise Master Table & DOCX/PDF based on primaryGroupMode:
 * - '1_23_45': I, II–III, IV–V (matches user's 1/2-3/4-5 and attached Rajasthan school printout)
 * - '12_35': I–II, III–V
 * - 'individual': I, II, III, IV, V
 */
export function getSchoolDisplayRows(
  activeClasses: string[],
  primaryGroupMode: PrimaryGroupMode,
  isHi: boolean
): Array<{ label: string; classId: string; badge?: string }> {
  const rows: Array<{ label: string; classId: string; badge?: string }> = [];
  const seen = new Set<string>();

  for (const cls of activeClasses) {
    if (seen.has(cls)) continue;

    if (primaryGroupMode === '1_23_45') {
      if (['V', 'IV'].includes(cls) && activeClasses.includes('IV') && activeClasses.includes('V')) {
        rows.push({ label: 'IV–V', classId: 'IV', badge: isHi ? 'समान' : 'Same' });
        seen.add('IV');
        seen.add('V');
        continue;
      }
      if (['III', 'II'].includes(cls) && activeClasses.includes('II') && activeClasses.includes('III')) {
        rows.push({ label: 'II–III', classId: 'II', badge: isHi ? 'समान' : 'Same' });
        seen.add('II');
        seen.add('III');
        continue;
      }
    } else if (primaryGroupMode === '12_35') {
      if (
        ['V', 'IV', 'III'].includes(cls) &&
        activeClasses.includes('III') &&
        activeClasses.includes('IV') &&
        activeClasses.includes('V')
      ) {
        rows.push({ label: 'III–V', classId: 'III', badge: isHi ? 'समान' : 'Same' });
        seen.add('III');
        seen.add('IV');
        seen.add('V');
        continue;
      }
      if (['II', 'I'].includes(cls) && activeClasses.includes('I') && activeClasses.includes('II')) {
        rows.push({ label: 'I–II', classId: 'I', badge: isHi ? 'समान' : 'Same' });
        seen.add('I');
        seen.add('II');
        continue;
      }
    }

    rows.push({ label: cls, classId: cls });
    seen.add(cls);
  }

  return rows;
}

export function getSyncedPrimaryClasses(classId: string, mode: PrimaryGroupMode): string[] {
  if (mode === '1_23_45') {
    if (['II', 'III'].includes(classId)) return ['II', 'III'];
    if (['IV', 'V'].includes(classId)) return ['IV', 'V'];
    return [classId];
  }
  if (mode === '12_35') {
    if (['I', 'II'].includes(classId)) return ['I', 'II'];
    if (['III', 'IV', 'V'].includes(classId)) return ['III', 'IV', 'V'];
    return [classId];
  }
  return [classId];
}

interface PendingTask {
  mapping: ClassSubjectMapping;
  classId: string;
  occurrence: number;
  priorityScore: number;
}

export function generateSchoolTimetable(params: {
  wings: SchoolWing[];
  teachers: TeacherRecord[];
  classTeachers: Record<string, string>;
  mappings: ClassSubjectMapping[];
  preferences: PeriodPreferenceRule[];
  rules: TimetableRuleConfig;
  manualOverrides: Record<string, TimetableCell>;
  seed: number;
}): TimetableResult {
  const { wings, teachers, classTeachers, mappings, preferences, rules, manualOverrides, seed } = params;
  const PERIODS = 8;
  const activeClasses = getClassesForWings(wings, rules.seniorStream);

  const teacherMap = new Map<string, TeacherRecord>();
  teachers.forEach((t) => teacherMap.set(t.id, t));

  const grid: Record<string, (TimetableCell | null)[]> = {};
  activeClasses.forEach((cls) => {
    grid[cls] = Array.from({ length: PERIODS }, () => null);
  });

  // Determine leader/follower mirroring for Primary grouping (1 / 2-3 / 4-5 OR 1-2 / 3-5)
  const mirroredInto = new Map<string, string[]>();
  const isFollower = new Set<string>();

  if (rules.primaryGroupMode === '1_23_45') {
    if (activeClasses.includes('II') && activeClasses.includes('III')) {
      mirroredInto.set('II', ['III']);
      isFollower.add('III');
    }
    if (activeClasses.includes('IV') && activeClasses.includes('V')) {
      mirroredInto.set('IV', ['V']);
      isFollower.add('V');
    }
  } else if (rules.primaryGroupMode === '12_35') {
    if (activeClasses.includes('I') && activeClasses.includes('II')) {
      mirroredInto.set('I', ['II']);
      isFollower.add('II');
    }
    if (activeClasses.includes('III')) {
      const followers = ['IV', 'V'].filter((c) => activeClasses.includes(c));
      if (followers.length > 0) {
        mirroredInto.set('III', followers);
        followers.forEach((f) => isFollower.add(f));
      }
    }
  }

  const solveClasses = activeClasses.filter((c) => !isFollower.has(c));

  const ALL_SIX_DAYS = [0, 1, 2, 3, 4, 5];

  const parseDaysRangeToIndices = (label?: string): number[] => {
    const clean = (label ?? '').trim().toLowerCase();
    const rangeMatch = clean.match(/^(\d)\s*[-–]\s*(\d)$/);
    if (rangeMatch) {
      const start = Math.max(1, Math.min(6, Number(rangeMatch[1])));
      const end = Math.max(start, Math.min(6, Number(rangeMatch[2])));
      const arr: number[] = [];
      for (let d = start; d <= end; d++) arr.push(d - 1);
      return arr;
    }
    if (clean.startsWith('2')) return [0, 1];
    if (clean.startsWith('3')) return [0, 1, 2];
    return ALL_SIX_DAYS;
  };

  const detectPartialDayCount = (label?: string): 2 | 3 | null => {
    const clean = (label ?? '').trim().toLowerCase();
    if (clean === '2 days' || clean === '2d' || clean === '1-2' || clean === '3-4' || clean === '5-6') {
      return 2;
    }
    if (clean === '3 days' || clean === '3d' || clean === '1-3' || clean === '4-6') {
      return 3;
    }
    return null;
  };

  const resolveSplitParts = (parts: SplitPeriodPart[]): TimetableSplitCellPart[] => {
    let cursor = 1;
    return parts.map((p) => {
      const t = teacherMap.get(p.teacherId);
      const start = Math.min(6, cursor);
      const end = Math.min(6, start + p.days - 1);
      cursor = end + 1;
      const daysRange = p.daysRange && /^\d\s*[-–]\s*\d$/.test(p.daysRange.trim())
        ? p.daysRange.trim()
        : `${start}-${end}`;
      return {
        subject: p.subject,
        teacherId: p.teacherId,
        teacherName: t?.name ?? 'Staff',
        teacherCode: t?.shortCode ?? 'STF',
        days: p.days,
        daysRange,
      };
    });
  };

  // Day-level teacher occupancy: busyDays[periodIdx].get(teacherId) = Set of day indices (0..5)
  const busyDays: Array<Map<string, Set<number>>> = Array.from(
    { length: PERIODS },
    () => new Map<string, Set<number>>()
  );

  type TeacherDayReq = { teacherId: string; days: number[] };

  const getMappingTeacherReqs = (m: ClassSubjectMapping): TeacherDayReq[] => {
    if (m.splitParts && m.splitParts.length > 0) {
      const resolved = resolveSplitParts(m.splitParts);
      return resolved
        .filter((p) => p.teacherId && teacherMap.has(p.teacherId))
        .map((p) => ({
          teacherId: p.teacherId,
          days: parseDaysRangeToIndices(p.daysRange),
        }));
    }
    const reqs: TeacherDayReq[] = [];
    const days = parseDaysRangeToIndices(m.daysLabel);
    if (m.teacherId && teacherMap.has(m.teacherId)) {
      reqs.push({ teacherId: m.teacherId, days });
    }
    if (m.secondaryTeacherId && teacherMap.has(m.secondaryTeacherId) && m.isParallel) {
      reqs.push({ teacherId: m.secondaryTeacherId, days });
    }
    return reqs;
  };

  const getCellTeacherReqs = (cell: TimetableCell): TeacherDayReq[] => {
    if (cell.splitParts && cell.splitParts.length > 0) {
      return cell.splitParts
        .filter((p) => Boolean(p.teacherId))
        .map((p) => ({
          teacherId: p.teacherId,
          days: parseDaysRangeToIndices(p.daysRange),
        }));
    }
    const reqs: TeacherDayReq[] = [];
    const days = parseDaysRangeToIndices(cell.daysLabel);
    if (cell.teacherId) reqs.push({ teacherId: cell.teacherId, days });
    if (cell.isParallel && cell.secondaryTeacherId) {
      reqs.push({ teacherId: cell.secondaryTeacherId, days });
    }
    return reqs;
  };

  const isFreeForReqs = (
    pIdx: number,
    reqs: TeacherDayReq[],
    ignoreReqs: TeacherDayReq[] = []
  ): boolean => {
    // Build ignored day set per teacher (used during swap checks)
    const ignoredMap = new Map<string, Set<number>>();
    ignoreReqs.forEach((ir) => {
      const s = ignoredMap.get(ir.teacherId) ?? new Set<number>();
      ir.days.forEach((d) => s.add(d));
      ignoredMap.set(ir.teacherId, s);
    });

    for (const r of reqs) {
      const occupied = busyDays[pIdx].get(r.teacherId);
      if (!occupied || occupied.size === 0) continue;
      const ignored = ignoredMap.get(r.teacherId);
      for (const d of r.days) {
        if (occupied.has(d) && !(ignored && ignored.has(d))) {
          return false;
        }
      }
    }
    return true;
  };

  const addReqsToBusy = (pIdx: number, reqs: TeacherDayReq[]) => {
    reqs.forEach((r) => {
      const s = busyDays[pIdx].get(r.teacherId) ?? new Set<number>();
      r.days.forEach((d) => s.add(d));
      busyDays[pIdx].set(r.teacherId, s);
    });
  };

  const removeReqsFromBusy = (pIdx: number, reqs: TeacherDayReq[]) => {
    reqs.forEach((r) => {
      const s = busyDays[pIdx].get(r.teacherId);
      if (!s) return;
      r.days.forEach((d) => s.delete(d));
      if (s.size === 0) busyDays[pIdx].delete(r.teacherId);
    });
  };

  const buildCell = (m: ClassSubjectMapping, isClassTeacherSlot: boolean): TimetableCell => {
    if (m.splitParts && m.splitParts.length > 0) {
      const resolved = resolveSplitParts(m.splitParts);
      const first = resolved[0];
      return {
        mappingId: m.id,
        subject: resolved.map((p) => p.subject).join(' / '),
        teacherId: first?.teacherId ?? m.teacherId,
        teacherName: resolved.map((p) => p.teacherName).join(' / '),
        teacherCode: resolved.map((p) => p.teacherCode).join(' / '),
        isParallel: false,
        splitParts: resolved,
        isClassTeacherSlot,
        daysLabel: resolved.map((p) => p.daysRange).join(' · '),
        category: m.category,
      };
    }

    const t1 = teacherMap.get(m.teacherId);
    const t2 = m.secondaryTeacherId ? teacherMap.get(m.secondaryTeacherId) : undefined;
    const isParallel = Boolean(m.isParallel && m.secondarySubject);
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
    addReqsToBusy(pIdx, getCellTeacherReqs(cell));
  };

  // Step 0: Manual overrides first
  solveClasses.forEach((cls) => {
    for (let pIdx = 0; pIdx < PERIODS; pIdx++) {
      const override = manualOverrides[`${cls}::${pIdx}`];
      if (override) {
        bookSlot(cls, pIdx, { ...override, isManualOverride: true });
      }
    }
  });

  // Auto-pack partial-week single-period mappings (2 Days / 3 Days) in the same class into shared 6-day periods
  const packPartialWeekMappings = (cls: string, rawList: ClassSubjectMapping[]): ClassSubjectMapping[] => {
    const regular: ClassSubjectMapping[] = [];
    const partials: Array<{ m: ClassSubjectMapping; days: 2 | 3 }> = [];

    for (const m of rawList) {
      const partialDays =
        !m.isParallel && (!m.splitParts || m.splitParts.length === 0) && (m.periodsPerDay || 1) === 1
          ? detectPartialDayCount(m.daysLabel)
          : null;
      if (partialDays !== null && !m.lockedPeriod) {
        partials.push({ m, days: partialDays });
      } else {
        regular.push(m);
      }
    }

    if (partials.length < 2) {
      return rawList;
    }

    // First-Fit Decreasing bin packing into 6-day buckets (3+3=6, 2+2+2=6, 3+2=5, 2+2=4)
    const sortedPartials = [...partials].sort((a, b) => b.days - a.days);
    const buckets: Array<{ totalDays: number; items: Array<{ m: ClassSubjectMapping; days: 2 | 3 }> }> = [];

    for (const item of sortedPartials) {
      const target = buckets.find((b) => b.totalDays + item.days <= 6);
      if (target) {
        target.items.push(item);
        target.totalDays += item.days;
      } else {
        buckets.push({ totalDays: item.days, items: [item] });
      }
    }

    const packed: ClassSubjectMapping[] = [...regular];
    buckets.forEach((bucket, bIdx) => {
      if (bucket.items.length === 1) {
        packed.push(bucket.items[0].m);
        return;
      }
      let cursor = 1;
      const splitParts: SplitPeriodPart[] = bucket.items.map(({ m, days }) => {
        const start = cursor;
        const end = Math.min(6, cursor + days - 1);
        cursor = end + 1;
        return {
          subject: m.subject,
          teacherId: m.teacherId,
          days,
          daysRange: `${start}-${end}`,
        };
      });
      const first = bucket.items[0].m;
      packed.push({
        id: `auto-split-${cls}-${bIdx}-${splitParts.map((p) => p.subject).join('-')}`,
        classId: cls,
        subject: splitParts.map((p) => p.subject).join(' / '),
        teacherId: first.teacherId,
        splitParts,
        daysLabel: splitParts.map((p) => p.daysRange).join(' · '),
        periodsPerDay: 1,
        category: bucket.items.every((i) => i.m.category === 'light') ? 'light' : 'medium',
        lockedPeriod: null,
      });
    });

    return packed;
  };

  // Build pending tasks per class
  const classTasks = new Map<string, PendingTask[]>();
  solveClasses.forEach((cls) => {
    const isSenior11to12 = ['XI', 'XII', 'XI-Sci', 'XII-Sci'].includes(cls);
    const rawClsMappings = mappings.filter((m) => {
      if (m.classId !== cls) return false;
      // If optionalLastPeriod9to12 is disabled, skip optional 1/wk P8 Computer/Phy.Edu/Library in 11-12
      if (
        isSenior11to12 &&
        !rules.optionalLastPeriod9to12 &&
        m.lockedPeriod === 8 &&
        m.daysLabel.toLowerCase().includes('opt')
      ) {
        return false;
      }
      return true;
    });

    const clsMappings = packPartialWeekMappings(cls, rawClsMappings);

    const expanded: PendingTask[] = [];
    clsMappings.forEach((m) => {
      const count = Math.max(1, Math.min(4, m.periodsPerDay || 1));
      for (let occ = 0; occ < count; occ++) {
        let score = 50;
        if (m.lockedPeriod) score += 200;
        if (m.category === 'hard') score += rules.hardSubjectsFirst ? 130 : 15;
        if (m.category === 'parallel' || m.isParallel) score += 90;
        if (m.category === 'orf-remedial') score += 75;
        if (m.category === 'medium') score += 20;
        if (m.category === 'light') score += 5;
        expanded.push({ mapping: m, classId: cls, occurrence: occ, priorityScore: score });
      }
    });
    classTasks.set(cls, expanded);
  });

  const consumedTaskKeys = new Set<string>();
  const taskKey = (t: PendingTask) => `${t.classId}::${t.mapping.id}::${t.occurrence}`;

  // Step 1: Class Teacher First Period (Period 1)
  if (rules.classTeacherFirstPeriod) {
    solveClasses.forEach((cls) => {
      if (grid[cls][0] !== null) return;
      const ctId = classTeachers[cls];
      if (!ctId || !teacherMap.has(ctId)) return;

      const tasks = classTasks.get(cls) ?? [];
      const ctCandidates = tasks
        .filter((t) => {
          const m = t.mapping;
          if (m.splitParts && m.splitParts.length > 0) return false;
          const teaches = m.teacherId === ctId || (m.isParallel && m.secondaryTeacherId === ctId);
          return teaches && m.category !== 'orf-remedial' && m.lockedPeriod !== 8;
        })
        .sort((a, b) => {
          const aHard = a.mapping.category === 'hard' ? 1 : 0;
          const bHard = b.mapping.category === 'hard' ? 1 : 0;
          return bHard - aHard;
        });

      const chosen = ctCandidates[0];
      if (chosen) {
        const neededReqs = getMappingTeacherReqs(chosen.mapping);
        if (isFreeForReqs(0, neededReqs)) {
          bookSlot(cls, 0, buildCell(chosen.mapping, true));
          consumedTaskKeys.add(taskKey(chosen));
          return;
        }
      }

      const ctTeacher = teacherMap.get(ctId)!;
      if (isFreeForReqs(0, [{ teacherId: ctId, days: ALL_SIX_DAYS }])) {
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

  const getPreferenceBonus = (
    teacherId: string,
    cls: string,
    pIdx: number
  ): { allowed: boolean; score: number } => {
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

  const scorePeriodForTask = (task: PendingTask, pIdx: number): number => {
    const m = task.mapping;
    const cls = task.classId;
    const pNum = pIdx + 1;
    let score = 0;

    if (m.lockedPeriod) {
      if (m.lockedPeriod === pNum) score += 220;
      else score -= 80;
    }

    if (m.category === 'orf-remedial' && rules.orfRemedialLastTwo) {
      if (pIdx === 6 || pIdx === 7) {
        score += 180;
        if (m.subject.toLowerCase().includes('orf') && pIdx === 6) score += 25;
        if (m.subject.toLowerCase().includes('remedial') && pIdx === 7) score += 25;
      } else {
        score -= 120;
      }
    }

    if (m.category === 'hard') {
      if (rules.hardSubjectsFirst) {
        if (pIdx < rules.recessAfter) {
          score += 140 - pIdx * 18;
        } else {
          score -= 60 + pIdx * 5;
        }
      } else {
        score += 20 - pIdx * 2;
      }
    }

    if (m.category === 'medium') {
      score += pIdx >= 1 && pIdx <= 5 ? 50 : 15;
    }

    if (m.category === 'light' || (m.splitParts && m.splitParts.length > 0)) {
      score += pIdx >= rules.recessAfter ? 70 + pIdx * 5 : -35;
    }

    if (m.category === 'parallel' || m.isParallel) {
      score += 45;
    }

    const prevCell = pIdx > 0 ? grid[cls][pIdx - 1] : null;
    const nextCell = pIdx < PERIODS - 1 ? grid[cls][pIdx + 1] : null;
    if (prevCell?.mappingId === m.id || nextCell?.mappingId === m.id) {
      score -= 45;
    }

    const reqs = getMappingTeacherReqs(m);
    for (const r of reqs) {
      const prefCheck = getPreferenceBonus(r.teacherId, cls, pIdx);
      score += prefCheck.score;
      if (!prefCheck.allowed) score -= 500;
    }

    const hash =
      ((cls.charCodeAt(0) * 31 +
        pIdx * 17 +
        m.id.charCodeAt(m.id.length - 1) * 13 +
        seed * 29) %
        11) -
      5;
    return score + hash * 0.4;
  };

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

  for (const task of remainingTasks) {
    const cls = task.classId;
    const m = task.mapping;
    const neededReqs = getMappingTeacherReqs(m);

    const candidatePeriods: Array<{ pIdx: number; score: number }> = [];
    for (let pIdx = 0; pIdx < PERIODS; pIdx++) {
      if (grid[cls][pIdx] !== null) continue;
      if (isFreeForReqs(pIdx, neededReqs)) {
        candidatePeriods.push({ pIdx, score: scorePeriodForTask(task, pIdx) });
      }
    }

    if (candidatePeriods.length > 0) {
      candidatePeriods.sort((a, b) => b.score - a.score);
      bookSlot(cls, candidatePeriods[0].pIdx, buildCell(m, false));
      consumedTaskKeys.add(taskKey(task));
      continue;
    }

    // 1-step Swap Recovery for Zero Clashes
    let recovered = false;
    const emptySlots: number[] = [];
    for (let pIdx = 0; pIdx < PERIODS; pIdx++) {
      if (grid[cls][pIdx] === null) emptySlots.push(pIdx);
    }

    const lockedMappingIds = new Set(
      mappings.filter((mp) => mp.lockedPeriod !== null && mp.lockedPeriod !== undefined).map((mp) => mp.id)
    );

    for (const pEmpty of emptySlots) {
      if (recovered) break;
      for (let pOcc = 0; pOcc < PERIODS; pOcc++) {
        const occ = grid[cls][pOcc];
        if (!occ || occ.isClassTeacherSlot || occ.isManualOverride || lockedMappingIds.has(occ.mappingId)) continue;
        const occReqs = getCellTeacherReqs(occ);
        if (!isFreeForReqs(pEmpty, occReqs)) continue;
        if (!isFreeForReqs(pOcc, neededReqs, occReqs)) continue;

        removeReqsFromBusy(pOcc, occReqs);
        grid[cls][pOcc] = null;
        bookSlot(cls, pEmpty, occ);
        bookSlot(cls, pOcc, buildCell(m, false));
        consumedTaskKeys.add(taskKey(task));
        recovered = true;
        break;
      }
    }

    // 1-step Cross-Class Swap Recovery (when a single needed teacher is busy in another class at pEmpty)
    if (!recovered && neededReqs.length === 1) {
      const targetReq = neededReqs[0];
      for (const pEmpty of emptySlots) {
        if (recovered) break;
        const blockingClass = solveClasses.find((otherCls) => {
          if (otherCls === cls) return false;
          const cell = grid[otherCls][pEmpty];
          if (!cell) return false;
          const cellReqs = getCellTeacherReqs(cell);
          return cellReqs.some(
            (r) =>
              r.teacherId === targetReq.teacherId &&
              r.days.some((d) => targetReq.days.includes(d))
          );
        });
        if (!blockingClass) continue;
        const blockCell = grid[blockingClass][pEmpty];
        if (
          !blockCell ||
          blockCell.isClassTeacherSlot ||
          blockCell.isManualOverride ||
          lockedMappingIds.has(blockCell.mappingId)
        ) {
          continue;
        }
        const blockReqs = getCellTeacherReqs(blockCell);

        for (let pAlt = 0; pAlt < PERIODS; pAlt++) {
          if (pAlt === pEmpty) continue;
          const altCell = grid[blockingClass][pAlt];
          if (
            altCell &&
            (altCell.isClassTeacherSlot ||
              altCell.isManualOverride ||
              lockedMappingIds.has(altCell.mappingId))
          ) {
            continue;
          }
          const altReqs = altCell ? getCellTeacherReqs(altCell) : [];

          const blockCanMoveToAlt = isFreeForReqs(pAlt, blockReqs, altReqs);
          const altCanMoveToEmpty = isFreeForReqs(pEmpty, altReqs, blockReqs);
          const targetFreedAtEmpty = !altReqs.some(
            (r) =>
              r.teacherId === targetReq.teacherId &&
              r.days.some((d) => targetReq.days.includes(d))
          );

          if (blockCanMoveToAlt && altCanMoveToEmpty && targetFreedAtEmpty) {
            removeReqsFromBusy(pEmpty, blockReqs);
            removeReqsFromBusy(pAlt, altReqs);
            grid[blockingClass][pEmpty] = null;
            grid[blockingClass][pAlt] = null;
            bookSlot(blockingClass, pAlt, blockCell);
            if (altCell) bookSlot(blockingClass, pEmpty, altCell);
            if (isFreeForReqs(pEmpty, neededReqs)) {
              bookSlot(cls, pEmpty, buildCell(m, false));
              consumedTaskKeys.add(taskKey(task));
              recovered = true;
              break;
            } else {
              // Roll back if another class also blocked the same teacher
              removeReqsFromBusy(pAlt, blockReqs);
              if (altCell) removeReqsFromBusy(pEmpty, altReqs);
              grid[blockingClass][pAlt] = null;
              grid[blockingClass][pEmpty] = null;
              bookSlot(blockingClass, pEmpty, blockCell);
              if (altCell) bookSlot(blockingClass, pAlt, altCell);
            }
          }
        }
      }
    }

    if (!recovered) {
      const t1 = teacherMap.get(m.teacherId);
      unplaced.push({
        classId: cls,
        subject:
          m.splitParts && m.splitParts.length > 0
            ? m.splitParts.map((p) => p.subject).join(' / ')
            : m.isParallel && m.secondarySubject
              ? `${m.subject} / ${m.secondarySubject}`
              : m.subject,
        teacherName: t1?.name ?? 'Teacher',
      });
    }
  }

  // Mirror synced Primary rows
  mirroredInto.forEach((followers, leader) => {
    const leaderRow = grid[leader];
    followers.forEach((follower) => {
      grid[follower] = leaderRow.map((cell) => (cell ? { ...cell } : null));
    });
  });

  // Build Teacher-Wise Schedule & Day-Accurate Clash Stats
  const teacherSchedule: Record<string, (TeacherPeriodSlot | null)[]> = {};
  const teacherBookedDays: Record<string, Array<Set<number>>> = {};
  teachers.forEach((t) => {
    teacherSchedule[t.id] = Array.from({ length: PERIODS }, () => null);
    teacherBookedDays[t.id] = Array.from({ length: PERIODS }, () => new Set<number>());
  });

  const displayClassLabel = (cls: string): string => {
    if (rules.primaryGroupMode === '1_23_45') {
      if (cls === 'II' && mirroredInto.has('II')) return 'II–III';
      if (cls === 'IV' && mirroredInto.has('IV')) return 'IV–V';
    } else if (rules.primaryGroupMode === '12_35') {
      if (cls === 'I' && mirroredInto.has('I')) return 'I–II';
      if (cls === 'III' && mirroredInto.has('III')) return 'III–V';
    }
    return cls;
  };

  let clashes = 0;

  const recordTeacherSlot = (
    tid: string,
    pIdx: number,
    clsLabel: string,
    subject: string,
    daysLabel: string,
    isClassTeacherSlot: boolean,
    isParallel: boolean
  ) => {
    if (!teacherSchedule[tid]) return;
    const reqDays = parseDaysRangeToIndices(daysLabel);
    const booked = teacherBookedDays[tid][pIdx];
    const hasOverlap = reqDays.some((d) => booked.has(d));
    if (hasOverlap) {
      clashes += 1;
      return;
    }
    reqDays.forEach((d) => booked.add(d));
    const existing = teacherSchedule[tid][pIdx];
    if (!existing) {
      teacherSchedule[tid][pIdx] = {
        classId: clsLabel,
        subject,
        daysLabel,
        isClassTeacherSlot,
        isParallel,
      };
    } else {
      // Non-overlapping split-week periods in the same period slot — merge cleanly!
      teacherSchedule[tid][pIdx] = {
        classId: existing.classId.includes(clsLabel) ? existing.classId : `${existing.classId}, ${clsLabel}`,
        subject: `${existing.subject} (${existing.daysLabel}) + ${subject} (${daysLabel})`,
        daysLabel: `${existing.daysLabel}, ${daysLabel}`,
        isClassTeacherSlot: existing.isClassTeacherSlot || isClassTeacherSlot,
        isParallel: existing.isParallel || isParallel,
      };
    }
  };

  solveClasses.forEach((cls) => {
    const clsLabel = displayClassLabel(cls);
    grid[cls].forEach((cell, pIdx) => {
      if (!cell) return;
      if (cell.splitParts && cell.splitParts.length > 0) {
        cell.splitParts.forEach((part) => {
          recordTeacherSlot(
            part.teacherId,
            pIdx,
            clsLabel,
            part.subject,
            part.daysRange,
            false,
            false
          );
        });
        return;
      }

      recordTeacherSlot(
        cell.teacherId,
        pIdx,
        clsLabel,
        cell.isParallel ? cell.subject.split('/')[0].trim() : cell.subject,
        cell.daysLabel,
        cell.isClassTeacherSlot,
        cell.isParallel
      );

      if (cell.isParallel && cell.secondaryTeacherId) {
        recordTeacherSlot(
          cell.secondaryTeacherId,
          pIdx,
          clsLabel,
          cell.secondarySubject || cell.subject,
          cell.daysLabel,
          false,
          true
        );
      }
    });
  });

  let filledSlots = 0;
  let classTeacherP1Matched = 0;
  let classTeacherP1Total = 0;
  let hardTotal = 0;
  let hardPreRecess = 0;
  let parallelSynced = 0;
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
      if (cell.isParallel) parallelSynced += 1;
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
      parallelSynced,
      clashes,
      orfRemedialInLastTwoPct: orfTotal > 0 ? Math.round((orfInLastTwo / orfTotal) * 100) : 100,
    },
    unplaced,
  };
}
