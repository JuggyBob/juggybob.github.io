// Shared media helpers for announcements: gallery entries are either
// local WebP images or YouTube embeds (stored as a bare video ID —
// the thumbnail and player come from YouTube at view time, so the
// repo never carries video files).

export interface GalleryEntryLike {
  src?: string;
  youtubeId?: string;
  title?: string;
}

export const ytThumb = (videoId: string) =>
  `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

export const ytWatchUrl = (videoId: string) =>
  `https://www.youtube.com/watch?v=${videoId}`;

/** Card/OG image for a post: cover image, else first gallery image,
 *  else the first video's thumbnail, else the site-wide og card. */
export const cardImageFor = (data: {
  heroImage?: string;
  images?: GalleryEntryLike[];
}): string => {
  if (data.heroImage) return data.heroImage;
  const firstImage = data.images?.find((im) => im.src);
  if (firstImage?.src) return firstImage.src;
  const firstVideo = data.images?.find((im) => im.youtubeId);
  if (firstVideo?.youtubeId) return ytThumb(firstVideo.youtubeId);
  return '/img/og-card.png';
};
