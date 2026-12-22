import type { APIRoute } from 'astro';
import { createAnimalListing, listPublicAnimals } from '../../../lib/server/db';
import {
  findBlockedSaleTerm,
  isSafeExternalVideoUrl,
  jsonResponse,
  notifyTelegram,
  readJsonBodyLimited,
  runBackgroundTask,
  verifyTurnstile,
} from '../../../lib/server/security';
import type { AnimalSex, ListingType, Species } from '../../../data/animals';

export const GET: APIRoute = async ({ locals, url }) => {
  const env = locals.runtime?.env;
  const animals = await listPublicAnimals(env);

  const city = url.searchParams.get('city');
  const species = url.searchParams.get('species');
  const filtered = animals.filter((a) => {
    if (city && city !== 'all' && a.citySlug !== city) return false;
    if (species && species !== 'all' && a.species !== species) return false;
    return true;
  });

  return jsonResponse(
    { count: filtered.length, animals: filtered },
    200,
    { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  );
};

interface PostAnimalPayload {
  name?: string;
  species?: Species;
  listingType?: ListingType;
  sex?: AnimalSex;
  ageMonths?: number;
  citySlug?: string;
  area?: string;
  latPublic?: number;
  lngPublic?: number;
  vaccinated?: boolean;
  sterilised?: boolean;
  goodWithKids?: boolean;
  fosterTrialOk?: boolean;
  roadBorn?: boolean;
  story?: string;
  promptQuestion?: string;
  promptAnswer?: string;
  videoUrl?: string;
  turnstileToken?: string;
  dpdpConsent?: boolean;
  photos?: {
    dataUrl: string;
    caption?: string;
    width?: number;
    height?: number;
  }[];
}

export const POST: APIRoute = async ({ locals, request, url }) => {
  const env = locals.runtime?.env;
  const ctx = locals.runtime?.ctx;
  const db = env?.DB;

  if (!db) {
    return jsonResponse(
      { error: 'Database binding (DB) is not connected on this preview yet.' },
      503,
    );
  }

  let body: PostAnimalPayload;
  try {
    // 2.6 MB max payload accommodates up to 5 compressed WebP photos (~150 KB each -> ~200 KB base64)
    body = await readJsonBodyLimited<PostAnimalPayload>(request, 2_600_000);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Invalid request payload.' }, 400);
  }

  if (!body.dpdpConsent) {
    return jsonResponse({ error: 'Please confirm the DPDP & zero-sale consent checkbox.' }, 400);
  }

  const remoteIp = request.headers.get('CF-Connecting-IP');
  const turnstileResult = await verifyTurnstile(body.turnstileToken, remoteIp, env);
  if (!turnstileResult.ok) {
    return jsonResponse({ error: turnstileResult.error || 'Spam verification failed.' }, 403);
  }

  const combinedText = `${body.name || ''} ${body.area || ''} ${body.story || ''} ${body.promptAnswer || ''}`;
  const blockedTerm = findBlockedSaleTerm(combinedText);
  if (blockedTerm) {
    return jsonResponse(
      {
        error: `Blocked commercial term "${blockedTerm}" detected. Apna Dost allows strictly zero-fee adoption & rescue posts only.`,
      },
      400,
    );
  }

  const videoUrl = body.videoUrl?.trim() || '';
  if (videoUrl && !isSafeExternalVideoUrl(videoUrl)) {
    return jsonResponse({ error: 'External video URL must start with https://.' }, 400);
  }

  const species: Species = body.species === 'cat' ? 'cat' : 'dog';
  const listingType: ListingType =
    body.listingType === 'needs_rescue' || body.listingType === 'community'
      ? body.listingType
      : 'adoption_ready';
  const sex: AnimalSex = body.sex === 'female' ? 'female' : 'male';
  const lat = Number(body.latPublic);
  const lng = Number(body.lngPublic);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return jsonResponse({ error: 'Invalid location coordinates.' }, 400);
  }

  const autoPublish = env?.AUTO_PUBLISH === 'true';

  try {
    const animal = await createAnimalListing(db, {
      name: body.name || '',
      species,
      listingType,
      sex,
      ageMonths: Number(body.ageMonths) || 6,
      citySlug: body.citySlug || 'pune',
      area: body.area || '',
      latPublic: lat,
      lngPublic: lng,
      vaccinated: Boolean(body.vaccinated),
      sterilised: Boolean(body.sterilised),
      goodWithKids: body.goodWithKids !== false,
      fosterTrialOk: Boolean(body.fosterTrialOk),
      roadBorn: Boolean(body.roadBorn),
      story: body.story || '',
      promptQuestion: body.promptQuestion,
      promptAnswer: body.promptAnswer,
      videoUrl: videoUrl || undefined,
      photos: Array.isArray(body.photos) ? body.photos : [],
      autoPublish,
    });

    const pageUrl = `${url.origin}/animal/${animal.slug}`;
    const alertText = [
      autoPublish ? 'New Community Listing Published' : 'New Listing Pending Moderation',
      `Name: ${animal.name} (${animal.species})`,
      `Location: ${animal.area}, ${animal.city}`,
      `Type: ${animal.listingType}`,
      autoPublish ? `Page: ${pageUrl}` : `Review: ${url.origin}/admin`,
    ].join('\n');

    await runBackgroundTask(ctx, notifyTelegram(env, alertText));

    return jsonResponse({ ok: true, status: animal.status, animal }, 201);
  } catch (err) {
    console.error('createAnimalListing failed', err);
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to save listing.' },
      500,
    );
  }
};
