/**
 * Cloudflare Worker entrypoint for shalasahayak.in Static Assets.
 * - Redirects www.shalasahayak.in and http:// requests with 301 Permanent Redirect to apex HTTPS.
 * - Normalizes trailing slashes (/about-us/ -> /about-us) with 301 Permanent Redirect (replacing Workers' default 307).
 * - Guarantees Content-Type: text/html; charset=utf-8 and AI/sitemap Link discovery headers on all HTML routes.
 */

import { getLegacyHtmlRedirectTarget } from './src/utils/routes';

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv {
  ASSETS: AssetsFetcher;
}

const APEX_HOST = 'shalasahayak.in';
const DISCOVERY_LINK_HEADER =
  '</llms.txt>; rel="alternate"; type="text/plain", </ai-catalog.json>; rel="alternate"; type="application/json", </sitemap.xml>; rel="sitemap"; type="application/xml"';

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const isReadRequest = request.method === 'GET' || request.method === 'HEAD';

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

    // 3. Serve pre-rendered static asset and enforce UTF-8 charset + Link discovery headers on HTML
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get('content-type') || '';

    if (contentType.toLowerCase().startsWith('text/html')) {
      const headers = new Headers(assetResponse.headers);
      if (!/charset=/i.test(contentType)) {
        headers.set('Content-Type', 'text/html; charset=utf-8');
      }
      if (!headers.has('Link') && assetResponse.status === 200) {
        headers.set('Link', DISCOVERY_LINK_HEADER);
      }
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    return assetResponse;
  },
};
