import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Pin,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import { useUserPrefs } from '../../context/UserPrefsContext';
import type { ImportedEmployee, Language, WorkspaceToolId } from '../../types/portal';
import { getOfficialFormEntry } from '../../utils/officialFormPrint';
import { StepWizardBar, StepWizardNavFooter, type WizardStepItem } from '../ui/StepWizard';

interface OfficialFormShellProps {
  formId: WorkspaceToolId;
  lang: Language;
  onBack: () => void;
  onPrint: () => void;
  onExportXlsx?: () => void;
  onPickEmployee?: (emp: ImportedEmployee) => void;
  onImportAllEmployees?: (list: ImportedEmployee[]) => void;
  extraActions?: ReactNode;
  children: ReactNode;
}

const FORM_STEPS: WizardStepItem[] = [
  {
    id: 'load',
    label: { hi: 'कार्मिक व संदर्भ लोड करें', en: 'Load Staff & Reference' },
    shortLabel: { hi: 'कार्मिक / संदर्भ', en: 'Load Staff' },
  },
  {
    id: 'fill',
    label: { hi: 'प्रपत्र विवरण भरें', en: 'Fill Form Details' },
    shortLabel: { hi: 'विवरण भरें', en: 'Fill Form' },
  },
  {
    id: 'preview',
    label: { hi: 'सत्यापन एवं प्रिंट / PDF', en: 'Preview & Print / PDF' },
    shortLabel: { hi: 'प्रीव्यू / प्रिंट', en: 'Preview & Export' },
  },
];

export function OfficialFormShell({
  formId,
  lang,
  onBack,
  onPrint,
  onExportXlsx,
  onPickEmployee,
  onImportAllEmployees,
  extraActions,
  children,
}: OfficialFormShellProps) {
  const isHi = lang === 'hi';
  const entry = getOfficialFormEntry(formId);
  const { employees, schoolProfile, loadSampleData } = useSchoolData();
  const { isPinned, togglePin } = useUserPrefs();
  const toolKey = `ws:${formId}`;
  const pinned = isPinned(toolKey);

  const [step, setStep] = useState(0);
  const [loadedLabel, setLoadedLabel] = useState<string>('');

  useEffect(() => {
    setStep(0);
    setLoadedLabel('');
  }, [formId]);

  const goToStep = (next: number) => {
    const clamped = Math.max(0, Math.min(FORM_STEPS.length - 1, next));
    setStep(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Top Header Bar */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="mt-0.5 inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'वापस' : 'Back'}</span>
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {entry ? entry.title[lang] : formId}
            </h1>
            {entry && (
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {entry.statutoryRef}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => togglePin(toolKey)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
              pinned
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{pinned ? (isHi ? 'पिन किया गया' : 'Pinned') : isHi ? 'पिन करें' : 'Pin'}</span>
          </button>
          {entry && (
            <a
              href={entry.referencePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'मूल सरकारी PDF' : 'Original PDF'}</span>
            </a>
          )}
          {onExportXlsx && (
            <button
              type="button"
              onClick={onExportXlsx}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'Excel (.xlsx)' : 'Export XLSX'}</span>
            </button>
          )}
          {extraActions}
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
          </button>
        </div>
      </div>

      {/* Unified Step-by-Step Progress Bar */}
      <div className="mb-5">
        <StepWizardBar
          steps={FORM_STEPS}
          currentStep={step}
          onStepChange={goToStep}
          lang={lang}
        />
      </div>

      {/* STEP 1: Load Staff / School Settings & Official Reference */}
      {step === 0 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Auto-fill from Local Data Hub */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]">
                  <Database className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    {isHi ? 'चरण 1: स्कूल सेटिंग्स / कार्मिक लोड करें' : 'Step 1: Load School & Staff Data'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isHi
                      ? 'कार्मिक चुनते ही प्रपत्र के मुख्य विवरण स्वतः भर जाएँगे।'
                      : 'Select an employee or load sample staff to auto-fill form fields.'}
                  </p>
                </div>
              </div>

              {(onPickEmployee || onImportAllEmployees) ? (
                <div className="mt-4 space-y-3">
                  {employees.length === 0 ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={loadSampleData}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
                      >
                        <Database className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isHi ? 'डेमो स्टाफ़ लोड करें' : 'Load Sample Staff'}</span>
                      </button>
                      <span className="text-xs text-[var(--text-muted)]">
                        {isHi ? 'या सीधे चरण 2 में मैनुअल भरें' : 'or proceed to Step 2 for manual entry'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      {onPickEmployee && (
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            const found = employees.find((x) => x.id === e.target.value);
                            if (found) {
                              onPickEmployee(found);
                              setLoadedLabel(`${found.name}${found.post ? ` (${found.post})` : ''}`);
                            }
                          }}
                          aria-label="Pick employee from Local Data Hub"
                          className="h-10 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
                        >
                          <option value="">
                            {isHi
                              ? `— ${employees.length} कार्मिकों में से चुनें (Auto-Fill) —`
                              : `— Select from ${employees.length} Staff (Auto-Fill) —`}
                          </option>
                          {employees.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.name} ({emp.post || emp.payLevel})
                            </option>
                          ))}
                        </select>
                      )}
                      {onImportAllEmployees && (
                        <button
                          type="button"
                          onClick={() => {
                            onImportAllEmployees(employees);
                            setLoadedLabel(
                              isHi
                                ? `सभी ${employees.length} कार्मिक लोड किए गए`
                                : `All ${employees.length} staff records loaded`
                            );
                          }}
                          className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--accent-primary)]/12 px-4 text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/20 whitespace-nowrap"
                        >
                          {isHi ? `सभी ${employees.length} कार्मिक जोड़ें` : `Import All ${employees.length} Staff`}
                        </button>
                      )}
                    </div>
                  )}

                  {loadedLabel && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isHi ? `लोड हुआ: ${loadedLabel}` : `Loaded: ${loadedLabel}`}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3 text-xs text-[var(--text-secondary)]">
                  <p className="font-semibold text-[var(--text-primary)]">
                    {schoolProfile.schoolName || (isHi ? 'विद्यालय प्रोफ़ाइल तैयार' : 'School Profile Ready')}
                  </p>
                  <p className="mt-1">
                    {isHi
                      ? 'यह प्रपत्र सीधे चरण 2 में भरने के लिए तैयार है।'
                      : 'This official format is ready to fill in Step 2.'}
                  </p>
                </div>
              )}
            </div>

            {/* Official Reference Verification Box */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/12 text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    {isHi ? 'विभागीय प्रारूप एवं नियम संदर्भ' : 'Official Format & Rule Reference'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {entry?.statutoryRef || (isHi ? 'राजस्थान राजकीय विद्यालय मानक प्रारूप' : 'Rajasthan Govt. Official Format')}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-[var(--text-secondary)]">
                <p>
                  {isHi
                    ? 'यह टूल 100% ब्राउज़र में काम करता है। डेटा आपके डिवाइस पर ही सुरक्षित रहता है और सीधे A4 प्रिंट/PDF प्रारूप में निकलता है।'
                    : 'Runs 100% locally in your browser. Data stays on your device and outputs clean A4 Print / PDF.'}
                </p>
                {entry && (
                  <a
                    href={entry.referencePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isHi ? 'मूल सरकारी PDF नमूना देखें' : 'View Original Govt PDF Sample'}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={FORM_STEPS.length}
            onPrev={() => goToStep(step - 1)}
            onNext={() => goToStep(1)}
            lang={lang}
            nextLabel={isHi ? 'चरण 2: प्रपत्र भरें' : 'Step 2: Fill Form'}
          />
        </section>
      )}

      {/* STEP 2: Fill Official Form Fields */}
      {step === 1 && (
        <div>
          {/* Compact quick-fill strip stays accessible inside Step 2 too */}
          {(onPickEmployee || onImportAllEmployees) && employees.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <Database className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                {isHi ? 'त्वरित कार्मिक बदलें:' : 'Quick switch staff:'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {onPickEmployee && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const found = employees.find((x) => x.id === e.target.value);
                      if (found) onPickEmployee(found);
                    }}
                    aria-label="Quick switch employee"
                    className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
                  >
                    <option value="">{isHi ? '— कार्मिक चुनें —' : '— Pick Staff —'}</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.post || emp.payLevel})
                      </option>
                    ))}
                  </select>
                )}
                {onImportAllEmployees && (
                  <button
                    type="button"
                    onClick={() => onImportAllEmployees(employees)}
                    className="inline-flex h-8 items-center rounded-lg bg-[var(--accent-primary)]/12 px-3 text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/20 whitespace-nowrap"
                  >
                    {isHi ? `सभी ${employees.length} जोड़ें` : `Add All ${employees.length}`}
                  </button>
                )}
              </div>
            </div>
          )}

          {children}

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={FORM_STEPS.length}
            onPrev={() => goToStep(0)}
            onNext={() => goToStep(2)}
            lang={lang}
            nextLabel={isHi ? 'चरण 3: प्रीव्यू एवं प्रिंट' : 'Step 3: Preview & Print'}
          />
        </div>
      )}

      {/* STEP 3: Preview, Verify & Export */}
      {step === 2 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">
                {isHi ? 'आधिकारिक प्रपत्र प्रिंट / PDF हेतु तैयार है' : 'Official Format Ready for Print & PDF'}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {entry ? entry.title[lang] : formId}
                {entry?.statutoryRef ? ` · ${entry.statutoryRef}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPrint}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950 whitespace-nowrap"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>{isHi ? 'आधिकारिक प्रारूप प्रिंट / Save PDF' : 'Print / Save Official PDF'}</span>
              </button>
              {onExportXlsx && (
                <button
                  type="button"
                  onClick={onExportXlsx}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white transition-opacity hover:opacity-90 whitespace-nowrap"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>{isHi ? 'Excel (.xlsx) डाउनलोड' : 'Download Excel (.xlsx)'}</span>
                </button>
              )}
              {extraActions}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                {isHi ? 'प्रिंट पेपर साइज' : 'Paper Layout'}
              </p>
              <p className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
                {isHi ? 'A4 मानक विभागीय मार्जिन' : 'A4 Official Dept. Margins'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                {isHi ? 'हस्ताक्षर व सील ब्लॉक' : 'Signature & Seal Block'}
              </p>
              <p className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
                {isHi ? 'सक्षम अधिकारी / DDO सहित' : 'Included (Head / DDO)'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                {isHi ? 'गोपनीयता' : 'Privacy'}
              </p>
              <p className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
                {isHi ? '100% ऑफ़लाइन (ब्राउज़र में)' : '100% Local in Browser'}
              </p>
            </div>
          </div>

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={FORM_STEPS.length}
            onPrev={() => goToStep(1)}
            onNext={() => goToStep(2)}
            lang={lang}
            prevLabel={isHi ? 'विवरण संपादित करें' : 'Edit Form Details'}
          />
        </section>
      )}
    </div>
  );
}
