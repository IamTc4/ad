import type { APIRoute } from 'astro';
import { deleteAnimalWithMediaDb } from '../../../../lib/server/db';
import { isAuthorizedAdmin, jsonResponse, readJsonBodyLimited } from '../../../../lib/server/security';

const ALLOWED_STATUSES = new Set(['pending', 'approved', 'in_foster', 'reserved', 'adopted', 'flagged', 'rejected']);

export const PATCH: APIRoute = async ({ locals, params, request }) => {
  const env = locals.runtime?.env;
  if (!(await isAuthorizedAdmin(request, env))) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const db = env?.DB;
  const animalId = params.id;
  if (!db || !animalId) {
    return jsonResponse({ error: 'Missing database or animal ID.' }, 400);
  }

  let body: { status?: string };
  try {
    body = await readJsonBodyLimited<{ status?: string }>(request, 4_000);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Invalid payload.' }, 400);
  }

  if (!body.status || !ALLOWED_STATUSES.has(body.status)) {
    return jsonResponse({ error: 'Invalid status value.' }, 400);
  }

  try {
    const result = await db
      .prepare(`UPDATE animals SET status = ?, report_count = CASE WHEN ? = 'approved' THEN 0 ELSE report_count END WHERE id = ?`)
      .bind(body.status, body.status, animalId)
      .run();
    if (!result.meta?.changes) {
      return jsonResponse({ error: 'Listing not found.' }, 404);
    }
    return jsonResponse({ ok: true, id: animalId, status: body.status }, 200);
  } catch {
    return jsonResponse({ error: 'Failed to update status.' }, 500);
  }
};

export const DELETE: APIRoute = async ({ locals, params, request }) => {
  const env = locals.runtime?.env;
  if (!(await isAuthorizedAdmin(request, env))) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const db = env?.DB;
  const animalId = params.id;
  if (!db || !animalId) {
    return jsonResponse({ error: 'Missing database or animal ID.' }, 400);
  }

  try {
    const deleted = await deleteAnimalWithMediaDb(db, animalId);
    if (!deleted) {
      return jsonResponse({ error: 'Listing not found.' }, 404);
    }
    return jsonResponse({ ok: true, deletedId: animalId }, 200);
  } catch {
    return jsonResponse({ error: 'Failed to delete listing.' }, 500);
  }
};
