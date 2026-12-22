import type { APIRoute } from 'astro';
import { saveAdoptionRequestDb } from '../../lib/server/db';
import {
  findBlockedSaleTerm,
  isValidEmail,
  jsonResponse,
  notifyTelegram,
  readJsonBodyLimited,
  runBackgroundTask,
  verifyTurnstile,
} from '../../lib/server/security';

interface RequestPayload {
  animalId?: string;
  animalName?: string;
  adopterName?: string;
  adopterEmail?: string;
  adopterCity?: string;
  homeType?: string;
  promptHook?: string;
  note?: string;
  pledgeOk?: boolean;
  dpdpOk?: boolean;
  turnstileToken?: string;
}

export const POST: APIRoute = async ({ locals, request }) => {
  const env = locals.runtime?.env;
  const ctx = locals.runtime?.ctx;
  const db = env?.DB;

  if (!db) {
    return jsonResponse({ error: 'Database binding (DB) is not connected.' }, 503);
  }

  let body: RequestPayload;
  try {
    body = await readJsonBodyLimited<RequestPayload>(request, 12_000);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Invalid request payload.' }, 400);
  }

  if (!body.pledgeOk || !body.dpdpOk) {
    return jsonResponse({ error: 'Please confirm both pledge and DPDP checkboxes.' }, 400);
  }

  const adopterName = body.adopterName?.trim() || '';
  const adopterEmail = body.adopterEmail?.trim() || '';
  if (!body.animalId || !adopterName || !isValidEmail(adopterEmail)) {
    return jsonResponse({ error: 'Valid name, email, and animal selection are required.' }, 400);
  }

  const blocked = findBlockedSaleTerm(`${adopterName} ${body.note || ''}`);
  if (blocked) {
    return jsonResponse({ error: `Blocked commercial term "${blocked}" detected.` }, 400);
  }

  const remoteIp = request.headers.get('CF-Connecting-IP');
  const turnstileResult = await verifyTurnstile(body.turnstileToken, remoteIp, env);
  if (!turnstileResult.ok) {
    return jsonResponse({ error: turnstileResult.error || 'Verification failed.' }, 403);
  }

  try {
    const saved = await saveAdoptionRequestDb(db, {
      animalId: body.animalId,
      animalName: body.animalName || 'Buddy',
      adopterName,
      adopterEmail,
      adopterCity: body.adopterCity?.trim() || '',
      homeType: body.homeType || 'apartment_owned',
      promptHook: body.promptHook,
      note: body.note,
    });

    await runBackgroundTask(
      ctx,
      notifyTelegram(
        env,
        `New Adoption Enquiry\nAnimal: ${body.animalName || body.animalId}\nFrom: ${adopterName} (${body.homeType || 'apartment'})`,
      ),
    );

    return jsonResponse({ ok: true, id: saved.id }, 201);
  } catch {
    return jsonResponse({ error: 'Could not save adoption enquiry.' }, 500);
  }
};
