import type { AdminRole } from '../src/types/school';
import type { CloudflareEnv } from './types';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
  source: 'env_super' | 'd1_user' | 'cf_access';
  exp: number;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str: string): Uint8Array<ArrayBuffer> {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

/**
 * Hash a password with Web Crypto PBKDF2-SHA256 (100,000 iterations + 16-byte random salt).
 * Format: pbkdf2_sha256$100000$<saltHex>$<hashHex>
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 100000;
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return `pbkdf2_sha256$${iterations}$${toHex(salt)}$${toHex(new Uint8Array(derived))}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10000) return false;
  if (!/^[0-9a-f]{32}$/i.test(parts[2]) || !/^[0-9a-f]{64}$/i.test(parts[3])) return false;

  const salt = fromHex(parts[2]);
  const expected = fromHex(parts[3]);
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    expected.length * 8
  );
  return timingSafeEqual(new Uint8Array(derived), expected);
}

export async function signSessionToken(payload: Omit<SessionPayload, 'exp'>, secret: string, ttlSeconds = 28800): Promise<string> {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const headerB64 = toBase64Url(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payloadB64 = toBase64Url(encoder.encode(JSON.stringify(fullPayload)));
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(signingInput)));
  return `${signingInput}.${toBase64Url(sig)}`;
}

export async function verifySessionToken(token: string, secret: string): Promise<SessionPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const expectedSig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(signingInput)));
  const providedSig = fromBase64Url(sigB64);

  if (!timingSafeEqual(expectedSig, providedSig)) return null;

  try {
    const parsed = JSON.parse(decoder.decode(fromBase64Url(payloadB64))) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Optional Cloudflare Access RS256 JWT verification when CF_ACCESS_TEAM_DOMAIN & CF_ACCESS_AUD are set.
 */
export async function verifyCloudflareAccessJwt(
  request: Request,
  env: CloudflareEnv
): Promise<{ email: string } | null> {
  const teamDomain = (env.CF_ACCESS_TEAM_DOMAIN || '').trim();
  const aud = (env.CF_ACCESS_AUD || '').trim();
  const jwt = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!teamDomain || !aud || !jwt) return null;

  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return null;
    const header = JSON.parse(decoder.decode(fromBase64Url(parts[0]))) as { kid?: string; alg?: string };
    const payload = JSON.parse(decoder.decode(fromBase64Url(parts[1]))) as {
      aud?: string[];
      exp?: number;
      email?: string;
    };

    if (header.alg !== 'RS256' || !header.kid) return null;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (!Array.isArray(payload.aud) || !payload.aud.includes(aud)) return null;
    if (!payload.email) return null;

    const certsUrl = `https://${teamDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')}/cdn-cgi/access/certs`;
    const res = await fetch(certsUrl);
    if (!res.ok) return null;
    const jwks = (await res.json()) as { keys?: Array<JsonWebKey & { kid?: string }> };
    const jwk = jwks.keys?.find((k) => k.kid === header.kid);
    if (!jwk) return null;

    const pubKey = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      pubKey,
      fromBase64Url(parts[2]),
      encoder.encode(`${parts[0]}.${parts[1]}`)
    );
    return valid ? { email: payload.email.toLowerCase() } : null;
  } catch {
    return null;
  }
}

export function isProductionAuthConfigured(env: CloudflareEnv): boolean {
  const hasSecret = typeof env.SESSION_SECRET === 'string' && env.SESSION_SECRET.trim().length >= 16;
  const hasSuper =
    typeof env.ADMIN_SUPER_EMAIL === 'string' &&
    env.ADMIN_SUPER_EMAIL.trim().length > 3 &&
    typeof env.ADMIN_SUPER_PASSWORD === 'string' &&
    env.ADMIN_SUPER_PASSWORD.length >= 10;
  const hasCfAccess = Boolean(env.CF_ACCESS_TEAM_DOMAIN && env.CF_ACCESS_AUD);
  return (hasSecret && hasSuper) || hasCfAccess;
}

export function isSameOriginMutation(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD') return true;

  const targetOrigin = new URL(request.url).origin;
  const forwardedHost = request.headers.get('X-Forwarded-Host') || request.headers.get('Host');
  const forwardedProto = request.headers.get('X-Forwarded-Proto') || new URL(request.url).protocol.replace(':', '');
  const allowedOrigins = new Set<string>([targetOrigin]);
  if (forwardedHost) {
    allowedOrigins.add(`${forwardedProto}://${forwardedHost}`);
    allowedOrigins.add(`https://${forwardedHost}`);
    allowedOrigins.add(`http://${forwardedHost}`);
  }

  const origin = request.headers.get('Origin');
  if (origin) {
    return allowedOrigins.has(origin);
  }

  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      return allowedOrigins.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }

  // Reject cross-site or originless browser form writes when Sec-Fetch-Site indicates cross-site
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return false;
  }

  return true;
}

export function roleAllows(role: AdminRole, required: AdminRole[]): boolean {
  return required.includes(role);
}
