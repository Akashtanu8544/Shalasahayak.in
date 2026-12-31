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
  if (typeof document !== 'undefined') {
    const htmlLang = (document.documentElement.lang || '').toLowerCase();
    if (htmlLang.startsWith('hi')) return 'hi';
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

function normalizePdfFileName(fileName: string): string {
  const cleaned = (fileName || 'shalasahayak-document.pdf')
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-');
  return /\.pdf$/i.test(cleaned) ? cleaned : `${cleaned}.pdf`;
}

/**
 * Reliable PDF saver with Blob anchor fallback so downloads work across Android, iOS Safari,
 * desktop Chromium/Firefox, and embedded iframes.
 */
function savePdfDoc(doc: { save: (name: string) => void; output: (type: 'blob') => Blob }, fileName: string): void {
  const safeName = normalizePdfFileName(fileName);
  try {
    const blob = doc.output('blob');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
  } catch {
    doc.save(safeName);
  }
}

let cachedLogoDataUrl: string | null = null;
export async function loadLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  try {
    const res = await fetch(BRAND_LOGO_PATH, { cache: 'force-cache' });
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

function waitForFontsAndImages(targetDoc: Document, timeoutMs = 1500): Promise<void> {
  const fontsPromise = targetDoc.fonts?.ready ?? Promise.resolve();
  const imgs = Array.from(targetDoc.querySelectorAll('img'));
  const imgPromises = imgs.map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise<void>((resolve) => {
      img.addEventListener('load', () => resolve(), { once: true });
      img.addEventListener('error', () => resolve(), { once: true });
    });
  });
  return Promise.race([
    Promise.all([fontsPromise, ...imgPromises]).then(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

/**
 * Strips modern CSS color functions (oklch, oklab, lab, lch, color-mix) inside cloned
 * stylesheets so html2canvas never throws a parser error on Tailwind v4 CSS rules.
 */
function sanitizeClonedStylesForCanvas(clonedDoc: Document): void {
  const styleTags = Array.from(clonedDoc.querySelectorAll('style'));
  for (const tag of styleTags) {
    const raw = tag.textContent || '';
    if (/(oklch|oklab|color-mix|\blab\(|\blch\()/i.test(raw)) {
      // Remove only external Tailwind utility sheets outside the preview sheet's inline styles
      if (!tag.hasAttribute('data-official-pdf-scoped')) {
        tag.remove();
      }
    }
  }
  const linkTags = Array.from(clonedDoc.querySelectorAll('link[rel="stylesheet"]'));
  for (const link of linkTags) {
    const href = link.getAttribute('href') || '';
    if (!href.includes('fonts.googleapis.com')) {
      link.remove();
    }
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
  if (activeLang === 'hi' || payloadHasDevanagari(options)) {
    printNativeBilingualPdf(options, activeLang);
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
 * Safely falls back to the native bilingual print engine if Devanagari glyphs are present.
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
  if (
    payloadHasDevanagari({
      title,
      subtitle,
      metaRows,
      columns,
      rows,
      summaryRow,
      notes,
      signatures,
      orientation,
    })
  ) {
    printNativeBilingualPdf(
      { title, subtitle, metaRows, columns, rows, summaryRow, notes, signatures, orientation },
      'hi'
    );
    return;
  }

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

  // Harmonized ShalaSahayak Deep Obsidian-Indigo Header Banner
  doc.setFillColor(17, 24, 39);
  doc.roundedRect(margin, 10, pageWidth - margin * 2, 20, 2.5, 2.5, 'F');

  const logoDataUrl = await loadLogoDataUrl();
  let textStartX = margin + 4;
  if (logoDataUrl) {
    try {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin + 3, 12.5, 15, 15, 2, 2, 'F');
      doc.addImage(logoDataUrl, 'JPEG', margin + 3.8, 13.3, 13.4, 13.4);
      textStartX = margin + 21;
    } catch {
      // Ignore logo decode error so PDF still downloads cleanly
    }
  }

  doc.setTextColor(253, 231, 133);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  const titleMaxW = pageWidth - margin - textStartX - 3;
  const titleLines = doc.splitTextToSize(sanitizePdfText(title), titleMaxW);
  doc.text(titleLines[0] ?? sanitizePdfText(title), textStartX, 18.5);

  if (subtitle) {
    doc.setTextColor(219, 234, 254);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const subLines = doc.splitTextToSize(sanitizePdfText(subtitle), titleMaxW);
    doc.text(subLines[0] ?? '', textStartX, 24.5);
  }

  let cursorY = 35;

  if (metaRows.length > 0) {
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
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
      doc.setFontSize(7.8);
      doc.setTextColor(51, 65, 85);
      const labelTxt = `${sanitizePdfText(item.label)}: `;
      doc.text(labelTxt, x, y);
      const labelW = doc.getTextWidth(labelTxt);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      const maxValW = Math.max(12, colWidth - labelW - 2);
      const valLine = doc.splitTextToSize(sanitizePdfText(item.value), maxValW)[0] ?? '';
      doc.text(valLine, x + labelW, y);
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
      fontSize: orientation === 'landscape' ? 7.5 : 8.4,
      cellPadding: orientation === 'landscape' ? 2 : 2.6,
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
      textColor: [17, 24, 39],
      valign: 'middle',
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [55, 48, 163],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    footStyles: {
      fillColor: [238, 242, 255],
      textColor: [49, 46, 129],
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
      if (afterTableY + lines.length * 4 > pageHeight - 16) {
        doc.addPage();
        afterTableY = 18;
      }
      doc.text(lines, margin, afterTableY);
      afterTableY += lines.length * 4 + 1;
    });
  }

  if (signatures.length > 0) {
    if (afterTableY > pageHeight - 28) {
      doc.addPage();
      afterTableY = 24;
    } else {
      afterTableY = Math.max(afterTableY + 14, pageHeight - 24);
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

  savePdfDoc(doc, fileName);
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
  if (!sheetElement || sheetElement.scrollWidth === 0 || sheetElement.scrollHeight === 0) {
    throw new Error('Preview sheet is empty or not rendered yet.');
  }

  await waitForFontsAndImages(document, 1800);
  const logoDataUrl = await loadLogoDataUrl();

  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const targetWidth = Math.max(sheetElement.scrollWidth, sheetElement.offsetWidth, orientation === 'landscape' ? 1060 : 794);
  const targetHeight = Math.max(sheetElement.scrollHeight, sheetElement.offsetHeight);

  // Lower scale safely on very tall multi-page sheets to stay under mobile canvas limits
  const estimatedPixels = targetWidth * targetHeight * 4;
  const captureScale = estimatedPixels > 18_000_000 ? 1.5 : 2;

  const canvas = await html2canvas(sheetElement, {
    scale: captureScale,
    width: targetWidth,
    height: targetHeight,
    windowWidth: targetWidth + 60,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    logging: false,
    onclone: (clonedDoc, clonedEl) => {
      sanitizeClonedStylesForCanvas(clonedDoc);
      // Ensure zero clipping & clean white sheet background in clone
      clonedEl.style.overflow = 'visible';
      clonedEl.style.backgroundColor = '#ffffff';
      clonedEl.style.color = '#0f172a';
      clonedEl.style.boxShadow = 'none';
      // Inline cached logo data URL so html2canvas never encounters a CORS-tainted image
      if (logoDataUrl) {
        const imgs = Array.from(clonedEl.querySelectorAll('img'));
        for (const img of imgs) {
          const src = img.getAttribute('src') || '';
          if (src.includes(BRAND_LOGO_PATH) || src.includes('images_ed79f2c5')) {
            img.setAttribute('src', logoDataUrl);
          }
        }
      }
    },
  });

  if (canvas.width === 0 || canvas.height === 0) {
    throw new Error('Could not rasterize PDF canvas.');
  }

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
  const sliceHeightPx = Math.max(100, Math.floor(usableHeight * pxPerMm));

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
    // JPEG 0.92 keeps multi-page Devanagari PDFs crisp while cutting mobile RAM usage 5-8x
    doc.addImage(
      sliceCanvas.toDataURL('image/jpeg', 0.92),
      'JPEG',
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

  savePdfDoc(doc, fileName);
}

/**
 * Shared safe hidden-iframe printer that works across Desktop & Mobile Chrome, Safari & Firefox
 * without blank print previews or window.open() popups.
 */
export function printHtmlInHiddenIframe(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.setAttribute('title', 'Print Document');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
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
    if (printed || cleaned) return;
    printed = true;
    try {
      win.addEventListener('afterprint', () => window.setTimeout(cleanup, 400), { once: true });
      win.focus();
      win.print();
    } catch {
      cleanup();
    }
    window.setTimeout(cleanup, 90_000);
  };

  iframe.onload = () => {
    void waitForFontsAndImages(iframeDoc, 1400).then(() => {
      window.setTimeout(triggerPrint, 120);
    });
  };

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  // Safety trigger in case onload fired synchronously before listener attached
  window.setTimeout(triggerPrint, 1600);
}

/**
 * Native Bilingual (Hindi Devanagari + English) A4 Print / Save-as-PDF via hidden iframe.
 * Embeds cached base64 ShalaSahayak logo and never calls window.open().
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

  const generatedLabel =
    lang === 'hi'
      ? `शाला सहायक (ShalaSahayak.in) · दिनांक ${new Date().toLocaleDateString('hi-IN')}`
      : `ShalaSahayak.in · Generated ${new Date().toLocaleDateString('en-IN')}`;

  const isMultiLineGrid = rows.some((r) => r.some((cell) => String(cell ?? '').includes('\n')));

  const emitPrint = (logoSrc: string) => {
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
    .banner { display: flex; align-items: center; gap: 12px; background: #111827; color: #ffffff; padding: 10px 14px; border-radius: 6px; margin-bottom: 10px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .banner img { width: 40px; height: 40px; border-radius: 6px; background: #ffffff; padding: 2px; object-fit: contain; flex-shrink: 0; }
    .banner h1 { margin: 0; font-size: 15px; color: #fde785; line-height: 1.25; }
    .banner p { margin: 2px 0 0; font-size: 10.5px; color: #dbeafe; }
    .meta-grid { display: grid; grid-template-columns: repeat(${orientation === 'landscape' ? 3 : 2}, 1fr); gap: 4px 12px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; padding: 6px 10px; margin-bottom: 10px; font-size: 10px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    table { width: 100%; border-collapse: collapse; font-size: ${isMultiLineGrid ? '9.5px' : '10.5px'}; table-layout: ${isMultiLineGrid ? 'fixed' : 'auto'}; }
    th, td { border: 1px solid #64748b; padding: ${isMultiLineGrid ? '4.5px 4px' : '5.5px 7px'}; text-align: ${isMultiLineGrid ? 'center' : 'left'}; vertical-align: middle; line-height: 1.3; word-wrap: break-word; }
    td.first-col { font-weight: 700; background: #f1f5f9; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    thead th { background: #3730a3; color: #ffffff; font-weight: 700; text-align: ${isMultiLineGrid ? 'center' : 'left'}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tbody tr { page-break-inside: avoid; break-inside: avoid; }
    tbody tr:nth-child(even) { background: #f8fafc; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tfoot td { background: #eef2ff; color: #312e81; font-weight: 700; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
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
    printHtmlInHiddenIframe(html);
  };

  if (cachedLogoDataUrl) {
    emitPrint(cachedLogoDataUrl);
  } else {
    const fallbackUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${BRAND_LOGO_PATH}` : BRAND_LOGO_PATH;
    void loadLogoDataUrl().then((dataUrl) => emitPrint(dataUrl || fallbackUrl));
  }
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
