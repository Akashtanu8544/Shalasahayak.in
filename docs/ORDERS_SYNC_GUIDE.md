# Rajasthan Education Orders Hub & Telegram Sync Guide

Shared bilingual hub serving **`/orders`** and **`/hi/orders`** from a single React UI (`src/components/OrdersPage.tsx`) backed by `public/data/orders.json`, updated automatically by `scripts/sync_orders.py` via `.github/workflows/sync-orders.yml`.

---

## 1. GitHub Secrets & Baseline Run

1. Open **GitHub Repository → Settings → Secrets and variables → Actions**.
2. Add two repository secrets:
   - `TELEGRAM_BOT_TOKEN` — Bot token from `@BotFather` (keep only in GitHub Secrets; never commit or share publicly).
   - `TELEGRAM_CHAT_ID` — `@shalasahayakin` (or the numeric `-100...` ID of `https://t.me/shalasahayakin`). Make sure the bot is an **Admin** with **Post messages** permission.
3. Run the workflow once manually (**Actions → Sync Rajasthan Education Orders → Run workflow**) with **`baseline: true`** (or leave `public/data/orders.json` at `"baseline_initialized": false`). The script automatically skips Telegram broadcasts on the baseline run so older orders never flood the channel.
4. Every scheduled run thereafter broadcasts **only newly detected orders**:
   - Uses HTML `parse_mode` with `<b>PORTAL_NAME — नया आदेश</b>`, HTML-escaped headline, direct official link, and footer `https://shalasahayak.in/orders`.
   - Downloads and attaches valid Aadesh PDFs (`%PDF` header, `<= 50 MB`) via `sendDocument` with a strict **1,024-char** caption cap; sends a follow-up `sendMessage` (up to **4,096 chars**) if the caption was truncated, or falls back directly to `sendMessage` when no valid PDF is available.
   - Paces requests **1.2 seconds** apart and honors Telegram HTTP `429` `retry_after`.

---

## 2. Per-Portal Selector & Endpoint Tuning Notes

All 6 portals live in the single `PORTALS` list in `scripts/sync_orders.py`. Because `.rajasthan.gov.in` portals periodically change layouts, use these targeted tuning notes:

| Portal ID | Domain | Stack | What to Tune First |
| --- | --- | --- | --- |
| `rajshaladarpan` | `rajshaladarpan.rajasthan.gov.in/` | ASP.NET WebForms | Rotating servers (`SD1`–`SD4` fallback list). Check `marquee a[href]`, `.news a[href]`, `#news a[href]`, and `onclick` popup links. If order IDs go through a server resolver, verify `resolver_url` (`POST /go/order`). |
| `educationsector` | `educationsector.rajasthan.gov.in` | AEM / HTML | Often lists circulars inside `.whatsnew`, `.circular`, or `table tr td a[href]`. Keep `/content/raj/education/educationsector/en/home.html` and `/hi/home.html` fallbacks updated if AEM paths shift. |
| `schemes` | `schemes.rajasthan.gov.in` | **Angular SPA** | Raw HTML returns an SPA shell (`<title>Scheme Portal</title>`). Open DevTools → Network → XHR on the live portal, copy the real JSON endpoint serving scheme orders/notifications, and place it at the top of `json_endpoints`. |
| `paymanager` | `paymanager.rajasthan.gov.in` | ASP.NET WebForms | Home & `/PayManager/Default.aspx` serve marquee/notice PDFs; falls back to `ifms.rajasthan.gov.in/`. Update `#GridView1 a[href]` or `.notice a[href]` if circular table IDs change. |
| `education` | `education.rajasthan.gov.in` | AEM / HTML | Aggregates **both** Secondary (`/secondary`) and Elementary (`/elementary`) fallbacks so directorate orders are merged without dropping either wing. Tune `.latest-news a[href]` / `.circular-list a[href]` after redesigns. |
| `rajpsp` | `rajpsp.rajasthan.gov.in` | ASP.NET WebForms | Checks root, `/PSP/Home/Home.aspx`, `/PSP/Home/Circular.aspx`, and `/PSP/Home/Order.aspx`. Focus selectors on RTE/recognition/reimbursement tables and PDF anchors. |

### Network / Geo-Blocking Tip
Some `.rajasthan.gov.in` servers drop `HEAD` requests or block non-India datacenter IPs (such as default GitHub-hosted runners). If a portal consistently reports `error` or `cached` on GitHub Actions:
- Verify it returns HTML via `GET` from an Indian IP or configure a self-hosted Indian runner (`runs-on: self-hosted`) in `.github/workflows/sync-orders.yml`.
- For temporary incomplete TLS certificate chains on legacy govt hosts, set `ALLOW_INSECURE_GOV_SSL: '1'` (keep `'0'` by default).

---

## 3. Cloudflare Pages / Worker Routing Notes

Both **`/orders`** and **`/hi/orders`** are served from the **same shared React route** (`src/components/OrdersPage.tsx`, parsed via `extractLocaleFromPath` in `src/utils/routes.ts`) and fetch **`/data/orders.json`** directly from Cloudflare edge assets.

- **`worker.ts` (Cloudflare Workers Static Assets)**:
  - Normalizes trailing slashes (`/orders/` → `/orders`, `/hi/orders/` → `/hi/orders`) with `301`.
  - Sets `Content-Type: application/json; charset=utf-8` and short edge caching (`max-age=300, s-maxage=900, stale-while-revalidate=3600`) on `/data/*` so freshly committed `orders.json` updates appear quickly without redeployment delay.
  - Serves pre-rendered HTML for both `/orders` and `/hi/orders` with zero 404s while keeping true HTTP `404` on unknown routes.
- **`public/_redirects` (Cloudflare Pages)**:
  - Preserves `/orders` and `/hi/orders` directly (no SPA catch-all masking real 404s).
  - `/orders.html` and `/hi/orders.html` are 301-normalized to `/orders` and `/hi/orders`.
- **`public/_headers`**:
  - Adds `/orders`, `/hi/orders`, and `/data/*` header rules matching `worker.ts`.

---

## 4. Local Commands

```bash
# Run built-in unit checks (no network or Telegram secrets required)
python3 scripts/sync_orders.py --self-test

# Dry-run live fetch across all 6 portals without writing JSON or broadcasting
python3 scripts/sync_orders.py --dry-run

# Sync a single portal only without sending Telegram alerts
python3 scripts/sync_orders.py --only rajshaladarpan --skip-telegram
```
