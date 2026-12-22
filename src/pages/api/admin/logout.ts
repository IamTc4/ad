import type { APIRoute } from 'astro';
import { clearAdminCookieHeader, jsonResponse } from '../../../lib/server/security';

export const POST: APIRoute = async ({ url }) => {
  return jsonResponse(
    { ok: true },
    200,
    { 'Set-Cookie': clearAdminCookieHeader(url.protocol === 'https:') },
  );
};
