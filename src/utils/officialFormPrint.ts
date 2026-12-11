import type { BilingualText, Language, SubdomainId, TileIconKey, TileTone, WorkspaceToolId } from '../types/portal';

/**
 * Shared Official Rajasthan Government Form & Order Print / Calculation Utilities.
 * Used across all 19 separate automated official form workspaces & DDO Budget Tracker.
 */

export function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatDateDMY(iso?: string): string {
  if (!iso || !iso.trim()) return '................';
  const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

export function getTodayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calcInclusiveDays(fromIso: string, toIso: string): number {
  if (!fromIso || !toIso) return 0;
  const start = new Date(`${fromIso}T00:00:00`);
  const end = new Date(`${toIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 0;
}

export function addYearsToIso(iso: string, years: number): string {
  const m = iso?.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const y = Number(m[1]) + years;
  return `${y}-${m[2]}-${m[3]}`;
}

const ONES_EN = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS_EN = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsEn(n: number): string {
  if (n < 20) return ONES_EN[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o ? `${TENS_EN[t]} ${ONES_EN[o]}` : TENS_EN[t];
}

export function numberToIndianWordsEn(amount: number): string {
  const n = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  if (n === 0) return 'Rupees Zero Only';
  const parts: string[] = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const hundred = Math.floor((n % 1000) / 100);
  const rest = n % 100;

  if (crore > 0) parts.push(`${twoDigitsEn(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsEn(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsEn(thousand)} Thousand`);
  if (hundred > 0) parts.push(`${ONES_EN[hundred]} Hundred`);
  if (rest > 0) parts.push(twoDigitsEn(rest));

  return `Rupees ${parts.join(' ')} Only`;
}

const HINDI_0_TO_99 = [
  'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ',
  'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पन्द्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
  'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
  'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
  'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
  'पचास', 'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
  'साठ', 'इकसठ', 'बासठ', 'तिरेसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर',
  'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छियत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
  'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी',
  'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे',
];

export function numberToIndianWordsHi(amount: number): string {
  const n = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  if (n === 0) return 'शून्य रुपये मात्र';
  const parts: string[] = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const hundred = Math.floor((n % 1000) / 100);
  const rest = n % 100;

  if (crore > 0) parts.push(`${HINDI_0_TO_99[crore % 100]} करोड़`);
  if (lakh > 0) parts.push(`${HINDI_0_TO_99[lakh]} लाख`);
  if (thousand > 0) parts.push(`${HINDI_0_TO_99[thousand]} हजार`);
  if (hundred > 0) parts.push(`${HINDI_0_TO_99[hundred]} सौ`);
  if (rest > 0) parts.push(HINDI_0_TO_99[rest]);

  return `${parts.join(' ')} रुपये मात्र`;
}

export interface OfficialDocumentPrintOptions {
  title: string;
  orientation?: 'portrait' | 'landscape';
  lang?: Language;
  extraCss?: string;
  fileName?: string;
  skipPreview?: boolean;
}

export interface OfficialHtmlPreviewRequest {
  bodyHtml: string;
  title: string;
  orientation: 'portrait' | 'landscape';
  lang: Language;
  extraCss?: string;
  fileName: string;
}

type OfficialHtmlPreviewListener = (req: OfficialHtmlPreviewRequest) => void;
const officialHtmlPreviewListeners = new Set<OfficialHtmlPreviewListener>();

export function subscribeOfficialHtmlPreview(listener: OfficialHtmlPreviewListener): () => void {
  officialHtmlPreviewListeners.add(listener);
  return () => {
    officialHtmlPreviewListeners.delete(listener);
  };
}

/**
 * Defense-in-depth sanitizer for internally generated official form HTML
 * (all user inputs are already escaped with escapeHtml() before building templates).
 */
export function sanitizeOfficialHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

function slugifyFileName(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${cleaned || 'shalasahayak-official-form'}.pdf`;
}

export const OFFICIAL_DOC_STYLES = `
  .doc-page {
    width: 100%;
    page-break-after: always;
  }
  .doc-page:last-child {
    page-break-after: auto;
  }
  .doc-header {
    text-align: center;
    margin-bottom: 10px;
  }
  .doc-header h1 {
    margin: 0;
    font-size: 15.5px;
    font-weight: 700;
    letter-spacing: 0.01em;
    color: #0f172a;
  }
  .doc-header h2 {
    margin: 3px 0 0;
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
  }
  .doc-header p {
    margin: 2px 0 0;
    font-size: 11px;
    color: #1e293b;
  }
  .order-meta {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin: 8px 0 12px;
    font-weight: 600;
    font-size: 11.5px;
  }
  .order-title {
    text-align: center;
    font-size: 13.5px;
    font-weight: 700;
    text-decoration: underline;
    margin: 8px 0 10px;
  }
  .para {
    text-align: justify;
    margin: 6px 0;
  }
  .indent {
    text-indent: 32px;
  }
  .blank {
    display: inline-block;
    border-bottom: 1px dotted #334155;
    padding: 0 4px;
    min-width: 70px;
    font-weight: 600;
  }
  table.gov-table {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0;
    font-size: 10.5px;
  }
  table.gov-table th,
  table.gov-table td {
    border: 1px solid #1e293b;
    padding: 5px 6px;
    vertical-align: top;
    text-align: left;
    color: #0f172a;
  }
  table.gov-table th {
    background: #f1f5f9;
    font-weight: 700;
    text-align: center;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  table.gov-table td.num,
  table.gov-table th.num {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  table.gov-table td.ctr,
  table.gov-table th.ctr {
    text-align: center;
  }
  table.gov-table tr.total-row td {
    font-weight: 700;
    background: #f8fafc;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .sig-row {
    display: flex;
    justify-content: space-between;
    margin-top: 28px;
    gap: 24px;
    page-break-inside: avoid;
  }
  .sig-right {
    display: flex;
    justify-content: flex-end;
    margin-top: 30px;
    page-break-inside: avoid;
  }
  .sig-block {
    text-align: center;
    min-width: 190px;
    font-size: 11px;
  }
  .sig-block strong {
    display: block;
  }
  .copy-list {
    margin: 8px 0 0;
    padding-left: 20px;
    font-size: 11px;
  }
  .copy-list li {
    margin-bottom: 2px;
  }
  .strike {
    text-decoration: line-through;
    color: #64748b;
  }
  .box-outline {
    border: 1.5px solid #1e293b;
    padding: 12px 14px;
  }
  .small-note {
    font-size: 9.8px;
    color: #334155;
  }
  .foot-ref {
    margin-top: 14px;
    padding-top: 6px;
    border-top: 1px dashed #cbd5e1;
    font-size: 9px;
    color: #64748b;
    display: flex;
    justify-content: space-between;
  }
`;

export function buildOfficialDocumentScopedCss(scopeSelector: string, extraCss?: string): string {
  const combined = `${OFFICIAL_DOC_STYLES}\n${extraCss ?? ''}`;
  // Prefix top-level CSS selectors inside preview modal so styles stay strictly scoped to the A4 sheet
  return combined.replace(/(^|\})\s*([^@{}][^{]*)\{/g, (_match, brace, selectorList) => {
    const scoped = String(selectorList)
      .split(',')
      .map((s) => `${scopeSelector} ${s.trim()}`)
      .join(', ');
    return `${brace}\n${scoped} {`;
  });
}

/**
 * Direct hidden-iframe printer invoked after user verifies the live A4 Preview Modal.
 */
export function printOfficialDocumentHtmlDirect(
  bodyHtml: string,
  options: OfficialDocumentPrintOptions
): void {
  const orientation = options.orientation ?? 'portrait';
  const lang = options.lang ?? 'hi';
  const safeBody = sanitizeOfficialHtml(bodyHtml);

  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(options.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 ${orientation}; margin: 10mm 11mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      font-size: 11.5px;
      line-height: 1.55;
    }
    ${OFFICIAL_DOC_STYLES}
    ${options.extraCss ?? ''}
  </style>
</head>
<body>
  ${safeBody}
  <div class="foot-ref">
    <span>ShalaSahayak.in — Official Format Automation</span>
    <span>Date: ${escapeHtml(formatDateDMY(getTodayISO()))}</span>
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
  setTimeout(triggerPrint, 900);
}

/**
 * Opens the global A4 Preview Modal before printing or downloading any Official Rajasthan
 * Government Order / Statutory Form (falls back to direct print only if skipPreview is true).
 */
export function printOfficialDocumentHtml(
  bodyHtml: string,
  options: OfficialDocumentPrintOptions
): void {
  const orientation = options.orientation ?? 'portrait';
  const lang = options.lang ?? 'hi';
  if (!options.skipPreview && officialHtmlPreviewListeners.size > 0) {
    const req: OfficialHtmlPreviewRequest = {
      bodyHtml: sanitizeOfficialHtml(bodyHtml),
      title: options.title,
      orientation,
      lang,
      extraCss: options.extraCss,
      fileName: options.fileName ?? slugifyFileName(options.title),
    };
    officialHtmlPreviewListeners.forEach((listener) => listener(req));
    return;
  }
  printOfficialDocumentHtmlDirect(bodyHtml, options);
}

// ============================================================================
// SINGLE SOURCE OF TRUTH: ALL 19 AUTOMATED OFFICIAL FORM TOOLS + DDO BUDGET
// ============================================================================

export type OfficialFormCategory = 'finance' | 'leave-service' | 'store-transport';

export interface OfficialFormCatalogEntry {
  id: WorkspaceToolId;
  routePath: string;
  parentSubdomain: SubdomainId;
  category: OfficialFormCategory;
  referencePdfUrl: string;
  referencePdfLabel: string;
  statutoryRef: string;
  title: BilingualText;
  shortTitle: BilingualText;
  description: BilingualText;
  icon: TileIconKey;
  tone: TileTone;
  keywords: string[];
}

export const OFFICIAL_FORM_CATALOG: OfficialFormCatalogEntry[] = [
  // --- FINANCE, PAY, ARREAR & SANCTION ORDERS (7 tools) ---
  {
    id: 'form-pl-retirement',
    routePath: '/pl-retirement-encashment-order-maker',
    parentSubdomain: 'office',
    category: 'finance',
    referencePdfUrl: '/assets/aistudio/PL-Retirement-Order_500489c2.pdf',
    referencePdfLabel: 'PL-Retirement-Order.pdf',
    statutoryRef: 'RSR 244(1) · Head 2071-01-115 · Max 300 Days',
    title: {
      en: 'PL Encashment on Retirement Order (RSR 244)',
      hi: 'सेवानिवृत्ति पर उपार्जित अवकाश नकदीकरण आदेश (RSR 244)',
    },
    shortTitle: { en: 'PL Retirement Order', hi: 'सेवानिवृत्ति PL आदेश' },
    description: {
      en: 'Auto-calculates 300-day PL encashment (Basic + DA + Words) & official Hindi order.',
      hi: '300 दिवस PL नकदीकरण (मूल वेतन + DA + शब्दों में) व आधिकारिक हिंदी आदेश।',
    },
    icon: 'wallet',
    tone: 'emerald',
    keywords: ['pl retirement', 'leave encashment', 'rsr 244', '300 days', '2071', 'सेवानिवृत्ति', 'नकदीकरण'],
  },
  {
    id: 'form-pl-surrender',
    routePath: '/pl-surrender-order-maker',
    parentSubdomain: 'office',
    category: 'finance',
    referencePdfUrl: '/assets/aistudio/PL-Surrender-Order-2_37b0812c.pdf',
    referencePdfLabel: 'PL-Surrender-Order-2.pdf',
    statutoryRef: 'FD Order F.1(12)FD/Rules/2005 dt. 06-02-2009',
    title: {
      en: 'PL Surrender Office Order Maker (15 Days)',
      hi: 'उपार्जित अवकाश समर्पण (PL Surrender) आदेश मेकर',
    },
    shortTitle: { en: 'PL Surrender Order', hi: 'PL समर्पण आदेश' },
    description: {
      en: 'Multi-employee 15-day PL surrender calculation (Basic + DA + remaining PL) & XLSX/PDF.',
      hi: 'बहु-कार्मिक 15 दिवस PL समर्पण गणना (मूल वेतन, DA व शेष PL) व प्रिंटेबल आदेश।',
    },
    icon: 'file-spreadsheet',
    tone: 'amber',
    keywords: ['pl surrender', '15 days', 'block year', 'उपार्जित अवकाश समर्पण', 'समर्पण आदेश'],
  },
  {
    id: 'form-surrender-arrear',
    routePath: '/surrender-arrear-difference-sheet',
    parentSubdomain: 'office',
    category: 'finance',
    referencePdfUrl: '/assets/aistudio/Surender-Arrear-Diff-Sheet_006461d5.pdf',
    referencePdfLabel: 'Surender-Arrear-Diff-Sheet.pdf',
    statutoryRef: 'Due–Drawn Surrender DA / Basic Arrear Sheet',
    title: {
      en: 'Surrender Arrear Difference Sheet Calculator',
      hi: 'सरेंडर एरियर अंतर शीट कैलकुलेटर (Due–Drawn)',
    },
    shortTitle: { en: 'Surrender Arrear Diff', hi: 'सरेंडर एरियर शीट' },
    description: {
      en: 'Auto Due vs Drawn Pay/DA difference, GPF, Income Tax & Net Payable in words + XLSX.',
      hi: 'देय बनाम आहरित वेतन/DA अंतर, GPF, आयकर, शुद्ध भुगतान (शब्दों में) व Excel निर्यात।',
    },
    icon: 'calculator',
    tone: 'indigo',
    keywords: ['surrender arrear', 'diff sheet', 'due drawn', 'gpf', 'income tax', 'सरेंडर एरियर'],
  },
  {
    id: 'form-acp-macp-fixation',
    routePath: '/acp-macp-pay-fixation-order-maker',
    parentSubdomain: 'peeo',
    category: 'finance',
    referencePdfUrl: '/assets/aistudio/ACP-MACP-PAY-FITTING_0fc208cd.pdf',
    referencePdfLabel: 'ACP-MACP-PAY-FITTING.pdf',
    statutoryRef: 'RCS (Revised Pay) Rules 2017 · 30-10-2017 & 09-12-2017',
    title: {
      en: 'ACP / MACP Pay Fixation Office Order Maker',
      hi: 'ACP / MACP वेतन निर्धारण कार्यालय आदेश मेकर',
    },
    shortTitle: { en: 'ACP/MACP Fixation', hi: 'ACP/MACP वेतन निर्धारण' },
    description: {
      en: 'RPS-2017 auto Pay Matrix cell fixation for ACP/MACP I, II, III with Hindi official order.',
      hi: 'RPS-2017 पे-मैट्रिक्स से स्वतः वेतन निर्धारण व 7-कॉलम हिंदी कार्यालय आदेश।',
    },
    icon: 'trending-up',
    tone: 'teal',
    keywords: ['acp', 'macp', 'pay fitting', 'pay fixation', 'rps 2017', 'वेतन निर्धारण'],
  },
  {
    id: 'form-hindi-increment',
    routePath: '/hindi-annual-increment-order-maker',
    parentSubdomain: 'peeo',
    category: 'finance',
    referencePdfUrl: '/assets/aistudio/Increment-Order-2024-hindi_340b3664.pdf',
    referencePdfLabel: 'Increment-Order-2024-hindi.pdf',
    statutoryRef: 'FD F.15(1)FD(Rules)/2017 · 01 July Annual Increment',
    title: {
      en: 'Hindi Annual Increment Order (सामयिक वेतन वृद्धि)',
      hi: 'सामयिक वेतन वृद्धि आदेश मेकर (आधिकारिक हिंदी प्रपत्र)',
    },
    shortTitle: { en: 'Hindi Increment Order', hi: 'हिंदी वेतन वृद्धि आदेश' },
    description: {
      en: '9-column Hindi 1st July increment order auto-calculating next RPS-2017 pay cell + XLSX.',
      hi: '1 जुलाई सामयिक वेतन वृद्धि का 9-कॉलम हिंदी आदेश, स्वतः पे-मैट्रिक्स गणना सहित।',
    },
    icon: 'trending-up',
    tone: 'emerald',
    keywords: ['increment order hindi', '1 july', 'सामयिक वेतन वृद्धि', 'वेतन वृद्धि आदेश हिंदी'],
  },
  {
    id: 'form-hra-sanction',
    routePath: '/hra-sanction-order-maker',
    parentSubdomain: 'peeo',
    category: 'finance',
    referencePdfUrl: '/assets/aistudio/HRA-________-_____e6e644ab.pdf',
    referencePdfLabel: 'HRA-स्वीकृति-आदेश.pdf',
    statutoryRef: 'Rajasthan House Rent Allowance Rules — Rule 5',
    title: {
      en: 'HRA Sanction Office Order Maker (Rule 5)',
      hi: 'मकान किराया भत्ता (HRA) स्वीकृति कार्यालय आदेश मेकर',
    },
    shortTitle: { en: 'HRA Sanction Order', hi: 'HRA स्वीकृति आदेश' },
    description: {
      en: 'Multi-employee Rajasthan HRA Rule-5 sanction order with Local DB import & print PDF.',
      hi: 'राजस्थान HRA नियम-5 अंतर्गत बहु-कार्मिक स्वीकृति कार्यालय आदेश एवं प्रिंट PDF।',
    },
    icon: 'landmark',
    tone: 'sky',
    keywords: ['hra sanction', 'house rent allowance', 'rule 5', 'मकान किराया भत्ता', 'स्वीकृति आदेश'],
  },
  {
    id: 'form-first-bill-checklist',
    routePath: '/new-joinee-first-bill-checklist',
    parentSubdomain: 'office',
    category: 'finance',
    referencePdfUrl: '/assets/aistudio/_____-____-___-___-______1c3d61fb.pdf',
    referencePdfLabel: 'प्रथम-वेतन-बिल-चेक-लिस्ट.pdf',
    statutoryRef: '24-Point DDO New Joinee First Salary Bill Checklist',
    title: {
      en: 'New Joinee First Salary Bill 24-Point Checklist',
      hi: 'नव नियुक्ति कार्मिक प्रथम वेतन बिल 24-बिंदु चैक लिस्ट',
    },
    shortTitle: { en: 'First Bill Checklist', hi: 'प्रथम बिल चैक लिस्ट' },
    description: {
      en: 'Interactive 24-point DDO verification checklist (GPA, Joining, Medical, Police, PRAN) + PDF.',
      hi: 'GPA, शालादर्पण कार्यग्रहण, मेडिकल, पुलिस सत्यापन, PRAN सहित 24-बिंदु चैक लिस्ट।',
    },
    icon: 'file-check',
    tone: 'orange',
    keywords: ['first salary bill', 'new joinee', 'checklist', '24 point', 'प्रथम वेतन बिल', 'चैक लिस्ट'],
  },

  // --- LEAVE, SERVICE, MEDICAL & CERTIFICATE FORMS (10 tools) ---
  {
    id: 'form-children-declaration',
    routePath: '/children-declaration-form',
    parentSubdomain: 'teacher',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/_____-_________358ffbc0.pdf',
    referencePdfLabel: 'संतान-सम्बन्धी.pdf',
    statutoryRef: 'DOP Notification F.7(1)DOP/A-2/96(33/01) dt. 20.06.2001',
    title: {
      en: 'Children Declaration Form (संतान संबंधी घोषणा पत्र)',
      hi: 'संतान संबंधी घोषणा पत्र मेकर (कार्मिक विभाग 2001)',
    },
    shortTitle: { en: 'Children Declaration', hi: 'संतान घोषणा पत्र' },
    description: {
      en: 'Official 31.05.2002 / 01.06.2002 children count tables & competent authority verification.',
      hi: '31.05.2002 तक व 01.06.2002 के पश्चात संतान तालिका सहित आधिकारिक घोषणा पत्र।',
    },
    icon: 'users',
    tone: 'indigo',
    keywords: ['children declaration', 'santan ghoshna', '2001', '2002', 'संतान संबंधी', 'घोषणा पत्र'],
  },
  {
    id: 'form-medical-gazetted',
    routePath: '/medical-sickness-fitness-certificate',
    parentSubdomain: 'teacher',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/Medical-Certificate-Gazzetted_37cabc8f.pdf',
    referencePdfLabel: 'Medical-Certificate-Gazzetted.pdf',
    statutoryRef: 'Gazetted Officer Medical Sickness & Fitness (EN + HI)',
    title: {
      en: 'Gazetted Medical Sickness & Fitness Certificate',
      hi: 'राजपत्रित चिकित्सा (रोग एवं आरोग्य) प्रमाण-पत्र (EN+HI)',
    },
    shortTitle: { en: 'Medical Certificate', hi: 'चिकित्सा प्रमाण-पत्र' },
    description: {
      en: 'Bilingual 2-page Sickness & Fitness Certificate for Gazetted Officers with AMA signature lines.',
      hi: 'राजपत्रित अधिकारियों हेतु अंग्रेज़ी व हिंदी रोग एवं आरोग्य प्रमाण-पत्र।',
    },
    icon: 'shield',
    tone: 'rose',
    keywords: ['medical certificate', 'gazetted', 'sickness', 'fitness', 'रोग प्रमाण पत्र', 'आरोग्य'],
  },
  {
    id: 'form-divyang-conveyance',
    routePath: '/divyang-conveyance-allowance-form',
    parentSubdomain: 'teacher',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/_______-____-_____-_____-______11df8a24.pdf',
    referencePdfLabel: 'विकलांग-वाहन-भत्ता-आवेदन-फॉर्म.pdf',
    statutoryRef: 'Rajasthan Disabled Conveyance Allowance Rules 1976',
    title: {
      en: 'Divyang Conveyance Allowance Application (1976)',
      hi: 'विकलांग वाहन भत्ता स्वीकृति आवेदन पत्र (नियम 1976)',
    },
    shortTitle: { en: 'Divyang Conveyance', hi: 'दिव्यांग वाहन भत्ता' },
    description: {
      en: 'Bikaner Directorate conveyance allowance form with Head & BEO recommendations & enclosures.',
      hi: 'प्रारंभिक शिक्षा निदेशालय बीकानेर प्रारूप — संस्थाप्रधान व BEO अभिशंषा सहित।',
    },
    icon: 'bus',
    tone: 'amber',
    keywords: ['divyang', 'conveyance allowance', 'handicapped', '1976', 'विकलांग वाहन भत्ता'],
  },
  {
    id: 'form-macp-option',
    routePath: '/macp-option-undertaking-form',
    parentSubdomain: 'teacher',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/MACP-_____-_______1__510c00e5.pdf',
    referencePdfLabel: 'MACP-ऑप्शन-फॉर्म.pdf',
    statutoryRef: 'FD Notification F.15(1)FD/Rules/2017Pt dt. 06.10.2023',
    title: {
      en: 'MACP Form of Option & Undertaking (06.10.2023)',
      hi: 'MACP ऑप्शन फॉर्म एवं अंडरटेकिंग मेकर (06.10.2023)',
    },
    shortTitle: { en: 'MACP Option Form', hi: 'MACP ऑप्शन फॉर्म' },
    description: {
      en: 'Sub-Rule (6) MACP option selector (auto-strikes unselected option) + refund undertaking.',
      hi: 'उपनियम (6) के अंतर्गत MACP विकल्प चयन (अचयनित विकल्प स्वतः कट) व अंडरटेकिंग।',
    },
    icon: 'file-check',
    tone: 'emerald',
    keywords: ['macp option', 'undertaking', '06.10.2023', 'sub rule 6', 'एमएसीपी विकल्प'],
  },
  {
    id: 'form-ccl-account',
    routePath: '/ccl-account-ledger-maker',
    parentSubdomain: 'office',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/CCL-Account-Form_51a0f7b7.pdf',
    referencePdfLabel: 'CCL-Account-Form.pdf',
    statutoryRef: 'RSR 103C · 730-Day Child Care Leave Account Proforma',
    title: {
      en: 'Child Care Leave (CCL) Account Ledger (730 Days)',
      hi: 'चाइल्ड केयर लीव (CCL) लेखा प्रपत्र (730 दिवस बैलेंस)',
    },
    shortTitle: { en: 'CCL Account Ledger', hi: 'CCL लेखा रजिस्टर' },
    description: {
      en: '6-column CCL Service Book account table with auto inclusive days & 730-day running balance.',
      hi: '6-कॉलम CCL सेवा पुस्तिका लेखा तालिका — स्वतः दिवस व 730 दिवस शेष गणना सहित।',
    },
    icon: 'table',
    tone: 'sky',
    keywords: ['ccl account', 'child care leave', '730 days', 'balance', 'चाइल्ड केयर लीव खाता'],
  },
  {
    id: 'form-ccl-application',
    routePath: '/ccl-application-form-maker',
    parentSubdomain: 'teacher',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/CCL-Application_c0b019bb.pdf',
    referencePdfLabel: 'CCL-Application.pdf',
    statutoryRef: '14-Point Child Care Leave Application Proforma',
    title: {
      en: 'Child Care Leave (CCL) Application Form (14-Point)',
      hi: 'चाइल्ड केयर लीव (CCL) आवेदन पत्र मेकर (14-बिंदु)',
    },
    shortTitle: { en: 'CCL Application', hi: 'CCL आवेदन पत्र' },
    description: {
      en: 'Auto-calculates child 18th birthday & leave duration with Controlling Officer remarks block.',
      hi: 'संतान के 18 वर्ष पूर्ण होने की तिथि व अवकाश दिवस स्वतः गणना सहित 14-बिंदु आवेदन।',
    },
    icon: 'mail',
    tone: 'rose',
    keywords: ['ccl application', 'child care leave form', '18 years', 'सी सी एल आवेदन'],
  },
  {
    id: 'form-leave-sanction',
    routePath: '/leave-sanction-office-order-maker',
    parentSubdomain: 'peeo',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/_____-________-_______-_________0809aeae.pdf',
    referencePdfLabel: 'अवकाश-स्वीकृति-फॉर्मेट-संस्थापन.pdf',
    statutoryRef: 'Rajasthan Service Rules (RSR) — Leave Sanction Order',
    title: {
      en: 'Leave Sanction Office Order Maker (RSR)',
      hi: 'अवकाश स्वीकृति कार्यालय आदेश मेकर (RSR संस्थापन)',
    },
    shortTitle: { en: 'Leave Sanction Order', hi: 'अवकाश स्वीकृति आदेश' },
    description: {
      en: 'Generate multi-employee PL/HPL/Medical/CCL sanction orders with auto days & Copy To.',
      hi: 'PL/HPL/मेडिकल/CCL अवकाश स्वीकृति कार्यालय आदेश — स्वतः दिवस व प्रतिलिपि सहित।',
    },
    icon: 'calendar',
    tone: 'teal',
    keywords: ['leave sanction', 'office order', 'rsr', 'अवकाश स्वीकृति', 'कार्यालय आदेश'],
  },
  {
    id: 'form-life-certificate',
    routePath: '/life-non-employment-certificate-maker',
    parentSubdomain: 'useful',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/Life-certificate_2ec9c8d3.pdf',
    referencePdfLabel: 'Life-certificate.pdf',
    statutoryRef: 'Annexure IV — Life, Non-Employment & Non-Remarriage (HI+EN)',
    title: {
      en: 'Life, Non-Employment & Non-Remarriage Certificate',
      hi: 'जीवन प्रमाण-पत्र / पुनर्नियोजन व पुनर्विवाह घोषणा (Annexure IV)',
    },
    shortTitle: { en: 'Life Certificate', hi: 'जीवन प्रमाण-पत्र' },
    description: {
      en: '2-page Pensioner Life Certificate (Hindi + English Annexure IV Parts I, II & III) PDF.',
      hi: 'पेंशनर हेतु हिंदी जीवन प्रमाण-पत्र व अंग्रेज़ी Annexure IV (भाग I, II, III) PDF।',
    },
    icon: 'award',
    tone: 'indigo',
    keywords: ['life certificate', 'ppo', 'pensioner', 'annexure iv', 'जीवन प्रमाण पत्र'],
  },
  {
    id: 'form-ga-141',
    routePath: '/ga-141-continuous-service-certificate',
    parentSubdomain: 'office',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/GA-141_d80030fe.pdf',
    referencePdfLabel: 'GA-141.pdf',
    statutoryRef: 'Form GA-141 · Continuous & Qualifying Service Certificate',
    title: {
      en: 'GA-141 Continuous & Qualifying Service Certificate',
      hi: 'GA-141 निरन्तर एवं योग्य सेवा प्रमाण-पत्र मेकर',
    },
    shortTitle: { en: 'GA-141 Service Cert', hi: 'GA-141 सेवा प्रमाण-पत्र' },
    description: {
      en: 'Multi-period emoluments table (auto Basic+DA+HRA totals), interruptions & DDO attestation.',
      hi: 'अवधि-वार वेतन विवरण (स्वतः Basic+DA+HRA योग), सेवा व्यवधान व DDO प्रमाणन।',
    },
    icon: 'file-check',
    tone: 'emerald',
    keywords: ['ga 141', 'ga-141', 'qualifying service', 'continuous service', 'निरन्तर एवं योग्य सेवा'],
  },
  {
    id: 'form-ga-90-absentee',
    routePath: '/ga-90-absentee-statement-maker',
    parentSubdomain: 'office',
    category: 'leave-service',
    referencePdfUrl: '/assets/aistudio/GA-90-Absentee-Statement_9449514a.pdf',
    referencePdfLabel: 'GA-90-Absentee-Statement.pdf',
    statutoryRef: 'Form GA-90 (New GA-40) · GFAR 194 / Rule 154',
    title: {
      en: 'GA-90 / GA-40 Absentee Statement (Landscape)',
      hi: 'GA-90 (GA-40) अनुपस्थिति विवरण-पत्रक (GFAR 194)',
    },
    shortTitle: { en: 'GA-90 Absentee Sheet', hi: 'GA-90 अनुपस्थिति पत्रक' },
    description: {
      en: 'Official 14-column landscape Absentee & Officiating Statement with AG columns & XLSX/PDF.',
      hi: 'आधिकारिक 14-कॉलम लैंडस्केप अनुपस्थिति एवं कार्यवाहक विवरण-पत्रक + Excel/PDF।',
    },
    icon: 'table',
    tone: 'orange',
    keywords: ['ga 90', 'ga-90', 'ga 40', 'absentee statement', 'gfar 194', 'अनुपस्थिति विवरण'],
  },

  // --- STORE CONDEMNATION & TRANSPORT VOUCHER PACKS (2 tools) ---
  {
    id: 'form-sr-5-6-7',
    routePath: '/sr-5-6-7-unserviceable-store-register',
    parentSubdomain: 'office',
    category: 'store-transport',
    referencePdfUrl: '/assets/aistudio/SR_5_6_7_1b9971b4.pdf',
    referencePdfLabel: 'SR_5_6_7.pdf',
    statutoryRef: 'GF&AR Part II — SR-5 (17i), SR-6 (21ii) & SR-7 (23iii)',
    title: {
      en: 'SR-5, SR-6 & SR-7 Unserviceable Store & Auction Pack',
      hi: 'SR-5, SR-6 व SR-7 अनुपयोगी सामान निस्तारण व नीलामी रजिस्टर',
    },
    shortTitle: { en: 'SR-5 / 6 / 7 Store Pack', hi: 'SR-5 / 6 / 7 निस्तारण' },
    description: {
      en: 'Auto-synced 3-form condemnation pack (SR-5 Register, SR-6 Survey, SR-7 Sale) + 3-sheet XLSX.',
      hi: 'SR-5 रजिस्टर, SR-6 सर्वेक्षण व SR-7 विक्रय लेखा (स्वतः सिंक + 3-शीट Excel/PDF)।',
    },
    icon: 'briefcase',
    tone: 'amber',
    keywords: ['sr 5', 'sr 6', 'sr 7', 'unserviceable', 'condemnation', 'auction', 'gfar', 'अनुपयोगी सामान'],
  },
  {
    id: 'form-transport-voucher',
    routePath: '/transport-voucher-forms-uc-maker',
    parentSubdomain: 'incharge',
    category: 'store-transport',
    referencePdfUrl: '/assets/aistudio/Transport-Voucher-Guideline-2024-25_0584c648.pdf',
    referencePdfLabel: 'Transport-Voucher-Guideline-2024-25.pdf',
    statutoryRef: 'Rajasthan School Shiksha Parishad · Prapatra 1-B, 2-A, 2-B, 3 & UC',
    title: {
      en: 'Transport Voucher Pack (Prapatra 1-B, 2-A, 2-B, 3 & UC)',
      hi: 'ट्रांसपोर्ट वाउचर संपूर्ण प्रपत्र पैक (1-ख, 2-क, 2-ख, 3 व UC)',
    },
    shortTitle: { en: 'Transport Voucher Pack', hi: 'ट्रांसपोर्ट वाउचर प्रपत्र' },
    description: {
      en: 'Complete 4-part SMC/SDMC student voucher pack + PEEO/Block UC with auto sums & XLSX/PDF.',
      hi: 'प्रपत्र 1-ख, 2-क, 2-ख, 3 एवं उपयोगिता प्रमाण-पत्र (UC) — स्वतः योग व Excel/PDF।',
    },
    icon: 'bus',
    tone: 'teal',
    keywords: ['transport voucher', 'prapatra 1', 'prapatra 2', 'prapatra 3', 'uc', 'ट्रांसपोर्ट वाउचर'],
  },
];

export function getOfficialFormEntry(id: WorkspaceToolId): OfficialFormCatalogEntry | undefined {
  return OFFICIAL_FORM_CATALOG.find((item) => item.id === id);
}
