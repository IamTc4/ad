import type { APIRoute } from 'astro';
import { getMediaBlob } from '../../../lib/server/db';

export const GET: APIRoute = async ({ locals, params }) => {
  const db = locals.runtime?.env?.DB;
  const mediaId = params.id;

  if (!db || !mediaId || !/^med-[a-z0-9-]+$/i.test(mediaId)) {
    return new Response('Not found', { status: 404 });
  }

  try {
    const media = await getMediaBlob(db, mediaId);
    if (!media) {
      return new Response('Not found', { status: 404 });
    }

    return new Response(media.bytes.slice().buffer, {
      status: 200,
      headers: {
        'Content-Type': media.contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'",
      },
    });
  } catch {
    return new Response('Media unavailable', { status: 500 });
  }
};
