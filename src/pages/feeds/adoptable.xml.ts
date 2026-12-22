import type { APIRoute } from 'astro';
import { listPublicAnimals } from '../../lib/server/db';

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
  const allAnimals = await listPublicAnimals(locals.runtime?.env);
  const active = allAnimals.filter((a) => a.listingType === 'adoption_ready' && a.status !== 'adopted');

  const items = active
    .map((a) => {
      const link = `${origin}/animal/${a.slug}`;
      const imgUrl = a.image.startsWith('http') ? a.image : `${origin}${a.image}`;
      return `  <item>
    <title>${escapeXml(`Adopt ${a.name} (${a.ageLabel} ${a.coat}) in ${a.area}, ${a.city}`)}</title>
    <link>${escapeXml(link)}</link>
    <guid isPermaLink="true">${escapeXml(link)}</guid>
    <pubDate>${new Date(a.createdAt).toUTCString()}</pubDate>
    <description>${escapeXml(`${a.story} Posted via ${a.ngoName}. Zero adoption fee.`)}</description>
    <enclosure url="${escapeXml(imgUrl)}" type="image/jpeg" />
  </item>`;
    })
    .join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Apna Dost — Adopt Indian Stray Dogs &amp; Cats</title>
  <link>${escapeXml(origin)}</link>
  <atom:link href="${escapeXml(`${origin}/feeds/adoptable.xml`)}" rel="self" type="application/rss+xml" />
  <description>Zero-fee, community-posted Indian Pariah dogs (Indies) and street cats ready for adoption across India.</description>
  <language>en-in</language>
${items}
</channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
    },
  });
};
