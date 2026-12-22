import type { WorkerRuntimeEnv } from '../../env';

const BLOCKED_SALE_TERMS = [
  'price',
  'sale',
  'sell',
  'rs.',
  'inr',
  '₹',
  'kci',
  'stud',
  'purebred for sale',
  'rate',
  'booking fee',
  'advance payment',
  'upi',
  '@okicici',
  '@oksbi',
  '@okaxis',
  '@ybl',
  '@paytm',
];

const ADMIN_COOKIE_NAME = 'apnadost_admin';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

/** Returns the first blocked commercial/breeder/payment term found, or null. */
export function findBlockedSaleTerm(text: string): string | null {
  const lower = text.toLowerCase();
  return BLOCKED_SALE_TERMS.find((term) => lower.includes(term)) ?? null;
}

/** Validates an external video URL (HTTPS YouTube Shorts, YouTube, Instagram, or MP4/WebM). */
export function isSafeExternalVideoUrl(rawUrl: string): boolean {
  if (!rawUrl || rawUrl.length > 500) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '[::1]') {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isValidEmail(email: string): boolean {
  return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function runBackgroundTask(
  ctx: { waitUntil(promise: Promise<unknown>): void } | undefined,
  promise: Promise<unknown>,
): Promise<void> {
  if (ctx) {
    ctx.waitUntil(promise);
  } else {
    await promise;
  }
}

/** Constant-time equality check over SHA-256 digests so secret lengths never leak. */
export async function timingSafeSecretEqual(candidate: string, expected: string): Promise<boolean> {
  if (!candidate || !expected) return false;
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(candidate)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

/** Creates an HttpOnly signed session cookie value (`exp.signature`). */
export async function createAdminCookieHeader(secret: string, isSecureRequest: boolean): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomUUID();
  const payload = `${expiresAt}.${nonce}`;
  const sig = await signPayload(payload, secret);
  const value = `${payload}.${sig}`;
  const secureFlag = isSecureRequest ? '; Secure' : '';
  return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function clearAdminCookieHeader(isSecureRequest: boolean): string {
  const secureFlag = isSecureRequest ? '; Secure' : '';
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
}

function parseCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

/** Verifies admin session cookie or Bearer token against ADMIN_TOKEN. */
export async function isAuthorizedAdmin(request: Request, env?: WorkerRuntimeEnv): Promise<boolean> {
  const secret = env?.ADMIN_TOKEN?.trim();
  if (!secret) return false;

  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (await timingSafeSecretEqual(token, secret)) return true;
  }

  const rawCookie = parseCookie(request.headers.get('Cookie'), ADMIN_COOKIE_NAME);
  if (!rawCookie) return false;
  const parts = rawCookie.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  const expectedSig = await signPayload(`${expStr}.${nonce}`, secret);
  return timingSafeSecretEqual(sig, expectedSig);
}

/** Verifies Cloudflare Turnstile token when TURNSTILE_SECRET_KEY is configured. */
export async function verifyTurnstile(
  token: string | undefined,
  remoteIp: string | null,
  env?: WorkerRuntimeEnv,
): Promise<{ ok: boolean; error?: string }> {
  const secret = env?.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true };
  }
  if (!token || token.length < 10) {
    return { ok: false, error: 'Please complete the human verification check before submitting.' };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    if (remoteIp) body.set('remoteip', remoteIp);

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { ok: false, error: 'Verification service temporarily unavailable.' };
    const data = (await res.json()) as { success?: boolean };
    return data.success ? { ok: true } : { ok: false, error: 'Human verification failed. Please retry.' };
  } catch {
    return { ok: false, error: 'Could not verify anti-spam token. Please try again.' };
  }
}

/** Sends a non-blocking alert to Telegram when TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID are set. */
export async function notifyTelegram(env: WorkerRuntimeEnv | undefined, message: string): Promise<void> {
  const token = env?.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env?.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message.slice(0, 3500),
        disable_web_page_preview: false,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Non-fatal alert failure
  }
}

export function jsonResponse(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

/** Bounded streaming JSON body reader to prevent unbounded memory consumption in Workers. */
export async function readJsonBodyLimited<T>(request: Request, maxBytes: number): Promise<T> {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new Error(`Payload exceeds ${Math.round(maxBytes / 1024)} KB limit.`);
  }

  if (!request.body) {
    return {} as T;
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new Error(`Payload exceeds ${Math.round(maxBytes / 1024)} KB limit.`);
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const text = new TextDecoder().decode(merged);
  if (!text.trim()) {
    throw new Error('Empty JSON request body.');
  }
  return JSON.parse(text) as T;
}
