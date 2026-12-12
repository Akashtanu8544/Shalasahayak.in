import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, FileDown, FileText, Plus, Printer, Trash2, Upload } from 'lucide-react';
import type { Language } from '../../types/portal';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../../utils/pdfExport';
import { isPlainLeftClick } from '../../utils/routes';

interface ToolProps {
  lang: Language;
  onBack: () => void;
  onNavigatePath?: (path: string) => void;
}

function LinkCta({ href, label, onNavigatePath }: { href: string; label: string; onNavigatePath?: (p: string) => void }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (onNavigatePath && isPlainLeftClick(e)) {
          e.preventDefault();
          onNavigatePath(href);
        }
      }}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
    >
      {label}
      <ArrowRight className="h-3.5 w-3.5" />
    </a>
  );
}

type CertKind = 'tc' | 'bonafide' | 'character' | 'dob';

export function TcBonafideCertificateMaker({ lang, onBack, onNavigatePath }: ToolProps) {
  const isHi = lang === 'hi';
  const [certKind, setCertKind] = useState<CertKind>('bonafide');
  const [schoolName, setSchoolName] = useState('Govt. Senior Secondary School, Sanganer (Jaipur)');
  const [udiseCode, setUdiseCode] = useState('08120504201');
  const [nicCode, setNicCode] = useState('214508');
  const [dispatchNo, setDispatchNo] = useState('GSSS/2026-27/148');
  const [issueDate, setIssueDate] = useState('2026-07-15');
  const [studentName, setStudentName] = useState('Kavita Kumari Meena');
  const [fatherName, setFatherName] = useState('Shri Ramprasad Meena');
  const [motherName, setMotherName] = useState('Smt. Geeta Devi');
  const [srNumber, setSrNumber] = useState('4821');
  const [penApaar, setPenApaar] = useState('210845679012');
  const [studentClass, setStudentClass] = useState('Class 10 (Section A)');
  const [session, setSession] = useState('2026-27');
  const [dob, setDob] = useState('2011-08-14');
  const [admissionDate, setAdmissionDate] = useState('2021-07-05');
  const [leavingDate, setLeavingDate] = useState('2026-07-10');
  const [leavingReason, setLeavingReason] = useState('Higher Studies / Parent Transfer');
  const [conduct, setConduct] = useState('Good / Uttam');

  const certMeta: Record<CertKind, { titleEn: string; titleHi: string; statementEn: string; statementHi: string }> = {
    tc: {
      titleEn: 'SCHOOL TRANSFER CERTIFICATE (T.C.)',
      titleHi: 'विद्यालय स्थानांतरण प्रमाण-पत्र (T.C.)',
      statementEn: `This is to certify that ${studentName}, S/o / D/o ${fatherName} and ${motherName}, was a bonafide regular student of this school (SR No. ${srNumber}, PEN/APAAR: ${penApaar}) in ${studentClass} during session ${session}. All school dues have been cleared.`,
      statementHi: `प्रमाणित किया जाता है कि ${studentName}, पुत्र/पुत्री ${fatherName} एवं माता ${motherName}, इस विद्यालय में सत्र ${session} के दौरान ${studentClass} (एस.आर. संख्या ${srNumber}, PEN/APAAR: ${penApaar}) में नियमित विद्यार्थी रहा/रही है। विद्यालय का समस्त बकाया चुकता है।`,
    },
    bonafide: {
      titleEn: 'BONAFIDE / REGULAR STUDY CERTIFICATE',
      titleHi: 'नियमित अध्ययन (बोनाफाइड) प्रमाण-पत्र',
      statementEn: `This is to certify that ${studentName}, S/o / D/o ${fatherName} and ${motherName}, is a bonafide regular student of ${studentClass} in this school during academic session ${session} as per Scholar Register No. ${srNumber}. Their Date of Birth recorded in school records is ${dob}.`,
      statementHi: `प्रमाणित किया जाता है कि ${studentName}, पुत्र/पुत्री ${fatherName} एवं माता ${motherName}, सत्र ${session} में इस विद्यालय की ${studentClass} में नियमित अध्ययनरत है (एस.आर. क्रमांक ${srNumber})। विद्यालय अभिलेखानुसार जन्म तिथि ${dob} है।`,
    },
    character: {
      titleEn: 'CHARACTER CERTIFICATE',
      titleHi: 'चरित्र प्रमाण-पत्र (Character Certificate)',
      statementEn: `This is to certify that ${studentName}, S/o / D/o ${fatherName}, studied in this institution in ${studentClass} (SR No. ${srNumber}) during session ${session}. To the best of my knowledge, their moral character and conduct remained "${conduct}".`,
      statementHi: `प्रमाणित किया जाता है कि ${studentName}, पुत्र/पुत्री ${fatherName}, इस विद्यालय में सत्र ${session} में ${studentClass} (एस.आर. क्रमांक ${srNumber}) का/की विद्यार्थी रहा/रही है। इनका आचरण व चरित्र "${conduct}" रहा है।`,
    },
    dob: {
      titleEn: 'DATE OF BIRTH CERTIFICATE (AS PER SCHOLAR REGISTER)',
      titleHi: 'जन्म तिथि प्रमाण-पत्र (एस.आर. रजिस्टर अनुसार)',
      statementEn: `Certified that according to the Scholar Register (SR No. ${srNumber}, Admission Date ${admissionDate}) of ${schoolName}, the Date of Birth of ${studentName}, S/o / D/o ${fatherName} & ${motherName}, is recorded as ${dob}.`,
      statementHi: `प्रमाणित किया जाता है कि विद्यालय ${schoolName} के प्रवेशांक पंजिका (एस.आर. संख्या ${srNumber}, प्रवेश दिनांक ${admissionDate}) के अनुसार ${studentName}, पुत्र/पुत्री ${fatherName} व ${motherName} की जन्म तिथि ${dob} अंकित है।`,
    },
  };

  const active = certMeta[certKind];

  const buildPdf = () => ({
    title: isHi ? active.titleHi : active.titleEn,
    subtitle: `${schoolName} · UDISE+ ${udiseCode} · ShalaDarpan NIC ${nicCode}`,
    metaRows: [
      { label: isHi ? 'क्रमांक' : 'Ref / Dispatch No.', value: dispatchNo },
      { label: isHi ? 'जारी दिनांक' : 'Date of Issue', value: issueDate },
      { label: isHi ? 'एस.आर. क्रमांक' : 'Scholar Register (SR)', value: srNumber },
      { label: 'PEN / APAAR ID', value: penApaar },
    ],
    columns: [isHi ? 'अभिलेख विवरण' : 'Particulars', isHi ? 'विद्यालय अभिलेख प्रविष्टि' : 'Recorded School Entry'],
    rows: [
      [isHi ? 'विद्यार्थी का नाम' : 'Student Full Name', studentName],
      [isHi ? 'पिता का नाम' : "Father's Name", fatherName],
      [isHi ? 'माता का नाम' : "Mother's Name", motherName],
      [isHi ? 'कक्षा एवं सत्र' : 'Class & Session', `${studentClass} (${session})`],
      [isHi ? 'जन्म तिथि (DOB)' : 'Date of Birth (SR)', dob],
      [isHi ? 'प्रवेश दिनांक' : 'Date of Admission', admissionDate],
      ...(certKind === 'tc'
        ? [
            [isHi ? 'छोड़ने की तिथि' : 'Date of Leaving', leavingDate],
            [isHi ? 'छोड़ने का कारण' : 'Reason for Leaving', leavingReason],
          ]
        : []),
      [isHi ? 'आचरण / चरित्र' : 'Conduct', conduct],
      [isHi ? 'प्रमाणन कथन' : 'Certification Statement', isHi ? active.statementHi : active.statementEn],
    ],
    notes: [
      isHi
        ? 'यह प्रमाण-पत्र विद्यालय के मूल प्रवेशांक पंजिका (Scholar Register) एवं शाला दर्पण अभिलेख से मिलान कर जारी किया गया है।'
        : 'Issued strictly as per the official School Scholar Register (SR) and verified ShalaDarpan student record.',
    ],
    signatures: [isHi ? 'कक्षाध्यापक / लिपिक' : 'Class Teacher / Clerk', isHi ? 'संस्थाप्रधान (सील सहित)' : 'Principal / HM (Seal)'],
    orientation: 'portrait' as const,
    fileName: `${certKind.toUpperCase()}-Certificate-${studentName.replace(/\s+/g, '-')}.pdf`,
    lang,
  });

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-7 lg:px-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'विद्यालय प्रशासन · 100% ब्राउज़र-लोकल (कोई डेटा अपलोड नहीं)' : 'School Administration · 100% Browser-Local (Zero Upload)'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi ? 'विद्यालय TC, बोनाफाइड एवं चरित्र प्रमाण-पत्र PDF मेकर' : 'School Transfer Certificate (TC) & Bonafide PDF Maker'}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => printBilingualPdfSheet(buildPdf())} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]">
            <Printer className="h-3.5 w-3.5" />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
          <button type="button" onClick={() => exportTablePdf(buildPdf())} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950">
            <FileDown className="h-3.5 w-3.5" />
            {isHi ? 'प्रमाण-पत्र PDF डाउनलोड' : 'Export Certificate PDF'}
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            { id: 'bonafide', en: 'Bonafide / Study Certificate', hi: 'बोनाफाइड / अध्ययन प्रमाण-पत्र' },
            { id: 'tc', en: 'Transfer Certificate (TC)', hi: 'स्थानांतरण प्रमाण-पत्र (TC)' },
            { id: 'character', en: 'Character Certificate', hi: 'चरित्र प्रमाण-पत्र' },
            { id: 'dob', en: 'Date of Birth Certificate', hi: 'जन्म तिथि प्रमाण-पत्र' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCertKind(tab.id)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
              certKind === tab.id
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {isHi ? tab.hi : tab.en}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:grid-cols-2 lg:col-span-6">
          <label className="block text-xs sm:col-span-2">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'विद्यालय का नाम' : 'School Name'}</span>
            <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">UDISE+ Code</span>
            <input type="text" value={udiseCode} onChange={(e) => setUdiseCode(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">ShalaDarpan NIC</span>
            <input type="text" value={nicCode} onChange={(e) => setNicCode(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'पत्र क्रमांक' : 'Dispatch No.'}</span>
            <input type="text" value={dispatchNo} onChange={(e) => setDispatchNo(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'जारी दिनांक' : 'Issue Date'}</span>
            <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          <label className="block text-xs sm:col-span-2">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'विद्यार्थी का नाम' : 'Student Full Name'}</span>
            <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'पिता का नाम' : "Father's Name"}</span>
            <input type="text" value={fatherName} onChange={(e) => setFatherName(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'माता का नाम' : "Mother's Name"}</span>
            <input type="text" value={motherName} onChange={(e) => setMotherName(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">SR Number</span>
            <input type="text" value={srNumber} onChange={(e) => setSrNumber(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">PEN / APAAR ID</span>
            <input type="text" value={penApaar} onChange={(e) => setPenApaar(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'कक्षा व वर्ग' : 'Class & Section'}</span>
            <input type="text" value={studentClass} onChange={(e) => setStudentClass(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'सत्र' : 'Session'}</span>
            <input type="text" value={session} onChange={(e) => setSession(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'जन्म तिथि' : 'Date of Birth'}</span>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'प्रवेश दिनांक' : 'Admission Date'}</span>
            <input type="date" value={admissionDate} onChange={(e) => setAdmissionDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
          </label>
          {certKind === 'tc' && (
            <>
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'छोड़ने की तिथि' : 'Leaving Date'}</span>
                <input type="date" value={leavingDate} onChange={(e) => setLeavingDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-xs" />
              </label>
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'कारण' : 'Reason for Leaving'}</span>
                <input type="text" value={leavingReason} onChange={(e) => setLeavingReason(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
              </label>
            </>
          )}
          <label className="block text-xs sm:col-span-2">
            <span className="font-semibold text-[var(--text-secondary)]">{isHi ? 'आचरण / चरित्र' : 'Conduct & Character'}</span>
            <input type="text" value={conduct} onChange={(e) => setConduct(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="border-b-2 border-[var(--border-subtle)] pb-4 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                {isHi ? 'कार्यालय प्रधानाचार्य / संस्थाप्रधान' : 'OFFICE OF THE PRINCIPAL / HEADMASTER'}
              </p>
              <h2 className="mt-1 text-lg font-bold text-[var(--text-primary)]">{schoolName}</h2>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">UDISE+: {udiseCode} · ShalaDarpan NIC: {nicCode}</p>
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-xs text-[var(--text-secondary)]">
              <span>{isHi ? 'क्रमांक:' : 'Ref:'} {dispatchNo}</span>
              <span>{isHi ? 'दिनांक:' : 'Date:'} {issueDate}</span>
            </div>
            <div className="my-5 text-center">
              <span className="inline-block border-b-2 border-[var(--accent-primary)] pb-1 text-sm font-extrabold tracking-wide text-[var(--text-primary)]">
                {isHi ? active.titleHi : active.titleEn}
              </span>
            </div>
            <p className="text-sm leading-7 text-[var(--text-primary)]">{isHi ? active.statementHi : active.statementEn}</p>
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
              <div><span className="text-[var(--text-muted)]">SR No:</span> <strong className="font-mono">{srNumber}</strong></div>
              <div><span className="text-[var(--text-muted)]">PEN/APAAR:</span> <strong className="font-mono">{penApaar}</strong></div>
              <div><span className="text-[var(--text-muted)]">DOB:</span> <strong className="font-mono">{dob}</strong></div>
              <div><span className="text-[var(--text-muted)]">Conduct:</span> <strong>{conduct}</strong></div>
            </div>
            <div className="mt-10 flex items-end justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <div className="text-center">
                <div className="mb-1 h-6 border-b border-[var(--border-subtle)]" />
                {isHi ? 'लिपिक / कक्षाध्यापक' : 'Class Teacher / Clerk'}
              </div>
              <div className="text-center">
                <div className="mb-1 h-6 border-b border-[var(--border-subtle)]" />
                {isHi ? 'संस्थाप्रधान (हस्ताक्षर व सील)' : 'Principal / HM (Sign & Seal)'}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-4">
            <LinkCta href="/blog/shaladarpan-udise-plus-apaar-pen-krutidev-unicode-workflow" label={isHi ? 'शाला दर्पण व APAAR/PEN गाइड पढ़ें' : 'Read ShalaDarpan & APAAR/PEN Guide'} onNavigatePath={onNavigatePath} />
            <LinkCta href="/rte-admission-age-calculator" label={isHi ? 'RTE आयु पात्रता कैलकुलेटर' : 'RTE Age Eligibility Calculator'} onNavigatePath={onNavigatePath} />
          </div>
        </div>
      </div>
    </div>
  );
}

interface StudentMarksRow {
  id: string;
  rollNo: string;
  name: string;
  hindi: number;
  english: number;
  maths: number;
  science: number;
  sst: number;
  thirdLang: number;
}

const DEFAULT_STUDENTS: StudentMarksRow[] = [
  { id: 's1', rollNo: '101', name: 'Aarti Choudhary', hindi: 88, english: 84, maths: 92, science: 89, sst: 86, thirdLang: 91 },
  { id: 's2', rollNo: '102', name: 'Bhavesh Sharma', hindi: 74, english: 69, maths: 78, science: 72, sst: 76, thirdLang: 79 },
  { id: 's3', rollNo: '103', name: 'Divya Meena', hindi: 62, english: 58, maths: 54, science: 60, sst: 65, thirdLang: 68 },
  { id: 's4', rollNo: '104', name: 'Lokesh Jat', hindi: 44, english: 38, maths: 29, science: 41, sst: 48, thirdLang: 52 },
];

function getCceGrade(pct: number): string {
  if (pct >= 91) return 'A+';
  if (pct >= 76) return 'A';
  if (pct >= 61) return 'B';
  if (pct >= 46) return 'C';
  if (pct >= 33) return 'D';
  return 'E';
}

export function LocalExamMarksheetMaker({ lang, onBack, onNavigatePath }: ToolProps) {
  const isHi = lang === 'hi';
  const [schoolName, setSchoolName] = useState('GSSS Model School, Rajasthan');
  const [className, setClassName] = useState('Class 7 (Session 2026-27)');
  const [students, setStudents] = useState<StudentMarksRow[]>(DEFAULT_STUDENTS);
  const [csvInput, setCsvInput] = useState('');
  const [showCsvImport, setShowCsvImport] = useState(false);

  const evaluated = useMemo(() => {
    const scored = students.map((s) => {
      const marks = [s.hindi, s.english, s.maths, s.science, s.sst, s.thirdLang];
      const total = marks.reduce((sum, m) => sum + m, 0);
      const pct = Math.round((total / 600) * 1000) / 10;
      const failedCount = marks.filter((m) => m < 33).length;
      const status = failedCount === 0 ? 'Pass' : failedCount <= 2 ? 'Supp' : 'Fail';
      return { ...s, total, pct, grade: getCceGrade(pct), status };
    });
    const sorted = [...scored].sort((a, b) => b.total - a.total);
    const rankMap = new Map(sorted.map((s, idx) => [s.id, idx + 1]));
    const rows = scored.map((s) => ({ ...s, rank: rankMap.get(s.id) ?? 1 }));
    const passCount = rows.filter((s) => s.status === 'Pass').length;
    const passPct = rows.length ? Math.round((passCount / rows.length) * 1000) / 10 : 0;
    return { rows, passCount, passPct, highest: sorted[0]?.pct ?? 0 };
  }, [students]);

  const handleImportCsv = () => {
    const lines = csvInput.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsed: StudentMarksRow[] = [];
    lines.forEach((line, idx) => {
      const cols = line.split(/[,\t]+/).map((c) => c.trim());
      if (cols.length >= 8 && !/^roll/i.test(cols[0])) {
        parsed.push({
          id: `csv-${Date.now()}-${idx}`,
          rollNo: cols[0],
          name: cols[1],
          hindi: Math.min(100, Math.max(0, Number(cols[2]) || 0)),
          english: Math.min(100, Math.max(0, Number(cols[3]) || 0)),
          maths: Math.min(100, Math.max(0, Number(cols[4]) || 0)),
          science: Math.min(100, Math.max(0, Number(cols[5]) || 0)),
          sst: Math.min(100, Math.max(0, Number(cols[6]) || 0)),
          thirdLang: Math.min(100, Math.max(0, Number(cols[7]) || 0)),
        });
      }
    });
    if (parsed.length > 0) {
      setStudents(parsed);
      setShowCsvImport(false);
      setCsvInput('');
    }
  };

  const addStudent = () => {
    setStudents((prev) => [
      ...prev,
      { id: `s-${Date.now()}`, rollNo: String(101 + prev.length), name: `Student ${prev.length + 1}`, hindi: 65, english: 62, maths: 68, science: 64, sst: 70, thirdLang: 72 },
    ]);
  };

  const updateStudent = (id: string, patch: Partial<StudentMarksRow>) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const exportRegisterPdf = () => {
    exportTablePdf({
      title: isHi ? `स्थानीय परीक्षा परिणाम रजिस्टर — ${className}` : `Local Exam Class Result Register — ${className}`,
      subtitle: `${schoolName} · RBSE / CCE 600-Mark Grading · ShalaSahayak.in`,
      metaRows: [
        { label: isHi ? 'कुल विद्यार्थी' : 'Total Students', value: String(evaluated.rows.length) },
        { label: isHi ? 'उत्तीर्ण (Pass)' : 'Passed', value: `${evaluated.passCount} (${evaluated.passPct}%)` },
        { label: isHi ? 'उच्चतम प्रतिशत' : 'Class Topper %', value: `${evaluated.highest}%` },
      ],
      columns: ['Roll', 'Student Name', 'Hin', 'Eng', 'Mat', 'Sci', 'SST', '3rd', 'Total/600', '%', 'Grade', 'Result', 'Rank'],
      rows: evaluated.rows.map((r) => [r.rollNo, r.name, r.hindi, r.english, r.maths, r.science, r.sst, r.thirdLang, r.total, `${r.pct}%`, r.grade, r.status, `#${r.rank}`]),
      signatures: [isHi ? 'कक्षाध्यापक' : 'Class Teacher', isHi ? 'परीक्षा प्रभारी' : 'Exam In-Charge', isHi ? 'संस्थाप्रधान' : 'Principal / HM'],
      orientation: 'landscape',
      fileName: `Class-Result-Register-${className.replace(/\s+/g, '-')}.pdf`,
      lang,
    });
  };

  const exportIndividualMarksheet = (r: (typeof evaluated.rows)[number]) => {
    exportTablePdf({
      title: isHi ? 'विद्यार्थी प्रगति पत्रक (Marksheet)' : 'Student Progress Report / Marksheet',
      subtitle: `${schoolName} · ${className} · ShalaSahayak.in`,
      metaRows: [
        { label: isHi ? 'रोल नंबर' : 'Roll No.', value: r.rollNo },
        { label: isHi ? 'विद्यार्थी का नाम' : 'Student Name', value: r.name },
        { label: isHi ? 'कुल प्राप्तांक / प्रतिशत' : 'Total / Percentage', value: `${r.total} / 600 (${r.pct}%)` },
        { label: isHi ? 'CCE ग्रेड व परिणाम' : 'CCE Grade & Result', value: `${r.grade} · ${r.status} (Rank #${r.rank})` },
      ],
      columns: [isHi ? 'विषय' : 'Subject', isHi ? 'अधिकतम अंक' : 'Max Marks', isHi ? 'प्राप्तांक' : 'Marks Obtained', isHi ? 'ग्रेड' : 'Grade'],
      rows: [
        ['Hindi', 100, r.hindi, getCceGrade(r.hindi)],
        ['English', 100, r.english, getCceGrade(r.english)],
        ['Mathematics', 100, r.maths, getCceGrade(r.maths)],
        ['Science', 100, r.science, getCceGrade(r.science)],
        ['Social Science', 100, r.sst, getCceGrade(r.sst)],
        ['Third Language (Sanskrit/Urdu)', 100, r.thirdLang, getCceGrade(r.thirdLang)],
      ],
      summaryRow: ['Grand Total', 600, r.total, `${r.pct}% (${r.grade})`],
      signatures: [isHi ? 'कक्षाध्यापक' : 'Class Teacher', isHi ? 'अभिभावक' : 'Parent', isHi ? 'संस्थाप्रधान' : 'Principal'],
      orientation: 'portrait',
      fileName: `Marksheet-${r.rollNo}-${r.name.replace(/\s+/g, '-')}.pdf`,
      lang,
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-7 lg:px-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold">
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHi ? 'वापस' : 'Back'}
          </button>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isHi ? 'CCE / RBSE स्थानीय परीक्षा · बल्क CSV एवं व्यक्तिगत मार्कशीट' : 'CCE / RBSE Local Exam · Bulk CSV & Individual Marksheets'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi ? 'स्थानीय परीक्षा मार्कशीट एवं परिणाम रजिस्टर मेकर' : 'CCE / Local Exam Class Marksheet & Result Register Maker'}
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setShowCsvImport((v) => !v)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold">
            <Upload className="h-3.5 w-3.5" />
            {isHi ? 'CSV पेस्ट करें' : 'Import CSV'}
          </button>
          <button
            type="button"
            onClick={() =>
              exportCsvFile(
                ['Roll', 'Name', 'Hindi', 'English', 'Maths', 'Science', 'SST', '3rdLang', 'Total', 'Percent', 'Grade', 'Result', 'Rank'],
                evaluated.rows.map((r) => [r.rollNo, r.name, r.hindi, r.english, r.maths, r.science, r.sst, r.thirdLang, r.total, r.pct, r.grade, r.status, r.rank]),
                'class-result-register.csv'
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
          >
            CSV
          </button>
          <button type="button" onClick={exportRegisterPdf} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white dark:text-slate-950">
            <FileDown className="h-3.5 w-3.5" />
            {isHi ? 'परिणाम रजिस्टर PDF' : 'Export Result Register PDF'}
          </button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
        <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
          <span className="font-semibold text-[var(--text-muted)]">{isHi ? 'विद्यालय का नाम' : 'School Name'}</span>
          <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="mt-1 h-8 w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold" />
        </label>
        <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
          <span className="font-semibold text-[var(--text-muted)]">{isHi ? 'कक्षा व सत्र' : 'Class & Session'}</span>
          <input type="text" value={className} onChange={(e) => setClassName(e.target.value)} className="mt-1 h-8 w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold" />
        </label>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <p className="text-xs font-semibold text-[var(--text-muted)]">{isHi ? 'उत्तीर्ण प्रतिशत' : 'Class Pass Rate'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">{evaluated.passPct}%</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <p className="text-xs font-semibold text-[var(--text-muted)]">{isHi ? 'उच्चतम प्रतिशत' : 'Highest Score'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">{evaluated.highest}%</p>
        </div>
      </div>

      {showCsvImport && (
        <div className="mb-5 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-bold text-[var(--text-primary)]">
            {isHi ? 'CSV पंक्तियाँ पेस्ट करें (Roll, Name, Hindi, English, Maths, Science, SST, 3rdLang)' : 'Paste CSV rows: Roll, Name, Hindi, English, Maths, Science, SST, 3rdLang'}
          </p>
          <textarea rows={4} value={csvInput} onChange={(e) => setCsvInput(e.target.value)} placeholder="101, Ravi Kumar, 78, 74, 81, 79, 85, 80" className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono text-xs" />
          <button type="button" onClick={handleImportCsv} className="mt-2 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white dark:text-slate-950">
            {isHi ? 'डेटा लोड करें' : 'Load Rows'}
          </button>
        </div>
      )}

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {isHi ? 'विद्यार्थी अंक तालिका (व्यक्तिगत मार्कशीट PDF के लिए पंक्ति पर क्लिक करें)' : 'Student Marks Register (Export individual student Marksheet PDF per row)'}
          </h2>
          <button type="button" onClick={addStudent} className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-3 text-xs font-bold text-[var(--accent-primary)]">
            <Plus className="h-3.5 w-3.5" />
            {isHi ? 'विद्यार्थी जोड़ें' : 'Add Student'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-2 pr-2">Roll</th>
                <th className="py-2 pr-2">Name</th>
                <th className="py-2 pr-1 text-center">Hin</th>
                <th className="py-2 pr-1 text-center">Eng</th>
                <th className="py-2 pr-1 text-center">Mat</th>
                <th className="py-2 pr-1 text-center">Sci</th>
                <th className="py-2 pr-1 text-center">SST</th>
                <th className="py-2 pr-2 text-center">3rd</th>
                <th className="py-2 pr-2 text-right">Total</th>
                <th className="py-2 pr-2 text-right">% / Gr</th>
                <th className="py-2 pr-2 text-center">Status</th>
                <th className="py-2 text-right">Marksheet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {evaluated.rows.map((r) => (
                <tr key={r.id}>
                  <td className="py-1.5 pr-2"><input type="text" value={r.rollNo} onChange={(e) => updateStudent(r.id, { rollNo: e.target.value })} className="h-7 w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 font-mono text-xs" /></td>
                  <td className="py-1.5 pr-2"><input type="text" value={r.name} onChange={(e) => updateStudent(r.id, { name: e.target.value })} className="h-7 w-36 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold" /></td>
                  {(['hindi', 'english', 'maths', 'science', 'sst', 'thirdLang'] as const).map((sub) => (
                    <td key={sub} className="py-1.5 pr-1 text-center">
                      <input type="number" min={0} max={100} value={r[sub]} onChange={(e) => updateStudent(r.id, { [sub]: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} className="h-7 w-12 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1 text-center font-mono text-xs tabular-nums" />
                    </td>
                  ))}
                  <td className="py-1.5 pr-2 text-right font-mono font-bold tabular-nums">{r.total}</td>
                  <td className="py-1.5 pr-2 text-right font-mono tabular-nums">{r.pct}% ({r.grade})</td>
                  <td className="py-1.5 pr-2 text-center font-semibold">
                    <span className={r.status === 'Pass' ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-600 dark:text-amber-400'}>{r.status}</span>
                  </td>
                  <td className="py-1.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => exportIndividualMarksheet(r)} className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)]">
                        <FileText className="h-3 w-3" /> PDF
                      </button>
                      <button type="button" onClick={() => setStudents((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== r.id) : prev))} className="p-1 text-[var(--text-muted)] hover:text-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3">
          <LinkCta href="/exam-percentage-cce-grade-calculator" label={isHi ? 'CCE ग्रेड कैलकुलेटर खोलें' : 'Open CCE Grade Calculator'} onNavigatePath={onNavigatePath} />
          <LinkCta href="/blog/shivira-panchang-2026-27-working-days-holidays-no-bag-day" label={isHi ? 'शिविरा परीक्षा व सत्र कैलेंडर गाइड' : 'Shivira Exam & Session Guide'} onNavigatePath={onNavigatePath} />
        </div>
      </div>
    </div>
  );
}
