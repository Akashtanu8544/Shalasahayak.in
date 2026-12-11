import { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import type { ImportedEmployee, Language } from '../../types/portal';
import {
  addYearsToIso,
  calcInclusiveDays,
  escapeHtml,
  formatDateDMY,
  formatInr,
  getTodayISO,
  printOfficialDocumentHtml,
} from '../../utils/officialFormPrint';
import { exportSimpleTableXlsx } from '../../utils/xlsxExport';
import { OfficialFormShell } from './OfficialFormShell';

export type LeaveServiceFormId =
  | 'form-children-declaration'
  | 'form-medical-gazetted'
  | 'form-divyang-conveyance'
  | 'form-macp-option'
  | 'form-ccl-account'
  | 'form-ccl-application'
  | 'form-leave-sanction'
  | 'form-life-certificate'
  | 'form-ga-141'
  | 'form-ga-90-absentee';

interface LeaveServiceFormsWorkspaceProps {
  formId: LeaveServiceFormId;
  lang: Language;
  onBack: () => void;
}

export function LeaveServiceFormsWorkspace({
  formId,
  lang,
  onBack,
}: LeaveServiceFormsWorkspaceProps) {
  switch (formId) {
    case 'form-children-declaration':
      return <ChildrenDeclarationTool lang={lang} onBack={onBack} />;
    case 'form-medical-gazetted':
      return <MedicalGazettedTool lang={lang} onBack={onBack} />;
    case 'form-divyang-conveyance':
      return <DivyangConveyanceTool lang={lang} onBack={onBack} />;
    case 'form-macp-option':
      return <MacpOptionFormTool lang={lang} onBack={onBack} />;
    case 'form-ccl-account':
      return <CclAccountLedgerTool lang={lang} onBack={onBack} />;
    case 'form-ccl-application':
      return <CclApplicationTool lang={lang} onBack={onBack} />;
    case 'form-leave-sanction':
      return <LeaveSanctionOrderTool lang={lang} onBack={onBack} />;
    case 'form-life-certificate':
      return <LifeCertificateTool lang={lang} onBack={onBack} />;
    case 'form-ga-141':
      return <Ga141ServiceCertTool lang={lang} onBack={onBack} />;
    case 'form-ga-90-absentee':
      return <Ga90AbsenteeStatementTool lang={lang} onBack={onBack} />;
  }
}

// ============================================================================
// 1. CHILDREN DECLARATION FORM (संतान संबंधी घोषणा पत्र — DOP 20.06.2001)
// ============================================================================

interface ChildEntry {
  id: string;
  name: string;
  relation: 'पुत्र' | 'पुत्री';
  dob: string;
}

function ChildrenDeclarationTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [empName, setEmpName] = useState('श्री रमेश कुमार शर्मा');
  const [empPost, setEmpPost] = useState('व्याख्याता (गणित)');
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'रा.उ.मा.वि. सांगानेर, जयपुर');
  const [postingPlace, setPostingPlace] = useState(schoolProfile.block || 'सांगानेर, जयपुर');
  const [after2002Increased, setAfter2002Increased] = useState<'no' | 'yes'>('yes');
  const [beforeChildren, setBeforeChildren] = useState<ChildEntry[]>([]);
  const [afterChildren, setAfterChildren] = useState<ChildEntry[]>([
    { id: 'c-1', name: 'आरव शर्मा', relation: 'पुत्र', dob: '2014-06-12' },
    { id: 'c-2', name: 'अनन्या शर्मा', relation: 'पुत्री', dob: '2017-09-20' },
  ]);

  const totalNow = beforeChildren.length + (after2002Increased === 'yes' ? afterChildren.length : 0);

  const renderChildTableHtml = (list: ChildEntry[]) => {
    const padded = [...list];
    while (padded.length < 4) padded.push({ id: `blank-${padded.length}`, name: '', relation: 'पुत्र', dob: '' });
    return `
      <table class="gov-table">
        <thead>
          <tr><th style="width:55px;">क्र. सं.</th><th>नाम</th><th style="width:120px;">पुत्र / पुत्री</th><th style="width:130px;">जन्म तिथि</th></tr>
        </thead>
        <tbody>
          ${padded
            .map(
              (c, idx) => `
            <tr>
              <td class="ctr">${idx + 1}</td>
              <td>${escapeHtml(c.name)}</td>
              <td class="ctr">${c.name ? escapeHtml(c.relation) : ''}</td>
              <td class="ctr">${c.dob ? escapeHtml(formatDateDMY(c.dob)) : ''}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>`;
  };

  const handlePrint = () => {
    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>कार्मिक विभाग की अधिसूचना क्रमांक एफ. 7(1) कार्मिक / क-2 / 96(33/01)</h1>
          <h2>दिनांक 20.06.2001 के क्रम में कर्मचारी द्वारा दिया जाने वाला सन्तान सम्बन्धी</h2>
          <div class="order-title">: घोषणा पत्र :</div>
        </div>
        <p class="para">
          मैं <strong>${escapeHtml(empName)}</strong> पद <strong>${escapeHtml(empPost)}</strong>
          कार्यालय / विभाग <strong>${escapeHtml(officeName)}</strong> एतद् द्वारा घोषणा करता / करती हूँ कि :-
        </p>
        <p class="para">1. दिनांक 31.05.2002 तक मेरे बच्चों (पुत्र/पुत्री) की संख्या <strong>${beforeChildren.length}</strong> थी।</p>
        ${renderChildTableHtml(beforeChildren)}
        <p class="para ${after2002Increased === 'yes' ? 'strike' : ''}">
          2. दिनांक 01 जून 2002 को एवं इसके पश्चात मेरे बच्चों की संख्या में वृद्धि नहीं हुई है।
        </p>
        <p class="ctr" style="text-align:center;font-weight:700;margin:4px 0;">अथवा</p>
        <p class="para ${after2002Increased === 'no' ? 'strike' : ''}">
          3. दिनांक 01 जून 2002 को अथवा इसके पश्चात मेरे बच्चों की संख्या में वृद्धि हुई है एवं वर्तमान में मेरे बच्चों (पुत्र/पुत्री) की कुल संख्या <strong>${totalNow}</strong> है।
        </p>
        ${renderChildTableHtml(after2002Increased === 'yes' ? afterChildren : [])}
        <div class="sig-row" style="margin-top:34px;">
          <div class="sig-block" style="text-align:left;padding-top:32px;">
            <strong>प्रमाणित सक्षम अधिकारी</strong>
            <span>मय कार्यालय मोहर</span>
          </div>
          <div class="sig-block" style="text-align:left;">
            <strong style="margin-bottom:14px;">हस्ताक्षर .............................................</strong>
            <div>नाम :- <strong>${escapeHtml(empName)}</strong></div>
            <div>पद :- <strong>${escapeHtml(empPost)}</strong></div>
            <div>पदस्थापन स्थान :- <strong>${escapeHtml(postingPlace)}</strong></div>
          </div>
        </div>
      </div>`,
      { title: `संतान संबंधी घोषणा पत्र - ${empName}`, lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-children-declaration"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={(emp) => {
        setEmpName(emp.name);
        if (emp.post) setEmpPost(emp.post);
        if (emp.school) setOfficeName(emp.school);
      }}
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
              <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पद' : 'Post'}</span>
              <input type="text" value={empPost} onChange={(e) => setEmpPost(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय / विभाग' : 'Office / Department'}</span>
              <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पदस्थापन स्थान' : 'Posting Place'}</span>
              <input type="text" value={postingPlace} onChange={(e) => setPostingPlace(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-4">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? '01 जून 2002 या पश्चात संतान वृद्धि?' : 'Children born on/after 01 June 2002?'}
            </span>
            <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
              <button type="button" onClick={() => setAfter2002Increased('no')} className={`h-8 rounded-lg px-3 text-xs font-semibold ${after2002Increased === 'no' ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950' : 'text-[var(--text-secondary)]'}`}>
                {isHi ? 'विकल्प 2: वृद्धि नहीं हुई' : 'Option 2: No Increase'}
              </button>
              <button type="button" onClick={() => setAfter2002Increased('yes')} className={`h-8 rounded-lg px-3 text-xs font-semibold ${after2002Increased === 'yes' ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950' : 'text-[var(--text-secondary)]'}`}>
                {isHi ? 'विकल्प 3: वृद्धि हुई है' : 'Option 3: Increased'}
              </button>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
              {isHi ? `कुल वर्तमान संतान: ${totalNow}` : `Current Total Children: ${totalNow}`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Table 1: Up to 31.05.2002 */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {isHi ? '1. दिनांक 31.05.2002 तक संतान विवरण' : '1. Children born up to 31.05.2002'}
              </h2>
              <button type="button" onClick={() => setBeforeChildren((p) => [...p, { id: `b-${Date.now()}`, name: '', relation: 'पुत्र', dob: '' }])} className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--accent-primary)]/12 px-2.5 text-xs font-bold text-[var(--accent-primary)]">
                <Plus className="h-3.5 w-3.5" /> {isHi ? 'जोड़ें' : 'Add'}
              </button>
            </div>
            {beforeChildren.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--text-muted)]">{isHi ? 'यदि 31.05.2002 तक कोई संतान नहीं थी तो इसे खाली (0) रहने दें।' : 'Leave empty (0) if no children were born on or before 31.05.2002.'}</p>
            ) : (
              <div className="mt-3 space-y-2">
                {beforeChildren.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center gap-2">
                    <input type="text" placeholder={isHi ? 'बच्चे का नाम' : 'Child Name'} value={c.name} onChange={(e) => setBeforeChildren((p) => p.map((x) => x.id === c.id ? { ...x, name: e.target.value } : x))} className="h-8 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs" />
                    <select value={c.relation} onChange={(e) => setBeforeChildren((p) => p.map((x) => x.id === c.id ? { ...x, relation: e.target.value as 'पुत्र' | 'पुत्री' } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs">
                      <option value="पुत्र">पुत्र</option>
                      <option value="पुत्री">पुत्री</option>
                    </select>
                    <input type="date" value={c.dob} onChange={(e) => setBeforeChildren((p) => p.map((x) => x.id === c.id ? { ...x, dob: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                    <button type="button" onClick={() => setBeforeChildren((p) => p.filter((x) => x.id !== c.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Table 2: On/After 01.06.2002 */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {isHi ? '3. दिनांक 01.06.2002 को या पश्चात संतान' : '3. Children born on/after 01.06.2002'}
              </h2>
              <button type="button" disabled={after2002Increased === 'no'} onClick={() => setAfterChildren((p) => [...p, { id: `a-${Date.now()}`, name: '', relation: 'पुत्र', dob: '' }])} className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--accent-primary)]/12 px-2.5 text-xs font-bold text-[var(--accent-primary)] disabled:opacity-40">
                <Plus className="h-3.5 w-3.5" /> {isHi ? 'जोड़ें' : 'Add'}
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {afterChildren.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center gap-2">
                  <input type="text" placeholder={isHi ? 'बच्चे का नाम' : 'Child Name'} value={c.name} onChange={(e) => setAfterChildren((p) => p.map((x) => x.id === c.id ? { ...x, name: e.target.value } : x))} className="h-8 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs" />
                  <select value={c.relation} onChange={(e) => setAfterChildren((p) => p.map((x) => x.id === c.id ? { ...x, relation: e.target.value as 'पुत्र' | 'पुत्री' } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs">
                    <option value="पुत्र">पुत्र</option>
                    <option value="पुत्री">पुत्री</option>
                  </select>
                  <input type="date" value={c.dob} onChange={(e) => setAfterChildren((p) => p.map((x) => x.id === c.id ? { ...x, dob: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                  <button type="button" onClick={() => setAfterChildren((p) => p.filter((x) => x.id !== c.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 2. GAZETTED MEDICAL SICKNESS & FITNESS CERTIFICATE (EN + HI 2-PAGE)
// ============================================================================

function MedicalGazettedTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const [name, setName] = useState('Sh. Ramesh Kumar Sharma');
  const [appointment, setAppointment] = useState('Lecturer (School Education)');
  const [department, setDepartment] = useState('Education Department, Rajasthan');
  const [age, setAge] = useState('42 Years');
  const [totalService, setTotalService] = useState('12 Years');
  const [prevMedLeave, setPrevMedLeave] = useState('Nil');
  const [habits, setHabits] = useState('Normal / Non-Alcoholic');
  const [disease, setDisease] = useState('Acute Viral Fever / Lumber Spondylosis');
  const [doctorName, setDoctorName] = useState('Dr. A. K. Verma');
  const [hospitalName, setHospitalName] = useState('CHC Sanganer, Jaipur');
  const [leavePeriod, setLeavePeriod] = useState('15 Days');
  const [wefDate, setWefDate] = useState(getTodayISO());
  const [medBoardRequired, setMedBoardRequired] = useState<'No' | 'Yes'>('No');
  const [fitnessDate, setFitnessDate] = useState(getTodayISO());
  const [place, setPlace] = useState('Jaipur');
  const [printMode, setPrintMode] = useState<'both' | 'en' | 'hi'>('both');

  const handlePrint = () => {
    const enPage = `
      <div class="doc-page box-outline">
        <div class="doc-header">
          <h1>MEDICAL CERTIFICATE FOR GAZETTED OFFICERS</h1>
          <h2>PART I — STATEMENT OF CASE &amp; SICKNESS CERTIFICATE</h2>
        </div>
        <table class="gov-table">
          <tbody>
            <tr><td style="width:45%;">1. Name (to be filled in by applicant)</td><td><strong>${escapeHtml(name)}</strong></td></tr>
            <tr><td>2. Appointment / Designation</td><td>${escapeHtml(appointment)} (${escapeHtml(department)})</td></tr>
            <tr><td>3. Age &amp; Total Service</td><td>Age: ${escapeHtml(age)} &nbsp;|&nbsp; Service: ${escapeHtml(totalService)}</td></tr>
            <tr><td>4. Previous periods of leave of absence on medical certificate</td><td>${escapeHtml(prevMedLeave)}</td></tr>
            <tr><td>5. Habits</td><td>${escapeHtml(habits)}</td></tr>
            <tr><td>6. Disease</td><td><strong>${escapeHtml(disease)}</strong></td></tr>
          </tbody>
        </table>
        <p class="para indent">
          I, <strong>${escapeHtml(doctorName)}</strong>, Authorised Medical Attendant / Medical Officer at <strong>${escapeHtml(hospitalName)}</strong>,
          after careful personal examination of the case, hereby certify that Shri / Smt. <strong>${escapeHtml(name)}</strong>, whose signature is given below,
          is suffering from <strong>${escapeHtml(disease)}</strong> and I consider that a period of absence from duty of <strong>${escapeHtml(leavePeriod)}</strong>
          with effect from <strong>${escapeHtml(formatDateDMY(wefDate))}</strong> is absolutely necessary for the restoration of his/her health.
        </p>
        <p class="para">Is reference to Medical Board considered necessary? <strong>${medBoardRequired}</strong></p>
        <div class="sig-row">
          <div class="sig-block"><strong>Signature of Applicant</strong><span>Date: ${escapeHtml(formatDateDMY(wefDate))} · Place: ${escapeHtml(place)}</span></div>
          <div class="sig-block"><strong>Authorised Medical Attendant / MO</strong><span>${escapeHtml(doctorName)} · ${escapeHtml(hospitalName)}</span></div>
        </div>
        <hr style="margin:22px 0;border:0;border-top:1.5px dashed #334155;" />
        <div class="doc-header"><h2>PART II — CERTIFICATE OF FITNESS TO RETURN TO DUTY</h2></div>
        <p class="para indent">
          I, <strong>${escapeHtml(doctorName)}</strong>, Medical Officer at <strong>${escapeHtml(hospitalName)}</strong>, do hereby certify that I have carefully examined
          Shri / Smt. <strong>${escapeHtml(name)}</strong>, Designation <strong>${escapeHtml(appointment)}</strong>, Department <strong>${escapeHtml(department)}</strong>,
          whose signature is given below, and find that he/she has recovered from his/her illness and is now fit to resume duties in Government service w.e.f.
          <strong>${escapeHtml(formatDateDMY(fitnessDate))}</strong>.
        </p>
        <div class="sig-row">
          <div class="sig-block"><strong>Signature of Applicant</strong><span>Date: ${escapeHtml(formatDateDMY(fitnessDate))}</span></div>
          <div class="sig-block"><strong>Medical Officer / Civil Surgeon</strong><span>Seal &amp; Reg. No.</span></div>
        </div>
      </div>`;

    const hiPage = `
      <div class="doc-page box-outline">
        <div class="doc-header">
          <h1>राजपत्रित अधिकारियों के लिए चिकित्सा प्रमाण-पत्र</h1>
          <h2>भाग-1 : रोग प्रमाण-पत्र (Sickness Certificate)</h2>
        </div>
        <table class="gov-table">
          <tbody>
            <tr><td style="width:45%;">1. आवेदक का नाम</td><td><strong>${escapeHtml(name)}</strong></td></tr>
            <tr><td>2. पदनाम एवं विभाग</td><td>${escapeHtml(appointment)} (${escapeHtml(department)})</td></tr>
            <tr><td>3. आयु एवं कुल राजकीय सेवा</td><td>आयु: ${escapeHtml(age)} &nbsp;|&nbsp; सेवा: ${escapeHtml(totalService)}</td></tr>
            <tr><td>4. पूर्व में लिए गए चिकित्सा अवकाश का विवरण</td><td>${escapeHtml(prevMedLeave)}</td></tr>
            <tr><td>5. आदतें (Habits) एवं रोग का नाम</td><td>${escapeHtml(habits)} &nbsp;|&nbsp; रोग: <strong>${escapeHtml(disease)}</strong></td></tr>
          </tbody>
        </table>
        <p class="para indent">
          मैं <strong>${escapeHtml(doctorName)}</strong>, अधिकृत चिकित्सक / चिकित्सा अधिकारी, <strong>${escapeHtml(hospitalName)}</strong>,
          सावधानीपूर्वक व्यक्तिगत परीक्षण के उपरांत प्रमाणित करता हूँ कि श्री/श्रीमती <strong>${escapeHtml(name)}</strong> (जिनके हस्ताक्षर नीचे अंकित हैं)
          <strong>${escapeHtml(disease)}</strong> से पीड़ित हैं तथा उनके स्वास्थ्य लाभ हेतु दिनांक <strong>${escapeHtml(formatDateDMY(wefDate))}</strong> से
          <strong>${escapeHtml(leavePeriod)}</strong> की अवधि का कर्तव्य से अनुपस्थित रहना (अवकाश) नितांत आवश्यक है।
          मेडिकल बोर्ड की आवश्यकता :- <strong>${medBoardRequired === 'Yes' ? 'हाँ' : 'नहीं'}</strong>।
        </p>
        <div class="sig-row">
          <div class="sig-block"><strong>रोगी / आवेदक के हस्ताक्षर</strong><span>दिनांक: ${escapeHtml(formatDateDMY(wefDate))} · स्थान: ${escapeHtml(place)}</span></div>
          <div class="sig-block"><strong>अधिकृत चिकित्सा अधिकारी (हस्ताक्षर व मोहर)</strong><span>${escapeHtml(hospitalName)}</span></div>
        </div>
        <hr style="margin:22px 0;border:0;border-top:1.5px dashed #334155;" />
        <div class="doc-header"><h2>भाग-2 : आरोग्य प्रमाण-पत्र (Fitness Certificate)</h2></div>
        <p class="para indent">
          मैं <strong>${escapeHtml(doctorName)}</strong>, चिकित्सा अधिकारी, <strong>${escapeHtml(hospitalName)}</strong> एतद्द्वारा प्रमाणित करता हूँ कि
          मैंने श्री/श्रीमती <strong>${escapeHtml(name)}</strong>, पद <strong>${escapeHtml(appointment)}</strong>, विभाग <strong>${escapeHtml(department)}</strong>
          का सावधानीपूर्वक परीक्षण कर लिया है तथा पाया कि वे अपनी बीमारी से पूर्णतः स्वस्थ हो चुके हैं एवं दिनांक <strong>${escapeHtml(formatDateDMY(fitnessDate))}</strong>
          से राजकीय कर्तव्य पुनः ग्रहण करने हेतु पूर्णतः योग्य (Fit) हैं।
        </p>
        <div class="sig-row">
          <div class="sig-block"><strong>कार्मिक के हस्ताक्षर</strong><span>दिनांक: ${escapeHtml(formatDateDMY(fitnessDate))}</span></div>
          <div class="sig-block"><strong>चिकित्सा अधिकारी (हस्ताक्षर व मोहर)</strong><span>${escapeHtml(hospitalName)}</span></div>
        </div>
      </div>`;

    const body = printMode === 'both' ? `${enPage}${hiPage}` : printMode === 'en' ? enPage : hiPage;
    printOfficialDocumentHtml(body, { title: `Medical Sickness & Fitness Certificate - ${name}`, lang });
  };

  return (
    <OfficialFormShell
      formId="form-medical-gazetted"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={(emp) => {
        setName(emp.name);
        if (emp.post) setAppointment(emp.post);
      }}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {isHi ? 'प्रिंट भाषा चुनें:' : 'Print Pages:'}
          </span>
          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
            {(
              [
                ['both', isHi ? 'दोनों पृष्ठ (EN + HI)' : 'Both Pages (EN + HI)'],
                ['hi', isHi ? 'केवल हिंदी' : 'Hindi Only'],
                ['en', isHi ? 'केवल अंग्रेज़ी' : 'English Only'],
              ] as const
            ).map(([k, lbl]) => (
              <button key={k} type="button" onClick={() => setPrintMode(k)} className={`h-8 rounded-lg px-3 text-xs font-semibold ${printMode === k ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950' : 'text-[var(--text-secondary)]'}`}>
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            [isHi ? 'अधिकारी / रोगी का नाम' : 'Officer / Patient Name', name, setName],
            [isHi ? 'पदनाम (Appointment)' : 'Appointment / Designation', appointment, setAppointment],
            [isHi ? 'विभाग' : 'Department', department, setDepartment],
            [isHi ? 'आयु' : 'Age', age, setAge],
            [isHi ? 'कुल सेवा अवधि' : 'Total Service', totalService, setTotalService],
            [isHi ? 'पूर्व चिकित्सा अवकाश' : 'Previous Medical Leave', prevMedLeave, setPrevMedLeave],
            [isHi ? 'आदतें (Habits)' : 'Habits', habits, setHabits],
            [isHi ? 'रोग का विवरण (Disease)' : 'Disease / Diagnosis', disease, setDisease],
            [isHi ? 'चिकित्सक का नाम (AMA)' : 'Doctor / AMA Name', doctorName, setDoctorName],
            [isHi ? 'चिकित्सालय का नाम' : 'Hospital / Dispensary', hospitalName, setHospitalName],
            [isHi ? 'अनुशंसित अवकाश अवधि' : 'Recommended Leave Period', leavePeriod, setLeavePeriod],
            [isHi ? 'स्थान' : 'Place', place, setPlace],
          ].map(([label, val, setter]) => (
            <label key={String(label)} className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{label as string}</span>
              <input type="text" value={val as string} onChange={(e) => (setter as (v: string) => void)(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
          ))}
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'अवकाश प्रारंभ तिथि (w.e.f.)' : 'Leave w.e.f. Date'}</span>
            <input type="date" value={wefDate} onChange={(e) => setWefDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'आरोग्य / कार्यग्रहण तिथि' : 'Fitness / Resume Date'}</span>
            <input type="date" value={fitnessDate} onChange={(e) => setFitnessDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'मेडिकल बोर्ड आवश्यक?' : 'Medical Board Required?'}</span>
            <select value={medBoardRequired} onChange={(e) => setMedBoardRequired(e.target.value as 'No' | 'Yes')} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]">
              <option value="No">No / नहीं</option>
              <option value="Yes">Yes / हाँ</option>
            </select>
          </label>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 3. DIVYANG CONVEYANCE ALLOWANCE APPLICATION (नियम 1976)
// ============================================================================

function DivyangConveyanceTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [aadhaar, setAadhaar] = useState('');
  const [empId, setEmpId] = useState('RJJL2018104892');
  const [mobile, setMobile] = useState('');
  const [nameAndPost, setNameAndPost] = useState('श्री महेन्द्र बिश्नोई, अध्यापक ग्रेड-III (लेवल-2)');
  const [fatherHusband, setFatherHusband] = useState('श्री रामलाल बिश्नोई');
  const [workingPlace, setWorkingPlace] = useState(schoolProfile.schoolName || 'रा.उ.मा.वि. सांगानेर, जयपुर');
  const [dob, setDob] = useState('1988-01-25');
  const [apptDate, setApptDate] = useState('2019-07-10');
  const [substantivePost, setSubstantivePost] = useState('अध्यापक ग्रेड-III (लेवल-2)');
  const [payScale, setPayScale] = useState('पे-मैट्रिक्स लेवल L-10 (₹38,000)');
  const [permanentAddress, setPermanentAddress] = useState('ग्राम व पोस्ट सांगानेर, जिला जयपुर (राज.)');
  const [disabledOrgan, setDisabledOrgan] = useState('दायाँ पैर (Locomotor Disability — 45%)');
  const [disabilityDetails, setDisabilityDetails] = useState('सक्षम मेडिकल बोर्ड द्वारा जारी 45% स्थायी दिव्यांगता प्रमाण-पत्र संलग्न है।');

  const handlePrint = () => {
    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="order-meta" style="margin-bottom:4px;">
          <span>AADHAR NO :- ${escapeHtml(aadhaar || '________________________')}</span>
          <span>ID NO :- ${escapeHtml(empId || 'RJ__________________')}</span>
        </div>
        <div class="doc-header">
          <h1>प्रारम्भिक शिक्षा निदेशालय — बीकानेर</h1>
          <h2>राजस्थान विकलांग वाहन भत्ता नियम 1976 के अन्तर्गत विकलांग कर्मचारियों को वाहन भत्ता स्वीकृति हेतु</h2>
          <div class="order-title">आवेदन पत्र</div>
        </div>
        <table class="gov-table">
          <tbody>
            <tr><td style="width:40%;">1. नाम कर्मचारी मय पद</td><td><strong>${escapeHtml(nameAndPost)}</strong></td></tr>
            <tr><td>2. पिता / पति का नाम</td><td>${escapeHtml(fatherHusband)}</td></tr>
            <tr><td>3. कार्यरत स्थान</td><td>${escapeHtml(workingPlace)}</td></tr>
            <tr><td>4. जन्म तिथि</td><td>${escapeHtml(formatDateDMY(dob))}</td></tr>
            <tr><td>5. नियुक्ति तिथि</td><td>${escapeHtml(formatDateDMY(apptDate))}</td></tr>
            <tr><td>6. धारित पद</td><td>${escapeHtml(substantivePost)}</td></tr>
            <tr><td>7. वेतन श्रृंखला / पे-लेवल</td><td>${escapeHtml(payScale)}</td></tr>
            <tr><td>8. स्थायी पता</td><td>${escapeHtml(permanentAddress)}</td></tr>
            <tr><td>9. विकलांग होने का कारण :<br/>&nbsp;&nbsp;(1) कौनसा अंग कार्य करने में असमर्थ है?<br/>&nbsp;&nbsp;(2) विकलांगता का विवरण</td>
                <td><strong>अंग :-</strong> ${escapeHtml(disabledOrgan)}<br/><strong>विवरण :-</strong> ${escapeHtml(disabilityDetails)}</td></tr>
          </tbody>
        </table>
        <p class="para"><strong>प्रमाणीकरण :-</strong> मैं शपथपूर्वक प्रमाणित करता/करती हूँ कि उपरोक्त तथ्य एवं विवरण मेरी जानकारी से सही हैं। मैं किसी अन्य स्रोत से विकलांगता / वाहन भत्ता प्राप्त नहीं कर रहा/रही हूँ।</p>
        <div class="sig-right">
          <div class="sig-block" style="text-align:left;">
            <strong>हस्ताक्षर आवेदक ...................................</strong>
            <div>नाम व पद :- ${escapeHtml(nameAndPost)}</div>
            <div>पदस्थापन स्थान :- ${escapeHtml(workingPlace)}</div>
            <div>मोबाईल नं. :- ${escapeHtml(mobile || '____________________')}</div>
          </div>
        </div>
        <p class="para" style="margin-top:14px;"><strong>संस्था प्रधान की अभिशंषा :-</strong> आवेदन पत्र का सेवा अभिलेख एवं मूल दिव्यांग प्रमाण-पत्र से मिलान कर लिया गया है। नियम 1976 अंतर्गत वाहन भत्ता स्वीकृति हेतु अभिशंषा की जाती है।</p>
        <div class="sig-right"><div class="sig-block"><strong>हस्ताक्षर संस्था प्रधान मय मोहर</strong></div></div>
        <p class="para" style="margin-top:12px;"><strong>ब्लॉक प्रारम्भिक शिक्षा अधिकारी / CBEO की अभिशंषा :-</strong> ................................................................................................</p>
        <div class="sig-right"><div class="sig-block"><strong>मुख्य ब्लॉक शिक्षा अधिकारी / BEO</strong></div></div>
        <p class="para" style="margin-top:12px;"><strong>संलग्न दस्तावेज़ :-</strong></p>
        <ol class="copy-list">
          <li>विकलांग प्रमाण-पत्र मूल प्रति / सत्यापित प्रति (मेडिकल बोर्ड द्वारा जारी)।</li>
          <li>श्रीमान् जिला शिक्षा अधिकारी नियुक्ति आदेश प्रति।</li>
          <li>श्रीमान् ब्लॉक प्रारम्भिक शिक्षा अधिकारी कार्यग्रहण प्रति।</li>
          <li>विद्यालय कार्यग्रहण आदेश प्रति।</li>
        </ol>
      </div>`,
      { title: `विकलांग वाहन भत्ता आवेदन पत्र - ${nameAndPost}`, lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-divyang-conveyance"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={(emp) => {
        setNameAndPost(`${emp.name}, ${emp.post}`);
        if (emp.empId) setEmpId(emp.empId);
        if (emp.mobile) setMobile(emp.mobile);
        if (emp.school) setWorkingPlace(emp.school);
        if (emp.dob) setDob(emp.dob);
        if (emp.joiningDate) setApptDate(emp.joiningDate);
        if (emp.post) setSubstantivePost(emp.post);
        if (emp.payLevel) setPayScale(`${emp.payLevel} (₹${emp.basicPay})`);
      }}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            [isHi ? 'आधार संख्या (Aadhaar No.)' : 'Aadhaar Number', aadhaar, setAadhaar],
            [isHi ? 'एम्प्लॉई आईडी (RJ...)' : 'Employee ID', empId, setEmpId],
            [isHi ? 'मोबाईल नंबर' : 'Mobile Number', mobile, setMobile],
            [isHi ? '1. नाम कर्मचारी मय पद' : '1. Employee Name & Post', nameAndPost, setNameAndPost],
            [isHi ? '2. पिता / पति का नाम' : '2. Father / Husband Name', fatherHusband, setFatherHusband],
            [isHi ? '3. कार्यरत स्थान' : '3. Working Place', workingPlace, setWorkingPlace],
            [isHi ? '6. धारित पद' : '6. Substantive Post', substantivePost, setSubstantivePost],
            [isHi ? '7. वेतन श्रृंखला / लेवल' : '7. Pay Scale / Level', payScale, setPayScale],
            [isHi ? '8. स्थायी पता' : '8. Permanent Address', permanentAddress, setPermanentAddress],
            [isHi ? '9(1). प्रभावित अंग व %' : '9(1). Affected Organ & %', disabledOrgan, setDisabledOrgan],
            [isHi ? '9(2). विकलांगता का विवरण' : '9(2). Disability Details', disabilityDetails, setDisabilityDetails],
          ].map(([lbl, val, setter]) => (
            <label key={String(lbl)} className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{lbl as string}</span>
              <input type="text" value={val as string} onChange={(e) => (setter as (v: string) => void)(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
          ))}
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? '4. जन्म तिथि व 5. नियुक्ति तिथि' : '4. DOB & 5. Appointment Date'}</span>
            <div className="flex gap-1.5">
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
              <input type="date" value={apptDate} onChange={(e) => setApptDate(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
            </div>
          </label>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 4. MACP FORM OF OPTION & UNDERTAKING (FD 06.10.2023)
// ============================================================================

function MacpOptionFormTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [name, setName] = useState('Sh. Ramesh Kumar Sharma');
  const [designation, setDesignation] = useState('Lecturer (School Education)');
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'Govt. Senior Secondary School, Sanganer, Jaipur');
  const [selectedOption, setSelectedOption] = useState<'opt1' | 'opt2'>('opt1');
  const [dateISO, setDateISO] = useState(getTodayISO());
  const [place, setPlace] = useState(schoolProfile.district || 'Jaipur');

  const handlePrint = () => {
    printOfficialDocumentHtml(
      `
      <div class="doc-page" style="padding:12px 18px;">
        <div class="doc-header">
          <h1 style="font-size:17px;">FORM OF OPTION</h1>
          <p style="font-size:12.5px;margin-top:6px;">(for Modified ACP Scheme under Sub-Rule (6) of FD Notification No.<br/>F.15(1)FD/Rules/2017Pt Dated Jaipur 06.10.2023)</p>
        </div>
        <p class="para ${selectedOption === 'opt2' ? 'strike' : ''}" style="margin-top:22px;font-size:12.5px;">
          <strong>*1.</strong> I, <strong>${escapeHtml(name)}</strong> hereby elect the Modified ACP Scheme with effect from 1<sup>st</sup> April 2023.
        </p>
        <p class="para ${selectedOption === 'opt1' ? 'strike' : ''}" style="margin-top:16px;font-size:12.5px;">
          <strong>*2.</strong> I, <strong>${escapeHtml(name)}</strong> hereby elect to continue in existing ACP Scheme for my substantive / officiating post mentioned below until the date of my promotion or next financial upgradation.
        </p>
        <div class="sig-right" style="margin-top:34px;">
          <div class="sig-block" style="text-align:left;min-width:260px;">
            <div>Signature :- ____________________________</div>
            <div>Name :- <strong>${escapeHtml(name)}</strong></div>
            <div>Designation :- <strong>${escapeHtml(designation)}</strong></div>
            <div>Name of Office :- <strong>${escapeHtml(officeName)}</strong></div>
          </div>
        </div>
        <p class="small-note" style="margin-top:14px;">* To be scored out, if not applicable.</p>
        <div class="order-title" style="margin-top:24px;">UNDERTAKING</div>
        <p class="para indent" style="font-size:12.5px;">
          I hereby undertake that in the event of my pay having been fixed in a manner contrary to the provisions contained in the Rules, as detected subsequently, any excess payment so made shall be refunded by me to the Government either by adjustment against future payments due to me or otherwise.
        </p>
        <div class="sig-right" style="margin-top:30px;">
          <div class="sig-block" style="text-align:left;min-width:260px;">
            <div>Signature :- ____________________________</div>
            <div>Name :- <strong>${escapeHtml(name)}</strong></div>
            <div>Designation :- <strong>${escapeHtml(designation)}</strong></div>
          </div>
        </div>
        <div style="margin-top:16px;">
          <div>Date: <strong>${escapeHtml(formatDateDMY(dateISO))}</strong></div>
          <div>Place: <strong>${escapeHtml(place)}</strong></div>
        </div>
        <p style="text-align:center;font-weight:700;margin:24px 0 18px;font-size:13px;">Received the above declaration</p>
        <div class="sig-row">
          <div style="font-size:11.5px;">
            <div>Date: ____ / ____ / ________</div>
            <div>Place: ${escapeHtml(place)}</div>
          </div>
          <div class="sig-block"><strong>Sign with Seal (Head of Office)</strong></div>
        </div>
      </div>`,
      { title: `MACP Form of Option - ${name}`, lang: 'en' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-macp-option"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={(emp) => {
        setName(emp.name);
        if (emp.post) setDesignation(emp.post);
        if (emp.school) setOfficeName(emp.school);
      }}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => setSelectedOption('opt1')} className={`rounded-xl border p-4 text-left transition-colors ${selectedOption === 'opt1' ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'}`}>
            <div className="text-xs font-bold text-[var(--accent-primary)]">Option 1 (Active)</div>
            <p className="mt-1 text-xs text-[var(--text-primary)]">Elect Modified ACP Scheme w.e.f. 1st April 2023 (Option 2 auto-struck out in print).</p>
          </button>
          <button type="button" onClick={() => setSelectedOption('opt2')} className={`rounded-xl border p-4 text-left transition-colors ${selectedOption === 'opt2' ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'}`}>
            <div className="text-xs font-bold text-[var(--accent-primary)]">Option 2 (Active)</div>
            <p className="mt-1 text-xs text-[var(--text-primary)]">Continue existing ACP until promotion/next upgradation (Option 1 auto-struck out).</p>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पदनाम' : 'Designation'}</span>
            <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Name of Office'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'दिनांक' : 'Date'}</span>
            <input type="date" value={dateISO} onChange={(e) => setDateISO(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'स्थान' : 'Place'}</span>
            <input type="text" value={place} onChange={(e) => setPlace(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 5. CCL ACCOUNT LEDGER PROFORMA (730-DAY AUTO BALANCE)
// ============================================================================

interface CclAccountEntry {
  id: string;
  from: string;
  to: string;
  certDate: string;
  officer: string;
}

function CclAccountLedgerTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const [empName, setEmpName] = useState('Smt. Sunita Meena');
  const [empPost, setEmpPost] = useState('Senior Teacher Gr-II');
  const [empId, setEmpId] = useState('RJJAI2018104892');
  const [openingBalance, setOpeningBalance] = useState(730);
  const [rows, setRows] = useState<CclAccountEntry[]>([
    { id: 'ccl-1', from: '2025-08-01', to: '2025-08-30', certDate: '2025-08-31', officer: 'Principal / DDO' },
    { id: 'ccl-2', from: '2026-03-02', to: '2026-03-21', certDate: '2026-03-22', officer: 'Principal / DDO' },
  ]);

  const computed = useMemo(() => {
    let bal = openingBalance;
    return rows.map((r) => {
      const days = calcInclusiveDays(r.from, r.to);
      bal -= days;
      return { ...r, days, balance: bal };
    });
  }, [rows, openingBalance]);

  const totalTaken = computed.reduce((s, r) => s + r.days, 0);
  const finalBalance = openingBalance - totalTaken;

  const handleExportXlsx = async () => {
    await exportSimpleTableXlsx({
      title: `PROFORMA FOR MAINTAINING CHILD CARE LEAVE ACCOUNT — ${empName}`,
      subtitle: `Designation: ${empPost} | Employee ID: ${empId} | Opening Balance: ${openingBalance} Days`,
      sheetName: 'CCL Account Ledger',
      columns: ['From (1)', 'To (2)', 'Total Days (3)', 'Balance (4)', 'Date (5)', 'Certifying Officer (6)'],
      rows: computed.map((r) => [formatDateDMY(r.from), formatDateDMY(r.to), r.days, r.balance, formatDateDMY(r.certDate), r.officer]),
      fileName: `ccl-account-ledger-${empId || 'employee'}.xlsx`,
    });
  };

  const handlePrint = () => {
    const filledRows = computed.map(
      (r) => `
      <tr>
        <td class="ctr">${escapeHtml(formatDateDMY(r.from))}</td>
        <td class="ctr">${escapeHtml(formatDateDMY(r.to))}</td>
        <td class="ctr"><strong>${r.days}</strong></td>
        <td class="ctr"><strong>${r.balance}</strong></td>
        <td class="ctr">${escapeHtml(formatDateDMY(r.certDate))}</td>
        <td>${escapeHtml(r.officer)}</td>
      </tr>`
    );
    while (filledRows.length < 18) {
      filledRows.push('<tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>');
    }

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>Proforma for maintaining Child Care Leave Account</h1>
          <p>Name: <strong>${escapeHtml(empName)}</strong> (${escapeHtml(empPost)}) | Employee ID: <strong>${escapeHtml(empId)}</strong> | Max Entitlement: ${openingBalance} Days</p>
        </div>
        <table class="gov-table">
          <thead>
            <tr>
              <th colspan="3">Period of Child Care Leave Taken</th>
              <th colspan="2">Balance of Child Care Leave</th>
              <th rowspan="2">Signature and designation of the certifying officer</th>
            </tr>
            <tr>
              <th>From</th><th>To</th><th>Total Days</th><th>Balance</th><th>Date</th>
            </tr>
            <tr>
              <th>(1)</th><th>(2)</th><th>(3)</th><th>(4)</th><th>(5)</th><th>(6)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="3" class="ctr"><em>Opening Entitlement (RSR 103C)</em></td>
              <td class="ctr"><strong>${openingBalance}</strong></td>
              <td class="ctr">—</td>
              <td>Service Book Opening</td>
            </tr>
            ${filledRows.join('')}
          </tbody>
        </table>
      </div>`,
      { title: `CCL Account Ledger - ${empName}`, lang: 'en' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-ccl-account"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onExportXlsx={handleExportXlsx}
      onPickEmployee={(emp) => {
        setEmpName(emp.name);
        if (emp.post) setEmpPost(emp.post);
        if (emp.empId) setEmpId(emp.empId);
      }}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
            <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पदनाम' : 'Designation'}</span>
            <input type="text" value={empPost} onChange={(e) => setEmpPost(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Employee ID</span>
            <input type="text" value={empId} onChange={(e) => setEmpId(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'प्रारंभिक CCL पात्रता (अधिकतम 730)' : 'Opening CCL Balance (Max 730)'}</span>
            <input type="number" max={730} value={openingBalance} onChange={(e) => setOpeningBalance(Math.min(730, Math.max(0, Number(e.target.value) || 0)))} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-bold text-[var(--text-primary)]" />
          </label>
        </div>

        {finalBalance < 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{isHi ? 'चेतावनी: कुल लिया गया CCL 730 दिवस की वैधानिक सीमा से अधिक हो गया है!' : 'Warning: Total CCL taken exceeds the 730-day statutory cap!'}</span>
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                <th className="px-2.5 py-2.5">(1) From</th>
                <th className="px-2.5 py-2.5">(2) To</th>
                <th className="px-2.5 py-2.5 text-center">(3) Total Days</th>
                <th className="px-2.5 py-2.5 text-center">(4) Balance</th>
                <th className="px-2.5 py-2.5">(5) Date</th>
                <th className="px-2.5 py-2.5">(6) Certifying Officer</th>
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {computed.map((r) => (
                <tr key={r.id}>
                  <td className="px-2 py-2"><input type="date" value={r.from} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, from: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2"><input type="date" value={r.to} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, to: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2 text-center font-mono-tabular font-bold">{r.days}</td>
                  <td className={`px-2 py-2 text-center font-mono-tabular font-bold ${r.balance < 0 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-400'}`}>{r.balance}</td>
                  <td className="px-2 py-2"><input type="date" value={r.certDate} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, certDate: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2"><input type="text" value={r.officer} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, officer: e.target.value } : x))} className="h-8 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2"><button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={() => setRows((p) => [...p, { id: `ccl-${Date.now()}`, from: getTodayISO(), to: getTodayISO(), certDate: getTodayISO(), officer: 'Principal / DDO' }])} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]">
            <Plus className="h-4 w-4" /> <span>{isHi ? 'अवकाश प्रविष्टि जोड़ें' : 'Add CCL Spell'}</span>
          </button>
          <p className="font-mono-tabular text-xs font-bold text-[var(--text-primary)]">
            {isHi ? `कुल उपभोग: ${totalTaken} दिवस · शेष CCL: ${finalBalance} दिवस` : `Total Availed: ${totalTaken} days · Closing Balance: ${finalBalance} days`}
          </p>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 6. CCL APPLICATION FORM (14-POINT OFFICIAL PROFORMA)
// ============================================================================

function CclApplicationTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [applicantName, setApplicantName] = useState('Smt. Sunita Meena');
  const [designation, setDesignation] = useState('Senior Teacher Gr-II');
  const [deptOffice, setDeptOffice] = useState(schoolProfile.schoolName || 'Govt. Senior Secondary School, Sanganer');
  const [child1, setChild1] = useState('Aarav Meena (DOB: 12-05-2014)');
  const [child2, setChild2] = useState('Ananya Meena (DOB: 18-09-2017)');
  const [speciallyAbledChild, setSpeciallyAbledChild] = useState('Not Applicable');
  const [targetChildName, setTargetChildName] = useState('Aarav Meena');
  const [targetChildDob, setTargetChildDob] = useState('2014-05-12');
  const [isTwoEldest, setIsTwoEldest] = useState<'Yes' | 'No'>('Yes');
  const [leaveFrom, setLeaveFrom] = useState('2026-07-06');
  const [leaveTo, setLeaveTo] = useState('2026-07-25');
  const [prefixSuffix, setPrefixSuffix] = useState('Prefix: 05-07-2026 (Sunday) / Suffix: Nil');
  const [reason, setReason] = useState('Preparation & care during school examinations and health recovery of child.');
  const [totalCclAvailed, setTotalCclAvailed] = useState('50 Days');
  const [stationLeave, setStationLeave] = useState<'Yes' | 'No'>('Yes');
  const [leaveAddress, setLeaveAddress] = useState('Plot 14, Pratap Nagar, Sanganer, Jaipur');
  const [lastLeaveReturn, setLastLeaveReturn] = useState('22-03-2026 (20 Days CCL)');
  const [empId, setEmpId] = useState('RJJAI2018104892');

  const age18Date = addYearsToIso(targetChildDob, 18);
  const leaveDays = calcInclusiveDays(leaveFrom, leaveTo);

  const handlePrint = () => {
    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>APPLICATION FOR CHILD CARE LEAVE (CCL)</h1>
          <p>(Rajasthan Service Rules — Rule 103C)</p>
        </div>
        <table class="gov-table">
          <tbody>
            <tr><td style="width:48%;">1. Name of Applicant</td><td><strong>${escapeHtml(applicantName)}</strong></td></tr>
            <tr><td>2. Designation &amp; Employee ID</td><td>${escapeHtml(designation)} &nbsp;|&nbsp; ID: <strong>${escapeHtml(empId)}</strong></td></tr>
            <tr><td>3. Department / Office / Section</td><td>${escapeHtml(deptOffice)}</td></tr>
            <tr><td>4. Details of Children (Name &amp; Date of Birth)</td><td>(i) ${escapeHtml(child1)}<br/>(ii) ${escapeHtml(child2)}</td></tr>
            <tr><td>5. Name of Specially Abled Child (if any)</td><td>${escapeHtml(speciallyAbledChild)}</td></tr>
            <tr><td>6. Name of Child for whom CCL is applied</td><td><strong>${escapeHtml(targetChildName)}</strong></td></tr>
            <tr><td>7. Date of Birth of the Child</td><td>${escapeHtml(formatDateDMY(targetChildDob))}</td></tr>
            <tr><td>8. Date on which Child will attain age of 18 years</td><td><strong>${escapeHtml(formatDateDMY(age18Date))}</strong></td></tr>
            <tr><td>9. Is the child among the two eldest surviving children?</td><td><strong>${isTwoEldest}</strong></td></tr>
            <tr><td>10. Period of CCL Applied For &amp; Prefix / Suffix Holidays</td><td>From <strong>${escapeHtml(formatDateDMY(leaveFrom))}</strong> to <strong>${escapeHtml(formatDateDMY(leaveTo))}</strong> (<strong>${leaveDays} Days</strong>)<br/>${escapeHtml(prefixSuffix)}</td></tr>
            <tr><td>11. Reason(s) for CCL</td><td>${escapeHtml(reason)}</td></tr>
            <tr><td>12. Total CCL availed till date</td><td>${escapeHtml(totalCclAvailed)}</td></tr>
            <tr><td>13. (a) Whether permission to leave headquarters required?<br/>(b) Address during leave period</td><td>(a) <strong>${stationLeave}</strong><br/>(b) ${escapeHtml(leaveAddress)}</td></tr>
            <tr><td>14. Date of return from last leave &amp; nature of leave</td><td>${escapeHtml(lastLeaveReturn)}</td></tr>
          </tbody>
        </table>
        <div class="sig-row" style="margin-top:26px;">
          <div>Date: ${escapeHtml(formatDateDMY(getTodayISO()))}</div>
          <div class="sig-block"><strong>Signature of Applicant</strong><span>${escapeHtml(applicantName)} (${escapeHtml(empId)})</span></div>
        </div>
        <div style="margin-top:24px;border-top:1px solid #334155;padding-top:10px;">
          <p class="para"><strong>Remarks of Controlling Officer / Head of Office :-</strong> Recommended / Not Recommended for <strong>${leaveDays} days</strong> CCL from ${escapeHtml(formatDateDMY(leaveFrom))} to ${escapeHtml(formatDateDMY(leaveTo))}.</p>
          <div class="sig-right"><div class="sig-block"><strong>Signature &amp; Seal of Controlling Officer</strong></div></div>
        </div>
      </div>`,
      { title: `CCL Application - ${applicantName}`, lang: 'en' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-ccl-application"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={(emp) => {
        setApplicantName(emp.name);
        if (emp.post) setDesignation(emp.post);
        if (emp.school) setDeptOffice(emp.school);
        if (emp.empId) setEmpId(emp.empId);
      }}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <span>{isHi ? `संतान के 18 वर्ष पूर्ण होने की तिथि:` : `Child Attains Age 18 On:`} <strong className="font-mono-tabular">{formatDateDMY(age18Date)}</strong></span>
          <span>·</span>
          <span>{isHi ? `आवेदित CCL अवधि:` : `Calculated CCL Duration:`} <strong className="font-mono-tabular">{leaveDays} {isHi ? 'दिवस' : 'Days'}</strong></span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['1. Applicant Name', applicantName, setApplicantName],
            ['2. Designation', designation, setDesignation],
            ['Employee ID', empId, setEmpId],
            ['3. Office / School', deptOffice, setDeptOffice],
            ['4(a). Child 1 (Name & DOB)', child1, setChild1],
            ['4(b). Child 2 (Name & DOB)', child2, setChild2],
            ['5. Specially Abled Child', speciallyAbledChild, setSpeciallyAbledChild],
            ['6. Child Name for CCL', targetChildName, setTargetChildName],
            ['10b. Prefix / Suffix Holidays', prefixSuffix, setPrefixSuffix],
            ['11. Reason for CCL', reason, setReason],
            ['12. Total CCL Availed Till Date', totalCclAvailed, setTotalCclAvailed],
            ['13b. Address During Leave', leaveAddress, setLeaveAddress],
            ['14. Last Leave Return & Nature', lastLeaveReturn, setLastLeaveReturn],
          ].map(([lbl, val, setter]) => (
            <label key={String(lbl)} className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{lbl as string}</span>
              <input type="text" value={val as string} onChange={(e) => (setter as (v: string) => void)(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
          ))}
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">7. Child DOB (Auto +18 yrs)</span>
            <input type="date" value={targetChildDob} onChange={(e) => setTargetChildDob(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">10. Leave From &amp; To</span>
            <div className="flex gap-1.5">
              <input type="date" value={leaveFrom} onChange={(e) => setLeaveFrom(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
              <input type="date" value={leaveTo} onChange={(e) => setLeaveTo(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]" />
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">9. Eldest 2 &amp; 13a. HQ Leave</span>
            <div className="flex gap-1.5">
              <select value={isTwoEldest} onChange={(e) => setIsTwoEldest(e.target.value as 'Yes' | 'No')} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]">
                <option value="Yes">Eldest 2: Yes</option>
                <option value="No">Eldest 2: No</option>
              </select>
              <select value={stationLeave} onChange={(e) => setStationLeave(e.target.value as 'Yes' | 'No')} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]">
                <option value="Yes">HQ Leave: Yes</option>
                <option value="No">HQ Leave: No</option>
              </select>
            </div>
          </label>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 7. LEAVE SANCTION OFFICE ORDER (अवकाश स्वीकृति कार्यालय आदेश — RSR)
// ============================================================================

interface LeaveSanctionRow {
  id: string;
  name: string;
  post: string;
  from: string;
  to: string;
  leaveType: string;
  remarks: string;
}

function LeaveSanctionOrderTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'कार्यालय प्रधानाचार्य, राजकीय उच्च माध्यमिक विद्यालय');
  const [orderNo, setOrderNo] = useState('राउमावि/संस्था/अवकाश-स्वीकृति/2026-27/64');
  const [orderDate, setOrderDate] = useState(getTodayISO());
  const [rows, setRows] = useState<LeaveSanctionRow[]>([
    { id: 'ls-1', name: 'श्री विक्रम राठौड़', post: 'अध्यापक ग्रेड-III', from: '2026-08-10', to: '2026-08-19', leaveType: 'उपार्जित अवकाश (PL)', remarks: 'घरेलू कार्य हेतु' },
  ]);

  const handlePrint = () => {
    const trHtml = rows
      .map((r, i) => {
        const days = calcInclusiveDays(r.from, r.to);
        return `
        <tr>
          <td class="ctr">${i + 1}</td>
          <td><strong>${escapeHtml(r.name)}</strong><br/>${escapeHtml(r.post)}</td>
          <td class="ctr">${escapeHtml(formatDateDMY(r.from))} से ${escapeHtml(formatDateDMY(r.to))} तक</td>
          <td class="ctr"><strong>${days} दिवस</strong></td>
          <td class="ctr">${escapeHtml(r.leaveType)}</td>
          <td>${escapeHtml(r.remarks)}</td>
        </tr>`;
      })
      .join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>${escapeHtml(officeName)}</h1>
        </div>
        <div class="order-meta">
          <span>क्रमांक :- ${escapeHtml(orderNo)}</span>
          <span>दिनांक :- ${escapeHtml(formatDateDMY(orderDate))}</span>
        </div>
        <div class="order-title">:: कार्यालय आदेश (अवकाश स्वीकृति) ::</div>
        <p class="para indent">
          राजस्थान सेवा नियमों के अंतर्गत प्रदत्त शक्तियों का प्रयोग करते हुए इस कार्यालय / विद्यालय के निम्नांकित अधिकारी / कर्मचारी को
          उनके नाम के सम्मुख अंकित अवधि एवं प्रकृति का अवकाश एतद्द्वारा स्वीकृत किया जाता है :-
        </p>
        <table class="gov-table">
          <thead>
            <tr>
              <th>क्र.सं.</th>
              <th>अधिकारी / कर्मचारी का नाम व पद</th>
              <th>स्वीकृत अवकाश अवधि (दिनांक से – तक)</th>
              <th>कुल दिवस</th>
              <th>अवकाश की प्रकृति</th>
              <th>विशेष विवरण</th>
            </tr>
          </thead>
          <tbody>${trHtml}</tbody>
        </table>
        <p class="para">उक्त स्वीकृत अवकाश का विधिवत् इन्द्राज संबंधित कार्मिक की सेवा पुस्तिका में किया जाए तथा अवकाश उपभोग के उपरांत कार्यग्रहण रिपोर्ट कार्यालय में प्रस्तुत करनी होगी।</p>
        <div class="sig-right">
          <div class="sig-block">
            <strong>संस्थाप्रधान / कार्यालयाध्यक्ष</strong>
            <span>हस्ताक्षर मय मोहर · ${escapeHtml(officeName)}</span>
          </div>
        </div>
        <p class="para" style="margin-top:14px;"><strong>प्रतिलिपि सूचनार्थ एवं आवश्यक कार्यवाही हेतु :-</strong></p>
        <ol class="copy-list">
          <li>उप कोषाधिकारी महोदय, संबंधित उप कोषागार।</li>
          <li>लेखा / बिल शाखा (सेवा पुस्तिका इन्द्राज एवं वेतन बिल हेतु)।</li>
          <li>संबंधित कार्मिक को सूचनार्थ।</li>
          <li>कार्यालय प्रति / रक्षित पत्रावली।</li>
        </ol>
      </div>`,
      { title: 'अवकाश स्वीकृति कार्यालय आदेश', lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-leave-sanction"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onPickEmployee={(emp) =>
        setRows((p) => [
          ...p,
          { id: `ls-${Date.now()}`, name: emp.name, post: emp.post || 'अध्यापक', from: getTodayISO(), to: getTodayISO(), leaveType: 'उपार्जित अवकाश (PL)', remarks: '' },
        ])
      }
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Office Name'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'क्रमांक' : 'Order No.'}</span>
            <input type="text" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'दिनांक' : 'Order Date'}</span>
            <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
          </label>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                <th className="px-2 py-2.5">#</th>
                <th className="px-2 py-2.5">{isHi ? 'कार्मिक का नाम व पद' : 'Name & Post'}</th>
                <th className="px-2 py-2.5">{isHi ? 'दिनांक से' : 'From'}</th>
                <th className="px-2 py-2.5">{isHi ? 'दिनांक तक' : 'To'}</th>
                <th className="px-2 py-2.5 text-center">{isHi ? 'दिवस' : 'Days'}</th>
                <th className="px-2 py-2.5">{isHi ? 'अवकाश प्रकार' : 'Leave Type'}</th>
                <th className="px-2 py-2.5">{isHi ? 'टिप्पणी' : 'Remarks'}</th>
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td className="px-2 py-2 font-mono-tabular">{i + 1}</td>
                  <td className="px-2 py-2">
                    <div className="flex gap-1.5">
                      <input type="text" value={r.name} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, name: e.target.value } : x))} className="h-8 w-36 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                      <input type="text" value={r.post} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, post: e.target.value } : x))} className="h-8 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                    </div>
                  </td>
                  <td className="px-2 py-2"><input type="date" value={r.from} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, from: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2"><input type="date" value={r.to} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, to: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2 text-center font-mono-tabular font-bold">{calcInclusiveDays(r.from, r.to)}</td>
                  <td className="px-2 py-2">
                    <select value={r.leaveType} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, leaveType: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs">
                      <option value="उपार्जित अवकाश (PL)">उपार्जित अवकाश (PL)</option>
                      <option value="अर्द्धवैतनिक अवकाश (HPL)">अर्द्धवैतनिक अवकाश (HPL)</option>
                      <option value="परिवर्तित चिकित्सा अवकाश (Medical)">परिवर्तित चिकित्सा अवकाश (Medical)</option>
                      <option value="चाइल्ड केयर लीव (CCL)">चाइल्ड केयर लीव (CCL)</option>
                      <option value="प्रसूति अवकाश (Maternity Leave)">प्रसूति अवकाश (ML)</option>
                      <option value="पितृत्व अवकाश (Paternity Leave)">पितृत्व अवकाश (Paternity)</option>
                      <option value="असाधारण अवकाश (EOL)">असाधारण अवकाश (EOL)</option>
                    </select>
                  </td>
                  <td className="px-2 py-2"><input type="text" value={r.remarks} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, remarks: e.target.value } : x))} className="h-8 w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2"><button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" onClick={() => setRows((p) => [...p, { id: `ls-${Date.now()}`, name: '', post: 'अध्यापक', from: getTodayISO(), to: getTodayISO(), leaveType: 'उपार्जित अवकाश (PL)', remarks: '' }])} className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]">
          <Plus className="h-4 w-4" /> <span>{isHi ? 'कार्मिक जोड़ें' : 'Add Employee'}</span>
        </button>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 8. LIFE, NON-EMPLOYMENT & NON-REMARRIAGE CERTIFICATE (ANNEXURE IV — HI+EN)
// ============================================================================

function LifeCertificateTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const [pensionerName, setPensionerName] = useState('श्री रामगोपाल शर्मा');
  const [ppoNo, setPpoNo] = useState('PPO-RJ-2021-44182');
  const [bankName, setBankName] = useState('State Bank of India, Sanganer Branch');
  const [accountNo, setAccountNo] = useState('XXXX-XXXX-4821');
  const [aadhaar, setAadhaar] = useState('');
  const [mobile, setMobile] = useState('');
  const [place, setPlace] = useState('Jaipur');
  const [dateISO, setDateISO] = useState(getTodayISO());
  const [officerName, setOfficerName] = useState('Principal / Gazetted Officer');
  const [remarriageStatus, setRemarriageStatus] = useState<'not-applicable' | 'not-remarried'>('not-applicable');

  const handlePrint = () => {
    printOfficialDocumentHtml(
      `
      <div class="doc-page box-outline">
        <div class="doc-header">
          <h1>जीवन प्रमाण पत्र (LIFE CERTIFICATE — HINDI)</h1>
          <p>(राजस्थान पेंशन नियम · RajKaj Ref 11463855 प्रारूप)</p>
        </div>
        <p class="para indent" style="margin-top:16px;font-size:12.5px;">
          प्रमाणित किया जाता है कि मैंने पेंशनर श्री / श्रीमती <strong>${escapeHtml(pensionerName)}</strong>,
          पी.पी.ओ. संख्या (PPO No.) <strong>${escapeHtml(ppoNo)}</strong>, पेंशन खाता संख्या (अंतिम 4 अंक) <strong>${escapeHtml(accountNo)}</strong>
          (${escapeHtml(bankName)}) को आज दिनांक <strong>${escapeHtml(formatDateDMY(dateISO))}</strong> को व्यक्तिगत रूप से देखा है
          तथा वे आज की तिथि में जीवित हैं।
        </p>
        <div class="sig-row" style="margin-top:34px;">
          <div>स्थान :- <strong>${escapeHtml(place)}</strong><br/>दिनांक :- <strong>${escapeHtml(formatDateDMY(dateISO))}</strong></div>
          <div class="sig-block"><strong>पेंशनर के हस्ताक्षर / अंगूठा निशान</strong><span>मोबाईल: ${escapeHtml(mobile || '____________')}</span></div>
          <div class="sig-block"><strong>प्राधिकृत अधिकारी के हस्ताक्षर</strong><span>${escapeHtml(officerName)} (मय पदनाम व मोहर)</span></div>
        </div>
      </div>
      <div class="doc-page box-outline">
        <div class="doc-header">
          <h1>ANNEXURE IV — LIFE, NON-EMPLOYMENT &amp; NON-REMARRIAGE CERTIFICATE</h1>
        </div>
        <p class="para"><strong>PART I — LIFE CERTIFICATE:</strong> Certified that I have seen the pensioner Shri/Smt. <strong>${escapeHtml(pensionerName)}</strong>, holder of PPO No. <strong>${escapeHtml(ppoNo)}</strong>, and that he/she is alive on this date (${escapeHtml(formatDateDMY(dateISO))}).</p>
        <div class="sig-right"><div class="sig-block"><strong>Signature &amp; Seal of Authorised Officer</strong><span>${escapeHtml(officerName)}</span></div></div>
        <hr style="margin:14px 0;border:0;border-top:1px dashed #64748b;" />
        <p class="para"><strong>PART II — NON-EMPLOYMENT / RE-EMPLOYMENT CERTIFICATE:</strong> I declare that I have not received any remuneration for serving in any capacity in a Government establishment or in an establishment paid from a Local Fund / PSU during the period. Bank: <strong>${escapeHtml(bankName)}</strong> | A/C: <strong>${escapeHtml(accountNo)}</strong> | Aadhaar: <strong>${escapeHtml(aadhaar || '____________')}</strong> | Mobile: <strong>${escapeHtml(mobile || '____________')}</strong>.</p>
        <div class="sig-right"><div class="sig-block"><strong>Signature of Pensioner</strong><span>PPO: ${escapeHtml(ppoNo)}</span></div></div>
        <hr style="margin:14px 0;border:0;border-top:1px dashed #64748b;" />
        <p class="para"><strong>PART III — CERTIFICATE OF NON-REMARRIAGE / NON-MARRIAGE (Family Pensioners):</strong> ${
          remarriageStatus === 'not-remarried'
            ? 'I hereby declare that I am not married / have not been re-married during the past twelve months.'
            : 'Not Applicable (Self Superannuation Pensioner).'
        }</p>
        <div class="sig-row">
          <div>Place: ${escapeHtml(place)} · Date: ${escapeHtml(formatDateDMY(dateISO))}</div>
          <div class="sig-block"><strong>Attested by Responsible Officer</strong><span>Name, Designation &amp; Office Seal</span></div>
        </div>
      </div>`,
      { title: `Life Certificate Annexure IV - ${pensionerName}`, lang }
    );
  };

  return (
    <OfficialFormShell formId="form-life-certificate" lang={lang} onBack={onBack} onPrint={handlePrint}>
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            [isHi ? 'पेंशनर का नाम' : 'Pensioner Name', pensionerName, setPensionerName],
            ['PPO Number', ppoNo, setPpoNo],
            [isHi ? 'बैंक एवं शाखा का नाम' : 'Bank & Branch Name', bankName, setBankName],
            [isHi ? 'खाता संख्या (अंतिम 4 अंक)' : 'Account No. (Last 4 Digits)', accountNo, setAccountNo],
            [isHi ? 'आधार संख्या (वैकल्पिक)' : 'Aadhaar No. (Optional)', aadhaar, setAadhaar],
            [isHi ? 'मोबाईल नंबर' : 'Mobile Number', mobile, setMobile],
            [isHi ? 'स्थान' : 'Place', place, setPlace],
            [isHi ? 'प्रमाणन अधिकारी का नाम/पद' : 'Certifying Officer Designation', officerName, setOfficerName],
          ].map(([lbl, val, setter]) => (
            <label key={String(lbl)} className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{lbl as string}</span>
              <input type="text" value={val as string} onChange={(e) => (setter as (v: string) => void)(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]" />
            </label>
          ))}
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'दिनांक एवं पुनर्विवाह खंड' : 'Date & Part-III Clause'}</span>
            <div className="flex gap-1.5">
              <input type="date" value={dateISO} onChange={(e) => setDateISO(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
              <select value={remarriageStatus} onChange={(e) => setRemarriageStatus(e.target.value as 'not-applicable' | 'not-remarried')} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs">
                <option value="not-applicable">Self Pensioner (N/A)</option>
                <option value="not-remarried">Family Pension (Not Remarried)</option>
              </select>
            </div>
          </label>
        </div>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 9. GA-141 CONTINUOUS & QUALIFYING SERVICE CERTIFICATE
// ============================================================================

interface Ga141Row {
  id: string;
  from: string;
  to: string;
  apptType: 'मूल (Substantive)' | 'कार्यवाहक (Officiating)';
  basic: number;
  da: number;
  hra: number;
  remarks: string;
}

function Ga141ServiceCertTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'कार्यालय प्रधानाचार्य, राजकीय उच्च माध्यमिक विद्यालय');
  const [orderNo, setOrderNo] = useState('राउमावि/GA-141/2026/12');
  const [orderDate, setOrderDate] = useState(getTodayISO());
  const [empName, setEmpName] = useState('श्री रमेश कुमार शर्मा');
  const [empPost, setEmpPost] = useState('व्याख्याता (गणित)');
  const [periodFrom, setPeriodFrom] = useState('2021-07-01');
  const [periodTo, setPeriodTo] = useState('2026-06-30');
  const [interruptionNote, setInterruptionNote] = useState('कोई सेवा व्यवधान अथवा अयोग्य सेवा अवधि (EOL/Suspension) नहीं है।');
  const [rows, setRows] = useState<Ga141Row[]>([
    { id: 'g1', from: '2024-07-01', to: '2025-06-30', apptType: 'मूल (Substantive)', basic: 50500, da: 26765, hra: 5050, remarks: 'नियमित वेतन आहरित' },
    { id: 'g2', from: '2025-07-01', to: '2026-06-30', apptType: 'मूल (Substantive)', basic: 52000, da: 31200, hra: 5200, remarks: 'वेतन वृद्धि सहित' },
  ]);

  const handleExportXlsx = async () => {
    await exportSimpleTableXlsx({
      title: `GA-141 CONTINUOUS & QUALIFYING SERVICE CERTIFICATE — ${empName}`,
      subtitle: `${officeName} | Period: ${formatDateDMY(periodFrom)} to ${formatDateDMY(periodTo)}`,
      sheetName: 'GA-141 Certificate',
      columns: ['S.No', 'From', 'To', 'Appointment Type', 'Basic Pay', 'DA', 'HRA', 'Total Emoluments', 'Remarks'],
      rows: rows.map((r, i) => [i + 1, formatDateDMY(r.from), formatDateDMY(r.to), r.apptType, r.basic, r.da, r.hra, r.basic + r.da + r.hra, r.remarks]),
      fileName: `ga-141-service-certificate.xlsx`,
    });
  };

  const handlePrint = () => {
    const trs = rows
      .map(
        (r, i) => `
      <tr>
        <td class="ctr">${i + 1}</td>
        <td class="ctr">${escapeHtml(formatDateDMY(r.from))}</td>
        <td class="ctr">${escapeHtml(formatDateDMY(r.to))}</td>
        <td class="ctr">${escapeHtml(r.apptType)}</td>
        <td class="num">${formatInr(r.basic)}</td>
        <td class="num">${formatInr(r.da)}</td>
        <td class="num">${formatInr(r.hra)}</td>
        <td class="num"><strong>${formatInr(r.basic + r.da + r.hra)}</strong></td>
        <td>${escapeHtml(r.remarks)}</td>
      </tr>`
      )
      .join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <p style="text-align:right;font-weight:700;margin-bottom:4px;">प्रपत्र संख्या : GA-141</p>
          <h1>निरन्तर एवं योग्य सेवा का प्रमाण-पत्र</h1>
          <h2>(Certificate of Continuous &amp; Qualifying Service)</h2>
          <p>${escapeHtml(officeName)}</p>
        </div>
        <div class="order-meta">
          <span>क्रमांक :- ${escapeHtml(orderNo)}</span>
          <span>दिनांक :- ${escapeHtml(formatDateDMY(orderDate))}</span>
        </div>
        <p class="para indent">
          प्रमाणित किया जाता है कि <strong>${escapeHtml(empName)}</strong>, पद <strong>${escapeHtml(empPost)}</strong> ने इस कार्यालय / विद्यालय में
          दिनांक <strong>${escapeHtml(formatDateDMY(periodFrom))}</strong> से दिनांक <strong>${escapeHtml(formatDateDMY(periodTo))}</strong> तक
          निरन्तर एवं पेंशन योग्य सेवा की है तथा उक्त अवधि में उनके वेतन बिलों से निम्नानुसार परिलब्धियाँ आहरित की गई हैं :-
        </p>
        <table class="gov-table">
          <thead>
            <tr>
              <th rowspan="2">क्र.सं.</th>
              <th colspan="2">अवधि</th>
              <th rowspan="2">नियुक्ति प्रकार (मूल / कार्यवाहक)</th>
              <th colspan="4">आहरित परिलब्धियाँ (₹)</th>
              <th rowspan="2">विवरण</th>
            </tr>
            <tr>
              <th>से</th><th>तक</th>
              <th class="num">मूल वेतन</th><th class="num">DA</th><th class="num">HRA</th><th class="num">कुल योग</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
        <p class="para"><strong>अयोग्य सेवा / सेवा व्यवधान का विवरण :-</strong> ${escapeHtml(interruptionNote)}</p>
        <div class="sig-right">
          <div class="sig-block"><strong>आहरण एवं वितरण अधिकारी (DDO)</strong><span>${escapeHtml(officeName)}</span></div>
        </div>
      </div>`,
      { title: `GA-141 Service Certificate - ${empName}`, orientation: 'landscape', lang: 'hi' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-ga-141"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onExportXlsx={handleExportXlsx}
      onPickEmployee={(emp) => {
        setEmpName(emp.name);
        if (emp.post) setEmpPost(emp.post);
        if (emp.joiningDate) setPeriodFrom(emp.joiningDate);
      }}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Office Name'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्मिक का नाम' : 'Employee Name'}</span>
            <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पदनाम' : 'Post'}</span>
            <input type="text" value={empPost} onChange={(e) => setEmpPost(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'क्रमांक व दिनांक' : 'Order No & Date'}</span>
            <div className="flex gap-1.5">
              <input type="text" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
              <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'सेवा अवधि (से – तक)' : 'Service Period (From – To)'}</span>
            <div className="flex gap-1.5">
              <input type="date" value={periodFrom} onChange={(e) => setPeriodFrom(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
              <input type="date" value={periodTo} onChange={(e) => setPeriodTo(e.target.value)} className="h-9 w-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
            </div>
          </label>
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'अयोग्य सेवा / व्यवधान विवरण' : 'Non-Qualifying / Interruption Details'}</span>
            <input type="text" value={interruptionNote} onChange={(e) => setInterruptionNote(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[840px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                <th className="px-2 py-2.5">From</th>
                <th className="px-2 py-2.5">To</th>
                <th className="px-2 py-2.5">Appointment</th>
                <th className="px-2 py-2.5 text-right">Basic (₹)</th>
                <th className="px-2 py-2.5 text-right">DA (₹)</th>
                <th className="px-2 py-2.5 text-right">HRA (₹)</th>
                <th className="px-2 py-2.5 text-right">Total (₹)</th>
                <th className="px-2 py-2.5">Remarks</th>
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-2 py-2"><input type="date" value={r.from} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, from: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2"><input type="date" value={r.to} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, to: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2">
                    <select value={r.apptType} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, apptType: e.target.value as Ga141Row['apptType'] } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs">
                      <option value="मूल (Substantive)">मूल (Substantive)</option>
                      <option value="कार्यवाहक (Officiating)">कार्यवाहक (Officiating)</option>
                    </select>
                  </td>
                  <td className="px-2 py-2 text-right"><input type="number" value={r.basic} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, basic: Number(e.target.value) || 0 } : x))} className="h-8 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs" /></td>
                  <td className="px-2 py-2 text-right"><input type="number" value={r.da} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, da: Number(e.target.value) || 0 } : x))} className="h-8 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs" /></td>
                  <td className="px-2 py-2 text-right"><input type="number" value={r.hra} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, hra: Number(e.target.value) || 0 } : x))} className="h-8 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs" /></td>
                  <td className="px-2 py-2 text-right font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">₹{formatInr(r.basic + r.da + r.hra)}</td>
                  <td className="px-2 py-2"><input type="text" value={r.remarks} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, remarks: e.target.value } : x))} className="h-8 w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                  <td className="px-2 py-2"><button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" onClick={() => setRows((p) => [...p, { id: `g-${Date.now()}`, from: getTodayISO(), to: getTodayISO(), apptType: 'मूल (Substantive)', basic: 52000, da: 32760, hra: 5200, remarks: '' }])} className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]">
          <Plus className="h-4 w-4" /> <span>{isHi ? 'वेतन अवधि जोड़ें' : 'Add Service Period'}</span>
        </button>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 10. GA-90 (NEW GA-40) ABSENTEE STATEMENT (14-COLUMN LANDSCAPE)
// ============================================================================

interface Ga90Row {
  id: string;
  absenteeName: string;
  actualPay: number;
  vacantPostAndPay: string;
  natureOfAbsence: string;
  fromDateFnAn: string;
  toDateFnAn: string;
  periodDays: string;
  absenteeAllowance: number;
  officiatingName: string;
  offSubstantivePost: string;
  offSubstantivePay: number;
  offAddlPay: number;
}

function Ga90AbsenteeStatementTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(schoolProfile.schoolName || 'Govt. Senior Secondary School, Sanganer, Jaipur');
  const [monthYear, setMonthYear] = useState('October 2026');
  const [dateISO, setDateISO] = useState(getTodayISO());
  const [rows, setRows] = useState<Ga90Row[]>([
    {
      id: 'ga90-1',
      absenteeName: 'Sh. Vikram Rathore',
      actualPay: 36900,
      vacantPostAndPay: 'Teacher Gr-III (L-10)',
      natureOfAbsence: 'PL (10 Days)',
      fromDateFnAn: '10-10-2026 FN',
      toDateFnAn: '19-10-2026 AN',
      periodDays: '10 Days',
      absenteeAllowance: 36900,
      officiatingName: 'Nil',
      offSubstantivePost: '—',
      offSubstantivePay: 0,
      offAddlPay: 0,
    },
  ]);

  const handleExportXlsx = async () => {
    await exportSimpleTableXlsx({
      title: `FORM GA-90 (NEW GA-40) ABSENTEE STATEMENT — ${officeName}`,
      subtitle: `Month: ${monthYear} | GFAR 194 / Rule 154`,
      sheetName: 'GA-90 Absentee Statement',
      columns: ['1. Absentee Name', '2. Actual Pay', '3. Vacant Post & Pay', '4. Kind of Absence', '5. Period', '6. From (FN/AN)', '7. To (FN/AN)', '8. Absentee Allowance', '9. AG (E.C/S)', '10. Officiating Name', '11. Substantive Post', '12. Substantive Pay', '13. Addl Officiating Pay', '14. AG (E.C/S)'],
      rows: rows.map((r) => [r.absenteeName, r.actualPay, r.vacantPostAndPay, r.natureOfAbsence, r.periodDays, r.fromDateFnAn, r.toDateFnAn, r.absenteeAllowance, '', r.officiatingName, r.offSubstantivePost, r.offSubstantivePay, r.offAddlPay, '']),
      fileName: `ga-90-absentee-statement-${monthYear.toLowerCase().replace(/\s+/g, '-')}.xlsx`,
    });
  };

  const handlePrint = () => {
    const trs = rows
      .map(
        (r) => `
      <tr>
        <td>${escapeHtml(r.absenteeName)}</td>
        <td class="num">${formatInr(r.actualPay)}</td>
        <td>${escapeHtml(r.vacantPostAndPay)}</td>
        <td class="ctr">${escapeHtml(r.natureOfAbsence)}</td>
        <td class="ctr">${escapeHtml(r.periodDays)}</td>
        <td class="ctr">${escapeHtml(r.fromDateFnAn)}</td>
        <td class="ctr">${escapeHtml(r.toDateFnAn)}</td>
        <td class="num">${formatInr(r.absenteeAllowance)}</td>
        <td></td>
        <td>${escapeHtml(r.officiatingName)}</td>
        <td>${escapeHtml(r.offSubstantivePost)}</td>
        <td class="num">${r.offSubstantivePay ? formatInr(r.offSubstantivePay) : '—'}</td>
        <td class="num">${r.offAddlPay ? formatInr(r.offAddlPay) : '—'}</td>
        <td></td>
      </tr>`
      )
      .join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <p style="text-align:right;font-weight:700;">Form GA-90 (New Form GA-40) · GFAR 194 / Rule 154</p>
          <h1>ABSENTEE STATEMENT (अनुपस्थिति विवरण-पत्रक)</h1>
          <p>Office: <strong>${escapeHtml(officeName)}</strong> &nbsp;|&nbsp; For the Month of: <strong>${escapeHtml(monthYear)}</strong></p>
        </div>
        <table class="gov-table" style="font-size:9px;">
          <thead>
            <tr>
              <th rowspan="2">Name of Absentee</th>
              <th rowspan="2">Actual Rate of Pay</th>
              <th rowspan="2">Designation &amp; Pay of Vacant Post</th>
              <th colspan="4">Nature &amp; Period of Absence</th>
              <th rowspan="2">Monthly Rate of Absentee Allowance</th>
              <th rowspan="2">AG Office (E.C./S.)</th>
              <th colspan="4">Officiating Government Servant (if any)</th>
              <th rowspan="2">AG Office (E.C./S.)</th>
            </tr>
            <tr>
              <th>Kind</th><th>Period</th><th>From FN/AN</th><th>To FN/AN</th>
              <th>Name</th><th>Substantive Post</th><th>Substantive Pay</th><th>Addl. Pay for Officiating</th>
            </tr>
            <tr>${Array.from({ length: 14 }, (_, i) => `<th>(${i + 1})</th>`).join('')}</tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
        <p class="small-note">Notes: 1. In column 4 state whether leave is PL, HPL, Medical, CCL, EOL or Suspension. 2. Forenoon (FN) / Afternoon (AN) must be specified in columns 6–7. 3. Verified against Service Book &amp; Attendance Register.</p>
        <div class="sig-row">
          <div>Date: ${escapeHtml(formatDateDMY(dateISO))}</div>
          <div class="sig-block"><strong>Signature of Drawing &amp; Disbursing Officer</strong><span>${escapeHtml(officeName)}</span></div>
        </div>
      </div>`,
      { title: `GA-90 Absentee Statement - ${monthYear}`, orientation: 'landscape', lang: 'en' }
    );
  };

  return (
    <OfficialFormShell
      formId="form-ga-90-absentee"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onExportXlsx={handleExportXlsx}
      onPickEmployee={(emp) =>
        setRows((p) => [
          ...p,
          {
            id: `ga90-${Date.now()}`,
            absenteeName: emp.name,
            actualPay: Number(emp.basicPay) || 35800,
            vacantPostAndPay: `${emp.post} (${emp.payLevel})`,
            natureOfAbsence: 'PL',
            fromDateFnAn: `${formatDateDMY(getTodayISO())} FN`,
            toDateFnAn: `${formatDateDMY(getTodayISO())} AN`,
            periodDays: '1 Day',
            absenteeAllowance: Number(emp.basicPay) || 35800,
            officiatingName: 'Nil',
            offSubstantivePost: '—',
            offSubstantivePay: 0,
            offAddlPay: 0,
          },
        ])
      }
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय का नाम' : 'Office Name'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'माह एवं वर्ष' : 'Month & Year'}</span>
            <input type="text" value={monthYear} onChange={(e) => setMonthYear(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'दिनांक' : 'Statement Date'}</span>
            <input type="date" value={dateISO} onChange={(e) => setDateISO(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
        </div>

        <div className="mt-4 space-y-3">
          {rows.map((r, idx) => (
            <div key={r.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--accent-primary)]">Entry #{idx + 1}</span>
                <button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="text-xs text-rose-600 hover:underline">Remove</button>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <input type="text" placeholder="1. Absentee Name" value={r.absenteeName} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, absenteeName: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                <input type="number" placeholder="2. Actual Pay" value={r.actualPay} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, actualPay: Number(e.target.value) || 0 } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
                <input type="text" placeholder="3. Vacant Post & Pay" value={r.vacantPostAndPay} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, vacantPostAndPay: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                <input type="text" placeholder="4. Nature (PL/HPL/CCL)" value={r.natureOfAbsence} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, natureOfAbsence: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                <input type="text" placeholder="5. Period (e.g. 10 Days)" value={r.periodDays} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, periodDays: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                <input type="text" placeholder="6. From (DD-MM-YYYY FN)" value={r.fromDateFnAn} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, fromDateFnAn: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                <input type="text" placeholder="7. To (DD-MM-YYYY AN)" value={r.toDateFnAn} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, toDateFnAn: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                <input type="number" placeholder="8. Absentee Allowance" value={r.absenteeAllowance} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, absenteeAllowance: Number(e.target.value) || 0 } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
                <input type="text" placeholder="10. Officiating Officer" value={r.officiatingName} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, officiatingName: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                <input type="text" placeholder="11. Substantive Post" value={r.offSubstantivePost} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, offSubstantivePost: e.target.value } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                <input type="number" placeholder="12. Substantive Pay" value={r.offSubstantivePay} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, offSubstantivePay: Number(e.target.value) || 0 } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
                <input type="number" placeholder="13. Addl Officiating Pay" value={r.offAddlPay} onChange={(e) => setRows((p) => p.map((x) => x.id === r.id ? { ...x, offAddlPay: Number(e.target.value) || 0 } : x))} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
              </div>
            </div>
          ))}
        </div>

        <button type="button" onClick={() => setRows((p) => [...p, { id: `ga90-${Date.now()}`, absenteeName: '', actualPay: 35800, vacantPostAndPay: '', natureOfAbsence: 'PL', fromDateFnAn: '', toDateFnAn: '', periodDays: '', absenteeAllowance: 35800, officiatingName: 'Nil', offSubstantivePost: '—', offSubstantivePay: 0, offAddlPay: 0 }])} className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]">
          <Plus className="h-4 w-4" /> <span>{isHi ? 'अनुपस्थिति पंक्ति जोड़ें' : 'Add Absentee Row'}</span>
        </button>
      </div>
    </OfficialFormShell>
  );
}
