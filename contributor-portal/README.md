# shalasahayak.in — Contributor-cum-Reviewer Portal Bundle

Complete, zero-dependency, production-ready deployment bundle powered by **Cloudflare Workers + Cloudflare D1 (SQLite)** with optional **Google Sheets** backup webhook.

## Files Included
1. `schema.sql` — Cloudflare D1 SQLite migration (all 6 tables + indexes + constraints).
2. `wrangler.toml` — Cloudflare Worker config with D1 binding (`DB`) and secret instructions.
3. `worker.js` — Serverless API router (public + contributor + admin-protected endpoints, CORS allowlist, rate limiting, AES-256-GCM bank encryption, HMAC-SHA256 session tokens, CSV export with formula neutralization, SSRF-safe Google Sheets sync).
4. `index.html` — Zero-dependency bilingual (Hindi + English) 5-step Contributor-cum-Reviewer Portal.
5. `admin.html` — Secure Admin Approval & Revenue Management Panel (Bearer secret held strictly in tab memory).
6. `apps-script-sync.gs` — Optional Google Apps Script webhook receiver for sanitized spreadsheet backup.

## Deploy to Cloudflare Workers + D1
```bash
cd contributor-portal
npx wrangler d1 create shalasahayak-contributors
# Paste the returned database_id into wrangler.toml
npx wrangler d1 execute shalasahayak-contributors --remote --file=./schema.sql

# Set required secrets (never commit these!)
npx wrangler secret put ADMIN_SECRET
npx wrangler secret put SESSION_SECRET
npx wrangler secret put ENCRYPTION_KEY
npx wrangler secret put IP_HASH_SALT
npx wrangler secret put TELEGRAM_DEV_INVITE_URL

# Optional Google Sheets backup webhook:
npx wrangler secret put SHEETS_WEBHOOK_URL
npx wrangler secret put SHEETS_WEBHOOK_SECRET

# Deploy!
npx wrangler deploy
```

## Live Preview & Integration inside `shalasahayak.in`
- Public Portal: `/contributor` (served from `public/contributor.html`)
- Admin Panel: `/contributor-admin` or `/contributor/admin` (served from `public/contributor-admin.html`)
- Express mirror API: `server-contributor.ts` mounted inside `server.ts` so all endpoints work immediately in development and Node deployments.
