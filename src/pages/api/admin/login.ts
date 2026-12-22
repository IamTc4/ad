import type { APIRoute } from 'astro';
import {
  createAdminCookieHeader,
  jsonResponse,
  readJsonBodyLimited,
  timingSafeSecretEqual,
} from '../../../lib/server/security';

export const POST: APIRoute = async ({ locals, request, url }) => {
  const env = locals.runtime?.env;
  const expected = env?.ADMIN_TOKEN?.trim();

  if (!expected) {
    return jsonResponse(
      { error: 'ADMIN_TOKEN secret is not configured on this Cloudflare Worker yet.' },
      503,
    );
  }

  let body: { token?: string };
  try {
    body = await readJsonBodyLimited<{ token?: string }>(request, 4_000);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Invalid request.' }, 400);
  }

  const candidate = body.token?.trim() || '';
  const matched = await timingSafeSecretEqual(candidate, expected);
  if (!matched) {
    return jsonResponse({ error: 'Invalid moderator passphrase.' }, 401);
  }

  const cookie = await createAdminCookieHeader(expected, url.protocol === 'https:');
  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': cookie });
};
