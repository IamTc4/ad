import type { APIRoute } from 'astro';
import { jsonResponse } from '../../lib/server/security';

export const GET: APIRoute = async ({ locals }) => {
  const db = locals.runtime?.env?.DB;
  if (!db) {
    return jsonResponse(
      { ok: true, db: 'unbound', timestamp: new Date().toISOString() },
      200,
      { 'Cache-Control': 'no-store' },
    );
  }

  try {
    await db.prepare('SELECT 1 AS ok').first();
    return jsonResponse(
      { ok: true, db: 'connected', timestamp: new Date().toISOString() },
      200,
      { 'Cache-Control': 'no-store' },
    );
  } catch {
    return jsonResponse(
      { ok: false, db: 'error', timestamp: new Date().toISOString() },
      503,
      { 'Cache-Control': 'no-store' },
    );
  }
};

