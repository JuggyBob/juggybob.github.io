import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Announcements / journal posts. One Markdown file per post in
// src/content/announcements/. Frontmatter drives the listing, the
// article page, Open Graph tags and the BlogPosting JSON-LD.
// The desktop writer app (planned) generates these files — until
// then, copy an existing post and edit it.
const announcements = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/announcements' }),
  schema: z.object({
    // Main blog title (also the article <h1> and social card title).
    title: z.string(),
    // Quick Description: shown on the journal index, used as the
    // meta description and the X post text. HARD LIMIT 280 chars
    // (an X post must stay under 280 weighted characters).
    description: z.string().min(1).max(280),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    // Site-relative path, e.g. "/img/announcements/my-post.png" (1200x630).
    // Shown at the top of the article. Falls back to the site-wide
    // og-card.png when omitted.
    heroImage: z.string().optional(),
    heroAlt: z.string().optional(),
    // Extra gallery entries for the strip under the hero. The reader
    // swaps which single entry sits on top (arrows or thumbnails).
    // The heroImage, when set, is always the first gallery entry.
    // An entry is either an image (`src`) or a YouTube video
    // (`youtubeId` — an 11-char video ID; nothing is stored in the
    // repo, the player/thumbnail load from YouTube at view time).
    images: z
      .array(
        z
          .object({
            src: z.string().optional(),
            youtubeId: z
              .string()
              .regex(/^[A-Za-z0-9_-]{11}$/, 'youtubeId must be an 11-character YouTube video ID')
              .optional(),
            // Display title for a video entry (facade overlay + aria).
            title: z.string().optional(),
            alt: z.string().default(''),
            caption: z.string().optional(),
          })
          .refine((d) => Boolean(d.src) !== Boolean(d.youtubeId), {
            message: 'Each gallery entry needs exactly one of src (image) or youtubeId (video).',
          })
      )
      .default([]),
    draft: z.boolean().default(false),
  }).refine(
    (data) => {
      // The X post text is: Quick Description + space + hashtags joined
      // by single spaces. The TOTAL must fit 280 characters.
      const tagsText = data.tags.map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ');
      const total = data.description.length + (tagsText ? 1 + tagsText.length : 0);
      return total <= 280;
    },
    {
      message:
        'Quick Description plus hashtags (with single spaces between them) must fit an X post: <= 280 characters total.',
      path: ['description'],
    }
  ),
});

export const collections = { announcements };
