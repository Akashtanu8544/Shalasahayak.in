import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, Pin } from 'lucide-react';
import { useUserPrefs } from '../../context/UserPrefsContext';
import type { Language } from '../../types/portal';

export interface WizardStepItem {
  id: string;
  label: { hi: string; en: string };
  shortLabel?: { hi: string; en: string };
  optional?: boolean;
}

interface StepWizardBarProps {
  steps: WizardStepItem[];
  currentStep: number; // 0-indexed
  onStepChange: (index: number) => void;
  lang: Language;
}

/**
 * Unified horizontal step-by-step progress bar shared across all ShalaSahayak tools.
 * Clean single-line indicators with completed checkmarks, active highlight, and optional marker.
 */
export function StepWizardBar({
  steps,
  currentStep,
  onStepChange,
  lang,
}: StepWizardBarProps) {
  const isHi = lang === 'hi';

  return (
    <nav
      aria-label={isHi ? 'टूल चरण नेविगेशन' : 'Tool steps navigation'}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-[var(--tile-shadow)] sm:p-2.5"
    >
      <ol className="no-scrollbar flex items-center gap-1.5 overflow-x-auto sm:grid sm:gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, idx) => {
          const isActive = idx === currentStep;
          const isCompleted = idx < currentStep;
          const displayLabel = step.shortLabel ? step.shortLabel[lang] : step.label[lang];

          return (
            <li key={step.id} className="shrink-0 sm:min-w-0">
              <button
                type="button"
                onClick={() => onStepChange(idx)}
                aria-current={isActive ? 'step' : undefined}
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--accent-primary)] text-white shadow-xs dark:text-slate-950'
                    : isCompleted
                      ? 'bg-emerald-50/90 text-emerald-900 hover:bg-emerald-100/90 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-900/60'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-xs font-bold ${
                    isActive
                      ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
                      : isCompleted
                        ? 'bg-emerald-600 text-white dark:bg-emerald-400 dark:text-slate-950'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                </span>
                <span className="min-w-0 truncate text-xs font-semibold">
                  {displayLabel}
                  {step.optional && (
                    <span
                      className={`ml-1 text-[10px] font-normal ${
                        isActive ? 'opacity-80' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      ({isHi ? 'वैकल्पिक' : 'Optional'})
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface StepWizardNavFooterProps {
  currentStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  lang: Language;
  nextLabel?: string;
  prevLabel?: string;
  extraRight?: ReactNode;
}

/**
 * Consistent Previous / Next / Preview step navigation bar at the bottom of every step panel.
 */
export function StepWizardNavFooter({
  currentStep,
  totalSteps,
  onPrev,
  onNext,
  lang,
  nextLabel,
  prevLabel,
  extraRight,
}: StepWizardNavFooterProps) {
  const isHi = lang === 'hi';
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;
  const isBeforeLast = currentStep === totalSteps - 2;

  const resolvedNext =
    nextLabel ??
    (isBeforeLast
      ? isHi
        ? 'प्रीव्यू देखें'
        : 'View Preview'
      : isHi
        ? 'अगला चरण'
        : 'Next Step');

  const resolvedPrev = prevLabel ?? (isHi ? 'पिछला चरण' : 'Previous');

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
      <button
        type="button"
        disabled={isFirst}
        onClick={onPrev}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{resolvedPrev}</span>
      </button>

      <span className="font-mono-tabular text-xs font-medium text-[var(--text-muted)]">
        {isHi
          ? `चरण ${currentStep + 1} / ${totalSteps}`
          : `Step ${currentStep + 1} of ${totalSteps}`}
      </span>

      <div className="flex flex-wrap items-center gap-2">
        {extraRight}
        {!isLast && (
          <button
            type="button"
            onClick={onNext}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white whitespace-nowrap transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            <span>{resolvedNext}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

interface UniformToolPatternBarProps {
  toolKey: string;
  lang: Language;
  steps?: WizardStepItem[];
  activeStepIndex?: number;
  onStepClick?: (idx: number) => void;
}

const DEFAULT_GENERIC_STEPS: WizardStepItem[] = [
  { id: 'setup', label: { hi: '1. डेटा लोड / विवरण भरें', en: '1. Load / Fill Details' } },
  { id: 'configure', label: { hi: '2. विकल्प व गणना जाँचें', en: '2. Review & Configure' } },
  { id: 'preview', label: { hi: '3. प्रीव्यू एवं प्रिंट / PDF', en: '3. Preview & Export' } },
];

/**
 * Compact consistent Step-by-Step + Pin-Favourite header ribbon used across tools
 * that render all sections inline, giving every single tool on ShalaSahayak a unified workflow.
 */
export function UniformToolPatternBar({
  toolKey,
  lang,
  steps = DEFAULT_GENERIC_STEPS,
  activeStepIndex = 0,
  onStepClick,
}: UniformToolPatternBarProps) {
  const isHi = lang === 'hi';
  const { isPinned, togglePin } = useUserPrefs();
  const pinned = isPinned(toolKey);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-4 sm:px-7 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-[var(--tile-shadow)]">
        <ol className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto">
          {steps.map((step, idx) => {
            const isActive = idx === activeStepIndex;
            const isDone = idx < activeStepIndex;
            return (
              <li key={step.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onStepClick?.(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : isDone
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{step.label[lang]}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={() => togglePin(toolKey)}
          aria-label={pinned ? (isHi ? 'पसंदीदा से हटाएँ' : 'Unpin tool') : isHi ? 'पसंदीदा में पिन करें' : 'Pin tool'}
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
            pinned
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
          }`}
        >
          <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
          <span>{pinned ? (isHi ? 'पिन किया गया' : 'Pinned') : isHi ? 'पिन करें' : 'Pin'}</span>
        </button>
      </div>
    </div>
  );
}
