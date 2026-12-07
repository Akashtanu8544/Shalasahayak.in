import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import type { Language } from '../types/portal';
import type {
  TeacherRecord,
  TimetableCell,
  TimetableResult,
  TimetableRuleConfig,
} from './timetableEngine';

export interface TimetableDocxOptions {
  schoolName: string;
  session: string;
  udiseCode?: string;
  blockDistrict?: string;
  mode: 'school' | 'class' | 'teacher' | 'all';
  selectedClass?: string;
  showShortCodes: boolean;
  lang: Language;
  teachers: TeacherRecord[];
  classTeachers: Record<string, string>;
  result: TimetableResult;
  rules: TimetableRuleConfig;
}

const BORDER_COLOR = '475569';
const TABLE_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 6, color: BORDER_COLOR },
  bottom: { style: BorderStyle.SINGLE, size: 6, color: BORDER_COLOR },
  left: { style: BorderStyle.SINGLE, size: 6, color: BORDER_COLOR },
  right: { style: BorderStyle.SINGLE, size: 6, color: BORDER_COLOR },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '94A3B8' },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '94A3B8' },
};

function makeSchoolHeaderParagraphs(opts: TimetableDocxOptions, sectionTitle: string): Paragraph[] {
  const isHi = opts.lang === 'hi';
  const subParts = [
    `${isHi ? 'सत्र' : 'Session'}: ${opts.session}`,
    opts.udiseCode ? `UDISE: ${opts.udiseCode}` : '',
    opts.blockDistrict ? opts.blockDistrict : '',
  ].filter(Boolean);

  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: opts.schoolName.toUpperCase(),
          bold: true,
          size: 30, // 15pt
          color: '0B453C',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: sectionTitle,
          bold: true,
          size: 23, // 11.5pt
          color: '1E293B',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
      children: [
        new TextRun({
          text: subParts.join('   |   '),
          size: 18,
          color: '475569',
          font: 'Calibri',
        }),
      ],
    }),
  ];
}

function makeHeaderCell(text: string, subtext?: string): TableCell {
  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: subtext ? 15 : 40 },
      children: [
        new TextRun({
          text,
          bold: true,
          size: 18,
          color: 'FFFFFF',
          font: 'Calibri',
        }),
      ],
    }),
  ];
  if (subtext) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 30 },
        children: [
          new TextRun({
            text: subtext,
            size: 14,
            color: 'E2E8F0',
            font: 'Calibri',
          }),
        ],
      })
    );
  }
  return new TableCell({
    verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, fill: '0B453C', color: 'auto' },
    children,
  });
}

function formatTeacherLabel(cell: TimetableCell, showShortCodes: boolean): string {
  if (showShortCodes) {
    return cell.secondaryTeacherCode
      ? `${cell.teacherCode} / ${cell.secondaryTeacherCode}`
      : cell.teacherCode;
  }
  return cell.secondaryTeacherName
    ? `${cell.teacherName} / ${cell.secondaryTeacherName}`
    : cell.teacherName;
}

function buildSchoolMasterTable(opts: TimetableDocxOptions): Table {
  const { result, rules, showShortCodes, lang } = opts;
  const isHi = lang === 'hi';

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      makeHeaderCell(isHi ? 'कक्षा \\ कालांश' : 'CLASS \\ PERIOD'),
      ...Array.from({ length: 8 }, (_, idx) =>
        makeHeaderCell(
          `${idx + 1}`,
          idx === 0
            ? isHi
              ? 'कक्षाध्यापक'
              : 'Class Teacher'
            : idx + 1 === rules.recessAfter
              ? isHi
                ? 'मध्यांतर पूर्व'
                : 'Pre-Recess'
              : rules.periodTimings[idx] || ''
        )
      ),
    ],
  });

  // Group I-II and III-V cleanly if synced and present
  const displayRows: Array<{ label: string; classId: string }> = [];
  const handled = new Set<string>();
  for (const cls of result.activeClasses) {
    if (handled.has(cls)) continue;
    if (
      rules.syncClass3To5 &&
      ['V', 'IV', 'III'].includes(cls) &&
      result.activeClasses.includes('III') &&
      result.activeClasses.includes('IV') &&
      result.activeClasses.includes('V')
    ) {
      displayRows.push({ label: 'III–V', classId: 'III' });
      handled.add('III');
      handled.add('IV');
      handled.add('V');
      continue;
    }
    if (
      rules.syncClass1And2 &&
      ['II', 'I'].includes(cls) &&
      result.activeClasses.includes('I') &&
      result.activeClasses.includes('II')
    ) {
      displayRows.push({ label: 'I–II', classId: 'I' });
      handled.add('I');
      handled.add('II');
      continue;
    }
    displayRows.push({ label: cls, classId: cls });
    handled.add(cls);
  }

  const bodyRows = displayRows.map(({ label, classId }) => {
    const slots = result.grid[classId] ?? [];
    return new TableRow({
      children: [
        new TableCell({
          verticalAlign: VerticalAlign.CENTER,
          shading: { type: ShadingType.CLEAR, fill: 'F1F5F9', color: 'auto' },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 40, after: 40 },
              children: [
                new TextRun({
                  text: label,
                  bold: true,
                  size: 20,
                  color: '0F172A',
                  font: 'Calibri',
                }),
              ],
            }),
          ],
        }),
        ...slots.map((cell, pIdx) => {
          const fill = cell?.isClassTeacherSlot
            ? 'ECFDF5'
            : cell?.isParallel
              ? 'EFF6FF'
              : pIdx >= 6 && cell?.category === 'orf-remedial'
                ? 'FFFBEB'
                : 'FFFFFF';
          if (!cell) {
            return new TableCell({
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: '—', size: 17, color: '94A3B8', font: 'Calibri' })],
                }),
              ],
            });
          }
          return new TableCell({
            verticalAlign: VerticalAlign.CENTER,
            shading: { type: ShadingType.CLEAR, fill, color: 'auto' },
            children: [
              // Line 1: Subject (matching authentic Rajasthan govt timetable)
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 35, after: 15 },
                children: [
                  new TextRun({
                    text: cell.subject,
                    bold: true,
                    size: 17,
                    color: '0F172A',
                    font: 'Calibri',
                  }),
                ],
              }),
              // Line 2: Days (e.g. 1-6 or 1-3, 4-6)
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 15 },
                children: [
                  new TextRun({
                    text: cell.daysLabel || '1-6',
                    size: 15,
                    color: '475569',
                    font: 'Calibri',
                  }),
                ],
              }),
              // Line 3: Teacher Code / Name
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 35 },
                children: [
                  new TextRun({
                    text: formatTeacherLabel(cell, showShortCodes),
                    bold: true,
                    size: 16,
                    color: '0B453C',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          });
        }),
      ],
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: [headerRow, ...bodyRows],
  });
}

function buildClassTable(opts: TimetableDocxOptions, classId: string): Paragraph[] | (Paragraph | Table)[] {
  const { result, rules, teachers, classTeachers, lang } = opts;
  const isHi = lang === 'hi';
  const ct = teachers.find((t) => t.id === classTeachers[classId]);
  const slots = result.grid[classId] ?? [];

  const subHeading = new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 160, after: 80 },
    children: [
      new TextRun({
        text: `${isHi ? 'कक्षा' : 'Class'} ${classId}   —   ${isHi ? 'कक्षाध्यापक' : 'Class Teacher'}: ${
          ct ? `${ct.name} (${ct.shortCode})` : '—'
        }`,
        bold: true,
        size: 21,
        color: '0B453C',
        font: 'Calibri',
      }),
    ],
  });

  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          makeHeaderCell(isHi ? 'कालांश' : 'Period'),
          makeHeaderCell(isHi ? 'समय' : 'Timing'),
          makeHeaderCell(isHi ? 'विषय' : 'Subject'),
          makeHeaderCell(isHi ? 'दिवस' : 'Days'),
          makeHeaderCell(isHi ? 'शिक्षक का नाम' : 'Teacher'),
          makeHeaderCell(isHi ? 'नियम / श्रेणी' : 'Rule Tag'),
        ],
      }),
      ...slots.map((cell, idx) => {
        const tag = cell?.isClassTeacherSlot
          ? isHi
            ? 'कक्षाध्यापक (P1)'
            : 'Class Teacher (P1)'
          : cell?.isParallel
            ? isHi
              ? 'समानांतर विषय'
              : 'Parallel Subject'
            : cell?.category === 'hard'
              ? isHi
                ? 'कठिन विषय (प्रथम वरीयता)'
                : 'Hard Subject (Priority)'
              : cell?.category === 'orf-remedial'
                ? 'ORF / Remedial'
                : isHi
                  ? 'नियमित'
                  : 'Regular';
        return new TableRow({
          children: [
            `P${idx + 1}${idx + 1 === rules.recessAfter ? (isHi ? ' (मध्यांतर पूर्व)' : ' (Pre-Recess)') : ''}`,
            rules.periodTimings[idx] ?? '—',
            cell ? cell.subject : 'Free',
            cell ? cell.daysLabel : '—',
            cell
              ? cell.secondaryTeacherName
                ? `${cell.teacherName} (${cell.teacherCode}) / ${cell.secondaryTeacherName} (${cell.secondaryTeacherCode})`
                : `${cell.teacherName} (${cell.teacherCode})`
              : '—',
            tag,
          ].map(
            (val, cIdx) =>
              new TableCell({
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    alignment: cIdx === 0 || cIdx === 3 ? AlignmentType.CENTER : AlignmentType.LEFT,
                    spacing: { before: 40, after: 40 },
                    children: [
                      new TextRun({
                        text: val,
                        bold: cIdx === 0 || cIdx === 2,
                        size: 18,
                        color: '0F172A',
                        font: 'Calibri',
                      }),
                    ],
                  }),
                ],
              })
          ),
        });
      }),
    ],
  });

  return [subHeading, table];
}

function buildTeacherWiseTable(opts: TimetableDocxOptions): Table {
  const { teachers, classTeachers, result, lang } = opts;
  const isHi = lang === 'hi';

  const ctByTeacher = new Map<string, string[]>();
  Object.entries(classTeachers).forEach(([cls, tid]) => {
    if (!tid || !result.activeClasses.includes(cls)) return;
    const arr = ctByTeacher.get(tid) ?? [];
    arr.push(cls);
    ctByTeacher.set(tid, arr);
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          makeHeaderCell(isHi ? 'शिक्षक (कोड)' : 'Teacher (Code)'),
          makeHeaderCell(isHi ? 'कक्षाध्यापक' : 'Class Teacher'),
          ...Array.from({ length: 8 }, (_, idx) => makeHeaderCell(`P${idx + 1}`)),
          makeHeaderCell(isHi ? 'कुल' : 'Load'),
        ],
      }),
      ...teachers.map((t) => {
        const slots = result.teacherSchedule[t.id] ?? [];
        const load = slots.filter(Boolean).length;
        const ctList = ctByTeacher.get(t.id)?.join(', ') || '—';
        return new TableRow({
          children: [
            new TableCell({
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({
                  spacing: { before: 35, after: 15 },
                  children: [
                    new TextRun({ text: `${t.name} (${t.shortCode})`, bold: true, size: 17, font: 'Calibri' }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 30 },
                  children: [
                    new TextRun({ text: t.primarySubject, size: 15, color: '475569', font: 'Calibri' }),
                  ],
                }),
              ],
            }),
            new TableCell({
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: ctList, bold: ctList !== '—', size: 17, font: 'Calibri' })],
                }),
              ],
            }),
            ...slots.map((slot) =>
              new TableCell({
                verticalAlign: VerticalAlign.CENTER,
                shading: slot?.isClassTeacherSlot
                  ? { type: ShadingType.CLEAR, fill: 'ECFDF5', color: 'auto' }
                  : undefined,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 30, after: 10 },
                    children: [
                      new TextRun({
                        text: slot ? slot.classId : 'Free',
                        bold: Boolean(slot),
                        size: 17,
                        color: slot ? '0F172A' : '94A3B8',
                        font: 'Calibri',
                      }),
                    ],
                  }),
                  ...(slot
                    ? [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 0, after: 25 },
                          children: [
                            new TextRun({
                              text: slot.subject,
                              size: 14,
                              color: '0B453C',
                              font: 'Calibri',
                            }),
                          ],
                        }),
                      ]
                    : []),
                ],
              })
            ),
            new TableCell({
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({ text: `${load}/8`, bold: true, size: 17, color: '0B453C', font: 'Calibri' }),
                  ],
                }),
              ],
            }),
          ],
        });
      }),
    ],
  });
}

function buildLegendAndSignatures(opts: TimetableDocxOptions): Paragraph[] {
  const isHi = opts.lang === 'hi';
  const legendText = opts.teachers.map((t) => `${t.shortCode} = ${t.name}`).join('  |  ');

  return [
    new Paragraph({
      spacing: { before: 140, after: 80 },
      children: [
        new TextRun({
          text: `${isHi ? 'शिक्षक संक्षिप्त कोड सूची: ' : 'Teacher Short-Code Legend: '}`,
          bold: true,
          size: 16,
          color: '0F172A',
          font: 'Calibri',
        }),
        new TextRun({
          text: legendText,
          size: 16,
          color: '334155',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 80, after: 260 },
      children: [
        new TextRun({
          text: isHi
            ? 'नोट: राजस्थान राजकीय विद्यालय समय-सारणी नियमों के अनुसार 8 कालांश — प्रथम कालांश कक्षाध्यापक, कठिन विषय (गणित/विज्ञान/अंग्रेज़ी) मध्यांतर पूर्व, कक्षा 11-12 राजनीति विज्ञान/अर्थशास्त्र समानांतर एवं कक्षा 1-8 अंतिम 2 कालांश ORF व Remedial हेतु निर्धारित।'
            : 'Note: Prepared per Rajasthan Govt School 8-period timetable rules — Period 1 assigned to Class Teacher, Hard subjects (English/Maths/Science) prioritized pre-recess, Class 11-12 Political Science & Economics scheduled in parallel, and ORF/Remedial in final 2 periods.',
          italics: true,
          size: 15,
          color: '475569',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 120 },
      children: [
        new TextRun({
          text: isHi
            ? 'समय-सारणी प्रभारी                                                                     प्रधानाचार्य / संस्थाप्रधान (पीईईओ)'
            : 'Timetable In-charge                                                                   Principal / Headmaster (PEEO)',
          bold: true,
          size: 18,
          color: '0F172A',
          font: 'Calibri',
        }),
      ],
    }),
  ];
}

export async function exportTimetableDocx(opts: TimetableDocxOptions): Promise<void> {
  const isHi = opts.lang === 'hi';
  const sections: Array<{
    properties: {
      page: {
        size: { orientation: (typeof PageOrientation)[keyof typeof PageOrientation] };
        margin: { top: number; right: number; bottom: number; left: number };
      };
    };
    children: (Paragraph | Table)[];
  }> = [];

  const landscapeProps = {
    page: {
      size: { orientation: PageOrientation.LANDSCAPE },
      margin: { top: 650, right: 650, bottom: 650, left: 650 },
    },
  };

  if (opts.mode === 'school' || opts.mode === 'all') {
    sections.push({
      properties: landscapeProps,
      children: [
        ...makeSchoolHeaderParagraphs(
          opts,
          isHi ? 'विद्यालय मास्टर समय-सारणी (8 कालांश · सभी कक्षाएँ)' : 'SCHOOL MASTER TIME TABLE (8 PERIODS · SCHOOL-WISE)'
        ),
        buildSchoolMasterTable(opts),
        ...buildLegendAndSignatures(opts),
      ],
    });
  }

  if (opts.mode === 'teacher' || opts.mode === 'all') {
    sections.push({
      properties: landscapeProps,
      children: [
        ...makeSchoolHeaderParagraphs(
          opts,
          isHi ? 'शिक्षक-वार समय-सारणी एवं कार्यभार विवरण' : 'TEACHER-WISE TIME TABLE & WORKLOAD SCHEDULE'
        ),
        buildTeacherWiseTable(opts),
        ...buildLegendAndSignatures(opts),
      ],
    });
  }

  if (opts.mode === 'class') {
    const cls = opts.selectedClass || opts.result.activeClasses[0] || 'X';
    sections.push({
      properties: landscapeProps,
      children: [
        ...makeSchoolHeaderParagraphs(
          opts,
          isHi ? `कक्षा-वार समय-सारणी — कक्षा ${cls}` : `CLASS-WISE TIME TABLE — CLASS ${cls}`
        ),
        ...buildClassTable(opts, cls),
        ...buildLegendAndSignatures(opts),
      ],
    });
  } else if (opts.mode === 'all') {
    const classBlocks: (Paragraph | Table)[] = [
      ...makeSchoolHeaderParagraphs(
        opts,
        isHi ? 'कक्षा-वार विस्तृत समय-सारणी (सभी कक्षाएँ)' : 'CLASS-WISE TIME TABLES (ALL ACTIVE CLASSES)'
      ),
    ];
    for (const cls of opts.result.activeClasses) {
      classBlocks.push(...buildClassTable(opts, cls));
    }
    classBlocks.push(...buildLegendAndSignatures(opts));
    sections.push({
      properties: landscapeProps,
      children: classBlocks,
    });
  }

  const doc = new Document({
    creator: 'ShalaSahayak.in',
    title: `${opts.schoolName} — Time Table (${opts.session})`,
    description: 'Editable Rajasthan Government School 8-Period Time Table generated by ShalaSahayak.in',
    sections,
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = opts.schoolName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36);
  a.href = url;
  a.download = `${slug || 'school'}-timetable-${opts.mode}-${opts.session}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
