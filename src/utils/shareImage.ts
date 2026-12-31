import type { Language } from '../types/portal';
import { loadLogoDataUrl } from './pdfExport';

export type ShareImageFormat = 'landscape' | 'square';

export interface PageSnapshotHighlight {
  label: string;
  value: string;
}

export interface PageSnapshot {
  badge: string;
  summary: string;
  highlights: PageSnapshotHighlight[];
}

export interface GenerateShareImageOptions {
  title: string;
  url: string;
  lang: Language;
  format: ShareImageFormat;
  badge?: string;
  summary?: string;
  highlights?: PageSnapshotHighlight[];
  includeHighlights?: boolean;
}

export interface GeneratedShareImage {
  blob: Blob;
  dataUrl: string;
  fileName: string;
  width: number;
  height: number;
}

function cleanText(raw: string | null | undefined, maxLen = 140): string {
  if (!raw) return '';
  const collapsed = raw.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= maxLen) return collapsed;
  return `${collapsed.slice(0, maxLen - 1).trimEnd()}…`;
}

function inferBadge(url: string, lang: Language): string {
  const isHi = lang === 'hi';
  let path = '';
  try {
    path = new URL(url, 'https://shalasahayak.in').pathname.toLowerCase();
  } catch {
    path = url.toLowerCase();
  }

  if (path.includes('calculator') || path.includes('macp') || path.includes('tax') || path.includes('arrear') || path.includes('pension') || path.includes('mdm')) {
    return isHi ? 'कैलकुलेटर · लाइव स्नैपशॉट' : 'Calculator · Live Snapshot';
  }
  if (path.includes('/blog')) {
    return isHi ? 'गाइड व ब्लॉग' : 'Guide & Blog';
  }
  if (path.includes('/portal')) {
    return isHi ? 'आधिकारिक पोर्टल गाइड' : 'Official Portal Guide';
  }
  if (path.includes('/circular')) {
    return isHi ? 'विभागीय परिपत्र' : 'Dept. Circular';
  }
  if (path.includes('/shivira')) {
    return isHi ? 'शिविरा पंचांग' : 'Shivira Calendar';
  }
  if (path.includes('/contributor')) {
    return isHi ? 'शिक्षक योगदानकर्ता' : 'Teacher Contributor';
  }
  if (path.includes('/utility') || path.includes('/tool') || path.includes('/formats')) {
    return isHi ? 'विद्यालय टूल' : 'School Tool';
  }
  return isHi ? 'शाला सहायक · राजस्थान' : 'ShalaSahayak · Rajasthan';
}

function isElementVisible(el: HTMLElement): boolean {
  if (el.offsetParent === null && el.tagName !== 'BODY') return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
    return false;
  }
  return true;
}

/**
 * Safely extracts a clean summary and up to 3 visible numeric/metric snapshots
 * from the active page's <main> content (no HTML injection, ignores hidden/nav regions).
 */
export function capturePageSnapshot(url: string, lang: Language): PageSnapshot {
  const isHi = lang === 'hi';
  const badge = inferBadge(url, lang);

  if (typeof document === 'undefined') {
    return {
      badge,
      summary: isHi
        ? 'राजस्थान के शिक्षकों के लिए त्वरित व सटीक ऑनलाइन टूल और मार्गदर्शन।'
        : 'Free online tools, calculators & official guides for Rajasthan teachers.',
      highlights: [],
    };
  }

  // 1. Summary from meta description or first clean paragraph inside <main>
  let summary = '';
  const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content;
  const mainEl = document.querySelector<HTMLElement>('main') || document.body;

  const paragraphs = Array.from(mainEl.querySelectorAll<HTMLElement>('p'));
  for (const p of paragraphs) {
    if (p.closest('nav, header, footer, [role="region"][aria-label*="Share"], [role="region"][aria-label*="साझा"], [role="dialog"]')) {
      continue;
    }
    if (!isElementVisible(p)) continue;
    const text = cleanText(p.textContent, 165);
    if (text.length >= 36 && !text.includes('shalasahayak.in')) {
      summary = text;
      break;
    }
  }
  if (!summary && metaDesc) {
    summary = cleanText(metaDesc, 165);
  }
  if (!summary) {
    summary = isHi
      ? 'राजस्थान शिक्षा विभाग के लिए द्विभाषी टूल, कैलकुलेटर व प्रिंटेबल प्रपत्र।'
      : 'Bilingual Rajasthan school utility with live calculations & print-ready output.';
  }

  // 2. Capture up to 3 crisp visible KPI/result snapshots from cards/readouts
  const highlights: PageSnapshotHighlight[] = [];
  const seenValues = new Set<string>();
  const valueRegex = /(₹\s?[\d,]+(?:\.\d+)?|\b\d+(?:\.\d+)?\s*%|\b\d{1,3}(?:,\d{2,3})+\b)/;

  const candidateEls = Array.from(
    mainEl.querySelectorAll<HTMLElement>('div, section, article, li, tr, dl > div')
  ).slice(0, 400);

  for (const el of candidateEls) {
    if (highlights.length >= 3) break;
    if (el.closest('nav, header, footer, [role="dialog"], [role="region"][aria-label*="Share"], [role="region"][aria-label*="साझा"], script, style, button')) {
      continue;
    }
    if (!isElementVisible(el)) continue;

    // Look for compact 2-child metric pairs (label + prominent numeric/currency value)
    const directChildren = Array.from(el.children).filter(
      (ch): ch is HTMLElement => ch instanceof HTMLElement && isElementVisible(ch)
    );
    if (directChildren.length === 2) {
      const a = cleanText(directChildren[0].textContent, 42);
      const b = cleanText(directChildren[1].textContent, 28);
      if (
        a.length >= 2 &&
        a.length <= 36 &&
        b.length >= 2 &&
        b.length <= 24 &&
        valueRegex.test(b) &&
        !valueRegex.test(a)
      ) {
        const key = `${a.toLowerCase()}|${b.toLowerCase()}`;
        if (!seenValues.has(key) && !seenValues.has(b.toLowerCase())) {
          seenValues.add(key);
          seenValues.add(b.toLowerCase());
          highlights.push({ label: a, value: b });
        }
      }
    }
  }

  return { badge, summary, highlights };
}

function displayShortUrl(url: string): string {
  try {
    const parsed = new URL(url, 'https://shalasahayak.in');
    const host = parsed.host.replace(/^www\./, '');
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    const raw = `${host}${path}`;
    return raw.length > 62 ? `${raw.slice(0, 59)}…` : raw;
  } catch {
    return url.length > 62 ? `${url.slice(0, 59)}…` : url;
  }
}

function buildSafeFileName(title: string, format: ShareImageFormat): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const base = slug || 'shalasahayak-card';
  return `${base}-${format === 'square' ? '1080' : '1200x630'}.png`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        current = rest;
        break;
      }
      current = words[i];
    }
  }
  lines.push(current);

  if (lines.length > maxLines) {
    lines.length = maxLines;
  }

  // Ellipsize final line if it overflows maxWidth
  const lastIdx = lines.length - 1;
  if (lastIdx >= 0 && ctx.measureText(lines[lastIdx]).width > maxWidth) {
    let trimmed = lines[lastIdx];
    while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1).trimEnd();
    }
    lines[lastIdx] = `${trimmed}…`;
  }

  return lines;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function waitForFontsBrief(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1400)),
    ]);
  } catch {
    // Proceed even if font readiness rejects
  }
}

export async function generateToolShareImageBlob(
  options: GenerateShareImageOptions
): Promise<GeneratedShareImage> {
  await waitForFontsBrief();

  const isSquare = options.format === 'square';
  const width = isSquare ? 1080 : 1200;
  const height = isSquare ? 1080 : 630;
  const isHi = options.lang === 'hi';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available');
  }

  const fontFamily = '"Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

  // Background frame gradient (ShalaSahayak Executive Navy -> Deep Indigo)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(0.55, '#1e1b4b');
  bgGrad.addColorStop(1, '#111827');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative soft radial glows
  const glowA = ctx.createRadialGradient(width * 0.88, height * 0.14, 20, width * 0.88, height * 0.14, 340);
  glowA.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
  glowA.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, width, height);

  const glowB = ctx.createRadialGradient(width * 0.12, height * 0.9, 20, width * 0.12, height * 0.9, 320);
  glowB.addColorStop(0, 'rgba(253, 231, 133, 0.16)');
  glowB.addColorStop(1, 'rgba(253, 231, 133, 0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, width, height);

  // Crisp inner white snapshot card
  const pad = isSquare ? 52 : 40;
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // Clip content inside card so buttercup accent strip stays cleanly aligned
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.clip();

  // Top buttercup + indigo dual accent stripe
  const stripeGrad = ctx.createLinearGradient(cardX, 0, cardX + cardW, 0);
  stripeGrad.addColorStop(0, '#3730a3');
  stripeGrad.addColorStop(0.6, '#4f46e5');
  stripeGrad.addColorStop(1, '#fde785');
  ctx.fillStyle = stripeGrad;
  ctx.fillRect(cardX, cardY, cardW, 10);

  const innerPadX = isSquare ? 56 : 52;
  const contentX = cardX + innerPadX;
  const contentW = cardW - innerPadX * 2;
  let cursorY = cardY + (isSquare ? 54 : 44);

  // Brand Header Row: Logo + ShalaSahayak.in + Badge
  const logoSize = isSquare ? 72 : 62;
  const logoCenterX = contentX + logoSize / 2;
  const logoCenterY = cursorY + logoSize / 2;

  ctx.save();
  ctx.beginPath();
  ctx.arc(logoCenterX, logoCenterY, logoSize / 2, 0, Math.PI * 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();
  ctx.clip();

  const logoDataUrl = await loadLogoDataUrl();
  if (logoDataUrl) {
    const logoImg = await loadHtmlImage(logoDataUrl);
    if (logoImg) {
      ctx.drawImage(logoImg, contentX + 4, cursorY + 4, logoSize - 8, logoSize - 8);
    }
  } else {
    ctx.fillStyle = '#3730a3';
    ctx.font = `800 ${isSquare ? 28 : 24}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SS', logoCenterX, logoCenterY + 1);
  }
  ctx.restore();

  // Brand name & domain
  const brandTextX = contentX + logoSize + 18;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 ${isSquare ? 30 : 25}px ${fontFamily}`;
  ctx.fillText(isHi ? 'शाला सहायक' : 'ShalaSahayak', brandTextX, cursorY + (isSquare ? 33 : 29));

  ctx.fillStyle = '#64748b';
  ctx.font = `600 ${isSquare ? 18 : 16}px ${fontFamily}`;
  ctx.fillText('shalasahayak.in · Rajasthan School Portal', brandTextX, cursorY + (isSquare ? 59 : 51));

  // Right-aligned category chip
  const badgeText = (options.badge || inferBadge(options.url, options.lang)).trim();
  ctx.font = `700 ${isSquare ? 17 : 15}px ${fontFamily}`;
  const badgeTextW = ctx.measureText(badgeText).width;
  const badgePadX = 18;
  const badgeH = isSquare ? 42 : 36;
  const badgeW = Math.min(badgeTextW + badgePadX * 2, isSquare ? 340 : 320);
  const badgeX = contentX + contentW - badgeW;
  const badgeY = cursorY + (logoSize - badgeH) / 2;

  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2);
  ctx.fillStyle = '#eef2ff';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#c7d2fe';
  ctx.stroke();

  ctx.fillStyle = '#3730a3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1, badgeW - 18);

  cursorY += logoSize + (isSquare ? 34 : 26);

  // Subtle hairline divider
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(contentX, cursorY, contentW, 1.5);
  cursorY += isSquare ? 42 : 32;

  // Main Page / Tool Title
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#0f172a';
  const titleFontSize = isSquare ? 48 : 40;
  const titleLineHeight = isSquare ? 62 : 52;
  ctx.font = `800 ${titleFontSize}px ${fontFamily}`;
  const titleLines = wrapTextLines(ctx, options.title || 'ShalaSahayak.in', contentW, isSquare ? 3 : 2);
  for (const line of titleLines) {
    ctx.fillText(line, contentX, cursorY);
    cursorY += titleLineHeight;
  }

  cursorY += isSquare ? 20 : 14;

  // Summary / Snapshot Caption Box
  const footerHeight = isSquare ? 104 : 84;
  const availableBottom = cardY + cardH - footerHeight;
  const summaryText = cleanText(options.summary, isSquare ? 260 : 210);
  const showHighlights =
    options.includeHighlights !== false &&
    Array.isArray(options.highlights) &&
    options.highlights.length > 0;

  if (summaryText) {
    ctx.font = `500 ${isSquare ? 25 : 21}px ${fontFamily}`;
    const sumLineH = isSquare ? 38 : 32;
    const maxSumLines = showHighlights ? (isSquare ? 4 : 3) : isSquare ? 6 : 4;
    const sumLines = wrapTextLines(ctx, summaryText, contentW - 44, maxSumLines);

    const boxPadY = isSquare ? 24 : 18;
    const boxH = Math.min(sumLines.length * sumLineH + boxPadY * 2, availableBottom - cursorY - (showHighlights ? 155 : 24));
    if (boxH >= 60) {
      drawRoundedRect(ctx, contentX, cursorY, contentW, boxH, 20);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      ctx.fillStyle = '#334155';
      let sy = cursorY + boxPadY;
      for (const line of sumLines) {
        if (sy + sumLineH > cursorY + boxH + 4) break;
        ctx.fillText(line, contentX + 22, sy);
        sy += sumLineH;
      }
      cursorY += boxH + (isSquare ? 28 : 22);
    }
  }

  // Live Snapshot KPI Highlights (from active calculator/tool DOM)
  if (showHighlights && options.highlights) {
    const items = options.highlights.slice(0, 3);
    const remaining = availableBottom - cursorY - 22;
    if (remaining >= 96) {
      const gap = 18;
      const tileW = (contentW - gap * (items.length - 1)) / items.length;
      const tileH = Math.min(isSquare ? 132 : 104, remaining);

      items.forEach((item, i) => {
        const tx = contentX + i * (tileW + gap);
        drawRoundedRect(ctx, tx, cursorY, tileW, tileH, 18);
        ctx.fillStyle = i === 0 ? '#eef2ff' : '#fffbeb';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = i === 0 ? '#c7d2fe' : '#fde68a';
        ctx.stroke();

        ctx.fillStyle = i === 0 ? '#3730a3' : '#92400e';
        ctx.font = `700 ${isSquare ? 18 : 15}px ${fontFamily}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(cleanText(item.label, 28), tx + 20, cursorY + (isSquare ? 24 : 18), tileW - 40);

        ctx.fillStyle = '#0f172a';
        ctx.font = `800 ${isSquare ? 34 : 28}px ${fontFamily}`;
        ctx.fillText(cleanText(item.value, 22), tx + 20, cursorY + (isSquare ? 62 : 49), tileW - 40);
      });

      cursorY += tileH;
    }
  }

  // Footer Direct Link Strip
  const footerY = cardY + cardH - footerHeight;
  ctx.fillStyle = '#111827';
  ctx.fillRect(cardX, footerY, cardW, footerHeight);

  // Subtle gold hairline separating footer
  ctx.fillStyle = '#fde785';
  ctx.fillRect(cardX, footerY, cardW, 3);

  const shortUrl = displayShortUrl(options.url);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde785';
  ctx.font = `700 ${isSquare ? 17 : 15}px ${fontFamily}`;
  ctx.fillText(
    isHi ? 'सीधा लिंक खोलें / Share Link' : 'DIRECT TOOL LINK',
    contentX,
    footerY + footerHeight * 0.34
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${isSquare ? 23 : 21}px ${fontFamily}`;
  ctx.fillText(shortUrl, contentX, footerY + footerHeight * 0.67, contentW - 245);

  // Right-side CTA badge inside footer
  const ctaLabel = isHi ? 'उपयोग करें →' : 'Open Tool →';
  const ctaW = isSquare ? 195 : 180;
  const ctaH = isSquare ? 50 : 44;
  const ctaX = contentX + contentW - ctaW;
  const ctaY = footerY + (footerHeight - ctaH) / 2;

  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, ctaH / 2);
  ctx.fillStyle = '#fde785';
  ctx.fill();

  ctx.fillStyle = '#111827';
  ctx.font = `800 ${isSquare ? 20 : 18}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ctaLabel, ctaX + ctaW / 2, ctaY + ctaH / 2 + 1);

  ctx.restore();

  const fileName = buildSafeFileName(options.title, options.format);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to render PNG image'))),
      'image/png',
      0.95
    );
  });
  const dataUrl = canvas.toDataURL('image/png', 0.95);

  return { blob, dataUrl, fileName, width, height };
}

export function saveBlobDownload(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
