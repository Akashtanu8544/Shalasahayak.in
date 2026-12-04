import { useEffect, useState } from 'react';
import { ArrowUpRight, Calculator, FileDown, Printer, X } from 'lucide-react';
import { formatDateLocalized, UI_COPY } from '../data/i18n';
import { getSubdomainById } from '../data/subdomains';
import type { CalculatorId, CircularItem, GuideItem, Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

export type ActiveDocument =
  | { type: 'circular'; item: CircularItem }
  | { type: 'guide'; item: GuideItem }
  | null;

interface DocumentReaderDrawerProps {
  documentItem: ActiveDocument;
  lang: Language;
  onClose: () => void;
  onOpenCalculator: (id: CalculatorId) => void;
}

export function DocumentReaderDrawer({
  documentItem,
  lang,
  onClose,
  onOpenCalculator,
}: DocumentReaderDrawerProps) {
  const copy = UI_COPY[lang];
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setCheckedItems({});
  }, [documentItem]);

  useEffect(() => {
    if (!documentItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [documentItem, onClose]);

  if (!documentItem) return null;

  const isCircular = documentItem.type === 'circular';
  const desk = getSubdomainById(documentItem.item.subdomainId);

  const toggleCheck = (index: number) => {
    setCheckedItems((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const buildDocPdf = () => {
    if (documentItem.type === 'circular') {
      const c = documentItem.item;
      return {
        title: c.title.en,
        subtitle: `${c.department.en} | Order: ${c.orderNo} | Date: ${c.dateISO}`,
        columns: ['No.', 'Key Action Point'],
        rows: c.keyPoints.en.map((pt, idx) => [`0${idx + 1}`, pt]),
        notes: [c.summary.en],
        fileName: `${c.id}.pdf`,
      };
    }
    const g = documentItem.item;
    return {
      title: g.title.en,
      subtitle: `Updated: ${g.updatedISO} | Read Time: ${g.readMinutes} min`,
      columns: ['Step', 'Details'],
      rows: [
        ...g.steps.map((s) => [s.heading.en, s.detail.en]),
        ...g.checklist.en.map((c, idx) => [`Check #${idx + 1}`, c]),
      ],
      notes: [g.summary.en],
      fileName: `${g.slug}.pdf`,
    };
  };

  const handleExportPdf = () => {
    exportTablePdf({
      ...buildDocPdf(),
      signatures: [],
      orientation: 'portrait',
    });
  };

  const handlePrintSheet = () => {
    if (documentItem.type === 'circular') {
      const c = documentItem.item;
      printBilingualPdfSheet({
        title: c.title[lang],
        subtitle: `${c.department[lang]} · ${c.orderNo}`,
        columns: [lang === 'hi' ? 'क्र.' : 'No.', lang === 'hi' ? 'मुख्य कार्यवाही बिंदु' : 'Key Action Point'],
        rows: c.keyPoints[lang].map((pt, idx) => [`0${idx + 1}`, pt]),
        notes: [c.summary[lang]],
      });
    } else {
      const g = documentItem.item;
      printBilingualPdfSheet({
        title: g.title[lang],
        subtitle: `${copy.updatedLabel}: ${formatDateLocalized(g.updatedISO, lang)}`,
        columns: [lang === 'hi' ? 'चरण' : 'Step', lang === 'hi' ? 'विवरण' : 'Detail'],
        rows: g.steps.map((s) => [s.heading[lang], s.detail[lang]]),
        notes: g.checklist[lang],
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-drawer-heading"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl">
        {/* Reader Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold text-[var(--accent-heritage)]">
              {isCircular ? copy.circularReaderKicker : copy.guideReaderKicker}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
              <span>{desk.navLabel[lang]}</span>
              <span aria-hidden="true">·</span>
              {isCircular ? (
                <>
                  <span className="font-mono-tabular">{documentItem.item.orderNo}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={documentItem.item.dateISO} className="font-mono-tabular">
                    {formatDateLocalized(documentItem.item.dateISO, lang)}
                  </time>
                </>
              ) : (
                <>
                  <span className="tabular-nums">
                    {documentItem.item.readMinutes} {copy.minReadUnit}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {copy.updatedLabel} {formatDateLocalized(documentItem.item.updatedISO, lang)}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Optimal 65-75ch Editorial Reading Column */}
        <article className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          <div className="max-w-prose">
            <h2
              id="reader-drawer-heading"
              className="text-xl font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-2xl"
            >
              {documentItem.item.title[lang]}
            </h2>

            {isCircular && (
              <p className="mt-2 text-xs font-medium text-[var(--text-muted)]">
                {documentItem.item.department[lang]}
              </p>
            )}

            <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {documentItem.item.summary[lang]}
            </p>

            {isCircular ? (
              <section className="mt-7 border-t border-[var(--border-subtle)] pt-6">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {copy.keyHighlightsHeading}
                </h3>
                <ol className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {documentItem.item.keyPoints[lang].map((point, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-heritage)] pt-1">
                        0{idx + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : (
              <>
                <section className="mt-7 border-t border-[var(--border-subtle)] pt-6">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {copy.stepByStepHeading}
                  </h3>
                  <div className="mt-4 space-y-5">
                    {documentItem.item.steps.map((step, idx) => (
                      <div key={idx}>
                        <h4 className="text-[15px] font-semibold text-[var(--text-primary)]">
                          {step.heading[lang]}
                        </h4>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                          {step.detail[lang]}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="mt-7 border-t border-[var(--border-subtle)] pt-6">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {copy.checklistHeading}
                  </h3>
                  <ul className="mt-3.5 space-y-2.5">
                    {documentItem.item.checklist[lang].map((checkItem, idx) => (
                      <li key={idx}>
                        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                          <input
                            type="checkbox"
                            checked={Boolean(checkedItems[idx])}
                            onChange={() => toggleCheck(idx)}
                            className="mt-1 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent-primary)]"
                          />
                          <span className={checkedItems[idx] ? 'line-through opacity-65' : ''}>
                            {checkItem}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            )}
          </div>
        </article>

        {/* Paired Tool, PDF Export & Official Portal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2">
            {documentItem.item.relatedToolId && (
              <button
                type="button"
                onClick={() => {
                  const toolId = documentItem.item.relatedToolId;
                  onClose();
                  if (toolId) onOpenCalculator(toolId);
                }}
                title={copy.launchPairedTool}
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] dark:text-slate-950"
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{copy.launchPairedTool}</span>
              </button>
            )}
            {documentItem.item.officialPortalUrl && (
              <a
                href={documentItem.item.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={documentItem.item.officialPortalName?.[lang] ?? copy.visitOfficialPortal}
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              >
                <ArrowUpRight className="h-4 w-4 text-[var(--accent-heritage)]" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintSheet}
              title="Print / Hindi PDF"
              aria-label="Print Guide or Circular"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] dark:text-slate-950"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
