import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Calculator, FileDown, Printer } from 'lucide-react';
import { formatDateLocalized, UI_COPY } from '../data/i18n';
import { getSubdomainById } from '../data/subdomains';
import type { CalculatorId, CircularItem, GuideItem, Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { getCalculatorHref, getSubdomainHref, isPlainLeftClick } from '../utils/routes';

export type PageDocumentItem =
  | { type: 'circular'; item: CircularItem }
  | { type: 'guide'; item: GuideItem };

interface DocumentReaderPageProps {
  documentItem: PageDocumentItem;
  lang: Language;
  onNavigatePath: (href: string) => void;
  onOpenCalculator: (id: CalculatorId) => void;
}

export function DocumentReaderPage({
  documentItem,
  lang,
  onNavigatePath,
  onOpenCalculator,
}: DocumentReaderPageProps) {
  const copy = UI_COPY[lang];
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setCheckedItems({});
  }, [documentItem.item.id]);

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
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-6 sm:px-7 sm:pt-8 lg:px-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
        <a
          href="/"
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onNavigatePath('/');
            }
          }}
          className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.backToMainHub}
        </a>
        <span aria-hidden="true">/</span>
        <a
          href={getSubdomainHref(desk.id)}
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onNavigatePath(getSubdomainHref(desk.id));
            }
          }}
          className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
        >
          {desk.navLabel[lang]}
        </a>
        <span aria-hidden="true">/</span>
        <span className="truncate font-semibold text-[var(--text-primary)]">
          {isCircular ? documentItem.item.orderNo : documentItem.item.title[lang]}
        </span>
      </nav>

      {/* Banner */}
      <header className="desk-banner flex flex-col justify-between gap-4 rounded-2xl px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:px-7 sm:py-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-200">
            <span className="font-semibold">
              {isCircular ? copy.circularReaderKicker : copy.guideReaderKicker}
            </span>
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
          <h1 className="mt-1.5 text-lg font-bold leading-snug tracking-tight text-[var(--banner-title)] sm:text-2xl">
            {documentItem.item.title[lang]}
          </h1>
          {isCircular && (
            <p className="mt-1 text-xs text-[var(--banner-subtitle)]">
              {documentItem.item.department[lang]}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrintSheet}
            title="Print / Hindi PDF"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'hi' ? 'प्रिंट' : 'Print'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--banner-title)] px-4 text-xs font-bold text-slate-950 hover:opacity-90"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>PDF</span>
          </button>
        </div>
      </header>

      {/* Editorial Body */}
      <article className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-8">
        <div className="w-full">
          <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {documentItem.item.summary[lang]}
          </p>

          {isCircular ? (
            <section className="mt-6 border-t border-[var(--border-subtle)] pt-6">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {copy.keyHighlightsHeading}
              </h2>
              <ol className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                {documentItem.item.keyPoints[lang].map((point, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span className="pt-1 font-mono-tabular text-xs font-bold text-[var(--accent-heritage)]">
                      0{idx + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : (
            <>
              <section className="mt-6 border-t border-[var(--border-subtle)] pt-6">
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  {copy.stepByStepHeading}
                </h2>
                <div className="mt-4 space-y-5">
                  {documentItem.item.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                    >
                      <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                        {step.heading[lang]}
                      </h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                        {step.detail[lang]}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-6 border-t border-[var(--border-subtle)] pt-6">
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  {copy.checklistHeading}
                </h2>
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

          {/* Action Bar */}
          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
            {documentItem.item.relatedToolId && (
              <a
                href={getCalculatorHref(documentItem.item.relatedToolId)}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    onOpenCalculator(documentItem.item.relatedToolId!);
                  }
                }}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-primary-hover)] dark:text-slate-950"
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>{copy.launchPairedTool}</span>
              </a>
            )}
            {documentItem.item.officialPortalUrl && (
              <a
                href={documentItem.item.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <span>{documentItem.item.officialPortalName?.[lang] ?? copy.visitOfficialPortal}</span>
                <ArrowUpRight className="h-4 w-4 text-[var(--accent-heritage)]" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
