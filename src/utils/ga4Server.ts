/**
 * Cross-runtime (Cloudflare Workers + Node.js) Google Analytics 4 Data API helper.
 * Uses Web Crypto RS256 JWT signing with zero external dependencies.
 * Only activates when GA4_PROPERTY_ID and GA4_SERVICE_ACCOUNT_JSON are provided in server env.
 */

export interface Ga4Stats {
  realtimeViewers: number;
  totalVisits: number;
  fetchedAt: string;
}

export interface Ga4EnvConfig {
  propertyId?: string;
  serviceAccountJson?: string;
}

interface CachedToken {
  token: string;
  expiresAt: number;
}

interface CachedStats {
  stats: Ga4Stats;
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;
let cachedStats: CachedStats | null = null;

function base64UrlEncode(input: string | Uint8Array): string {
  const bytes =
    typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const clean = pem
    .replace(/-----BEGIN [^-]+-----/g, '')
    .replace(/-----END [^-]+-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function getAccessToken(serviceAccountJson: string): Promise<string | null> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return cachedToken.token;
  }

  const parsed = JSON.parse(serviceAccountJson) as {
    client_email?: string;
    private_key?: string;
    token_uri?: string;
  };
  if (!parsed.client_email || !parsed.private_key) return null;

  const tokenUri = parsed.token_uri || 'https://oauth2.googleapis.com/token';
  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: parsed.client_email,
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
      aud: tokenUri,
      iat,
      exp,
    }),
  );

  const signingInput = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(parsed.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(signingInput),
  );
  const assertion = `${signingInput}.${base64UrlEncode(new Uint8Array(signature))}`;

  const tokenRes = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!tokenRes.ok) return null;

  const tokenBody = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!tokenBody.access_token) return null;

  cachedToken = {
    token: tokenBody.access_token,
    expiresAt: now + (tokenBody.expires_in ?? 3600) * 1000,
  };
  return cachedToken.token;
}

export async function fetchGa4LiveAndTotalStats(
  config: Ga4EnvConfig,
): Promise<Ga4Stats | null> {
  const propertyId = config.propertyId?.trim().replace(/^properties\//, '');
  const serviceAccountJson = config.serviceAccountJson?.trim();
  if (!propertyId || !serviceAccountJson) return null;

  const now = Date.now();
  if (cachedStats && cachedStats.expiresAt > now) {
    return cachedStats.stats;
  }

  try {
    const accessToken = await getAccessToken(serviceAccountJson);
    if (!accessToken) return null;

    const authHeaders = {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };

    const [realtimeRes, totalRes] = await Promise.all([
      fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runRealtimeReport`,
        {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ metrics: [{ name: 'activeUsers' }] }),
        },
      ),
      fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runReport`,
        {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            dateRanges: [{ startDate: '2020-01-01', endDate: 'today' }],
            metrics: [{ name: 'sessions' }],
          }),
        },
      ),
    ]);

    if (!realtimeRes.ok || !totalRes.ok) return null;

    const realtimeData = (await realtimeRes.json()) as {
      rows?: Array<{ metricValues?: Array<{ value?: string }> }>;
    };
    const totalData = (await totalRes.json()) as {
      rows?: Array<{ metricValues?: Array<{ value?: string }> }>;
    };

    const realtimeViewers = Number.parseInt(
      realtimeData.rows?.[0]?.metricValues?.[0]?.value ?? '0',
      10,
    );
    const totalVisits = Number.parseInt(
      totalData.rows?.[0]?.metricValues?.[0]?.value ?? '0',
      10,
    );

    const stats: Ga4Stats = {
      realtimeViewers: Number.isFinite(realtimeViewers) ? realtimeViewers : 0,
      totalVisits: Number.isFinite(totalVisits) ? totalVisits : 0,
      fetchedAt: new Date().toISOString(),
    };

    // Cache GA4 API results for 60s to protect quota
    cachedStats = {
      stats,
      expiresAt: now + 60_000,
    };
    return stats;
  } catch {
    return null;
  }
}
