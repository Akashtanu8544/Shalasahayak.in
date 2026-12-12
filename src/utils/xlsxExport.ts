import type { WorkBook, WorkSheet } from 'xlsx';
import type { Language } from '../types/portal';
import {
  getSchoolDisplayRows,
  type TeacherRecord,
  type TimetableCell,
  type TimetableResult,
  type TimetableRuleConfig,
} from './timetableEngine';
import {
  getCategoryLabel,
  SHIVIRA_MONTHS,
  type WorkAllocationRow,
} from './workInchargeData';

let xlsxModulePromise: Promise<typeof import('xlsx')> | null = null;

async function loadXlsx() {
  if (!xlsxModulePromise) {
    xlsxModulePromise = import('xlsx');
  }
  return xlsxModulePromise;
}

function sanitizeFileName(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'export'
  );
}

function sanitizeSheetName(raw: string, existing: Set<string>): string {
  const cleaned = raw.replace(/[:\\/?*[\]]/g, ' ').replace(/\s+/g, ' ').trim() || 'Sheet';
  let candidate = cleaned.slice(0, 31);
  let suffix = 2;
  while (existing.has(candidate.toLowerCase())) {
    const tag = ` (${suffix++})`;
    candidate = `${cleaned.slice(0, 31 - tag.length)}${tag}`;
  }
  existing.add(candidate.toLowerCase());
  return candidate;
}

function computeAutoColWidths(
  rows: (string | number)[][],
  minWidth = 10,
  maxWidth = 42,
  overrides?: Record<number, number>
): Array<{ wch: number }> {
  const colCount = rows.reduce((max, r) => Math.max(max, r.length), 0);
  const widths: Array<{ wch: number }> = [];
  for (let c = 0; c < colCount; c++) {
    if (overrides && overrides[c] !== undefined) {
      widths.push({ wch: overrides[c] });
      continue;
    }
    let best = minWidth;
    for (let r = 0; r < rows.length; r++) {
      // Skip wide banner/title rows (row 0-2 often span entire sheet)
      if (r <= 2 && rows[r].filter((v) => String(v ?? '').trim() !== '').length === 1) {
        continue;
      }
      const val = rows[r]?.[c];
      if (val === undefined || val === null) continue;
      const lines = String(val).split('\n');
      for (const line of lines) {
        best = Math.max(best, Math.min(maxWidth, line.length + 3));
      }
    }
    widths.push({ wch: best });
  }
  return widths;
}

function computeRowHeights(
  rows: (string | number)[][],
  baseHeight = 20,
  lineHeight = 15
): Array<{ hpt: number }> {
  return rows.map((row, idx) => {
    if (idx === 0) return { hpt: 26 };
    let maxLines = 1;
    for (const cell of row) {
      const count = String(cell ?? '').split('\n').length;
      if (count > maxLines) maxLines = count;
    }
    return { hpt: maxLines > 1 ? maxLines * lineHeight + 8 : baseHeight };
  });
}

function appendSheetWithLayout(
  XLSX: typeof import('xlsx'),
  wb: WorkBook,
  existingNames: Set<string>,
  rawName: string,
  rows: (string | number)[][],
  options?: {
    mergeHeaderRows?: number;
    colCount?: number;
    minWidth?: number;
    maxWidth?: number;
    colOverrides?: Record<number, number>;
    freezeRow?: number;
  }
): WorkSheet {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const totalCols =
    options?.colCount ?? rows.reduce((max, r) => Math.max(max, r.length), 1);

  if (options?.mergeHeaderRows && totalCols > 1) {
    ws['!merges'] = Array.from({ length: options.mergeHeaderRows }, (_, rIdx) => ({
      s: { r: rIdx, c: 0 },
      e: { r: rIdx, c: totalCols - 1 },
    }));
  }

  ws['!cols'] = computeAutoColWidths(
    rows,
    options?.minWidth ?? 11,
    options?.maxWidth ?? 42,
    options?.colOverrides
  );
  ws['!rows'] = computeRowHeights(rows);

  const sheetName = sanitizeSheetName(rawName, existingNames);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  return ws;
}

function downloadWorkbook(XLSX: typeof import('xlsx'), wb: WorkBook, fileName: string): void {
  const safeName = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  XLSX.writeFile(wb, safeName, { bookType: 'xlsx', compression: true });
}

// ============================================================================
// 1. SCHOOL TIMETABLE MATRICES (.xlsx)
// ============================================================================

export interface TimetableXlsxOptions {
  schoolName: string;
  peeoName: string;
  session: string;
  udiseCode: string;
  blockDistrict: string;
  mode: 'school' | 'class' | 'teacher' | 'all';
  selectedClass: string;
  showShortCodes: boolean;
  lang: Language;
  teachers: TeacherRecord[];
  classTeachers: Record<string, string>;
  result: TimetableResult;
  rules: TimetableRuleConfig;
}

function formatTimetableTeacher(cell: TimetableCell, showShortCodes: boolean): string {
  if (showShortCodes) {
    return cell.secondaryTeacherCode
      ? `${cell.teacherCode} / ${cell.secondaryTeacherCode}`
      : cell.teacherCode;
  }
  return cell.secondaryTeacherName
    ? `${cell.teacherName} / ${cell.secondaryTeacherName}`
    : cell.teacherName;
}

function buildTimetableMetaBanner(
  opts: TimetableXlsxOptions,
  sheetTitle: string
): (string | number)[][] {
  const isHi = opts.lang === 'hi';
  const metaParts = [
    opts.peeoName.trim() ? `${isHi ? 'पीईईओ' : 'PEEO'}: ${opts.peeoName.trim()}` : '',
    `${isHi ? 'सत्र' : 'Session'}: ${opts.session}`,
    opts.udiseCode.trim() ? `UDISE: ${opts.udiseCode.trim()}` : '',
    opts.blockDistrict.trim(),
  ].filter(Boolean);

  return [
    [opts.schoolName || 'Govt. Senior Secondary School, Rajasthan'],
    [sheetTitle],
    [metaParts.join('  |  ')],
    [],
  ];
}

export async function exportTimetableXlsx(opts: TimetableXlsxOptions): Promise<void> {
  const XLSX = await loadXlsx();
  const isHi = opts.lang === 'hi';
  const wb = XLSX.utils.book_new();
  const sheetNames = new Set<string>();

  const ctByTeacher = new Map<string, string[]>();
  Object.entries(opts.classTeachers).forEach(([cls, tid]) => {
    if (!tid || !opts.result.activeClasses.includes(cls)) return;
    const list = ctByTeacher.get(tid) ?? [];
    list.push(cls);
    ctByTeacher.set(tid, list);
  });

  // Sheet A: School Master Matrix
  if (opts.mode === 'school' || opts.mode === 'all') {
    const displayRows = getSchoolDisplayRows(
      opts.result.activeClasses,
      opts.rules.primaryGroupMode,
      isHi
    );
    const headerRow = [
      isHi ? 'कक्षा \\ कालांश' : 'CLASS \\ PERIOD',
      ...Array.from(
        { length: 8 },
        (_, i) => `P${i + 1}\n${opts.rules.periodTimings[i] || ''}`
      ),
    ];

    const dataRows = displayRows.map(({ label, classId }) => [
      label,
      ...(opts.result.grid[classId] ?? []).map((cell) => {
        if (!cell) return '—';
        if (cell.splitParts && cell.splitParts.length > 0) {
          return cell.splitParts
            .map(
              (p) =>
                `${p.subject} (${p.daysRange}) · ${opts.showShortCodes ? p.teacherCode : p.teacherName}`
            )
            .join('\n');
        }
        return `${cell.subject}\n(${cell.daysLabel})\n${formatTimetableTeacher(cell, opts.showShortCodes)}`;
      }),
    ]);

    const legendRows: (string | number)[][] = [
      [],
      [
        isHi ? 'शिक्षक कोड सूची (Legend)' : 'Staff Short-Code Legend',
        opts.teachers.map((t) => `${t.shortCode} = ${t.name}`).join(' | '),
      ],
      [],
      [
        isHi ? 'समय-सारणी प्रभारी' : 'Timetable In-charge',
        '',
        '',
        '',
        '',
        '',
        isHi
          ? `प्रधानाचार्य / पीईईओ (${opts.peeoName || 'PEEO'})`
          : `Principal / PEEO (${opts.peeoName || 'PEEO'})`,
      ],
    ];

    const aoa: (string | number)[][] = [
      ...buildTimetableMetaBanner(
        opts,
        isHi
          ? `विद्यालय मास्टर समय-सारणी (8 कालांश) — सत्र ${opts.session}`
          : `SCHOOL MASTER TIME TABLE MATRIX (8 PERIODS) — SESSION ${opts.session}`
      ),
      headerRow,
      ...dataRows,
      ...legendRows,
    ];

    appendSheetWithLayout(
      XLSX,
      wb,
      sheetNames,
      isHi ? 'विद्यालय मास्टर' : 'School Master Matrix',
      aoa,
      {
        mergeHeaderRows: 3,
        colCount: 9,
        minWidth: 15,
        maxWidth: 26,
        colOverrides: { 0: 18 },
      }
    );
  }

  // Sheet B: Teacher-Wise Matrix
  if (opts.mode === 'teacher' || opts.mode === 'all') {
    const headerRow = [
      isHi ? 'कोड' : 'Code',
      isHi ? 'शिक्षक का नाम' : 'Teacher Name',
      isHi ? 'मुख्य विषय' : 'Primary Subject',
      isHi ? 'कक्षाध्यापक' : 'Class Teacher',
      ...Array.from(
        { length: 8 },
        (_, i) => `P${i + 1}\n${opts.rules.periodTimings[i] || ''}`
      ),
      isHi ? 'कुल भार' : 'Load',
      isHi ? 'खाली कालांश' : 'Free Periods',
    ];

    const dataRows = opts.teachers.map((t) => {
      const slots = opts.result.teacherSchedule[t.id] ?? [];
      const load = slots.filter(Boolean).length;
      const freeList = slots
        .map((s, idx) => (s ? null : `P${idx + 1}`))
        .filter(Boolean)
        .join(', ');
      return [
        t.shortCode,
        t.name,
        t.primarySubject,
        ctByTeacher.get(t.id)?.join(', ') || '—',
        ...slots.map((s) => (s ? `${s.classId}\n${s.subject} (${s.daysLabel})` : 'Free')),
        `${load}/8`,
        freeList || '—',
      ];
    });

    const aoa: (string | number)[][] = [
      ...buildTimetableMetaBanner(
        opts,
        isHi
          ? `शिक्षक-वार समय-सारणी एवं कार्यभार मैट्रिक्स — सत्र ${opts.session}`
          : `TEACHER-WISE SCHEDULE & WORKLOAD MATRIX — SESSION ${opts.session}`
      ),
      headerRow,
      ...dataRows,
    ];

    appendSheetWithLayout(
      XLSX,
      wb,
      sheetNames,
      isHi ? 'शिक्षक-वार मैट्रिक्स' : 'Teacher-Wise Matrix',
      aoa,
      {
        mergeHeaderRows: 3,
        colCount: 14,
        minWidth: 12,
        maxWidth: 26,
        colOverrides: { 0: 8, 1: 24, 2: 18, 3: 14, 12: 9, 13: 18 },
      }
    );
  }

  // Sheet C: Class-Wise Schedule(s)
  if (opts.mode === 'class' || opts.mode === 'all') {
    const targetClasses =
      opts.mode === 'class' ? [opts.selectedClass] : opts.result.activeClasses;

    const aoa: (string | number)[][] = [
      ...buildTimetableMetaBanner(
        opts,
        opts.mode === 'class'
          ? isHi
            ? `कक्षा-वार समय-सारणी — कक्षा ${opts.selectedClass} · सत्र ${opts.session}`
            : `CLASS-WISE TIME TABLE — CLASS ${opts.selectedClass} · SESSION ${opts.session}`
          : isHi
            ? `समस्त कक्षा-वार समय-सारणी — सत्र ${opts.session}`
            : `ALL CLASS-WISE TIME TABLES — SESSION ${opts.session}`
      ),
      [
        isHi ? 'कक्षा' : 'Class',
        isHi ? 'कक्षाध्यापक' : 'Class Teacher',
        isHi ? 'कालांश' : 'Period',
        isHi ? 'समय' : 'Timing',
        isHi ? 'विषय' : 'Subject',
        isHi ? 'दिवस' : 'Days',
        isHi ? 'शिक्षक' : 'Teacher',
      ],
    ];

    targetClasses.forEach((cls) => {
      const ct = opts.teachers.find((t) => t.id === opts.classTeachers[cls]);
      const ctLabel = ct ? `${ct.name} (${ct.shortCode})` : '—';
      (opts.result.grid[cls] ?? []).forEach((cell, idx) => {
        aoa.push([
          cls,
          ctLabel,
          `P${idx + 1}`,
          opts.rules.periodTimings[idx] ?? '—',
          cell ? cell.subject : isHi ? 'खाली / पुस्तकालय' : 'Free / Library',
          cell ? cell.daysLabel : '—',
          cell
            ? cell.secondaryTeacherName
              ? `${cell.teacherName} (${cell.teacherCode}) / ${cell.secondaryTeacherName} (${cell.secondaryTeacherCode})`
              : `${cell.teacherName} (${cell.teacherCode})`
            : '—',
        ]);
      });
    });

    appendSheetWithLayout(
      XLSX,
      wb,
      sheetNames,
      opts.mode === 'class'
        ? `${isHi ? 'कक्षा' : 'Class'} ${opts.selectedClass}`
        : isHi
          ? 'कक्षा-वार विवरण'
          : 'Class-Wise Schedules',
      aoa,
      {
        mergeHeaderRows: 3,
        colCount: 7,
        minWidth: 12,
        maxWidth: 34,
      }
    );
  }

  // Sheet D: Free Teachers & Substitution Helper (included in 'all' workbook)
  if (opts.mode === 'all') {
    const headerRow = [
      isHi ? 'कालांश' : 'Period',
      isHi ? 'समय' : 'Timing',
      isHi ? 'खाली शिक्षक संख्या' : 'Free Staff Count',
      isHi ? 'व्यवस्था (Arrangement) हेतु उपलब्ध शिक्षक' : 'Available Free Teachers (For Substitution)',
    ];
    const freeRows = Array.from({ length: 8 }, (_, pIdx) => {
      const freeTeachers = opts.teachers.filter((t) => {
        const slot = opts.result.teacherSchedule[t.id]?.[pIdx];
        return !slot;
      });
      return [
        `P${pIdx + 1}`,
        opts.rules.periodTimings[pIdx] ?? '—',
        freeTeachers.length,
        freeTeachers.map((t) => `${t.name} (${t.shortCode})`).join(', ') || '—',
      ];
    });

    const aoa: (string | number)[][] = [
      ...buildTimetableMetaBanner(
        opts,
        isHi
          ? `कालांश-वार खाली शिक्षक सूची (अंतरिम व्यवस्था / Arrangement)`
          : `PERIOD-WISE FREE TEACHERS (ARRANGEMENT REGISTER)`
      ),
      headerRow,
      ...freeRows,
    ];

    appendSheetWithLayout(
      XLSX,
      wb,
      sheetNames,
      isHi ? 'खाली शिक्षक सूची' : 'Free Teachers Matrix',
      aoa,
      {
        mergeHeaderRows: 3,
        colCount: 4,
        minWidth: 14,
        maxWidth: 60,
        colOverrides: { 3: 58 },
      }
    );
  }

  const slug = sanitizeFileName(opts.schoolName || 'school').slice(0, 32);
  downloadWorkbook(XLSX, wb, `${slug}-timetable-${opts.mode}-${opts.session}.xlsx`);
}

// ============================================================================
// 2. EXAM INVIGILATION DUTY ROSTER & SEATING PLANS (.xlsx)
// ============================================================================

export interface ExamDutyRow {
  date: string;
  rooms: string[];
  reliever: string;
}

export interface ExamDutyRosterXlsxOptions {
  lang: Language;
  examTitle: string;
  schoolName: string;
  centerCode: string;
  examShift: string;
  dutyRooms: number;
  dutySchedule: ExamDutyRow[];
}

export async function exportExamDutyRosterXlsx(opts: ExamDutyRosterXlsxOptions): Promise<void> {
  const XLSX = await loadXlsx();
  const isHi = opts.lang === 'hi';
  const wb = XLSX.utils.book_new();
  const sheetNames = new Set<string>();

  // Sheet 1: Date x Room Invigilation Duty Matrix
  const headerCols = [
    isHi ? 'परीक्षा दिनांक' : 'Exam Date',
    ...Array.from({ length: opts.dutyRooms }, (_, r) =>
      isHi ? `कक्ष ${r + 1}` : `Room ${r + 1}`
    ),
    isHi ? 'रिलीवर / उड़नदस्ता' : 'Reliever / Flying',
  ];

  const metaLine = [
    opts.schoolName ? `${isHi ? 'विद्यालय / केंद्र' : 'Center'}: ${opts.schoolName}` : '',
    opts.centerCode ? `${isHi ? 'केंद्र कोड' : 'Code'}: ${opts.centerCode}` : '',
    `${isHi ? 'पारी' : 'Shift'}: ${opts.examShift}`,
    `${isHi ? 'कुल कक्ष' : 'Rooms'}: ${opts.dutyRooms}`,
  ]
    .filter(Boolean)
    .join('  |  ');

  const rosterAoa: (string | number)[][] = [
    [
      isHi
        ? 'परीक्षा वीक्षक ड्यूटी चार्ट (INVIGILATION DUTY ROSTER)'
        : 'EXAMINATION INVIGILATION DUTY ROSTER',
    ],
    [opts.examTitle],
    [metaLine],
    [],
    headerCols,
    ...opts.dutySchedule.map((row) => [row.date, ...row.rooms, row.reliever]),
    [],
    [
      isHi
        ? 'नोट: समस्त वीक्षक परीक्षा प्रारंभ से 30 मिनट पूर्व उपस्थित होकर नामांक एवं उपस्थिति पत्रक सत्यापित करेंगे।'
        : 'Note: All invigilators must report 30 minutes before exam commencement and verify roll numbers & attendance sheets.',
    ],
    [],
    [
      isHi ? 'परीक्षा प्रभारी हस्ताक्षर' : 'Exam Incharge',
      ...Array.from({ length: Math.max(0, opts.dutyRooms - 1) }, () => ''),
      isHi ? 'केंद्राधीक्षक / प्रधानाचार्य' : 'Center Superintendent / Principal',
    ],
  ];

  appendSheetWithLayout(
    XLSX,
    wb,
    sheetNames,
    isHi ? 'वीक्षक ड्यूटी रोस्टर' : 'Invigilation Duty Roster',
    rosterAoa,
    {
      mergeHeaderRows: 3,
      colCount: headerCols.length,
      minWidth: 16,
      maxWidth: 28,
    }
  );

  // Sheet 2: Staff-Wise Duty Count & Rotation Audit
  const staffMap = new Map<
    string,
    { roomDuties: number; relieverDuties: number; schedule: string[] }
  >();

  opts.dutySchedule.forEach((row) => {
    row.rooms.forEach((staffName, rIdx) => {
      const key = staffName.trim();
      if (!key) return;
      const rec = staffMap.get(key) ?? { roomDuties: 0, relieverDuties: 0, schedule: [] };
      rec.roomDuties += 1;
      rec.schedule.push(`${row.date} (Room ${rIdx + 1})`);
      staffMap.set(key, rec);
    });
    const relKey = row.reliever.trim();
    if (relKey) {
      const rec = staffMap.get(relKey) ?? { roomDuties: 0, relieverDuties: 0, schedule: [] };
      rec.relieverDuties += 1;
      rec.schedule.push(`${row.date} (Reliever)`);
      staffMap.set(relKey, rec);
    }
  });

  const summaryAoa: (string | number)[][] = [
    [
      isHi
        ? 'स्टाफ़-वार परीक्षा ड्यूटी सारांश (संतुलन जांच)'
        : 'STAFF-WISE INVIGILATION DUTY SUMMARY',
    ],
    [opts.examTitle],
    [metaLine],
    [],
    [
      '#',
      isHi ? 'वीक्षक का नाम' : 'Staff / Invigilator Name',
      isHi ? 'कक्ष ड्यूटी' : 'Room Duties',
      isHi ? 'रिलीवर ड्यूटी' : 'Reliever Duties',
      isHi ? 'कुल ड्यूटी' : 'Total Duties',
      isHi ? 'आवंटित दिनांक एवं कक्ष विवरण' : 'Assigned Dates & Rooms',
      isHi ? 'हस्ताक्षर' : 'Signature',
    ],
    ...Array.from(staffMap.entries())
      .sort((a, b) => b[1].roomDuties + b[1].relieverDuties - (a[1].roomDuties + a[1].relieverDuties))
      .map(([name, rec], idx) => [
        idx + 1,
        name,
        rec.roomDuties,
        rec.relieverDuties,
        rec.roomDuties + rec.relieverDuties,
        rec.schedule.join(', '),
        '',
      ]),
  ];

  appendSheetWithLayout(
    XLSX,
    wb,
    sheetNames,
    isHi ? 'स्टाफ़ ड्यूटी सारांश' : 'Staff Duty Summary',
    summaryAoa,
    {
      mergeHeaderRows: 3,
      colCount: 7,
      minWidth: 12,
      maxWidth: 48,
      colOverrides: { 0: 6, 1: 24, 5: 46, 6: 16 },
    }
  );

  const slug = sanitizeFileName(opts.schoolName || opts.examTitle || 'exam').slice(0, 28);
  downloadWorkbook(XLSX, wb, `${slug}-exam-duty-roster.xlsx`);
}

export interface BoardSeatingXlsxOptions {
  lang: Language;
  examTitle: string;
  schoolName: string;
  centerCode: string;
  boardCols: number;
  rooms: Array<{ roomNo: number; grid: string[][]; range: string }>;
}

export async function exportBoardSeatingXlsx(opts: BoardSeatingXlsxOptions): Promise<void> {
  const XLSX = await loadXlsx();
  const isHi = opts.lang === 'hi';
  const wb = XLSX.utils.book_new();
  const sheetNames = new Set<string>();

  const summaryAoa: (string | number)[][] = [
    [isHi ? 'बोर्ड परीक्षा बैठक व्यवस्था सारांश' : 'BOARD EXAM SEATING ARRANGEMENT SUMMARY'],
    [opts.examTitle],
    [
      [opts.schoolName, opts.centerCode ? `Code: ${opts.centerCode}` : '']
        .filter(Boolean)
        .join('  |  '),
    ],
    [],
    [
      isHi ? 'कक्ष' : 'Room',
      isHi ? 'रोल नंबर सीमा एवं संख्या' : 'Roll Number Range & Count',
      isHi ? 'पैटर्न' : 'Seating Pattern',
    ],
    ...opts.rooms.map((rm) => [
      isHi ? `कक्ष ${rm.roomNo}` : `Room ${rm.roomNo}`,
      rm.range,
      'Zig-Zag Column Order',
    ]),
  ];

  appendSheetWithLayout(XLSX, wb, sheetNames, isHi ? 'सारांश' : 'Room Summary', summaryAoa, {
    mergeHeaderRows: 3,
    colCount: 3,
    minWidth: 16,
    maxWidth: 40,
  });

  opts.rooms.forEach((rm) => {
    const colHeaders = [
      isHi ? 'पंक्ति' : 'Row',
      ...Array.from({ length: opts.boardCols }, (_, c) => `Col ${c + 1} ${c % 2 === 0 ? '↓' : '↑'}`),
    ];
    const roomAoa: (string | number)[][] = [
      [
        `${opts.schoolName || 'Exam Center'} — ${isHi ? `परीक्षा कक्ष ${rm.roomNo}` : `Room ${rm.roomNo}`}`,
      ],
      [`${opts.examTitle} | ${rm.range}`],
      [isHi ? 'ब्लैकबोर्ड / वीक्षक डेस्क (पंक्ति R1 की ओर)' : 'Blackboard / Invigilator Desk (Faces Row R1)'],
      [],
      colHeaders,
      ...rm.grid.map((rowVals, rIdx) => [`R${rIdx + 1}`, ...rowVals]),
    ];

    appendSheetWithLayout(XLSX, wb, sheetNames, `Room ${rm.roomNo}`, roomAoa, {
      mergeHeaderRows: 3,
      colCount: colHeaders.length,
      minWidth: 15,
      maxWidth: 24,
    });
  });

  const slug = sanitizeFileName(opts.schoolName || 'board-exam').slice(0, 28);
  downloadWorkbook(XLSX, wb, `${slug}-board-seating-plan.xlsx`);
}

export interface LocalSeatingXlsxOptions {
  lang: Language;
  examTitle: string;
  schoolName: string;
  classA: string;
  classB: string;
  rooms: Array<{
    roomNo: number;
    benches: Array<{ benchNo: number; left: string; right: string }>;
  }>;
}

export async function exportLocalSeatingXlsx(opts: LocalSeatingXlsxOptions): Promise<void> {
  const XLSX = await loadXlsx();
  const isHi = opts.lang === 'hi';
  const wb = XLSX.utils.book_new();
  const sheetNames = new Set<string>();

  const rows: (string | number)[][] = [];
  opts.rooms.forEach((rm) => {
    rm.benches.forEach((b) => {
      rows.push([`Room ${rm.roomNo}`, `Bench ${b.benchNo}`, b.left, b.right]);
    });
  });

  const aoa: (string | number)[][] = [
    [isHi ? 'स्थानीय परीक्षा बैठक व्यवस्था (Shared Bench)' : 'LOCAL EXAM SEATING PLAN (SHARED BENCH)'],
    [`${opts.examTitle} • ${opts.classA} + ${opts.classB}`],
    [opts.schoolName || ''],
    [],
    [
      isHi ? 'कक्ष' : 'Room',
      isHi ? 'बेंच' : 'Bench',
      `${isHi ? 'बायां स्थान' : 'Left Seat'} (${opts.classA})`,
      `${isHi ? 'दायां स्थान' : 'Right Seat'} (${opts.classB})`,
    ],
    ...rows,
  ];

  appendSheetWithLayout(
    XLSX,
    wb,
    sheetNames,
    isHi ? 'स्थानीय बैठक व्यवस्था' : 'Local Seating Plan',
    aoa,
    {
      mergeHeaderRows: 3,
      colCount: 4,
      minWidth: 14,
      maxWidth: 32,
    }
  );

  const slug = sanitizeFileName(opts.schoolName || 'local-exam').slice(0, 28);
  downloadWorkbook(XLSX, wb, `${slug}-local-seating-plan.xlsx`);
}

// ============================================================================
// 3. STAFF WORK INCHARGE / DUTY ALLOCATION ROSTER (.xlsx)
// ============================================================================

export interface StaffWorkloadSummaryRow {
  name: string;
  post: string;
  primary: WorkAllocationRow[];
  co: WorkAllocationRow[];
}

export interface WorkInchargeXlsxOptions {
  lang: Language;
  schoolName: string;
  peeoName: string;
  udiseCode: string;
  blockDistrict: string;
  session: string;
  orderNo: string;
  orderDate: string;
  allocations: WorkAllocationRow[];
  staffWorkload: StaffWorkloadSummaryRow[];
}

export async function exportWorkInchargeXlsx(opts: WorkInchargeXlsxOptions): Promise<void> {
  const XLSX = await loadXlsx();
  const isHi = opts.lang === 'hi';
  const wb = XLSX.utils.book_new();
  const sheetNames = new Set<string>();

  const schoolTitle =
    opts.schoolName ||
    (isHi
      ? 'राजकीय उच्च माध्यमिक विद्यालय, राजस्थान'
      : 'Govt. Senior Secondary School, Rajasthan');
  const metaLine = [
    opts.peeoName ? `${isHi ? 'पीईईओ' : 'PEEO'}: ${opts.peeoName}` : '',
    `${isHi ? 'क्रमांक' : 'Order No'}: ${opts.orderNo || '—'}`,
    `${isHi ? 'दिनांक' : 'Date'}: ${opts.orderDate || '—'}`,
    `${isHi ? 'सत्र' : 'Session'}: ${opts.session}`,
    opts.udiseCode ? `UDISE+: ${opts.udiseCode}` : '',
    opts.blockDistrict,
  ]
    .filter(Boolean)
    .join('  |  ');

  // Sheet 1: Complete Work Allocation Order
  const orderAoa: (string | number)[][] = [
    [schoolTitle],
    [
      isHi
        ? `विद्यालय कार्य विभाजन एवं शिविरा प्रभार आदेश — सत्र ${opts.session}`
        : `SCHOOL WORK ALLOCATION & SHIVIRA DUTY ROSTER — SESSION ${opts.session}`,
    ],
    [metaLine],
    [],
    [
      '#',
      isHi ? 'कार्य / प्रभार (English)' : 'Work / Charge (EN)',
      isHi ? 'कार्य / प्रभार (हिंदी)' : 'Work / Charge (HI)',
      isHi ? 'श्रेणी' : 'Category',
      isHi ? 'शिविरा समय-सारणी' : 'Shivira Schedule',
      isHi ? 'प्रमुख दायित्व' : 'Key Duties',
      isHi ? 'मुख्य प्रभारी' : 'Primary Incharge',
      isHi ? 'पद' : 'Post',
      isHi ? 'सह-प्रभारी' : 'Co-Incharge',
      isHi ? 'सह-प्रभारी पद' : 'Co-Incharge Post',
      isHi ? 'विशेष विवरण' : 'Remarks',
      isHi ? 'हस्ताक्षर' : 'Signature',
    ],
    ...opts.allocations.map((row, idx) => [
      idx + 1,
      row.chargeTitleEn,
      row.chargeTitleHi,
      getCategoryLabel(row.category, opts.lang),
      isHi ? row.shiviraScheduleHi : row.shiviraScheduleEn,
      isHi ? row.dutiesHi : row.dutiesEn,
      row.inchargeName.trim() || (isHi ? 'अनावंटित' : 'Unassigned'),
      row.inchargePost.trim() || '',
      row.coInchargeName.trim() || '—',
      row.coInchargePost.trim() || '',
      row.remarks.trim(),
      '',
    ]),
  ];

  appendSheetWithLayout(
    XLSX,
    wb,
    sheetNames,
    isHi ? 'कार्य विभाजन आदेश' : 'Work Allocation Order',
    orderAoa,
    {
      mergeHeaderRows: 3,
      colCount: 12,
      minWidth: 10,
      maxWidth: 38,
      colOverrides: { 0: 5, 5: 38, 11: 14 },
    }
  );

  // Sheet 2: Staff-Wise Duty Roster & Workload Balance
  const staffAoa: (string | number)[][] = [
    [schoolTitle],
    [
      isHi
        ? `स्टाफ़-वार कार्य प्रभार रोस्टर एवं कार्यभार संतुलन — सत्र ${opts.session}`
        : `STAFF-WISE DUTY ROSTER & WORKLOAD SUMMARY — SESSION ${opts.session}`,
    ],
    [metaLine],
    [],
    [
      '#',
      isHi ? 'कार्मिक का नाम' : 'Staff Name',
      isHi ? 'पद' : 'Post',
      isHi ? 'मुख्य प्रभार संख्या' : 'Primary Count',
      isHi ? 'सह-प्रभार संख्या' : 'Co-Incharge Count',
      isHi ? 'कुल प्रभार' : 'Total Charges',
      isHi ? 'मुख्य प्रभार (शिविरा समय सहित)' : 'Primary Charges (With Schedule)',
      isHi ? 'सह-प्रभार सूची' : 'Co-Incharge List',
      isHi ? 'हस्ताक्षर' : 'Signature',
    ],
    ...opts.staffWorkload.map((st, idx) => [
      idx + 1,
      st.name,
      st.post,
      st.primary.length,
      st.co.length,
      st.primary.length + st.co.length,
      st.primary.length > 0
        ? st.primary
            .map(
              (p, i) =>
                `${i + 1}. ${isHi ? p.chargeTitleHi : p.chargeTitleEn} (${isHi ? p.shiviraScheduleHi : p.shiviraScheduleEn})`
            )
            .join('\n')
        : '—',
      st.co.length > 0
        ? st.co.map((c) => `• ${isHi ? c.chargeTitleHi : c.chargeTitleEn}`).join('\n')
        : '—',
      '',
    ]),
  ];

  appendSheetWithLayout(
    XLSX,
    wb,
    sheetNames,
    isHi ? 'स्टाफ़-वार ड्यूटी रोस्टर' : 'Staff-Wise Duty Roster',
    staffAoa,
    {
      mergeHeaderRows: 3,
      colCount: 9,
      minWidth: 11,
      maxWidth: 46,
      colOverrides: { 0: 5, 1: 24, 2: 18, 6: 46, 7: 30, 8: 14 },
    }
  );

  // Sheet 3: Shivira 12-Month Duty Calendar Matrix
  const shiviraAoa: (string | number)[][] = [
    [schoolTitle],
    [
      isHi
        ? `शिविरा 12-माह सक्रिय प्रभार मैट्रिक्स — सत्र ${opts.session}`
        : `SHIVIRA 12-MONTH DUTY CALENDAR MATRIX — SESSION ${opts.session}`,
    ],
    [metaLine],
    [],
    [
      '#',
      isHi ? 'कार्य / प्रभार' : 'Work / Charge',
      isHi ? 'प्रभारी' : 'Primary Incharge',
      ...SHIVIRA_MONTHS.map((m) => (isHi ? m.hi.slice(0, 4) : m.shortEn)),
    ],
    ...opts.allocations.map((row, idx) => [
      idx + 1,
      isHi ? row.chargeTitleHi : row.chargeTitleEn,
      row.inchargeName.trim() || (isHi ? 'अनावंटित' : 'Unassigned'),
      ...SHIVIRA_MONTHS.map((m) =>
        row.shiviraMonths.length === 0 || row.shiviraMonths.includes(m.id) ? '✓' : ''
      ),
    ]),
  ];

  appendSheetWithLayout(
    XLSX,
    wb,
    sheetNames,
    isHi ? 'शिविरा माह मैट्रिक्स' : 'Shivira Month Matrix',
    shiviraAoa,
    {
      mergeHeaderRows: 3,
      colCount: 3 + SHIVIRA_MONTHS.length,
      minWidth: 7,
      maxWidth: 32,
      colOverrides: { 0: 5, 1: 30, 2: 22 },
    }
  );

  const slug = sanitizeFileName(opts.schoolName || 'school').slice(0, 28);
  downloadWorkbook(XLSX, wb, `${slug}-staff-duty-roster-${opts.session}.xlsx`);
}

// ============================================================================
// 4. GENERIC TABLE WORKBOOK HELPER (Class Teacher Orders / Quick Seating / etc.)
// ============================================================================

export async function exportSimpleTableXlsx(params: {
  title: string;
  subtitle?: string;
  metaLine?: string;
  sheetName: string;
  columns: string[];
  rows: (string | number)[][];
  fileName: string;
}): Promise<void> {
  const XLSX = await loadXlsx();
  const wb = XLSX.utils.book_new();
  const sheetNames = new Set<string>();

  const bannerRows: (string | number)[][] = [[params.title]];
  if (params.subtitle) bannerRows.push([params.subtitle]);
  if (params.metaLine) bannerRows.push([params.metaLine]);
  const mergeCount = bannerRows.length;
  bannerRows.push([]);

  const aoa: (string | number)[][] = [...bannerRows, params.columns, ...params.rows];

  appendSheetWithLayout(XLSX, wb, sheetNames, params.sheetName, aoa, {
    mergeHeaderRows: mergeCount,
    colCount: params.columns.length,
    minWidth: 12,
    maxWidth: 36,
  });

  downloadWorkbook(XLSX, wb, params.fileName);
}

// ============================================================================
// 5. MULTI-SHEET WORKBOOK HELPER (DDO Budget Tracker, SR-5/6/7, Transport UC)
// ============================================================================

export interface MultiSheetSpec {
  sheetName: string;
  title: string;
  subtitle?: string;
  metaLine?: string;
  columns: string[];
  rows: (string | number)[][];
  summaryRow?: (string | number)[];
  colOverrides?: Record<number, number>;
}

export async function exportMultiSheetXlsx(params: {
  fileName: string;
  sheets: MultiSheetSpec[];
}): Promise<void> {
  const XLSX = await loadXlsx();
  const wb = XLSX.utils.book_new();
  const sheetNames = new Set<string>();

  for (const sheet of params.sheets) {
    const bannerRows: (string | number)[][] = [[sheet.title]];
    if (sheet.subtitle) bannerRows.push([sheet.subtitle]);
    if (sheet.metaLine) bannerRows.push([sheet.metaLine]);
    const mergeCount = bannerRows.length;
    bannerRows.push([]);

    const aoa: (string | number)[][] = [
      ...bannerRows,
      sheet.columns,
      ...sheet.rows,
      ...(sheet.summaryRow ? [sheet.summaryRow] : []),
    ];

    appendSheetWithLayout(XLSX, wb, sheetNames, sheet.sheetName, aoa, {
      mergeHeaderRows: mergeCount,
      colCount: sheet.columns.length,
      minWidth: 11,
      maxWidth: 40,
      colOverrides: sheet.colOverrides,
    });
  }

  downloadWorkbook(XLSX, wb, params.fileName);
}

