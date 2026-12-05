import { useState } from 'react';
import {
  ArrowLeft,
  Database,
  FileDown,
  FileText,
  Mail,
  Printer,
  Sparkles,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

interface UsefulToolsWorkspaceProps {
  lang: Language;
  initialTab: 'invitation-maker' | 'application-maker';
  onBack: () => void;
  onOpenDataHub: () => void;
}

type AppTemplateKey = 'cl' | 'pl' | 'medical' | 'joining' | 'noc';

const APPLICATION_SUBJECTS: Record<AppTemplateKey, { en: string; hi: string; bodyEn: string; bodyHi: string }> = {
  cl: {
    en: 'Application for Casual Leave (CL)',
    hi: 'आकस्मिक अवकाश (CL) स्वीकृति हेतु प्रार्थना-पत्र',
    bodyEn:
      'Most respectfully, I request you to kindly grant me Casual Leave due to urgent domestic work. I have arranged my classes as per school schedule.',
    bodyHi:
      'सविनय निवेदन है कि मुझे आवश्यक घरेलू कार्य होने के कारण आकस्मिक अवकाश (CL) की आवश्यकता है। अतः कृपया अवकाश स्वीकृत करने का श्रम करें।',
  },
  pl: {
    en: 'Application for Privilege Leave (PL)',
    hi: 'उपार्जित अवकाश (PL) स्वीकृति हेतु प्रार्थना-पत्र',
    bodyEn:
      'Respectfully, I request grant of Privilege Leave (PL) under Rajasthan Service Rules for the mentioned duration with permission to leave headquarters.',
    bodyHi:
      'निवेदन है कि राजस्थान सेवा नियमों के अंतर्गत वर्णित अवधि हेतु उपार्जित अवकाश (PL) एवं मुख्यालय त्याग की अनुमति प्रदान करने की कृपा करें।',
  },
  medical: {
    en: 'Application for Medical / Commuted Leave',
    hi: 'चिकित्सा अवकाश स्वीकृति हेतु प्रार्थना-पत्र',
    bodyEn:
      'Respectfully, I am advised medical rest by the registered physician. Kindly grant medical leave for the dates specified below.',
    bodyHi:
      'सविनय निवेदन है कि चिकित्सक की सलाह अनुसार मुझे विश्राम की आवश्यकता है। कृपया वर्णित अवधि का चिकित्सा अवकाश स्वीकृत करें।',
  },
  joining: {
    en: 'Joining Report after Leave / Transfer Order',
    hi: 'कार्यग्रहण प्रतिवेदन (Joining Report)',
    bodyEn:
      'In compliance with the departmental order / completion of sanctioned leave, I hereby submit my joining report today in the forenoon.',
    bodyHi:
      'विभागीय आदेश / स्वीकृत अवकाश समाप्ति की अनुपालना में आज मध्याह्न पूर्व मैं अपना कार्यग्रहण प्रतिवेदन प्रस्तुत कर रहा/रही हूँ।',
  },
  noc: {
    en: 'Request for No Objection Certificate (NOC)',
    hi: 'अनापत्ति प्रमाण-पत्र (NOC) जारी करने हेतु आवेदन',
    bodyEn:
      'Respectfully, I request issuance of a departmental No Objection Certificate (NOC) for higher study / competitive examination as per state rules.',
    bodyHi:
      'सविनय निवेदन है कि उच्च अध्ययन / प्रतियोगी परीक्षा हेतु विभागीय अनापत्ति प्रमाण-पत्र (NOC) प्रदान करने की कृपा करें।',
  },
};

export function UsefulToolsWorkspace({
  lang,
  initialTab,
  onBack,
  onOpenDataHub,
}: UsefulToolsWorkspaceProps) {
  const { schoolProfile, employees } = useSchoolData();
  const [activeTab, setActiveTab] = useState<'invitation-maker' | 'application-maker'>(initialTab);

  // Invitation Maker State
  const [eventType, setEventType] = useState('Annual Function & Prize Distribution');
  const [invSchool, setInvSchool] = useState(schoolProfile.schoolName);
  const [chiefGuest, setChiefGuest] = useState('');
  const [guestOfHonor, setGuestOfHonor] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [eventTime, setEventTime] = useState('10:00 AM');
  const [venue, setVenue] = useState(schoolProfile.schoolName ? `${schoolProfile.schoolName} Campus` : '');
  const [rsvpHost, setRsvpHost] = useState(schoolProfile.peeoName || '');

  // Application Maker State — strictly blank for missing DB fields
  const [templateKey, setTemplateKey] = useState<AppTemplateKey>('cl');
  const [toOfficer, setToOfficer] = useState('The Principal / PEEO');
  const [appSchool, setAppSchool] = useState(schoolProfile.schoolName);
  const [empName, setEmpName] = useState('');
  const [empId, setEmpId] = useState('');
  const [empPost, setEmpPost] = useState('');
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [customBody, setCustomBody] = useState(APPLICATION_SUBJECTS.cl[lang === 'en' ? 'bodyEn' : 'bodyHi']);

  const handleSelectEmployee = (id: string) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    // STRICT BLANK-FIELD RULE
    setEmpName(emp.name);
    setEmpId(emp.empId);
    setEmpPost(emp.post);
    if (emp.school) setAppSchool(emp.school);
  };

  const handleTemplateChange = (key: AppTemplateKey) => {
    setTemplateKey(key);
    setCustomBody(APPLICATION_SUBJECTS[key][lang === 'en' ? 'bodyEn' : 'bodyHi']);
  };

  const exportInvitationPdf = (mode: 'download' | 'print') => {
    const payload = {
      title: lang === 'en' ? `CORDIAL INVITATION — ${eventType.toUpperCase()}` : `सादर निमंत्रण — ${eventType}`,
      subtitle: invSchool || 'Department of School Education, Rajasthan',
      metaRows: [
        { label: lang === 'en' ? 'Event' : 'समारोह', value: eventType },
        { label: lang === 'en' ? 'Date' : 'दिनांक', value: eventDate },
        { label: lang === 'en' ? 'Time' : 'समय', value: eventTime },
        { label: lang === 'en' ? 'Venue' : 'स्थान', value: venue },
      ],
      columns: [
        lang === 'en' ? 'Programme Detail' : 'कार्यक्रम विवरण',
        lang === 'en' ? 'Particulars' : 'जानकारी',
      ],
      rows: [
        [lang === 'en' ? 'Host Institution' : 'आयोजक विद्यालय', invSchool],
        [lang === 'en' ? 'Chief Guest' : 'मुख्य अतिथि', chiefGuest],
        [lang === 'en' ? 'Guest of Honor / Chairperson' : 'विशिष्ट अतिथि / अध्यक्षता', guestOfHonor],
        [lang === 'en' ? 'Date & Time' : 'दिनांक व समय', `${eventDate} • ${eventTime}`],
        [lang === 'en' ? 'Venue' : 'कार्यक्रम स्थल', venue],
        [lang === 'en' ? 'Invited By (RSVP)' : 'निवेदक (दर्शनाभिलाषी)', rsvpHost],
      ],
      notes: [
        lang === 'en'
          ? 'Your gracious presence will inspire our students and staff. Kindly grace the occasion.'
          : 'आपकी गरिमामयी उपस्थिति हमारे विद्यार्थियों एवं विद्यालय परिवार का उत्साहवर्धन करेगी। सादर पधारें।',
      ],
      signatures: [lang === 'en' ? 'Principal & School Family' : 'प्रधानाचार्य एवं विद्यालय परिवार'],
      orientation: 'portrait' as const,
    };
    if (mode === 'print') printBilingualPdfSheet(payload);
    else exportTablePdf({ ...payload, fileName: `invitation-${eventDate}.pdf` });
  };

  const exportApplicationPdf = (mode: 'download' | 'print') => {
    const subj = APPLICATION_SUBJECTS[templateKey][lang];
    const payload = {
      title: lang === 'en' ? 'OFFICIAL APPLICATION / LETTER' : 'विभागीय प्रार्थना-पत्र / आवेदन',
      subtitle: appSchool || 'Rajasthan School Education Staff Application',
      metaRows: [
        { label: lang === 'en' ? 'To' : 'सेवा में', value: toOfficer },
        { label: lang === 'en' ? 'School / Office' : 'विद्यालय / कार्यालय', value: appSchool },
        { label: lang === 'en' ? 'Subject' : 'विषय', value: subj },
        { label: lang === 'en' ? 'Period / Date' : 'अवधि / दिनांक', value: `${fromDate} to ${toDate}` },
      ],
      columns: [lang === 'en' ? 'Section' : 'भाग', lang === 'en' ? 'Application Content' : 'विवरण'],
      rows: [
        [lang === 'en' ? 'Applicant Name' : 'आवेदक का नाम', empName],
        ['Employee ID', empId],
        [lang === 'en' ? 'Designation' : 'पदनाम', empPost],
        [lang === 'en' ? 'Application Body' : 'निवेदन', customBody],
      ],
      signatures: [
        lang === 'en' ? `Applicant (${empName || 'Signature'})` : `प्रार्थी (${empName || 'हस्ताक्षर'})`,
        lang === 'en' ? 'Sanctioning Authority / Principal' : 'स्वीकर्ता अधिकारी / प्रधानाचार्य',
      ],
      orientation: 'portrait' as const,
    };
    if (mode === 'print') printBilingualPdfSheet(payload);
    else exportTablePdf({ ...payload, fileName: `application-${templateKey}-${fromDate}.pdf` });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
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
                {activeTab === 'invitation-maker'
                  ? lang === 'en'
                    ? 'School Invitation Card Maker'
                    : 'विद्यालय निमंत्रण पत्र (Invitation) मेकर'
                  : lang === 'en'
                    ? 'Official Application Maker'
                    : 'विभागीय प्रार्थना-पत्र (Application) मेकर'}
              </h1>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Useful Tools • Bilingual Printable Invitation Cards & Leave/Joining Applications with PDF Export'
                  : 'उपयोगी टूल्स • निमंत्रण पत्र एवं अवकाश/कार्यग्रहण प्रार्थना-पत्र PDF'}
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
              <span>DB ({employees.length})</span>
            </button>
            <button
              type="button"
              onClick={() =>
                activeTab === 'invitation-maker'
                  ? exportInvitationPdf('download')
                  : exportApplicationPdf('download')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() =>
                activeTab === 'invitation-maker'
                  ? exportInvitationPdf('print')
                  : exportApplicationPdf('print')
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
            onClick={() => setActiveTab('invitation-maker')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'invitation-maker'
                ? 'bg-[#f6c445] text-slate-950'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Mail className="h-4 w-4" />
            <span>{lang === 'en' ? 'Invitation Maker' : 'निमंत्रण पत्र मेकर'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('application-maker')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'application-maker'
                ? 'bg-[#f6c445] text-slate-950'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>{lang === 'en' ? 'Application Maker' : 'प्रार्थना-पत्र मेकर'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'invitation-maker' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            {[
              { label: lang === 'en' ? 'Event / Ceremony Title' : 'समारोह का नाम', val: eventType, set: setEventType },
              { label: lang === 'en' ? 'School Name' : 'विद्यालय का नाम', val: invSchool, set: setInvSchool },
              { label: lang === 'en' ? 'Chief Guest' : 'मुख्य अतिथि', val: chiefGuest, set: setChiefGuest },
              { label: lang === 'en' ? 'Guest of Honor' : 'विशिष्ट अतिथि / अध्यक्ष', val: guestOfHonor, set: setGuestOfHonor },
              { label: lang === 'en' ? 'Time' : 'समय', val: eventTime, set: setEventTime },
              { label: lang === 'en' ? 'Venue' : 'स्थान', val: venue, set: setVenue },
              { label: lang === 'en' ? 'RSVP / Host' : 'निवेदक', val: rsvpHost, set: setRsvpHost },
            ].map((f) => (
              <label key={f.label} className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{f.label}</span>
                <input
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            ))}
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'en' ? 'Event Date' : 'दिनांक'}
              </span>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          {/* Live Royal Card Preview */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-[#0b453c] via-[#0d3a3c] to-[#0a1d2e] p-6 text-center text-white shadow-lg lg:col-span-5">
            <div className="space-y-2">
              <Sparkles className="mx-auto h-6 w-6 text-[#f6c445]" />
              <p className="text-[11px] font-bold tracking-widest text-amber-300 uppercase">
                {lang === 'en' ? 'Cordial Invitation' : 'सादर आमंत्रण'}
              </p>
              <h2 className="text-xl font-extrabold text-[#f6c445]">{eventType}</h2>
              <p className="text-sm font-semibold text-emerald-100">{invSchool || '—'}</p>
            </div>
            <div className="my-5 space-y-2 rounded-xl border border-white/15 bg-white/10 p-4 text-xs">
              {chiefGuest && (
                <p>
                  <span className="text-amber-300">{lang === 'en' ? 'Chief Guest:' : 'मुख्य अतिथि:'}</span>{' '}
                  <strong>{chiefGuest}</strong>
                </p>
              )}
              {guestOfHonor && (
                <p>
                  <span className="text-amber-300">{lang === 'en' ? 'Guest of Honor:' : 'अध्यक्षता:'}</span>{' '}
                  <strong>{guestOfHonor}</strong>
                </p>
              )}
              <p className="font-mono-tabular">
                {eventDate} • {eventTime}
              </p>
              {venue && <p className="text-emerald-100">{venue}</p>}
            </div>
            <p className="text-xs font-semibold text-amber-200">
              {rsvpHost || (lang === 'en' ? 'Principal & School Family' : 'प्रधानाचार्य एवं विद्यालय परिवार')}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'application-maker' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'cl', label: 'CL Leave' },
                  { id: 'pl', label: 'PL Leave' },
                  { id: 'medical', label: 'Medical Leave' },
                  { id: 'joining', label: 'Joining Report' },
                  { id: 'noc', label: 'NOC Request' },
                ] as { id: AppTemplateKey; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTemplateChange(t.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    templateKey === t.id
                      ? 'bg-[#0b453c] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <span className="text-xs font-bold text-[#0b453c] dark:text-emerald-400">
                {lang === 'en' ? 'Auto-fill from Local DB:' : 'लोकल डेटाबेस से चुनें:'}
              </span>
              <select
                defaultValue=""
                onChange={(e) => handleSelectEmployee(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">{lang === 'en' ? '— Select Employee —' : '— कार्मिक चुनें —'}</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name || e.empId}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: lang === 'en' ? 'To (Authority)' : 'सेवा में', val: toOfficer, set: setToOfficer },
                { label: lang === 'en' ? 'School / Office' : 'विद्यालय / कार्यालय', val: appSchool, set: setAppSchool },
                { label: lang === 'en' ? 'Applicant Name' : 'प्रार्थी का नाम', val: empName, set: setEmpName },
                { label: 'Employee ID', val: empId, set: setEmpId },
                { label: lang === 'en' ? 'Designation' : 'पदनाम', val: empPost, set: setEmpPost },
              ].map((f) => (
                <label key={f.label} className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{f.label}</span>
                  <input
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              ))}
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">From</span>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">To</span>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'en' ? 'Application Body' : 'प्रार्थना-पत्र विवरण'}
              </span>
              <textarea
                rows={4}
                value={customBody}
                onChange={(e) => setCustomBody(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          {/* Live Letter Preview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 font-serif text-xs leading-relaxed text-slate-800 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            <p className="font-bold">{toOfficer},</p>
            <p className="mb-3">{appSchool}</p>
            <p className="mb-3 font-bold underline">
              {lang === 'en' ? 'Subject:' : 'विषय:'} {APPLICATION_SUBJECTS[templateKey][lang]}
            </p>
            <p className="mb-3">{lang === 'en' ? 'Respected Sir / Madam,' : 'महोदय / महोदया,'}</p>
            <p className="mb-4 whitespace-pre-line">{customBody}</p>
            <p className="mb-6 font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
              {lang === 'en' ? 'Duration:' : 'अवधि:'} {fromDate} — {toDate}
            </p>
            <div className="border-t border-slate-200 pt-4 text-right dark:border-slate-700">
              <p className="font-bold">{empName || '____________________'}</p>
              <p>{empPost}</p>
              {empId && <p className="font-mono-tabular text-[11px]">Emp ID: {empId}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
