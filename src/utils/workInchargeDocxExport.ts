import {
  AlignmentType,
  BorderStyle,
  Document,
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
import { getCategoryLabel, type WorkAllocationRow } from './workInchargeData';

export interface WorkInchargeDocxPayload {
  lang: Language;
  schoolName: string;
  peeoName: string;
  udiseCode: string;
  blockDistrict: string;
  session: string;
  orderNo: string;
  orderDate: string;
  allocations: WorkAllocationRow[];
  viewMode: 'work-wise' | 'staff-wise';
}

const BORDER_COLOR = 'CBD5E1';
const HEADER_BG = '064E3B';
const SUBHEADER_BG = 'ECFDF5';
const ALT_ROW_BG = 'F8FAFC';

function makeCell(
  lines: Array<{ text: string; bold?: boolean; color?: string; size?: number }>,
  opts?: {
    shading?: string;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    widthPct?: number;
  }
): TableCell {
  return new TableCell({
    width: opts?.widthPct ? { size: opts.widthPct, type: WidthType.PERCENTAGE } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    shading: opts?.shading
      ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.shading }
      : undefined,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    },
    children: lines.map(
      (line) =>
        new Paragraph({
          alignment: opts?.align ?? AlignmentType.LEFT,
          spacing: { before: 15, after: 15 },
          children: [
            new TextRun({
              text: line.text,
              bold: line.bold ?? false,
              color: line.color ?? '0F172A',
              size: line.size ?? 18,
              font: 'Calibri',
            }),
          ],
        })
    ),
  });
}

export async function exportWorkInchargeDocx(payload: WorkInchargeDocxPayload): Promise<void> {
  const isHi = payload.lang === 'hi';
  const schoolTitle = (
    payload.schoolName ||
    (isHi ? 'राजकीय उच्च माध्यमिक विद्यालय, राजस्थान' : 'GOVT. SENIOR SECONDARY SCHOOL, RAJASTHAN')
  ).toUpperCase();

  const headerParagraphs: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: isHi ? 'कार्यालय प्रधानाचार्य / संस्थाप्रधान' : 'OFFICE OF THE PRINCIPAL / HEADMASTER',
          bold: true,
          size: 20,
          color: '475569',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 50 },
      children: [
        new TextRun({
          text: schoolTitle,
          bold: true,
          size: 30,
          color: '064E3B',
          font: 'Calibri',
        }),
      ],
    }),
  ];

  if (payload.peeoName?.trim()) {
    headerParagraphs.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: `${isHi ? 'पीईईओ (PEEO): ' : 'PEEO: '}${payload.peeoName.trim()}`,
            bold: true,
            size: 22,
            color: '0F172A',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  const metaLine = [
    payload.blockDistrict ? payload.blockDistrict : null,
    payload.udiseCode ? `UDISE+: ${payload.udiseCode}` : null,
    `${isHi ? 'सत्र' : 'Session'}: ${payload.session || '2026-27'}`,
  ]
    .filter(Boolean)
    .join('  |  ');

  if (metaLine) {
    headerParagraphs.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: metaLine,
            size: 18,
            color: '475569',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  headerParagraphs.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 80 },
      children: [
        new TextRun({
          text: isHi
            ? `:: विद्यालय कार्य विभाजन एवं शिविरा प्रभार आदेश (${payload.session || '2026-27'}) ::`
            : `:: SCHOOL WORK ALLOCATION & SHIVIRA CHARGE ORDER (${payload.session || '2026-27'}) ::`,
          bold: true,
          size: 24,
          color: '065F46',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: `${isHi ? 'क्रमांक: ' : 'Order No.: '}${payload.orderNo || '________'}`,
          bold: true,
          size: 19,
          font: 'Calibri',
        }),
        new TextRun({
          text: `          ${isHi ? 'दिनांक: ' : 'Date: '}${payload.orderDate || '________'}`,
          bold: true,
          size: 19,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 140 },
      children: [
        new TextRun({
          text: isHi
            ? `सत्र ${payload.session || '2026-27'} हेतु राजस्थान शिक्षा विभाग के शिविरा पंचांग एवं विभागीय निर्देशों के क्रम में विद्यालय की शैक्षणिक, सह-शैक्षणिक, पोर्टल एवं प्रशासनिक व्यवस्थाओं के सुचारु संचालन हेतु निम्नांकित कार्मिकों को उनके नाम के सम्मुख अंकित कार्य-प्रभार तत्काल प्रभाव से आवंटित किए जाते हैं:`
            : `In accordance with the Rajasthan Education Department Shivira Calendar for session ${payload.session || '2026-27'}, the following staff members are hereby allotted school academic, portal, welfare, co-curricular, and administrative charges with immediate effect:`,
          size: 19,
          color: '1E293B',
          font: 'Calibri',
        }),
      ],
    })
  );

  let mainTable: Table;

  if (payload.viewMode === 'staff-wise') {
    const staffMap = new Map<
      string,
      { name: string; post: string; primary: string[]; co: string[] }
    >();
    for (const row of payload.allocations) {
      const chargeLabel = isHi ? row.chargeTitleHi : row.chargeTitleEn;
      const sched = isHi ? row.shiviraScheduleHi : row.shiviraScheduleEn;
      if (row.inchargeName.trim()) {
        const key = row.inchargeName.trim().toLowerCase();
        const cur = staffMap.get(key) ?? {
          name: row.inchargeName.trim(),
          post: row.inchargePost,
          primary: [],
          co: [],
        };
        cur.primary.push(`${chargeLabel} (${sched})`);
        staffMap.set(key, cur);
      }
      if (row.coInchargeName.trim()) {
        const key = row.coInchargeName.trim().toLowerCase();
        const cur = staffMap.get(key) ?? {
          name: row.coInchargeName.trim(),
          post: row.coInchargePost,
          primary: [],
          co: [],
        };
        cur.co.push(chargeLabel);
        staffMap.set(key, cur);
      }
    }

    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        makeCell([{ text: isHi ? 'क्र.सं.' : 'S.No.', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, align: AlignmentType.CENTER, widthPct: 6 }),
        makeCell([{ text: isHi ? 'कार्मिक का नाम एवं पद' : 'Staff Name & Post', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, widthPct: 24 }),
        makeCell([{ text: isHi ? 'मुख्य प्रभार (शिविरा समय-सारणी सहित)' : 'Primary Charges (with Shivira Schedule)', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, widthPct: 40 }),
        makeCell([{ text: isHi ? 'सह-प्रभार' : 'Co-Incharge Duties', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, widthPct: 20 }),
        makeCell([{ text: isHi ? 'हस्ताक्षर' : 'Signature', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, align: AlignmentType.CENTER, widthPct: 10 }),
      ],
    });

    const dataRows = Array.from(staffMap.values()).map((st, idx) => {
      const bg = idx % 2 === 1 ? ALT_ROW_BG : undefined;
      return new TableRow({
        children: [
          makeCell([{ text: String(idx + 1), bold: true }], { shading: bg, align: AlignmentType.CENTER }),
          makeCell([
            { text: st.name, bold: true },
            ...(st.post ? [{ text: st.post, size: 16, color: '475569' }] : []),
          ], { shading: bg }),
          makeCell(
            st.primary.length > 0
              ? st.primary.map((p, i) => ({ text: `${i + 1}. ${p}`, size: 17 }))
              : [{ text: '—', color: '94A3B8' }],
            { shading: bg }
          ),
          makeCell(
            st.co.length > 0
              ? st.co.map((c) => ({ text: `• ${c}`, size: 16, color: '334155' }))
              : [{ text: '—', color: '94A3B8' }],
            { shading: bg }
          ),
          makeCell([{ text: '' }], { shading: bg }),
        ],
      });
    });

    mainTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...dataRows],
    });
  } else {
    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        makeCell([{ text: isHi ? 'क्र.' : 'S.No', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, align: AlignmentType.CENTER, widthPct: 5 }),
        makeCell([{ text: isHi ? 'कार्य / प्रभार का नाम' : 'Work / Charge Title', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, widthPct: 24 }),
        makeCell([{ text: isHi ? 'शिविरा समय / दायित्व' : 'Shivira Schedule & Key Duties', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, widthPct: 27 }),
        makeCell([{ text: isHi ? 'प्रभारी (नाम एवं पद)' : 'Primary Incharge', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, widthPct: 18 }),
        makeCell([{ text: isHi ? 'सह-प्रभारी' : 'Co-Incharge', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, widthPct: 15 }),
        makeCell([{ text: isHi ? 'हस्ताक्षर' : 'Sign', bold: true, color: 'FFFFFF' }], { shading: HEADER_BG, align: AlignmentType.CENTER, widthPct: 11 }),
      ],
    });

    const dataRows = payload.allocations.map((row, idx) => {
      const bg = idx % 2 === 1 ? ALT_ROW_BG : undefined;
      const title = isHi ? row.chargeTitleHi : row.chargeTitleEn;
      const sched = isHi ? row.shiviraScheduleHi : row.shiviraScheduleEn;
      const duties = isHi ? row.dutiesHi : row.dutiesEn;
      const catLabel = getCategoryLabel(row.category, payload.lang);

      return new TableRow({
        children: [
          makeCell([{ text: String(idx + 1), bold: true }], { shading: bg, align: AlignmentType.CENTER }),
          makeCell([
            { text: title, bold: true },
            { text: catLabel, size: 15, color: '065F46' },
          ], { shading: bg }),
          makeCell([
            { text: sched, bold: true, size: 16, color: '0F172A' },
            ...(duties ? [{ text: duties, size: 15, color: '475569' }] : []),
            ...(row.remarks ? [{ text: `${isHi ? 'विशेष: ' : 'Note: '}${row.remarks}`, size: 15, color: '92400E' }] : []),
          ], { shading: bg }),
          makeCell(
            row.inchargeName.trim()
              ? [
                  { text: row.inchargeName.trim(), bold: true },
                  ...(row.inchargePost ? [{ text: row.inchargePost, size: 15, color: '475569' }] : []),
                ]
              : [{ text: isHi ? 'अनावंटित' : 'Unassigned', color: '94A3B8' }],
            { shading: row.inchargeName.trim() ? bg : SUBHEADER_BG }
          ),
          makeCell(
            row.coInchargeName.trim()
              ? [
                  { text: row.coInchargeName.trim(), size: 17 },
                  ...(row.coInchargePost ? [{ text: row.coInchargePost, size: 15, color: '475569' }] : []),
                ]
              : [{ text: '—', color: '94A3B8' }],
            { shading: bg }
          ),
          makeCell([{ text: '' }], { shading: bg }),
        ],
      });
    });

    mainTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...dataRows],
    });
  }

  const footerParagraphs: Paragraph[] = [
    new Paragraph({
      spacing: { before: 180, after: 80 },
      children: [
        new TextRun({
          text: isHi
            ? 'नोट: समस्त प्रभारी कार्मिक शिविरा पंचांग अनुसार निर्धारित तिथियों से पूर्व संबंधित पंजिकाएं, ऑनलाइन पोर्टल प्रविष्टियां एवं भौतिक अभिलेख अद्यतन रखना सुनिश्चित करेंगे।'
            : 'Note: All nominated incharges shall maintain statutory registers, online ShalaDarpan/UDISE+ portal entries, and event reports strictly as per Rajasthan Shivira Calendar timelines.',
          size: 17,
          color: '334155',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 340, after: 40 },
      children: [
        new TextRun({
          text: isHi ? 'प्रधानाचार्य / पीईईओ (PEEO)' : 'Principal / Headmaster / PEEO',
          bold: true,
          size: 21,
          color: '064E3B',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({
          text: `${payload.schoolName || (isHi ? 'राजकीय उच्च माध्यमिक विद्यालय' : 'Govt. Sr. Sec. School')}${payload.peeoName ? ` (${payload.peeoName})` : ''}`,
          size: 17,
          color: '475569',
          font: 'Calibri',
        }),
      ],
    }),
  ];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              orientation: PageOrientation.LANDSCAPE,
            },
            margin: { top: 620, bottom: 620, left: 680, right: 680 },
          },
        },
        children: [...headerParagraphs, mainTable, ...footerParagraphs],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `work-incharge-order-${payload.viewMode}-${payload.session || '2026-27'}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
