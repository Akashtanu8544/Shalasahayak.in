import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  FileDown,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { formatDateLocalized, UI_COPY } from '../data/i18n';
import { getSubdomainById } from '../data/subdomains';
import type { CalculatorId, CircularItem, GuideItem, Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { getCalculatorHref, getSubdomainHref, getWorkspaceHref, isPlainLeftClick } from '../utils/routes';

export type PageDocumentItem =
  | { type: 'circular'; item: CircularItem }
  | { type: 'guide'; item: GuideItem };

interface DocumentReaderPageProps {
  documentItem?: PageDocumentItem;
  circularId?: string;
  guideSlug?: string;
  lang: Language;
  onNavigatePath: (href: string) => void;
  onOpenCalculator: (id: CalculatorId) => void;
}

export function DocumentReaderPage({
  documentItem: providedDocumentItem,
  circularId,
  guideSlug,
  lang,
  onNavigatePath,
  onOpenCalculator,
}: DocumentReaderPageProps) {
  const documentItem: PageDocumentItem =
    providedDocumentItem ??
    (circularId
      ? {
          type: 'circular',
          item: CIRCULARS.find((c) => c.id === circularId) ?? CIRCULARS[0],
        }
      : {
          type: 'guide',
          item:
            GUIDES.find((g) => g.slug === guideSlug || g.id === guideSlug) ??
            GUIDES[0],
        });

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
    const sectionRows = (g.sections ?? []).map((sec) => [
      sec.heading.en,
      [...sec.paragraphs.en, ...(sec.bullets?.en ?? [])].join(' '),
    ]);
    return {
      title: g.title.en,
      subtitle: `${g.statutoryRef?.en ? `${g.statutoryRef.en} | ` : ''}Updated: ${g.updatedISO} | Read Time: ${g.readMinutes} min`,
      columns: ['Section / Step', 'Details'],
      rows: [
        ...sectionRows,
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
      const sectionRows = (g.sections ?? []).map((sec) => [
        sec.heading[lang],
        sec.paragraphs[lang].join(' '),
      ]);
      printBilingualPdfSheet({
        title: g.title[lang],
        subtitle: `${g.statutoryRef?.[lang] ? `${g.statutoryRef[lang]} · ` : ''}${copy.updatedLabel}: ${formatDateLocalized(g.updatedISO, lang)}`,
        columns: [lang === 'hi' ? 'खंड / चरण' : 'Section / Step', lang === 'hi' ? 'विवरण' : 'Detail'],
        rows: [
          ...sectionRows,
          ...g.steps.map((s) => [s.heading[lang], s.detail[lang]]),
        ],
        notes: g.checklist[lang],
      });
    }
  };

  const guideItem = documentItem.type === 'guide' ? documentItem.item : null;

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
        {!isCircular && (
          <>
            <a
              href="/blogs"
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath('/blogs');
                }
              }}
              className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
            >
              {lang === 'hi' ? 'ब्लॉग एवं गाइड' : 'Blogs & Guides'}
            </a>
            <span aria-hidden="true">/</span>
          </>
        )}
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
      <header className="welcome-pastel-card flex flex-col justify-between gap-4 rounded-3xl px-5 py-6 sm:flex-row sm:items-center sm:px-8 sm:py-7">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <span>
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
          <h1 className="mt-2 text-xl font-extrabold leading-snug tracking-tight text-[var(--text-primary)] sm:text-2xl lg:text-[26px]">
            {documentItem.item.title[lang]}
          </h1>
          {isCircular && (
            <p className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
              {documentItem.item.department[lang]}
            </p>
          )}
          {guideItem?.statutoryRef && (
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              {lang === 'hi' ? 'विभागीय संदर्भ: ' : 'Official Reference: '}
              <span className="font-semibold text-[var(--text-primary)]">{guideItem.statutoryRef[lang]}</span>
            </p>
          )}
          <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <span>{lang === 'hi' ? 'सत्यापित:' : 'Reviewed by'}</span>
            <a
              rel="author"
              href="/about-us#editorial-desk"
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath('/about-us#editorial-desk');
                }
              }}
              className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-white"
            >
              {lang === 'hi' ? 'शाला सहायक संपादकीय टीम' : 'ShalaSahayak Editorial Team'}
            </a>
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrintSheet}
            title="Print / Hindi PDF"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-indigo-200/90 bg-white px-3.5 text-xs font-semibold text-indigo-800 shadow-2xs transition-colors hover:bg-indigo-50 dark:border-indigo-500/35 dark:bg-slate-900 dark:text-indigo-200"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'hi' ? 'प्रिंट' : 'Print'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="nav-pill-active inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white transition-all hover:brightness-105"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>PDF</span>
          </button>
        </div>
      </header>

      {/* Editorial Body */}
      <article className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-8">
        <div className="mx-auto max-w-4xl">
          {/* Editorial Byline / Verification Strip */}
          {!isCircular && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4 text-xs text-[var(--text-muted)]">
              <div className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span className="font-semibold text-[var(--text-primary)]">
                  {lang === 'hi'
                    ? 'शाला सहायक संपादकीय डेस्क • राजस्थान शिक्षा व वित्त नियम संदर्भ'
                    : 'ShalaSahayak Editorial Desk • Verified Rajasthan Rules Handbook'}
                </span>
              </div>
              <span className="font-mono-tabular">
                {lang === 'hi' ? 'अद्यतन:' : 'Reviewed:'} {formatDateLocalized(documentItem.item.updatedISO, lang)}
              </span>
            </div>
          )}

          {/* Lead Summary / Intro Paragraphs */}
          {guideItem?.introParagraphs ? (
            <div className="space-y-4">
              {guideItem.introParagraphs[lang].map((para, idx) => (
                <p key={idx} className="text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
                  {para}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
              {documentItem.item.summary[lang]}
            </p>
          )}

          {/* Jump-to-Section Table of Contents for Deep Guides */}
          {guideItem?.sections && guideItem.sections.length > 0 && (
            <nav
              aria-label={lang === 'hi' ? 'लेख अनुक्रमणिका' : 'Table of contents'}
              className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'hi' ? 'इस गाइड में शामिल विषय' : 'Inside This Guide'}</span>
              </div>
              <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                {guideItem.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
                    >
                      {sec.heading[lang]}
                    </a>
                  </li>
                ))}
                {guideItem.referenceTable && (
                  <li>
                    <a
                      href="#guide-reference-table"
                      className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
                    >
                      {lang === 'hi' ? 'संदर्भ दर / नियम तालिका' : 'Official Reference & Rate Table'}
                    </a>
                  </li>
                )}
                {guideItem.faqs && guideItem.faqs.length > 0 && (
                  <li>
                    <a
                      href="#guide-faqs"
                      className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
                    >
                      {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}
                    </a>
                  </li>
                )}
              </ul>
            </nav>
          )}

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
              {/* Deep Long-Form Editorial Sections */}
              {guideItem?.sections && guideItem.sections.length > 0 && (
                <div className="mt-7 space-y-8 border-t border-[var(--border-subtle)] pt-7">
                  {guideItem.sections.map((sec) => (
                    <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-3.5">
                      <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                        {sec.heading[lang]}
                      </h2>
                      {sec.paragraphs[lang].map((p, pIdx) => (
                        <p key={pIdx} className="text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
                          {p}
                        </p>
                      ))}
                      {sec.bullets && sec.bullets[lang].length > 0 && (
                        <ul className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                          {sec.bullets[lang].map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2.5">
                              <CheckCircle2
                                className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                                aria-hidden="true"
                              />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sec.tip && (
                        <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 text-sm leading-relaxed text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100">
                          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                          <p>
                            <strong className="font-bold">
                              {lang === 'hi' ? 'महत्वपूर्ण सुझाव: ' : 'Practical DDO / Teacher Tip: '}
                            </strong>
                            {sec.tip[lang]}
                          </p>
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              )}

              {/* Statutory Reference Table */}
              {guideItem?.referenceTable && (
                <section
                  id="guide-reference-table"
                  className="mt-8 scroll-mt-24 border-t border-[var(--border-subtle)] pt-7"
                >
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    {guideItem.referenceTable.caption[lang]}
                  </h2>
                  <div className="mt-3.5 overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                    <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                      <thead className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
                        <tr>
                          {guideItem.referenceTable.headers[lang].map((head, hIdx) => (
                            <th
                              key={hIdx}
                              className="border-b border-[var(--border-subtle)] px-3.5 py-2.5 font-bold"
                            >
                              {head}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                        {guideItem.referenceTable.rows[lang].map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={rIdx % 2 === 1 ? 'bg-[var(--bg-canvas)]/50' : ''}
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 leading-snug ${
                                  cIdx === 0 ? 'font-semibold text-[var(--text-primary)]' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Step-by-Step Workflow */}
              <section className="mt-8 border-t border-[var(--border-subtle)] pt-7">
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  {copy.stepByStepHeading}
                </h2>
                <div className="mt-4 space-y-4">
                  {documentItem.item.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                    >
                      <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                        {step.heading[lang]}
                      </h3>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                        {step.detail[lang]}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Interactive Checklist */}
              <section className="mt-8 border-t border-[var(--border-subtle)] pt-7">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    {copy.checklistHeading}
                  </h2>
                </div>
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

              {/* Paired ShalaSahayak Tools Strip */}
              {guideItem?.pairedLinks && guideItem.pairedLinks.length > 0 && (
                <section className="mt-8 border-t border-[var(--border-subtle)] pt-7">
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    {lang === 'hi'
                      ? 'संबंधित शाला सहायक कैलकुलेटर व फॉर्म टूल्स'
                      : 'Paired ShalaSahayak Calculators & Ready Forms'}
                  </h2>
                  <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
                    {guideItem.pairedLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={(e) => {
                          if (isPlainLeftClick(e)) {
                            e.preventDefault();
                            onNavigatePath(link.href);
                          }
                        }}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs font-bold text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
                      >
                        <span className="leading-snug">{link.label[lang]}</span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-primary)] transition-transform group-hover:translate-x-0.5" />
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Visible FAQs */}
              {guideItem?.faqs && guideItem.faqs.length > 0 && (
                <section
                  id="guide-faqs"
                  className="mt-8 scroll-mt-24 border-t border-[var(--border-subtle)] pt-7"
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    <h2 className="text-base font-bold text-[var(--text-primary)]">
                      {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न (FAQs)' : 'Frequently Asked Questions'}
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3.5">
                    {guideItem.faqs.map((faq, fIdx) => (
                      <div
                        key={fIdx}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                      >
                        <h3 className="text-sm font-bold text-[var(--text-primary)]">
                          {faq.question[lang]}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {faq.answer[lang]}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* Action Bar */}
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
            {documentItem.item.relatedToolId && (
              <a
                href={getCalculatorHref(documentItem.item.relatedToolId)}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    onOpenCalculator(documentItem.item.relatedToolId!);
                  }
                }}
                className="nav-pill-active inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold text-white transition-all hover:brightness-105"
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

          {/* Independent Verification Note */}
          {!isCircular && (
            <p className="mt-5 rounded-xl bg-[var(--bg-canvas)] px-4 py-3 text-[11.5px] leading-relaxed text-[var(--text-muted)]">
              {lang === 'hi'
                ? 'नोट: यह गाइड राजस्थान शिक्षा एवं वित्त विभाग के प्रकाशित नियमों के आधार पर शिक्षकों व पीईईओ के मार्गदर्शन हेतु स्वतंत्र रूप से तैयार की गई है। किसी भी अंतिम वित्तीय या सेवा आदेश हेतु कृपया संबंधित आधिकारिक विभागीय अधिसूचना का संदर्भ अवश्य लें।'
                : 'Editorial Note: This independent guide is written for Rajasthan school teachers, Principals, and PEEOs based on published Rajasthan Finance & Education Department rules. Always cross-verify final financial or service actions against the latest official Gazette notification.'}
            </p>
          )}
        </div>
      </article>
    </div>
  );
}
