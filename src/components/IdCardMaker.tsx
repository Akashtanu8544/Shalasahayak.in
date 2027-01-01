import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Printer,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { triggerHaptic } from '../utils/haptics';
import { DEFAULT_SITE_ORIGIN } from '../utils/siteConstants';

interface IdCardMakerProps {
  lang: Language;
  onBack?: () => void;
  onNavigatePath?: (href: string) => void;
}

type CardOrientation = 'vertical' | 'horizontal';
type CardLang = 'bilingual' | 'en' | 'hi';
type CardThemeId = 'jaipur' | 'jodhpur' | 'udaipur' | 'jaisalmer' | 'bikaner' | 'navy';

type HideableField =
  | 'photo'
  | 'gender'
  | 'dob'
  | 'department'
  | 'employeeId'
  | 'post'
  | 'postingPlace'
  | 'mobile'
  | 'uniqueNo';

interface IdCardData {
  name: string;
  gender: 'Male' | 'Female' | 'Other' | '';
  dob: string;
  department: string;
  employeeId: string;
  post: string;
  postingPlace: string;
  mobile: string;
  photoDataUrl: string;
  uniqueNo: string;
  bloodGroup: string;
  orientation: CardOrientation;
  cardLang: CardLang;
  themeId: CardThemeId;
  photoShape: 'rounded' | 'circle';
  hidden: Record<HideableField, boolean>;
}

const STORAGE_KEY = 'shalasahayak_id_card_v1';

const CARD_THEMES: Record<
  CardThemeId,
  {
    nameEn: string;
    nameHi: string;
    primary: string;
    primaryDark: string;
    accent: string;
    softBg: string;
    border: string;
    dot: string;
  }
> = {
  jaipur: {
    nameEn: 'Jaipur',
    nameHi: 'जयपुर',
    primary: '#b4435f',
    primaryDark: '#7c253d',
    accent: '#d97706',
    softBg: '#fff8f6',
    border: '#f0cfd6',
    dot: 'rgba(180, 67, 95, 0.08)',
  },
  jodhpur: {
    nameEn: 'Jodhpur',
    nameHi: 'जोधपुर',
    primary: '#1d4ed8',
    primaryDark: '#1e3a8a',
    accent: '#0284c7',
    softBg: '#f4f8ff',
    border: '#c7dbff',
    dot: 'rgba(29, 78, 216, 0.08)',
  },
  udaipur: {
    nameEn: 'Udaipur',
    nameHi: 'उदयपुर',
    primary: '#0f766e',
    primaryDark: '#115e59',
    accent: '#059669',
    softBg: '#f2fbf9',
    border: '#bce7e1',
    dot: 'rgba(15, 118, 110, 0.08)',
  },
  jaisalmer: {
    nameEn: 'Jaisalmer',
    nameHi: 'जैसलमेर',
    primary: '#b45309',
    primaryDark: '#78350f',
    accent: '#d97706',
    softBg: '#fffbf0',
    border: '#f3ddaa',
    dot: 'rgba(180, 83, 9, 0.09)',
  },
  bikaner: {
    nameEn: 'Bikaner',
    nameHi: 'बीकानेर',
    primary: '#991b1b',
    primaryDark: '#7f1d1d',
    accent: '#c2410c',
    softBg: '#fff7f5',
    border: '#f2cdc5',
    dot: 'rgba(153, 27, 27, 0.08)',
  },
  navy: {
    nameEn: 'Royal Navy',
    nameHi: 'रॉयल नेवी',
    primary: '#111827',
    primaryDark: '#030712',
    accent: '#eab308',
    softBg: '#f8fafc',
    border: '#cbd5e1',
    dot: 'rgba(17, 24, 39, 0.07)',
  },
};

const DEPARTMENT_PRESETS = [
  'Education Department (शिक्षा विभाग)',
  'Medical & Health Department',
  'Rajasthan Police',
  'Revenue Department',
  'Panchayati Raj Department',
  'Finance Department',
  'Public Works Department (PWD)',
  'Agriculture Department',
  'Social Justice & Empowerment',
  'Women & Child Development',
];

function generateUniqueCardNo(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint8Array(6);
    crypto.getRandomValues(arr);
    for (let i = 0; i < arr.length; i++) {
      rand += chars[arr[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      rand += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `SS-RJ-${year}-${rand}`;
}

function defaultHiddenState(): Record<HideableField, boolean> {
  return {
    photo: false,
    gender: false,
    dob: false,
    department: false,
    employeeId: false,
    post: false,
    postingPlace: false,
    mobile: false,
    uniqueNo: false,
  };
}

function createInitialData(): IdCardData {
  return {
    name: '',
    gender: '',
    dob: '',
    department: 'Education Department (शिक्षा विभाग)',
    employeeId: '',
    post: '',
    postingPlace: '',
    mobile: '',
    photoDataUrl: '',
    uniqueNo: generateUniqueCardNo(),
    bloodGroup: '',
    orientation: 'vertical',
    cardLang: 'bilingual',
    themeId: 'jodhpur',
    photoShape: 'rounded',
    hidden: defaultHiddenState(),
  };
}

function loadSavedCard(): IdCardData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    const parsed = JSON.parse(raw) as Partial<IdCardData>;
    return {
      ...createInitialData(),
      ...parsed,
      uniqueNo: parsed.uniqueNo || generateUniqueCardNo(),
      hidden: { ...defaultHiddenState(), ...(parsed.hidden || {}) },
    };
  } catch {
    return createInitialData();
  }
}

function formatDobDisplay(iso: string): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function formatGenderLabel(g: IdCardData['gender'], cardLang: CardLang): string {
  if (!g) return '—';
  const map: Record<'Male' | 'Female' | 'Other', { en: string; hi: string }> = {
    Male: { en: 'Male', hi: 'पुरुष' },
    Female: { en: 'Female', hi: 'महिला' },
    Other: { en: 'Other', hi: 'अन्य' },
  };
  const m = map[g];
  if (cardLang === 'hi') return m.hi;
  if (cardLang === 'en') return m.en;
  return `${m.en} / ${m.hi}`;
}

function compressPhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const maxSide = 420;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const words = text.split(/\s+/);
  let line = '';
  let drawn = 0;
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      drawn++;
      if (drawn >= maxLines) {
        ctx.fillText(line, x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const ir = img.width / img.height;
  const tr = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (ir > tr) {
    sw = img.height * tr;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / tr;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/** Deterministic mini verification barcode matrix derived from Unique Card No. */
function drawUniqueBarcode(
  ctx: CanvasRenderingContext2D,
  code: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars = 26;
  const step = w / bars;
  for (let i = 0; i < bars; i++) {
    const bit = ((hash >>> (i % 28)) ^ (code.charCodeAt(i % code.length) >> (i % 5))) & 1;
    const isGuard = i === 0 || i === 1 || i === bars - 1 || i === bars - 2;
    if (bit || isGuard) {
      ctx.fillRect(x + i * step, y, Math.max(1.5, step * (isGuard ? 0.72 : 0.62)), h);
    }
  }
  ctx.restore();
}

async function renderIdCardToCanvas(data: IdCardData): Promise<HTMLCanvasElement> {
  const theme = CARD_THEMES[data.themeId];
  const isVert = data.orientation === 'vertical';
  const W = isVert ? 680 : 1020;
  const H = isVert ? 1060 : 650;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const fontFam = '"Anek Devanagari", system-ui, -apple-system, sans-serif';

  // Ensure web fonts loaded when available
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback font
    }
  }

  let loadedPhoto: HTMLImageElement | null = null;
  if (data.photoDataUrl && !data.hidden.photo) {
    loadedPhoto = await new Promise<HTMLImageElement | null>((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = data.photoDataUrl;
    });
  }

  // Card Outer Clip + Soft Background
  drawRoundedRect(ctx, 0, 0, W, H, 36);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = theme.softBg;
  ctx.fillRect(0, 0, W, H);

  // Heritage Dotted Pattern
  ctx.fillStyle = theme.dot;
  for (let gx = 16; gx < W; gx += 26) {
    for (let gy = 16; gy < H; gy += 26) {
      ctx.beginPath();
      ctx.arc(gx, gy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top Header Band
  const headerH = isVert ? 178 : 138;
  const grad = ctx.createLinearGradient(0, 0, W, headerH);
  grad.addColorStop(0, theme.primaryDark);
  grad.addColorStop(1, theme.primary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, headerH);

  // Subtle Tricolor Ribbon Accent Strip
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, headerH - 12, W / 3, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(W / 3, headerH - 12, W / 3, 6);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect((W * 2) / 3, headerH - 12, W / 3, 6);
  ctx.fillStyle = theme.accent;
  ctx.fillRect(0, headerH - 6, W, 6);

  // Centered Header Text: Rajasthan Government
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde68a';
  ctx.font = `700 ${isVert ? 20 : 17}px ${fontFam}`;
  ctx.fillText(
    data.cardLang === 'hi'
      ? 'राजस्थान सरकार'
      : data.cardLang === 'en'
        ? 'GOVERNMENT OF RAJASTHAN'
        : 'राजस्थान सरकार',
    W / 2,
    isVert ? 48 : 36
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${isVert ? 38 : 32}px ${fontFam}`;
  ctx.fillText(
    data.cardLang === 'hi' ? 'राजकीय कर्मचारी पहचान पत्र' : 'Rajasthan Government',
    W / 2,
    isVert ? 94 : 74
  );

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = `600 ${isVert ? 19 : 16}px ${fontFam}`;
  ctx.fillText(
    data.cardLang === 'en'
      ? 'EMPLOYEE IDENTITY CARD'
      : data.cardLang === 'hi'
        ? 'डिजिटल पहचान पत्र प्रारूप'
        : 'Employee Identity Card · पहचान पत्र',
    W / 2,
    isVert ? 136 : 107
  );

  // Collect visible rows
  const labelFor = (en: string, hi: string) =>
    data.cardLang === 'hi' ? hi : data.cardLang === 'en' ? en : `${en} / ${hi}`;

  const rows: Array<{ label: string; value: string }> = [];
  if (!data.hidden.gender && data.gender) {
    rows.push({
      label: labelFor('Gender', 'लिंग'),
      value: formatGenderLabel(data.gender, data.cardLang),
    });
  }
  if (!data.hidden.dob && data.dob) {
    rows.push({ label: labelFor('DOB', 'जन्म तिथि'), value: formatDobDisplay(data.dob) });
  }
  if (!data.hidden.department && data.department.trim()) {
    rows.push({ label: labelFor('Department', 'विभाग'), value: data.department.trim() });
  }
  if (!data.hidden.employeeId && data.employeeId.trim()) {
    rows.push({ label: labelFor('Employee ID', 'एम्प्लॉई आईडी'), value: data.employeeId.trim() });
  }
  if (!data.hidden.post && data.post.trim()) {
    rows.push({ label: labelFor('Post', 'पद'), value: data.post.trim() });
  }
  if (!data.hidden.postingPlace && data.postingPlace.trim()) {
    rows.push({ label: labelFor('Posting Place', 'पदस्थापन स्थान'), value: data.postingPlace.trim() });
  }
  if (!data.hidden.mobile && data.mobile.trim()) {
    rows.push({ label: labelFor('Mobile No.', 'मोबाइल नं.'), value: data.mobile.trim() });
  }

  // Footer band
  const footerH = isVert ? 104 : 84;
  const footerY = H - footerH;

  if (isVert) {
    // Photo
    let cursorY = headerH + 28;
    if (!data.hidden.photo) {
      const pSize = 186;
      const px = (W - pSize) / 2;
      ctx.save();
      if (data.photoShape === 'circle') {
        ctx.beginPath();
        ctx.arc(W / 2, cursorY + pSize / 2, pSize / 2, 0, Math.PI * 2);
        ctx.closePath();
      } else {
        drawRoundedRect(ctx, px, cursorY, pSize, pSize, 26);
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.clip();
      if (loadedPhoto) {
        drawImageCover(ctx, loadedPhoto, px, cursorY, pSize, pSize);
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(W / 2, cursorY + pSize * 0.37, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(W / 2, cursorY + pSize * 0.94, 62, Math.PI, 0);
        ctx.fill();
      }
      ctx.restore();

      // Photo Border Ring
      ctx.save();
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 6;
      if (data.photoShape === 'circle') {
        ctx.beginPath();
        ctx.arc(W / 2, cursorY + pSize / 2, pSize / 2, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        drawRoundedRect(ctx, px, cursorY, pSize, pSize, 26);
        ctx.stroke();
      }
      ctx.restore();
      cursorY += pSize + 26;
    } else {
      cursorY += 18;
    }

    // Employee Name
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.primaryDark;
    ctx.font = `800 36px ${fontFam}`;
    const displayName = data.name.trim() || 'Employee Name';
    cursorY = drawWrappedText(ctx, displayName, W / 2, cursorY, W - 96, 42, 2);

    if (!data.hidden.post && data.post.trim()) {
      ctx.fillStyle = theme.primary;
      ctx.font = `700 22px ${fontFam}`;
      ctx.fillText(data.post.trim(), W / 2, cursorY + 2);
      cursorY += 34;
    } else {
      cursorY += 10;
    }

    // Divider
    ctx.fillStyle = theme.border;
    ctx.fillRect(64, cursorY + 6, W - 128, 2);
    cursorY += 22;

    // Details Box
    const boxX = 52;
    const boxW = W - 104;
    const availH = footerY - cursorY - 22;
    const rowStep = Math.min(58, Math.max(42, Math.floor(availH / Math.max(1, rows.length))));

    ctx.textBaseline = 'middle';
    rows.forEach((row, idx) => {
      const ry = cursorY + idx * rowStep;
      if (idx % 2 === 0) {
        drawRoundedRect(ctx, boxX, ry, boxW, rowStep - 6, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        ctx.fill();
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#475569';
      ctx.font = `700 18px ${fontFam}`;
      ctx.fillText(row.label, boxX + 18, ry + (rowStep - 6) / 2);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 19px ${fontFam}`;
      let val = row.value;
      const maxValW = boxW * 0.56;
      while (ctx.measureText(val).width > maxValW && val.length > 6) {
        val = val.slice(0, -2) + '…';
      }
      ctx.fillText(val, boxX + boxW - 18, ry + (rowStep - 6) / 2);
    });

    if (rows.length === 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748b';
      ctx.font = `600 20px ${fontFam}`;
      ctx.fillText('All optional details hidden', W / 2, cursorY + 60);
    }
  } else {
    // HORIZONTAL CR80 LAYOUT
    const contentTop = headerH + 28;
    let detailsX = 48;

    if (!data.hidden.photo) {
      const pW = 224;
      const pH = 264;
      const px = 48;
      const py = contentTop + 8;

      ctx.save();
      if (data.photoShape === 'circle') {
        const rad = Math.min(pW, pH) / 2;
        ctx.beginPath();
        ctx.arc(px + pW / 2, py + rad + 12, rad, 0, Math.PI * 2);
        ctx.closePath();
      } else {
        drawRoundedRect(ctx, px, py, pW, pH, 24);
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.clip();
      if (loadedPhoto) {
        drawImageCover(ctx, loadedPhoto, px, py, pW, pH);
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(px + pW / 2, py + pH * 0.37, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px + pW / 2, py + pH * 0.94, 72, Math.PI, 0);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 6;
      if (data.photoShape === 'circle') {
        const rad = Math.min(pW, pH) / 2;
        ctx.beginPath();
        ctx.arc(px + pW / 2, py + rad + 12, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        drawRoundedRect(ctx, px, py, pW, pH, 24);
        ctx.stroke();
      }
      ctx.restore();

      if (!data.hidden.uniqueNo) {
        drawUniqueBarcode(ctx, data.uniqueNo, px + 14, py + pH + 22, pW - 28, 34, theme.primaryDark);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = theme.primaryDark;
        ctx.font = `700 15px "IBM Plex Mono", monospace`;
        ctx.fillText(data.uniqueNo, px + pW / 2, py + pH + 62);
      }

      detailsX = px + pW + 40;
    }

    const detailsW = W - detailsX - 48;
    let cy = contentTop;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.primaryDark;
    ctx.font = `800 38px ${fontFam}`;
    cy = drawWrappedText(ctx, data.name.trim() || 'Employee Name', detailsX, cy, detailsW, 44, 1);

    if (!data.hidden.post && data.post.trim()) {
      ctx.fillStyle = theme.primary;
      ctx.font = `700 22px ${fontFam}`;
      ctx.fillText(data.post.trim(), detailsX, cy + 2);
      cy += 34;
    } else {
      cy += 8;
    }

    ctx.fillStyle = theme.border;
    ctx.fillRect(detailsX, cy, detailsW, 2);
    cy += 14;

    const availH = footerY - cy - 16;
    const rowStep = Math.min(48, Math.max(36, Math.floor(availH / Math.max(1, rows.length))));
    ctx.textBaseline = 'middle';
    rows.forEach((row, idx) => {
      const ry = cy + idx * rowStep;
      if (idx % 2 === 0) {
        drawRoundedRect(ctx, detailsX - 8, ry, detailsW + 16, rowStep - 4, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        ctx.fill();
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#475569';
      ctx.font = `700 17px ${fontFam}`;
      ctx.fillText(row.label, detailsX + 6, ry + (rowStep - 4) / 2);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 18px ${fontFam}`;
      let val = row.value;
      const maxValW = detailsW * 0.6;
      while (ctx.measureText(val).width > maxValW && val.length > 6) {
        val = val.slice(0, -2) + '…';
      }
      ctx.fillText(val, detailsX + detailsW - 6, ry + (rowStep - 4) / 2);
    });
  }

  // Footer Band: Unique No. + Shalasahayak.in
  ctx.fillStyle = theme.primaryDark;
  ctx.fillRect(0, footerY, W, footerH);
  ctx.fillStyle = theme.accent;
  ctx.fillRect(0, footerY, W, 5);

  if (isVert && !data.hidden.uniqueNo) {
    drawUniqueBarcode(ctx, data.uniqueNo, W / 2 - 120, footerY + 14, 240, 22, 'rgba(255,255,255,0.88)');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde68a';
    ctx.font = `700 15px "IBM Plex Mono", monospace`;
    ctx.fillText(`Card No: ${data.uniqueNo}`, W / 2, footerY + 52);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 22px ${fontFam}`;
    ctx.fillText('Shalasahayak.in', W / 2, footerY + 80);
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!data.hidden.uniqueNo && !isVert) {
      ctx.fillStyle = '#fde68a';
      ctx.font = `700 15px "IBM Plex Mono", monospace`;
      ctx.fillText(`Unique Card No: ${data.uniqueNo}`, W / 2, footerY + 26);
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 23px ${fontFam}`;
      ctx.fillText('Shalasahayak.in', W / 2, footerY + 56);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 26px ${fontFam}`;
      ctx.fillText('Shalasahayak.in', W / 2, footerY + footerH / 2 + 2);
    }
  }

  ctx.restore();

  // Outer Crisp Border
  drawRoundedRect(ctx, 2, 2, W - 4, H - 4, 34);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 4;
  ctx.stroke();

  return canvas;
}

export function IdCardMaker({ lang }: IdCardMakerProps) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [data, setData] = useState<IdCardData>(loadSavedCard);
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const theme = CARD_THEMES[data.themeId];
  const shareUrl = `${DEFAULT_SITE_ORIGIN}${isHi ? '/hi' : ''}/employee-id-card-maker`;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota exceeded if huge photo
    }
  }, [data]);

  const showToast = useCallback((msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 3200);
  }, []);

  const updateField = <K extends keyof IdCardData>(key: K, value: IdCardData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const toggleHide = (field: HideableField) => {
    triggerHaptic('selection');
    setData((prev) => ({
      ...prev,
      hidden: { ...prev.hidden, [field]: !prev.hidden[field] },
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast(isHi ? 'कृपया मान्य फ़ोटो चुनें (JPG/PNG)' : 'Please choose a valid image (JPG/PNG)');
      return;
    }
    try {
      const compressed = await compressPhotoFile(file);
      updateField('photoDataUrl', compressed);
      triggerHaptic('success');
      showToast(isHi ? 'फ़ोटो सफलतापूर्वक जोड़ी गई' : 'Photo added to ID Card');
    } catch {
      showToast(isHi ? 'फ़ोटो लोड करने में समस्या आई' : 'Failed to load photo');
    }
  };

  const handleFillFromProfile = () => {
    triggerHaptic('medium');
    setData((prev) => ({
      ...prev,
      name: schoolProfile.userName || prev.name,
      employeeId: schoolProfile.empId || prev.employeeId,
      post: schoolProfile.designation || prev.post,
      postingPlace: schoolProfile.schoolName || prev.postingPlace,
      mobile: schoolProfile.mobile || prev.mobile,
    }));
    showToast(
      isHi ? 'आपकी प्रोफ़ाइल से विवरण भर दिया गया' : 'Filled details from your Profile'
    );
  };

  const handleRegenerateNo = () => {
    triggerHaptic('medium');
    updateField('uniqueNo', generateUniqueCardNo());
    showToast(isHi ? 'नया यूनिक कार्ड नंबर तैयार हुआ' : 'New unique card number generated');
  };

  const handleReset = () => {
    triggerHaptic('medium');
    const fresh = createInitialData();
    setData(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast(isHi ? 'कार्ड रीसेट हो गया' : 'ID Card cleared');
  };

  const handleDownloadPng = async () => {
    setBusy(true);
    triggerHaptic('success');
    try {
      const canvas = await renderIdCardToCanvas(data);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
      if (!blob) throw new Error('no blob');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Rajasthan-ID-Card-${data.uniqueNo}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(isHi ? 'उच्च गुणवत्ता PNG डाउनलोड हो गया' : 'High-res PNG downloaded!');
    } catch {
      showToast(isHi ? 'डाउनलोड में समस्या आई' : 'Download failed');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyImage = async () => {
    setBusy(true);
    triggerHaptic('selection');
    try {
      const canvas = await renderIdCardToCanvas(data);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
      if (blob && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast(isHi ? 'ID कार्ड इमेज कॉपी हो गई!' : 'ID Card image copied to clipboard!');
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showToast(isHi ? 'लिंक कॉपी हो गया' : 'Share link copied');
      }
    } catch {
      showToast(isHi ? 'सीधे PNG डाउनलोड बटन का उपयोग करें' : 'Please use Download PNG button');
    } finally {
      setBusy(false);
    }
  };

  const handleShareEverywhere = async () => {
    setBusy(true);
    triggerHaptic('medium');
    try {
      const canvas = await renderIdCardToCanvas(data);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
      const shareText = `${data.name || 'Employee'} — Rajasthan Government ID Card (${data.uniqueNo})\nMade on Shalasahayak.in`;
      if (blob && navigator.share) {
        const file = new File([blob], `ID-Card-${data.uniqueNo}.png`, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Rajasthan Government ID Card — Shalasahayak.in',
            text: shareText,
            url: shareUrl,
            files: [file],
          });
          setBusy(false);
          return;
        }
        await navigator.share({
          title: 'Rajasthan Government ID Card — Shalasahayak.in',
          text: shareText,
          url: shareUrl,
        });
        setBusy(false);
        return;
      }
      await handleDownloadPng();
      showToast(
        isHi
          ? 'PNG डाउनलोड हो गया — अब WhatsApp/Telegram पर शेयर करें'
          : 'PNG saved — share it anywhere on WhatsApp, Telegram or Email!'
      );
    } catch {
      // User cancelled share sheet
    } finally {
      setBusy(false);
    }
  };

  const handlePrintPdf = async () => {
    setBusy(true);
    triggerHaptic('medium');
    try {
      const canvas = await renderIdCardToCanvas(data);
      const imgData = canvas.toDataURL('image/png');
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        const wMm = data.orientation === 'vertical' ? '54mm' : '85.6mm';
        const hMm = data.orientation === 'vertical' ? '85.6mm' : '54mm';
        doc.open();
        doc.write(`<!DOCTYPE html><html><head><title>ID Card ${data.uniqueNo}</title>
          <style>
            @page { size: A4; margin: 15mm; }
            body { font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding-top: 20px; }
            .card { width: ${wMm}; height: ${hMm}; object-fit: contain; border-radius: 3mm; box-shadow: 0 2px 10px rgba(0,0,0,0.15); }
            .large { width: ${data.orientation === 'vertical' ? '92mm' : '150mm'}; height: auto; border-radius: 4mm; }
            p { font-size: 11px; color: #475569; margin: 0; }
          </style></head><body>
          <img class="card" src="${imgData}" alt="CR80 ID Card" />
          <p>Actual CR80 Pocket Size (${wMm} × ${hMm}) · Card No: ${data.uniqueNo} · Shalasahayak.in</p>
          <img class="large" src="${imgData}" alt="Large Preview ID Card" />
        </body></html>`);
        doc.close();
        iframe.contentWindow?.focus();
        window.setTimeout(() => {
          iframe.contentWindow?.print();
          window.setTimeout(() => iframe.remove(), 1200);
        }, 300);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      triggerHaptic('success');
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore
    }
  };

  const visiblePreviewRows = useMemo(() => {
    const labelFor = (en: string, hi: string) =>
      data.cardLang === 'hi' ? hi : data.cardLang === 'en' ? en : `${en} / ${hi}`;
    const list: Array<{ label: string; value: string }> = [];
    if (!data.hidden.gender && data.gender) {
      list.push({
        label: labelFor('Gender', 'लिंग'),
        value: formatGenderLabel(data.gender, data.cardLang),
      });
    }
    if (!data.hidden.dob && data.dob) {
      list.push({ label: labelFor('DOB', 'जन्म तिथि'), value: formatDobDisplay(data.dob) });
    }
    if (!data.hidden.department && data.department.trim()) {
      list.push({ label: labelFor('Department', 'विभाग'), value: data.department.trim() });
    }
    if (!data.hidden.employeeId && data.employeeId.trim()) {
      list.push({ label: labelFor('Employee ID', 'एम्प्लॉई आईडी'), value: data.employeeId.trim() });
    }
    if (!data.hidden.post && data.post.trim()) {
      list.push({ label: labelFor('Post', 'पद'), value: data.post.trim() });
    }
    if (!data.hidden.postingPlace && data.postingPlace.trim()) {
      list.push({ label: labelFor('Posting Place', 'पदस्थापन स्थान'), value: data.postingPlace.trim() });
    }
    if (!data.hidden.mobile && data.mobile.trim()) {
      list.push({ label: labelFor('Mobile No.', 'मोबाइल नं.'), value: data.mobile.trim() });
    }
    return list;
  }, [data]);

  const hiddenCount = Object.values(data.hidden).filter(Boolean).length;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${data.name ? `${data.name} - ` : ''}Rajasthan Government Employee ID Card Maker (with Hide Details & Unique Card No.)\n${shareUrl}`
  )}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(
    'Create Rajasthan Government Employee ID Card with photo, unique card no. & privacy toggle on Shalasahayak.in'
  )}`;

  const renderFieldHeader = (field: HideableField, label: string) => {
    const isHidden = data.hidden[field];
    return (
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[var(--text-primary)]">{label}</span>
        <button
          type="button"
          onClick={() => toggleHide(field)}
          className={`haptic-tap inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${
            isHidden
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)]'
          }`}
        >
          {isHidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          <span>{isHidden ? (isHi ? 'छुपा है' : 'Hidden') : isHi ? 'दिख रहा' : 'Shown'}</span>
        </button>
      </div>
    );
  };

  const hasProfileInfo = Boolean(
    schoolProfile.userName || schoolProfile.empId || schoolProfile.schoolName || schoolProfile.mobile
  );

  return (
    <div className="space-y-6">
      {/* Privacy & Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)]">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)]">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>
            {isHi
              ? '100% ब्राउज़र-लोकल · फ़ोटो व डेटा सर्वर पर नहीं जाता'
              : '100% Browser-Local · Your photo & data never leave your device'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasProfileInfo && (
            <button
              type="button"
              onClick={handleFillFromProfile}
              className="haptic-tap inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--accent-primary-soft)] px-3 text-xs font-bold text-[var(--accent-primary)]"
            >
              <UserCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'प्रोफ़ाइल से भरें' : 'Fill from Profile'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setData((prev) => ({
                ...prev,
                hidden: {
                  ...defaultHiddenState(),
                  mobile: true,
                  dob: true,
                  employeeId: true,
                },
              }));
              showToast(
                isHi
                  ? 'मोबाइल, DOB और Employee ID छुपाए गए'
                  : 'Mobile, DOB & Employee ID hidden for safe sharing'
              );
            }}
            className="haptic-tap inline-flex h-8 items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50 px-3 text-xs font-bold text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/35 dark:text-amber-200"
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'गोपनीय मोड' : 'Safe Share Hide'}</span>
          </button>
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                updateField('hidden', defaultHiddenState());
              }}
              className="haptic-tap inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'सब दिखाएँ' : 'Show All'}</span>
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300/80 bg-emerald-50 px-4 py-2 text-center text-xs font-bold text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          {statusMsg}
        </div>
      )}

      {/* Main Split: Form Editor + Live Card Preview */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        {/* FORM EDITOR */}
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-base font-extrabold text-[var(--text-primary)]">
              {isHi ? 'कर्मचारी पहचान पत्र विवरण' : 'Employee ID Card Details'}
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="haptic-tap inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline dark:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'रीसेट करें' : 'Reset'}</span>
            </button>
          </div>

          {/* Photo Upload + Shape */}
          <div className="mb-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            {renderFieldHeader('photo', isHi ? 'फ़ोटो (पासपोर्ट साइज़)' : 'Employee Photo')}
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden bg-slate-200 ring-2 ring-[var(--border-strong)] dark:bg-slate-800 ${
                  data.photoShape === 'circle' ? 'rounded-full' : 'rounded-2xl'
                }`}
              >
                {data.photoDataUrl ? (
                  <img
                    src={data.photoDataUrl}
                    alt="Employee preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera className="h-6 w-6 text-slate-500" aria-hidden="true" />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="haptic-tap inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#111827] px-3.5 text-xs font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{data.photoDataUrl ? (isHi ? 'फ़ोटो बदलें' : 'Change Photo') : isHi ? 'फ़ोटो जोड़ें' : 'Add Photo'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    updateField('photoShape', data.photoShape === 'circle' ? 'rounded' : 'circle');
                  }}
                  className="haptic-tap h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-primary)]"
                >
                  {data.photoShape === 'circle'
                    ? isHi
                      ? 'चौकोर करें'
                      : 'Square Photo'
                    : isHi
                      ? 'गोल करें'
                      : 'Circle Photo'}
                </button>
                {data.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('photoDataUrl', '')}
                    aria-label="Remove photo"
                    className="haptic-tap flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* All Fields Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Name (always shown) */}
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold text-[var(--text-primary)]">
                {isHi ? 'पूरा नाम *' : 'Full Name *'}
              </span>
              <input
                type="text"
                value={data.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder={isHi ? 'जैसे: रमेश कुमार शर्मा' : 'e.g., Ramesh Kumar Sharma'}
                className="h-10.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </label>

            {/* Gender */}
            <div>
              {renderFieldHeader('gender', isHi ? 'लिंग (Gender)' : 'Gender')}
              <select
                value={data.gender}
                onChange={(e) => updateField('gender', e.target.value as IdCardData['gender'])}
                className="h-10.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="">{isHi ? 'चुनें...' : 'Select...'}</option>
                <option value="Male">{isHi ? 'पुरुष (Male)' : 'Male'}</option>
                <option value="Female">{isHi ? 'महिला (Female)' : 'Female'}</option>
                <option value="Other">{isHi ? 'अन्य (Other)' : 'Other'}</option>
              </select>
            </div>

            {/* DOB */}
            <div>
              {renderFieldHeader('dob', isHi ? 'जन्म तिथि (DOB)' : 'Date of Birth (DOB)')}
              <input
                type="date"
                value={data.dob}
                onChange={(e) => updateField('dob', e.target.value)}
                className="h-10.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-medium tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {/* Department */}
            <div className="sm:col-span-2">
              {renderFieldHeader('department', isHi ? 'विभाग (Department)' : 'Department')}
              <input
                type="text"
                list="rj-dept-presets"
                value={data.department}
                onChange={(e) => updateField('department', e.target.value)}
                placeholder={isHi ? 'जैसे: शिक्षा विभाग (Education Dept.)' : 'e.g., Education Department'}
                className="h-10.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <datalist id="rj-dept-presets">
                {DEPARTMENT_PRESETS.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
            </div>

            {/* Employee ID */}
            <div>
              {renderFieldHeader('employeeId', isHi ? 'एम्प्लॉई आईडी (Employee ID)' : 'Employee ID')}
              <input
                type="text"
                value={data.employeeId}
                onChange={(e) => updateField('employeeId', e.target.value.toUpperCase())}
                placeholder="RJJP202100000000"
                className="h-10.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {/* Post */}
            <div>
              {renderFieldHeader('post', isHi ? 'पद (Post)' : 'Post / Designation')}
              <input
                type="text"
                value={data.post}
                onChange={(e) => updateField('post', e.target.value)}
                placeholder={isHi ? 'जैसे: वरिष्ठ अध्यापक' : 'e.g., Senior Teacher'}
                className="h-10.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {/* Posting Place */}
            <div>
              {renderFieldHeader('postingPlace', isHi ? 'पदस्थापन स्थान (Posting Place)' : 'Posting Place')}
              <input
                type="text"
                value={data.postingPlace}
                onChange={(e) => updateField('postingPlace', e.target.value)}
                placeholder={isHi ? 'विद्यालय / कार्यालय, ज़िला' : 'School / Office, District'}
                className="h-10.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {/* Mobile No */}
            <div>
              {renderFieldHeader('mobile', isHi ? 'मोबाइल नं. (Mobile No.)' : 'Mobile No.')}
              <input
                type="tel"
                inputMode="numeric"
                maxLength={12}
                value={data.mobile}
                onChange={(e) => updateField('mobile', e.target.value.replace(/[^\d+\s-]/g, ''))}
                placeholder="98XXXXXXXX"
                className="h-10.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {/* Unique Card No. */}
            <div className="sm:col-span-2">
              {renderFieldHeader('uniqueNo', isHi ? 'यूनिक कार्ड नंबर (Unique No.)' : 'Unique Card No.')}
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={data.uniqueNo}
                  className="h-10.5 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 font-mono-tabular text-sm font-bold text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={handleRegenerateNo}
                  className="haptic-tap inline-flex h-10.5 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isHi ? 'नया नंबर' : 'New No.'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Style Controls: Layout, Language & Rajasthani Color Theme */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-bold text-[var(--text-primary)]">
                {isHi ? 'कार्ड आकार (Layout)' : 'Card Layout'}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'vertical', label: isHi ? 'लंबवत (Vertical)' : 'Vertical' },
                    { id: 'horizontal', label: isHi ? 'क्षैतिज (Horizontal)' : 'Horizontal' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      updateField('orientation', opt.id);
                    }}
                    className={`haptic-tap h-9 rounded-xl text-xs font-bold transition-colors ${
                      data.orientation === opt.id
                        ? 'bg-[#111827] text-white dark:bg-[#fde785] dark:text-[#111827]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-bold text-[var(--text-primary)]">
                {isHi ? 'कार्ड भाषा' : 'Card Language'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'bilingual', label: isHi ? 'दोनों' : 'Both' },
                    { id: 'en', label: 'EN' },
                    { id: 'hi', label: 'हिंदी' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      updateField('cardLang', opt.id);
                    }}
                    className={`haptic-tap h-9 rounded-xl text-xs font-bold transition-colors ${
                      data.cardLang === opt.id
                        ? 'bg-[#111827] text-white dark:bg-[#fde785] dark:text-[#111827]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-[var(--text-primary)]">
                {isHi ? 'राजस्थानी रंग थीम' : 'Card Color Theme'}
              </span>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {(Object.keys(CARD_THEMES) as CardThemeId[]).map((id) => {
                  const t = CARD_THEMES[id];
                  const active = data.themeId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        updateField('themeId', id);
                      }}
                      className={`haptic-tap flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-bold transition-colors ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full ring-2 ring-white dark:ring-slate-800"
                        style={{ backgroundColor: t.primary }}
                      />
                      <span>{isHi ? t.nameHi : t.nameEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* LIVE PREVIEW & SHARE EVERYWHERE PANEL */}
        <div className="space-y-4">
          <div className="flex flex-col items-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-5">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              {isHi ? 'लाइव ID कार्ड प्रीव्यू' : 'Live ID Card Preview'}
            </p>

            {/* HTML/Tailwind Crisp Preview Card */}
            <div
              className={`w-full overflow-hidden rounded-3xl border-2 shadow-lg transition-all ${
                data.orientation === 'vertical' ? 'max-w-[330px]' : 'max-w-[410px]'
              }`}
              style={{
                backgroundColor: theme.softBg,
                borderColor: theme.border,
                backgroundImage: `radial-gradient(${theme.dot} 1.5px, transparent 1.5px)`,
                backgroundSize: '18px 18px',
              }}
            >
              {/* Centered Rajasthan Government Header */}
              <div
                className="px-4 pt-3.5 pb-3 text-center text-white"
                style={{
                  background: `linear-gradient(135deg, ${theme.primaryDark}, ${theme.primary})`,
                }}
              >
                <p className="text-[11px] font-bold tracking-wider text-amber-200">
                  {data.cardLang === 'hi'
                    ? 'राजस्थान सरकार'
                    : data.cardLang === 'en'
                      ? 'GOVERNMENT OF RAJASTHAN'
                      : 'राजस्थान सरकार'}
                </p>
                <p className="mt-0.5 text-lg font-extrabold leading-tight">
                  {data.cardLang === 'hi' ? 'राजकीय कर्मचारी पहचान पत्र' : 'Rajasthan Government'}
                </p>
                <p className="text-[10.5px] font-semibold text-white/85">
                  {data.cardLang === 'en'
                    ? 'EMPLOYEE IDENTITY CARD'
                    : data.cardLang === 'hi'
                      ? 'डिजिटल पहचान पत्र'
                      : 'Employee Identity Card · पहचान पत्र'}
                </p>
              </div>
              {/* Tricolor Strip */}
              <div className="flex h-1.5 w-full">
                <div className="flex-1 bg-orange-500" />
                <div className="flex-1 bg-white" />
                <div className="flex-1 bg-green-600" />
              </div>

              {/* Card Body */}
              <div
                className={`p-4 ${
                  data.orientation === 'horizontal' ? 'flex items-start gap-3.5' : 'text-center'
                }`}
              >
                {!data.hidden.photo && (
                  <div
                    className={`shrink-0 overflow-hidden bg-slate-200 ring-2 ${
                      data.photoShape === 'circle' ? 'rounded-full' : 'rounded-2xl'
                    } ${
                      data.orientation === 'vertical'
                        ? 'mx-auto mb-3 h-24 w-24'
                        : 'h-24 w-20'
                    }`}
                    style={{ borderColor: theme.primary }}
                  >
                    {data.photoDataUrl ? (
                      <img
                        src={data.photoDataUrl}
                        alt="Card holder"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <UserCircle2 className="h-12 w-12" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p
                    className="text-lg font-extrabold leading-snug break-words"
                    style={{ color: theme.primaryDark }}
                  >
                    {data.name.trim() || (isHi ? 'आपका नाम' : 'Employee Name')}
                  </p>
                  {!data.hidden.post && data.post.trim() && (
                    <p
                      className="text-xs font-bold"
                      style={{ color: theme.primary }}
                    >
                      {data.post.trim()}
                    </p>
                  )}

                  <div
                    className="mt-2.5 space-y-1 border-t pt-2.5 text-left"
                    style={{ borderColor: theme.border }}
                  >
                    {visiblePreviewRows.length === 0 ? (
                      <p className="py-2 text-center text-[11px] font-medium text-slate-500">
                        {isHi ? 'वैकल्पिक विवरण छुपाए गए हैं' : 'Optional details hidden'}
                      </p>
                    ) : (
                      visiblePreviewRows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-start justify-between gap-2 rounded-lg bg-white/75 px-2.5 py-1 text-[11px]"
                        >
                          <span className="shrink-0 font-bold text-slate-600">{row.label}</span>
                          <span className="text-right font-bold text-slate-900 break-words">
                            {row.value}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Footer: Unique Card No. + Shalasahayak.in */}
              <div
                className="border-t-2 px-4 py-2.5 text-center text-white"
                style={{
                  backgroundColor: theme.primaryDark,
                  borderTopColor: theme.accent,
                }}
              >
                {!data.hidden.uniqueNo && (
                  <p className="font-mono-tabular text-[11px] font-bold tracking-wider text-amber-200">
                    No. {data.uniqueNo}
                  </p>
                )}
                <p className="text-sm font-extrabold tracking-wide text-white">
                  Shalasahayak.in
                </p>
              </div>
            </div>

            <p className="mt-2.5 text-center text-[11px] text-[var(--text-muted)]">
              {isHi
                ? 'यूटिलिटी टेम्पलेट — राजकीय आईडी हेतु विभागीय सत्यापन आवश्यक है।'
                : 'Self-generated template card · Not an official government-issued smart card.'}
            </p>
          </div>

          {/* Download, Print & Share Everywhere Actions */}
          <div className="space-y-2.5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
            <button
              type="button"
              disabled={busy}
              onClick={handleDownloadPng}
              className="haptic-tap flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] text-sm font-extrabold text-white shadow-sm hover:opacity-90 disabled:opacity-60 dark:bg-[#fde785] dark:text-[#111827]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'उच्च गुणवत्ता PNG डाउनलोड करें' : 'Download High-Res PNG'}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={handlePrintPdf}
                className="haptic-tap flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleShareEverywhere}
                className="haptic-tap flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] text-xs font-bold text-white hover:opacity-95"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHi ? 'कहीं भी शेयर करें' : 'Share Everywhere'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="haptic-tap flex h-9 items-center justify-center rounded-xl bg-[#25D366]/15 text-[11.5px] font-bold text-[#128C7E] dark:text-[#4ade80]"
              >
                WhatsApp
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="haptic-tap flex h-9 items-center justify-center rounded-xl bg-[#0088cc]/15 text-[11.5px] font-bold text-[#0088cc] dark:text-sky-300"
              >
                Telegram
              </a>
              <button
                type="button"
                onClick={handleCopyImage}
                className="haptic-tap flex h-9 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11.5px] font-bold text-[var(--text-primary)]"
              >
                <FileText className="h-3 w-3" aria-hidden="true" />
                <span>{isHi ? 'इमेज कॉपी' : 'Copy Img'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="haptic-tap flex h-9 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11.5px] font-bold text-[var(--text-primary)]"
              >
                {copiedLink ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                <span>{copiedLink ? (isHi ? 'कॉपी' : 'Copied') : isHi ? 'लिंक' : 'Link'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
