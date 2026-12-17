import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  DatabaseBackup,
  Download,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { Language } from '../types/portal';
import {
  AUTOSAVE_PING_EVENT,
  DATA_RESTORED_EVENT,
  exportAllWebsiteData,
  getMasterStorageStats,
  importAllWebsiteData,
  type MasterStorageStats,
} from '../utils/masterBackup';

interface MasterBackupModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export function MasterBackupModal({ open, lang, onClose }: MasterBackupModalProps) {
  const isHi = lang === 'hi';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stats, setStats] = useState<MasterStorageStats>(() => getMasterStorageStats());
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setStats(getMasterStorageStats());
    setNotice(null);

    const refresh = () => setStats(getMasterStorageStats());
    window.addEventListener(AUTOSAVE_PING_EVENT, refresh);
    window.addEventListener(DATA_RESTORED_EVENT, refresh);
    return () => {
      window.removeEventListener(AUTOSAVE_PING_EVENT, refresh);
      window.removeEventListener(DATA_RESTORED_EVENT, refresh);
    };
  }, [open]);

  if (!open) return null;

  const handleExportMaster = () => {
    const payload = exportAllWebsiteData();
    setStats(getMasterStorageStats());
    setNotice({
      kind: 'ok',
      text: isHi
        ? `मास्टर बैकअप फ़ाइल डाउनलोड हो गई (${payload.recordSummary.totalKeys} डेटा रिकॉर्ड शामिल)।`
        : `Master backup downloaded (${payload.recordSummary.totalKeys} stored items exported).`,
    });
  };

  const handleImportMaster = async (file: File | undefined) => {
    if (!file) return;
    try {
      const result = await importAllWebsiteData(file);
      setStats(getMasterStorageStats());
      setNotice({
        kind: 'ok',
        text: isHi
          ? `मास्टर डेटा सफलतापूर्वक पुनर्स्थापित हो गया (${result.importedKeys} रिकॉर्ड, ${result.employees} कार्मिक, ${result.students} छात्र)।`
          : `Master data restored successfully (${result.importedKeys} records, ${result.employees} staff, ${result.students} students).`,
      });
    } catch {
      setNotice({
        kind: 'err',
        text: isHi
          ? 'अमान्य बैकअप फ़ाइल। कृपया सही ShalaSahayak .json बैकअप फ़ाइल चुनें।'
          : 'Invalid backup file. Please choose a valid ShalaSahayak .json backup file.',
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="master-backup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-[var(--text-primary)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
              <DatabaseBackup className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="master-backup-modal-title" className="text-sm font-bold text-[var(--text-primary)]">
                {isHi
                  ? 'ऑटो-सेव व मास्टर डेटा बैकअप'
                  : 'Auto-Save & Master Data Backup'}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {isHi
                  ? 'संपूर्ण वेबसाइट का डेटा एक क्लिक में एक्सपोर्ट / इम्पोर्ट करें'
                  : 'Export or restore all website data in one click'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Auto-Save Confirmation */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/35 dark:text-emerald-100">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="font-bold">
              {isHi
                ? 'ऑटो-सेव सक्रिय है — कोई भी कार्य रीसेट नहीं होगा'
                : 'Auto-Save Active — Zero Work Reset'}
            </p>
            <p className="mt-0.5 text-[11px] opacity-85">
              {isHi
                ? 'स्टाफ़/छात्र डेटा, कार्य प्रभारी, समय-सारणी, डीडीओ बजट, फॉर्म व कैलकुलेटर आपके ब्राउज़र में स्वतः सुरक्षित रहते हैं।'
                : 'School data, Staff, Work Incharge, Timetable, DDO Budget, Forms & Calculator entries stay saved automatically in your browser.'}
            </p>
          </div>
        </div>

        {/* Stored Counts Grid */}
        <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-2">
            <p className="font-mono-tabular text-base font-extrabold text-[var(--text-primary)]">
              {stats.employees}
            </p>
            <p className="text-[10.5px] font-medium text-[var(--text-muted)]">
              {isHi ? 'कार्मिक' : 'Staff'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-2">
            <p className="font-mono-tabular text-base font-extrabold text-[var(--text-primary)]">
              {stats.students}
            </p>
            <p className="text-[10.5px] font-medium text-[var(--text-muted)]">
              {isHi ? 'विद्यार्थी' : 'Students'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-2">
            <p className="font-mono-tabular text-base font-extrabold text-[var(--text-primary)]">
              {stats.totalKeys}
            </p>
            <p className="text-[10.5px] font-medium text-[var(--text-muted)]">
              {isHi ? 'सेव्ड मॉड्यूल' : 'Saved Items'}
            </p>
          </div>
        </div>

        {stats.lastSavedAt && (
          <p className="mt-2 flex items-center justify-center gap-1.5 font-mono-tabular text-[11px] text-[var(--text-muted)]">
            <RefreshCw className="h-3 w-3 text-[var(--accent-primary)]" />
            <span>
              {isHi ? 'अंतिम ऑटो-सेव:' : 'Last auto-saved:'}{' '}
              {new Date(stats.lastSavedAt).toLocaleString('en-IN')}
            </span>
          </p>
        )}

        {notice && (
          <div
            role="status"
            className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
              notice.kind === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
            }`}
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
        )}

        {/* Export / Import Master Data Action Buttons */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleExportMaster}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>{isHi ? 'मास्टर डेटा एक्सपोर्ट' : 'Export Master Data'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              void handleImportMaster(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Upload className="h-4 w-4 shrink-0" />
            <span>{isHi ? 'मास्टर डेटा इम्पोर्ट' : 'Import Master Data'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
