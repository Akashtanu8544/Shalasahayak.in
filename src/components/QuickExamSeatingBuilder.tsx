import { useMemo, useState } from 'react';
import { ArrowRight, FileDown, FileSpreadsheet, Grid3X3, Printer } from 'lucide-react';
import type { Language } from '../types/portal';
import { exportTablePdf, printNativeBilingualPdf } from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';
import { exportSimpleTableXlsx } from '../utils/xlsxExport';

interface QuickExamSeatingBuilderProps {
  lang: Language;
  schoolName: string;
  session: string;
  onNavigatePath?: (href: string) => void;
}

export function QuickExamSeatingBuilder({
  lang,
  schoolName,
  session,
  onNavigatePath,
}: QuickExamSeatingBuilderProps) {
  const isHi = lang === 'hi';
  const [roomNo, setRoomNo] = useState('Room 01');
  const [examClass, setExamClass] = useState('Class X / XII');
  const [rowsCount, setRowsCount] = useState(5);
  const [colsCount, setColsCount] = useState(4);
  const [startRoll, setStartRoll] = useState(1001);
  const [pattern, setPattern] = useState<'zigzag' | 'column'>('zigzag');

  const handleLinkNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigatePath && isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const seatGrid = useMemo(() => {
    const rCount = Math.max(2, Math.min(10, Number(rowsCount) || 5));
    const cCount = Math.max(2, Math.min(8, Number(colsCount) || 4));
    const baseRoll = Math.max(1, Number(startRoll) || 1001);

    const grid: number[][] = Array.from({ length: rCount }, () => Array(cCount).fill(0));
    let current = baseRoll;

    for (let col = 0; col < cCount; col++) {
      const goDown = pattern === 'column' || col % 2 === 0;
      for (let step = 0; step < rCount; step++) {
        const row = goDown ? step : rCount - 1 - step;
        grid[row][col] = current++;
      }
    }
    return {
      grid,
      rCount,
      cCount,
      totalSeats: rCount * cCount,
      endRoll: current - 1,
    };
  }, [rowsCount, colsCount, startRoll, pattern]);

  const buildPdfPayload = () => ({
    title: schoolName || 'Govt. Senior Secondary School, Rajasthan',
    subtitle: isHi
      ? `परीक्षा बैठक व्यवस्था (Exam Seating Plan) · ${roomNo} · ${examClass} · सत्र ${session}`
      : `Exam Seating Plan Layout · ${roomNo} · ${examClass} · Session ${session}`,
    metaRows: [
      { label: isHi ? 'कक्ष क्रमांक' : 'Room No.', value: roomNo },
      { label: isHi ? 'कक्षा' : 'Class', value: examClass },
      {
        label: isHi ? 'रोल नंबर सीमा' : 'Roll Range',
        value: `${startRoll} – ${seatGrid.endRoll} (${seatGrid.totalSeats} ${isHi ? 'परीक्षार्थी' : 'Seats'})`,
      },
      {
        label: isHi ? 'व्यवस्था क्रम' : 'Pattern',
        value: pattern === 'zigzag' ? 'Zig-Zag (Snake)' : 'Top-to-Bottom Column',
      },
    ],
    columns: [
      isHi ? 'पंक्ति' : 'Row',
      ...Array.from({ length: seatGrid.cCount }, (_, c) =>
        isHi ? `कॉलम ${c + 1}` : `Col ${c + 1}`
      ),
    ],
    rows: seatGrid.grid.map((rowVals, rIdx) => [
      `R${rIdx + 1}`,
      ...rowVals.map((roll) => String(roll)),
    ]),
    notes: [
      isHi
        ? 'नोट: मुख्य द्वार / ब्लैकबोर्ड पंक्ति R1 की ओर स्थित है। परीक्षा कक्ष में प्रवेश से पूर्व रोल नंबर मिलान करें।'
        : 'Note: Blackboard / Invigilator Desk faces Row R1. Verify student roll numbers before exam commencement.',
    ],
    signatures: isHi
      ? ['वीक्षक हस्ताक्षर', 'केंद्राधीक्षक / प्रधानाचार्य']
      : ['Invigilator Signature', 'Centre Superintendent / Principal'],
    orientation: 'landscape' as const,
    lang,
  });

  const handleDownloadPdf = () => {
    exportTablePdf({
      ...buildPdfPayload(),
      fileName: `exam-seating-plan-${roomNo.toLowerCase().replace(/\s+/g, '-')}.pdf`,
    });
  };

  const handlePrintPdf = () => {
    printNativeBilingualPdf(buildPdfPayload(), lang);
  };

  const handleDownloadXlsx = () => {
    const payload = buildPdfPayload();
    void exportSimpleTableXlsx({
      title: payload.title,
      subtitle: payload.subtitle,
      metaLine: payload.metaRows.map((m) => `${m.label}: ${m.value}`).join('  |  '),
      sheetName: roomNo || 'Seating Plan',
      columns: payload.columns,
      rows: payload.rows,
      fileName: `exam-seating-plan-${roomNo.toLowerCase().replace(/\s+/g, '-')}.xlsx`,
    });
  };

  return (
    <section
      aria-label={isHi ? 'त्वरित परीक्षा बैठक व्यवस्था एवं डाउनलोड हब' : 'Quick Exam Seating Plan Builder & Teacher Forms Hub'}
      className="mt-6 space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
    >
      {/* Header + Seating vs Sitting Plan Meaning */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
        <div className="max-w-3xl">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] sm:text-base">
            <Grid3X3 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {isHi
                ? 'इंटरैक्टिव परीक्षा बैठक व्यवस्था (Seating Plan vs Sitting Plan का हिंदी अर्थ)'
                : 'Interactive Exam Seating Plan Grid Builder (Seating Plan vs Sitting Plan Meaning in Hindi)'}
            </span>
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {isHi
              ? 'आधिकारिक RBSE व विद्यालयी परीक्षाओं में कक्ष-वार रोल नंबर व्यवस्था हेतु सही अंग्रेजी शब्द "Seating Plan" (बैठक व्यवस्था / आसन योजना) है; "Sitting Plan" इसी का प्रचलित खोज रूप है। नीचे कक्ष व रोल नंबर डालकर तुरंत प्रिंट-रेडी सीटिंग प्लान PDF बनाएँ।'
              : 'In official RBSE and Rajasthan school records, "Seating Plan" (बैठक व्यवस्था / आसन योजना) is the standard term for room-wise bench and roll-number layout, while "Sitting Plan" is a common search spelling variant. Configure a room below to generate a printable seating chart instantly.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'प्रिंट' : 'Print'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadXlsx}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-bold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            <span>XLSX</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'सीटिंग प्लान PDF' : 'Seating Plan PDF'}</span>
          </button>
        </div>
      </div>

      {/* Controls + Live Bench Grid */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {isHi ? 'कक्ष संख्या' : 'Room No.'}
            </span>
            <input
              type="text"
              value={roomNo}
              onChange={(e) => setRoomNo(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {isHi ? 'कक्षा / परीक्षा' : 'Class / Exam'}
            </span>
            <input
              type="text"
              value={examClass}
              onChange={(e) => setExamClass(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {isHi ? 'प्रारंभिक रोल नं.' : 'Start Roll No.'}
            </span>
            <input
              type="number"
              value={startRoll}
              onChange={(e) => setStartRoll(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {isHi ? 'पैटर्न (Zig-Zag)' : 'Seating Pattern'}
            </span>
            <select
              value={pattern}
              onChange={(e) => setPattern(e.target.value as 'zigzag' | 'column')}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
            >
              <option value="zigzag">{isHi ? 'ज़िग-ज़ैग (RBSE मानक)' : 'Zig-Zag (Snake)'}</option>
              <option value="column">{isHi ? 'सीधा कॉलम क्रम' : 'Sequential Column'}</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {isHi ? 'पंक्तियाँ (Rows: 2–10)' : 'Rows (2–10)'}
            </span>
            <input
              type="number"
              min={2}
              max={10}
              value={rowsCount}
              onChange={(e) => setRowsCount(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {isHi ? 'कॉलम (Cols: 2–8)' : 'Columns (2–8)'}
            </span>
            <input
              type="number"
              min={2}
              max={8}
              value={colsCount}
              onChange={(e) => setColsCount(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono-tabular text-xs font-bold text-[var(--text-primary)]"
            />
          </label>
        </div>

        {/* Live Seating Bench Preview */}
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between text-[11px]">
            <span className="font-bold text-[var(--text-primary)]">
              {roomNo} · {isHi ? 'ब्लैकबोर्ड / वीक्षक डेस्क (सामने)' : 'Blackboard / Invigilator Desk (Front)'}
            </span>
            <span className="font-mono-tabular font-semibold text-[var(--accent-primary)]">
              {startRoll} – {seatGrid.endRoll} ({seatGrid.totalSeats} {isHi ? 'सीट' : 'seats'})
            </span>
          </div>
          <table className="w-full border-collapse text-center font-mono-tabular text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[10px] font-bold text-[var(--text-muted)]">
                <th className="py-1 pr-2 text-left">Row</th>
                {Array.from({ length: seatGrid.cCount }, (_, c) => (
                  <th key={c} className="px-1.5 py-1">
                    C{c + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {seatGrid.grid.map((rowVals, rIdx) => (
                <tr key={rIdx}>
                  <td className="py-1.5 pr-2 text-left text-[10px] font-bold text-[var(--text-muted)]">
                    R{rIdx + 1}
                  </td>
                  {rowVals.map((roll, cIdx) => (
                    <td key={cIdx} className="px-1.5 py-1.5">
                      <span className="inline-block w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 font-semibold text-[var(--text-primary)]">
                        {roll}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dedicated Downloadable Blocks: MDM 2026, MACP English, 9-18-27 Hindi, Multi-Room Seating */}
      <div className="border-t border-[var(--border-subtle)] pt-4">
        <h3 className="mb-2.5 text-xs font-bold tracking-wide text-[var(--text-secondary)]">
          {isHi
            ? 'संबंधित डाउनलोड करने योग्य PDF प्रपत्र एवं MDM / परीक्षा हब'
            : 'Related Downloadable Teacher Forms, MDM 2026 & Multi-Room Seating Hubs'}
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: '/mdm-cook-salary-shaladarpan-staff-hub',
              tag: 'MDM 2026 · IN-CHARGE',
              titleEn: 'MDM Cook Honorarium 2026 & In-Charge Register PDF',
              titleHi: 'MDM कुक मानदेय 2026 PDF व प्रभारी रजिस्टर',
            },
            {
              href: '/macp-9-18-27-selection-grade-forms',
              tag: 'MACP (EN) · 9-18-27 (HI)',
              titleEn: 'MACP Option Form (English) & 9-18-27 Form (Hindi PDF)',
              titleHi: 'MACP विकल्प (English) व 9-18-27 फ़ॉर्म (Hindi PDF)',
            },
            {
              href: '/board-exam-seating-arrangement',
              tag: 'RBSE BOARD SEATING',
              titleEn: 'Multi-Room RBSE Board Exam Seating Chart Maker',
              titleHi: 'मल्टी-रूम RBSE बोर्ड परीक्षा बैठक व्यवस्था मेकर',
            },
            {
              href: '/local-exam-seating-arrangement',
              tag: 'CLASSES 1–9 & 11',
              titleEn: 'Local School Exam Seating Arrangement PDF',
              titleHi: 'स्थानीय विद्यालय परीक्षा सीटिंग प्लान PDF',
            },
          ].map((card) => (
            <a
              key={card.href}
              href={card.href}
              onClick={(e) => handleLinkNav(e, card.href)}
              className="interactive-card-lift group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 hover:border-[var(--accent-primary)]/70"
            >
              <div>
                <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[var(--accent-heritage)]">
                  {card.tag}
                </span>
                <p className="mt-1 text-xs font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  {isHi ? card.titleHi : card.titleEn}
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)]">
                <span>{isHi ? 'खोलें / डाउनलोड करें' : 'Open / Download'}</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
