import {
  cities,
  seedAnimals,
  type AnimalGalleryPhoto,
  type AnimalRecord,
  type AnimalSex,
  type AnimalSize,
  type AnimalStatus,
  type HingePrompt,
  type ListingType,
  type Species,
} from '../../data/animals';
import type { WorkerRuntimeEnv } from '../../env';
import type { AdoptedConfirmationRecord } from '../../utils/clientTools';

interface D1AnimalRow {
  id: string;
  slug: string;
  name: string;
  species: Species;
  listing_type: ListingType;
  status: AnimalStatus | 'flagged' | 'rejected';
  sex: AnimalSex;
  age_months: number;
  size: AnimalSize;
  coat: string;
  city: string;
  city_slug: string;
  city_hi: string;
  area: string;
  area_slug: string;
  state: string;
  lat_public: number;
  lng_public: number;
  vaccinated: number;
  sterilised: number;
  house_trained: number;
  good_with_kids: number;
  good_with_pets: number;
  foster_trial_ok: number;
  road_born: number;
  ngo_name: string;
  whatsapp_phone: string;
  image: string;
  image_alt: string;
  gallery_json: string;
  video_url: string | null;
  story: string;
  story_hi: string;
  prompts_json: string;
  adopted_note: string | null;
  report_count: number;
  created_at: string;
}

interface D1ConfirmationRow {
  id: string;
  animal_id: string;
  animal_slug: string;
  animal_name: string;
  species: 'dog' | 'cat';
  area: string;
  city: string;
  image: string;
  image_alt: string;
  adopter_name: string;
  adopter_city: string;
  signature_text: string;
  experience_note: string;
  signed_at: string;
}

export interface AdminQueuePayload {
  pendingAnimals: (AnimalRecord & { reportCount: number })[];
  flaggedAnimals: (AnimalRecord & { reportCount: number })[];
  allDbAnimals: (AnimalRecord & { reportCount: number })[];
  requests: {
    id: string;
    animalId: string;
    animalName: string;
    adopterName: string;
    adopterEmail: string;
    adopterCity: string;
    homeType: string;
    promptHook: string | null;
    note: string | null;
    createdAt: string;
  }[];
  reports: {
    id: string;
    animalId: string;
    reason: string;
    details: string | null;
    createdAt: string;
  }[];
  confirmations: AdoptedConfirmationRecord[];
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatAgeLabel(months: number): { en: string; hi: string } {
  if (months < 12) {
    return { en: `${months} months`, hi: `${months} महीने` };
  }
  const yrs = (months / 12).toFixed(1).replace(/\.0$/, '');
  return { en: `${yrs} yrs`, hi: `${yrs} साल` };
}

function rowToAnimal(row: D1AnimalRow): AnimalRecord & { reportCount: number } {
  const age = formatAgeLabel(row.age_months);
  const status: AnimalStatus =
    row.status === 'flagged' || row.status === 'rejected' ? 'pending' : row.status;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    species: row.species,
    listingType: row.listing_type,
    status,
    sex: row.sex,
    ageMonths: row.age_months,
    ageLabel: age.en,
    ageLabelHi: age.hi,
    size: row.size,
    coat: row.coat,
    city: row.city,
    citySlug: row.city_slug,
    cityHi: row.city_hi,
    area: row.area,
    areaSlug: row.area_slug,
    state: row.state,
    latPublic: row.lat_public,
    lngPublic: row.lng_public,
    vaccinated: Boolean(row.vaccinated),
    sterilised: Boolean(row.sterilised),
    houseTrained: Boolean(row.house_trained),
    goodWithKids: Boolean(row.good_with_kids),
    goodWithPets: Boolean(row.good_with_pets),
    fosterTrialOk: Boolean(row.foster_trial_ok),
    roadBorn: Boolean(row.road_born),
    ngoName: row.ngo_name,
    whatsappPhone: row.whatsapp_phone,
    image: row.image,
    imageAlt: row.image_alt,
    gallery: safeJsonParse<AnimalGalleryPhoto[]>(row.gallery_json, []),
    videoUrl: row.video_url || undefined,
    story: row.story,
    storyHi: row.story_hi,
    prompts: safeJsonParse<HingePrompt[]>(row.prompts_json, []),
    adoptedNote: row.adopted_note || undefined,
    createdAt: row.created_at,
    reportCount: row.report_count ?? 0,
  };
}

function rowToConfirmation(row: D1ConfirmationRow): AdoptedConfirmationRecord {
  return {
    animalId: row.animal_id,
    animalSlug: row.animal_slug,
    animalName: row.animal_name,
    species: row.species,
    area: row.area,
    city: row.city,
    image: row.image,
    imageAlt: row.image_alt,
    adopterName: row.adopter_name,
    adopterCity: row.adopter_city,
    signatureText: row.signature_text,
    experienceNote: row.experience_note,
    signedAt: row.signed_at,
  };
}

/** Lists all publicly visible animals (D1 rows + demo seeds with any DB adoption confirmations overlaid). */
export async function listPublicAnimals(env?: WorkerRuntimeEnv): Promise<AnimalRecord[]> {
  const db = env?.DB;
  if (!db) return seedAnimals;

  try {
    const [animalsRes, confRes] = await Promise.all([
      db
        .prepare(
          `SELECT * FROM animals
           WHERE status IN ('approved', 'in_foster', 'reserved', 'adopted')
           ORDER BY created_at DESC
           LIMIT 250`,
        )
        .all<D1AnimalRow>(),
      db
        .prepare(`SELECT * FROM adoption_confirmations ORDER BY signed_at DESC LIMIT 200`)
        .all<D1ConfirmationRow>(),
    ]);

    const confByAnimal = new Map<string, AdoptedConfirmationRecord>();
    for (const c of confRes.results ?? []) {
      if (!confByAnimal.has(c.animal_id)) {
        confByAnimal.set(c.animal_id, rowToConfirmation(c));
      }
    }

    const dbAnimals = (animalsRes.results ?? []).map(rowToAnimal);
    const dbIds = new Set(dbAnimals.map((a) => a.id));

    const overlaidSeeds = seedAnimals
      .filter((s) => !dbIds.has(s.id))
      .map((s) => {
        const conf = confByAnimal.get(s.id);
        if (!conf) return s;
        return {
          ...s,
          status: 'adopted' as const,
          adoptedNote: `${conf.experienceNote} (Adopted by ${conf.adopterName}, ${conf.adopterCity})`,
        };
      });

    return [...dbAnimals, ...overlaidSeeds];
  } catch {
    return seedAnimals;
  }
}

export async function getPublicAnimalBySlug(
  slug: string,
  env?: WorkerRuntimeEnv,
): Promise<{ animal: AnimalRecord | null; confirmation: AdoptedConfirmationRecord | null }> {
  const db = env?.DB;
  if (db) {
    try {
      const row = await db
        .prepare(
          `SELECT * FROM animals
           WHERE slug = ? AND status IN ('approved', 'in_foster', 'reserved', 'adopted')
           LIMIT 1`,
        )
        .bind(slug)
        .first<D1AnimalRow>();

      if (row) {
        const confRow = await db
          .prepare(`SELECT * FROM adoption_confirmations WHERE animal_id = ? ORDER BY signed_at DESC LIMIT 1`)
          .bind(row.id)
          .first<D1ConfirmationRow>();
        return {
          animal: rowToAnimal(row),
          confirmation: confRow ? rowToConfirmation(confRow) : null,
        };
      }
    } catch {
      // Fallback to seed animals if D1 schema is not initialized yet
    }
  }

  const seed = seedAnimals.find((a) => a.slug === slug) ?? null;
  if (!seed) return { animal: null, confirmation: null };

  if (db) {
    try {
      const confRow = await db
        .prepare(`SELECT * FROM adoption_confirmations WHERE animal_id = ? ORDER BY signed_at DESC LIMIT 1`)
        .bind(seed.id)
        .first<D1ConfirmationRow>();
      if (confRow) {
        const conf = rowToConfirmation(confRow);
        return {
          animal: {
            ...seed,
            status: 'adopted',
            adoptedNote: `${conf.experienceNote} (Adopted by ${conf.adopterName}, ${conf.adopterCity})`,
          },
          confirmation: conf,
        };
      }
    } catch {
      // Ignore
    }
  }

  return { animal: seed, confirmation: null };
}

export async function listAdoptedConfirmations(env?: WorkerRuntimeEnv): Promise<AdoptedConfirmationRecord[]> {
  const db = env?.DB;
  if (!db) return [];
  try {
    const res = await db
      .prepare(`SELECT * FROM adoption_confirmations ORDER BY signed_at DESC LIMIT 100`)
      .all<D1ConfirmationRow>();
    return (res.results ?? []).map(rowToConfirmation);
  } catch {
    return [];
  }
}

export interface CreateAnimalInput {
  name: string;
  species: Species;
  listingType: ListingType;
  sex: AnimalSex;
  ageMonths: number;
  citySlug: string;
  area: string;
  latPublic: number;
  lngPublic: number;
  vaccinated: boolean;
  sterilised: boolean;
  goodWithKids: boolean;
  fosterTrialOk: boolean;
  roadBorn: boolean;
  story: string;
  promptQuestion?: string;
  promptAnswer?: string;
  videoUrl?: string;
  photos: {
    dataUrl: string;
    caption?: string;
    width?: number;
    height?: number;
  }[];
  autoPublish: boolean;
}

const MAX_PHOTO_BYTES = 450 * 1024;

function decodeDataUrl(dataUrl: string): { contentType: string; base64: string; bytes: Uint8Array } | null {
  const match = dataUrl.match(/^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const contentType = match[1];
  const base64 = match[2];
  const binaryStr = atob(base64);
  if (binaryStr.length > MAX_PHOTO_BYTES) return null;
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return { contentType, base64, bytes };
}

export async function createAnimalListing(
  db: D1Database,
  input: CreateAnimalInput,
): Promise<AnimalRecord> {
  const cityObj = cities.find((c) => c.slug === input.citySlug) ?? cities[0];
  const cleanName = input.name.trim().slice(0, 48) || `Buddy ${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
  const cleanArea = input.area.trim().slice(0, 80) || cityObj.name;
  const areaSlug = cleanArea
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || cityObj.slug;
  const slugBase = `${cleanName}-${areaSlug}-${cityObj.slug}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const shortId = crypto.randomUUID().slice(0, 6);
  const animalId = `anm-${crypto.randomUUID()}`;
  const slug = `${slugBase}-${shortId}`;
  const nowIso = new Date().toISOString();

  const gallery: AnimalGalleryPhoto[] = [];
  const batchStmts: D1PreparedStatement[] = [];

  for (let i = 0; i < input.photos.slice(0, 5).length; i++) {
    const p = input.photos[i];
    const decoded = decodeDataUrl(p.dataUrl);
    if (!decoded) {
      throw new Error(`Photo ${i + 1} is invalid or exceeds 450 KB compressed WebP limit.`);
    }
    const mediaId = `med-${crypto.randomUUID()}`;
    batchStmts.push(
      db
        .prepare(
          `INSERT INTO media_blobs (id, content_type, data_base64, size_bytes, created_at)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .bind(mediaId, decoded.contentType, decoded.base64, decoded.bytes.byteLength, nowIso),
    );

    gallery.push({
      url: `/api/media/${mediaId}`,
      width: p.width || 720,
      height: p.height || 960,
      alt: `${input.species === 'cat' ? 'Indian cat' : 'Indian Indie dog'} ${cleanName} photo ${i + 1} in ${cleanArea}, ${cityObj.name}`,
      caption: p.caption?.trim().slice(0, 140) || `${cleanName} in ${cleanArea}, ${cityObj.name}`,
    });
  }

  if (gallery.length === 0) {
    const fallbackImg = input.species === 'cat' ? '/images/animals/chai.jpg' : '/images/animals/bruno.jpg';
    gallery.push({
      url: fallbackImg,
      width: 720,
      height: 960,
      alt: `${input.species === 'cat' ? 'Indian cat' : 'Indian Indie dog'} ${cleanName} in ${cleanArea}, ${cityObj.name}`,
      caption: `${cleanName} in ${cleanArea}, ${cityObj.name}`,
    });
  }

  const prompts: HingePrompt[] =
    input.promptAnswer && input.promptAnswer.trim()
      ? [
          {
            id: 'community_prompt',
            question: input.promptQuestion?.trim() || 'My ideal Sunday is',
            questionHi: 'खास बात',
            answer: input.promptAnswer.trim().slice(0, 240),
            answerHi: input.promptAnswer.trim().slice(0, 240),
          },
        ]
      : [];

  const ageMonths = Math.max(1, Math.min(240, Math.round(input.ageMonths || 6)));
  const size: AnimalSize = input.species === 'cat' ? 'small' : ageMonths < 6 ? 'small' : 'medium';
  const coat = input.species === 'cat' ? 'Indian domestic shorthair' : 'Indian Pariah (Indie)';
  const status: AnimalStatus = input.autoPublish ? 'approved' : 'pending';
  const cleanStory =
    input.story.trim().slice(0, 900) ||
    `${cleanName} was spotted near ${cleanArea}, ${cityObj.name} and shared on the community board.`;
  const storyHi = `${cleanName} को ${cleanArea}, ${cityObj.name} में देखा गया और कम्युनिटी बोर्ड पर साझा किया गया है।`;

  batchStmts.push(
    db
      .prepare(
        `INSERT INTO animals (
          id, slug, name, species, listing_type, status, sex, age_months, size, coat,
          city, city_slug, city_hi, area, area_slug, state, lat_public, lng_public,
          vaccinated, sterilised, house_trained, good_with_kids, good_with_pets,
          foster_trial_ok, road_born, ngo_name, whatsapp_phone, image, image_alt,
          gallery_json, video_url, story, story_hi, prompts_json, adopted_note, report_count, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 1, ?, ?, 'Community Finder Post', '', ?, ?, ?, ?, ?, ?, ?, NULL, 0, ?)`,
      )
      .bind(
        animalId,
        slug,
        cleanName,
        input.species,
        input.listingType,
        status,
        input.sex,
        ageMonths,
        size,
        coat,
        cityObj.name,
        cityObj.slug,
        cityObj.nameHi,
        cleanArea,
        areaSlug,
        cityObj.state,
        input.latPublic,
        input.lngPublic,
        input.vaccinated ? 1 : 0,
        input.sterilised ? 1 : 0,
        input.goodWithKids ? 1 : 0,
        input.fosterTrialOk ? 1 : 0,
        input.roadBorn ? 1 : 0,
        gallery[0].url,
        gallery[0].alt,
        JSON.stringify(gallery),
        input.videoUrl || null,
        cleanStory,
        storyHi,
        JSON.stringify(prompts),
        nowIso,
      ),
  );

  await db.batch(batchStmts);

  const age = formatAgeLabel(ageMonths);
  return {
    id: animalId,
    slug,
    name: cleanName,
    species: input.species,
    listingType: input.listingType,
    status,
    sex: input.sex,
    ageMonths,
    ageLabel: age.en,
    ageLabelHi: age.hi,
    size,
    coat,
    city: cityObj.name,
    citySlug: cityObj.slug,
    cityHi: cityObj.nameHi,
    area: cleanArea,
    areaSlug,
    state: cityObj.state,
    latPublic: input.latPublic,
    lngPublic: input.lngPublic,
    vaccinated: input.vaccinated,
    sterilised: input.sterilised,
    houseTrained: false,
    goodWithKids: input.goodWithKids,
    goodWithPets: true,
    fosterTrialOk: input.fosterTrialOk,
    roadBorn: input.roadBorn,
    ngoName: 'Community Finder Post',
    whatsappPhone: '',
    image: gallery[0].url,
    imageAlt: gallery[0].alt,
    gallery,
    videoUrl: input.videoUrl || undefined,
    story: cleanStory,
    storyHi,
    prompts,
    createdAt: nowIso,
  };
}

export async function getMediaBlob(
  db: D1Database,
  mediaId: string,
): Promise<{ contentType: string; bytes: Uint8Array } | null> {
  const row = await db
    .prepare(`SELECT content_type, data_base64 FROM media_blobs WHERE id = ? LIMIT 1`)
    .bind(mediaId)
    .first<{ content_type: string; data_base64: string }>();

  if (!row) return null;
  try {
    const binaryStr = atob(row.data_base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return { contentType: row.content_type, bytes };
  } catch {
    return null;
  }
}

export async function saveAdoptionConfirmationDb(
  db: D1Database,
  input: {
    animalId: string;
    animalSlug: string;
    adopterName: string;
    adopterCity: string;
    signatureText: string;
    checklistIds: string[];
    experienceNote: string;
  },
): Promise<AdoptedConfirmationRecord> {
  const dbRow = await db
    .prepare(`SELECT * FROM animals WHERE id = ? OR slug = ? LIMIT 1`)
    .bind(input.animalId, input.animalSlug)
    .first<D1AnimalRow>();
  const seed = seedAnimals.find((a) => a.id === input.animalId || a.slug === input.animalSlug);
  const target = dbRow ? rowToAnimal(dbRow) : seed;

  if (!target) {
    throw new Error('Animal listing not found.');
  }

  const existingConf = await db
    .prepare(`SELECT id FROM adoption_confirmations WHERE animal_id = ? LIMIT 1`)
    .bind(target.id)
    .first<{ id: string }>();

  if (dbRow?.status === 'adopted' || existingConf) {
    throw new Error('Adoption has already been confirmed for this animal.');
  }

  const nowIso = new Date().toISOString();
  const cleanName = input.adopterName.trim().slice(0, 80);
  const cleanCity = input.adopterCity.trim().slice(0, 80) || target.city;
  const cleanSig = input.signatureText.trim().slice(0, 80);
  const cleanNote =
    input.experienceNote.trim().slice(0, 600) ||
    `${cleanName} confirmed a ₹0 adoption of ${target.name} and signed the pre-adoption vaccination & quarantine checklist.`;

  const id = `conf-${crypto.randomUUID()}`;
  await db
    .prepare(
      `INSERT INTO adoption_confirmations (
        id, animal_id, animal_slug, animal_name, species, area, city, image, image_alt,
        adopter_name, adopter_city, signature_text, checklist_json, experience_note, signed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      target.id,
      target.slug,
      target.name,
      target.species,
      target.area,
      target.city,
      target.image,
      target.imageAlt,
      cleanName,
      cleanCity,
      cleanSig,
      JSON.stringify(input.checklistIds),
      cleanNote,
      nowIso,
    )
    .run();

  if (dbRow) {
    await db
      .prepare(`UPDATE animals SET status = 'adopted', adopted_note = ? WHERE id = ?`)
      .bind(`${cleanNote} (Adopted by ${cleanName}, ${cleanCity})`, dbRow.id)
      .run();
  }

  return {
    animalId: target.id,
    animalSlug: target.slug,
    animalName: target.name,
    species: target.species,
    area: target.area,
    city: target.city,
    image: target.image,
    imageAlt: target.imageAlt,
    adopterName: cleanName,
    adopterCity: cleanCity,
    signatureText: cleanSig,
    experienceNote: cleanNote,
    signedAt: nowIso,
  };
}

export async function reportAnimalDb(
  db: D1Database,
  animalId: string,
  reason: string,
  details?: string,
): Promise<{ reportCount: number; autoHidden: boolean }> {
  const id = `rep-${crypto.randomUUID()}`;
  const nowIso = new Date().toISOString();
  await db
    .prepare(`INSERT INTO reports (id, animal_id, reason, details, created_at) VALUES (?, ?, ?, ?, ?)`)
    .bind(id, animalId, reason.slice(0, 120), details?.slice(0, 500) || null, nowIso)
    .run();

  const row = await db
    .prepare(`SELECT id, report_count FROM animals WHERE id = ? LIMIT 1`)
    .bind(animalId)
    .first<{ id: string; report_count: number }>();

  if (row) {
    const nextCount = (row.report_count ?? 0) + 1;
    const autoHidden = nextCount >= 3;
    if (autoHidden) {
      await db
        .prepare(`UPDATE animals SET report_count = ?, status = 'flagged' WHERE id = ?`)
        .bind(nextCount, animalId)
        .run();
    } else {
      await db
        .prepare(`UPDATE animals SET report_count = ? WHERE id = ?`)
        .bind(nextCount, animalId)
        .run();
    }
    return { reportCount: nextCount, autoHidden };
  }

  const countRow = await db
    .prepare(`SELECT COUNT(*) AS cnt FROM reports WHERE animal_id = ?`)
    .bind(animalId)
    .first<{ cnt: number }>();
  const cnt = countRow?.cnt ?? 1;
  return { reportCount: cnt, autoHidden: cnt >= 3 };
}

export async function saveAdoptionRequestDb(
  db: D1Database,
  input: {
    animalId: string;
    animalName: string;
    adopterName: string;
    adopterEmail: string;
    adopterCity: string;
    homeType: string;
    promptHook?: string;
    note?: string;
  },
): Promise<{ id: string }> {
  const id = `req-${crypto.randomUUID()}`;
  await db
    .prepare(
      `INSERT INTO adoption_requests (
        id, animal_id, animal_name, adopter_name, adopter_email, adopter_city, home_type, prompt_hook, note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      input.animalId.slice(0, 80),
      input.animalName.slice(0, 80),
      input.adopterName.slice(0, 80),
      input.adopterEmail.slice(0, 120),
      input.adopterCity.slice(0, 80),
      input.homeType.slice(0, 40),
      input.promptHook?.slice(0, 240) || null,
      input.note?.slice(0, 600) || null,
      new Date().toISOString(),
    )
    .run();
  return { id };
}

export async function saveVolunteerPledgeDb(
  db: D1Database,
  input: { name: string; city: string; role: string },
): Promise<{ id: string }> {
  const id = `vol-${crypto.randomUUID()}`;
  await db
    .prepare(`INSERT INTO volunteer_pledges (id, name, city, role, created_at) VALUES (?, ?, ?, ?, ?)`)
    .bind(id, input.name.slice(0, 80), input.city.slice(0, 80), input.role.slice(0, 120), new Date().toISOString())
    .run();
  return { id };
}

export async function deleteAnimalWithMediaDb(db: D1Database, animalId: string): Promise<boolean> {
  const row = await db
    .prepare(`SELECT id, gallery_json FROM animals WHERE id = ? LIMIT 1`)
    .bind(animalId)
    .first<{ id: string; gallery_json: string }>();

  if (!row) return false;

  const gallery = safeJsonParse<AnimalGalleryPhoto[]>(row.gallery_json, []);
  const mediaIds = gallery
    .map((photo) => {
      const match = photo.url.match(/^\/api\/media\/(med-[a-z0-9-]+)$/i);
      return match ? match[1] : null;
    })
    .filter((id): id is string => Boolean(id));

  const statements: D1PreparedStatement[] = [
    ...mediaIds.map((mediaId) => db.prepare(`DELETE FROM media_blobs WHERE id = ?`).bind(mediaId)),
    db.prepare(`DELETE FROM reports WHERE animal_id = ?`).bind(animalId),
    db.prepare(`DELETE FROM animals WHERE id = ?`).bind(animalId),
  ];

  await db.batch(statements);
  return true;
}

export async function fetchAdminQueueDb(db: D1Database): Promise<AdminQueuePayload> {
  const [animalsRes, reqRes, repRes, confRes] = await Promise.all([
    db.prepare(`SELECT * FROM animals ORDER BY created_at DESC LIMIT 200`).all<D1AnimalRow>(),
    db.prepare(`SELECT * FROM adoption_requests ORDER BY created_at DESC LIMIT 100`).all<{
      id: string;
      animal_id: string;
      animal_name: string;
      adopter_name: string;
      adopter_email: string;
      adopter_city: string;
      home_type: string;
      prompt_hook: string | null;
      note: string | null;
      created_at: string;
    }>(),
    db.prepare(`SELECT * FROM reports ORDER BY created_at DESC LIMIT 100`).all<{
      id: string;
      animal_id: string;
      reason: string;
      details: string | null;
      created_at: string;
    }>(),
    db.prepare(`SELECT * FROM adoption_confirmations ORDER BY signed_at DESC LIMIT 100`).all<D1ConfirmationRow>(),
  ]);

  const rows = animalsRes.results ?? [];
  const pendingAnimals = rows.filter((r) => r.status === 'pending').map(rowToAnimal);
  const flaggedAnimals = rows.filter((r) => r.status === 'flagged' || r.report_count > 0).map(rowToAnimal);
  const allDbAnimals = rows.map(rowToAnimal);

  return {
    pendingAnimals,
    flaggedAnimals,
    allDbAnimals,
    requests: (reqRes.results ?? []).map((r) => ({
      id: r.id,
      animalId: r.animal_id,
      animalName: r.animal_name,
      adopterName: r.adopter_name,
      adopterEmail: r.adopter_email,
      adopterCity: r.adopter_city,
      homeType: r.home_type,
      promptHook: r.prompt_hook,
      note: r.note,
      createdAt: r.created_at,
    })),
    reports: (repRes.results ?? []).map((r) => ({
      id: r.id,
      animalId: r.animal_id,
      reason: r.reason,
      details: r.details,
      createdAt: r.created_at,
    })),
    confirmations: (confRes.results ?? []).map(rowToConfirmation),
  };
}
