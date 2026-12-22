import type { APIRoute } from 'astro';
import { reportAnimalDb } from '../../../../lib/server/db';
import { jsonResponse, notifyTelegram, readJsonBodyLimited, runBackgroundTask, verifyTurnstile } from '../../../../lib/server/security';

interface ReportPayload {
  reason?: string;
  details?: string;
  turnstileToken?: string;
}

export const POST: APIRoute = async ({ locals, params, request, url }) => {
  const env = locals.runtime?.env;
  const ctx = locals.runtime?.ctx;
  const db = env?.DB;
  const animalId = params.id;

  if (!animalId) {
    return jsonResponse({ error: 'Missing animal ID.' }, 400);
  }
  if (!db) {
    return jsonResponse({ error: 'Database binding (DB) is not connected.' }, 503);
  }

  let body: ReportPayload;
  try {
    body = await readJsonBodyLimited<ReportPayload>(request, 8_000);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Invalid payload.' }, 400);
  }

  if (!body.reason?.trim()) {
    return jsonResponse({ error: 'Please choose a report reason.' }, 400);
  }

  const remoteIp = request.headers.get('CF-Connecting-IP');
  const turnstileResult = await verifyTurnstile(body.turnstileToken, remoteIp, env);
  if (!turnstileResult.ok) {
    return jsonResponse({ error: turnstileResult.error || 'Verification failed.' }, 403);
  }

  try {
    const result = await reportAnimalDb(db, animalId, body.reason.trim(), body.details?.trim());
    const alertText = [
      result.autoHidden ? 'Listing AUTO-HIDDEN (3+ Reports)' : 'Listing Reported',
      `Animal ID: ${animalId}`,
      `Reason: ${body.reason.trim()}`,
      `Total Reports: ${result.reportCount}`,
      `Queue: ${url.origin}/admin`,
    ].join('\n');

    await runBackgroundTask(ctx, notifyTelegram(env, alertText));

    return jsonResponse({ ok: true, ...result }, 201);
  } catch {
    return jsonResponse({ error: 'Failed to submit report.' }, 500);
  }
};
