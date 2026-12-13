# Full Site-Wide SEO & GEO Audit — `shalasahayak.in`

**Audit Scope:** Full crawl of all **167** canonical URLs in `/sitemap.xml`, **3** non-sitemap discovered internal URLs, domain/protocol variants (`http`, `https`, `www`, trailing slashes, `/index.html`, `404`), all referenced static assets (JS, CSS, fonts, icons, `og:image`), external outbound links, JSON-LD structured data, and AI discovery manifests (`/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/ai-catalog.json`, `/rss.xml`, `/ads.txt`).

> [!IMPORTANT]
> **Workspace Scope Note:** The active workspace (`c:\Users\Ravi Infra\Pictures\Antigravity`) is the **social media auto-poster** repository (`shalasahayak-social-autoposter`), not the `shalasahayak.in` website codebase. All **8/8** unit tests in this repo pass, and [`src/fetcher.py`](file:///c:/Users/Ravi%20Infra/Pictures/Antigravity/src/fetcher.py) already includes a fallback for the website's missing `charset=utf-8` header. Because the `shalasahayak.in` website source code is not in this workspace, exact ready-to-apply fixes are provided below for your Cloudflare dashboard and website repository.

---

## 1. Site Architecture & Health Overview

```mermaid
flowchart TD
    Home["Home (1 page) - 200 OK - Score: 78/100"]
    Home --> Pillars["Pillars /pillar/* (7 pages) - 200 OK - Score: 82/100"]
    Home --> Desks["Desks /*-desk (6 pages) - 200 OK - Score: 76/100"]
    Home --> RootTools["Root Tools & Hubs (76 pages) - 200 OK - Score: 74/100"]
    Pillars --> Guides["Guides /guide/* (19 pages) - 200 OK - Score: 84/100"]
    Pillars --> Blogs["Blogs /blog/* (10 pages) - 200 OK - Score: 81/100"]
    Pillars --> Circulars["Circulars /circular/* (5 pages) - 200 OK - Score: 80/100"]
    Pillars --> Compare["Compare /compare/* (4 pages) - 200 OK - Score: 82/100"]
    Desks --> Utilities["Utilities /utility/* (39 pages) - 200 OK - Score: 66/100"]
    Utilities -. "Internal links from 13 pages" .-> OffTopic["3 Off-Topic noindex Pages - WARNING"]
    WWW["www.shalasahayak.in (HTTP & HTTPS) - 502 BAD GATEWAY - CRITICAL"] -. "Missing DNS" .-> Home
```

### Scorecard Summary

| Audit Dimension | Status | Score | Key Finding |
|---|---|---|---|
| **Domain & Redirect Hygiene** | Critical | **45 / 100** | `www.shalasahayak.in` returns **502 Bad Gateway** (`no such host`); trailing slashes and `/index.html` return **307 Temporary** instead of **301** |
| **Crawlability & Indexation** | Good | **90 / 100** | All 167 sitemap URLs return `200`, `0` orphan pages, `0` broken internal links, clean self-canonicals; 13 utility pages link to 3 off-topic `noindex` URLs |
| **HTTP Headers & Encoding** | Warning | **72 / 100** | `Content-Type: text/html` omits `; charset=utf-8` (breaks non-browser UTF-8 decoding into mojibake); strong HSTS & `nosniff` present |
| **Structured Data (JSON-LD)** | Warning | **68 / 100** | Zero syntax errors, but `SearchAction` (`?q=`) is non-functional, `FAQPage` (retired May 2026) is on all 167 pages, 45 `Article` schemas misreport `wordCount`, `Dataset` lacks `license`, `Organization` lacks `sameAs` |
| **Content, E-E-A-T & Anti-Slop** | Warning | **70 / 100** | Strong guides (`3,132` median words) & bilingual summaries, but 39 `/utility/*` pages share heavy template boilerplate and falsely claim IFMS/7th CPC compliance on non-payroll tools; `0` `Person` authors |
| **Performance & Media (CWV Proxy)** | Warning | **65 / 100** | Cache `HIT` TTFB is fast (`0.13–0.20s`), but cache `MISS` TTFB spikes to `1.5–1.87s`; `~768 KB` JS + `155 KB` render-blocking CSS; **0 `<img>` tags** across all 167 pages |
| **GEO / AI Search Readiness** | Strong | **88 / 100** | Exemplary `robots.txt` bot separation, `/llms.txt`, `/llms-full.txt`, `/ai-catalog.json`, `Quick Summary` / `संक्षिप्त सारांश` answer blocks |

**Estimated Weighted Site Health Score:** **74 / 100** *(weighted: Home ×3, Pillars/Desks ×2, Leaf templates ×1)*.

---

## 2. Critical Blockers (Fix Immediately)

> [!CRITICAL]
> **1. `www.shalasahayak.in` Returns HTTP 502 Bad Gateway (`no such host`)**
> Both `http://www.shalasahayak.in/` and `https://www.shalasahayak.in/` return `502` with body `Backend error: dial tcp: lookup www.shalasahayak.in: no such host`. DNS lookup confirmed `www.shalasahayak.in` has no A, AAAA, or CNAME record, while `shalasahayak.in` resolves to Cloudflare (`104.21.5.252`, `172.67.134.23`). Any user, citation, or backlink using `www.` fails completely.

**Fix (Cloudflare DNS + Redirect Rule):**
1. In Cloudflare DNS for `shalasahayak.in`, add a **Proxied (orange cloud)** `CNAME` (or `AAAA` `100::` placeholder) record for `www` pointing to `shalasahayak.in`.
2. Add a Cloudflare **Single Redirect** rule:
   - **When:** `Hostname equals www.shalasahayak.in`
   - **Then:** Dynamic redirect, **Status `301`**, Expression: `concat("https://shalasahayak.in", http.request.uri.path)`, **Preserve query string: On**.

---

> [!CRITICAL]
> **2. Trailing Slashes and `/index.html` Issue `307 Temporary Redirect` Instead of `301`/`308`**
> Tested URLs including `/office-desk/`, `/pillar/peeo-principal-school-administration/`, `/guide/da-order-60-to-63-rajasthan-arrear-calculation-guide/`, `/utility/da-arrear-calculator-60-to-63/`, and `/index.html` all respond with **`307 Temporary Redirect`**. Temporary `307` redirects signal to search engines to keep crawling the old URL and do not consolidate canonical/link signals as cleanly as permanent `301`/`308` redirects.

**Fix (Cloudflare Redirect Rules / Origin Router):**
- Configure edge/origin normalization to return **`301`** (or **`308`**) instead of `307`:
  - `https://shalasahayak.in/index.html` → `301` → `https://shalasahayak.in/`
  - `https://shalasahayak.in/<path>/` (where `<path>` is non-empty) → `301` → `https://shalasahayak.in/<path>`

---

> [!CRITICAL]
> **3. Broken `WebSite` JSON-LD `SearchAction` (`?q={search_term_string}` Does Nothing)**
> The homepage `WebSite` schema declares `"potentialAction": {"@type": "SearchAction", "target": "https://shalasahayak.in/?q={search_term_string}"}`. Testing `https://shalasahayak.in/?q=timetable` returns the identical homepage (`26,642` bytes) and inspecting both `/assets/index-BHvAEy61.js` and `/assets/app-core-UoXi5t7d.js` confirms `searchParams` / `?q=` is never read. Google's Sitelinks Searchbox / `SearchAction` guidelines require the target URL to render real search results.

**Fix:** Either wire `?q=` in your React app to filter/open the tool search modal with matching results on mount (and ensure `?q=` pages set `<meta name="robots" content="noindex, follow">` or canonicalize to `/`), **or** remove `potentialAction` from the `WebSite` JSON-LD block.

---

> [!CRITICAL]
> **4. Internal Links Pointing to 3 Off-Topic `noindex` Pages**
> Crawl discovery found 3 live URLs outside `sitemap.xml` that carry `<meta name="robots" content="noindex, follow">`:
> - `/utility/pm-fasal-bima-yojana-pmfby-portal-guidelines` (linked from 9 utility pages)
> - `/utility/ras-test-series-syllabus-portal` (linked from 4 utility pages)
> - `/utility/rajasthan-latest-govt-jobs-vacancies-portal` (linked from 2 utility pages)
>
> Linking internally to `noindex` pages wastes crawl equity, and crop insurance / RAS test series / general job portals dilute topical authority for a Rajasthan school administration & payroll portal (triggering site-reputation / topical drift risks).

**Fix:** Remove internal links to these 3 URLs from the 13 `/utility/*` pages (or move them off the domain / `410` them if unneeded).

---

## 3. High-Priority Warnings

> [!WARNING]
> **1. HTTP `Content-Type: text/html` Missing `; charset=utf-8`**
> All 167 HTML pages return `Content-Type: text/html` without `; charset=utf-8`. Although `<meta charset="utf-8">` is in `<head>`, HTTP parsers, feed scrapers, and link preview bots that follow RFC HTTP header defaults interpret the response as `ISO-8859-1`, corrupting arrows (`→` → `â†’`) and Devanagari text (`शाला सहायक` → `à¤¶à¤¾à¤²à¤¾ à¤¸à¤¹à¤¾à¤¯à¤•`) in metadata extraction.

**Fix (Cloudflare Response Header Transform Rule or Origin Config):**
Set `Content-Type: text/html; charset=utf-8` on all HTML responses (matching how `/robots.txt` and `/sitemap.xml` already include `; charset=utf-8`).

---

> [!WARNING]
> **2. Templated Boilerplate & Factually False FAQ Claims Across `/utility/*` (Scaled Content Risk)**
> Across the **39** `/utility/*` pages:
> - **25+** exact paragraphs/headings are repeated verbatim across pages (same `"How to Use This Tool"`, `"Rajasthan Department Rules & Verification Notes"`, and `"Supporting Rule Guides"`).
> - All 39 pages generate the same 2 templated FAQ questions (`"Can I preview and download <X> output in Hindi PDF?"` and `"Is <X> compliant with IFMS 3.0 and Rajasthan 7th CPC rules?"`).
> - On **7 non-payroll utilities** (e.g., `/utility/krutidev-010-to-unicode-mangal-converter`, `/utility/pdf-utility-suite-merge-split-compress-100kb`, `/utility/shala-darpan-sso-photo-signature-resizer`, `/utility/shivira-panchang-academic-calendar-2026-27`, `/utility/school-timetable-2-advanced-multi-faculty`), the `FAQPage` claims the tool follows *"Rajasthan Civil Services (Revised Pay) Rules 2017 (Levels L-1 to L-24), latest DA rates up to 63%, and official RGHS/GPF/SI slabs"*.
>
> Google's **Scaled Content Abuse** policy applies to both standard Search and AI Overviews; factually mismatched boilerplate damages trust and Information Gain.

**Fix:**
- Write **tool-specific FAQs and usage steps** per category (Font/PDF/Image utilities vs. Shivira/Timetable utilities vs. IFMS/Pay Matrix calculators).
- Remove the `IFMS 3.0 / 7th CPC` FAQ block from non-salary utilities immediately.
- Note that Google **retired `FAQPage` rich results for all sites on May 7, 2026** (and sunsetted GSC FAQ reporting). Keeping accurate visible Q&A helps users and AI RAG retrieval, but do not expect FAQ rich snippets.

---

> [!WARNING]
> **3. Structured Data (JSON-LD) Quality Gaps**
> Validated with `seo-engine lint-schema-file` and full-site schema inspection:
> - **`Article` `wordCount` mismatch (`45 / 47` articles):** JSON-LD `wordCount` is ~30–40% lower than actual rendered page word count (e.g., `/compare/ifms-3-vs-paymanager-rajasthan` declares `880` vs `1,357` actual words; `/utility/rajasthan-service-rules-rsr-1951-guide` declares `647` vs `993`).
> - **`Article` lacks `Person` author (`47 / 47` articles):** All articles list `"ShalaSahayak Editorial Desk"` (`Organization`) with zero named `Person` authors, credentials, or author profile URLs — weakening E-E-A-T on financial/tax/pension YMYL guides.
> - **`Dataset` missing `license` (`4 / 4` datasets):** `/utility/slabs-deductions-summary-guide`, `/utility/rajasthan-departments-posts-pay-level-directory`, `/utility/fixed-remuneration-probation-trainee-l1-l24`, and sibling `Dataset` pages lack `license` (e.g., `"https://creativecommons.org/licenses/by/4.0/"`) and `creator`.
> - **`Organization` missing `sameAs`:** Homepage `Organization` schema has no `sameAs` array linking official X, Facebook, Reddit, Telegram, or YouTube channels.
> - **`SpeakableSpecification` selector miss:** `72` pages use `speakable` with `[".aeo-direct-answer", ".aeo-faq-answer"]`, which match elements on `/office-desk`, `/pillar/*`, `/guide/*`, `/blog/*`, `/circular/*`, `/compare/*`, and `/suggestions`, but match **0 elements** on the homepage, `/utility/*`, and root tool pages.
> - **Homepage `@graph` block #1:** `seo-engine lint-schema-file` flagged `block 1: JSON-LD object is missing '@type' / '@context'` because the root wrapper holds `@graph` without nested context normalization.

**Fix (Exact JSON-LD Updates):**
```json
// 1. Add sameAs to Organization on /
"sameAs": [
  "https://x.com/<your-handle>",
  "https://www.facebook.com/<your-page>",
  "https://www.youtube.com/@<your-channel>",
  "https://www.reddit.com/r/<your-subreddit>"
]

// 2. Add license & creator to all 4 Dataset schemas
"license": "https://creativecommons.org/licenses/by-nc/4.0/",
"creator": { "@id": "https://shalasahayak.in/#organization" }

// 3. Upgrade Article author to named Person + editorial reviewer
"author": {
  "@type": "Person",
  "name": "<Author Name>",
  "jobTitle": "<e.g., Senior Rajasthan Education & DDO Payroll Analyst>",
  "url": "https://shalasahayak.in/about-us#editorial-team"
}
```
Compute `wordCount` dynamically from the pre-rendered main text during build, and add `.aeo-direct-answer` / `.aeo-faq-answer` classes (or omit `speakable`) on `/utility/*` and root tool templates.

---

> [!WARNING]
> **4. Zero `<img>` Tags Across All 167 Pages & Recycled `og:image` / JPEG Icon**
> - **0 `<img>` elements** exist in HTML across the entire 167-page site (only inline `<svg>` icons). Guides, tutorials, and calculators have no screenshots, pay-matrix visual diagrams, or step-by-step UI previews—missing Google Images discovery, Discover eligibility, and visual Proof/Experience E-E-A-T signals.
> - All 167 pages share the exact same single `og:image` (`https://shalasahayak.in/assets/og-shalasahayak-1200x630.jpg`).
> - `<link rel="icon" type="image/jpeg" href="/assets/aistudio/images_ed79f2c5.jpeg">` uses an AI-Studio-named JPEG (`554x554`) instead of a crisp PNG/SVG favicon and `180x180` PNG `apple-touch-icon`.

**Fix:**
- Add compressed WebP/AVIF tool preview screenshots and annotated workflow diagrams (with explicit `width`, `height`, descriptive `alt`, and `fetchpriority="high"` on LCP hero images) to high-traffic guides (`/guide/*`) and top tools.
- Replace `/assets/aistudio/images_ed79f2c5.jpeg` with clean branded `/assets/icon-192.png`, `/assets/apple-touch-icon.png` (`180x180`), and per-pillar/per-template `og:image` cards (1200×630).

---

> [!WARNING]
> **5. Origin Cache-Miss TTFB (`1.5–1.87s`) & Heavy JS/CSS Payload**
> - Cache `HIT` TTFB is fast (`0.13–0.20s`), and subsequent hits on `/rss.xml`, `/ai-catalog.json`, and `/circular/*` cache at Cloudflare (`HIT` in `0.15s`), **but** cold/expired cache `MISS` requests take **`1.5–1.87s`** (above the `800ms` threshold). `Cache-Control: public, max-age=300, s-maxage=3600, stale-while-revalidate=86400` expires at the edge every 1 hour.
> - Every page ships **`~768 KB` of JS** (`app-core` `374 KB` + `vendor-react` `210 KB` + `index` `150 KB` + `vendor-icons` `32 KB` + runtime `0.8 KB`) plus **`155 KB` render-blocking CSS** (`/assets/index-vK0Z5vee.css`), plus Google Tag Manager (`565 KB`) in `<head>`.

**Fix:**
- Increase CDN edge cache TTL for static pre-rendered HTML (`s-maxage=86400, stale-while-revalidate=604800`) and enable Cloudflare **Tiered Cache** + cache warming after deploys (using your 167-URL `sitemap.xml`).
- Split `/assets/app-core-*.js` per route/tool lazily (so visiting a blog or guide doesn't download calculator/PDF/Excel parser code) and inline critical CSS or split CSS by layout.

---

## 4. Opportunities & Technical Polish

> [!TIP]
> **1. Truncated Meta Description & Long Title (2 Pages)**
> - `/guide/da-order-60-to-63-rajasthan-arrear-calculation-guide`: Meta description (`155` chars) ends mid-thought: *"...how to calculate monthly Due–Drawn."* → Rewrite to a complete sentence: `"Learn how Rajasthan Finance Department DA hikes (58%→60% and 60%→63%) work, plus monthly Due–Drawn arrear formulas, GPF/OPS splits & PDF sheets."` (`145` chars).
> - `/utility/da-arrear-calculator-60-to-63`: Title is `61` chars (`DA Arrear Calculator (60→63% & Custom Rates) | ShalaSahayak`) — shorten slightly to `<= 58` chars (e.g., `DA Arrear Calculator (60→63% & Custom) | ShalaSahayak`) to avoid SERP truncation.

> [!TIP]
> **2. Remove Deprecated `<meta name="keywords">` & Clean `robots.txt`**
> - All 167 pages emit `<meta name="keywords" content="...">` with the exact same site-wide keyword string. Google ignores `meta[name="keywords"]`; removing it trims HTML bytes across all pages.
> - In `/robots.txt`, `Content-Signal: ai-train=yes, search=yes, ai-input=yes` is non-standard; keep standard `User-agent` / `Allow` / `Disallow` / `Sitemap` directives clean. Commented `# LLMs-Txt:` lines are harmless, and `<link rel="alternate">` HTTP `Link` headers are already cleanly served.

> [!TIP]
> **3. Dynamic `<lastmod>` Hygiene & Bilingual `hreflang` Strategy**
> - `sitemap.xml` `<lastmod>` dates cluster on just 4 bulk dates (`2026-12-04`: 144 URLs, `2026-10-18`: 10, `2026-12-08`: 7, `2026-04-25`: 6), matching JSON-LD `dateModified`. Only update `<lastmod>` and `dateModified` when a page's actual content/rates change.
> - All 167 pages set `<html lang="en-IN">` with `0` `hreflang` links because Hindi is toggled client-side. If you want strong Hindi-query rankings (e.g., *"डीए एरियर कैलकुलेटर राजस्थान"*), consider dedicated SSR `/hi/...` routes with reciprocal `hreflang="en-IN"`, `hreflang="hi-IN"`, and `hreflang="x-default"` tags.

> [!TIP]
> **4. Add Visible Dates to Desks/Tools & Verify Official External Links**
> - While guides/blogs/circulars/compare pages (`47` pages) display publish/modified dates, `Desks`, `Pillars`, and most `Root Tools` lack visible update dates in the main copy.
> - External portal links (`rajshaladarpan.rajasthan.gov.in`, `sso.rajasthan.gov.in`) returned `404` to bot User-Agents (though `200` to Chrome UA) due to government WAF filtering. Verify `rajshaladarpan.rajasthan.gov.in` link targets (`https://rajshaladarpan.rajasthan.gov.in/SD1/Home/Public2/Default.aspx` or root `/`) periodically.

---

## 5. Prioritized Fix Checklist

1. **[P0 — Infra/Cloudflare]** Create proxied DNS record for `www.shalasahayak.in` + `301` redirect rule to `https://shalasahayak.in`.
2. **[P0 — Infra/Cloudflare]** Change trailing-slash and `/index.html` `307` redirects to permanent **`301`/`308`** redirects.
3. **[P0 — Infra/Cloudflare]** Add `Content-Type: text/html; charset=utf-8` on all HTML responses.
4. **[P0 — App/Schema]** Fix `?q={search_term_string}` search handling on `/` or remove `SearchAction` from `WebSite` JSON-LD.
5. **[P0 — Content/Linking]** Remove internal links from the 13 `/utility/*` pages to the 3 off-topic `noindex` URLs (`pm-fasal-bima-yojana...`, `ras-test-series...`, `rajasthan-latest-govt-jobs...`).
6. **[P1 — Content/Deslop]** Replace generic `IFMS 3.0 / 7th CPC` FAQs and boilerplate on the 7+ non-payroll utilities (`/utility/krutidev...`, `/utility/pdf-utility...`, `/utility/shala-darpan-sso-photo...`, `/utility/shivira...`, `/utility/school-timetable...`) with accurate, tool-specific FAQs and instructions.
7. **[P1 — Schema/E-E-A-T]** Fix `Article` `wordCount`, add `Person` authors & editorial bios, add `license` + `creator` to `Dataset`, add `sameAs` to `Organization`, and fix `speakable` selector parity.
8. **[P1 — Perf/Media]** Split `app-core` JS bundle per route, extend edge `s-maxage` + warm cache on deploy, add WebP screenshots/diagrams (`<img>` with explicit dimensions + `alt`), and upgrade favicon/OG images.
9. **[P2 — Meta/Polish]** Fix truncated meta description on `/guide/da-order-60-to-63-rajasthan-arrear-calculation-guide`, trim 61-char title on `/utility/da-arrear-calculator-60-to-63`, and strip `<meta name="keywords">`.
