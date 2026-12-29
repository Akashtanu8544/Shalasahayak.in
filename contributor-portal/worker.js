/**
 * =============================================================================
 * shalasahayak.in — Contributor-cum-Reviewer Portal (Cloudflare Worker + D1)
 * File: contributor-portal/worker.js
 * Zero external dependencies — uses Web Standards & Web Crypto API only.
 * =============================================================================
 */

const DEFAULT_ALLOWED_ORIGINS = [
  'https://shalasahayak.in',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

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

// In-isolate sliding-window rate limiter (pair with Cloudflare WAF Rate Limiting in production)
const RATE_BUCKETS = new Map();

function checkRateLimit(key, maxRequests, windowMs) {
  const now = Date.now();
  const bucket = RATE_BUCKETS.get(key);
  if (!bucket || now > bucket.resetAt) {
    RATE_BUCKETS.set(key, { count: 1, resetAt: now + windowMs });
    if (RATE_BUCKETS.size > 5000) {
      for (const [k, v] of RATE_BUCKETS) {
        if (now > v.resetAt) RATE_BUCKETS.delete(k);
      }
    }
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

function getAllowedOrigins(env) {
  const raw = (env.ALLOWED_ORIGINS || '').trim();
  if (!raw) return DEFAULT_ALLOWED_ORIGINS;
  return raw
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function buildCorsHeaders(request, env, isPublicEmbed = false) {
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': isPublicEmbed ? 'public, max-age=120' : 'no-store',
  };
  const origin = (request.headers.get('Origin') || '').replace(/\/+$/, '');
  const allowed = getAllowedOrigins(env);

  if (isPublicEmbed) {
    headers['Access-Control-Allow-Origin'] = origin && allowed.includes(origin) ? origin : '*';
    headers['Access-Control-Allow-Methods'] = 'GET, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    return headers;
  }

  if (origin && allowed.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Vary'] = 'Origin';
  } else if (!origin) {
    headers['Access-Control-Allow-Origin'] = allowed[0];
  }
  headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
  headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Contributor-Token';
  headers['Access-Control-Max-Age'] = '600';
  return headers;
}

function jsonResponse(request, env, payload, status = 200, isPublicEmbed = false) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(request, env, isPublicEmbed),
    },
  });
}

function cleanStr(val, maxLen = 200) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeHttpUrl(raw) {
  const s = cleanStr(raw, 300);
  if (!s) return '';
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function neutralizeCsvCell(value) {
  const str = String(value === undefined || value === null ? '' : value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

// =============================================================================
// Web Crypto Helpers: Timing-safe comparison, SHA-256, HMAC JWT, AES-256-GCM
// =============================================================================

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64u) {
  const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
  const bin = atob(b64 + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function sha256Hex(input) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function timingSafeEqualStr(a, b) {
  const ha = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(String(a || ''))));
  const hb = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(String(b || ''))));
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

async function signSessionToken(payload, secret) {
  const headerB64 = bytesToBase64Url(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30; // 30 days
  const bodyB64 = bytesToBase64Url(encoder.encode(JSON.stringify({ ...payload, exp })));
  const signingInput = `${headerB64}.${bodyB64}`;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(signingInput));
  return `${signingInput}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

async function verifySessionToken(token, secret) {
  if (!token || !secret) return null;
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sigB64] = parts;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(sigB64),
      encoder.encode(`${headerB64}.${bodyB64}`)
    );
    if (!valid) return null;
    const payload = JSON.parse(decoder.decode(base64UrlToBytes(bodyB64)));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

async function deriveAesKey(rawSecret) {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(rawSecret));
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encryptSensitive(plaintext, rawSecret) {
  if (!plaintext) return '';
  if (!rawSecret) {
    throw new Error('ENCRYPTION_KEY secret is not configured on Worker.');
  }
  const key = await deriveAesKey(rawSecret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext)
  );
  return `${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(ciphertext))}`;
}

async function decryptSensitive(blob, rawSecret) {
  if (!blob || !rawSecret) return '';
  const idx = blob.indexOf(':');
  if (idx === -1) return '';
  try {
    const iv = base64ToBytes(blob.slice(0, idx));
    const ct = base64ToBytes(blob.slice(idx + 1));
    const key = await deriveAesKey(rawSecret);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return decoder.decode(plain);
  } catch {
    return '';
  }
}

function maskAccountNumber(num) {
  const s = String(num || '');
  if (s.length <= 4) return s ? '****' : '';
  return `${'*'.repeat(Math.max(4, s.length - 4))}${s.slice(-4)}`;
}

// =============================================================================
// Auth Helpers
// =============================================================================

async function requireAdmin(request, env) {
  const configuredSecret = (env.ADMIN_SECRET || '').trim();
  if (!configuredSecret) return { ok: false, status: 503, error: 'ADMIN_SECRET is not configured on Worker.' };
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return { ok: false, status: 401, error: 'Missing Bearer admin token.' };
  const token = auth.slice(7).trim();
  const match = await timingSafeEqualStr(token, configuredSecret);
  if (!match) return { ok: false, status: 403, error: 'Invalid admin credentials.' };
  return { ok: true };
}

async function resolveContributorFromRequest(request, url, env) {
  const authHeader = request.headers.get('Authorization') || '';
  const customHeader = request.headers.get('X-Contributor-Token') || '';
  const rawToken = customHeader || (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '');

  if (rawToken && env.SESSION_SECRET) {
    const decoded = await verifySessionToken(rawToken, env.SESSION_SECRET);
    if (decoded && decoded.cid && CID_RE.test(decoded.cid)) {
      const row = await env.DB.prepare('SELECT * FROM contributors WHERE contributor_id = ?')
        .bind(decoded.cid)
        .first();
      if (row) return row;
    }
  }

  // Resume fallback using contributor_id + email verification
  const cid = cleanStr(url.searchParams.get('contributor_id') || '', 30).toUpperCase();
  const email = cleanStr(url.searchParams.get('email') || '', 160).toLowerCase();
  if (cid && email && CID_RE.test(cid) && EMAIL_RE.test(email)) {
    const row = await env.DB.prepare(
      'SELECT * FROM contributors WHERE contributor_id = ? AND lower(email) = ?'
    )
      .bind(cid, email)
      .first();
    if (row) return row;
  }

  return null;
}

async function generateUniqueContributorId(db) {
  const year = new Date().getFullYear();
  for (let i = 0; i < 8; i++) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const num = String((arr[0] % 9000) + 1000);
    const candidate = `SS-CNTR-${year}-${num}`;
    const existing = await db
      .prepare('SELECT 1 FROM contributors WHERE contributor_id = ?')
      .bind(candidate)
      .first();
    if (!existing) return candidate;
  }
  const fallback = String(Date.now()).slice(-4);
  return `SS-CNTR-${year}-${fallback}`;
}

async function logAdminAudit(db, action, targetCid, detailsObj) {
  await db
    .prepare(
      'INSERT INTO admin_audit_logs (admin_action, target_contributor_id, details_json) VALUES (?, ?, ?)'
    )
    .bind(action, targetCid || '', JSON.stringify(detailsObj || {}))
    .run();
}

/**
 * Optional Google Apps Script webhook backup (SSRF-safe allowlist, NEVER sends raw bank numbers).
 */
async function syncToGoogleSheets(env, type, sanitizedData) {
  const rawWebhook = (env.SHEETS_WEBHOOK_URL || '').trim();
  if (!rawWebhook) return { skipped: true };
  let parsed;
  try {
    parsed = new URL(rawWebhook);
  } catch {
    return { ok: false, error: 'Invalid SHEETS_WEBHOOK_URL' };
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'script.google.com') {
    return { ok: false, error: 'SHEETS_WEBHOOK_URL must use https://script.google.com' };
  }
  try {
    const res = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        webhook_secret: env.SHEETS_WEBHOOK_SECRET || '',
        type,
        data: sanitizedData,
      }),
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, error: 'Sheets webhook unreachable' };
  }
}

async function buildContributorDossier(env, row, { includeUnmaskedPayout = false, isSelf = false } = {}) {
  const review = await env.DB.prepare(
    'SELECT * FROM reviews WHERE contributor_id = ? ORDER BY id DESC LIMIT 1'
  )
    .bind(row.contributor_id)
    .first();

  const agreement = await env.DB.prepare(
    'SELECT * FROM agreements_and_payouts WHERE contributor_id = ? LIMIT 1'
  )
    .bind(row.contributor_id)
    .first();

  const toolsRes = await env.DB.prepare(
    'SELECT * FROM tools_attribution WHERE contributor_id = ? ORDER BY id DESC'
  )
    .bind(row.contributor_id)
    .all();

  const revenueRes = await env.DB.prepare(
    'SELECT * FROM revenue_ledger WHERE contributor_id = ? ORDER BY month_year DESC, id DESC'
  )
    .bind(row.contributor_id)
    .all();

  let parsedExperience = [];
  try {
    parsedExperience = JSON.parse(row.portal_experience || '[]');
  } catch {
    parsedExperience = [];
  }

  let parsedChecklist = {};
  if (review && review.checklist_json) {
    try {
      parsedChecklist = JSON.parse(review.checklist_json);
    } catch {
      parsedChecklist = {};
    }
  }

  let payoutMasked = null;
  if (agreement) {
    const decryptedAccount = agreement.account_number_encrypted
      ? await decryptSensitive(agreement.account_number_encrypted, env.ENCRYPTION_KEY)
      : '';
    payoutMasked = {
      agreement_version: agreement.agreement_version,
      digital_signature: agreement.digital_signature,
      signed_at: agreement.signed_at,
      payout_method: agreement.payout_method,
      upi_id: agreement.upi_id,
      account_holder: agreement.account_holder,
      bank_name: agreement.bank_name,
      account_number_masked: maskAccountNumber(decryptedAccount),
      ...(includeUnmaskedPayout && decryptedAccount ? { account_number_unmasked: decryptedAccount } : {}),
      ifsc_code: agreement.ifsc_code,
      verified_by_admin: Boolean(agreement.verified_by_admin),
    };
  }

  const tools = toolsRes.results || [];
  const ledger = revenueRes.results || [];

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

  // ONLY unlock Telegram Developer Group invite link for APPROVED contributors
  const isApproved = row.status === 'APPROVED';
  const telegramInviteUrl =
    isApproved && (isSelf || includeUnmaskedPayout || row.status === 'APPROVED')
      ? env.TELEGRAM_DEV_INVITE_URL || ''
      : '';

  return {
    contributor: {
      contributor_id: row.contributor_id,
      full_name: row.full_name,
      email: row.email,
      phone_whatsapp: row.phone_whatsapp,
      city_state: row.city_state,
      background: row.background,
      portal_experience: parsedExperience,
      portfolio_url: row.portfolio_url,
      weekly_hours: row.weekly_hours,
      proposed_tool_name: row.proposed_tool_name,
      proposed_tool_desc: row.proposed_tool_desc,
      app_downloaded: Boolean(row.app_downloaded),
      app_download_channel: row.app_download_channel,
      status: row.status,
      admin_notes: row.admin_notes || '',
      telegram_invite_sent: Boolean(row.telegram_invite_sent),
      created_at: row.created_at,
      updated_at: row.updated_at,
      approved_at: row.approved_at,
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
          checklist: parsedChecklist,
          submitted_at: review.submitted_at,
        }
      : null,
    agreement: payoutMasked,
    tools,
    revenue_ledger: ledger,
    revenue_summary: totals,
    telegram_invite_url: isApproved ? telegramInviteUrl : null,
  };
}

// =============================================================================
// Main Fetch Router
// =============================================================================

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();

    // Serve static frontend files if ASSETS binding exists and path is not /api/*
    if (!path.startsWith('/api/')) {
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return new Response('shalasahayak.in Contributor API is running.', {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const isPublicCredit = method === 'GET' && /^\/api\/tools\/[^/]+\/credit$/.test(path);
    if (method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: buildCorsHeaders(request, env, isPublicCredit),
      });
    }

    const clientIp =
      request.headers.get('CF-Connecting-IP') ||
      request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
      'unknown';

    if (!env.DB) {
      return jsonResponse(request, env, { ok: false, error: 'D1 binding DB is not configured.' }, 503);
    }

    try {
      // -----------------------------------------------------------------------
      // 1. POST /api/apply — Create applicant & return signed session_token
      // -----------------------------------------------------------------------
      if (method === 'POST' && path === '/api/apply') {
        if (!checkRateLimit(`apply:${clientIp}`, 10, 10 * 60_000)) {
          return jsonResponse(request, env, { ok: false, error: 'Too many applications from this IP. Please retry shortly.' }, 429);
        }
        const body = await request.json().catch(() => ({}));
        const fullName = cleanStr(body.full_name, 100);
        const email = cleanStr(body.email, 160).toLowerCase();
        const phone = cleanStr(body.phone_whatsapp, 25);
        const cityState = cleanStr(body.city_state, 100);
        const background = cleanStr(body.background, 30);
        const expRaw = Array.isArray(body.portal_experience) ? body.portal_experience : [];
        const portalExperience = expRaw
          .map((x) => cleanStr(x, 40))
          .filter(Boolean)
          .slice(0, 8);
        const portfolioUrl = sanitizeHttpUrl(body.portfolio_url);
        const weeklyHours = Math.max(1, Math.min(80, Math.round(Number(body.weekly_hours || 5))));
        const proposedToolName = cleanStr(body.proposed_tool_name, 120);
        const proposedToolDesc = cleanStr(body.proposed_tool_desc, 1200);

        if (fullName.length < 2) return jsonResponse(request, env, { ok: false, error: 'Valid full name is required.' }, 400);
        if (!EMAIL_RE.test(email)) return jsonResponse(request, env, { ok: false, error: 'Valid email address is required.' }, 400);
        if (phone.length < 8) return jsonResponse(request, env, { ok: false, error: 'Valid WhatsApp phone number is required.' }, 400);
        if (cityState.length < 2) return jsonResponse(request, env, { ok: false, error: 'City & State are required.' }, 400);
        if (!ALLOWED_BACKGROUNDS.has(background)) return jsonResponse(request, env, { ok: false, error: 'Invalid background selection.' }, 400);
        if (proposedToolName.length < 3 || proposedToolDesc.length < 10) {
          return jsonResponse(request, env, { ok: false, error: 'Please provide your proposed tool name and description.' }, 400);
        }

        const existing = await env.DB.prepare('SELECT * FROM contributors WHERE lower(email) = ?')
          .bind(email)
          .first();

        if (existing) {
          if (!env.SESSION_SECRET) {
            return jsonResponse(request, env, { ok: false, error: 'SESSION_SECRET is not configured.' }, 503);
          }
          const sessionToken = await signSessionToken(
            { cid: existing.contributor_id, email: existing.email },
            env.SESSION_SECRET
          );
          return jsonResponse(request, env, {
            ok: true,
            resumed: true,
            contributor_id: existing.contributor_id,
            status: existing.status,
            session_token: sessionToken,
            message: 'Existing application found. Resuming your progress.',
          });
        }

        const contributorId = await generateUniqueContributorId(env.DB);
        const now = new Date().toISOString();

        await env.DB.prepare(
          `INSERT INTO contributors (
            contributor_id, full_name, email, phone_whatsapp, city_state,
            background, portal_experience, portfolio_url, weekly_hours,
            proposed_tool_name, proposed_tool_desc, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPLIED', ?, ?)`
        )
          .bind(
            contributorId,
            fullName,
            email,
            phone,
            cityState,
            background,
            JSON.stringify(portalExperience),
            portfolioUrl,
            weeklyHours,
            proposedToolName,
            proposedToolDesc,
            now,
            now
          )
          .run();

        const sessionToken = env.SESSION_SECRET
          ? await signSessionToken({ cid: contributorId, email }, env.SESSION_SECRET)
          : '';

        if (ctx && typeof ctx.waitUntil === 'function') {
          ctx.waitUntil(
            syncToGoogleSheets(env, 'contributor', {
              contributor_id: contributorId,
              full_name: fullName,
              email,
              city_state: cityState,
              background,
              status: 'APPLIED',
              proposed_tool_name: proposedToolName,
            })
          );
        }

        return jsonResponse(
          request,
          env,
          {
            ok: true,
            contributor_id: contributorId,
            status: 'APPLIED',
            session_token: sessionToken,
          },
          201
        );
      }

      // -----------------------------------------------------------------------
      // 2. GET /api/me — Contributor self-service progress, tools & revenue
      // -----------------------------------------------------------------------
      if (method === 'GET' && path === '/api/me') {
        const row = await resolveContributorFromRequest(request, url, env);
        if (!row) {
          return jsonResponse(request, env, { ok: false, error: 'Unauthorized. Provide a valid session token or contributor_id + email.' }, 401);
        }
        const dossier = await buildContributorDossier(env, row, { includeUnmaskedPayout: false, isSelf: true });
        let sessionToken = '';
        if (env.SESSION_SECRET) {
          sessionToken = await signSessionToken(
            { cid: row.contributor_id, email: row.email },
            env.SESSION_SECRET
          );
        }
        return jsonResponse(request, env, { ok: true, ...dossier, session_token: sessionToken });
      }

      // -----------------------------------------------------------------------
      // 3. POST /api/app-downloaded — Step 2 completion
      // -----------------------------------------------------------------------
      if (method === 'POST' && path === '/api/app-downloaded') {
        const row = await resolveContributorFromRequest(request, url, env);
        if (!row) return jsonResponse(request, env, { ok: false, error: 'Unauthorized.' }, 401);
        const body = await request.json().catch(() => ({}));
        const rawChannel = cleanStr(body.channel || body.app_download_channel || 'PWA', 10);
        const channel = ALLOWED_CHANNELS.has(rawChannel) ? (rawChannel === 'WEB' ? 'Web' : rawChannel) : 'PWA';
        const nextStatus = row.status === 'APPLIED' ? 'APP_DOWNLOADED' : row.status;
        const now = new Date().toISOString();

        await env.DB.prepare(
          `UPDATE contributors
             SET app_downloaded = 1, app_download_channel = ?, status = ?, updated_at = ?
           WHERE contributor_id = ?`
        )
          .bind(channel, nextStatus, now, row.contributor_id)
          .run();

        return jsonResponse(request, env, { ok: true, status: nextStatus, app_download_channel: channel });
      }

      // -----------------------------------------------------------------------
      // 4. POST /api/review — Step 3 ratings & structured feedback
      // -----------------------------------------------------------------------
      if (method === 'POST' && path === '/api/review') {
        const row = await resolveContributorFromRequest(request, url, env);
        if (!row) return jsonResponse(request, env, { ok: false, error: 'Unauthorized.' }, 401);
        const body = await request.json().catch(() => ({}));
        const clampStar = (v) => Math.max(1, Math.min(5, Math.round(Number(v || 0))));
        const rUi = clampStar(body.rating_ui);
        const rMob = clampStar(body.rating_mobile);
        const rSpd = clampStar(body.rating_speed);
        const rAcc = clampStar(body.rating_accuracy);
        const rLang = clampStar(body.rating_language);
        const avgRating = Number(((rUi + rMob + rSpd + rAcc + rLang) / 5).toFixed(2));
        const biggestGap = cleanStr(body.biggest_gap, 1500);
        const topToolIdea = cleanStr(body.top_tool_idea, 1200);
        const checklistJson = JSON.stringify(body.checklist && typeof body.checklist === 'object' ? body.checklist : {});

        if (biggestGap.length < 10) {
          return jsonResponse(request, env, { ok: false, error: 'Please share at least 10 characters on the biggest gap you noticed.' }, 400);
        }
        if (topToolIdea.length < 5) {
          return jsonResponse(request, env, { ok: false, error: 'Please enter your top tool idea.' }, 400);
        }

        const now = new Date().toISOString();
        await env.DB.prepare(
          `INSERT INTO reviews (
            contributor_id, rating_ui, rating_mobile, rating_speed, rating_accuracy,
            rating_language, avg_rating, biggest_gap, top_tool_idea, checklist_json, submitted_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(row.contributor_id, rUi, rMob, rSpd, rAcc, rLang, avgRating, biggestGap, topToolIdea, checklistJson, now)
          .run();

        const nextStatus =
          row.status === 'APPLIED' || row.status === 'APP_DOWNLOADED' ? 'REVIEW_SUBMITTED' : row.status;

        await env.DB.prepare('UPDATE contributors SET status = ?, updated_at = ? WHERE contributor_id = ?')
          .bind(nextStatus, now, row.contributor_id)
          .run();

        return jsonResponse(request, env, { ok: true, avg_rating: avgRating, status: nextStatus });
      }

      // -----------------------------------------------------------------------
      // 5. POST /api/agreement — Step 4 digital consent + encrypted payout
      // -----------------------------------------------------------------------
      if (method === 'POST' && path === '/api/agreement') {
        const row = await resolveContributorFromRequest(request, url, env);
        if (!row) return jsonResponse(request, env, { ok: false, error: 'Unauthorized.' }, 401);
        const body = await request.json().catch(() => ({}));
        const consent = body.consent === true;
        const signature = cleanStr(body.digital_signature, 120);
        const payoutMethod = cleanStr(body.payout_method, 10).toUpperCase();
        const upiId = cleanStr(body.upi_id, 100);
        const accountHolder = cleanStr(body.account_holder, 120);
        const bankName = cleanStr(body.bank_name, 120);
        const accountNumber = cleanStr(body.account_number, 32).replace(/\s+/g, '');
        const ifscCode = cleanStr(body.ifsc_code, 15).toUpperCase();

        if (!consent) return jsonResponse(request, env, { ok: false, error: 'Agreement consent checkbox is mandatory.' }, 400);
        if (signature.length < 3) return jsonResponse(request, env, { ok: false, error: 'Please type your full name as your digital signature.' }, 400);
        if (payoutMethod !== 'UPI' && payoutMethod !== 'BANK') {
          return jsonResponse(request, env, { ok: false, error: 'Payout method must be UPI or BANK.' }, 400);
        }
        if (payoutMethod === 'UPI' && !UPI_RE.test(upiId)) {
          return jsonResponse(request, env, { ok: false, error: 'Please enter a valid UPI ID (e.g. name@upi).' }, 400);
        }
        if (payoutMethod === 'BANK') {
          if (accountHolder.length < 2 || bankName.length < 2 || !/^\d{9,20}$/.test(accountNumber) || !IFSC_RE.test(ifscCode)) {
            return jsonResponse(request, env, { ok: false, error: 'Please provide valid bank holder name, bank name, 9–20 digit account number, and IFSC code.' }, 400);
          }
        }

        const encryptedAcc =
          payoutMethod === 'BANK'
            ? await encryptSensitive(accountNumber, env.ENCRYPTION_KEY)
            : '';
        const ipHash = await sha256Hex(`${clientIp}:${env.IP_HASH_SALT || 'shalasahayak'}`);
        const now = new Date().toISOString();
        const version = env.AGREEMENT_VERSION || '2026-v1';

        await env.DB.prepare(
          `INSERT INTO agreements_and_payouts (
            contributor_id, agreement_version, digital_signature, signed_at, ip_hash,
            payout_method, upi_id, account_holder, bank_name, account_number_encrypted, ifsc_code, verified_by_admin
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
          ON CONFLICT(contributor_id) DO UPDATE SET
            agreement_version = excluded.agreement_version,
            digital_signature = excluded.digital_signature,
            signed_at = excluded.signed_at,
            ip_hash = excluded.ip_hash,
            payout_method = excluded.payout_method,
            upi_id = excluded.upi_id,
            account_holder = excluded.account_holder,
            bank_name = excluded.bank_name,
            account_number_encrypted = excluded.account_number_encrypted,
            ifsc_code = excluded.ifsc_code,
            verified_by_admin = 0`
        )
          .bind(
            row.contributor_id,
            version,
            signature,
            now,
            ipHash,
            payoutMethod,
            payoutMethod === 'UPI' ? upiId : '',
            payoutMethod === 'BANK' ? accountHolder : '',
            payoutMethod === 'BANK' ? bankName : '',
            encryptedAcc,
            payoutMethod === 'BANK' ? ifscCode : ''
          )
          .run();

        // NO self-approval: applicants ALWAYS remain awaiting explicit admin review
        const nextStatus =
          row.status === 'APPROVED' || row.status === 'SUSPENDED' || row.status === 'REJECTED'
            ? row.status
            : 'AGREEMENT_SIGNED';

        await env.DB.prepare('UPDATE contributors SET status = ?, updated_at = ? WHERE contributor_id = ?')
          .bind(nextStatus, now, row.contributor_id)
          .run();

        if (ctx && typeof ctx.waitUntil === 'function') {
          ctx.waitUntil(
            syncToGoogleSheets(env, 'contributor', {
              contributor_id: row.contributor_id,
              full_name: row.full_name,
              email: row.email,
              city_state: row.city_state,
              background: row.background,
              status: nextStatus,
              app_download_channel: row.app_download_channel,
              proposed_tool_name: row.proposed_tool_name,
              payout_method: payoutMethod,
              signed_at: now,
            })
          );
        }

        return jsonResponse(request, env, { ok: true, status: nextStatus, agreement_version: version, signed_at: now });
      }

      // -----------------------------------------------------------------------
      // 6. GET /api/tools/:tool_slug/credit — Public Special Mention Badge JSON
      // -----------------------------------------------------------------------
      const creditMatch = path.match(/^\/api\/tools\/([^/]+)\/credit$/);
      if (method === 'GET' && creditMatch) {
        const slug = decodeURIComponent(creditMatch[1]).toLowerCase();
        if (!SLUG_RE.test(slug)) {
          return jsonResponse(request, env, { ok: false, error: 'Invalid tool slug.' }, 400, true);
        }
        const row = await env.DB.prepare(
          `SELECT t.tool_slug, t.tool_name, t.tool_url, t.share_percent, t.mention_badge_text,
                  c.contributor_id, c.full_name, c.city_state, c.background
             FROM tools_attribution t
             JOIN contributors c ON c.contributor_id = t.contributor_id
            WHERE t.tool_slug = ? AND t.is_active = 1 AND c.status = 'APPROVED'
            LIMIT 1`
        )
          .bind(slug)
          .first();

        if (!row) {
          return jsonResponse(request, env, { ok: true, attributed: false, tool_slug: slug }, 200, true);
        }
        return jsonResponse(
          request,
          env,
          {
            ok: true,
            attributed: true,
            tool_slug: row.tool_slug,
            tool_name: row.tool_name,
            tool_url: row.tool_url,
            contributor_id: row.contributor_id,
            contributor_name: row.full_name,
            city_state: row.city_state,
            background: row.background,
            share_percent: row.share_percent,
            badge_text: row.mention_badge_text,
          },
          200,
          true
        );
      }

      // -----------------------------------------------------------------------
      // 7. POST /api/webhook/sheets-sync — Internal manual backup trigger (Admin)
      // -----------------------------------------------------------------------
      if (method === 'POST' && path === '/api/webhook/sheets-sync') {
        const adminCheck = await requireAdmin(request, env);
        if (!adminCheck.ok) return jsonResponse(request, env, { ok: false, error: adminCheck.error }, adminCheck.status);
        const body = await request.json().catch(() => ({}));
        const type = body.type === 'revenue' ? 'revenue' : 'contributor';
        const d = body.data && typeof body.data === 'object' ? body.data : {};
        // Strictly strip any payout/bank keys before forwarding
        const { account_number, account_number_encrypted, account_number_unmasked, ifsc_code, ...safeData } = d;
        const result = await syncToGoogleSheets(env, type, safeData);
        return jsonResponse(request, env, { ok: Boolean(result.ok || result.skipped), result });
      }

      // =======================================================================
      // ADMIN-PROTECTED ROUTES (Authorization: Bearer <ADMIN_SECRET>)
      // =======================================================================
      if (path.startsWith('/api/admin/')) {
        const adminCheck = await requireAdmin(request, env);
        if (!adminCheck.ok) {
          return jsonResponse(request, env, { ok: false, error: adminCheck.error }, adminCheck.status);
        }

        // GET /api/admin/applicants?status=&q=
        if (method === 'GET' && path === '/api/admin/applicants') {
          const statusFilter = cleanStr(url.searchParams.get('status') || '', 30).toUpperCase();
          const q = cleanStr(url.searchParams.get('q') || '', 80).toLowerCase();

          const clauses = [];
          const binds = [];
          if (statusFilter && statusFilter !== 'ALL' && ALLOWED_STATUSES.has(statusFilter)) {
            clauses.push('c.status = ?');
            binds.push(statusFilter);
          }
          if (q) {
            const like = `%${q}%`;
            clauses.push('(lower(c.contributor_id) LIKE ? OR lower(c.full_name) LIKE ? OR lower(c.email) LIKE ? OR lower(c.proposed_tool_name) LIKE ?)');
            binds.push(like, like, like, like);
          }
          const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
          const stmt = env.DB.prepare(
            `SELECT c.*,
                    (SELECT avg_rating FROM reviews r WHERE r.contributor_id = c.contributor_id ORDER BY r.id DESC LIMIT 1) AS avg_rating,
                    (SELECT payout_method FROM agreements_and_payouts a WHERE a.contributor_id = c.contributor_id LIMIT 1) AS payout_method,
                    (SELECT verified_by_admin FROM agreements_and_payouts a WHERE a.contributor_id = c.contributor_id LIMIT 1) AS payout_verified
               FROM contributors c
               ${whereSql}
              ORDER BY c.updated_at DESC`
          );
          const listRes = await (binds.length ? stmt.bind(...binds) : stmt).all();

          const summaryRes = await env.DB.prepare(
            `SELECT
               COUNT(*) AS total_applicants,
               SUM(CASE WHEN status = 'AGREEMENT_SIGNED' THEN 1 ELSE 0 END) AS pending_approval,
               SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) AS approved_count
             FROM contributors`
          ).first();

          const revPendingRes = await env.DB.prepare(
            `SELECT COALESCE(SUM(net_revenue_inr), 0) AS pending_inr
               FROM revenue_ledger
              WHERE payout_status IN ('PENDING', 'LOCKED')`
          ).first();

          const toolsRes = await env.DB.prepare(
            'SELECT * FROM tools_attribution ORDER BY id DESC'
          ).all();

          const ledgerRes = await env.DB.prepare(
            'SELECT * FROM revenue_ledger ORDER BY month_year DESC, id DESC LIMIT 200'
          ).all();

          return jsonResponse(request, env, {
            ok: true,
            kpis: {
              total_applicants: Number(summaryRes?.total_applicants || 0),
              pending_approval: Number(summaryRes?.pending_approval || 0),
              approved_count: Number(summaryRes?.approved_count || 0),
              pending_payout_inr: Number(revPendingRes?.pending_inr || 0),
            },
            applicants: listRes.results || [],
            tools: toolsRes.results || [],
            revenue_ledger: ledgerRes.results || [],
          });
        }

        // GET /api/admin/applicants/:cid
        const dossierMatch = path.match(/^\/api\/admin\/applicants\/([^/]+)$/);
        if (method === 'GET' && dossierMatch) {
          const cid = decodeURIComponent(dossierMatch[1]).toUpperCase();
          const row = await env.DB.prepare('SELECT * FROM contributors WHERE contributor_id = ?')
            .bind(cid)
            .first();
          if (!row) return jsonResponse(request, env, { ok: false, error: 'Applicant not found.' }, 404);
          const unmask = url.searchParams.get('unmask') === '1';
          const dossier = await buildContributorDossier(env, row, { includeUnmaskedPayout: unmask });
          const auditRes = await env.DB.prepare(
            'SELECT * FROM admin_audit_logs WHERE target_contributor_id = ? ORDER BY id DESC LIMIT 50'
          )
            .bind(cid)
            .all();
          return jsonResponse(request, env, { ok: true, ...dossier, audit_logs: auditRes.results || [] });
        }

        // POST /api/admin/applicants/:cid/approve
        const approveMatch = path.match(/^\/api\/admin\/applicants\/([^/]+)\/approve$/);
        if (method === 'POST' && approveMatch) {
          const cid = decodeURIComponent(approveMatch[1]).toUpperCase();
          const row = await env.DB.prepare('SELECT * FROM contributors WHERE contributor_id = ?')
            .bind(cid)
            .first();
          if (!row) return jsonResponse(request, env, { ok: false, error: 'Applicant not found.' }, 404);
          const body = await request.json().catch(() => ({}));
          const notes = cleanStr(body.admin_notes || row.admin_notes || '', 800);
          const now = new Date().toISOString();

          await env.DB.prepare(
            `UPDATE contributors
                SET status = 'APPROVED', admin_notes = ?, telegram_invite_sent = 1,
                    approved_at = COALESCE(approved_at, ?), updated_at = ?
              WHERE contributor_id = ?`
          )
            .bind(notes, now, now, cid)
            .run();

          await env.DB.prepare(
            'UPDATE agreements_and_payouts SET verified_by_admin = 1 WHERE contributor_id = ?'
          )
            .bind(cid)
            .run();

          await logAdminAudit(env.DB, 'APPROVE_CONTRIBUTOR', cid, { notes });

          const whatsappMessageHi = `नमस्कार ${row.full_name} जी! 🎉\nआपका shalasahayak.in Contributor-cum-Reviewer आवेदन स्वीकृत हो गया है।\n\n• Contributor ID: ${cid}\n• स्थिति: APPROVED\n• विशेष सम्मान बैज और 100% नेट रेवेन्यू शेयरिंग सक्रिय\n• अपना आईडी कार्ड, सर्टिफिकेट और डेवलपर टेलीग्राम लिंक देखने के लिए पोर्टल खोलें:\n${env.PORTAL_BASE_URL || 'https://shalasahayak.in/contributor'}`;

          if (ctx && typeof ctx.waitUntil === 'function') {
            ctx.waitUntil(
              syncToGoogleSheets(env, 'contributor', {
                contributor_id: cid,
                full_name: row.full_name,
                email: row.email,
                city_state: row.city_state,
                background: row.background,
                status: 'APPROVED',
                proposed_tool_name: row.proposed_tool_name,
                approved_at: now,
              })
            );
          }

          return jsonResponse(request, env, {
            ok: true,
            contributor_id: cid,
            status: 'APPROVED',
            approved_at: now,
            telegram_invite_url: env.TELEGRAM_DEV_INVITE_URL || '',
            whatsapp_message_hi: whatsappMessageHi,
          });
        }

        // POST /api/admin/applicants/:cid/reject
        const rejectMatch = path.match(/^\/api\/admin\/applicants\/([^/]+)\/reject$/);
        if (method === 'POST' && rejectMatch) {
          const cid = decodeURIComponent(rejectMatch[1]).toUpperCase();
          const row = await env.DB.prepare('SELECT * FROM contributors WHERE contributor_id = ?')
            .bind(cid)
            .first();
          if (!row) return jsonResponse(request, env, { ok: false, error: 'Applicant not found.' }, 404);
          const body = await request.json().catch(() => ({}));
          const status = body.status === 'SUSPENDED' ? 'SUSPENDED' : 'REJECTED';
          const notes = cleanStr(body.admin_notes, 800);
          if (notes.length < 5) {
            return jsonResponse(request, env, { ok: false, error: 'Mandatory admin_notes reason (at least 5 characters) is required.' }, 400);
          }
          const now = new Date().toISOString();

          await env.DB.prepare(
            'UPDATE contributors SET status = ?, admin_notes = ?, updated_at = ? WHERE contributor_id = ?'
          )
            .bind(status, notes, now, cid)
            .run();

          await logAdminAudit(env.DB, status === 'SUSPENDED' ? 'SUSPEND_CONTRIBUTOR' : 'REJECT_CONTRIBUTOR', cid, { notes });

          return jsonResponse(request, env, { ok: true, contributor_id: cid, status, admin_notes: notes });
        }

        // POST /api/admin/tools — Create/update tool attribution
        if (method === 'POST' && path === '/api/admin/tools') {
          const body = await request.json().catch(() => ({}));
          const toolSlug = cleanStr(body.tool_slug, 80).toLowerCase();
          const toolName = cleanStr(body.tool_name, 140);
          const toolUrl = sanitizeHttpUrl(body.tool_url) || `https://shalasahayak.in/${toolSlug}`;
          const cid = cleanStr(body.contributor_id, 30).toUpperCase();
          const sharePercent = Math.max(0, Math.min(100, Number(body.share_percent ?? 100)));
          const badgeText = cleanStr(body.mention_badge_text, 140);
          const isActive = body.is_active === false || body.is_active === 0 ? 0 : 1;

          if (!SLUG_RE.test(toolSlug)) return jsonResponse(request, env, { ok: false, error: 'Invalid tool_slug (use lowercase letters, numbers, hyphens).' }, 400);
          if (!toolName || !CID_RE.test(cid)) return jsonResponse(request, env, { ok: false, error: 'tool_name and valid contributor_id are required.' }, 400);

          const owner = await env.DB.prepare('SELECT full_name FROM contributors WHERE contributor_id = ?')
            .bind(cid)
            .first();
          if (!owner) return jsonResponse(request, env, { ok: false, error: 'Contributor ID not found.' }, 404);

          const finalBadge = badgeText || `Special Mention: Built with ${owner.full_name} (${cid})`;
          await env.DB.prepare(
            `INSERT INTO tools_attribution (tool_slug, tool_name, tool_url, contributor_id, share_percent, mention_badge_text, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(tool_slug) DO UPDATE SET
               tool_name = excluded.tool_name,
               tool_url = excluded.tool_url,
               contributor_id = excluded.contributor_id,
               share_percent = excluded.share_percent,
               mention_badge_text = excluded.mention_badge_text,
               is_active = excluded.is_active`
          )
            .bind(toolSlug, toolName, toolUrl, cid, sharePercent, finalBadge, isActive)
            .run();

          await logAdminAudit(env.DB, 'UPSERT_TOOL_ATTRIBUTION', cid, { tool_slug: toolSlug, share_percent: sharePercent, is_active: isActive });
          return jsonResponse(request, env, { ok: true, tool_slug: toolSlug, contributor_id: cid, mention_badge_text: finalBadge });
        }

        // POST /api/admin/revenue — Add/update monthly traffic & revenue entry
        if (method === 'POST' && path === '/api/admin/revenue') {
          const body = await request.json().catch(() => ({}));
          const cid = cleanStr(body.contributor_id, 30).toUpperCase();
          const toolSlug = cleanStr(body.tool_slug, 80).toLowerCase();
          const monthYear = cleanStr(body.month_year, 7);
          const visits = Math.max(0, Math.round(Number(body.visits || 0)));
          const clicks = Math.max(0, Math.round(Number(body.clicks || 0)));
          const gross = Math.max(0, Number(Number(body.gross_revenue_inr || 0).toFixed(2)));
          const deductions = Math.max(0, Number(Number(body.deductions_inr || 0).toFixed(2)));
          const net = Math.max(0, Number((gross - deductions).toFixed(2)));
          const payoutStatus = cleanStr(body.payout_status || 'PENDING', 15).toUpperCase();
          const utr = cleanStr(body.payout_ref_utr || '', 80);

          if (!CID_RE.test(cid) || !SLUG_RE.test(toolSlug) || !MONTH_RE.test(monthYear)) {
            return jsonResponse(request, env, { ok: false, error: 'Valid contributor_id, tool_slug, and month_year (YYYY-MM) are required.' }, 400);
          }
          if (!ALLOWED_PAYOUT_STATUSES.has(payoutStatus)) {
            return jsonResponse(request, env, { ok: false, error: 'Invalid payout_status.' }, 400);
          }
          const now = new Date().toISOString();

          await env.DB.prepare(
            `INSERT INTO revenue_ledger (
              contributor_id, tool_slug, month_year, visits, clicks,
              gross_revenue_inr, deductions_inr, net_revenue_inr, payout_status, payout_ref_utr, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(contributor_id, tool_slug, month_year) DO UPDATE SET
              visits = excluded.visits,
              clicks = excluded.clicks,
              gross_revenue_inr = excluded.gross_revenue_inr,
              deductions_inr = excluded.deductions_inr,
              net_revenue_inr = excluded.net_revenue_inr,
              payout_status = excluded.payout_status,
              payout_ref_utr = excluded.payout_ref_utr,
              updated_at = excluded.updated_at`
          )
            .bind(cid, toolSlug, monthYear, visits, clicks, gross, deductions, net, payoutStatus, utr, now)
            .run();

          await logAdminAudit(env.DB, 'UPSERT_REVENUE_LEDGER', cid, { tool_slug: toolSlug, month_year: monthYear, net_revenue_inr: net, payout_status: payoutStatus });

          if (ctx && typeof ctx.waitUntil === 'function') {
            ctx.waitUntil(
              syncToGoogleSheets(env, 'revenue', {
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
              })
            );
          }

          return jsonResponse(request, env, { ok: true, net_revenue_inr: net, payout_status: payoutStatus });
        }

        // GET /api/admin/export/csv?type=applicants|revenue
        if (method === 'GET' && path === '/api/admin/export/csv') {
          const type = url.searchParams.get('type') === 'revenue' ? 'revenue' : 'applicants';
          let csv = '';
          let filename = `shalasahayak-${type}-${new Date().toISOString().slice(0, 10)}.csv`;

          if (type === 'revenue') {
            const rows = (await env.DB.prepare('SELECT * FROM revenue_ledger ORDER BY month_year DESC').all()).results || [];
            const header = ['Contributor ID', 'Tool Slug', 'Month', 'Visits', 'Clicks', 'Gross INR', 'Deductions INR', 'Net INR', 'Status', 'UTR Ref', 'Updated At'];
            csv = [
              header.map(neutralizeCsvCell).join(','),
              ...rows.map((r) =>
                [r.contributor_id, r.tool_slug, r.month_year, r.visits, r.clicks, r.gross_revenue_inr, r.deductions_inr, r.net_revenue_inr, r.payout_status, r.payout_ref_utr, r.updated_at]
                  .map(neutralizeCsvCell)
                  .join(',')
              ),
            ].join('\r\n');
          } else {
            const rows = (
              await env.DB.prepare(
                `SELECT c.*,
                        (SELECT avg_rating FROM reviews r WHERE r.contributor_id = c.contributor_id ORDER BY r.id DESC LIMIT 1) AS avg_rating,
                        (SELECT payout_method FROM agreements_and_payouts a WHERE a.contributor_id = c.contributor_id LIMIT 1) AS payout_method
                   FROM contributors c ORDER BY c.created_at DESC`
              ).all()
            ).results || [];
            const header = ['Contributor ID', 'Full Name', 'Email', 'Phone', 'City/State', 'Background', 'Status', 'Avg Rating', 'App Channel', 'Proposed Tool', 'Payout Method', 'Created At', 'Approved At'];
            csv = [
              header.map(neutralizeCsvCell).join(','),
              ...rows.map((r) =>
                [r.contributor_id, r.full_name, r.email, r.phone_whatsapp, r.city_state, r.background, r.status, r.avg_rating ?? '', r.app_download_channel, r.proposed_tool_name, r.payout_method ?? '', r.created_at, r.approved_at ?? '']
                  .map(neutralizeCsvCell)
                  .join(',')
              ),
            ].join('\r\n');
          }

          return new Response(csv, {
            status: 200,
            headers: {
              'Content-Type': 'text/csv; charset=utf-8',
              'Content-Disposition': `attachment; filename="${filename}"`,
              ...buildCorsHeaders(request, env, false),
            },
          });
        }
      }

      return jsonResponse(request, env, { ok: false, error: 'API route not found.' }, 404);
    } catch (err) {
      return jsonResponse(
        request,
        env,
        { ok: false, error: err instanceof Error ? err.message : 'Internal server error.' },
        500
      );
    }
  },
};
