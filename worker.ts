/**
 * Cloudflare Worker entrypoint for shalasahayak.in Static Assets.
 * - Redirects www.shalasahayak.in and http:// requests with 301 Permanent Redirect to apex HTTPS.
 * - Normalizes trailing slashes (/about-us/ -> /about-us) with 301 Permanent Redirect (replacing Workers' default 307).
 * - Guarantees Content-Type: text/html; charset=utf-8 and AI/sitemap Link discovery headers on all HTML routes.
 */

import { PORTAL_STATUS_ALLOWLIST, type PortalStatusTargetId } from './src/data/portalLinks';
import { getLegacyHtmlRedirectTarget } from './src/utils/routes';
import { ADSENSE_PUBLISHER_ID } from './src/utils/siteConstants';

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv {
  ASSETS: AssetsFetcher;
}

const APEX_HOST = 'shalasahayak.in';
const ADS_TXT_BODY = `google.com, ${ADSENSE_PUBLISHER_ID}, DIRECT, f08c47fec0942fa0\n`;
const HTML_CACHE_CONTROL =
  'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800';
const IMMUTABLE_ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable';
const DISCOVERY_CACHE_CONTROL = 'public, max-age=3600, s-maxage=86400';

function applySecurityHeaders(headers: Headers): void {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}
const DISCOVERY_CONTENT_TYPES: Record<string, string> = {
  '/robots.txt': 'text/plain; charset=utf-8',
  '/sitemap.xml': 'application/xml; charset=utf-8',
  '/sitemap_index.xml': 'application/xml; charset=utf-8',
  '/rss.xml': 'application/rss+xml; charset=utf-8',
  '/llms.txt': 'text/plain; charset=utf-8',
  '/llms-full.txt': 'text/plain; charset=utf-8',
  '/ai-catalog.json': 'application/json; charset=utf-8',
};
const DISCOVERY_LINK_HEADER =
  '</llms.txt>; rel="alternate"; type="text/plain", </ai-catalog.json>; rel="alternate"; type="application/json", </sitemap.xml>; rel="sitemap"; type="application/xml"';

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const isReadRequest = request.method === 'GET' || request.method === 'HEAD';

    // 0. Allowlisted edge portal reachability check (for ShalaDarpan 5-link checker & /portals)
    if (isReadRequest && url.pathname === '/api/portal-status') {
      const targetId = (url.searchParams.get('target') || '') as PortalStatusTargetId;
      const targetUrl = PORTAL_STATUS_ALLOWLIST[targetId];
      if (!targetUrl) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Unknown target' }),
          {
            status: 400,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          }
        );
      }

      const started = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      try {
        const res = await fetch(targetUrl, {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': 'ShalaSahayak-Portal-StatusCheck/1.0 (+https://shalasahayak.in/portals)',
            Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
          },
        });
        clearTimeout(timer);
        const latencyMs = Date.now() - started;
        const ok = res.status >= 200 && res.status < 400;
        return new Response(
          JSON.stringify({
            id: targetId,
            ok,
            status: res.status,
            latencyMs,
            checkedAt: new Date().toISOString(),
          }),
          {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          }
        );
      } catch {
        clearTimeout(timer);
        return new Response(
          JSON.stringify({
            id: targetId,
            ok: false,
            status: 0,
            latencyMs: Date.now() - started,
            checkedAt: new Date().toISOString(),
          }),
          {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          }
        );
      }
    }

    // 1. Canonical host & HTTPS enforcement (301 Permanent Redirect, resolving legacy targets in 1 hop)
    if (
      host === `www.${APEX_HOST}` ||
      (host === APEX_HOST && url.protocol === 'http:')
    ) {
      const cleanPath =
        url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') || '/' : url.pathname;
      const canonicalPath =
        (isReadRequest ? getLegacyHtmlRedirectTarget(cleanPath) : null) ?? cleanPath;
      return Response.redirect(`https://${APEX_HOST}${canonicalPath}${url.search}`, 301);
    }

    // 2. Permanent 301 trailing-slash normalization (prevents Cloudflare drop-trailing-slash 307)
    if (isReadRequest && url.pathname.length > 1 && url.pathname.endsWith('/')) {
      const stripped = url.pathname.replace(/\/+$/, '') || '/';
      const canonicalPath = getLegacyHtmlRedirectTarget(stripped) ?? stripped;
      return Response.redirect(`${url.origin}${canonicalPath}${url.search}`, 301);
    }

    // 3. Permanent 301 redirect for legacy .html URLs & retired paths (consolidates canonical signals)
    if (isReadRequest) {
      const legacyTarget = getLegacyHtmlRedirectTarget(url.pathname);
      if (legacyTarget && legacyTarget !== url.pathname) {
        return Response.redirect(`${url.origin}${legacyTarget}${url.search}`, 301);
      }
    }

    // 4. Guaranteed AdSense /ads.txt endpoint (handles GET/HEAD with single clean Cache-Control)
    if (isReadRequest && url.pathname === '/ads.txt') {
      const adsHeaders = new Headers({
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': DISCOVERY_CACHE_CONTROL,
        'Access-Control-Allow-Origin': '*',
        'X-Content-Type-Options': 'nosniff',
      });
      try {
        const assetAds = await env.ASSETS.fetch(request);
        if (assetAds.status === 200) {
          return new Response(request.method === 'HEAD' ? null : assetAds.body, {
            status: 200,
            headers: adsHeaders,
          });
        }
      } catch {
        // Fallback to canonical inline ads.txt below
      }
      return new Response(request.method === 'HEAD' ? null : ADS_TXT_BODY, {
        status: 200,
        headers: adsHeaders,
      });
    }

    // 4b. Dedicated single-page Contributor Info & Invite route (/contributor)
    if (
      isReadRequest &&
      (url.pathname === '/contributors' ||
        url.pathname === '/hi/contributors' ||
        url.pathname === '/hi/contributor' ||
        url.pathname === '/en/contributor')
    ) {
      return Response.redirect(`${url.origin}/contributor${url.search}`, 301);
    }
    if (isReadRequest && url.pathname === '/contributor') {
      const res = await env.ASSETS.fetch(new Request(new URL('/contributor.html', url.origin).toString(), request));
      if (res.status === 200) {
        const headers = new Headers(res.headers);
        headers.set('Content-Type', 'text/html; charset=utf-8');
        headers.set('Cache-Control', HTML_CACHE_CONTROL);
        applySecurityHeaders(headers);
        if (!headers.has('Link')) {
          headers.set('Link', DISCOVERY_LINK_HEADER);
        }
        return new Response(request.method === 'HEAD' ? null : res.body, { status: 200, headers });
      }
    }

    // 5. Serve pre-rendered static asset and enforce clean headers on 404, HTML & discovery endpoints
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get('content-type') || '';

    if (assetResponse.status === 404) {
      const headers = new Headers(assetResponse.headers);
      headers.set('Cache-Control', 'no-store');
      if (contentType.toLowerCase().startsWith('text/html') && !/charset=/i.test(contentType)) {
        headers.set('Content-Type', 'text/html; charset=utf-8');
      }
      return new Response(assetResponse.body, {
        status: 404,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    const discoveryType = DISCOVERY_CONTENT_TYPES[url.pathname];
    if (discoveryType) {
      const headers = new Headers(assetResponse.headers);
      headers.set('Content-Type', discoveryType);
      headers.set('Cache-Control', DISCOVERY_CACHE_CONTROL);
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    if (contentType.toLowerCase().startsWith('text/html')) {
      const headers = new Headers(assetResponse.headers);
      if (!/charset=/i.test(contentType)) {
        headers.set('Content-Type', 'text/html; charset=utf-8');
      }
      headers.set('Cache-Control', HTML_CACHE_CONTROL);
      applySecurityHeaders(headers);
      if (!headers.has('Link') && assetResponse.status === 200) {
        headers.set('Link', DISCOVERY_LINK_HEADER);
      }
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    if (url.pathname.startsWith('/data/') && url.pathname.endsWith('.json') && assetResponse.status === 200) {
      const headers = new Headers(assetResponse.headers);
      headers.set('Content-Type', 'application/json; charset=utf-8');
      headers.set('Cache-Control', 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600');
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    if (url.pathname.startsWith('/assets/') && assetResponse.status === 200) {
      const headers = new Headers(assetResponse.headers);
      headers.set('Cache-Control', IMMUTABLE_ASSET_CACHE_CONTROL);
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    if (url.pathname.startsWith('/infographics/') && url.pathname.endsWith('.svg') && assetResponse.status === 200) {
      const headers = new Headers(assetResponse.headers);
      headers.set('Content-Type', 'image/svg+xml; charset=utf-8');
      headers.set('Cache-Control', DISCOVERY_CACHE_CONTROL);
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    if (url.pathname === '/manifest.webmanifest' || url.pathname === '/portals-manifest.webmanifest') {
      const headers = new Headers(assetResponse.headers);
      headers.set('Content-Type', 'application/manifest+json; charset=utf-8');
      headers.set('Cache-Control', DISCOVERY_CACHE_CONTROL);
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    if (url.pathname === '/sw.js' || url.pathname === '/portals-sw.js') {
      const headers = new Headers(assetResponse.headers);
      headers.set('Content-Type', 'application/javascript; charset=utf-8');
      headers.set('Service-Worker-Allowed', url.pathname === '/sw.js' ? '/' : '/portals');
      headers.set('Cache-Control', 'no-cache');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    return assetResponse;
  },
};
