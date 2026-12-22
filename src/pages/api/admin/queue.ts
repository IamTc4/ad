import type { APIRoute } from 'astro';
import { fetchAdminQueueDb } from '../../../lib/server/db';
import { isAuthorizedAdmin, jsonResponse } from '../../../lib/server/security';

export const GET: APIRoute = async ({ locals, request }) => {
  const env = locals.runtime?.env;
  if (!env?.ADMIN_TOKEN?.trim()) {
    return jsonResponse({ configured: false, authorized: false }, 200);
  }

  const authorized = await isAuthorizedAdmin(request, env);
  if (!authorized) {
    return jsonResponse({ configured: true, authorized: false }, 401);
  }

  const db = env.DB;
  if (!db) {
    return jsonResponse({ error: 'Database binding (DB) is not connected.' }, 503);
  }

  try {
    const queue = await fetchAdminQueueDb(db);
    return jsonResponse({ configured: true, authorized: true, ...queue }, 200);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to load queue.' },
      500,
    );
  }
};
