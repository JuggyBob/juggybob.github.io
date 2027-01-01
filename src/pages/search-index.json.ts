import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { cardImageFor } from '../lib/media';

// Build-time search index for the journal page. The client fetches
// this once and filters locally — no server, no per-keystroke network.
export const GET: APIRoute = async () => {
  const posts = (await getCollection('announcements', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
  const index = posts.map((post) => {
    const words = (post.body ?? '').trim().split(/\s+/).filter(Boolean).length;
    return {
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate.toISOString(),
      updatedDate: post.data.updatedDate?.toISOString() ?? null,
      tags: post.data.tags,
      heroImage: cardImageFor(post.data),
      hasArt: !!(post.data.heroImage || post.data.images?.length),
      url: `/announcements/${post.id}/`,
      reading: `${Math.max(1, Math.round(words / 200))} min read`,
      // Plain-text body excerpt for full-text-ish search (first ~1500 chars).
      bodyText: (post.body ?? '').replace(/[#>*`\-\[\]()]/g, ' ').slice(0, 1500),
    };
  });
  return new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json' },
  });
};
