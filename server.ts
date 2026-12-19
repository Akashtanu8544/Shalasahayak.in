import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_INDEXNOW_KEY,
  DEFAULT_SITE_ORIGIN,
  INDEXNOW_HOSTED_KEYS,
  buildAdsTxt,
  buildAiCatalogJson,
  buildIndexNowPayload,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildRssXml,
  buildSitemapIndexXml,
  buildSitemapXml,
} from './src/utils/siteManifest';
import { getLegacyHtmlRedirectTarget, isKnownIndexablePath } from './src/utils/routes';
import { fetchGa4LiveAndTotalStats } from './src/utils/ga4Server';
import { GA_MEASUREMENT_ID } from './src/utils/siteConstants';

const PORT = 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, '.data');
const COMMENTS_FILE = path.resolve(DATA_DIR, 'comments.json');
const CONTRIBUTORS_FILE = path.resolve(DATA_DIR, 'contributors.json');
const ANALYTICS_FILE = path.resolve(DATA_DIR, 'analytics.json');

interface CommentReply {
  id: string;
  author: string;
  text: string;
  dateISO: string;
}

interface StoredComment {
  id: string;
  pageKey: string;
  author: string;
  role: string;
  district: string;
  category: 'suggestion' | 'question' | 'feedback';
  dateISO: string;
  text: string;
  helpful: number;
  replies: CommentReply[];
}

interface StoredContributor {
  id: string;
  cardCode: string;
  name: string;
  designation: string;
  school: string;
  district: string;
  toolSuggested: string;
  problemShared: string;
  photoDataUrl?: string;
  dateISO: string;
}

type CommentsStore = Record<string, StoredComment[]>;

// Lightweight persistent JSON storage strictly confined to .data/comments.json
function readCommentsStore(): CommentsStore {
  try {
    if (!fs.existsSync(COMMENTS_FILE)) return {};
    const raw = fs.readFileSync(COMMENTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as CommentsStore) : {};
  } catch {
    return {};
  }
}

function writeCommentsStore(store: CommentsStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const resolvedTarget = path.resolve(COMMENTS_FILE);
    if (!resolvedTarget.startsWith(DATA_DIR + path.sep)) {
      return;
    }
    fs.writeFileSync(resolvedTarget, JSON.stringify(store, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only filesystems; in-memory cache still serves current process
  }
}

function readContributorsStore(): StoredContributor[] {
  try {
    if (!fs.existsSync(CONTRIBUTORS_FILE)) return [];
    const raw = fs.readFileSync(CONTRIBUTORS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredContributor[]) : [];
  } catch {
    return [];
  }
}

function writeContributorsStore(list: StoredContributor[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const resolvedTarget = path.resolve(CONTRIBUTORS_FILE);
    if (!resolvedTarget.startsWith(DATA_DIR + path.sep)) {
      return;
    }
    fs.writeFileSync(resolvedTarget, JSON.stringify(list, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only filesystems
  }
}

let commentsCache: CommentsStore = readCommentsStore();
let contributorsCache: StoredContributor[] = readContributorsStore();
const SAFE_PHOTO_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const SAFE_SESSION_ID_RE = /^[a-z0-9_-]{8,64}$/i;
const ACTIVE_WINDOW_MS = 5 * 60 * 1000;

interface StoredAnalytics {
  totalVisits: number;
  updatedAt: string;
}

function readAnalyticsStore(): StoredAnalytics {
  try {
    if (!fs.existsSync(ANALYTICS_FILE)) {
      return { totalVisits: 0, updatedAt: new Date().toISOString() };
    }
    const parsed = JSON.parse(fs.readFileSync(ANALYTICS_FILE, 'utf-8')) as Partial<StoredAnalytics>;
    return {
      totalVisits:
        typeof parsed.totalVisits === 'number' && Number.isFinite(parsed.totalVisits) && parsed.totalVisits >= 0
          ? Math.floor(parsed.totalVisits)
          : 0,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return { totalVisits: 0, updatedAt: new Date().toISOString() };
  }
}

function writeAnalyticsStore(store: StoredAnalytics): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const resolvedTarget = path.resolve(ANALYTICS_FILE);
    if (!resolvedTarget.startsWith(DATA_DIR + path.sep)) return;
    fs.writeFileSync(resolvedTarget, JSON.stringify(store, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only filesystems
  }
}

const analyticsStore: StoredAnalytics = readAnalyticsStore();
const activeSessions = new Map<string, number>();

function pruneAndCountActiveSessions(): number {
  const cutoff = Date.now() - ACTIVE_WINDOW_MS;
  for (const [sid, seenAt] of activeSessions.entries()) {
    if (seenAt < cutoff) activeSessions.delete(sid);
  }
  return activeSessions.size;
}

// Simple in-memory rate limiter per IP for POST endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

const SAFE_PAGE_KEY_RE = /^[a-z0-9:_-]{1,80}$/i;
const ALLOWED_CATEGORIES = new Set(['suggestion', 'question', 'feedback']);

function sanitizeUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use((req, res, next) => {
    // Enforce HTTPS & apex host in production deployments for shalasahayak.in
    if (IS_PROD && (req.method === 'GET' || req.method === 'HEAD')) {
      const host = (req.headers.host ?? '').toLowerCase();
      const proto = String(req.headers['x-forwarded-proto'] ?? req.protocol).split(',')[0].trim();
      if (host === 'www.shalasahayak.in' || (host === 'shalasahayak.in' && proto === 'http')) {
        res.redirect(301, `https://shalasahayak.in${req.originalUrl}`);
        return;
      }
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
  app.use(express.json({ limit: '96kb' }));

  // Serve real binary favicon.ico with image/x-icon (never fall through to HTML)
  app.get('/favicon.ico', (_req, res) => {
    const prodIcon = path.resolve(ROOT_DIR, 'dist', 'favicon.ico');
    const pubIcon = path.resolve(ROOT_DIR, 'public', 'favicon.ico');
    const iconFile = fs.existsSync(prodIcon) ? prodIcon : pubIcon;
    if (fs.existsSync(iconFile)) {
      res
        .status(200)
        .setHeader('Content-Type', 'image/x-icon')
        .setHeader('Cache-Control', 'public, max-age=86400')
        .sendFile(iconFile);
      return;
    }
    res.status(404).type('text/plain').send('Not Found');
  });

  // =========================================================================
  // 0. Automatic Search Engine & AI Discovery (Google, Bing, RSS, LLMs, IndexNow)
  // Always emits canonical https://shalasahayak.in URLs unless SITE_ORIGIN is explicitly set
  // =========================================================================
  const resolveSiteOrigin = () =>
    process.env.SITE_ORIGIN && /^https?:\/\//i.test(process.env.SITE_ORIGIN.trim())
      ? process.env.SITE_ORIGIN.trim().replace(/\/+$/, '')
      : DEFAULT_SITE_ORIGIN;

  app.get('/sitemap.xml', (_req, res) => {
    res
      .status(200)
      .setHeader('Content-Type', 'application/xml; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      .send(buildSitemapXml(resolveSiteOrigin()));
  });

  app.get('/sitemap_index.xml', (_req, res) => {
    res
      .status(200)
      .setHeader('Content-Type', 'application/xml; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      .send(buildSitemapIndexXml(resolveSiteOrigin()));
  });

  app.get('/robots.txt', (_req, res) => {
    res
      .status(200)
      .setHeader('Content-Type', 'text/plain; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      .send(buildRobotsTxt(resolveSiteOrigin()));
  });

  app.get('/ads.txt', (_req, res) => {
    res
      .status(200)
      .setHeader('Content-Type', 'text/plain; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      .send(buildAdsTxt());
  });

  app.get('/rss.xml', (_req, res) => {
    res
      .status(200)
      .setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      .send(buildRssXml(resolveSiteOrigin()));
  });

  app.get('/llms.txt', (_req, res) => {
    res
      .status(200)
      .setHeader('Content-Type', 'text/plain; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      .send(buildLlmsTxt(resolveSiteOrigin()));
  });

  app.get('/llms-full.txt', (_req, res) => {
    res
      .status(200)
      .setHeader('Content-Type', 'text/plain; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      .send(buildLlmsFullTxt(resolveSiteOrigin()));
  });

  app.get('/ai-catalog.json', (_req, res) => {
    res
      .status(200)
      .setHeader('Content-Type', 'application/json; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      .send(buildAiCatalogJson(resolveSiteOrigin()));
  });

  // Never fall through to SPA HTML for any unmatched .xml request
  app.get(/^\/.*\.xml$/i, (_req, res) => {
    res.status(404).setHeader('Content-Type', 'text/plain; charset=utf-8').send('XML resource not found');
  });

  // Bing / IndexNow UTF-8 key verification files & single/bulk URL submission API
  const envIndexNowKey = process.env.INDEXNOW_KEY?.trim();
  const validEnvKey =
    envIndexNowKey && /^[a-zA-Z0-9-]{8,128}$/.test(envIndexNowKey) ? envIndexNowKey : null;
  const activeIndexNowKey = DEFAULT_INDEXNOW_KEY;
  const hostedKeys = Array.from(
    new Set<string>([...INDEXNOW_HOSTED_KEYS, ...(validEnvKey ? [validEnvKey] : [])])
  );

  for (const keyToken of hostedKeys) {
    app.get(`/${keyToken}.txt`, (_req, res) => {
      res
        .status(200)
        .setHeader('Content-Type', 'text/plain; charset=utf-8')
        .setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
        .send(keyToken);
    });
  }

  const INDEXNOW_STATUS_REASONS: Record<number, string> = {
    200: 'OK — URLs submitted successfully',
    202: 'Accepted — URLs received and queued for key validation',
    400: 'Bad Request — Invalid payload format',
    403: 'Forbidden — Key not valid or key file content mismatch',
    422: 'Unprocessable Entity — URLs do not belong to the host or invalid key schema',
    429: 'Too Many Requests — Rate limited by IndexNow (potential spam)',
  };

  app.get('/api/indexnow/status', (_req, res) => {
    const origin = resolveSiteOrigin();
    const payload = buildIndexNowPayload(origin, activeIndexNowKey);
    res.json({
      host: payload.host,
      activeKey: payload.key,
      keyLocation: payload.keyLocation,
      hostedKeyFiles: hostedKeys.map((k) => ({
        key: k,
        url: `${origin}/${k}.txt`,
      })),
      totalIndexableUrls: payload.urlList.length,
      endpoint: 'https://api.indexnow.org/IndexNow',
    });
  });

  app.post('/api/indexnow/ping', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`indexnow:${clientIp}`, 10, 300_000)) {
      res.status(429).json({
        status: 429,
        reason: INDEXNOW_STATUS_REASONS[429],
        error: 'Rate limit exceeded for IndexNow submissions.',
      });
      return;
    }

    const origin = resolveSiteOrigin();
    const expectedHost = new URL(origin).host;

    const requestedKey =
      typeof req.body?.key === 'string' && hostedKeys.includes(req.body.key.trim())
        ? req.body.key.trim()
        : activeIndexNowKey;

    const dryRun = req.body?.dryRun === true;

    let customUrls: string[] | undefined;
    if (Array.isArray(req.body?.urls) && req.body.urls.length > 0) {
      const normalized: string[] = [];
      for (const item of req.body.urls.slice(0, 10_000)) {
        if (typeof item !== 'string' || !item.trim()) continue;
        const candidate = item.trim().startsWith('/')
          ? `${origin}${item.trim()}`
          : item.trim();
        try {
          const parsed = new URL(candidate);
          if (parsed.host !== expectedHost) {
            res.status(422).json({
              status: 422,
              reason: INDEXNOW_STATUS_REASONS[422],
              error: `URL host "${parsed.host}" does not match "${expectedHost}".`,
            });
            return;
          }
          normalized.push(parsed.toString());
        } catch {
          res.status(400).json({
            status: 400,
            reason: INDEXNOW_STATUS_REASONS[400],
            error: `Invalid URL provided: ${item}`,
          });
          return;
        }
      }
      if (normalized.length > 0) {
        customUrls = normalized;
      }
    }

    let customKeyLocation: string | undefined;
    if (typeof req.body?.keyLocation === 'string' && req.body.keyLocation.trim()) {
      try {
        const parsedKeyLoc = new URL(req.body.keyLocation.trim());
        if (parsedKeyLoc.host !== expectedHost || (parsedKeyLoc.protocol !== 'https:' && parsedKeyLoc.protocol !== 'http:')) {
          res.status(422).json({
            status: 422,
            reason: INDEXNOW_STATUS_REASONS[422],
            error: `keyLocation host "${parsedKeyLoc.host}" does not match "${expectedHost}".`,
          });
          return;
        }
        customKeyLocation = parsedKeyLoc.toString();
      } catch {
        res.status(400).json({
          status: 400,
          reason: INDEXNOW_STATUS_REASONS[400],
          error: 'Invalid keyLocation URL provided.',
        });
        return;
      }
    }

    const payload = buildIndexNowPayload(origin, requestedKey, customUrls, customKeyLocation);

    if (dryRun) {
      res.status(200).json({
        dryRun: true,
        status: 200,
        reason: 'Dry-run validated — payload ready for POST https://api.indexnow.org/IndexNow',
        submittedCount: payload.urlList.length,
        payload,
      });
      return;
    }

    try {
      const upstream = await fetch('https://api.indexnow.org/IndexNow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      const reason =
        INDEXNOW_STATUS_REASONS[upstream.status] ??
        `IndexNow returned HTTP ${upstream.status}`;
      const ok = upstream.status === 200 || upstream.status === 202;
      res.status(ok ? 200 : upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502).json({
        ok,
        status: upstream.status,
        reason,
        host: payload.host,
        key: payload.key,
        keyLocation: payload.keyLocation,
        submittedCount: payload.urlList.length,
      });
    } catch {
      res.status(502).json({
        ok: false,
        status: 502,
        error: 'Unable to reach https://api.indexnow.org/IndexNow.',
      });
    }
  });

  // =========================================================================
  // 1. Gemini Google Search Grounding API (gemini-4-hydrogen + googleSearch)
  // =========================================================================
  app.post('/api/search-grounding', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`grounding:${clientIp}`, 20, 60_000)) {
      res.status(429).json({
        error: 'Too many verification requests. Please wait a minute and try again.',
      });
      return;
    }

    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const pageTitle = typeof req.body?.pageTitle === 'string' ? req.body.pageTitle.trim().slice(0, 140) : '';
    const lang = req.body?.lang === 'hi' ? 'hi' : 'en';

    if (rawQuery.length < 3 || rawQuery.length > 400) {
      res.status(400).json({
        error: 'Please enter a valid search query between 3 and 400 characters.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Live Google Search verification is not configured on the server (missing GEMINI_API_KEY).',
      });
      return;
    }

    const systemInstruction =
      lang === 'hi'
        ? 'आप राजस्थान शिक्षा विभाग (ShalaDarpan, IFMS 3.0, PayManager, PM POSHAN/MDM, UDISE+, RBSE, Shivira पंचांग, 7वां/8वां वेतन आयोग) के लिए तथ्यपरक शोध सहायक हैं। Google Search से नवीनतम आधिकारिक जानकारी व तिथियाँ सत्यापित करें और सरल हिंदी में 4–6 संक्षिप्त बिंदुओं में सटीक उत्तर दें। कोई अनुमान न लगाएँ; आधिकारिक आदेश/दरों की तारीख अवश्य बताएँ।'
        : 'You are a factual research assistant for Rajasthan Education Department staff (ShalaDarpan, IFMS 3.0, PayManager, PM POSHAN/MDM, UDISE+, RBSE, Shivira Calendar, 7th/8th Pay Commission). Use Google Search to verify the latest official rates, circulars, and dates, and return a concise, accurate summary in 4–6 clear bullet points with dates and figures.';

    const contextualPrompt = pageTitle
      ? `Context page: "${pageTitle}" (Rajasthan Education Department, India).\nUser verification query: ${rawQuery}`
      : `Rajasthan Education Department query: ${rawQuery}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: contextualPrompt,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      const answerText = (response.text ?? '').trim();
      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const seenUris = new Set<string>();
      const sources: Array<{ title: string; uri: string }> = [];

      for (const chunk of rawChunks) {
        const uri = sanitizeUrl(chunk?.web?.uri);
        if (!uri || seenUris.has(uri)) continue;
        seenUris.add(uri);
        const title =
          typeof chunk?.web?.title === 'string' && chunk.web.title.trim()
            ? chunk.web.title.trim().slice(0, 140)
            : new URL(uri).hostname;
        sources.push({ title, uri });
      }

      const searchQueries =
        response.candidates?.[0]?.groundingMetadata?.webSearchQueries?.filter(
          (q): q is string => typeof q === 'string' && q.trim().length > 0
        ) ?? [];

      res.json({
        answer: answerText,
        sources,
        searchQueries,
        verifiedAtISO: new Date().toISOString(),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete Google Search verification right now.';
      const status =
        /API_KEY_INVALID|400/i.test(message)
          ? 400
          : /PERMISSION_DENIED|403/i.test(message)
            ? 403
            : /RESOURCE_EXHAUSTED|429/i.test(message)
              ? 429
              : 502;
      res.status(status).json({ error: message });
    }
  });

  // =========================================================================
  // 2. Lightweight Server-Backed Comments API (/api/comments)
  // =========================================================================
  app.get('/api/comments', (req, res) => {
    const pageKey = typeof req.query.pageKey === 'string' ? req.query.pageKey.trim() : '';
    if (!SAFE_PAGE_KEY_RE.test(pageKey)) {
      res.status(400).json({ error: 'Invalid pageKey parameter.' });
      return;
    }
    const items = commentsCache[pageKey] ?? [];
    res.json({ comments: items });
  });

  app.post('/api/comments', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`comments:${clientIp}`, 15, 60_000)) {
      res.status(429).json({ error: 'Too many comments posted. Please wait a moment.' });
      return;
    }

    const pageKey = typeof req.body?.pageKey === 'string' ? req.body.pageKey.trim() : '';
    const author = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
    const role = typeof req.body?.role === 'string' ? req.body.role.trim() : 'Teacher';
    const district = typeof req.body?.district === 'string' ? req.body.district.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'suggestion';
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

    if (!SAFE_PAGE_KEY_RE.test(pageKey)) {
      res.status(400).json({ error: 'Invalid pageKey.' });
      return;
    }
    if (author.length < 2 || author.length > 60) {
      res.status(400).json({ error: 'Author name must be between 2 and 60 characters.' });
      return;
    }
    if (text.length < 8 || text.length > 1000) {
      res.status(400).json({ error: 'Comment text must be between 8 and 1000 characters.' });
      return;
    }
    if (!ALLOWED_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid comment category.' });
      return;
    }

    const newItem: StoredComment = {
      id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      pageKey,
      author,
      role: role.slice(0, 60) || 'Teacher',
      district: district.slice(0, 40),
      category: category as StoredComment['category'],
      dateISO: new Date().toISOString().slice(0, 10),
      text,
      helpful: 1,
      replies: [],
    };

    const existing = commentsCache[pageKey] ?? [];
    commentsCache[pageKey] = [newItem, ...existing].slice(0, 80);
    writeCommentsStore(commentsCache);

    res.status(201).json({ comment: newItem });
  });

  app.post('/api/comments/:id/reply', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`reply:${clientIp}`, 20, 60_000)) {
      res.status(429).json({ error: 'Too many replies posted. Please wait a moment.' });
      return;
    }

    const targetId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const pageKey = typeof req.body?.pageKey === 'string' ? req.body.pageKey.trim() : '';
    const author = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

    if (!SAFE_PAGE_KEY_RE.test(pageKey) || !targetId) {
      res.status(400).json({ error: 'Invalid reply target.' });
      return;
    }
    if (text.length < 3 || text.length > 600) {
      res.status(400).json({ error: 'Reply must be between 3 and 600 characters.' });
      return;
    }

    const reply: CommentReply = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: (author || 'Colleague').slice(0, 50),
      text,
      dateISO: new Date().toISOString().slice(0, 10),
    };

    const list = commentsCache[pageKey] ?? [];
    const target = list.find((item) => item.id === targetId);
    if (!target) {
      res.status(404).json({ error: 'Comment not found.' });
      return;
    }

    target.replies = [...(target.replies ?? []), reply].slice(-25);
    writeCommentsStore(commentsCache);

    res.status(201).json({ reply });
  });

  app.post('/api/comments/:id/helpful', (req, res) => {
    const targetId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const pageKey = typeof req.body?.pageKey === 'string' ? req.body.pageKey.trim() : '';
    const delta = req.body?.delta === -1 ? -1 : 1;

    if (!SAFE_PAGE_KEY_RE.test(pageKey) || !targetId) {
      res.status(400).json({ error: 'Invalid request.' });
      return;
    }

    const list = commentsCache[pageKey] ?? [];
    const target = list.find((item) => item.id === targetId);
    if (!target) {
      res.status(404).json({ error: 'Comment not found.' });
      return;
    }

    target.helpful = Math.max(0, (target.helpful || 0) + delta);
    writeCommentsStore(commentsCache);

    res.json({ helpful: target.helpful });
  });

  // =========================================================================
  // 2b. Teacher Contributors & Tool Suggestions API (/api/contributors)
  // =========================================================================
  app.get('/api/contributors', (_req, res) => {
    res.json({ contributors: contributorsCache });
  });

  app.post('/api/contributors', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`contributors:${clientIp}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a moment.' });
      return;
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const designation = typeof req.body?.designation === 'string' ? req.body.designation.trim() : '';
    const school = typeof req.body?.school === 'string' ? req.body.school.trim() : '';
    const district = typeof req.body?.district === 'string' ? req.body.district.trim() : '';
    const toolSuggested = typeof req.body?.toolSuggested === 'string' ? req.body.toolSuggested.trim() : '';
    const problemShared = typeof req.body?.problemShared === 'string' ? req.body.problemShared.trim() : '';
    const rawPhoto = typeof req.body?.photoDataUrl === 'string' ? req.body.photoDataUrl.trim() : '';

    if (name.length < 2 || name.length > 60) {
      res.status(400).json({ error: 'Teacher name must be between 2 and 60 characters.' });
      return;
    }
    if (designation.length < 2 || designation.length > 60) {
      res.status(400).json({ error: 'Designation must be between 2 and 60 characters.' });
      return;
    }
    if (school.length < 3 || school.length > 120) {
      res.status(400).json({ error: 'School name must be between 3 and 120 characters.' });
      return;
    }
    if (district.length < 2 || district.length > 50) {
      res.status(400).json({ error: 'District must be between 2 and 50 characters.' });
      return;
    }
    if (toolSuggested.length < 2 || toolSuggested.length > 90) {
      res.status(400).json({ error: 'Tool title must be between 2 and 90 characters.' });
      return;
    }
    if (problemShared.length < 8 || problemShared.length > 600) {
      res.status(400).json({ error: 'Problem or tool details must be between 8 and 600 characters.' });
      return;
    }

    let photoDataUrl: string | undefined;
    if (rawPhoto) {
      if (rawPhoto.length > 55_000 || !SAFE_PHOTO_DATA_URL_RE.test(rawPhoto)) {
        res.status(400).json({ error: 'Photo must be a valid JPEG/PNG/WebP image under 55 KB.' });
        return;
      }
      photoDataUrl = rawPhoto;
    }

    const nextNumber = 107 + contributorsCache.length;
    const newContributor: StoredContributor = {
      id: `contrib-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      cardCode: `SS-RJ-${nextNumber}`,
      name,
      designation,
      school,
      district,
      toolSuggested,
      problemShared,
      ...(photoDataUrl ? { photoDataUrl } : {}),
      dateISO: new Date().toISOString().slice(0, 10),
    };

    contributorsCache = [newContributor, ...contributorsCache].slice(0, 150);
    writeContributorsStore(contributorsCache);

    res.status(201).json({ contributor: newContributor });
  });

  // =========================================================================
  // 2c. Live Site Analytics & Optional GA4 Data API (/api/analytics)
  // =========================================================================
  const buildAnalyticsPayload = async () => {
    const gaStats = await fetchGa4LiveAndTotalStats({
      propertyId: process.env.GA4_PROPERTY_ID,
      serviceAccountJson: process.env.GA4_SERVICE_ACCOUNT_JSON,
    });
    if (gaStats) {
      return {
        realtimeViewers: gaStats.realtimeViewers,
        totalVisits: gaStats.totalVisits,
        source: 'ga4' as const,
        gaMeasurementId: GA_MEASUREMENT_ID,
      };
    }
    return {
      realtimeViewers: pruneAndCountActiveSessions(),
      totalVisits: analyticsStore.totalVisits,
      source: 'local' as const,
      gaMeasurementId: GA_MEASUREMENT_ID,
    };
  };

  app.get('/api/analytics', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(await buildAnalyticsPayload());
  });

  app.post('/api/analytics/hit', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(`analytics:${clientIp}`, 60, 60_000)) {
      res.status(429).json({ error: 'Rate limit exceeded.' });
      return;
    }

    const rawSid = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    const sessionId = SAFE_SESSION_ID_RE.test(rawSid) ? rawSid : '';
    const isNewVisit = req.body?.isNewVisit === true;

    if (sessionId) {
      activeSessions.set(sessionId, Date.now());
      if (activeSessions.size > 5000) {
        pruneAndCountActiveSessions();
      }
    }

    if (isNewVisit) {
      analyticsStore.totalVisits += 1;
      analyticsStore.updatedAt = new Date().toISOString();
      writeAnalyticsStore(analyticsStore);
    }

    res.json(await buildAnalyticsPayload());
  });

  // =========================================================================
  // 3. Permanent 301 Redirects for /index.html, Trailing Slashes & Legacy Routes
  // =========================================================================
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    if (req.path === '/index.html') {
      res.redirect(301, `/${qs}`);
      return;
    }
    if (req.path.length > 1 && req.path.endsWith('/')) {
      const stripped = req.path.replace(/\/+$/, '') || '/';
      res.redirect(301, `${stripped}${qs}`);
      return;
    }
    const redirectTarget = getLegacyHtmlRedirectTarget(req.path);
    if (redirectTarget) {
      res.redirect(301, `${redirectTarget}${qs}`);
      return;
    }
    next();
  });

  const send404Response = (req: express.Request, res: express.Response, distDir: string) => {
    const isFileLike = /\.[a-z0-9]{1,12}$/i.test(req.path);
    const static404Path = path.join(distDir, '404.html');
    res.status(404).setHeader('Cache-Control', 'no-store');
    if (!isFileLike && fs.existsSync(static404Path)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8').sendFile(static404Path);
      return;
    }
    if (!isFileLike) {
      res
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .send(
          '<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>404 — Page Not Found | ShalaSahayak</title><meta name="robots" content="noindex, nofollow" /></head><body><main style="max-width:680px;margin:4rem auto;font-family:sans-serif;padding:1.5rem"><h1>404 — Page Not Found</h1><p>The requested page does not exist on ShalaSahayak.in.</p><p><a href="/">Return to ShalaSahayak Main Hub</a></p></main></body></html>'
        );
      return;
    }
    res.type('text/plain; charset=utf-8').send('Not Found');
  };

  // =========================================================================
  // 4. Vite Dev Middleware (dev) OR Static Built Files (production)
  // =========================================================================
  const distDir = path.resolve(ROOT_DIR, 'dist');
  const publicDir = path.resolve(ROOT_DIR, 'public');

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });

    // Return true HTTP 404 for unknown routes/files even in dev mode (prevents soft-404s)
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const p = req.path;
      const isViteInternal =
        p.startsWith('/@') ||
        p.startsWith('/src/') ||
        p.startsWith('/node_modules/') ||
        p.startsWith('/api/') ||
        p === '/favicon.ico';
      if (isViteInternal || isKnownIndexablePath(p)) {
        next();
        return;
      }
      // Allow actual files that exist inside public/
      const candidatePublicFile = path.resolve(publicDir, p.replace(/^\/+/, ''));
      if (
        candidatePublicFile.startsWith(publicDir + path.sep) &&
        fs.existsSync(candidatePublicFile) &&
        fs.statSync(candidatePublicFile).isFile()
      ) {
        if (p.startsWith('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
        next();
        return;
      }
      send404Response(req, res, distDir);
    });

    app.use(vite.middlewares);
  } else {
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        immutable: true,
        maxAge: '1y',
      })
    );
    app.use(
      express.static(distDir, {
        extensions: ['html'],
        redirect: false,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800');
            res.setHeader(
              'Link',
              '</llms.txt>; rel="alternate"; type="text/plain", </ai-catalog.json>; rel="alternate"; type="application/json", </sitemap.xml>; rel="sitemap"; type="application/xml"'
            );
          }
        },
      })
    );
    app.get('*', (req, res) => {
      send404Response(req, res, distDir);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShalaSahayak server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
