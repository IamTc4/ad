import type { APIRoute } from 'astro';
import { listPublicAnimals } from '../../lib/server/db';

export const GET: APIRoute = async ({ locals, site }) => {
  const origin = site?.toString().replace(/\/$/, '') || 'https://apnadost.pages.dev';
  const allAnimals = await listPublicAnimals(locals.runtime?.env);
  const publicList = allAnimals
    .filter((a) => a.listingType === 'adoption_ready' && a.status !== 'adopted')
    .map((a) => ({
      id: a.id,
      name: a.name,
      species: a.species,
      age: a.ageLabel,
      sex: a.sex,
      city: a.city,
      area: a.area,
      vaccinated: a.vaccinated,
      sterilised: a.sterilised,
      fosterTrialOk: a.fosterTrialOk,
      postedBy: a.ngoName,
      coordinates: { lat: a.latPublic, lng: a.lngPublic },
      url: `${origin}/animal/${a.slug}`,
      updatedAt: a.createdAt,
    }));

  return new Response(
    JSON.stringify(
      {
        platform: 'Apna Dost',
        license: 'Public adoption discovery feed (non-commercial)',
        locationAccuracy: 'Poster-shared location coordinates',
        count: publicList.length,
        animals: publicList,
      },
      null,
      2,
    ),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
      },
    },
  );
};
