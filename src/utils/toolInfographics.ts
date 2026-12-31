/**
 * Pure TypeScript, zero-DOM bespoke Infographic SVG generator for EVERY tool,
 * calculator, and format maker on ShalaSahayak.in.
 *
 * Used simultaneously by:
 * 1. Vite dev middleware & production build (emits real /infographics/<slug>.svg files)
 * 2. sitemap.xml (<image:image> entries for Google Image Search indexing)
 * 3. StandaloneToolLayout.tsx (Home tab visual + ImageObject JSON-LD schema)
 */

export type InfographicThemeKey =
  | 'timetable'
  | 'calculator'
  | 'format'
  | 'mdm'
  | 'shivira'
  | 'exam'
  | 'tax'
  | 'default';

export interface ToolInfographicMeta {
  routePath: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  keywords: string[];
  officialRef?: string;
  logoDataUri?: string;
}

interface Palette {
  bgStart: string;
  bgEnd: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  badgeBg: string;
  badgeText: string;
  ink: string;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clampText(raw: string, maxLen: number): string {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${cur} ${words[i]}`;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      lines.push(cur);
      if (lines.length === maxLines - 1) {
        cur = words.slice(i).join(' ');
        break;
      }
      cur = words[i];
    }
  }
  lines.push(cur);
  if (lines.length > maxLines) lines.length = maxLines;
  const last = lines.length - 1;
  if (last >= 0 && lines[last].length > maxChars + 2) {
    lines[last] = `${lines[last].slice(0, maxChars - 1).trimEnd()}…`;
  }
  return lines;
}

export function getInfographicSlug(routePath: string): string {
  const clean = String(routePath || '/')
    .replace(/^\/(?:hi|en)(?=\/|$)/, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
  if (!clean) return 'shalasahayak-home';
  return clean
    .replace(/^utility\//, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'tool';
}

export function getInfographicPath(routePath: string): string {
  return `/infographics/${getInfographicSlug(routePath)}.svg`;
}

export function isStandaloneToolRoute(route: { kind: string; id?: string }): boolean {
  return (
    route.kind === 'calculator' ||
    route.kind === 'suite-tool' ||
    (route.kind === 'workspace' &&
      route.id !== 'formats-hub' &&
      route.id !== 'calculators-hub' &&
      route.id !== 'blogs-hub' &&
      route.id !== 'videos-hub' &&
      route.id !== 'suggestions-hub' &&
      route.id !== 'employee-suite')
  );
}

export function detectInfographicTheme(routePath: string, titleEn = ''): InfographicThemeKey {
  const s = `${routePath} ${titleEn}`.toLowerCase();
  if (/timetable|time-table|period|bell|substitution/.test(s)) return 'timetable';
  if (/mdm|poshan|ration|cook|bal-gopal/.test(s)) return 'mdm';
  if (/shivira|calendar|holiday|working-days|vacation|panchang/.test(s)) return 'shivira';
  if (/exam|seating|marksheet|cce|grade|rbse|duty-roster|percentage/.test(s)) return 'exam';
  if (/tax|ga-55|form-10e|ifms|ddo|budget|audit|treasury/.test(s)) return 'tax';
  if (/format|form|order|certificate|tc-|bonafide|leave|ccl|application|uc-|prabhar|incharge|samagra|kit/.test(s)) return 'format';
  if (/calc|macp|acp|salary|fixation|da-|arrear|8th|cpc|pension|gratuity|hra|increment|surrender|gpf|si-|rghs|rte|age/.test(s)) return 'calculator';
  return 'default';
}

function getPalette(theme: InfographicThemeKey): Palette {
  switch (theme) {
    case 'timetable':
      return {
        bgStart: '#064e3b',
        bgEnd: '#0f172a',
        accent: '#10b981',
        accentSoft: '#ecfdf5',
        accentBorder: '#a7f3d0',
        badgeBg: '#d1fae5',
        badgeText: '#065f46',
        ink: '#0f172a',
      };
    case 'mdm':
      return {
        bgStart: '#78350f',
        bgEnd: '#1c1917',
        accent: '#d97706',
        accentSoft: '#fffbeb',
        accentBorder: '#fcd34d',
        badgeBg: '#fef3c7',
        badgeText: '#92400e',
        ink: '#1c1917',
      };
    case 'shivira':
      return {
        bgStart: '#115e59',
        bgEnd: '#0f172a',
        accent: '#0d9488',
        accentSoft: '#f0fdfa',
        accentBorder: '#99f6e4',
        badgeBg: '#ccfbf1',
        badgeText: '#115e59',
        ink: '#0f172a',
      };
    case 'exam':
      return {
        bgStart: '#4c1d95',
        bgEnd: '#0f172a',
        accent: '#7c3aed',
        accentSoft: '#f5f3ff',
        accentBorder: '#ddd6fe',
        badgeBg: '#ede9fe',
        badgeText: '#5b21b6',
        ink: '#0f172a',
      };
    case 'tax':
      return {
        bgStart: '#1e3a8a',
        bgEnd: '#0f172a',
        accent: '#2563eb',
        accentSoft: '#eff6ff',
        accentBorder: '#bfdbfe',
        badgeBg: '#dbeafe',
        badgeText: '#1e40af',
        ink: '#0f172a',
      };
    case 'format':
      return {
        bgStart: '#1e293b',
        bgEnd: '#0f172a',
        accent: '#0284c7',
        accentSoft: '#f0f9ff',
        accentBorder: '#bae6fd',
        badgeBg: '#e0f2fe',
        badgeText: '#075985',
        ink: '#0f172a',
      };
    case 'calculator':
      return {
        bgStart: '#312e81',
        bgEnd: '#0f172a',
        accent: '#4f46e5',
        accentSoft: '#eef2ff',
        accentBorder: '#c7d2fe',
        badgeBg: '#e0e7ff',
        badgeText: '#3730a3',
        ink: '#0f172a',
      };
    default:
      return {
        bgStart: '#1e1b4b',
        bgEnd: '#111827',
        accent: '#3730a3',
        accentSoft: '#eef2ff',
        accentBorder: '#c7d2fe',
        badgeBg: '#fde785',
        badgeText: '#111827',
        ink: '#111827',
      };
  }
}

/**
 * Draws a tailored right-side visual mockup representing what the tool looks like
 * (Timetable Grid, Calculator Matrix, Official Form A4, Calendar Grid, MDM Ledger, Exam Sheet).
 */
function renderToolPreviewMockup(theme: InfographicThemeKey, p: Palette): string {
  const x = 736;
  const y = 128;
  const w = 392;
  const h = 368;

  const frame = `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="#ffffff" stroke="${p.accentBorder}" stroke-width="2" />
    <rect x="${x}" y="${y}" width="${w}" height="44" rx="20" fill="${p.accentSoft}" />
    <rect x="${x}" y="${y + 24}" width="${w}" height="20" fill="${p.accentSoft}" />
    <circle cx="${x + 24}" cy="${y + 22}" r="5" fill="#f87171" />
    <circle cx="${x + 42}" cy="${y + 22}" r="5" fill="#fbbf24" />
    <circle cx="${x + 60}" cy="${y + 22}" r="5" fill="#34d399" />
  `;

  if (theme === 'timetable') {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const colors = ['#d1fae5', '#dbeafe', '#fef3c7', '#ede9fe', '#fee2e2'];
    let cells = '';
    for (let c = 0; c < 5; c++) {
      cells += `<rect x="${x + 22 + c * 70}" y="${y + 62}" width="64" height="24" rx="6" fill="${p.accent}" opacity="0.9"/>`;
      cells += `<text x="${x + 54 + c * 70}" y="${y + 78}" font-size="11" font-weight="700" fill="#ffffff" text-anchor="middle">${days[c]}</text>`;
    }
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const bg = colors[(r + c) % colors.length];
        cells += `<rect x="${x + 22 + c * 70}" y="${y + 94 + r * 42}" width="64" height="34" rx="6" fill="${bg}" stroke="#e2e8f0" stroke-width="1"/>`;
        cells += `<rect x="${x + 31 + c * 70}" y="${y + 106 + r * 42}" width="46" height="6" rx="3" fill="${p.ink}" opacity="0.3"/>`;
        cells += `<rect x="${x + 35 + c * 70}" y="${y + 116 + r * 42}" width="32" height="5" rx="2.5" fill="${p.ink}" opacity="0.16"/>`;
      }
    }
    return `${frame}<text x="${x + 370}" y="${y + 26}" font-size="11" font-weight="700" fill="${p.badgeText}" text-anchor="end">Timetable Preview</text>${cells}
      <rect x="${x + 22}" y="${y + 312}" width="348" height="36" rx="10" fill="${p.accentSoft}" stroke="${p.accentBorder}" />
      <text x="${x + 196}" y="${y + 335}" font-size="12" font-weight="700" fill="${p.badgeText}" text-anchor="middle">Zero Clash · Auto-Substitution · A4 Print</text>`;
  }

  if (theme === 'shivira') {
    let boxes = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        const isHoliday = (r === 1 && c === 3) || (r === 2 && c >= 4) || c === 6;
        const fill = isHoliday ? '#fef3c7' : '#f1f5f9';
        const stroke = isHoliday ? '#fbbf24' : '#e2e8f0';
        boxes += `<rect x="${x + 22 + c * 50}" y="${y + 82 + r * 52}" width="44" height="44" rx="8" fill="${fill}" stroke="${stroke}" />`;
        boxes += `<text x="${x + 44 + c * 50}" y="${y + 109 + r * 52}" font-size="12" font-weight="700" fill="${isHoliday ? '#92400e' : '#334155'}" text-anchor="middle">${r * 7 + c + 1}</text>`;
      }
    }
    return `${frame}<text x="${x + 370}" y="${y + 26}" font-size="11" font-weight="700" fill="${p.badgeText}" text-anchor="end">Shivira Calendar</text>
      <text x="${x + 24}" y="${y + 70}" font-size="12" font-weight="700" fill="${p.ink}">Working Days &amp; Holidays Grid</text>${boxes}
      <rect x="${x + 22}" y="${y + 306}" width="348" height="38" rx="10" fill="${p.accentSoft}" stroke="${p.accentBorder}" />
      <text x="${x + 196}" y="${y + 330}" font-size="12" font-weight="700" fill="${p.badgeText}" text-anchor="middle">Official 2026-27 Dates · Holiday Count</text>`;
  }

  if (theme === 'format') {
    return `${frame}<text x="${x + 370}" y="${y + 26}" font-size="11" font-weight="700" fill="${p.badgeText}" text-anchor="end">Official A4 Format</text>
      <rect x="${x + 42}" y="${y + 62}" width="308" height="284" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="${x + 68}" y="${y + 82}" width="256" height="14" rx="4" fill="${p.accent}" opacity="0.88"/>
      <rect x="${x + 116}" y="${y + 104}" width="160" height="8" rx="4" fill="#64748b" opacity="0.45"/>
      <line x1="${x + 64}" y1="${y + 126}" x2="${x + 328}" y2="${y + 126}" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="${x + 68}" y="${y + 144}" width="230" height="8" rx="4" fill="#334155" opacity="0.35"/>
      <rect x="${x + 68}" y="${y + 162}" width="250" height="8" rx="4" fill="#334155" opacity="0.25"/>
      <rect x="${x + 68}" y="${y + 180}" width="195" height="8" rx="4" fill="#334155" opacity="0.25"/>
      <rect x="${x + 68}" y="${y + 206}" width="256" height="58" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
      <line x1="${x + 68}" y1="${y + 225}" x2="${x + 324}" y2="${y + 225}" stroke="#e2e8f0"/>
      <line x1="${x + 68}" y1="${y + 244}" x2="${x + 324}" y2="${y + 244}" stroke="#e2e8f0"/>
      <line x1="${x + 180}" y1="${y + 206}" x2="${x + 180}" y2="${y + 264}" stroke="#e2e8f0"/>
      <circle cx="${x + 112}" cy="${y + 306}" r="18" fill="${p.accentSoft}" stroke="${p.accent}" stroke-dasharray="3 2"/>
      <text x="${x + 112}" y="${y + 310}" font-size="8" font-weight="700" fill="${p.badgeText}" text-anchor="middle">SEAL</text>
      <line x1="${x + 222}" y1="${y + 314}" x2="${x + 322}" y2="${y + 314}" stroke="#475569" stroke-width="1.5"/>
      <text x="${x + 272}" y="${y + 330}" font-size="9" font-weight="600" fill="#64748b" text-anchor="middle">Signature / DDO</text>`;
  }

  // Default / Calculator / Tax / MDM / Exam dashboard card preview
  const labels =
    theme === 'mdm'
      ? ['Primary Rate', 'Upper Primary', 'Grain Ledger', 'Total Cost']
      : theme === 'exam'
        ? ['Marks Entry', 'Grade / CCE', 'Room Plan', 'Result Sheet']
        : theme === 'tax'
          ? ['Gross Income', 'Deductions', 'Old Regime', 'New Regime']
          : ['Basic Pay', 'DA / HRA', 'Deductions', 'Net Result'];
  const heights = [62, 86, 52, 108];

  let bars = '';
  for (let i = 0; i < 4; i++) {
    const bx = x + 36 + i * 86;
    const bh = heights[i];
    const by = y + 218 - bh;
    const barColor = i === 3 ? p.accent : i === 1 ? '#fde785' : '#94a3b8';
    bars += `<rect x="${bx}" y="${by}" width="54" height="${bh}" rx="8" fill="${barColor}" opacity="${i === 2 ? '0.55' : '0.92'}"/>`;
    bars += `<text x="${bx + 27}" y="${y + 238}" font-size="10" font-weight="600" fill="#475569" text-anchor="middle">${labels[i].split(' ')[0]}</text>`;
  }

  return `${frame}<text x="${x + 370}" y="${y + 26}" font-size="11" font-weight="700" fill="${p.badgeText}" text-anchor="end">Live Calculation View</text>
    <rect x="${x + 22}" y="${y + 60}" width="166" height="44" rx="10" fill="${p.accentSoft}" stroke="${p.accentBorder}"/>
    <text x="${x + 36}" y="${y + 80}" font-size="10" font-weight="600" fill="${p.badgeText}">AUTO COMPUTE</text>
    <rect x="${x + 36}" y="${y + 88}" width="92" height="6" rx="3" fill="${p.accent}" opacity="0.6"/>
    <rect x="${x + 204}" y="${y + 60}" width="166" height="44" rx="10" fill="#fffbeb" stroke="#fde68a"/>
    <text x="${x + 218}" y="${y + 80}" font-size="10" font-weight="600" fill="#92400e">BILINGUAL PDF</text>
    <rect x="${x + 218}" y="${y + 88}" width="84" height="6" rx="3" fill="#d97706" opacity="0.6"/>
    ${bars}
    <rect x="${x + 22}" y="${y + 264}" width="348" height="36" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="${x + 38}" y="${y + 286}" font-size="11" font-weight="700" fill="${p.ink}">Tabular Numbers · Instant Formula</text>
    <rect x="${x + 22}" y="${y + 310}" width="348" height="36" rx="10" fill="${p.accent}" />
    <text x="${x + 196}" y="${y + 333}" font-size="12" font-weight="700" fill="#ffffff" text-anchor="middle">Calculate &amp; Download Official Sheet →</text>`;
}

export function buildToolInfographicSvg(meta: ToolInfographicMeta): string {
  const theme = detectInfographicTheme(meta.routePath, meta.titleEn);
  const p = getPalette(theme);
  const titleLines = wrapLines(meta.titleEn, 30, 2);
  const hiSubtitle = clampText(meta.titleHi, 54);
  const descLines = wrapLines(meta.subtitleEn, 54, 2);
  const displayUrl = `shalasahayak.in${meta.routePath.startsWith('/') ? meta.routePath : `/${meta.routePath}`}`;
  const kwText = clampText(meta.keywords.slice(0, 4).join(' · '), 64);

  const svgTitle = escapeXml(`${meta.titleEn} — Visual Infographic | ShalaSahayak.in`);
  const svgDesc = escapeXml(
    `${meta.subtitleEn} Free bilingual English & Hindi Rajasthan Education Department tool infographic on ${displayUrl}.`
  );

  const logoHref = escapeXml(
    meta.logoDataUri || 'https://shalasahayak.in/assets/aistudio/images_ed79f2c5.jpeg'
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="t d">
  <title id="t">${svgTitle}</title>
  <desc id="d">${svgDesc}</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bgStart}"/>
      <stop offset="100%" stop-color="${p.bgEnd}"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p.accent}"/>
      <stop offset="100%" stop-color="#fde785"/>
    </linearGradient>
    <clipPath id="ssLogoClip">
      <rect x="72" y="56" width="52" height="52" rx="14"/>
    </clipPath>
    <clipPath id="ssLogoClipSm">
      <rect x="72" y="544" width="36" height="36" rx="9"/>
    </clipPath>
    <filter id="cardShadow" x="-5%" y="-5%" width="110%" height="115%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#020617" flood-opacity="0.35"/>
    </filter>
  </defs>

  <!-- Outer Frame -->
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1090" cy="70" r="190" fill="${p.accent}" opacity="0.16"/>
  <circle cx="100" cy="590" r="170" fill="#fde785" opacity="0.11"/>

  <!-- White Infographic Canvas -->
  <g filter="url(#cardShadow)">
    <rect x="36" y="32" width="1128" height="566" rx="28" fill="#ffffff"/>
  </g>
  <rect x="36" y="32" width="1128" height="10" rx="5" fill="url(#bar)"/>

  <!-- Header Row with Original ShalaSahayak.in Logo -->
  <g font-family="'Plus Jakarta Sans', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif">
    <rect x="70" y="54" width="56" height="56" rx="15" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <image href="${logoHref}" xlink:href="${logoHref}" x="72" y="56" width="52" height="52" preserveAspectRatio="xMidYMid slice" clip-path="url(#ssLogoClip)"/>
    <text x="140" y="79" font-size="21" font-weight="800" fill="#0f172a">ShalaSahayak.in</text>
    <text x="140" y="100" font-size="13" font-weight="600" fill="#64748b">Rajasthan School Utility Infographic · Bilingual EN / HI</text>

    <rect x="860" y="64" width="268" height="36" rx="18" fill="${p.badgeBg}"/>
    <text x="994" y="87" font-size="13" font-weight="700" fill="${p.badgeText}" text-anchor="middle">${escapeXml(clampText(meta.categoryLabelEn, 28))}</text>

    <line x1="72" y1="120" x2="1128" y2="120" stroke="#e2e8f0" stroke-width="1.5"/>

    <!-- Left Content Column -->
    <text x="72" y="172" font-size="38" font-weight="800" fill="#0f172a">
      ${titleLines.map((ln, idx) => `<tspan x="72" dy="${idx === 0 ? 0 : 48}">${escapeXml(ln)}</tspan>`).join('')}
    </text>

    <text x="72" y="${titleLines.length > 1 ? 262 : 218}" font-size="21" font-weight="700" fill="${p.accent}">
      ${escapeXml(hiSubtitle)}
    </text>

    <text x="72" y="${titleLines.length > 1 ? 304 : 262}" font-size="17" font-weight="500" fill="#475569">
      ${descLines.map((ln, idx) => `<tspan x="72" dy="${idx === 0 ? 0 : 26}">${escapeXml(ln)}</tspan>`).join('')}
    </text>

    <!-- 3-Step Visual Workflow Diagram -->
    <g transform="translate(72, 368)">
      <text x="0" y="0" font-size="13" font-weight="800" fill="#0f172a" letter-spacing="0.6">HOW IT WORKS — 3 SIMPLE STEPS</text>

      <rect x="0" y="16" width="194" height="86" rx="14" fill="${p.accentSoft}" stroke="${p.accentBorder}" stroke-width="1.5"/>
      <circle cx="28" cy="44" r="14" fill="${p.accent}"/>
      <text x="28" y="49" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle">1</text>
      <text x="50" y="49" font-size="14" font-weight="800" fill="#0f172a">Enter Details</text>
      <text x="16" y="76" font-size="12" font-weight="500" fill="#475569">Fast bilingual inputs,</text>
      <text x="16" y="92" font-size="12" font-weight="500" fill="#475569">auto-saved locally.</text>

      <path d="M200 59 L214 59" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/>

      <rect x="220" y="16" width="194" height="86" rx="14" fill="#fffbeb" stroke="#fde68a" stroke-width="1.5"/>
      <circle cx="248" cy="44" r="14" fill="#d97706"/>
      <text x="248" y="49" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle">2</text>
      <text x="270" y="49" font-size="14" font-weight="800" fill="#0f172a">Auto Process</text>
      <text x="236" y="76" font-size="12" font-weight="500" fill="#475569">Rajasthan rules &amp; exact</text>
      <text x="236" y="92" font-size="12" font-weight="500" fill="#475569">tabular calculations.</text>

      <path d="M420 59 L434 59" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>

      <rect x="440" y="16" width="194" height="86" rx="14" fill="#f0fdf4" stroke="#bbf7d0" stroke-width="1.5"/>
      <circle cx="468" cy="44" r="14" fill="#059669"/>
      <text x="468" y="49" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle">3</text>
      <text x="490" y="49" font-size="14" font-weight="800" fill="#0f172a">Print / PDF</text>
      <text x="456" y="76" font-size="12" font-weight="500" fill="#475569">Clean Hindi/English PDF</text>
      <text x="456" y="92" font-size="12" font-weight="500" fill="#475569">&amp; instant image share.</text>
    </g>

    <!-- Keyword Strip -->
    <text x="72" y="502" font-size="12" font-weight="600" fill="#64748b">${escapeXml(kwText)}</text>

    <!-- Right-side Bespoke Tool Preview Mockup -->
    ${renderToolPreviewMockup(theme, p)}

    <!-- Bottom Bar with Original ShalaSahayak.in Logo -->
    <rect x="36" y="528" width="1128" height="70" rx="0" fill="#111827"/>
    <rect x="36" y="528" width="1128" height="4" fill="#fde785"/>
    <rect x="36" y="570" width="1128" height="28" rx="28" fill="#111827"/>
    <rect x="70" y="542" width="40" height="40" rx="10" fill="#ffffff"/>
    <image href="${logoHref}" xlink:href="${logoHref}" x="72" y="544" width="36" height="36" preserveAspectRatio="xMidYMid slice" clip-path="url(#ssLogoClipSm)"/>
    <text x="122" y="569" font-size="18" font-weight="700" fill="#ffffff">${escapeXml(clampText(displayUrl, 60))}</text>
    <rect x="868" y="544" width="260" height="38" rx="19" fill="#fde785"/>
    <text x="998" y="568" font-size="14" font-weight="800" fill="#111827" text-anchor="middle">Open Free Online Tool →</text>
  </g>
</svg>`;
}
