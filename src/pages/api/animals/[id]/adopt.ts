import type { APIRoute } from 'astro';
import { saveAdoptionConfirmationDb } from '../../../../lib/server/db';
import { jsonResponse, notifyTelegram, readJsonBodyLimited, runBackgroundTask } from '../../../../lib/server/security';
import { PRE_ADOPTION_CHECKLIST } from '../../../../utils/clientTools';

interface AdoptPayload {
  animalSlug?: string;
  adopterName?: string;
  adopterCity?: string;
  signatureText?: string;
  experienceNote?: string;
  checklistIds?: string[];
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

  let body: AdoptPayload;
  try {
    body = await readJsonBodyLimited<AdoptPayload>(request, 16_000);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Invalid payload.' }, 400);
  }

  const requiredIds = PRE_ADOPTION_CHECKLIST.map((item) => item.id);
  const checkedSet = new Set(Array.isArray(body.checklistIds) ? body.checklistIds : []);
  const allChecked = requiredIds.every((id) => checkedSet.has(id));

  if (!allChecked) {
    return jsonResponse(
      { error: 'All mandatory pre-adoption vaccination, quarantine, and zero-fee steps must be checked.' },
      400,
    );
  }
  if (!body.adopterName?.trim() || !body.signatureText?.trim()) {
    return jsonResponse({ error: 'Adopter name and digital signature are required.' }, 400);
  }

  try {
    const record = await saveAdoptionConfirmationDb(db, {
      animalId,
      animalSlug: body.animalSlug || '',
      adopterName: body.adopterName,
      adopterCity: body.adopterCity || '',
      signatureText: body.signatureText,
      checklistIds: Array.from(checkedSet),
      experienceNote: body.experienceNote || '',
    });

    const alertText = `Adoption Confirmed (₹0 Fee)\nAnimal: ${record.animalName}\nAdopter: ${record.adopterName} (${record.adopterCity})\nPage: ${url.origin}/animal/${record.animalSlug}`;
    await runBackgroundTask(ctx, notifyTelegram(env, alertText));

    return jsonResponse({ ok: true, record }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Could not save adoption confirmation.';
    const status = msg.includes('already been confirmed') ? 409 : 400;
    return jsonResponse({ error: msg }, status);
  }
};
