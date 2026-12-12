import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Database,
  FileCheck2,
  FileDown,
  Printer,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import {
  calculateSuggestedFixationPay,
  getGpfMinimumSlab,
  getRghsSlab,
  getSiStandardSlab,
  RAJASTHAN_PAY_MATRIX,
} from '../data/rajasthanPayMatrix';
import type { Language, WorkspaceToolId } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import {
  exportFormattedPayFixationSheetPdf,
  exportFormattedSalarySlipPdf,
} from '../utils/salaryAndFixationPdf';

interface TeacherToolsWorkspaceProps {
  lang: Language;
  initialTab: 'lesson-plan' | 'fixation-form';
  onBack: () => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
}

export function TeacherToolsWorkspace({
  lang,
  initialTab,
  onBack,
  onOpenWorkspace,
}: TeacherToolsWorkspaceProps) {
  const { employees, schoolProfile } = useSchoolData();
  const [activeTab, setActiveTab] = useState<'lesson-plan' | 'fixation-form'>(initialTab);

  // Lesson Plan State — strictly blank unless present in DB
  const [lpTeacher, setLpTeacher] = useState('');
  const [lpSchool, setLpSchool] = useState(schoolProfile.schoolName);
  const [lpSubject, setLpSubject] = useState('');
  const [lpClass, setLpClass] = useState('Class 8');
  const [lpDate, setLpDate] = useState(new Date().toISOString().slice(0, 10));
  const [lpDuration, setLpDuration] = useState('40 Min');
  const [lpTopic, setLpTopic] = useState('');
  const [lpObjectives, setLpObjectives] = useState('');
  const [lpTlm, setLpTlm] = useState('Blackboard, NCERT Textbook, Chart, Smart ICT Board');
  const [lpEngage, setLpEngage] = useState('');
  const [lpExplain, setLpExplain] = useState('');
  const [lpEvaluate, setLpEvaluate] = useState('');
  const [lpHomework, setLpHomework] = useState('');

  // Official Fixation Proforma Form State
  const [fxEmpName, setFxEmpName] = useState('');
  const [fxEmpId, setFxEmpId] = useState('');
  const [fxPost, setFxPost] = useState('');
  const [fxSchool, setFxSchool] = useState(schoolProfile.schoolName);
  const [fxDob, setFxDob] = useState('');
  const [fxDoj, setFxDoj] = useState('');
  const [fxGpfPran, setFxGpfPran] = useState('');
  const [fxReason, setFxReason] = useState<'probation' | 'acp' | 'promotion' | 'revision'>('acp');
  const [fxOrderRef, setFxOrderRef] = useState('');
  const [fxOptionDate, setFxOptionDate] = useState(new Date().toISOString().slice(0, 10));
  const [fxOldLevel, setFxOldLevel] = useState('L-10');
  const [fxOldBasic, setFxOldBasic] = useState('');
  const [fxNewLevel, setFxNewLevel] = useState('L-11');
  const [fxNewBasic, setFxNewBasic] = useState('');

  const pickEmployeeForLesson = (id: string) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    // STRICT BLANK-FIELD RULE
    setLpTeacher(emp.name);
    setLpSubject(emp.subject);
    setLpSchool(emp.school || schoolProfile.schoolName);
  };

  const pickEmployeeForFixation = (id: string) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    // STRICT BLANK-FIELD RULE: copy exact fields from DB (missing fields remain '')
    setFxEmpName(emp.name);
    setFxEmpId(emp.empId);
    setFxPost(emp.post);
    setFxSchool(emp.school || schoolProfile.schoolName);
    setFxDob(emp.dob);
    setFxDoj(emp.joiningDate);
    setFxGpfPran(emp.gpfPran);
    if (emp.payLevel && RAJASTHAN_PAY_MATRIX.some((m) => m.level === emp.payLevel)) {
      setFxOldLevel(emp.payLevel);
    }
    setFxOldBasic(emp.basicPay);
    if (emp.basicPay && Number(emp.basicPay) > 0) {
      const suggested = calculateSuggestedFixationPay(
        emp.payLevel || fxOldLevel,
        Number(emp.basicPay),
        fxNewLevel,
        fxReason
      );
      setFxNewBasic(String(suggested));
    } else {
      setFxNewBasic('');
    }
  };

  const applySuggestedFixation = () => {
    const baseNum = Number(fxOldBasic);
    if (fxReason === 'probation' || baseNum > 0) {
      const next = calculateSuggestedFixationPay(fxOldLevel, baseNum || 0, fxNewLevel, fxReason);
      setFxNewBasic(String(next));
    }
  };

  const exportLessonPlanPdf = (mode: 'download' | 'print') => {
    const payload = {
      title: lang === 'en' ? 'DAILY LESSON PLAN (5E MODEL)' : 'दैनिक पाठ योजना (5E मॉडल)',
      subtitle: lpSchool || 'Department of School Education, Rajasthan',
      metaRows: [
        { label: lang === 'en' ? 'Teacher' : 'शिक्षक', value: lpTeacher },
        { label: lang === 'en' ? 'Subject' : 'विषय', value: lpSubject },
        { label: lang === 'en' ? 'Class' : 'कक्षा', value: lpClass },
        { label: lang === 'en' ? 'Date' : 'दिनांक', value: lpDate },
        { label: lang === 'en' ? 'Duration' : 'अवधि', value: lpDuration },
        { label: lang === 'en' ? 'Topic / Chapter' : 'प्रकरण / पाठ', value: lpTopic },
      ],
      columns: [
        lang === 'en' ? 'Lesson Stage' : 'शिक्षण चरण',
        lang === 'en' ? 'Classroom Activity & Pedagogical Detail' : 'कक्षा गतिविधि एवं विवरण',
      ],
      rows: [
        [lang === 'en' ? 'Learning Outcomes' : 'अधिगम प्रतिफल (LO)', lpObjectives],
        [lang === 'en' ? 'Teaching Aids (TLM)' : 'सहायक सामग्री (TLM)', lpTlm],
        [lang === 'en' ? '1. Engage / Introduction' : '1. प्रस्तावना / पूर्व ज्ञान', lpEngage],
        [lang === 'en' ? '2. Explore & Explain' : '2. प्रस्तुतीकरण एवं व्याख्या', lpExplain],
        [lang === 'en' ? '3. Evaluation / Assessment' : '3. मूल्यांकन प्रश्न', lpEvaluate],
        [lang === 'en' ? '4. Homework / Practice' : '4. गृहकार्य', lpHomework],
      ],
      signatures: [
        lang === 'en' ? 'Subject Teacher' : 'विषय अध्यापक',
        lang === 'en' ? 'Principal / HM' : 'प्रधानाचार्य / संस्थाप्रधान',
      ],
      orientation: 'portrait' as const,
    };

    if (mode === 'print') {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf({ ...payload, fileName: `lesson-plan-${lpClass.replace(/\s+/g, '-')}.pdf` });
    }
  };

  const exportFixationFormPdf = (_mode: 'download' | 'print') => {
    const reasonLabels = {
      probation: lang === 'en' ? 'Probation Completion (2 Years)' : 'परिवीक्षा काल पूर्ण होने पर',
      acp: lang === 'en' ? 'ACP / MACP (9 / 18 / 27 Years)' : 'एसीपी / एमएसीपी (9 / 18 / 27 वर्ष)',
      promotion: lang === 'en' ? 'DPC Promotion Fixation' : 'पदोन्नति वेतन निर्धारण',
      revision: lang === 'en' ? 'Pay Revision / Option Fixation' : 'वेतन पुनरीक्षण निर्धारण',
    };

    const oldBasicNum = Number(fxOldBasic) || 0;
    const newBasicNum = Number(fxNewBasic) || oldBasicNum;
    const isProb = fxReason === 'probation';

    exportFormattedPayFixationSheetPdf(
      {
        schoolName: fxSchool || 'Govt. Senior Secondary School, Rajasthan',
        orderNo: fxOrderRef,
        empName: fxEmpName,
        empId: fxEmpId,
        designation: fxPost,
        dob: fxDob,
        doj: fxDoj,
        gpfPranNo: fxGpfPran,
        fixationReasonLabel: reasonLabels[fxReason],
        effectiveDate: fxOptionDate,
        nextIncrementDate:
          lang === 'en' ? '01 July (as per Rajasthan Service Rules)' : '01 जुलाई (राजस्थान सेवा नियमों अनुसार)',
        oldLevel: fxOldLevel,
        oldBasic: oldBasicNum,
        oldDaPercent: isProb ? 0 : 63,
        oldHraPercent: isProb ? 0 : 10,
        isProbationOld: isProb,
        newLevel: fxNewLevel,
        newBasic: newBasicNum,
        newDaPercent: 63,
        newHraPercent: 10,
      },
      lang
    );
  };

  const exportRevisedSalarySlip = () => {
    const basic = Number(fxNewBasic) || Number(fxOldBasic) || 33800;
    const daPct = 63;
    const hraPct = 10;
    const daAmt = Math.round((basic * daPct) / 100);
    const hraAmt = Math.round((basic * hraPct) / 100);
    const gross = basic + daAmt + hraAmt;
    const gpf = getGpfMinimumSlab(basic);
    const si = getSiStandardSlab(basic);
    const rghs = getRghsSlab(basic);

    exportFormattedSalarySlipPdf(
      {
        schoolName: fxSchool || 'Govt. Senior Secondary School, Rajasthan',
        empName: fxEmpName,
        empId: fxEmpId,
        designation: fxPost,
        payLevel: fxNewLevel,
        gpfPranNo: fxGpfPran,
        salaryMonth: `${lang === 'en' ? 'Post-Fixation Salary Slip' : 'स्थिरीकरण उपरांत वेतन पर्ची'} (${fxOptionDate.slice(0, 7)})`,
        hraCategoryLabel: 'Z-Class (10%)',
        basicPay: basic,
        daPercent: daPct,
        daAmount: daAmt,
        hraPercent: hraPct,
        hraAmount: hraAmt,
        grossPay: gross,
        gpfDeduction: gpf,
        siDeduction: si,
        rghsDeduction: rghs,
        totalDeductions: gpf + si + rghs,
        netPay: Math.max(0, gross - (gpf + si + rghs)),
      },
      lang
    );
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
                {activeTab === 'lesson-plan'
                  ? lang === 'en'
                    ? 'Lesson Plan Maker (5E Model)'
                    : 'दैनिक पाठ योजना (Lesson Plan) मेकर'
                  : lang === 'en'
                    ? 'Pay Fixation Proforma Form Maker'
                    : 'वेतन स्थिरीकरण प्रपत्र (Fixation Form) मेकर'}
              </h1>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Teacher Desk • Select employee from Local DB to auto-fill available fields'
                  : 'शिक्षक डेस्क • लोकल डेटाबेस से कार्मिक चुनें (अनुपलब्ध फ़ील्ड रिक्त रहेंगे)'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenWorkspace('data-hub')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Database className="h-4 w-4 text-[#f6c445]" />
              <span>DB ({employees.length})</span>
            </button>
            <button
              type="button"
              onClick={() =>
                activeTab === 'lesson-plan'
                  ? exportLessonPlanPdf('download')
                  : exportFixationFormPdf('download')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() =>
                activeTab === 'lesson-plan'
                  ? exportLessonPlanPdf('print')
                  : exportFixationFormPdf('print')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Hindi Print' : 'प्रिंट'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => setActiveTab('lesson-plan')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'lesson-plan'
                ? 'bg-[#f6c445] text-slate-950'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>{lang === 'en' ? 'Lesson Plan Maker' : 'पाठ योजना मेकर'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('fixation-form')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'fixation-form'
                ? 'bg-[#f6c445] text-slate-950'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <FileCheck2 className="h-4 w-4" />
            <span>{lang === 'en' ? 'Fixation Proforma Form' : 'फ़िक्सेशन फॉर्म मेकर'}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenWorkspace('fixation')}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-400/20 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-400/30"
          >
            <Calculator className="h-4 w-4" />
            <span>{lang === 'en' ? 'Open Arrear Sheet Calculator →' : 'एरियर कैलकुलेटर खोलें →'}</span>
          </button>
        </div>
      </div>

      {/* Lesson Plan Maker */}
      {activeTab === 'lesson-plan' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
            <span className="text-xs font-bold text-[#0b453c] dark:text-emerald-400">
              {lang === 'en' ? 'Select Teacher from Local DB:' : 'लोकल डेटाबेस से शिक्षक चुनें:'}
            </span>
            <select
              defaultValue=""
              onChange={(e) => pickEmployeeForLesson(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">{lang === 'en' ? '— Choose Teacher —' : '— शिक्षक चुनें —'}</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name || e.empId} {e.subject ? `(${e.subject})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: lang === 'en' ? 'Teacher Name' : 'शिक्षक का नाम', val: lpTeacher, set: setLpTeacher },
              { label: lang === 'en' ? 'School Name' : 'विद्यालय', val: lpSchool, set: setLpSchool },
              { label: lang === 'en' ? 'Subject' : 'विषय', val: lpSubject, set: setLpSubject },
              { label: lang === 'en' ? 'Class' : 'कक्षा', val: lpClass, set: setLpClass },
              { label: lang === 'en' ? 'Duration' : 'कालावधि', val: lpDuration, set: setLpDuration },
              { label: lang === 'en' ? 'Topic / Chapter' : 'प्रकरण / अध्याय', val: lpTopic, set: setLpTopic },
            ].map((f) => (
              <label key={f.label} className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {f.label}
                </span>
                <input
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            ))}
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'en' ? 'Date' : 'दिनांक'}
              </span>
              <input
                type="date"
                value={lpDate}
                onChange={(e) => setLpDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                label: lang === 'en' ? 'Learning Outcomes (LO)' : 'अधिगम प्रतिफल (LO)',
                val: lpObjectives,
                set: setLpObjectives,
              },
              {
                label: lang === 'en' ? 'Teaching Aids (TLM)' : 'शिक्षण सहायक सामग्री (TLM)',
                val: lpTlm,
                set: setLpTlm,
              },
              {
                label: lang === 'en' ? '1. Engage / Prior Knowledge' : '1. प्रस्तावना / पूर्व ज्ञान',
                val: lpEngage,
                set: setLpEngage,
              },
              {
                label: lang === 'en' ? '2. Explore & Explain Steps' : '2. प्रस्तुतीकरण एवं व्याख्या',
                val: lpExplain,
                set: setLpExplain,
              },
              {
                label: lang === 'en' ? '3. Evaluation Questions' : '3. मूल्यांकन प्रश्न',
                val: lpEvaluate,
                set: setLpEvaluate,
              },
              {
                label: lang === 'en' ? '4. Homework & Activity' : '4. गृहकार्य',
                val: lpHomework,
                set: setLpHomework,
              },
            ].map((area) => (
              <label key={area.label} className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {area.label}
                </span>
                <textarea
                  rows={3}
                  value={area.val}
                  onChange={(e) => area.set(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Fixation Proforma Form Maker */}
      {activeTab === 'fixation-form' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-[#0b453c] dark:text-emerald-400">
                {lang === 'en' ? 'Auto-fill Employee from Local DB:' : 'लोकल डेटाबेस से कार्मिक चुनें:'}
              </span>
              <select
                defaultValue=""
                onChange={(e) => pickEmployeeForFixation(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">{lang === 'en' ? '— Select Employee —' : '— कार्मिक चुनें —'}</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name || e.empId} {e.payLevel ? `(${e.payLevel})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-[11px] text-slate-500">
              {lang === 'en'
                ? 'Fields absent in DB stay blank.'
                : 'डेटाबेस में अनुपलब्ध फ़ील्ड रिक्त रहेंगे।'}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: lang === 'en' ? 'Employee Name' : 'कार्मिक का नाम', val: fxEmpName, set: setFxEmpName },
              { label: 'Employee ID', val: fxEmpId, set: setFxEmpId },
              { label: lang === 'en' ? 'Post / Cadre' : 'पदनाम', val: fxPost, set: setFxPost },
              { label: lang === 'en' ? 'School / Office' : 'विद्यालय / कार्यालय', val: fxSchool, set: setFxSchool },
              { label: lang === 'en' ? 'Date of Birth (DOB)' : 'जन्मतिथि', val: fxDob, set: setFxDob },
              { label: lang === 'en' ? 'Date of Joining' : 'कार्यग्रहण दिनांक', val: fxDoj, set: setFxDoj },
              { label: 'GPF / PRAN No.', val: fxGpfPran, set: setFxGpfPran },
              { label: lang === 'en' ? 'Order Ref. No.' : 'आदेश संदर्भ संख्या', val: fxOrderRef, set: setFxOrderRef },
            ].map((f) => (
              <label key={f.label} className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {f.label}
                </span>
                <input
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            ))}
          </div>

          <div className="grid gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'en' ? 'Fixation Reason' : 'स्थिरीकरण प्रकार'}
              </span>
              <select
                value={fxReason}
                onChange={(e) =>
                  setFxReason(e.target.value as 'probation' | 'acp' | 'promotion' | 'revision')
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="probation">{lang === 'en' ? 'Probation Completion' : 'परिवीक्षा पूर्ण'}</option>
                <option value="acp">ACP (9 / 18 / 27 Yr)</option>
                <option value="promotion">{lang === 'en' ? 'DPC Promotion' : 'पदोन्नति'}</option>
                <option value="revision">{lang === 'en' ? 'Pay Revision' : 'वेतन पुनरीक्षण'}</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'en' ? 'Option / Effective Date' : 'प्रभावी दिनांक'}
              </span>
              <input
                type="date"
                value={fxOptionDate}
                onChange={(e) => setFxOptionDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'en' ? 'Old Level / Basic' : 'पूर्व लेवल / मूल वेतन'}
              </span>
              <div className="flex gap-1.5">
                <select
                  value={fxOldLevel}
                  onChange={(e) => setFxOldLevel(e.target.value)}
                  className="w-20 rounded-xl border border-slate-200 bg-white px-2 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  {RAJASTHAN_PAY_MATRIX.map((m) => (
                    <option key={m.level} value={m.level}>
                      {m.level}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={fxOldBasic}
                  onChange={(e) => setFxOldBasic(e.target.value)}
                  placeholder="Basic"
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'en' ? 'New Level / Fixed Basic' : 'नया लेवल / निर्धारित वेतन'}
              </span>
              <div className="flex gap-1.5">
                <select
                  value={fxNewLevel}
                  onChange={(e) => setFxNewLevel(e.target.value)}
                  className="w-20 rounded-xl border border-slate-200 bg-white px-2 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  {RAJASTHAN_PAY_MATRIX.map((m) => (
                    <option key={m.level} value={m.level}>
                      {m.level}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={fxNewBasic}
                  onChange={(e) => setFxNewBasic(e.target.value)}
                  placeholder="Fixed"
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono-tabular text-xs font-bold text-emerald-700 dark:border-slate-700 dark:bg-slate-950 dark:text-emerald-300"
                />
              </div>
            </label>

            <div className="flex flex-wrap items-end gap-2">
              <button
                type="button"
                onClick={applySuggestedFixation}
                className="flex-1 rounded-xl bg-[#0b453c] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#08352e]"
              >
                {lang === 'en' ? 'Auto-Suggest Pay' : 'वेतन गणना करें'}
              </button>
              <button
                type="button"
                onClick={exportRevisedSalarySlip}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-700/30 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>{lang === 'en' ? 'Salary Slip PDF' : 'सैलरी स्लिप PDF'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
