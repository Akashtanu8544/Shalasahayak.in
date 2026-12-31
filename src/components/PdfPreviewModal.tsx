import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileDown,
  FileText,
  Languages,
  Loader2,
  Printer,
  RectangleHorizontal,
  RectangleVertical,
  X,
} from 'lucide-react';
import type { Language } from '../types/portal';
import {
  downloadHindiCanvasPdf,
  downloadVectorEnglishPdf,
  localizePdfOptions,
  payloadHasDevanagari,
  printNativeBilingualPdf,
  subscribePdfPreview,
  type PdfPreviewRequest,
} from '../utils/pdfExport';
import {
  buildOfficialDocumentScopedCss,
  formatDateDMY,
  getTodayISO,
  printOfficialDocumentHtmlDirect,
  subscribeOfficialHtmlPreview,
  type OfficialHtmlPreviewRequest,
} from '../utils/officialFormPrint';
import { BRAND_LOGO_PATH } from '../utils/siteConstants';

interface PdfPreviewModalProps {
  siteLang: Language;
}

/**
 * Global Bilingual A4 PDF & Print Preview Modal.
 * Opens before ANY PDF download or print across the entire ShalaSahayak portal
 * (both table-based PDFs and all 19+ official Rajasthan Govt HTML forms & orders).
 */
export function PdfPreviewModal({ siteLang }: PdfPreviewModalProps) {
  const [tableRequest, setTableRequest] = useState<PdfPreviewRequest | null>(null);
  const [htmlRequest, setHtmlRequest] = useState<OfficialHtmlPreviewRequest | null>(null);
  const [previewLang, setPreviewLang] = useState<Language>(siteLang);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubTable = subscribePdfPreview((nextReq) => {
      setHtmlRequest(null);
      setTableRequest(nextReq);
      setPreviewLang(nextReq.lang ?? siteLang);
      setOrientation(nextReq.orientation ?? 'portrait');
      setDownloading(false);
      setErrorMsg(null);
    });
    const unsubHtml = subscribeOfficialHtmlPreview((nextReq) => {
      setTableRequest(null);
      setHtmlRequest(nextReq);
      setPreviewLang(nextReq.lang ?? siteLang);
      setOrientation(nextReq.orientation ?? 'portrait');
      setDownloading(false);
      setErrorMsg(null);
    });
    return () => {
      unsubTable();
      unsubHtml();
    };
  }, [siteLang]);

  const isOpen = Boolean(tableRequest || htmlRequest);

  const closeModal = () => {
    setTableRequest(null);
    setHtmlRequest(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const localized = useMemo(() => {
    if (!tableRequest) return null;
    return localizePdfOptions({ ...tableRequest, orientation }, previewLang);
  }, [tableRequest, orientation, previewLang]);

  const scopedOfficialCss = useMemo(() => {
    if (!htmlRequest) return '';
    return buildOfficialDocumentScopedCss('.official-pdf-preview-sheet', htmlRequest.extraCss);
  }, [htmlRequest]);

  if (!isOpen) return null;

  // --- OFFICIAL HTML FORM / ORDER PREVIEW MODE ---
  if (htmlRequest) {
    const isHi = previewLang === 'hi';
    const handleOfficialDownloadPdf = async () => {
      if (downloading || !sheetRef.current) return;
      setDownloading(true);
      setErrorMsg(null);
      try {
        await downloadHindiCanvasPdf(sheetRef.current, htmlRequest.fileName, orientation);
      } catch {
        setErrorMsg(
          isHi
            ? 'PDF डाउनलोड करने में समस्या आई। कृपया बगल वाला "प्रिंट करें" बटन दबाकर "Save as PDF" चुनें।'
            : 'Direct PDF download encountered an issue. Please click "Print" and choose "Save as PDF".'
        );
      } finally {
        setDownloading(false);
      }
    };

    const handleOfficialPrint = () => {
      printOfficialDocumentHtmlDirect(htmlRequest.bodyHtml, {
        title: htmlRequest.title,
        orientation,
        lang: previewLang,
        extraCss: htmlRequest.extraCss,
        fileName: htmlRequest.fileName,
        skipPreview: true,
      });
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-preview-modal-title"
        className="fixed inset-0 z-50 flex flex-col bg-slate-950/75 backdrop-blur-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 bg-[#111827] px-3 py-2 text-white shadow-md sm:px-6 sm:py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
            <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-white p-0.5 shadow-xs sm:h-8 sm:w-8">
              <img
                src={BRAND_LOGO_PATH}
                alt="ShalaSahayak"
                crossOrigin="anonymous"
                className="h-full w-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <h2 id="pdf-preview-modal-title" className="truncate text-xs font-bold text-[#f6c445] sm:text-sm">
                {isHi
                  ? 'प्रिंट एवं PDF पूर्वावलोकन'
                  : 'Print & PDF Preview'}
              </h2>
              <p className="hidden truncate text-[11px] text-indigo-100/80 sm:block">
                {htmlRequest.title} · A4{' '}
                {orientation === 'landscape'
                  ? isHi
                    ? 'आड़ा (Landscape)'
                    : 'Landscape'
                  : isHi
                    ? 'खड़ा (Portrait)'
                    : 'Portrait'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() =>
                setOrientation((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'))
              }
              aria-label={isHi ? 'ओरिएंटेशन बदलें' : 'Toggle orientation'}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:h-9 sm:px-3"
            >
              {orientation === 'landscape' ? (
                <RectangleHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <RectangleVertical className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {orientation === 'landscape'
                  ? isHi
                    ? 'आड़ा'
                    : 'Landscape'
                  : isHi
                    ? 'खड़ा'
                    : 'Portrait'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleOfficialPrint}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-xl border border-indigo-300/40 bg-indigo-900/60 px-2.5 text-xs font-semibold text-indigo-100 transition-colors hover:bg-indigo-800 sm:h-9 sm:px-3.5"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isHi ? 'प्रिंट करें' : 'Print'}</span>
            </button>

            <button
              type="button"
              disabled={downloading}
              onClick={handleOfficialDownloadPdf}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-xl bg-[#f6c445] px-3 text-xs font-bold text-slate-950 shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60 sm:h-9 sm:px-4"
            >
              {downloading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>{isHi ? 'PDF...' : 'PDF...'}</span>
                </>
              ) : (
                <>
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sm:hidden">PDF</span>
                  <span className="hidden sm:inline">{isHi ? 'PDF डाउनलोड करें' : 'Download PDF'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={closeModal}
              aria-label={isHi ? 'पूर्वावलोकन बंद करें' : 'Close preview'}
              className="flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/50 bg-amber-950/90 px-4 py-2 text-xs font-medium text-amber-100 sm:px-6"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={handleOfficialPrint}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-[#fde785] px-3 text-[11px] font-bold text-[#111827]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'प्रिंट / Save PDF' : 'Print / Save PDF'}</span>
            </button>
          </div>
        )}

        <div className="flex-1 overflow-auto p-2.5 sm:p-6">
          <p className="mb-2 text-center text-[11px] font-medium text-indigo-100/80 sm:hidden">
            {isHi ? '↔ पूरा A4 दस्तावेज़ देखने के लिए बाएँ-दाएँ स्क्रॉल करें' : '↔ Scroll left/right to inspect full A4 document'}
          </p>
          <style data-official-pdf-scoped="true">{scopedOfficialCss}</style>
          <div
            className="mx-auto shadow-2xl"
            style={{
              width: orientation === 'landscape' ? '1060px' : '794px',
              backgroundColor: '#ffffff',
              borderRadius: '6px',
              overflow: 'hidden',
            }}
          >
            <div
              ref={sheetRef}
              lang={previewLang}
              className="official-pdf-preview-sheet"
              style={{
                backgroundColor: '#ffffff',
                color: '#0f172a',
                padding: '28px 34px',
                fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
                fontSize: '12px',
                lineHeight: 1.58,
              }}
            >
              <div dangerouslySetInnerHTML={{ __html: htmlRequest.bodyHtml }} />
              <div className="foot-ref">
                <span>ShalaSahayak.in — Official Format Automation</span>
                <span>Date: {formatDateDMY(getTodayISO())}</span>
              </div>
            </div>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-300">
            <FileText className="h-3.5 w-3.5 text-[#f6c445]" aria-hidden="true" />
            <span>
              {isHi
                ? 'प्रिंट या PDF डाउनलोड करने से पहले सभी प्रविष्टियों, हस्ताक्षर और दिनांक की अच्छी तरह जांच कर लें।'
                : 'Carefully verify all entries, dates, and signature lines in this preview before printing or downloading the PDF.'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  if (!tableRequest || !localized) return null;

  const useDevanagariRenderer = previewLang === 'hi' || payloadHasDevanagari(localized);
  const localizedFileName =
    previewLang === 'hi' && !tableRequest.fileName.includes('-hi')
      ? `${tableRequest.fileName.replace(/\.pdf$/i, '')}-hindi.pdf`
      : tableRequest.fileName;

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    setErrorMsg(null);
    try {
      if (useDevanagariRenderer && sheetRef.current) {
        await downloadHindiCanvasPdf(sheetRef.current, localizedFileName, orientation);
      } else {
        await downloadVectorEnglishPdf({
          ...localized,
          orientation,
          fileName: localizedFileName,
        });
      }
    } catch {
      setErrorMsg(
        previewLang === 'hi'
          ? 'PDF डाउनलोड करने में समस्या आई। कृपया "प्रिंट करें" बटन दबाकर "Save as PDF" चुनें।'
          : 'Direct PDF download encountered an issue. Please click "Print" and choose "Save as PDF".'
      );
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    printNativeBilingualPdf({ ...localized, orientation }, previewLang);
  };

  const todayFormatted = new Date().toLocaleDateString(previewLang === 'hi' ? 'hi-IN' : 'en-IN');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-modal-title"
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/75 backdrop-blur-xs"
    >
      {/* Top Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 bg-[#111827] px-3 py-2 text-white shadow-md sm:px-6 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
          <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-white p-0.5 shadow-xs sm:h-8 sm:w-8">
            <img
              src={BRAND_LOGO_PATH}
              alt="ShalaSahayak"
              crossOrigin="anonymous"
              className="h-full w-full object-contain"
            />
          </span>
          <div className="min-w-0">
            <h2 id="pdf-preview-modal-title" className="truncate text-xs font-bold text-[#f6c445] sm:text-sm">
              {previewLang === 'hi' ? 'PDF पूर्वावलोकन' : 'PDF Print Preview'}
            </h2>
            <p className="hidden truncate text-[11px] text-indigo-100/80 sm:block">
              {localizedFileName} · A4 {orientation === 'landscape' ? (previewLang === 'hi' ? 'आड़ा (Landscape)' : 'Landscape') : (previewLang === 'hi' ? 'खड़ा (Portrait)' : 'Portrait')}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Language toggle for PDF */}
          <button
            type="button"
            onClick={() => setPreviewLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
            className="inline-flex h-8.5 items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:h-9 sm:gap-1.5 sm:px-3"
            title={previewLang === 'hi' ? 'Switch PDF to English' : 'PDF भाषा हिंदी में बदलें'}
          >
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sm:hidden">{previewLang === 'hi' ? 'हिं' : 'EN'}</span>
            <span className="hidden sm:inline">{previewLang === 'hi' ? 'हिंदी PDF' : 'English PDF'}</span>
          </button>

          {/* Orientation toggle */}
          <button
            type="button"
            onClick={() =>
              setOrientation((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'))
            }
            aria-label={previewLang === 'hi' ? 'ओरिएंटेशन बदलें' : 'Toggle orientation'}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:h-9 sm:px-3"
          >
            {orientation === 'landscape' ? (
              <RectangleHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <RectangleVertical className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {orientation === 'landscape'
                ? previewLang === 'hi'
                  ? 'आड़ा'
                  : 'Landscape'
                : previewLang === 'hi'
                  ? 'खड़ा'
                  : 'Portrait'}
            </span>
          </button>

          {/* Native Print / Save Vector PDF */}
          <button
            type="button"
            onClick={handlePrint}
            aria-label={previewLang === 'hi' ? 'प्रिंट करें' : 'Print'}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-xl border border-indigo-300/40 bg-indigo-900/60 px-2.5 text-xs font-semibold text-indigo-100 transition-colors hover:bg-indigo-800 sm:h-9 sm:px-3.5"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{previewLang === 'hi' ? 'प्रिंट करें' : 'Print'}</span>
          </button>

          {/* Direct Download PDF */}
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-xl bg-[#f6c445] px-3 text-xs font-bold text-slate-950 shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60 sm:h-9 sm:px-4"
          >
            {downloading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>PDF...</span>
              </>
            ) : (
              <>
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden">PDF</span>
                <span className="hidden sm:inline">{previewLang === 'hi' ? 'PDF डाउनलोड करें' : 'Download PDF'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={closeModal}
            aria-label={previewLang === 'hi' ? 'पूर्वावलोकन बंद करें' : 'Close PDF preview'}
            className="flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/50 bg-amber-950/90 px-4 py-2 text-xs font-medium text-amber-100 sm:px-6"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-[#fde785] px-3 text-[11px] font-bold text-[#111827]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{previewLang === 'hi' ? 'प्रिंट / Save PDF' : 'Print / Save PDF'}</span>
          </button>
        </div>
      )}

      {/* Scrollable A4 Paper Preview Stage */}
      <div className="flex-1 overflow-auto p-2.5 sm:p-6">
        <p className="mb-2 text-center text-[11px] font-medium text-indigo-100/80 sm:hidden">
          {previewLang === 'hi'
            ? '↔ पूरा A4 दस्तावेज़ देखने के लिए बाएँ-दाएँ स्क्रॉल करें'
            : '↔ Scroll left/right to inspect full A4 document'}
        </p>
        <div
          className="mx-auto shadow-2xl"
          style={{
            width: orientation === 'landscape' ? '1060px' : '794px',
            backgroundColor: '#ffffff',
            borderRadius: '6px',
            overflow: 'hidden',
          }}
        >
          {/* Pure-Hex A4 Capture Surface (zero oklch colors for 100% html2canvas reliability) */}
          <div
            ref={sheetRef}
            lang={previewLang}
            style={{
              backgroundColor: '#ffffff',
              color: '#0f172a',
              padding: '28px 32px',
              fontFamily:
                previewLang === 'hi'
                  ? '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif'
                  : '"Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif',
              lineHeight: 1.5,
            }}
          >
            {/* Header Banner with Official ShalaSahayak Logo */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                backgroundColor: '#3730a3',
                color: '#ffffff',
                padding: '14px 18px',
                borderRadius: '10px',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '10px',
                  backgroundColor: '#ffffff',
                  padding: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <img
                  src={BRAND_LOGO_PATH}
                  alt="ShalaSahayak Logo"
                  crossOrigin="anonymous"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: '#a7f3d0',
                    marginBottom: '2px',
                  }}
                >
                  {previewLang === 'hi'
                    ? 'शाला सहायक · राजस्थान विद्यालय उपयोगी पोर्टल (shalasahayak.in)'
                    : 'SHALA SAHAYAK · RAJASTHAN SCHOOL UTILITY PORTAL (shalasahayak.in)'}
                </div>
                <div
                  style={{
                    fontSize: '17px',
                    fontWeight: 700,
                    color: '#f6c445',
                    lineHeight: 1.3,
                  }}
                >
                  {localized.title}
                </div>
                {localized.subtitle && (
                  <div
                    style={{
                      fontSize: '11.5px',
                      color: '#d1fae5',
                      marginTop: '3px',
                    }}
                  >
                    {localized.subtitle}
                  </div>
                )}
              </div>
            </div>

            {/* Metadata Box */}
            {localized.metaRows && localized.metaRows.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    orientation === 'landscape' ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))',
                  gap: '8px 18px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  marginBottom: '16px',
                  fontSize: '12px',
                }}
              >
                {localized.metaRows.map((m, idx) => (
                  <div key={idx}>
                    <span style={{ fontWeight: 700, color: '#334155' }}>{m.label}: </span>
                    <span style={{ color: '#0f172a' }}>{m.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Main Data Table */}
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: orientation === 'landscape' ? '11px' : '12px',
              }}
            >
              <thead>
                <tr>
                  {localized.columns.map((col, idx) => (
                    <th
                      key={idx}
                      style={{
                        backgroundColor: '#4f46e5',
                        color: '#ffffff',
                        border: '1px solid #94a3b8',
                        padding: '7px 9px',
                        textAlign: 'left',
                        fontWeight: 700,
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {localized.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    style={{
                      backgroundColor: rIdx % 2 === 1 ? '#f8fafc' : '#ffffff',
                    }}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        style={{
                          border: '1px solid #cbd5e1',
                          padding: '6px 8px',
                          color: '#0f172a',
                          verticalAlign: 'middle',
                          whiteSpace: 'pre-line',
                          textAlign: String(cell ?? '').includes('\n') ? 'center' : 'left',
                          fontWeight: cIdx === 0 ? 700 : 400,
                        }}
                      >
                        {String(cell ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              {localized.summaryRow && (
                <tfoot>
                  <tr>
                    {localized.summaryRow.map((cell, idx) => (
                      <td
                        key={idx}
                        style={{
                          backgroundColor: '#e9f5f2',
                          color: '#3730a3',
                          border: '1px solid #94a3b8',
                          padding: '7px 9px',
                          fontWeight: 700,
                        }}
                      >
                        {String(cell ?? '')}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              )}
            </table>

            {/* Notes */}
            {localized.notes && localized.notes.length > 0 && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '10px 14px',
                  backgroundColor: '#f8fafc',
                  borderLeft: '3px solid #4f46e5',
                  borderRadius: '4px',
                  fontSize: '11px',
                  color: '#334155',
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: '4px', color: '#0f172a' }}>
                  {previewLang === 'hi' ? 'महत्वपूर्ण टिप्पणी / नोट:' : 'Important Notes:'}
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px' }}>
                  {localized.notes.map((n, idx) => (
                    <li key={idx} style={{ marginBottom: '3px' }}>
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Signatures */}
            {localized.signatures && localized.signatures.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '24px',
                  marginTop: '44px',
                  paddingTop: '8px',
                }}
              >
                {localized.signatures.map((sig, idx) => (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      textAlign: 'center',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#1e293b',
                    }}
                  >
                    <div
                      style={{
                        borderTop: '1px solid #64748b',
                        width: '140px',
                        margin: '0 auto 6px',
                      }}
                    />
                    <div>{sig}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Footer Stamp */}
            <div
              style={{
                marginTop: '24px',
                paddingTop: '10px',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '10px',
                color: '#64748b',
              }}
            >
              <span>
                {previewLang === 'hi'
                  ? `शाला सहायक (shalasahayak.in) · दिनांक ${todayFormatted}`
                  : `ShalaSahayak.in · Generated on ${todayFormatted}`}
              </span>
              <span>
                {previewLang === 'hi' ? 'आधिकारिक पोर्टल पर मिलान अवश्य करें' : 'Verify final entries on official portal'}
              </span>
            </div>
          </div>
        </div>

        {/* Helpful bottom hint */}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-300">
          <FileText className="h-3.5 w-3.5 text-[#f6c445]" aria-hidden="true" />
          <span>
            {previewLang === 'hi'
              ? 'आप ऊपर दिए भाषा बटन से English या हिंदी PDF चुन सकते हैं और डाउनलोड से पहले पूरा दस्तावेज़ जांच सकते हैं।'
              : 'Use the language switch above to toggle between English and Hindi PDF preview before downloading or printing.'}
          </span>
        </p>
      </div>
    </div>
  );
}
