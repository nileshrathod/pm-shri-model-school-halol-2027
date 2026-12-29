import type { CloudflareEnv } from './types';

export function sanitizeSafeUrl(raw: unknown, allowEmpty = true): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return allowEmpty ? '' : '';

  // Allow relative app paths (/notices, /assets/...)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeHex(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed) ? trimmed : fallback;
}

export function sanitizeText(raw: unknown, maxLen = 2000): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

export function isR2Configured(env: CloudflareEnv): boolean {
  return Boolean(env.MEDIA_BUCKET);
}

export async function uploadToOptionalR2(
  env: CloudflareEnv,
  filename: string,
  contentType: string,
  body: ArrayBuffer
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!env.MEDIA_BUCKET) {
    return {
      ok: false,
      error: 'R2 media bucket is not configured. Use a public URL or static path under /assets/.',
    };
  }
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const key = `uploads/${Date.now()}-${safeName}`;
  await env.MEDIA_BUCKET.put(key, body, { httpMetadata: { contentType } });
  return { ok: true, url: `/api/media/${key}` };
}
