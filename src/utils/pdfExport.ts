import type { Language } from '../types/portal';
import { BRAND_LOGO_PATH } from './siteConstants';

export interface PdfMetaItem {
  label: string;
  value: string;
}

export interface PdfTableOptions {
  title: string;
  subtitle?: string;
  metaRows?: PdfMetaItem[];
  columns: string[];
  rows: (string | number)[][];
  summaryRow?: (string | number)[];
  notes?: string[];
  signatures?: string[];
  orientation?: 'portrait' | 'landscape';
  fileName: string;
  lang?: Language;
  /** Internal flag to bypass modal preview if ever called directly */
  skipPreview?: boolean;
}

export interface PdfPreviewRequest extends PdfTableOptions {
  requestedMode: 'download' | 'print';
  lang: Language;
}

type PdfPreviewListener = (req: PdfPreviewRequest) => void;
const previewListeners = new Set<PdfPreviewListener>();

export function subscribePdfPreview(listener: PdfPreviewListener): () => void {
  previewListeners.add(listener);
  return () => {
    previewListeners.delete(listener);
  };
}

function getActiveWebsiteLanguage(): Language {
  if (typeof document !== 'undefined' && document.documentElement.lang === 'hi') {
    return 'hi';
  }
  return 'en';
}

export function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export function payloadHasDevanagari(options: Omit<PdfTableOptions, 'fileName'>): boolean {
  const parts: string[] = [
    options.title,
    options.subtitle ?? '',
    ...(options.metaRows ?? []).flatMap((m) => [m.label, m.value]),
    ...options.columns,
    ...options.rows.flatMap((r) => r.map(String)),
    ...(options.summaryRow ?? []).map(String),
    ...(options.notes ?? []),
    ...(options.signatures ?? []),
  ];
  return parts.some((p) => containsDevanagari(p));
}

// Common English -> Hindi departmental PDF terminology map so tools with English payloads
// automatically produce clean Hindi labels/headers when the website is set to Hindi.
const EN_TO_HI_MAP: Array<[RegExp, string]> = [
  [/^Prepared By$/i, 'तैयारकर्ता'],
  [/^Verified By \/ DDO$/i, 'सत्यापनकर्ता / डीडीओ (DDO)'],
  [/^Principal \/ PEEO$/i, 'प्रधानाचार्य / पीईईओ (PEEO)'],
  [/^Principal \/ Headmaster$/i, 'प्रधानाचार्य / संस्थाप्रधान'],
  [/^Exam In-charge$/i, 'परीक्षा प्रभारी'],
  [/^Class Teacher$/i, 'कक्षाध्यापक'],
  [/^Section \/ Step$/i, 'खंड / चरण'],
  [/^Detailed Guidance$/i, 'विस्तृत मार्गदर्शन'],
  [/^Overview$/i, 'परिचय'],
  [/^Desk \/ Portal$/i, 'डेस्क / पोर्टल'],
  [/^URL \/ Host$/i, 'यूआरएल / वेब पता'],
  [/^Category$/i, 'श्रेणी'],
  [/^Official Govt Portal$/i, 'आधिकारिक सरकारी पोर्टल'],
  [/^ShalaSahayak Desk$/i, 'शाला सहायक डेस्क'],
  [/^S\.?\s*No\.?$/i, 'क्र.सं.'],
  [/^Sr\.?\s*No\.?$/i, 'क्र.सं.'],
  [/^Employee Name$/i, 'कार्मिक का नाम'],
  [/^Teacher Name$/i, 'शिक्षक का नाम'],
  [/^Teacher$/i, 'शिक्षक'],
  [/^Student Name$/i, 'विद्यार्थी का नाम'],
  [/^Name$/i, 'नाम'],
  [/^Designation$/i, 'पदनाम'],
  [/^Post$/i, 'पद'],
  [/^Subject$/i, 'विषय'],
  [/^Class$/i, 'कक्षा'],
  [/^Section$/i, 'वर्ग'],
  [/^Period$/i, 'कालांश'],
  [/^School$/i, 'विद्यालय'],
  [/^School Name$/i, 'विद्यालय का नाम'],
  [/^Session$/i, 'सत्र'],
  [/^Date$/i, 'दिनांक'],
  [/^Day$/i, 'वार'],
  [/^Month$/i, 'माह'],
  [/^Year$/i, 'वर्ष'],
  [/^Roll No\.?$/i, 'रोल नंबर'],
  [/^Room$/i, 'कक्ष'],
  [/^Room No\.?$/i, 'कक्ष संख्या'],
  [/^Pay Level$/i, 'पे-लेवल'],
  [/^Level$/i, 'लेवल'],
  [/^Basic Pay$/i, 'मूल वेतन'],
  [/^Old Basic$/i, 'पूर्व मूल वेतन'],
  [/^New Basic$/i, 'नवीन मूल वेतन'],
  [/^Due Basic$/i, 'देय मूल वेतन'],
  [/^Drawn Basic$/i, 'आहरित मूल वेतन'],
  [/^Gross Salary$/i, 'सकल वेतन'],
  [/^Net Salary$/i, 'शुद्ध वेतन'],
  [/^Net In-Hand$/i, 'शुद्ध इन-हैंड वेतन'],
  [/^Deductions$/i, 'कटौतियाँ'],
  [/^Arrear$/i, 'एरियर'],
  [/^Total Arrear$/i, 'कुल एरियर'],
  [/^Difference$/i, 'अंतर राशि'],
  [/^Total$/i, 'कुल योग'],
  [/^Remarks$/i, 'टिप्पणी'],
  [/^Status$/i, 'स्थिति'],
  [/^Holiday$/i, 'अवकाश'],
  [/^Holiday Name$/i, 'अवकाश का नाम'],
  [/^Occasion$/i, 'अवसर / पर्व'],
  [/^Activity$/i, 'गतिविधि'],
  [/^Particulars$/i, 'विवरण'],
  [/^Component$/i, 'घटक'],
  [/^Amount$/i, 'राशि (₹)'],
  [/^Parameter$/i, 'मापदंड'],
  [/^Value$/i, 'मान'],
  [/^Result$/i, 'परिणाम'],
  [/^Field$/i, 'विवरण'],
  [/^Details$/i, 'जानकारी'],
  [/^Signature$/i, 'हस्ताक्षर'],
];

function translateTermToHindi(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || containsDevanagari(trimmed)) return raw;
  for (const [pattern, hi] of EN_TO_HI_MAP) {
    if (pattern.test(trimmed)) return hi;
  }
  return raw
    .replace(/\bShalaSahayak\.in\b/g, 'शाला सहायक (ShalaSahayak.in)')
    .replace(/\bShalaSahayak\b/g, 'शाला सहायक')
    .replace(/\bPermanent URL:/g, 'स्थायी लिंक:')
    .replace(/\bUpdated:/g, 'अद्यतन:')
    .replace(/\bGenerated:/g, 'निर्मित:');
}

export function localizePdfOptions(options: PdfTableOptions, lang: Language): PdfTableOptions {
  if (lang !== 'hi') {
    return {
      ...options,
      signatures:
        options.signatures === undefined
          ? ['Prepared By', 'Verified By / DDO', 'Principal / PEEO']
          : options.signatures,
    };
  }

  const defaultSigs = ['तैयारकर्ता', 'सत्यापनकर्ता / डीडीओ (DDO)', 'प्रधानाचार्य / पीईईओ (PEEO)'];
  const sigs =
    options.signatures === undefined
      ? defaultSigs
      : options.signatures.map((s) => translateTermToHindi(s));

  return {
    ...options,
    title: translateTermToHindi(options.title),
    subtitle: options.subtitle ? translateTermToHindi(options.subtitle) : undefined,
    metaRows: (options.metaRows ?? []).map((m) => ({
      label: translateTermToHindi(m.label),
      value: translateTermToHindi(m.value),
    })),
    columns: options.columns.map((c) => translateTermToHindi(c)),
    rows: options.rows.map((r) =>
      r.map((cell) => (typeof cell === 'string' ? translateTermToHindi(cell) : cell))
    ),
    summaryRow: options.summaryRow
      ? options.summaryRow.map((cell) =>
          typeof cell === 'string' ? translateTermToHindi(cell) : cell
        )
      : undefined,
    notes: (options.notes ?? []).map((n) => translateTermToHindi(n)),
    signatures: sigs,
  };
}

function sanitizePdfText(value: string | number): string {
  return String(value ?? '').replace(/₹/g, 'Rs. ');
}

let cachedLogoDataUrl: string | null = null;
async function loadLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  try {
    const res = await fetch(BRAND_LOGO_PATH);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        cachedLogoDataUrl = typeof reader.result === 'string' ? reader.result : null;
        resolve(cachedLogoDataUrl);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Opens the bilingual A4 PDF Preview Modal before downloading.
 * Automatically picks English or Hindi based on the active website language.
 */
export function exportTablePdf(options: PdfTableOptions): void {
  const activeLang = options.lang ?? getActiveWebsiteLanguage();
  if (!options.skipPreview && previewListeners.size > 0) {
    const req: PdfPreviewRequest = {
      ...options,
      lang: activeLang,
      requestedMode: 'download',
    };
    previewListeners.forEach((fn) => fn(req));
    return;
  }
  void downloadVectorEnglishPdf(options);
}

/**
 * Opens the bilingual A4 PDF Preview Modal with Print highlighted.
 */
export function printBilingualPdfSheet(
  options: Omit<PdfTableOptions, 'fileName'> & { fileName?: string }
): void {
  const activeLang = options.lang ?? getActiveWebsiteLanguage();
  const fullOptions: PdfTableOptions = {
    ...options,
    fileName: options.fileName ?? 'shalasahayak-document.pdf',
    lang: activeLang,
  };
  if (!options.skipPreview && previewListeners.size > 0) {
    const req: PdfPreviewRequest = {
      ...fullOptions,
      lang: activeLang,
      requestedMode: 'print',
    };
    previewListeners.forEach((fn) => fn(req));
    return;
  }
  printNativeBilingualPdf(fullOptions, activeLang);
}

/**
 * Direct vector A4 PDF download using jsPDF + jspdf-autotable (used for English/Latin PDFs).
 * Embeds the official ShalaSahayak logo cleanly in the document header.
 */
export async function downloadVectorEnglishPdf({
  title,
  subtitle,
  metaRows = [],
  columns,
  rows,
  summaryRow,
  notes = [],
  signatures = ['Prepared By', 'Verified By / DDO', 'Principal / PEEO'],
  orientation = 'portrait',
  fileName,
}: PdfTableOptions): Promise<void> {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;

  // Dark Emerald-Navy Header Banner
  doc.setFillColor(11, 65, 57);
  doc.roundedRect(margin, 10, pageWidth - margin * 2, 20, 2.5, 2.5, 'F');

  const logoDataUrl = await loadLogoDataUrl();
  let textStartX = margin + 4;
  if (logoDataUrl) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin + 3, 12.5, 15, 15, 2, 2, 'F');
    doc.addImage(logoDataUrl, 'JPEG', margin + 3.8, 13.3, 13.4, 13.4);
    textStartX = margin + 21;
  }

  doc.setTextColor(246, 196, 69);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(sanitizePdfText(title), textStartX, 18.5);

  if (subtitle) {
    doc.setTextColor(200, 239, 229);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(sanitizePdfText(subtitle), textStartX, 24.5);
  }

  let cursorY = 35;

  if (metaRows.length > 0) {
    doc.setDrawColor(220, 228, 236);
    doc.setFillColor(247, 250, 252);
    const colsPerRow = orientation === 'landscape' ? 3 : 2;
    const rowCount = Math.ceil(metaRows.length / colsPerRow);
    const boxHeight = rowCount * 6.5 + 4;
    doc.roundedRect(margin, cursorY - 3, pageWidth - margin * 2, boxHeight, 2, 2, 'FD');

    const colWidth = (pageWidth - margin * 2 - 8) / colsPerRow;
    metaRows.forEach((item, idx) => {
      const r = Math.floor(idx / colsPerRow);
      const c = idx % colsPerRow;
      const x = margin + 4 + c * colWidth;
      const y = cursorY + 2 + r * 6.5;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(`${sanitizePdfText(item.label)}: `, x, y);
      const labelW = doc.getTextWidth(`${sanitizePdfText(item.label)}: `);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(item.value), x + labelW, y);
    });

    cursorY += boxHeight + 3;
  }

  const bodyRows = rows.map((row) => row.map(sanitizePdfText));
  const footRows = summaryRow ? [summaryRow.map(sanitizePdfText)] : undefined;

  autoTable(doc, {
    startY: cursorY,
    head: [columns.map(sanitizePdfText)],
    body: bodyRows,
    foot: footRows,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: orientation === 'landscape' ? 7.5 : 8.5,
      cellPadding: orientation === 'landscape' ? 2 : 2.6,
      lineColor: [215, 224, 233],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
      valign: 'middle',
    },
    headStyles: {
      fillColor: [15, 82, 71],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    footStyles: {
      fillColor: [233, 245, 242],
      textColor: [11, 65, 57],
      fontStyle: 'bold',
    },
    didDrawPage: () => {
      const pageCount = doc.getNumberOfPages();
      const currentPage = doc.getCurrentPageInfo().pageNumber;
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `ShalaSahayak.in  |  Generated ${new Date().toLocaleDateString('en-IN')}`,
        margin,
        pageHeight - 6
      );
      doc.text(`Page ${currentPage} of ${pageCount}`, pageWidth - margin, pageHeight - 6, {
        align: 'right',
      });
    },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
    cursorY + 20;
  let afterTableY = finalY + 6;

  if (notes.length > 0) {
    if (afterTableY > pageHeight - 36) {
      doc.addPage();
      afterTableY = 18;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    notes.forEach((note) => {
      const lines = doc.splitTextToSize(`* ${sanitizePdfText(note)}`, pageWidth - margin * 2);
      doc.text(lines, margin, afterTableY);
      afterTableY += lines.length * 4 + 1;
    });
  }

  if (signatures.length > 0) {
    if (afterTableY > pageHeight - 28) {
      doc.addPage();
      afterTableY = 24;
    } else {
      afterTableY = Math.max(afterTableY + 12, pageHeight - 24);
    }
    const sigWidth = (pageWidth - margin * 2) / signatures.length;
    doc.setDrawColor(148, 163, 184);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);

    signatures.forEach((sig, idx) => {
      const centerX = margin + sigWidth * idx + sigWidth / 2;
      doc.line(centerX - 22, afterTableY - 4, centerX + 22, afterTableY - 4);
      doc.text(sanitizePdfText(sig), centerX, afterTableY, { align: 'center' });
    });
  }

  const safeName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  doc.save(safeName);
}

/**
 * Captures a pure-hex A4 preview element with true Noto Sans Devanagari font shaping
 * and saves a crisp multi-page A4 .pdf file (works flawlessly for Hindi & bilingual PDFs!).
 */
export async function downloadHindiCanvasPdf(
  sheetElement: HTMLElement,
  fileName: string,
  orientation: 'portrait' | 'landscape'
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const canvas = await html2canvas(sheetElement, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 8;
  const usableWidth = pageWidth - margin * 2;
  const usableHeight = pageHeight - margin * 2;

  const pxPerMm = canvas.width / usableWidth;
  const sliceHeightPx = Math.floor(usableHeight * pxPerMm);

  let renderedHeightPx = 0;
  let pageIndex = 0;

  while (renderedHeightPx < canvas.height) {
    const remainingPx = canvas.height - renderedHeightPx;
    const currentSlicePx = Math.min(sliceHeightPx, remainingPx);

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = currentSlicePx;
    const ctx = sliceCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        renderedHeightPx,
        canvas.width,
        currentSlicePx,
        0,
        0,
        canvas.width,
        currentSlicePx
      );
    }

    if (pageIndex > 0) {
      doc.addPage();
    }
    const sliceHeightMm = currentSlicePx / pxPerMm;
    doc.addImage(
      sliceCanvas.toDataURL('image/png'),
      'PNG',
      margin,
      margin,
      usableWidth,
      sliceHeightMm,
      undefined,
      'FAST'
    );

    renderedHeightPx += currentSlicePx;
    pageIndex += 1;
  }

  const safeName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  doc.save(safeName);
}

/**
 * Native Bilingual (Hindi Devanagari + English) A4 Print / Save-as-PDF via hidden iframe.
 * Embeds official ShalaSahayak logo and never calls window.open().
 */
export function printNativeBilingualPdf(
  options: Omit<PdfTableOptions, 'fileName'>,
  lang: Language = getActiveWebsiteLanguage()
): void {
  const localized = localizePdfOptions({ ...options, fileName: 'print.pdf' }, lang);
  const {
    title,
    subtitle,
    metaRows = [],
    columns,
    rows,
    summaryRow,
    notes = [],
    signatures = [],
    orientation = 'portrait',
  } = localized;

  const esc = (v: string | number) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const escCell = (v: string | number) => esc(v).replace(/\n/g, '<br />');

  const metaHtml = metaRows.length
    ? `<div class="meta-grid">${metaRows
        .map((m) => `<div><strong>${esc(m.label)}:</strong> ${esc(m.value)}</div>`)
        .join('')}</div>`
    : '';

  const headHtml = `<tr>${columns.map((c) => `<th>${escCell(c)}</th>`).join('')}</tr>`;
  const bodyHtml = rows
    .map(
      (r) =>
        `<tr>${r
          .map((cell, idx) => `<td class="${idx === 0 ? 'first-col' : ''}">${escCell(cell)}</td>`)
          .join('')}</tr>`
    )
    .join('');
  const footHtml = summaryRow
    ? `<tfoot><tr>${summaryRow.map((cell) => `<td>${escCell(cell)}</td>`).join('')}</tr></tfoot>`
    : '';

  const notesHtml = notes.length
    ? `<ul class="notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`
    : '';

  const sigHtml = signatures.length
    ? `<div class="sigs">${signatures
        .map((s) => `<div class="sig-box"><div class="sig-line"></div><div>${esc(s)}</div></div>`)
        .join('')}</div>`
    : '';

  const logoSrc =
    typeof window !== 'undefined' ? `${window.location.origin}${BRAND_LOGO_PATH}` : BRAND_LOGO_PATH;
  const generatedLabel =
    lang === 'hi'
      ? `शाला सहायक (ShalaSahayak.in) · दिनांक ${new Date().toLocaleDateString('hi-IN')}`
      : `ShalaSahayak.in · Generated ${new Date().toLocaleDateString('en-IN')}`;

  const isMultiLineGrid = rows.some((r) => r.some((cell) => String(cell ?? '').includes('\n')));

  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 ${orientation}; margin: 8mm; }
    * { box-sizing: border-box; }
    body { font-family: "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif; color: #0f172a; margin: 0; font-size: 10.5px; background: #ffffff; }
    .banner { display: flex; align-items: center; gap: 12px; background: #0b4139; color: #ffffff; padding: 10px 14px; border-radius: 6px; margin-bottom: 10px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .banner img { width: 40px; height: 40px; border-radius: 6px; background: #ffffff; padding: 2px; object-fit: contain; flex-shrink: 0; }
    .banner h1 { margin: 0; font-size: 15px; color: #f6c445; line-height: 1.25; }
    .banner p { margin: 2px 0 0; font-size: 10.5px; color: #d1fae5; }
    .meta-grid { display: grid; grid-template-columns: repeat(${orientation === 'landscape' ? 3 : 2}, 1fr); gap: 4px 12px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; padding: 6px 10px; margin-bottom: 10px; font-size: 10px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    table { width: 100%; border-collapse: collapse; font-size: ${isMultiLineGrid ? '9.5px' : '10.5px'}; table-layout: ${isMultiLineGrid ? 'fixed' : 'auto'}; }
    th, td { border: 1px solid #64748b; padding: ${isMultiLineGrid ? '4.5px 4px' : '5.5px 7px'}; text-align: ${isMultiLineGrid ? 'center' : 'left'}; vertical-align: middle; line-height: 1.3; word-wrap: break-word; }
    td.first-col { font-weight: 700; background: #f1f5f9; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    thead th { background: #0f5247; color: #ffffff; font-weight: 700; text-align: ${isMultiLineGrid ? 'center' : 'left'}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tbody tr { page-break-inside: avoid; break-inside: avoid; }
    tbody tr:nth-child(even) { background: #f8fafc; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tfoot td { background: #e9f5f2; color: #0b4139; font-weight: 700; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .notes { margin: 9px 0 0; padding-left: 16px; color: #334155; font-size: 9.5px; line-height: 1.45; }
    .sigs { display: flex; justify-content: space-between; margin-top: 26px; gap: 20px; page-break-inside: avoid; break-inside: avoid; }
    .sig-box { flex: 1; text-align: center; font-weight: 700; font-size: 10px; }
    .sig-line { border-top: 1px solid #475569; width: 140px; margin: 0 auto 4px; }
    .foot-stamp { margin-top: 12px; padding-top: 6px; border-top: 1px solid #cbd5e1; font-size: 9px; color: #64748b; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="banner">
    <img src="${esc(logoSrc)}" alt="ShalaSahayak Logo" />
    <div>
      <h1>${esc(title)}</h1>
      ${subtitle ? `<p>${esc(subtitle)}</p>` : ''}
    </div>
  </div>
  ${metaHtml}
  <table>
    <thead>${headHtml}</thead>
    <tbody>${bodyHtml}</tbody>
    ${footHtml}
  </table>
  ${notesHtml}
  ${sigHtml}
  <div class="foot-stamp">
    <span>${esc(generatedLabel)}</span>
    <span>shalasahayak.in</span>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = orientation === 'landscape' ? '1120px' : '794px';
  iframe.style.height = '800px';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const iframeDoc = win?.document;
  if (!win || !iframeDoc) {
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    return;
  }

  let printed = false;
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  };

  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      win.addEventListener('afterprint', () => setTimeout(cleanup, 300), { once: true });
      win.focus();
      win.print();
    } catch {
      cleanup();
    }
    // Safety fallback cleanup after 60s if browser does not fire afterprint
    setTimeout(cleanup, 60_000);
  };

  iframe.onload = () => {
    const fontsReady = iframeDoc.fonts?.ready ?? Promise.resolve();
    Promise.race([fontsReady, new Promise((res) => setTimeout(res, 700))]).then(() => {
      setTimeout(triggerPrint, 120);
    });
  };

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  // Safety trigger in case onload fired synchronously
  setTimeout(triggerPrint, 900);
}

/**
 * Exports clean UTF-8 BOM CSV file compatible with Microsoft Excel (supports Hindi + English).
 */
export function exportCsvFile(
  headers: string[],
  rows: (string | number)[][],
  fileName: string
): void {
  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
