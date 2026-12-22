import type { APIRoute } from 'astro';
import { cities } from '../data/animals';
import { blogArticles } from '../data/blog';
import { guides } from '../data/guides';
import { listPublicAnimals } from '../lib/server/db';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export const GET: APIRoute = async ({ locals, site }) => {
  const origin = site?.toString().replace(/\/$/, '') || 'https://apnadost.pages.dev';
  const publicAnimals = await listPublicAnimals(locals.runtime?.env);

  const staticUrls = [
    `${origin}/`,
    `${origin}/hi`,
    `${origin}/adopt`,
    `${origin}/events`,
    `${origin}/stories`,
    `${origin}/readiness`,
    `${origin}/post`,
    `${origin}/sos`,
    `${origin}/guides`,
    `${origin}/blog`,
    `${origin}/terms`,
    `${origin}/privacy`,
    `${origin}/grievance`,
    ...cities.flatMap((city) => [`${origin}/adopt/dogs/${city.slug}`, `${origin}/adopt/cats/${city.slug}`]),
    ...guides.map((guide) => `${origin}/guides/${guide.slug}`),
    ...blogArticles.map((post) => `${origin}/blog/${post.slug}`),
  ];

  const animalEntries = publicAnimals.map((animal) => {
    const photos = animal.gallery && animal.gallery.length > 0
      ? animal.gallery
      : [{ url: animal.image, alt: animal.imageAlt, caption: `${animal.name} in ${animal.area}, ${animal.city}` }];

    const imageNodes = photos
      .filter((photo) => !photo.url.startsWith('data:'))
      .map((photo) => {
        const imgLoc = photo.url.startsWith('http') ? photo.url : `${origin}${photo.url}`;
        return `    <image:image>
      <image:loc>${escapeXml(imgLoc)}</image:loc>
      <image:title>${escapeXml(`${animal.name} (${animal.area}, ${animal.city})`)}</image:title>
      <image:caption>${escapeXml(photo.caption || photo.alt)}</image:caption>
    </image:image>`;
      })
      .join('\n');

    return `  <url>
    <loc>${escapeXml(`${origin}/animal/${animal.slug}`)}</loc>
${imageNodes}
  </url>`;
  });

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${staticUrls.map((u) => `  <url><loc>${escapeXml(u)}</loc></url>`).join('\n')}
${animalEntries.join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600',
    },
  });
};
