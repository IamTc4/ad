import type { APIRoute } from 'astro';
import { saveVolunteerPledgeDb } from '../../lib/server/db';
import { jsonResponse, readJsonBodyLimited, verifyTurnstile } from '../../lib/server/security';

export const POST: APIRoute = async ({ locals, request }) => {
  const env = locals.runtime?.env;
  const db = env?.DB;
  if (!db) {
    return jsonResponse({ error: 'Database binding (DB) is not connected.' }, 503);
  }

  let body: { name?: string; city?: string; role?: string; turnstileToken?: string };
  try {
    body = await readJsonBodyLimited(request, 8_000);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Invalid payload.' }, 400);
  }

  if (!body.name?.trim() || !body.city?.trim() || !body.role?.trim()) {
    return jsonResponse({ error: 'Name, city, and role are required.' }, 400);
  }

  const remoteIp = request.headers.get('CF-Connecting-IP');
  const turnstileResult = await verifyTurnstile(body.turnstileToken, remoteIp, env);
  if (!turnstileResult.ok) {
    return jsonResponse({ error: turnstileResult.error || 'Verification failed.' }, 403);
  }

  try {
    const saved = await saveVolunteerPledgeDb(db, {
      name: body.name.trim(),
      city: body.city.trim(),
      role: body.role.trim(),
    });
    return jsonResponse({ ok: true, id: saved.id }, 201);
  } catch {
    return jsonResponse({ error: 'Could not save volunteer pledge.' }, 500);
  }
};
