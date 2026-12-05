import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Copy,
  Download,
  FileDown,
  FileUp,
  Image as ImageIcon,
  Plus,
  Scissors,
  Sparkles,
  Sun,
  Trash2,
  Snowflake,
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import {
  RAS_PRACTICE_QUESTIONS,
  SHIVIRA_PANCHANG_2026_27,
  SUITE_BLOG_ARTICLES,
} from '../../data/employeeSuiteCatalog';
import type { Language } from '../../types/portal';
import { exportTablePdf } from '../../utils/pdfExport';

interface SchoolShiviraUtilitiesStudioProps {
  mode: 'school-tools' | 'shivira-2627' | 'blog-guide' | 'other-tools';
  preset: string;
  lang: Language;
  onSelectBlogPreset?: (preset: string) => void;
}

// =============================================================================
// Krutidev 010 <-> Unicode (Mangal / Noto Sans Devanagari) Conversion Helpers
// =============================================================================
const KRUTI_TO_UNI_PAIRS: Array<[string, string]> = [
  ['ñ', '॰'], ['Q+Z', 'QZ+'], ['sas', 'sa'], ['aa', 'a'], ['र्झ', 'झ्र'], ['ZZ', 'Z'],
  ['‘', '"'], ['’', '"'], ['“', "'"], ['”', "'"],
  ['å', '०'], ['ƒ', '१'], ['„', '२'], ['…', '३'], ['†', '४'], ['‡', '५'], ['ˆ', '६'], ['‰', '७'], ['Š', '८'], ['‹', '९'],
  ['¶+', 'फ़्'], ['d+', 'क़'], ['[+k', 'ख़'], ['[+', 'ख़्'], ['x+', 'ग़'], ['T+', 'ज़्'], ['t+', 'ज़'], ['M+', 'ड़'], ['<+', 'ढ़'], ['Q+', 'फ़'], [';+', 'य़'], ['j+', 'ऱ'], ['u+', 'ऩ'],
  ['Ùk', 'त्त'], ['Ù', 'त्त्'], ['ä', 'क्त'], ['–', 'दृ'], ['—', 'कृ'], ['é', 'न्न'], ['™', 'न्न्'], ['=kk', '=k'], ['f=k', 'f='],
  ['à', 'ह्न'], ['á', 'ह्य'], ['â', 'हृ'], ['ã', 'ह्म'], ['ºz', 'ह्र'], ['º', 'ह्'], ['í', 'द्द'], ['{k', 'क्ष'], ['{', 'क्ष्'], ['=', 'त्र'], ['«', 'त्र्'], ['Nî', 'छ्य'], ['Vî', 'ट्य'], ['Bî', 'ठ्य'], ['Mî', 'ड्य'], ['<î', 'ढ्य'], ['|', 'द्य'], ['K', 'ज्ञ'], ['}', 'द्व'],
  ['J', 'श्र'], ['Vª', 'ट्र'], ['Mª', 'ड्र'], ['<ªª', 'ढ्र'], ['Nª', 'छ्र'], ['Ø', 'क्र'], ['Ý', 'फ्र'], ['nzZ', 'र्द्र'], ['æ', 'द्र'], ['ç', 'प्र'], ['Á', 'प्र'], ['xz', 'ग्र'], ['#', 'रु'], [':', 'रू'],
  ['v‚', 'ऑ'], ['vks', 'ओ'], ['vkS', 'औ'], ['vk', 'आ'], ['v', 'अ'], ['b±', 'ईं'], ['Ã', 'ई'], ['bZ', 'ई'], ['b', 'इ'], ['m', 'उ'], ['Å', 'ऊ'], [',s', 'ऐ'], [',', 'ए'], ['_', 'ऋ'],
  ['ô', 'क्क'], ['d', 'क'], ['Dk', 'क'], ['D', 'क्'], ['[k', 'ख'], ['[', 'ख्'], ['x', 'ग'], ['Xk', 'ग'], ['X', 'ग्'], ['Ä', 'घ'], ['?k', 'घ'], ['?', 'घ्'], ['³', 'ङ'],
  ['pkS', 'चै'], ['p', 'च'], ['Pk', 'च'], ['P', 'च्'], ['N', 'छ'], ['t', 'ज'], ['Tk', 'ज'], ['T', 'ज्'], ['>', 'झ'], ['÷', 'झ्'], ['¥', 'ञ'],
  ['ê', 'ट्ट'], ['ë', 'ट्ठ'], ['V', 'ट'], ['B', 'ठ'], ['ì', 'ड्ड'], ['ï', 'ड्ढ'], ['M+', 'ड़'], ['<+', 'ढ़'], ['M', 'ड'], ['<', 'ढ'], ['.k', 'ण'], ['.', 'ण्'],
  ['r', 'त'], ['Rk', 'त'], ['R', 'त्'], ['Fk', 'थ'], ['F', 'थ्'], ['n', 'द'], ['/k', 'ध'], ['èk', 'ध'], ['/', 'ध्'], ['è', 'ध्'], ['u', 'न'], ['Uk', 'न'], ['U', 'न्'],
  ['i', 'प'], ['Ik', 'प'], ['I', 'प्'], ['Q', 'फ'], ['¶', 'फ्'], ['c', 'ब'], ['Ck', 'ब'], ['C', 'ब्'], ['Hk', 'भ'], ['H', 'भ्'], ['e', 'म'], ['Ek', 'म'], ['E', 'म्'],
  [';', 'य'], ['¸', 'य्'], ['j', 'र'], ['y', 'ल'], ['Yk', 'ल'], ['Y', 'ल्'], ['G', 'ळ'], ['o', 'व'], ['Ok', 'व'], ['O', 'व्'],
  ["'k", 'श'], ["'", 'श्'], ['"k', 'ष'], ['"', 'ष्'], ['l', 'स'], ['Lk', 'स'], ['L', 'स्'], ['g', 'ह'],
  ['È', 'ीं'], ['z', '्र'], ['Ì', 'द्द'], ['Í', 'ट्ट'], ['Î', 'ट्ठ'], ['Ï', 'ड्ड'], ['Ñ', 'कृ'], ['Ò', 'भ'], ['Ó', '्य'], ['Ô', 'ड्ढ'], ['Ö', 'झ्'], ['Ø', 'क्र'], ['Ù', 'त्त्'], ['Ük', 'श'], ['Ü', 'श्'],
  ['‚', 'ॉ'], ['¨', 'ो'], ['ks', 'ो'], ['©', 'ौ'], ['kS', 'ौ'], ['k', 'ा'], ['h', 'ी'], ['q', 'ु'], ['w', 'ू'], ['`', 'ृ'], ['s', 'े'], ['S', 'ै'], ['a', 'ं'], ['¡', 'ँ'], ['%', 'ः'], ['W', 'ॅ'], ['•', '·'], ['·', '•'], ['∙', '•'], ['·', '·'], ['~j', '्र'], ['~', '्'], ['+', '़'], ['A', '।'],
];

function convertKrutiDevToUnicode(input: string): string {
  let text = input;
  for (const [k, u] of KRUTI_TO_UNI_PAIRS) {
    text = text.split(k).join(u);
  }
  // Reposition 'f' (छोटी इ की मात्रा) right of consonant cluster
  text = text.replace(/f([क-हक़-य़](?:्[क-हक़-य़])*)/g, '$1ि');
  // Reposition 'Z' (रेफ र्) left of preceding consonant
  text = text.replace(/([क-हक़-य़][ा-ौँंः]*)Z/g, 'र्$1');
  return text;
}

function convertUnicodeToKrutiDev(input: string): string {
  let text = input;
  // Move छोटी इ की मात्रा before consonant cluster
  text = text.replace(/([क-हक़-य़](?:्[क-हक़-य़])*)ि/g, 'f$1');
  // Move रेफ र् after consonant
  text = text.replace(/र्([क-हक़-य़][ा-ौँंः]*)/g, '$1Z');

  const UNI_TO_KRUTI: Array<[string, string]> = [
    ['क्ष', '{k'], ['त्र', '='], ['ज्ञ', 'K'], ['श्र', 'J'], ['प्र', 'ç'], ['क्र', 'Ø'], ['द्र', 'æ'],
    ['ओ', 'vks'], ['औ', 'vkS'], ['आ', 'vk'], ['अ', 'v'], ['ई', 'bZ'], ['इ', 'b'], ['उ', 'm'], ['ऊ', 'Å'], ['ऐ', ',s'], ['ए', ','], ['ऋ', '_'],
    ['क', 'd'], ['ख', '[k'], ['ग', 'x'], ['घ', '?k'], ['च', 'p'], ['छ', 'N'], ['ज', 't'], ['झ', '>'],
    ['ट', 'V'], ['ठ', 'B'], ['ड', 'M'], ['ढ', '<'], ['ण', '.k'],
    ['त', 'r'], ['थ', 'Fk'], ['द', 'n'], ['ध', '/k'], ['न', 'u'],
    ['प', 'i'], ['फ', 'Q'], ['ब', 'c'], ['भ', 'Hk'], ['म', 'e'],
    ['य', ';'], ['र', 'j'], ['ल', 'y'], ['व', 'o'], ['श', "'k"], ['ष', '"k'], ['स', 'l'], ['ह', 'g'],
    ['ो', 'ks'], ['ौ', 'kS'], ['ा', 'k'], ['ी', 'h'], ['ु', 'q'], ['ू', 'w'], ['ृ', '`'], ['े', 's'], ['ै', 'S'], ['ं', 'a'], ['ँ', '¡'], ['ः', '%'], ['्', '~'], ['।', 'A'],
  ];
  for (const [u, k] of UNI_TO_KRUTI) {
    text = text.split(u).join(k);
  }
  return text;
}

function formatInr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function SchoolShiviraUtilitiesStudio({
  mode,
  preset,
  lang,
  onSelectBlogPreset,
}: SchoolShiviraUtilitiesStudioProps) {
  // 1. SNA Tracker state
  const [snaEntries, setSnaEntries] = useState([
    { id: 's1', component: 'Composite School Grant (CSG)', budget: 50000, spent: 31400, voucherNo: 'SNA/26/101' },
    { id: 's2', component: 'Sports & Physical Education Grant', budget: 10000, spent: 6800, voucherNo: 'SNA/26/102' },
    { id: 's3', component: 'Library Books & Reading Corner', budget: 15000, spent: 11250, voucherNo: 'SNA/26/103' },
    { id: 's4', component: 'Swachhata Action Plan (10% Mandatory)', budget: 5000, spent: 4200, voucherNo: 'SNA/26/104' },
  ]);

  // 2. Advanced Multi-Faculty Timetable state
  const [selectedFaculty, setSelectedFaculty] = useState<'Science' | 'Arts' | 'Commerce'>('Science');
  const facultyTimetables: Record<'Science' | 'Arts' | 'Commerce', string[][]> = {
    Science: [
      ['Class 11 Sci', 'Physics', 'Chemistry', 'Maths / Bio', 'English', 'Hindi', 'Physics Lab', 'Computer', 'Sports/Lib'],
      ['Class 12 Sci', 'Chemistry', 'Maths / Bio', 'Physics', 'Hindi', 'English', 'Chem/Bio Lab', 'Revision', 'Library'],
    ],
    Arts: [
      ['Class 11 Arts', 'Geography', 'Pol. Science', 'History', 'English', 'Hindi Lit', 'Geography Map', 'Economics', 'Library'],
      ['Class 12 Arts', 'History', 'Economics', 'Geography', 'Hindi', 'English', 'Pol. Science', 'Test Prep', 'Sports'],
    ],
    Commerce: [
      ['Class 11 Com', 'Accountancy', 'Business St.', 'Economics', 'English', 'Hindi', 'Tally / ICT', 'Case Study', 'Library'],
      ['Class 12 Com', 'Business St.', 'Accountancy', 'Economics', 'Hindi', 'English', 'Practice Lab', 'Revision', 'Sports'],
    ],
  };

  // 3. Shivira 2026-27 state
  const [selectedMonthId, setSelectedMonthId] = useState(SHIVIRA_PANCHANG_2026_27[0].id);

  // 4. Krutidev Converter state
  const [krutiText, setKrutiText] = useState('jktLFkku ljdkj — f\'k{kk foHkkx ¼\'kkyk lgk;d½');
  const [unicodeText, setUnicodeText] = useState('राजस्थान सरकार — शिक्षा विभाग (शाला सहायक)');
  const [copiedMsg, setCopiedMsg] = useState('');

  // 5. PDF Utility Suite state (real pdf-lib)
  const [pdfMergeFiles, setPdfMergeFiles] = useState<File[]>([]);
  const [pdfSplitFile, setPdfSplitFile] = useState<File | null>(null);
  const [splitFromPage, setSplitFromPage] = useState(1);
  const [splitToPage, setSplitToPage] = useState(1);
  const [pdfStatus, setPdfStatus] = useState('');

  // 6. RAS Quiz state
  const [rasAnswers, setRasAnswers] = useState<Record<string, number>>({});
  const [rasSubmitted, setRasSubmitted] = useState(false);

  // 7. RSR Leave Account Calculator state
  const [openingPl, setOpeningPl] = useState(142);
  const [plTaken, setPlTaken] = useState(15);
  const [halfYearsAdd, setHalfYearsAdd] = useState(2);
  const [openingHpl, setOpeningHpl] = useState(80);
  const [commutedTaken, setCommutedTaken] = useState(10);
  const [cclAvailed, setCclAvailed] = useState(90);

  // 8. Photo & Signature Resizer state
  const [targetKb, setTargetKb] = useState(50);
  const [maxWidthPx, setMaxWidthPx] = useState(400);
  const [resizedInfo, setResizedInfo] = useState<{ url: string; sizeKb: number; name: string } | null>(null);

  // =========================================================================
  // MODE A: SCHOOL UTILITIES (SNA Tracker & Advanced Multi-Faculty Timetable 2)
  // =========================================================================
  if (mode === 'school-tools') {
    if (preset === 'timetable-advanced') {
      const rows = facultyTimetables[selectedFaculty];
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
              {(['Science', 'Arts', 'Commerce'] as const).map((fac) => (
                <button
                  key={fac}
                  type="button"
                  onClick={() => setSelectedFaculty(fac)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedFaculty === fac
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {fac} Faculty
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                exportTablePdf({
                  lang,
                  title: `Senior Secondary Timetable (${selectedFaculty} Stream — Shivira Norms)`,
                  columns: ['Class / Stream', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6 (Lab/Act)', 'P7', 'P8'],
                  rows,
                  orientation: 'landscape',
                  fileName: `advanced-timetable-${selectedFaculty.toLowerCase()}.pdf`,
                })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Export {selectedFaculty} PDF</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2.5">Stream</th>
                  {['P1', 'P2', 'P3', 'P4', 'P5', 'P6 (Lab)', 'P7', 'P8'].map((p) => (
                    <th key={p} className="px-3 py-2.5">{p}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((cell, ci) => (
                      <td key={ci} className={`px-3 py-2.5 ${ci === 0 ? 'font-bold text-[var(--accent-primary)]' : ''}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // SNA (Single Nodal Account) Tracker
    const totalBudget = snaEntries.reduce((s, e) => s + e.budget, 0);
    const totalSpent = snaEntries.reduce((s, e) => s + e.spent, 0);
    const remaining = totalBudget - totalSpent;
    const utilPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">Total Samagra Shiksha SNA Limit</p>
            <p className="mt-1 font-mono-tabular text-xl font-bold">{formatInr(totalBudget)}</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">Total Utilized ({utilPct}%)</p>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-emerald-700 dark:text-emerald-300">{formatInr(totalSpent)}</p>
          </div>
          <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
            <p className="text-[11px] font-semibold text-[var(--accent-primary)]">Available Balance</p>
            <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[var(--accent-primary)]">{formatInr(remaining)}</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              setSnaEntries((prev) => [
                ...prev,
                { id: `s-${Date.now()}`, component: 'New Grant Component', budget: 10000, spent: 0, voucherNo: `SNA/26/${105 + prev.length}` },
              ])
            }
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Add Component
          </button>
          <button
            type="button"
            onClick={() =>
              exportTablePdf({
                lang,
                title: lang === 'hi' ? 'SNA (समग्र शिक्षा) अनुदान उपयोगिता विवरण (UC)' : 'SNA (Single Nodal Account) Samagra Shiksha Utilization Statement',
                columns: ['Grant Component', 'Voucher Ref', 'Limit (₹)', 'Spent (₹)', 'Balance (₹)'],
                rows: [
                  ...snaEntries.map((e) => [e.component, e.voucherNo, formatInr(e.budget), formatInr(e.spent), formatInr(e.budget - e.spent)]),
                  ['TOTAL', `${utilPct}% Used`, formatInr(totalBudget), formatInr(totalSpent), formatInr(remaining)],
                ],
                fileName: 'sna-samagra-shiksha-tracker.pdf',
              })
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" /> Export UC PDF
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2">Grant Component</th>
                <th className="px-3 py-2">Voucher No.</th>
                <th className="px-3 py-2">Budget Limit (₹)</th>
                <th className="px-3 py-2">Expenditure (₹)</th>
                <th className="px-3 py-2">Balance</th>
                <th className="px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {snaEntries.map((e) => (
                <tr key={e.id}>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={e.component}
                      onChange={(ev) => setSnaEntries((prev) => prev.map((x) => (x.id === e.id ? { ...x, component: ev.target.value } : x)))}
                      className="h-8 w-full min-w-[180px] rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={e.voucherNo}
                      onChange={(ev) => setSnaEntries((prev) => prev.map((x) => (x.id === e.id ? { ...x, voucherNo: ev.target.value } : x)))}
                      className="h-8 w-28 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="number"
                      value={e.budget}
                      onChange={(ev) => setSnaEntries((prev) => prev.map((x) => (x.id === e.id ? { ...x, budget: Number(ev.target.value) || 0 } : x)))}
                      className="h-8 w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="number"
                      value={e.spent}
                      onChange={(ev) => setSnaEntries((prev) => prev.map((x) => (x.id === e.id ? { ...x, spent: Number(ev.target.value) || 0 } : x)))}
                      className="h-8 w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs"
                    />
                  </td>
                  <td className={`px-3 py-1.5 font-mono-tabular font-bold ${e.budget - e.spent < 0 ? 'text-rose-600' : 'text-[var(--accent-primary)]'}`}>
                    {formatInr(e.budget - e.spent)}
                  </td>
                  <td className="px-2 py-1.5">
                    {snaEntries.length > 1 && (
                      <button type="button" onClick={() => setSnaEntries((prev) => prev.filter((x) => x.id !== e.id))} className="text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODE B: SHIVIRA PANCHANG 2026-27 (All 12 Months Interactive Portal)
  // =========================================================================
  if (mode === 'shivira-2627') {
    const activeMonth =
      SHIVIRA_PANCHANG_2026_27.find((m) => m.id === selectedMonthId) ?? SHIVIRA_PANCHANG_2026_27[0];
    const totalAnnualWorkingDays = SHIVIRA_PANCHANG_2026_27.reduce((s, m) => s + m.workingDays, 0);

    return (
      <div className="space-y-5">
        {/* 12-Month Academic Switcher (Jul 2026 -> Jun 2027) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {SHIVIRA_PANCHANG_2026_27.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMonthId(m.id)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  m.id === activeMonth.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                {m.monthName[lang]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              exportTablePdf({
                lang,
                title: lang === 'hi' ? 'शिविरा पंचांग सत्र 2026–27 (संपूर्ण 12 माह)' : 'Shivira Panchang Academic Calendar 2026–27 (All 12 Months)',
                subtitle: `Total Working Days: ${totalAnnualWorkingDays} | Summer: 7:30 AM – 1:00 PM | Winter: 10:00 AM – 4:00 PM`,
                columns: ['Month', 'Days', 'School Timing', 'Key Holidays & Exams', 'Shala Darpan Compliance'],
                rows: SHIVIRA_PANCHANG_2026_27.map((m) => [
                  m.monthName[lang],
                  String(m.workingDays),
                  m.schoolTiming[lang],
                  `${m.holidaysAndJayantis[lang][0]} | ${m.examsAndAssessments[lang][0]}`,
                  m.shalaDarpanTasks[lang].join('; '),
                ]),
                orientation: 'landscape',
                fileName: 'shivira-panchang-2026-27-full.pdf',
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>{lang === 'hi' ? 'संपूर्ण 2026-27 PDF' : 'Export Full 2026–27 PDF'}</span>
          </button>
        </div>

        {/* Selected Month Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-xs">
              {activeMonth.season === 'summer' ? <Sun className="h-5 w-5" /> : <Snowflake className="h-5 w-5" />}
            </span>
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{activeMonth.monthName[lang]}</h3>
              <p className="text-xs font-medium text-[var(--text-secondary)]">{activeMonth.schoolTiming[lang]}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 font-mono-tabular">
            <div className="rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-center">
              <p className="text-[10px] text-[var(--text-muted)]">{lang === 'hi' ? 'कार्यदिवस' : 'Working Days'}</p>
              <p className="text-base font-extrabold text-[var(--accent-primary)]">{activeMonth.workingDays}</p>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-center">
              <p className="text-[10px] text-[var(--text-muted)]">{lang === 'hi' ? 'वार्षिक कुल' : 'Annual Total'}</p>
              <p className="text-base font-extrabold text-[var(--text-primary)]">{totalAnnualWorkingDays}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <CalendarDays className="h-4 w-4 text-[var(--accent-heritage)]" />
              {lang === 'hi' ? 'अवकाश एवं जयंतियाँ' : 'Holidays, Breaks & Jayantis'}
            </h4>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-[var(--text-secondary)]">
              {activeMonth.holidaysAndJayantis[lang].map((h, i) => <li key={i}>{h}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
              {lang === 'hi' ? 'परीक्षाएँ एवं आकलन' : 'Exams & RKSMBK Assessments'}
            </h4>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-[var(--text-secondary)]">
              {activeMonth.examsAndAssessments[lang].map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <Sparkles className="h-4 w-4 text-amber-600" />
              {lang === 'hi' ? 'शनिवार नो-बैग डे थीम' : 'Saturday No-Bag Day Themes'}
            </h4>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-[var(--text-secondary)]">
              {activeMonth.noBagDayThemes[lang].map((n, i) => <li key={i}>{n}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {lang === 'hi' ? 'शाला दर्पण एवं IFMS अनुपालन कार्य' : 'Shala Darpan & IFMS Compliance Tasks'}
            </h4>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-[var(--text-secondary)]">
              {activeMonth.shalaDarpanTasks[lang].map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODE C: 11 BLOG POSTS & SCHEME GUIDES (SECTION 11)
  // =========================================================================
  if (mode === 'blog-guide') {
    const article = SUITE_BLOG_ARTICLES[preset] ?? SUITE_BLOG_ARTICLES['ops-nps-ups'];
    const allArticles = Object.values(SUITE_BLOG_ARTICLES);
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <span className="inline-block rounded-md bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-primary)]">
              {article.category[lang]} · {article.readMinutes} min · {article.updatedISO}
            </span>
            <h3 className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">{article.title[lang]}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{article.summary[lang]}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              exportTablePdf({
                lang,
                title: article.title[lang],
                subtitle: `ShalaSahayak.in Reference Guide | Updated: ${article.updatedISO}`,
                columns: [lang === 'hi' ? 'विषय खंड' : 'Section', lang === 'hi' ? 'विस्तृत विवरण' : 'Detailed Guidance'],
                rows: [
                  [lang === 'hi' ? 'मुख्य बिंदु' : 'Key Highlights', article.highlights[lang].join(' • ')],
                  ...article.sections.map((s) => [s.heading[lang], s.body[lang]]),
                ],
                fileName: `${article.preset}-guide.pdf`,
              })
            }
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>{lang === 'hi' ? 'गाइड PDF' : 'Save Guide PDF'}</span>
          </button>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs font-bold text-[var(--text-primary)]">
            {lang === 'hi' ? 'प्रमुख बिंदु (Key Takeaways)' : 'Key Statutory Takeaways'}
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
            {article.highlights[lang].map((h, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          {article.sections.map((sec, i) => (
            <div key={i} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h4 className="text-sm font-bold text-[var(--text-primary)]">{sec.heading[lang]}</h4>
              <p className="mt-2 text-xs leading-6 text-[var(--text-secondary)]">{sec.body[lang]}</p>
            </div>
          ))}
        </div>

        {article.officialLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {article.officialLinks.map((lnk) => (
              <a
                key={lnk.url}
                href={lnk.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
              >
                <span>{lnk.label[lang]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        )}

        {/* Quick switcher to browse all 11 guides */}
        {onSelectBlogPreset && (
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <p className="mb-2 text-[11px] font-bold text-[var(--text-muted)]">
              {lang === 'hi' ? 'अन्य ब्लॉग एवं सरकारी योजना गाइड (11)' : 'Browse All 11 Scheme & Rule Guides'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {allArticles.map((a) => (
                <button
                  key={a.preset}
                  type="button"
                  onClick={() => onSelectBlogPreset(a.preset)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                    a.preset === article.preset
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  {a.category[lang]}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MODE D: SECTION 12 — OTHER UTILITIES (Krutidev, PDF Suite, RAS, Leave, Photo)
  // =========================================================================
  if (preset === 'krutidev') {
    const copyValue = (val: string, label: string) => {
      navigator.clipboard?.writeText(val);
      setCopiedMsg(label);
      setTimeout(() => setCopiedMsg(''), 2000);
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">Krutidev 010 (Legacy Font Text)</span>
              <button
                type="button"
                onClick={() => copyValue(krutiText, 'Krutidev')}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold"
              >
                <Copy className="h-3 w-3" /> Copy
              </button>
            </div>
            <textarea
              rows={7}
              value={krutiText}
              onChange={(e) => setKrutiText(e.target.value)}
              placeholder="Paste Krutidev 010 text here..."
              className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs"
            />
            <button
              type="button"
              onClick={() => setUnicodeText(convertKrutiDevToUnicode(krutiText))}
              className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Convert Krutidev → Unicode (Mangal)</span>
            </button>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">Unicode / Mangal / Noto Sans Devanagari</span>
              <button
                type="button"
                onClick={() => copyValue(unicodeText, 'Unicode')}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold"
              >
                <Copy className="h-3 w-3" /> Copy
              </button>
            </div>
            <textarea
              rows={7}
              value={unicodeText}
              onChange={(e) => setUnicodeText(e.target.value)}
              placeholder="यहाँ हिंदी यूनिकोड टेक्स्ट लिखें या पेस्ट करें..."
              className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm"
            />
            <button
              type="button"
              onClick={() => setKrutiText(convertUnicodeToKrutiDev(unicodeText))}
              className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-4 text-xs font-bold text-[var(--accent-primary)]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Convert Unicode → Krutidev 010</span>
            </button>
          </div>
        </div>
        {copiedMsg && <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Copied {copiedMsg} text to clipboard!</p>}
      </div>
    );
  }

  if (preset === 'pdf-suite') {
    const triggerBlobDownload = (bytes: Uint8Array, name: string) => {
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const blob = new Blob([copy.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    const handleMergePdfs = async () => {
      if (pdfMergeFiles.length < 2) {
        setPdfStatus(lang === 'hi' ? 'कृपया मर्ज करने के लिए कम से कम 2 PDF फ़ाइलें चुनें।' : 'Please select at least 2 PDF files to merge.');
        return;
      }
      try {
        setPdfStatus(lang === 'hi' ? 'PDF फ़ाइलें मर्ज हो रही हैं...' : 'Merging PDF files in browser...');
        const merged = await PDFDocument.create();
        for (const file of pdfMergeFiles) {
          const buf = await file.arrayBuffer();
          const doc = await PDFDocument.load(buf);
          const pages = await merged.copyPages(doc, doc.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        }
        const outBytes = await merged.save({ useObjectStreams: true });
        triggerBlobDownload(outBytes, 'ShalaSahayak-Merged.pdf');
        setPdfStatus(
          lang === 'hi'
            ? `सफलतापूर्वक ${pdfMergeFiles.length} PDF मर्ज हो गए (${Math.round(outBytes.byteLength / 1024)} KB)!`
            : `Merged ${pdfMergeFiles.length} PDFs successfully (${Math.round(outBytes.byteLength / 1024)} KB)!`
        );
      } catch {
        setPdfStatus(lang === 'hi' ? 'PDF पढ़ने में त्रुटि (संभवतः पासवर्ड-सुरक्षित PDF)।' : 'Unable to process one of the PDFs (check if password-protected).');
      }
    };

    const handleSplitPdf = async () => {
      if (!pdfSplitFile) {
        setPdfStatus(lang === 'hi' ? 'कृपया स्प्लिट करने हेतु एक PDF चुनें।' : 'Please select a PDF file to split.');
        return;
      }
      try {
        const buf = await pdfSplitFile.arrayBuffer();
        const src = await PDFDocument.load(buf);
        const total = src.getPageCount();
        const start = Math.max(1, Math.min(total, splitFromPage));
        const end = Math.max(start, Math.min(total, splitToPage));
        const out = await PDFDocument.create();
        const indices = Array.from({ length: end - start + 1 }, (_, i) => start - 1 + i);
        const copied = await out.copyPages(src, indices);
        copied.forEach((p) => out.addPage(p));
        const outBytes = await out.save({ useObjectStreams: true });
        triggerBlobDownload(outBytes, `ShalaSahayak-Pages-${start}-to-${end}.pdf`);
        setPdfStatus(`Extracted pages ${start}–${end} of ${total} (${Math.round(outBytes.byteLength / 1024)} KB)!`);
      } catch {
        setPdfStatus('Unable to split this PDF file.');
      }
    };

    const handleCompressImageToPdf = async (file: File) => {
      try {
        setPdfStatus('Compressing document under 100KB for Shala Darpan...');
        const img = new Image();
        const url = URL.createObjectURL(file);
        await new Promise<void>((res, rej) => {
          img.onload = () => res();
          img.onerror = () => rej();
          img.src = url;
        });
        const canvas = document.createElement('canvas');
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);

        // Iteratively lower quality until <= 95KB
        let quality = 0.72;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length * 0.75 > 92 * 1024 && quality > 0.2) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        const jpgBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
        const pdfDoc = await PDFDocument.create();
        const embedded = await pdfDoc.embedJpg(jpgBytes);
        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        const outBytes = await pdfDoc.save({ useObjectStreams: true });
        triggerBlobDownload(outBytes, 'ShalaSahayak-Compressed-Under-100KB.pdf');
        setPdfStatus(`Compressed PDF ready (${Math.round(outBytes.byteLength / 1024)} KB) — Shala Darpan ready!`);
      } catch {
        setPdfStatus('Unable to compress selected image into PDF.');
      }
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Merge PDFs */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <FileUp className="h-4 w-4 text-[var(--accent-primary)]" /> 1. Merge Multiple PDFs
            </h4>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">Combine orders, bills & certificates locally.</p>
            <input
              type="file"
              accept="application/pdf"
              multiple
              onChange={(e) => setPdfMergeFiles(Array.from(e.target.files ?? []))}
              className="mt-3 block w-full text-xs"
            />
            <p className="mt-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
              {pdfMergeFiles.length} file(s) selected
            </p>
            <button
              type="button"
              onClick={handleMergePdfs}
              className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
            >
              <Download className="h-3.5 w-3.5" /> Merge & Download
            </button>
          </div>

          {/* Split PDF */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <Scissors className="h-4 w-4 text-[var(--accent-heritage)]" /> 2. Split / Extract Pages
            </h4>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">Extract exact page range from a large PDF.</p>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setPdfSplitFile(e.target.files?.[0] ?? null)}
              className="mt-3 block w-full text-xs"
            />
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span>From</span>
              <input type="number" min={1} value={splitFromPage} onChange={(e) => setSplitFromPage(Number(e.target.value) || 1)} className="h-7 w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular" />
              <span>To</span>
              <input type="number" min={1} value={splitToPage} onChange={(e) => setSplitToPage(Number(e.target.value) || 1)} className="h-7 w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-tabular" />
            </div>
            <button
              type="button"
              onClick={handleSplitPdf}
              className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950"
            >
              <Scissors className="h-3.5 w-3.5" /> Split & Download
            </button>
          </div>

          {/* Compress Under 100KB for Shala Darpan */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <ImageIcon className="h-4 w-4 text-emerald-600" /> 3. Scan / Photo → PDF (&lt;100KB)
            </h4>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">Auto-compresses scanned document images under 100KB for Shala Darpan & SSO.</p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleCompressImageToPdf(f);
              }}
              className="mt-3 block w-full text-xs"
            />
          </div>
        </div>
        {pdfStatus && (
          <p className="rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-primary-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-primary)]">
            {pdfStatus}
          </p>
        )}
      </div>
    );
  }

  if (preset === 'ras-portal') {
    const score = RAS_PRACTICE_QUESTIONS.reduce(
      (s, q) => s + (rasAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)]">
              {lang === 'hi' ? 'RPSC RAS प्रीलिम्स अभ्यास टेस्ट एवं पाठ्यक्रम' : 'RPSC RAS Prelims Practice Test & Syllabus Overview'}
            </h4>
            <p className="text-xs text-[var(--text-muted)]">
              Rajasthan History, Polity, Geography, Economy & Science · Negative Marking 1/3 in Actual Exam
            </p>
          </div>
          {rasSubmitted && (
            <span className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 font-mono-tabular text-xs font-bold text-white dark:text-slate-950">
              Score: {score} / {RAS_PRACTICE_QUESTIONS.length}
            </span>
          )}
        </div>

        <div className="space-y-3">
          {RAS_PRACTICE_QUESTIONS.map((q, qi) => (
            <div key={q.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-[11px] font-bold text-[var(--accent-heritage)]">{q.topic[lang]}</p>
              <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                Q{qi + 1}. {q.question[lang]}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options[lang].map((opt, oi) => {
                  const picked = rasAnswers[q.id] === oi;
                  const isRight = rasSubmitted && oi === q.correctIndex;
                  const isWrong = rasSubmitted && picked && oi !== q.correctIndex;
                  return (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => setRasAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        isRight
                          ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : isWrong
                            ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                            : picked
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                      }`}
                    >
                      {String.fromCharCode(65 + oi)}. {opt}
                    </button>
                  );
                })}
              </div>
              {rasSubmitted && (
                <p className="mt-2.5 text-[11px] text-[var(--text-secondary)]">
                  <strong>{lang === 'hi' ? 'व्याख्या:' : 'Explanation:'}</strong> {q.explanation[lang]}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRasSubmitted(true)}
            className="inline-flex h-9 items-center rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white dark:text-slate-950"
          >
            {lang === 'hi' ? 'उत्तर जाँचें व स्कोर देखें' : 'Submit & Check Score'}
          </button>
          {rasSubmitted && (
            <button
              type="button"
              onClick={() => { setRasAnswers({}); setRasSubmitted(false); }}
              className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold"
            >
              Reset Quiz
            </button>
          )}
        </div>
      </div>
    );
  }

  if (preset === 'leave-calculator') {
    const rawPl = openingPl + halfYearsAdd * 15 - plTaken;
    const closingPl = Math.min(300, Math.max(0, rawPl));
    const lapsedPl = Math.max(0, rawPl - 300);
    const closingHpl = Math.max(0, openingHpl - commutedTaken * 2);
    const remainingCcl = Math.max(0, 730 - cclAvailed);

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Opening PL', val: openingPl, set: setOpeningPl },
            { label: 'Half-Year Credits (×15)', val: halfYearsAdd, set: setHalfYearsAdd },
            { label: 'PL Taken / Surrendered', val: plTaken, set: setPlTaken },
            { label: 'Opening HPL', val: openingHpl, set: setOpeningHpl },
            { label: 'Commuted Leave (×2 HPL)', val: commutedTaken, set: setCommutedTaken },
            { label: 'CCL Availed (of 730d)', val: cclAvailed, set: setCclAvailed },
          ].map((f) => (
            <label key={f.label} className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{f.label}</span>
              <input type="number" min={0} value={f.val} onChange={(e) => f.set(Math.max(0, Number(e.target.value) || 0))} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs font-bold" />
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
            <p className="text-[11px] font-semibold text-[var(--accent-primary)]">Closing PL Balance (Max 300 Cap)</p>
            <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[var(--accent-primary)]">{closingPl} Days</p>
            {lapsedPl > 0 && <p className="text-[11px] text-rose-600">{lapsedPl} days above 300 cap</p>}
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">Closing HPL Balance</p>
            <p className="mt-1 font-mono-tabular text-2xl font-extrabold">{closingHpl} Days</p>
            <p className="text-[11px] text-[var(--text-muted)]">({commutedTaken} commuted = {commutedTaken * 2} HPL debited)</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-muted)]">Remaining Child Care Leave (CCL)</p>
            <p className="mt-1 font-mono-tabular text-2xl font-extrabold">{remainingCcl} Days</p>
            <p className="text-[11px] text-[var(--text-muted)]">Out of 730-day RSR lifetime limit</p>
          </div>
        </div>
      </div>
    );
  }

  // Photo & Signature Resizer (<20KB / <50KB / <100KB)
  const handleResizePhoto = async (file: File) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej();
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, maxWidthPx / img.width);
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    let q = 0.88;
    let outUrl = canvas.toDataURL('image/jpeg', q);
    while (outUrl.length * 0.75 > targetKb * 1024 && q > 0.15) {
      q -= 0.08;
      outUrl = canvas.toDataURL('image/jpeg', q);
    }
    const sizeKb = Math.max(1, Math.round((outUrl.length * 0.75) / 1024));
    setResizedInfo({ url: outUrl, sizeKb, name: `resized-${targetKb}kb-${file.name.replace(/\.[^.]+$/, '')}.jpg` });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Target Max Size (KB)</span>
          <select value={targetKb} onChange={(e) => setTargetKb(Number(e.target.value))} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs">
            <option value={20}>20 KB (Signature — SSO / RPSC)</option>
            <option value={50}>50 KB (Passport Photo — Shala Darpan)</option>
            <option value={100}>100 KB (Document Scan)</option>
          </select>
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Max Width (px)</span>
          <input type="number" value={maxWidthPx} onChange={(e) => setMaxWidthPx(Math.max(100, Number(e.target.value) || 400))} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-tabular text-xs" />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Upload Photo / Signature</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleResizePhoto(f);
            }}
            className="mt-1.5 block w-full text-xs"
          />
        </label>
      </div>

      {resizedInfo && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-4">
          <div className="flex items-center gap-3">
            <img src={resizedInfo.url} alt="Resized preview" className="h-16 w-16 rounded-lg border border-[var(--border-subtle)] bg-white object-contain" />
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">{resizedInfo.name}</p>
              <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">Final Size: {resizedInfo.sizeKb} KB</p>
            </div>
          </div>
          <a
            href={resizedInfo.url}
            download={resizedInfo.name}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
          >
            <Download className="h-3.5 w-3.5" /> Download JPG
          </a>
        </div>
      )}
    </div>
  );
}
