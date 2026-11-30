/**
 * Build-time GitHub star snapshot.
 *
 * The site is static and never ships a token. This module runs only while
 * Astro builds; the browser refreshes the values from the public REST API
 * with its own cache and rate-limit guard. A failed lookup yields `null` so
 * the UI shows an unavailable state instead of a fabricated zero.
 */
import { REPOSITORIES } from './repositories';

export interface StarSnapshot {
  count: number | null;
  repo: string;
}

async function fetchStars(repo: string): Promise<StarSnapshot> {
  const token = process.env.GITHUB_TOKEN;
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'juggybob-portfolio-build',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return { count: null, repo };
    const data = (await response.json()) as { stargazers_count?: unknown };
    return {
      count: Number.isInteger(data.stargazers_count) ? (data.stargazers_count as number) : null,
      repo,
    };
  } catch {
    return { count: null, repo };
  }
}

export const latestStars: Record<string, StarSnapshot> = Object.fromEntries(
  await Promise.all(
    Object.entries(REPOSITORIES).map(async ([slug, repo]) => [slug, await fetchStars(repo)])
  )
);
