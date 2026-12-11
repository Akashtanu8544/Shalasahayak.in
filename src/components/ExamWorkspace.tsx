import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  Database,
  FileDown,
  FileSpreadsheet,
  Grid2x2,
  LayoutGrid,
  Printer,
  Users,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import {
  exportBoardSeatingXlsx,
  exportExamDutyRosterXlsx,
  exportLocalSeatingXlsx,
} from '../utils/xlsxExport';

interface ExamWorkspaceProps {
  lang: Language;
  initialTab: 'board-seating' | 'local-seating' | 'duty-roster';
  onBack: () => void;
  onOpenDataHub: () => void;
}

type ExamTab = 'board-seating' | 'local-seating' | 'duty-roster';

export function ExamWorkspace({
  lang,
  initialTab,
  onBack,
  onOpenDataHub,
}: ExamWorkspaceProps) {
  const { schoolProfile, employees, students } = useSchoolData();
  const [activeTab, setActiveTab] = useState<ExamTab>(initialTab);
  const [exportingXlsx, setExportingXlsx] = useState(false);

  // Common Exam Header
  const [examTitle, setExamTitle] = useState('RBSE / Annual Examination 2026-27');
  const [centerCode, setCenterCode] = useState('');
  const [schoolName, setSchoolName] = useState(schoolProfile.schoolName);

  // Board Seating Inputs
  const [boardStartRoll, setBoardStartRoll] = useState(100101);
  const [boardCount, setBoardCount] = useState(48);
  const [boardRows, setBoardRows] = useState(6);
  const [boardCols, setBoardCols] = useState(4);
  const [useDbForBoard, setUseDbForBoard] = useState(students.length > 0);

  // Local Seating Inputs (Dual-Class Bench Pairing)
  const availableClasses = useMemo(() => {
    const set = new Set(students.map((s) => s.className).filter(Boolean));
    return Array.from(set);
  }, [students]);

  const [classA, setClassA] = useState(availableClasses[0] || 'Class 6');
  const [classB, setClassB] = useState(availableClasses[1] || 'Class 8');
  const [benchesPerRoom, setBenchesPerRoom] = useState(12);

  // Duty Roster Inputs
  const [examDatesText, setExamDatesText] = useState('2026-03-05, 2026-03-07, 2026-03-10, 2026-03-12');
  const [dutyRooms, setDutyRooms] = useState(4);
  const [examShift, setExamShift] = useState('08:30 AM – 11:45 AM');

  // Compute Board Seating Rooms (Zig-Zag Anti-Copying Order)
  const boardRooms = useMemo(() => {
    const capacity = Math.max(1, boardRows * boardCols);
    const list: { roll: string; label: string }[] =
      useDbForBoard && students.length > 0
        ? students.map((s, idx) => ({
            roll: s.rollNo || s.srNo || String(idx + 1),
            label: `${s.rollNo || s.srNo || idx + 1}${s.name ? ` (${s.name.split(' ')[0]})` : ''}`,
          }))
        : Array.from({ length: Math.max(1, boardCount) }, (_, i) => ({
            roll: String(boardStartRoll + i),
            label: String(boardStartRoll + i),
          }));

    const roomCount = Math.ceil(list.length / capacity);
    const rooms: { roomNo: number; grid: string[][]; range: string }[] = [];

    for (let r = 0; r < roomCount; r++) {
      const slice = list.slice(r * capacity, (r + 1) * capacity);
      const grid: string[][] = Array.from({ length: boardRows }, () =>
        Array.from({ length: boardCols }, () => '—')
      );

      let idx = 0;
      for (let c = 0; c < boardCols; c++) {
        const goDown = c % 2 === 0;
        for (let row = 0; row < boardRows; row++) {
          const targetRow = goDown ? row : boardRows - 1 - row;
          if (idx < slice.length) {
            grid[targetRow][c] = slice[idx].label;
            idx++;
          }
        }
      }

      const firstRoll = slice[0]?.roll ?? '';
      const lastRoll = slice[slice.length - 1]?.roll ?? '';
      rooms.push({
        roomNo: r + 1,
        grid,
        range: firstRoll && lastRoll ? `${firstRoll} – ${lastRoll} (${slice.length})` : '',
      });
    }
    return rooms;
  }, [useDbForBoard, students, boardStartRoll, boardCount, boardRows, boardCols]);

  // Compute Local Exam Shared-Bench Seating Plan
  const localSeatingRooms = useMemo(() => {
    const listA = students.filter((s) => s.className === classA);
    const listB = students.filter((s) => s.className === classB);

    const effectiveA =
      listA.length > 0
        ? listA.map((s) => `${s.rollNo || s.srNo || ''} ${s.name}`.trim())
        : Array.from({ length: 16 }, (_, i) => `${classA} #${i + 1}`);
    const effectiveB =
      listB.length > 0
        ? listB.map((s) => `${s.rollNo || s.srNo || ''} ${s.name}`.trim())
        : Array.from({ length: 16 }, (_, i) => `${classB} #${i + 1}`);

    const totalBenches = Math.max(effectiveA.length, effectiveB.length);
    const perRoom = Math.max(4, benchesPerRoom);
    const roomCount = Math.ceil(totalBenches / perRoom);

    return Array.from({ length: roomCount }, (_, roomIdx) => {
      const benches = [];
      for (let b = 0; b < perRoom; b++) {
        const globalIdx = roomIdx * perRoom + b;
        if (globalIdx >= totalBenches) break;
        benches.push({
          benchNo: b + 1,
          left: effectiveA[globalIdx] || '—',
          right: effectiveB[globalIdx] || '—',
        });
      }
      return { roomNo: roomIdx + 1, benches };
    });
  }, [students, classA, classB, benchesPerRoom]);

  // Compute Exam Duty Roster (Auto-rotating zero-clash)
  const dutySchedule = useMemo(() => {
    const dates = examDatesText
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    const staffPool =
      employees.length > 0
        ? employees.map((e) => ({
            name: e.name || e.empId,
            post: e.post,
            empId: e.empId,
          }))
        : [
            { name: 'Invigilator 1', post: '', empId: '' },
            { name: 'Invigilator 2', post: '', empId: '' },
            { name: 'Invigilator 3', post: '', empId: '' },
            { name: 'Invigilator 4', post: '', empId: '' },
            { name: 'Invigilator 5', post: '', empId: '' },
            { name: 'Invigilator 6', post: '', empId: '' },
          ];

    return dates.map((dateStr, dIdx) => {
      const roomAssignments: string[] = [];
      for (let r = 0; r < dutyRooms; r++) {
        const staff = staffPool[(dIdx * 2 + r) % staffPool.length];
        roomAssignments.push(staff.name);
      }
      const reliever = staffPool[(dIdx * 2 + dutyRooms) % staffPool.length];
      return {
        date: dateStr,
        rooms: roomAssignments,
        reliever: reliever.name,
      };
    });
  }, [examDatesText, employees, dutyRooms]);

  const exportCurrentPdf = (mode: 'download' | 'print') => {
    if (activeTab === 'board-seating') {
      const columns = [
        lang === 'en' ? 'Room / Row' : 'कक्ष / पंक्ति',
        ...Array.from({ length: boardCols }, (_, c) => `Col ${c + 1}`),
      ];
      const rows: (string | number)[][] = [];
      boardRooms.forEach((rm) => {
        rows.push([
          `ROOM ${rm.roomNo} (${rm.range})`,
          ...Array.from({ length: boardCols }, () => ''),
        ]);
        rm.grid.forEach((rowCells, rIdx) => {
          rows.push([`R${rm.roomNo} - Row ${rIdx + 1}`, ...rowCells]);
        });
      });

      const payload = {
        title: lang === 'en' ? 'BOARD EXAM SEATING ARRANGEMENT' : 'बोर्ड परीक्षा बैठक व्यवस्था',
        subtitle: `${examTitle}${schoolName ? ` • ${schoolName}` : ''}`,
        metaRows: [
          { label: lang === 'en' ? 'School / Center' : 'परीक्षा केंद्र', value: schoolName },
          { label: lang === 'en' ? 'Center Code' : 'केंद्र कोड', value: centerCode },
          { label: lang === 'en' ? 'Rooms' : 'कुल कक्ष', value: String(boardRooms.length) },
          { label: lang === 'en' ? 'Pattern' : 'पैटर्न', value: 'Zig-Zag Column Order' },
        ],
        columns,
        rows,
        signatures: [
          lang === 'en' ? 'Exam Incharge' : 'परीक्षा प्रभारी',
          lang === 'en' ? 'Center Superintendent' : 'केंद्राधीक्षक / प्रधानाचार्य',
        ],
        orientation: 'landscape' as const,
      };

      if (mode === 'print') printBilingualPdfSheet(payload);
      else exportTablePdf({ ...payload, fileName: 'board-exam-seating-plan.pdf' });
      return;
    }

    if (activeTab === 'local-seating') {
      const rows: (string | number)[][] = [];
      localSeatingRooms.forEach((rm) => {
        rm.benches.forEach((b) => {
          rows.push([`Room ${rm.roomNo}`, `Bench ${b.benchNo}`, b.left, b.right]);
        });
      });
      const payload = {
        title: lang === 'en' ? 'LOCAL EXAM SEATING PLAN (SHARED BENCH)' : 'स्थानीय परीक्षा बैठक व्यवस्था',
        subtitle: `${examTitle} • ${classA} & ${classB}`,
        metaRows: [
          { label: lang === 'en' ? 'School' : 'विद्यालय', value: schoolName },
          { label: lang === 'en' ? 'Class Pairing' : 'कक्षा जोड़ी', value: `${classA} + ${classB}` },
          { label: lang === 'en' ? 'Total Rooms' : 'कुल कक्ष', value: String(localSeatingRooms.length) },
        ],
        columns: [
          lang === 'en' ? 'Room' : 'कक्ष',
          lang === 'en' ? 'Bench' : 'बेंच',
          `${lang === 'en' ? 'Left Seat' : 'बायां स्थान'} (${classA})`,
          `${lang === 'en' ? 'Right Seat' : 'दायां स्थान'} (${classB})`,
        ],
        rows,
        signatures: [
          lang === 'en' ? 'Exam Incharge' : 'परीक्षा प्रभारी',
          lang === 'en' ? 'Principal / HM' : 'प्रधानाचार्य / संस्थाप्रधान',
        ],
        orientation: 'portrait' as const,
      };
      if (mode === 'print') printBilingualPdfSheet(payload);
      else exportTablePdf({ ...payload, fileName: 'local-exam-seating-plan.pdf' });
      return;
    }

    // Duty Roster
    const columns = [
      lang === 'en' ? 'Exam Date' : 'परीक्षा दिनांक',
      ...Array.from({ length: dutyRooms }, (_, r) => `Room ${r + 1}`),
      lang === 'en' ? 'Reliever / Flying' : 'रिलीवर',
    ];
    const rows = dutySchedule.map((d) => [d.date, ...d.rooms, d.reliever]);
    const payload = {
      title: lang === 'en' ? 'EXAMINATION INVIGILATION DUTY ROSTER' : 'परीक्षा वीक्षक ड्यूटी चार्ट (आदेश)',
      subtitle: `${examTitle} • ${examShift}`,
      metaRows: [
        { label: lang === 'en' ? 'School / Center' : 'विद्यालय / केंद्र', value: schoolName },
        { label: lang === 'en' ? 'Center Code' : 'केंद्र कोड', value: centerCode },
        { label: lang === 'en' ? 'Shift Timing' : 'समय पारी', value: examShift },
        { label: lang === 'en' ? 'Exam Rooms' : 'परीक्षा कक्ष', value: String(dutyRooms) },
      ],
      columns,
      rows,
      notes: [
        lang === 'en'
          ? 'All invigilators must report 30 minutes before examination start time and verify roll numbers & attendance sheet.'
          : 'समस्त वीक्षक परीक्षा प्रारंभ से 30 मिनट पूर्व उपस्थित होकर नामांक एवं उपस्थिति पत्रक सत्यापित करेंगे।',
      ],
      signatures: [
        lang === 'en' ? 'Exam Incharge' : 'परीक्षा प्रभारी',
        lang === 'en' ? 'Center Superintendent / Principal' : 'केंद्राधीक्षक / प्रधानाचार्य',
      ],
      orientation: 'landscape' as const,
    };

    if (mode === 'print') printBilingualPdfSheet(payload);
    else exportTablePdf({ ...payload, fileName: 'exam-duty-roster.pdf' });
  };

  const exportCurrentXlsx = async () => {
    setExportingXlsx(true);
    try {
      if (activeTab === 'board-seating') {
        await exportBoardSeatingXlsx({
          lang,
          examTitle,
          schoolName,
          centerCode,
          boardCols,
          rooms: boardRooms,
        });
        return;
      }
      if (activeTab === 'local-seating') {
        await exportLocalSeatingXlsx({
          lang,
          examTitle,
          schoolName,
          classA,
          classB,
          rooms: localSeatingRooms,
        });
        return;
      }
      await exportExamDutyRosterXlsx({
        lang,
        examTitle,
        schoolName,
        centerCode,
        examShift,
        dutyRooms,
        dutySchedule,
      });
    } finally {
      setExportingXlsx(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      {/* Banner */}
      <div className="desk-banner rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#f6c445] sm:text-xl">
                {lang === 'en'
                  ? 'Exam Seating & Duty Roster Desk'
                  : 'परीक्षा बैठक व्यवस्था एवं ड्यूटी रोस्टर डेस्क'}
              </h1>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Board Zig-Zag Seating • Local Shared-Bench Plan • Auto-Rotating Invigilator Roster'
                  : 'बोर्ड ज़िग-ज़ैग बैठक • स्थानीय परीक्षा बेंच प्लान • वीक्षक ड्यूटी चार्ट'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenDataHub}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Database className="h-4 w-4 text-[#f6c445]" />
              <span>DB ({employees.length}/{students.length})</span>
            </button>
            <button
              type="button"
              onClick={() => exportCurrentPdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              disabled={exportingXlsx}
              onClick={() => void exportCurrentXlsx()}
              title={
                lang === 'en'
                  ? 'Download spreadsheet workbook (.xlsx)'
                  : 'एक्सेल स्प्रेडशीट (.xlsx) डाउनलोड करें'
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/45 bg-emerald-500/25 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500/35 disabled:opacity-50"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>{exportingXlsx ? '...' : 'XLSX'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportCurrentPdf('print')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Print' : 'प्रिंट'}</span>
            </button>
          </div>
        </div>

        {/* 3 Exam Sub-module Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
          {[
            { id: 'board-seating' as const, icon: LayoutGrid, en: 'Board Seating', hi: 'बोर्ड बैठक व्यवस्था' },
            { id: 'local-seating' as const, icon: Grid2x2, en: 'Local Exam Seating', hi: 'स्थानीय परीक्षा बैठक' },
            { id: 'duty-roster' as const, icon: ClipboardCheck, en: 'Duty Roster Maker', hi: 'वीक्षक ड्यूटी रोस्टर' },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  activeTab === tab.id
                    ? 'bg-[#f6c445] text-slate-950'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{lang === 'en' ? tab.en : tab.hi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Common Exam Metadata */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">
            {lang === 'en' ? 'Examination Title' : 'परीक्षा का नाम'}
          </span>
          <input
            value={examTitle}
            onChange={(e) => setExamTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">
            {lang === 'en' ? 'School / Exam Center' : 'विद्यालय / परीक्षा केंद्र'}
          </span>
          <input
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">
            {lang === 'en' ? 'Center Code (Optional)' : 'केंद्र कोड'}
          </span>
          <input
            value={centerCode}
            onChange={(e) => setCenterCode(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
      </div>

      {/* TAB 1: BOARD SEATING */}
      {activeTab === 'board-seating' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950">
              <input
                type="checkbox"
                checked={useDbForBoard}
                onChange={(e) => setUseDbForBoard(e.target.checked)}
                disabled={students.length === 0}
              />
              <span>
                {lang === 'en'
                  ? `Use Local DB Students (${students.length})`
                  : `लोकल डेटाबेस विद्यार्थी (${students.length})`}
              </span>
            </label>

            {!useDbForBoard && (
              <>
                <label className="space-y-1">
                  <span className="block text-[11px] font-semibold text-slate-500">Start Roll No</span>
                  <input
                    type="number"
                    value={boardStartRoll}
                    onChange={(e) => setBoardStartRoll(Number(e.target.value))}
                    className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[11px] font-semibold text-slate-500">Total Candidates</span>
                  <input
                    type="number"
                    value={boardCount}
                    onChange={(e) => setBoardCount(Math.min(400, Math.max(1, Number(e.target.value))))}
                    className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              </>
            )}

            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-500">Rows / Room</span>
              <input
                type="number"
                min={2}
                max={12}
                value={boardRows}
                onChange={(e) => setBoardRows(Math.max(2, Math.min(12, Number(e.target.value))))}
                className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-500">Cols / Room</span>
              <input
                type="number"
                min={2}
                max={8}
                value={boardCols}
                onChange={(e) => setBoardCols(Math.max(2, Math.min(8, Number(e.target.value))))}
                className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {boardRooms.map((room) => (
              <div
                key={room.roomNo}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0b453c] dark:text-emerald-400">
                    {lang === 'en' ? `Room ${room.roomNo}` : `परीक्षा कक्ष ${room.roomNo}`}
                  </h3>
                  <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                    {room.range}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-center font-mono-tabular text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800">
                        <th className="border border-slate-200 px-2 py-1.5 dark:border-slate-700">Row</th>
                        {Array.from({ length: boardCols }, (_, c) => (
                          <th
                            key={c}
                            className="border border-slate-200 px-2 py-1.5 dark:border-slate-700"
                          >
                            C{c + 1} {c % 2 === 0 ? '↓' : '↑'}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {room.grid.map((rowVals, rIdx) => (
                        <tr key={rIdx}>
                          <td className="border border-slate-200 bg-slate-50/50 px-2 py-1.5 font-bold dark:border-slate-700 dark:bg-slate-800/40">
                            R{rIdx + 1}
                          </td>
                          {rowVals.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="border border-slate-200 px-2 py-1.5 dark:border-slate-700"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: LOCAL EXAM SEATING */}
      {activeTab === 'local-seating' && (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500">
                {lang === 'en' ? 'Left Seat Class' : 'बेंच बायां स्थान (कक्षा A)'}
              </span>
              <input
                value={classA}
                onChange={(e) => setClassA(e.target.value)}
                list="local-class-options"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500">
                {lang === 'en' ? 'Right Seat Class' : 'बेंच दायां स्थान (कक्षा B)'}
              </span>
              <input
                value={classB}
                onChange={(e) => setClassB(e.target.value)}
                list="local-class-options"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500">
                {lang === 'en' ? 'Benches per Room' : 'प्रति कक्ष बेंच संख्या'}
              </span>
              <input
                type="number"
                min={4}
                max={30}
                value={benchesPerRoom}
                onChange={(e) => setBenchesPerRoom(Number(e.target.value) || 12)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <datalist id="local-class-options">
              {availableClasses.map((cls) => (
                <option key={cls} value={cls} />
              ))}
            </datalist>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {localSeatingRooms.map((room) => (
              <div
                key={room.roomNo}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="mb-3 text-sm font-bold text-[#0b453c] dark:text-emerald-400">
                  {lang === 'en' ? `Room ${room.roomNo}` : `कक्ष ${room.roomNo}`} ({room.benches.length} Benches)
                </h3>
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                      <th className="border border-slate-200 px-2.5 py-1.5 dark:border-slate-700">Bench</th>
                      <th className="border border-slate-200 px-2.5 py-1.5 dark:border-slate-700">
                        Left ({classA})
                      </th>
                      <th className="border border-slate-200 px-2.5 py-1.5 dark:border-slate-700">
                        Right ({classB})
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {room.benches.map((b) => (
                      <tr key={b.benchNo}>
                        <td className="border border-slate-200 px-2.5 py-1.5 font-mono-tabular font-bold dark:border-slate-700">
                          B-{b.benchNo}
                        </td>
                        <td className="border border-slate-200 px-2.5 py-1.5 dark:border-slate-700">
                          {b.left}
                        </td>
                        <td className="border border-slate-200 px-2.5 py-1.5 dark:border-slate-700">
                          {b.right}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: EXAM DUTY ROSTER */}
      {activeTab === 'duty-roster' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[11px] font-semibold text-slate-500">
                {lang === 'en' ? 'Exam Dates (comma separated)' : 'परीक्षा तिथियां (अल्पविराम से अलग)'}
              </span>
              <input
                value={examDatesText}
                onChange={(e) => setExamDatesText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500">Rooms</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={dutyRooms}
                  onChange={(e) => setDutyRooms(Math.max(1, Math.min(12, Number(e.target.value))))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500">Shift</span>
                <input
                  value={examShift}
                  onChange={(e) => setExamShift(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#0b453c]" />
              {employees.length > 0
                ? `${employees.length} Local DB staff auto-rotated across shifts`
                : 'Using placeholder staff (Import Employees in Data Hub to use real names)'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={exportingXlsx}
                onClick={() => void exportCurrentXlsx()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#065F46] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#064E3B] disabled:opacity-50"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#f6c445]" />
                <span>{lang === 'en' ? 'Export XLSX' : 'XLSX डाउनलोड'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  exportCsvFile(
                    ['Date', ...Array.from({ length: dutyRooms }, (_, i) => `Room ${i + 1}`), 'Reliever'],
                    dutySchedule.map((d) => [d.date, ...d.rooms, d.reliever]),
                    'exam-duty-roster.csv'
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold hover:bg-slate-50 dark:border-slate-700"
              >
                CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">{lang === 'en' ? 'Date' : 'दिनांक'}</th>
                  {Array.from({ length: dutyRooms }, (_, r) => (
                    <th key={r} className="px-3 py-2.5 font-semibold">
                      Room {r + 1}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    {lang === 'en' ? 'Reliever' : 'रिलीवर'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {dutySchedule.map((row) => (
                  <tr key={row.date}>
                    <td className="px-3 py-2 font-mono-tabular font-bold">{row.date}</td>
                    {row.rooms.map((staff, idx) => (
                      <td key={idx} className="px-3 py-2">
                        {staff}
                      </td>
                    ))}
                    <td className="px-3 py-2 font-semibold text-emerald-700 dark:text-emerald-300">
                      {row.reliever}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
