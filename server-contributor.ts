/**
 * Express API router mirroring the Cloudflare Worker + D1 Contributor-cum-Reviewer Portal.
 * Runs live inside AI Studio Preview & Node.js deployments using atomic JSON persistence
 * strictly confined to .data/contributor-portal.json with the exact 6-table schema.
 *
 * Security:
 * - Admin secret read from process.env.CONTRIBUTOR_ADMIN_SECRET (never hardcoded).
 * - If unset on first run and no password hash is stored yet, supports one-time
 *   POST /api/admin/setup using scrypt hashing (locks automatically once claimed).
 * - Bank account numbers encrypted at rest via AES-256-GCM.
 * - Session tokens signed via HMAC-SHA256 using process.env.CONTRIBUTOR_SESSION_SECRET
 *   with an in-memory random 32-byte fallback.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, Request, Response } from 'express';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.resolve(DATA_DIR, 'contributor-portal.json');

const ALLOWED_BACKGROUNDS = new Set(['Teacher', 'Principal', 'Developer', 'UI-UX', 'Other']);
const ALLOWED_CHANNELS = new Set(['PWA', 'APK', 'Web', 'WEB']);
const ALLOWED_STATUSES = new Set([
  'APPLIED',
  'APP_DOWNLOADED',
  'REVIEW_SUBMITTED',
  'AGREEMENT_SIGNED',
  'APPROVED',
  'REJECTED',
  'SUSPENDED',
]);
const ALLOWED_PAYOUT_STATUSES = new Set(['PENDING', 'LOCKED', 'PAID', 'HOLD']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const UPI_RE = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9.-]{2,32}$/;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const CID_RE = /^SS-CNTR-\d{4}-\d{4}$/;

// In-memory cryptographic fallbacks for local preview when env vars aren't set yet
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const EPHEMERAL_ENCRYPTION_KEY = crypto.randomBytes(32).toString('hex');

const getSessionSecret = () =>
  process.env.CONTRIBUTOR_SESSION_SECRET?.trim() || EPHEMERAL_SESSION_SECRET;
const getEncryptionKeyRaw = () =>
  process.env.CONTRIBUTOR_ENCRYPTION_KEY?.trim() ||
  process.env.CONTRIBUTOR_SESSION_SECRET?.trim() ||
  EPHEMERAL_ENCRYPTION_KEY;
const getIpSalt = () => process.env.CONTRIBUTOR_IP_SALT?.trim() || 'shalasahayak-local';
const getTelegramInviteUrl = () =>
  process.env.TELEGRAM_DEV_INVITE_URL?.trim() || 'https://t.me/shalasahayak';

interface ContributorRow {
  id: number;
  contributor_id: string;
  full_name: string;
  email: string;
  phone_whatsapp: string;
  city_state: string;
  background: string;
  portal_experience: string;
  portfolio_url: string;
  weekly_hours: number;
  proposed_tool_name: string;
  proposed_tool_desc: string;
  app_downloaded: number;
  app_download_channel: string;
  status: string;
  admin_notes: string;
  telegram_invite_sent: number;
  created_at: string;
  updated_at: string;
  approved_at: string | null;
}

interface ReviewRow {
  id: number;
  contributor_id: string;
  rating_ui: number;
  rating_mobile: number;
  rating_speed: number;
  rating_accuracy: number;
  rating_language: number;
  avg_rating: number;
  biggest_gap: string;
  top_tool_idea: string;
  checklist_json: string;
  submitted_at: string;
}

interface AgreementRow {
  id: number;
  contributor_id: string;
  agreement_version: string;
  digital_signature: string;
  signed_at: string;
  ip_hash: string;
  payout_method: 'UPI' | 'BANK';
  upi_id: string;
  account_holder: string;
  bank_name: string;
  account_number_encrypted: string;
  ifsc_code: string;
  verified_by_admin: number;
}

interface ToolRow {
  id: number;
  tool_slug: string;
  tool_name: string;
  tool_url: string;
  contributor_id: string;
  share_percent: number;
  mention_badge_text: string;
  is_active: number;
  created_at: string;
}

interface RevenueRow {
  id: number;
  contributor_id: string;
  tool_slug: string;
  month_year: string;
  visits: number;
  clicks: number;
  gross_revenue_inr: number;
  deductions_inr: number;
  net_revenue_inr: number;
  payout_status: 'PENDING' | 'LOCKED' | 'PAID' | 'HOLD';
  payout_ref_utr: string;
  updated_at: string;
}

interface AuditRow {
  id: number;
  admin_action: string;
  target_contributor_id: string;
  details_json: string;
  created_at: string;
}

interface PortalDb {
  nextId: number;
  adminPasswordHash: string | null;
  contributors: ContributorRow[];
  reviews: ReviewRow[];
  agreements_and_payouts: AgreementRow[];
  tools_attribution: ToolRow[];
  revenue_ledger: RevenueRow[];
  admin_audit_logs: AuditRow[];
}

function emptyDb(): PortalDb {
  return {
    nextId: 1,
    adminPasswordHash: null,
    contributors: [],
    reviews: [],
    agreements_and_payouts: [],
    tools_attribution: [],
    revenue_ledger: [],
    admin_audit_logs: [],
  };
}

function readDb(): PortalDb {
  try {
    if (!fs.existsSync(STORE_FILE)) return emptyDb();
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PortalDb>;
    return {
      ...emptyDb(),
      ...parsed,
      contributors: Array.isArray(parsed.contributors) ? parsed.contributors : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      agreements_and_payouts: Array.isArray(parsed.agreements_and_payouts) ? parsed.agreements_and_payouts : [],
      tools_attribution: Array.isArray(parsed.tools_attribution) ? parsed.tools_attribution : [],
      revenue_ledger: Array.isArray(parsed.revenue_ledger) ? parsed.revenue_ledger : [],
      admin_audit_logs: Array.isArray(parsed.admin_audit_logs) ? parsed.admin_audit_logs : [],
    };
  } catch {
    return emptyDb();
  }
}

function writeDb(db: PortalDb): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const resolved = path.resolve(STORE_FILE);
    if (!resolved.startsWith(DATA_DIR + path.sep)) return;
    fs.writeFileSync(resolved, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // Non-fatal on read-only filesystem
  }
}

function cleanStr(val: unknown, maxLen = 200): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeHttpUrl(raw: unknown): string {
  const s = cleanStr(raw, 300);
  if (!s) return '';
  try {
    const parsed = new URL(s);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

function neutralizeCsvCell(value: unknown): string {
  const str = String(value === undefined || value === null ? '' : value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function hashAdminPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyAdminPasswordHash(password: string, stored: string): boolean {
  const idx = stored.indexOf(':');
  if (idx === -1) return false;
  const salt = stored.slice(0, idx);
  const expected = stored.slice(idx + 1);
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expected, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function timingSafeStrEq(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function encryptSensitive(plaintext: string): string {
  if (!plaintext) return '';
  const key = crypto.createHash('sha256').update(getEncryptionKeyRaw()).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64')}:${encrypted.toString('base64')}:${tag.toString('base64')}`;
}

function decryptSensitive(blob: string): string {
  if (!blob) return '';
  const parts = blob.split(':');
  if (parts.length !== 3) return '';
  try {
    const key = crypto.createHash('sha256').update(getEncryptionKeyRaw()).digest();
    const iv = Buffer.from(parts[0], 'base64');
    const ct = Buffer.from(parts[1], 'base64');
    const tag = Buffer.from(parts[2], 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
}

function maskAccountNumber(num: string): string {
  if (num.length <= 4) return num ? '****' : '';
  return `${'*'.repeat(Math.max(4, num.length - 4))}${num.slice(-4)}`;
}

function signSessionToken(payload: { cid: string; email: string }): string {
  const headerB64 = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
  const bodyB64 = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${headerB64}.${bodyB64}`)
    .digest('base64url');
  return `${headerB64}.${bodyB64}.${sig}`;
}

function verifySessionToken(token: string): { cid: string; email: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sigB64] = parts;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${headerB64}.${bodyB64}`)
    .digest('base64url');
  if (!timingSafeStrEq(sigB64, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(bodyB64, 'base64url').toString('utf8'));
    if (!parsed?.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function generateUniqueCid(db: PortalDb): string {
  const year = new Date().getFullYear();
  for (let i = 0; i < 12; i++) {
    const num = String((crypto.randomInt(0, 9000)) + 1000);
    const candidate = `SS-CNTR-${year}-${num}`;
    if (!db.contributors.some((c) => c.contributor_id === candidate)) return candidate;
  }
  return `SS-CNTR-${year}-${String(Date.now()).slice(-4)}`;
}

async function syncToGoogleSheets(type: string, safeData: Record<string, unknown>) {
  const rawWebhook = process.env.SHEETS_WEBHOOK_URL?.trim() || '';
  if (!rawWebhook) return { skipped: true };
  let parsed: URL;
  try {
    parsed = new URL(rawWebhook);
  } catch {
    return { ok: false, error: 'Invalid SHEETS_WEBHOOK_URL' };
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'script.google.com') {
    return { ok: false, error: 'Webhook must use https://script.google.com' };
  }
  try {
    const res = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        webhook_secret: process.env.SHEETS_WEBHOOK_SECRET || '',
        type,
        data: safeData,
      }),
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, error: 'Sheets webhook unreachable' };
  }
}

export function registerContributorPortalRoutes(
  app: Express,
  checkRateLimit: (key: string, max: number, windowMs: number) => boolean
): void {
  let db = readDb();

  const logAudit = (action: string, targetCid: string, details: Record<string, unknown>) => {
    db.admin_audit_logs.unshift({
      id: db.nextId++,
      admin_action: action,
      target_contributor_id: targetCid,
      details_json: JSON.stringify(details),
      created_at: new Date().toISOString(),
    });
    if (db.admin_audit_logs.length > 500) db.admin_audit_logs = db.admin_audit_logs.slice(0, 500);
  };

  const resolveContributor = (req: Request): ContributorRow | null => {
    const customHeader = String(req.headers['x-contributor-token'] || '').trim();
    const authHeader = String(req.headers.authorization || '').trim();
    const token = customHeader || (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '');
    if (token) {
      const decoded = verifySessionToken(token);
      if (decoded?.cid) {
        const match = db.contributors.find((c) => c.contributor_id === decoded.cid);
        if (match) return match;
      }
    }
    const cid = cleanStr(req.query.contributor_id, 30).toUpperCase();
    const email = cleanStr(req.query.email, 160).toLowerCase();
    if (cid && email && CID_RE.test(cid) && EMAIL_RE.test(email)) {
      return (
        db.contributors.find(
          (c) => c.contributor_id === cid && c.email.toLowerCase() === email
        ) ?? null
      );
    }
    return null;
  };

  const checkAdminAuth = (req: Request): { ok: boolean; status?: number; error?: string } => {
    const envSecret = process.env.CONTRIBUTOR_ADMIN_SECRET?.trim() || '';
    const auth = String(req.headers.authorization || '').trim();
    if (!auth.startsWith('Bearer ')) {
      return { ok: false, status: 401, error: 'Missing Bearer admin token.' };
    }
    const token = auth.slice(7).trim();
    if (envSecret) {
      return timingSafeStrEq(token, envSecret)
        ? { ok: true }
        : { ok: false, status: 403, error: 'Invalid admin credentials.' };
    }
    if (!db.adminPasswordHash) {
      return {
        ok: false,
        status: 401,
        error: 'Admin password not initialized yet. Use first-run setup.',
      };
    }
    return verifyAdminPasswordHash(token, db.adminPasswordHash)
      ? { ok: true }
      : { ok: false, status: 403, error: 'Invalid admin credentials.' };
  };

  const buildDossier = (row: ContributorRow, includeUnmaskedPayout = false) => {
    const review = db.reviews
      .filter((r) => r.contributor_id === row.contributor_id)
      .sort((a, b) => b.id - a.id)[0] ?? null;

    const ag =
      db.agreements_and_payouts.find((a) => a.contributor_id === row.contributor_id) ?? null;

    const tools = db.tools_attribution
      .filter((t) => t.contributor_id === row.contributor_id)
      .sort((a, b) => b.id - a.id);

    const ledger = db.revenue_ledger
      .filter((r) => r.contributor_id === row.contributor_id)
      .sort((a, b) => b.month_year.localeCompare(a.month_year));

    let portalExperience: string[] = [];
    try {
      portalExperience = JSON.parse(row.portal_experience || '[]');
    } catch {
      portalExperience = [];
    }

    let checklist: Record<string, unknown> = {};
    if (review) {
      try {
        checklist = JSON.parse(review.checklist_json || '{}');
      } catch {
        checklist = {};
      }
    }

    let agreement: Record<string, unknown> | null = null;
    if (ag) {
      const decrypted = ag.account_number_encrypted
        ? decryptSensitive(ag.account_number_encrypted)
        : '';
      agreement = {
        agreement_version: ag.agreement_version,
        digital_signature: ag.digital_signature,
        signed_at: ag.signed_at,
        payout_method: ag.payout_method,
        upi_id: ag.upi_id,
        account_holder: ag.account_holder,
        bank_name: ag.bank_name,
        account_number_masked: maskAccountNumber(decrypted),
        ...(includeUnmaskedPayout && decrypted ? { account_number_unmasked: decrypted } : {}),
        ifsc_code: ag.ifsc_code,
        verified_by_admin: Boolean(ag.verified_by_admin),
      };
    }

    const totals = ledger.reduce(
      (acc, item) => {
        acc.visits += Number(item.visits || 0);
        acc.clicks += Number(item.clicks || 0);
        acc.gross_revenue_inr += Number(item.gross_revenue_inr || 0);
        acc.deductions_inr += Number(item.deductions_inr || 0);
        acc.net_revenue_inr += Number(item.net_revenue_inr || 0);
        if (item.payout_status === 'PENDING' || item.payout_status === 'LOCKED') {
          acc.pending_payout_inr += Number(item.net_revenue_inr || 0);
        }
        if (item.payout_status === 'PAID') {
          acc.paid_payout_inr += Number(item.net_revenue_inr || 0);
        }
        return acc;
      },
      {
        visits: 0,
        clicks: 0,
        gross_revenue_inr: 0,
        deductions_inr: 0,
        net_revenue_inr: 0,
        pending_payout_inr: 0,
        paid_payout_inr: 0,
      }
    );

    const isApproved = row.status === 'APPROVED';
    return {
      contributor: {
        ...row,
        portal_experience: portalExperience,
        app_downloaded: Boolean(row.app_downloaded),
        telegram_invite_sent: Boolean(row.telegram_invite_sent),
      },
      review: review
        ? {
            rating_ui: review.rating_ui,
            rating_mobile: review.rating_mobile,
            rating_speed: review.rating_speed,
            rating_accuracy: review.rating_accuracy,
            rating_language: review.rating_language,
            avg_rating: review.avg_rating,
            biggest_gap: review.biggest_gap,
            top_tool_idea: review.top_tool_idea,
            checklist,
            submitted_at: review.submitted_at,
          }
        : null,
      agreement,
      tools,
      revenue_ledger: ledger,
      revenue_summary: totals,
      telegram_invite_url: isApproved ? getTelegramInviteUrl() : null,
    };
  };

  // --- First-run admin setup status & atomic claim (only active when env secret unset) ---
  app.get('/api/admin/setup-status', (_req: Request, res: Response) => {
    const envConfigured = Boolean(process.env.CONTRIBUTOR_ADMIN_SECRET?.trim());
    res.json({
      ok: true,
      env_configured: envConfigured,
      claimed: envConfigured || Boolean(db.adminPasswordHash),
      needs_setup: !envConfigured && !db.adminPasswordHash,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envConfigured = Boolean(process.env.CONTRIBUTOR_ADMIN_SECRET?.trim());
    if (envConfigured || db.adminPasswordHash) {
      res.status(409).json({ ok: false, error: 'Admin password is already configured.' });
      return;
    }
    const password = cleanStr(req.body?.password, 128);
    if (password.length < 8) {
      res.status(400).json({ ok: false, error: 'Please choose an admin password of at least 8 characters.' });
      return;
    }
    db.adminPasswordHash = hashAdminPassword(password);
    logAudit('INITIAL_ADMIN_SETUP', '', { method: 'scrypt' });
    writeDb(db);
    res.status(201).json({ ok: true, message: 'Admin password set and locked.' });
  });

  // --- 1. POST /api/apply ---
  app.post('/api/apply', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`contrib-apply:${ip}`, 15, 10 * 60_000)) {
      res.status(429).json({ ok: false, error: 'Too many applications. Please wait a few minutes.' });
      return;
    }
    const fullName = cleanStr(req.body?.full_name, 100);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const phone = cleanStr(req.body?.phone_whatsapp, 25);
    const cityState = cleanStr(req.body?.city_state, 100);
    const background = cleanStr(req.body?.background, 30);
    const expRaw = Array.isArray(req.body?.portal_experience) ? req.body.portal_experience : [];
    const portalExp = expRaw.map((x: unknown) => cleanStr(x, 40)).filter(Boolean).slice(0, 8);
    const portfolioUrl = sanitizeHttpUrl(req.body?.portfolio_url);
    const weeklyHours = Math.max(1, Math.min(80, Math.round(Number(req.body?.weekly_hours || 5))));
    const proposedToolName = cleanStr(req.body?.proposed_tool_name, 120);
    const proposedToolDesc = cleanStr(req.body?.proposed_tool_desc, 1200);

    if (fullName.length < 2) { res.status(400).json({ ok: false, error: 'Valid full name is required.' }); return; }
    if (!EMAIL_RE.test(email)) { res.status(400).json({ ok: false, error: 'Valid email address is required.' }); return; }
    if (phone.length < 8) { res.status(400).json({ ok: false, error: 'Valid WhatsApp number is required.' }); return; }
    if (cityState.length < 2) { res.status(400).json({ ok: false, error: 'City & State are required.' }); return; }
    if (!ALLOWED_BACKGROUNDS.has(background)) { res.status(400).json({ ok: false, error: 'Invalid background.' }); return; }
    if (proposedToolName.length < 3 || proposedToolDesc.length < 10) {
      res.status(400).json({ ok: false, error: 'Proposed tool name and description are required.' });
      return;
    }

    const existing = db.contributors.find((c) => c.email.toLowerCase() === email);
    if (existing) {
      const token = signSessionToken({ cid: existing.contributor_id, email: existing.email });
      res.json({
        ok: true,
        resumed: true,
        contributor_id: existing.contributor_id,
        status: existing.status,
        session_token: token,
      });
      return;
    }

    const cid = generateUniqueCid(db);
    const now = new Date().toISOString();
    const row: ContributorRow = {
      id: db.nextId++,
      contributor_id: cid,
      full_name: fullName,
      email,
      phone_whatsapp: phone,
      city_state: cityState,
      background,
      portal_experience: JSON.stringify(portalExp),
      portfolio_url: portfolioUrl,
      weekly_hours: weeklyHours,
      proposed_tool_name: proposedToolName,
      proposed_tool_desc: proposedToolDesc,
      app_downloaded: 0,
      app_download_channel: '',
      status: 'APPLIED',
      admin_notes: '',
      telegram_invite_sent: 0,
      created_at: now,
      updated_at: now,
      approved_at: null,
    };
    db.contributors.unshift(row);
    writeDb(db);
    void syncToGoogleSheets('contributor', {
      contributor_id: cid,
      full_name: fullName,
      email,
      city_state: cityState,
      background,
      status: 'APPLIED',
      proposed_tool_name: proposedToolName,
    });

    res.status(201).json({
      ok: true,
      contributor_id: cid,
      status: 'APPLIED',
      session_token: signSessionToken({ cid, email }),
    });
  });

  // --- 2. GET /api/me ---
  app.get('/api/me', (req: Request, res: Response) => {
    const row = resolveContributor(req);
    if (!row) {
      res.status(401).json({ ok: false, error: 'Unauthorized. Provide a valid session token or Contributor ID + Email.' });
      return;
    }
    res.json({
      ok: true,
      ...buildDossier(row, false),
      session_token: signSessionToken({ cid: row.contributor_id, email: row.email }),
    });
  });

  // --- 3. POST /api/app-downloaded ---
  app.post('/api/app-downloaded', (req: Request, res: Response) => {
    const row = resolveContributor(req);
    if (!row) { res.status(401).json({ ok: false, error: 'Unauthorized.' }); return; }
    const rawCh = cleanStr(req.body?.channel || req.body?.app_download_channel || 'PWA', 10);
    row.app_downloaded = 1;
    row.app_download_channel = ALLOWED_CHANNELS.has(rawCh) ? (rawCh === 'WEB' ? 'Web' : rawCh) : 'PWA';
    if (row.status === 'APPLIED') row.status = 'APP_DOWNLOADED';
    row.updated_at = new Date().toISOString();
    writeDb(db);
    res.json({ ok: true, status: row.status, app_download_channel: row.app_download_channel });
  });

  // --- 4. POST /api/review ---
  app.post('/api/review', (req: Request, res: Response) => {
    const row = resolveContributor(req);
    if (!row) { res.status(401).json({ ok: false, error: 'Unauthorized.' }); return; }
    const clamp = (v: unknown) => Math.max(1, Math.min(5, Math.round(Number(v || 0))));
    const rUi = clamp(req.body?.rating_ui);
    const rMob = clamp(req.body?.rating_mobile);
    const rSpd = clamp(req.body?.rating_speed);
    const rAcc = clamp(req.body?.rating_accuracy);
    const rLang = clamp(req.body?.rating_language);
    const avg = Number(((rUi + rMob + rSpd + rAcc + rLang) / 5).toFixed(2));
    const biggestGap = cleanStr(req.body?.biggest_gap, 1500);
    const topToolIdea = cleanStr(req.body?.top_tool_idea, 1200);
    if (biggestGap.length < 10) {
      res.status(400).json({ ok: false, error: 'Please share at least 10 characters on the biggest gap noticed.' });
      return;
    }
    if (topToolIdea.length < 5) {
      res.status(400).json({ ok: false, error: 'Please share your top tool idea.' });
      return;
    }
    const now = new Date().toISOString();
    db.reviews.push({
      id: db.nextId++,
      contributor_id: row.contributor_id,
      rating_ui: rUi,
      rating_mobile: rMob,
      rating_speed: rSpd,
      rating_accuracy: rAcc,
      rating_language: rLang,
      avg_rating: avg,
      biggest_gap: biggestGap,
      top_tool_idea: topToolIdea,
      checklist_json: JSON.stringify(
        req.body?.checklist && typeof req.body.checklist === 'object' ? req.body.checklist : {}
      ),
      submitted_at: now,
    });
    if (row.status === 'APPLIED' || row.status === 'APP_DOWNLOADED') row.status = 'REVIEW_SUBMITTED';
    row.updated_at = now;
    writeDb(db);
    res.json({ ok: true, avg_rating: avg, status: row.status });
  });

  // --- 5. POST /api/agreement ---
  app.post('/api/agreement', (req: Request, res: Response) => {
    const row = resolveContributor(req);
    if (!row) { res.status(401).json({ ok: false, error: 'Unauthorized.' }); return; }
    const consent = req.body?.consent === true;
    const signature = cleanStr(req.body?.digital_signature, 120);
    const payoutMethod = cleanStr(req.body?.payout_method, 10).toUpperCase();
    const upiId = cleanStr(req.body?.upi_id, 100);
    const accountHolder = cleanStr(req.body?.account_holder, 120);
    const bankName = cleanStr(req.body?.bank_name, 120);
    const accountNumber = cleanStr(req.body?.account_number, 32).replace(/\s+/g, '');
    const ifscCode = cleanStr(req.body?.ifsc_code, 15).toUpperCase();

    if (!consent) { res.status(400).json({ ok: false, error: 'Agreement consent checkbox is mandatory.' }); return; }
    if (signature.length < 3) { res.status(400).json({ ok: false, error: 'Digital signature is required.' }); return; }
    if (payoutMethod !== 'UPI' && payoutMethod !== 'BANK') {
      res.status(400).json({ ok: false, error: 'Select UPI or BANK payout method.' });
      return;
    }
    if (payoutMethod === 'UPI' && !UPI_RE.test(upiId)) {
      res.status(400).json({ ok: false, error: 'Valid UPI ID is required (e.g. name@upi).' });
      return;
    }
    if (payoutMethod === 'BANK') {
      if (accountHolder.length < 2 || bankName.length < 2 || !/^\d{9,20}$/.test(accountNumber) || !IFSC_RE.test(ifscCode)) {
        res.status(400).json({ ok: false, error: 'Provide valid bank holder name, bank name, 9–20 digit account number, and IFSC.' });
        return;
      }
    }

    const now = new Date().toISOString();
    const ipHash = crypto
      .createHash('sha256')
      .update(`${req.ip || 'unknown'}:${getIpSalt()}`)
      .digest('hex');

    const record: AgreementRow = {
      id: db.nextId++,
      contributor_id: row.contributor_id,
      agreement_version: '2026-v1',
      digital_signature: signature,
      signed_at: now,
      ip_hash: ipHash,
      payout_method: payoutMethod,
      upi_id: payoutMethod === 'UPI' ? upiId : '',
      account_holder: payoutMethod === 'BANK' ? accountHolder : '',
      bank_name: payoutMethod === 'BANK' ? bankName : '',
      account_number_encrypted: payoutMethod === 'BANK' ? encryptSensitive(accountNumber) : '',
      ifsc_code: payoutMethod === 'BANK' ? ifscCode : '',
      verified_by_admin: 0,
    };
    const idx = db.agreements_and_payouts.findIndex((a) => a.contributor_id === row.contributor_id);
    if (idx >= 0) db.agreements_and_payouts[idx] = record;
    else db.agreements_and_payouts.push(record);

    if (!['APPROVED', 'SUSPENDED', 'REJECTED'].includes(row.status)) {
      row.status = 'AGREEMENT_SIGNED';
    }
    row.updated_at = now;
    writeDb(db);
    void syncToGoogleSheets('contributor', {
      contributor_id: row.contributor_id,
      full_name: row.full_name,
      email: row.email,
      city_state: row.city_state,
      background: row.background,
      status: row.status,
      app_download_channel: row.app_download_channel,
      proposed_tool_name: row.proposed_tool_name,
      payout_method: payoutMethod,
      signed_at: now,
    });
    res.json({ ok: true, status: row.status, agreement_version: '2026-v1', signed_at: now });
  });

  // --- 6. GET /api/tools/:tool_slug/credit ---
  app.get('/api/tools/:tool_slug/credit', (req: Request, res: Response) => {
    const slug = cleanStr(req.params.tool_slug, 80).toLowerCase();
    if (!SLUG_RE.test(slug)) {
      res.status(400).json({ ok: false, error: 'Invalid tool slug.' });
      return;
    }
    const tool = db.tools_attribution.find((t) => t.tool_slug === slug && t.is_active === 1);
    if (!tool) { res.json({ ok: true, attributed: false, tool_slug: slug }); return; }
    const owner = db.contributors.find(
      (c) => c.contributor_id === tool.contributor_id && c.status === 'APPROVED'
    );
    if (!owner) { res.json({ ok: true, attributed: false, tool_slug: slug }); return; }
    res.json({
      ok: true,
      attributed: true,
      tool_slug: tool.tool_slug,
      tool_name: tool.tool_name,
      tool_url: tool.tool_url,
      contributor_id: owner.contributor_id,
      contributor_name: owner.full_name,
      city_state: owner.city_state,
      background: owner.background,
      share_percent: tool.share_percent,
      badge_text: tool.mention_badge_text,
    });
  });

  // --- 7. POST /api/webhook/sheets-sync ---
  app.post('/api/webhook/sheets-sync', async (req: Request, res: Response) => {
    const auth = checkAdminAuth(req);
    if (!auth.ok) { res.status(auth.status || 401).json({ ok: false, error: auth.error }); return; }
    const type = req.body?.type === 'revenue' ? 'revenue' : 'contributor';
    const raw = req.body?.data && typeof req.body.data === 'object' ? { ...req.body.data } : {};
    delete raw.account_number;
    delete raw.account_number_encrypted;
    delete raw.account_number_unmasked;
    delete raw.ifsc_code;
    const result = await syncToGoogleSheets(type, raw);
    res.json({ ok: Boolean(result.ok || result.skipped), result });
  });

  // --- Admin: GET /api/admin/applicants ---
  app.get('/api/admin/applicants', (req: Request, res: Response) => {
    const auth = checkAdminAuth(req);
    if (!auth.ok) { res.status(auth.status || 401).json({ ok: false, error: auth.error }); return; }
    const statusFilter = cleanStr(req.query.status, 30).toUpperCase();
    const q = cleanStr(req.query.q, 80).toLowerCase();

    const filtered = db.contributors
      .filter((c) => {
        if (statusFilter && statusFilter !== 'ALL' && ALLOWED_STATUSES.has(statusFilter) && c.status !== statusFilter) {
          return false;
        }
        if (q) {
          const hay = `${c.contributor_id} ${c.full_name} ${c.email} ${c.proposed_tool_name}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((c) => {
        const rev = db.reviews
          .filter((r) => r.contributor_id === c.contributor_id)
          .sort((a, b) => b.id - a.id)[0];
        const ag = db.agreements_and_payouts.find((a) => a.contributor_id === c.contributor_id);
        return {
          ...c,
          avg_rating: rev ? rev.avg_rating : null,
          payout_method: ag ? ag.payout_method : null,
          payout_verified: ag ? ag.verified_by_admin : 0,
        };
      });

    const pendingInr = db.revenue_ledger
      .filter((r) => r.payout_status === 'PENDING' || r.payout_status === 'LOCKED')
      .reduce((sum, r) => sum + Number(r.net_revenue_inr || 0), 0);

    res.json({
      ok: true,
      kpis: {
        total_applicants: db.contributors.length,
        pending_approval: db.contributors.filter((c) => c.status === 'AGREEMENT_SIGNED').length,
        approved_count: db.contributors.filter((c) => c.status === 'APPROVED').length,
        pending_payout_inr: Number(pendingInr.toFixed(2)),
      },
      applicants: filtered,
      tools: db.tools_attribution,
      revenue_ledger: db.revenue_ledger,
    });
  });

  // --- Admin: GET /api/admin/applicants/:cid ---
  app.get('/api/admin/applicants/:cid', (req: Request, res: Response) => {
    const auth = checkAdminAuth(req);
    if (!auth.ok) { res.status(auth.status || 401).json({ ok: false, error: auth.error }); return; }
    const cid = cleanStr(req.params.cid, 30).toUpperCase();
    const row = db.contributors.find((c) => c.contributor_id === cid);
    if (!row) { res.status(404).json({ ok: false, error: 'Applicant not found.' }); return; }
    const unmask = req.query.unmask === '1';
    const auditLogs = db.admin_audit_logs
      .filter((l) => l.target_contributor_id === cid)
      .slice(0, 50);
    res.json({ ok: true, ...buildDossier(row, unmask), audit_logs: auditLogs });
  });

  // --- Admin: POST /api/admin/applicants/:cid/approve ---
  app.post('/api/admin/applicants/:cid/approve', (req: Request, res: Response) => {
    const auth = checkAdminAuth(req);
    if (!auth.ok) { res.status(auth.status || 401).json({ ok: false, error: auth.error }); return; }
    const cid = cleanStr(req.params.cid, 30).toUpperCase();
    const row = db.contributors.find((c) => c.contributor_id === cid);
    if (!row) { res.status(404).json({ ok: false, error: 'Applicant not found.' }); return; }
    const now = new Date().toISOString();
    const notes = cleanStr(req.body?.admin_notes ?? row.admin_notes, 800);
    row.status = 'APPROVED';
    row.admin_notes = notes;
    row.telegram_invite_sent = 1;
    row.approved_at = row.approved_at || now;
    row.updated_at = now;
    const ag = db.agreements_and_payouts.find((a) => a.contributor_id === cid);
    if (ag) ag.verified_by_admin = 1;
    logAudit('APPROVE_CONTRIBUTOR', cid, { notes });
    writeDb(db);

    const whatsappMessageHi = `नमस्कार ${row.full_name} जी! 🎉\nआपका shalasahayak.in Contributor-cum-Reviewer आवेदन स्वीकृत हो गया है।\n\n• Contributor ID: ${cid}\n• स्थिति: APPROVED\n• विशेष सम्मान बैज और 100% नेट रेवेन्यू शेयरिंग सक्रिय\n• अपना आईडी कार्ड, सर्टिफिकेट और डेवलपर टेलीग्राम लिंक देखने के लिए पोर्टल खोलें:\nhttps://shalasahayak.in/contributor`;

    res.json({
      ok: true,
      contributor_id: cid,
      status: 'APPROVED',
      approved_at: row.approved_at,
      telegram_invite_url: getTelegramInviteUrl(),
      whatsapp_message_hi: whatsappMessageHi,
    });
  });

  // --- Admin: POST /api/admin/applicants/:cid/reject ---
  app.post('/api/admin/applicants/:cid/reject', (req: Request, res: Response) => {
    const auth = checkAdminAuth(req);
    if (!auth.ok) { res.status(auth.status || 401).json({ ok: false, error: auth.error }); return; }
    const cid = cleanStr(req.params.cid, 30).toUpperCase();
    const row = db.contributors.find((c) => c.contributor_id === cid);
    if (!row) { res.status(404).json({ ok: false, error: 'Applicant not found.' }); return; }
    const status = req.body?.status === 'SUSPENDED' ? 'SUSPENDED' : 'REJECTED';
    const notes = cleanStr(req.body?.admin_notes, 800);
    if (notes.length < 5) {
      res.status(400).json({ ok: false, error: 'Mandatory admin_notes reason (min 5 characters) required.' });
      return;
    }
    row.status = status;
    row.admin_notes = notes;
    row.updated_at = new Date().toISOString();
    logAudit(status === 'SUSPENDED' ? 'SUSPEND_CONTRIBUTOR' : 'REJECT_CONTRIBUTOR', cid, { notes });
    writeDb(db);
    res.json({ ok: true, contributor_id: cid, status, admin_notes: notes });
  });

  // --- Admin: POST /api/admin/tools ---
  app.post('/api/admin/tools', (req: Request, res: Response) => {
    const auth = checkAdminAuth(req);
    if (!auth.ok) { res.status(auth.status || 401).json({ ok: false, error: auth.error }); return; }
    const toolSlug = cleanStr(req.body?.tool_slug, 80).toLowerCase();
    const toolName = cleanStr(req.body?.tool_name, 140);
    const toolUrl = sanitizeHttpUrl(req.body?.tool_url) || `https://shalasahayak.in/${toolSlug}`;
    const cid = cleanStr(req.body?.contributor_id, 30).toUpperCase();
    const sharePercent = Math.max(0, Math.min(100, Number(req.body?.share_percent ?? 100)));
    const isActive = req.body?.is_active === false || req.body?.is_active === 0 ? 0 : 1;

    if (!SLUG_RE.test(toolSlug)) { res.status(400).json({ ok: false, error: 'Invalid tool_slug.' }); return; }
    if (!toolName || !CID_RE.test(cid)) { res.status(400).json({ ok: false, error: 'tool_name and contributor_id required.' }); return; }
    const owner = db.contributors.find((c) => c.contributor_id === cid);
    if (!owner) { res.status(404).json({ ok: false, error: 'Contributor ID not found.' }); return; }

    const badge = cleanStr(req.body?.mention_badge_text, 140) || `Special Mention: Built with ${owner.full_name} (${cid})`;
    const existingIdx = db.tools_attribution.findIndex((t) => t.tool_slug === toolSlug);
    const rec: ToolRow = {
      id: existingIdx >= 0 ? db.tools_attribution[existingIdx].id : db.nextId++,
      tool_slug: toolSlug,
      tool_name: toolName,
      tool_url: toolUrl,
      contributor_id: cid,
      share_percent: sharePercent,
      mention_badge_text: badge,
      is_active: isActive,
      created_at: new Date().toISOString(),
    };
    if (existingIdx >= 0) db.tools_attribution[existingIdx] = rec;
    else db.tools_attribution.unshift(rec);
    logAudit('UPSERT_TOOL_ATTRIBUTION', cid, { tool_slug: toolSlug, share_percent: sharePercent });
    writeDb(db);
    res.json({ ok: true, tool: rec });
  });

  // --- Admin: POST /api/admin/revenue ---
  app.post('/api/admin/revenue', (req: Request, res: Response) => {
    const auth = checkAdminAuth(req);
    if (!auth.ok) { res.status(auth.status || 401).json({ ok: false, error: auth.error }); return; }
    const cid = cleanStr(req.body?.contributor_id, 30).toUpperCase();
    const toolSlug = cleanStr(req.body?.tool_slug, 80).toLowerCase();
    const monthYear = cleanStr(req.body?.month_year, 7);
    const visits = Math.max(0, Math.round(Number(req.body?.visits || 0)));
    const clicks = Math.max(0, Math.round(Number(req.body?.clicks || 0)));
    const gross = Math.max(0, Number(Number(req.body?.gross_revenue_inr || 0).toFixed(2)));
    const deductions = Math.max(0, Number(Number(req.body?.deductions_inr || 0).toFixed(2)));
    const net = Math.max(0, Number((gross - deductions).toFixed(2)));
    const payoutStatus = cleanStr(req.body?.payout_status || 'PENDING', 15).toUpperCase() as RevenueRow['payout_status'];
    const utr = cleanStr(req.body?.payout_ref_utr || '', 80);

    if (!CID_RE.test(cid) || !SLUG_RE.test(toolSlug) || !MONTH_RE.test(monthYear)) {
      res.status(400).json({ ok: false, error: 'Valid contributor_id, tool_slug, and month_year (YYYY-MM) required.' });
      return;
    }
    if (!ALLOWED_PAYOUT_STATUSES.has(payoutStatus)) {
      res.status(400).json({ ok: false, error: 'Invalid payout_status.' });
      return;
    }

    const now = new Date().toISOString();
    const existingIdx = db.revenue_ledger.findIndex(
      (r) => r.contributor_id === cid && r.tool_slug === toolSlug && r.month_year === monthYear
    );
    const rec: RevenueRow = {
      id: existingIdx >= 0 ? db.revenue_ledger[existingIdx].id : db.nextId++,
      contributor_id: cid,
      tool_slug: toolSlug,
      month_year: monthYear,
      visits,
      clicks,
      gross_revenue_inr: gross,
      deductions_inr: deductions,
      net_revenue_inr: net,
      payout_status: payoutStatus,
      payout_ref_utr: utr,
      updated_at: now,
    };
    if (existingIdx >= 0) db.revenue_ledger[existingIdx] = rec;
    else db.revenue_ledger.unshift(rec);
    logAudit('UPSERT_REVENUE_LEDGER', cid, { tool_slug: toolSlug, month_year: monthYear, net_revenue_inr: net, payout_status: payoutStatus });
    writeDb(db);
    void syncToGoogleSheets('revenue', { ...rec });
    res.json({ ok: true, entry: rec });
  });

  // --- Admin: GET /api/admin/export/csv ---
  app.get('/api/admin/export/csv', (req: Request, res: Response) => {
    const auth = checkAdminAuth(req);
    if (!auth.ok) { res.status(auth.status || 401).json({ ok: false, error: auth.error }); return; }
    const type = req.query.type === 'revenue' ? 'revenue' : 'applicants';
    const filename = `shalasahayak-${type}-${new Date().toISOString().slice(0, 10)}.csv`;
    let csv = '';
    if (type === 'revenue') {
      const header = ['Contributor ID', 'Tool Slug', 'Month', 'Visits', 'Clicks', 'Gross INR', 'Deductions INR', 'Net INR', 'Status', 'UTR Ref', 'Updated At'];
      csv = [
        header.map(neutralizeCsvCell).join(','),
        ...db.revenue_ledger.map((r) =>
          [r.contributor_id, r.tool_slug, r.month_year, r.visits, r.clicks, r.gross_revenue_inr, r.deductions_inr, r.net_revenue_inr, r.payout_status, r.payout_ref_utr, r.updated_at]
            .map(neutralizeCsvCell)
            .join(',')
        ),
      ].join('\r\n');
    } else {
      const header = ['Contributor ID', 'Full Name', 'Email', 'Phone', 'City/State', 'Background', 'Status', 'Avg Rating', 'App Channel', 'Proposed Tool', 'Payout Method', 'Created At', 'Approved At'];
      csv = [
        header.map(neutralizeCsvCell).join(','),
        ...db.contributors.map((r) => {
          const rev = db.reviews.filter((x) => x.contributor_id === r.contributor_id).sort((a, b) => b.id - a.id)[0];
          const ag = db.agreements_and_payouts.find((a) => a.contributor_id === r.contributor_id);
          return [r.contributor_id, r.full_name, r.email, r.phone_whatsapp, r.city_state, r.background, r.status, rev?.avg_rating ?? '', r.app_download_channel, r.proposed_tool_name, ag?.payout_method ?? '', r.created_at, r.approved_at ?? '']
            .map(neutralizeCsvCell)
            .join(',');
        }),
      ].join('\r\n');
    }
    res
      .status(200)
      .setHeader('Content-Type', 'text/csv; charset=utf-8')
      .setHeader('Content-Disposition', `attachment; filename="${filename}"`)
      .send(csv);
  });
}
