import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import type { Language } from '../../types/portal';

export interface MultiSelectOption {
  value: string;
  label: string;
  meta?: string;
}

interface MultiSelectDropdownProps {
  options: MultiSelectOption[];
  selected: string[];
  onChange: (nextSelected: string[]) => void;
  placeholder: string;
  ariaLabel: string;
  lang: Language;
  /** Render options in a compact grid (ideal for Class I–XII chips) vs vertical list */
  columns?: 1 | 2 | 3;
}

/**
 * Accessible multi-select dropdown supporting checkbox selection of multiple items,
 * Select All / Clear controls, keyboard Escape close, and outside-click dismissal.
 */
export function MultiSelectDropdown({
  options,
  selected,
  onChange,
  placeholder,
  ariaLabel,
  lang,
  columns = 1,
}: MultiSelectDropdownProps) {
  const isHi = lang === 'hi';
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const toggleValue = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((item) => item !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const handleSelectAll = () => {
    onChange(options.map((opt) => opt.value));
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const selectedLabels = options
    .filter((o) => selected.includes(o.value))
    .map((o) => o.label);

  // Include any custom/legacy selected values that may not be in options
  const extraSelected = selected.filter((v) => !options.some((o) => o.value === v));
  const allDisplayLabels = [...selectedLabels, ...extraSelected];

  const triggerText =
    allDisplayLabels.length === 0
      ? placeholder
      : allDisplayLabels.length <= 4
        ? allDisplayLabels.join(', ')
        : `${allDisplayLabels.slice(0, 3).join(', ')} +${allDisplayLabels.length - 3}`;

  const gridClass =
    columns === 3
      ? 'grid grid-cols-2 gap-1 sm:grid-cols-3'
      : columns === 2
        ? 'grid grid-cols-2 gap-1'
        : 'flex flex-col gap-0.5';

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-primary)] ${
          open
            ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
        }`}
      >
        <span
          className={`truncate ${
            allDisplayLabels.length === 0
              ? 'font-normal text-[var(--text-muted)]'
              : 'font-semibold text-[var(--text-primary)]'
          }`}
        >
          {triggerText}
        </span>

        <span className="flex shrink-0 items-center gap-1.5">
          {allDisplayLabels.length > 0 && (
            <span className="font-mono-tabular text-[11px] font-bold text-[var(--accent-primary)]">
              ({allDisplayLabels.length})
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-[var(--text-muted)] transition-transform ${
              open ? 'rotate-180 text-[var(--accent-primary)]' : ''
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-multiselectable="true"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-full z-40 mt-1.5 w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-lg"
        >
          {/* Top Select All / Clear Bar */}
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5 text-[11px]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAll}
                className="font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
              >
                {isHi ? 'सभी चुनें' : 'Select All'}
              </button>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <button
                type="button"
                onClick={handleClearAll}
                className="font-medium text-[var(--text-muted)] hover:text-rose-600 dark:hover:text-rose-400 whitespace-nowrap"
              >
                {isHi ? 'साफ़ करें' : 'Clear'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-0.5 rounded-md bg-[var(--accent-primary)] px-2 py-0.5 text-[11px] font-bold text-white dark:text-slate-950"
            >
              {isHi ? 'ठीक है' : 'Done'}
            </button>
          </div>

          {/* Checkbox Options */}
          <div className={`max-h-52 overflow-y-auto pr-0.5 ${gridClass}`}>
            {options.map((opt) => {
              const isChecked = selected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isChecked}
                  onClick={() => toggleValue(opt.value)}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                    isChecked
                      ? 'bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      isChecked
                        ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-slate-950'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span className="truncate">{opt.label}</span>
                  {opt.meta && (
                    <span className="ml-auto shrink-0 font-mono-tabular text-[10px] text-[var(--text-muted)]">
                      {opt.meta}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Removable Selection Summary */}
          {allDisplayLabels.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-[var(--border-subtle)] pt-1.5">
              {selected.map((val) => {
                const match = options.find((o) => o.value === val);
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => toggleValue(val)}
                    title={isHi ? 'हटाएँ' : 'Remove'}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    <span>{match ? match.label : val}</span>
                    <X className="h-2.5 w-2.5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
