import type { ReactNode } from 'react';
import { ArrowLeft, Database, ExternalLink, FileSpreadsheet, Printer } from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import type { ImportedEmployee, Language, WorkspaceToolId } from '../../types/portal';
import { getOfficialFormEntry } from '../../utils/officialFormPrint';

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
  const { employees, loadSampleData } = useSchoolData();

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Top Header Bar */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
          {entry && (
            <a
              href={entry.referencePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'मूल सरकारी PDF देखें' : 'Original Govt PDF'}</span>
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
            <span>{isHi ? 'आधिकारिक प्रारूप प्रिंट / PDF' : 'Print / Save Official PDF'}</span>
          </button>
        </div>
      </div>

      {/* Optional Local Data Hub Auto-Fill Bar */}
      {(onPickEmployee || onImportAllEmployees) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Database className="h-4 w-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            <span>
              {employees.length > 0
                ? isHi
                  ? `लोकल डेटा हब से ${employees.length} कार्मिक उपलब्ध — एक क्लिक में प्रपत्र भरें:`
                  : `${employees.length} staff records ready in Local Data Hub — auto-fill in 1 click:`
                : isHi
                  ? 'त्वरित परीक्षण हेतु डेमो स्टाफ़ डेटा लोड करें या लोकल डेटा हब में Excel इम्पोर्ट करें।'
                  : 'Load sample Rajasthan staff or import your school Excel in Local Data Hub for 1-click fill.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {employees.length === 0 ? (
              <button
                type="button"
                onClick={loadSampleData}
                className="inline-flex h-8 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
              >
                {isHi ? 'डेमो स्टाफ़ लोड करें' : 'Load Sample Staff'}
              </button>
            ) : (
              <>
                {onPickEmployee && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const found = employees.find((x) => x.id === e.target.value);
                      if (found) onPickEmployee(found);
                    }}
                    aria-label="Pick employee from Local Data Hub"
                    className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
                  >
                    <option value="">
                      {isHi ? '— कार्मिक चुनें (Auto-Fill) —' : '— Select Employee (Auto-Fill) —'}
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
                    onClick={() => onImportAllEmployees(employees)}
                    className="inline-flex h-8 items-center rounded-lg bg-[var(--accent-primary)]/12 px-3 text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/20 whitespace-nowrap"
                  >
                    {isHi ? `सभी ${employees.length} कार्मिक जोड़ें` : `Import All ${employees.length} Staff`}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
