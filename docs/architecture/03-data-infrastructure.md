`# 03 — Build-time data infrastructure`

**Scope (read-only audit):** `src/data/site.ts`, `src/data/repositories.ts`, `src/data/latest-releases.ts`, `src/data/latest-stars.ts`, plus every consumer needed to prove the data flow. No source files were modified. All line numbers are from the files as they exist at audit time (git status was clean for `src/data`).

**Method:** line-numbered reads of all four files, repo-wide `rg` for every import and field use, and reads of `src/data/projects.ts`, `src/layouts/BaseLayout.astro`, `SiteNav.astro`, `SiteFooter.astro`, `SocialLinks.astro`, `FinalCta.astro`, `StarCount.astro`, `AppCard.astro`, `ProjectHero.astro`, `GetIt.astro`, `index.astro`, `apps/index.astro`, `apps/[slug].astro`, `astro.config.mjs`, `tsconfig.json`, `package.json`, the deploy workflow, `README.md`, `.gitignore`, and the `.astro/` / `dist/` directory listings.

---

## 1. Inventory and import graph

### 1.1 The four modules

| File | Lines | Exports | Nature |
| --- | --- | --- | --- |
| `src/data/site.ts` | 1–21 | `site` (1–15), `navLinks` (17–21) | Pure static constants, `as const`. No I/O. |
| `src/data/repositories.ts` | 1–12 | `REPOSITORIES` (2–12) | Static `Record<string, string>` of nine `owner/repo` slugs. No I/O. |
| `src/data/latest-releases.ts` | 1–82 | `LatestRelease` (17–21), `latestReleases` (75–82) | **Async module**: top-level `await` + network fetch at module evaluation. |
| `src/data/latest-stars.ts` | 1–42 | `StarSnapshot` (11–14), `latestStars` (38–42) | **Async module**: top-level `await` + network fetch at module evaluation. |

### 1.2 Every import site (verified by `rg -n "data/(site|repositories|latest-releases|latest-stars)" src`)

`site.ts` — 7 import sites:
- `src/layouts/BaseLayout.astro:6`: `import { site } from '../data/site';`
- `src/components/SiteNav.astro:2`: `import { site, navLinks } from '../data/site';` (the **only** `navLinks` import)
- `src/components/SiteFooter.astro:2`, `SocialLinks.astro:2`, `FinalCta.astro:2`, `src/pages/index.astro:10`, `src/pages/apps/index.astro:7`

`repositories.ts` — 2 import sites, both build-time fetchers only: `latest-releases.ts:15`, `latest-stars.ts:9`.

`latest-releases.ts` — 1 import site: `projects.ts:10`. `latest-stars.ts` — 1 import site: `projects.ts:11`.

**Notable non-imports:** `projects.ts` does **not** import `repositories.ts`; no `.astro` component imports the async modules; no client-side `<script>` imports any of the four modules. This is the core of the token-safety argument (§7).

### 1.3 Dependency direction

```
site.ts ──────────────┬─> BaseLayout.astro ─> every page (via layout)
                      ├─> SiteNav.astro ────> BaseLayout.astro
                      ├─> SiteFooter.astro ─> BaseLayout.astro
                      ├─> SocialLinks.astro -> SiteFooter.astro, index.astro
                      ├─> FinalCta.astro ───> index.astro, apps/index.astro, [slug].astro
                      ├─> index.astro
                      └─> apps/index.astro

repositories.ts ─┬─> latest-releases.ts ─┐
                 └─> latest-stars.ts ────┴─> projects.ts ─> all pages/components
```

No cycle: `site.ts` and `repositories.ts` are leaves; the fetchers are siblings; `projects.ts` is the fan-in point.

---

## 2. `src/data/site.ts` — field-by-field

21 lines; frozen `as const` object (line 15) and tuple (line 21).

| Line | Field | Exact value | Why it exists / where consumed |
| --- | --- | --- | --- |
| 2 | `name` | `'JuggyBob'` | Public alias. `SiteNav.astro:11,16` (logo aria-label + text), `SiteFooter.astro:16` (brand), `apps/index.astro:11` (page title), JSON-LD `name` (`BaseLayout.astro:29`), `og:site_name` (line 48). |
| 3 | `author` | `'Ivan'` | Human name; used once as JSON-LD `alternateName` at `BaseLayout.astro:30`. Elsewhere "Ivan" is hardcoded in prose (`index.astro:21,100`, `SiteFooter.astro:18`). |
| 4 | `title` | `'JuggyBob — nine independent software projects'` | Homepage `<title>` / SEO, passed at `index.astro:13`. |
| 5–6 | `description` | `'Nine projects by Ivan (JuggyBob): Android apps, Windows media and analysis tools, and Rust developer utilities for agents. Built and maintained independently.'` | Homepage meta description, passed at `index.astro:13`, emitted by `BaseLayout.astro:34`. Other routes use literals (`apps/index.astro:12`) or `project.summary` (`[slug].astro:20`). |
| 7 | `tagline` | `'Independent software for the gym, the maths desk, the game shelf, the codebase and the agent workflow.'` | **No consumer found.** `rg -n "site.tagline"` matches nothing; "tagline" in `src` refers to `Project.tagline` (`projects.ts:39`, `AppCard.astro:46`, `[slug].astro:22`). Dormant site copy — F2. |
| 8 | `github` | `https://github.com/JuggyBob` | Single profile URL: `SiteNav.astro:30`, `SiteFooter.astro:49`, `FinalCta.astro:11`, `index.astro:30,108`. |
| 9 | `githubHandle` | `'JuggyBob'` | **No consumer found.** Duplicates `github` tail and `name` — F2. |
| 10 | `youtubeMain` | `https://youtube.com/@juggybob` | Main channel, `SocialLinks.astro:15`. |
| 11 | `youtubeCoding` | `https://youtube.com/@juggycode` | Coding channel, `SocialLinks.astro:29`. Distinct handle, deliberate. |
| 12 | `discord` | `https://discord.com/users/832759800076959785` | A **user profile**, not a server invite; `SocialLinks.astro:43`. `README.md` confirms "No Discord server ... the Discord link points to Ivan's own profile". |
| 13 | `email` | `coding.ivan2010@gmail.com` | Both `mailto:` link and visible text at `SocialLinks.astro:56,61`, plus aria-label on line 56. |
| 14 | `url` | `https://juggybob.github.io` | Canonical origin. Base for `new URL(canonical, site.url)` (`BaseLayout.astro:24`) and `new URL(image, site.url)` (25) → canonical, `og:url`, `og:image`, `twitter:image`; also JSON-LD `url` (31). Duplicated in `astro.config.mjs:4`, which drives `@astrojs/sitemap` (line 7) — F3. |

`as const` (line 15) freezes literal types (e.g. `site.url` is the literal `'https://juggybob.github.io'`) and documents build-time constants.

### 2.2 `navLinks` (lines 17–21)

| Line | `href` | `label` | Where rendered | Active-state notes |
| --- | --- | --- | --- | --- |
| 18 | `'/'` | `'Home'` | `SiteNav.astro:21-26` desktop, `:49` mobile | `isActive` (`SiteNav.astro:6`) → `current === '/'` |
| 19 | `'/apps/'` | `'Projects'` | same | → `current.startsWith('/apps/')`, so detail pages highlight Projects. Extra hardcoded `'/apps/'` CTAs at `SiteNav.astro:50` and `SiteFooter.astro:26`. |
| 20 | `'/#about'` | `'About'` | same | Anchor to `SectionFrame id="about"` (`index.astro:87`); `isActive` returns `false` for it — anchors are never `aria-current`. |

Single source of truth for desktop **and** mobile nav; no other nav list exists in `src`.

---

## 3. `src/data/repositories.ts` — the shared nine-repo map

12 lines: line 1 doc comment, line 2 `REPOSITORIES: Record<string, string>`, lines 3–11 entries, line 12 close.

| Line | Key (slug) | Value | Capitalisation |
| --- | --- | --- | --- |
| 3 | `ironpulse` | `JuggyBob/IronPulse` | PascalCase |
| 4 | `calcsuite` | `JuggyBob/CalculatorSuiteAndroid` | PascalCase |
| 5 | `discount-hunter` | `JuggyBob/DiscountHunterAndroid` | PascalCase |
| 6 | `codescope` | `JuggyBob/CodeScope` | PascalCase |
| 7 | `pixelforge` | `JuggyBob/PixelForge` | PascalCase |
| 8 | `androidforge` | `JuggyBob/AndroidForge` | PascalCase |
| 9 | `decouple-anything` | `JuggyBob/decouple-anything` | lowercase, hyphenated |
| 10 | `repro-anything` | `JuggyBob/repro-anything` | lowercase, hyphenated |
| 11 | `polymath` | `JuggyBob/polymath` | lowercase |

### 3.1 Owner/repo naming inconsistencies (case sensitivity)

- Owner is always exactly `JuggyBob` (lines 3–11). GitHub's repo lookup is case-insensitive, but a different case would change rendered links and cache keys.
- Repo names are mixed-case: six PascalCase (3–8) vs three lowercase-hyphenated (9–11). No normalisation exists; strings are interpolated verbatim into the release URL (`latest-releases.ts:33`) and star URL (`latest-stars.ts:19`).
- **Case is significant outside GitHub.** `data-stars="JuggyBob/IronPulse"` (`StarCount.astro:8,19`) is a literal DOM attribute and a literal `localStorage` cache key (`BaseLayout.astro:134,164,191`). A case change silently orphans cached counts. The two registries currently agree case-for-case: `projects.ts:117,168,218,264,315,363,408,461,511` match `repositories.ts:3-11` exactly after stripping `https://github.com/`.
- Slug keys are lowercase/hyphenated while values are mixed-case; the map is the only slug→repo bridge in the fetchers. `projects.ts` repeats the URLs independently → **two registries** (F1).

### 3.2 Why it is shared

1. **One iteration source:** both fetchers use `Object.entries(REPOSITORIES)` (releases:77, stars:40), so they query the same nine repos and produce identically keyed maps; adding a tenth entry adds both lookups automatically.
2. **One rename surface for build-time I/O:** one edit, and release/star data cannot disagree about which repository is queried.
3. **Key alignment with `projects.ts`:** keys are exactly the `Project.slug` values (`projects.ts:73,123,175,224,271,322,370,423,475`), enabling the lookups at `projects.ts:531,533` without a translation table.

Result: **18 requests per build**, 9 releases + 9 metadata, with no cross-module dedupe.

---

## 4. `src/data/latest-releases.ts` — exact behaviour

### 4.1 Purpose (lines 1–13)
Header: static site, no third-party browser requests for versions, lookups happen "while the site is built (or when the dev server starts)" (4–5), every lookup best-effort so "a build can never fail because GitHub is unavailable" (6–8), token only on the build machine (11–12). Accurate: reachable only via `projects.ts:10` in server-rendered code.

### 4.2 Output type (17–21)
```ts
export interface LatestRelease {
  version: string;             // 18
  publishedAt: string | null;  // 19
  url: string | null;          // 20
}
```

### 4.3 Request (30–40)
- `fetchLatestRelease(slug, repository)` returns `Promise<LatestRelease | null>` (30).
- Token: `const token = process.env.GITHUB_TOKEN;` (31), read per call, not module-cached.
- URL: `https://api.github.com/repos/<repository>/releases/latest` (33) — the public REST v3 endpoint for the latest non-draft, non-prerelease release; GitHub returns 404 when none is published.
- Headers (34–38): `Accept: application/vnd.github+json` (35), `User-Agent: juggybob-portfolio-build` (36), and at line 37 an `Authorization: Bearer <token>` header spread **only when the token is truthy**; no empty `Bearer ` header is sent.
- Timeout: `AbortSignal.timeout(TIMEOUT_MS)` (39) with `TIMEOUT_MS = 5000` (23), covering connection and body read, not just headers.

### 4.4 Response handling, logging, fallbacks
- Non-OK (42–47): `console.warn` emits `'[releases] <slug>: GitHub responded <status>; keeping the fallback version.'` (43–45), then `return null`. 403/429, 404 and 5xx are handled identically; the status code is logged.
- JSON cast (49–53): `{ tag_name?: unknown; published_at?: unknown; html_url?: unknown }` — runtime shape-validated, not trusted.
- Tag parsing (25–28): `versionFromTag` trims, strips one leading `v` or `V` via case-insensitive `v` prefix match, then requires the digits-and-dots-only regex `^\d+(?:\.\d+)*$` (literal escaped dots, no trailing dot, at least one digit). Pass: `v5.2.0`, `5.2.0`, `V1`, `1.2.3.4`. Fail: `v2.0.0-rc1`, `release-1.2`, `1.2.0+build`, `vv1.2`, empty.
- Unusable tag (54–60): `console.warn` includes `JSON.stringify(data.tag_name)` and keeps the fallback.
- Success (62–67): `console.log` emits `'[releases] <slug>: v<version> from GitHub'` (always prefixes `v` in the log, even if the tag had none), returning `{ version, publishedAt, url }` where the latter two are raw strings only if `typeof === 'string'`, else `null`.
- Exceptions (68–72): `catch` derives `reason` from `error instanceof Error ? error.message : String(error)`, warns `'[releases] <slug>: <reason>; keeping the fallback version.'`, returns `null`. Network errors, timeouts and JSON parse failures never fail the build.

### 4.5 Concurrency / export shape (75–82)
```ts
export const latestReleases: Record<string, LatestRelease | null> = Object.fromEntries(
  await Promise.all(
    Object.entries(REPOSITORIES).map(async ([slug, repository]) => {
      const release = await fetchLatestRelease(slug, repository);
      return [slug, release] as const;
    })
  )
);
```
Nine lookups launched together (76) → bounded by the slowest request (5 s), not 9 × 5 s. Exactly nine keys; values are object-or-null. The `await` is top-level: `projects.ts`'s body is suspended until all settle; in dev this delays first module-graph evaluation. Sibling `latest-stars.ts` starts its own batch before the importer body runs, so the two batches overlap.

### 4.6 Consumption in `projects.ts` (529–534)
```ts
// Prefer the published GitHub release over the fallback literal. (529)
for (const project of projects) {                                (530)
  const release = latestReleases[project.slug];                 (531)
  if (release) project.version = release.version;               (532)
  project.stars = latestStars[project.slug]?.count ?? null;      (533)
}                                                               (534)
```
A `null` release leaves the literal fallback untouched (lines 116, 167, 217, 263, 314, 362, 407, 460, 510: `5.2.0`, `4.0.1`, `1.2.0`, `1.0.0`, `2.0.0`, `1.1.0`, `0.1.1`, `0.1.1`, `unversioned`). Any non-null release **unconditionally overwrites** — no semver comparison, no use of `publishedAt`. Final rendering at `GetIt.astro:63`: the sentinel becomes `'No semantic version'`, otherwise `'Version ' + project.version`, so `unversioned` is a UI contract. `publishedAt` and `url` are never read (F2).

---

## 5. `src/data/latest-stars.ts` — exact behaviour

### 5.1 Purpose (1–8)
Header: static site, no shipped token, build-only module, browser refreshes from public REST API with its own cache/rate-limit guard, failure yields `null` so the UI shows unavailable "instead of a fabricated zero" (4–7). True: null propagates to `–`, never `0`.

### 5.2 `StarSnapshot` (11–14)
```ts
export interface StarSnapshot {
  count: number | null; // 12
  repo: string;         // 13 — echoes the queried slug
}
```
`repo` is set on every return path (31) but `projects.ts:533` reads only `?.count` and `StarCount.astro:8` recomputes the string from `project.repo`; externally unused (F2).

### 5.3 Request (16–26)
- `fetchStars(repo)` returns `Promise<StarSnapshot>` (16).
- Token: `process.env.GITHUB_TOKEN` (17), per call.
- URL: `https://api.github.com/repos/<repo>` (19), public metadata endpoint carrying `stargazers_count`.
- Headers: identical shape to releases — `Accept` (21), `User-Agent: juggybob-portfolio-build` (22), conditional `Authorization: Bearer` (23).
- Timeout: inline `AbortSignal.timeout(5000)` (25); a literal rather than the named constant used by releases.

### 5.4 Null handling (27–35)
- `if (!response.ok) return { count: null, repo };` (27) — **silent** for every failure status, unlike releases' status warning. 403/429, 404 (renamed repo) and 5xx are indistinguishable in build logs.
- Body cast `{ stargazers_count?: unknown }` (28); `Number.isInteger(data.stargazers_count)` (30) accepts `0` but maps `'12'`, `null`, `undefined` and floats to `null`.
- `catch { return { count: null, repo }; }` (33–35) swallows network/timeout/JSON errors without a reason.

No failure path yields `0`: the UI contract is "unknown", not "zero".

### 5.5 Concurrency / export shape (38–42)
```ts
export const latestStars: Record<string, StarSnapshot> = Object.fromEntries(
  await Promise.all(
    Object.entries(REPOSITORIES).map(async ([slug, repo]) => [slug, await fetchStars(repo)])
  )
);
```
Same nine-way parallel fan-out and top-level `await` (39). Unlike `latestReleases`, values are **never null**: every failure is a well-formed `StarSnapshot` with `count: null`. The `?.count ?? null` at `projects.ts:533` is defensive for a slug present in `projects.ts` but missing from the map.

### 5.6 Build → DOM → client complement

**Server side.** `projects.ts:533` writes `project.stars`. `StarCount.astro` (used by `AppCard.astro:6,47` with `interactive={false}` and `ProjectHero.astro:6,43` by default):
- line 8: `const repo = project.repo.replace('https://github.com/', '');` — source is `Project.repo`, **not** `latestStars[slug].repo` nor `REPOSITORIES`.
- line 9: `const count = project.stars ?? null;`
- line 10: `formatted = count === null ? '–' : count >= 1000 ? (count / 1000).toFixed(1) + 'k' : String(count)` — `–` means unavailable; thousands get one decimal.
- line 19: `data-stars={repo}` — the bridge to the client script.
- line 20: `aria-label` = `'GitHub stars, count unavailable'` for null, `'1 GitHub star'` for 1, else the count + `' GitHub stars'`.
- line 26: `<span class="stars__value" aria-live="polite" aria-busy={count === null ? 'true' : 'false'}>` — `aria-busy="true"` marks a failed build snapshot.
- lines 15–18: interactive badge links to `project.repo + '/stargazers'`; otherwise a `<span>`.

**Client side.** `BaseLayout.astro:127–221` vanilla script:

| Lines | Behaviour |
| --- | --- |
| 127–129 | Comment: build snapshot refreshed only when stale, with a shared cooldown. |
| 130–134 | `TTL = 6 * 60 * 60 * 1000` (6 h), `RETRY = 15 * 60 * 1000` (15 min), `KEY = 'jb:stars:v1'`. |
| 135–138 | `cache = JSON.parse(localStorage.getItem(KEY) || '{}')` in a swallowing `try`. |
| 139–144 | `save()` writes the cache back, also in a swallowing `try`. |
| 145 | `cooldown = Number(cache.__cooldownUntil) || 0` — shared, persisted. |
| 146 | `firstVisit = Object.keys(cache).length === 0`. |
| 147–151 | `paint(repo, count)`: formats ≥1000 as `x.yk`, updates every `[data-stars="<repo>"] .stars__value`, sets `aria-busy="false"`, refreshes nearest `.stars` `aria-label`. |
| 153–159 | `settleUnavailable(repo)`: only touches values whose text is exactly `'–'`; sets `aria-busy="false"` and the unavailable label. Never overwrites a good snapshot with an error. |
| 161–199 | `load(repo)`: cache freshness `Date.now() - hit.at < (hit.ok ? TTL : RETRY)` (162–165) → paint from cache; cooldown guard (166); fetch with `Accept`, `credentials: 'omit'`, `cache: 'default'`, 6 s `AbortController` (168–176); on 403/429 read `x-ratelimit-reset`/`retry-after`, set `cooldown = max(now + 60_000, reset*1000, after*1000)`, persist, settle (177–186); other non-OK → settle (187); `Number.isInteger` guard (189); paint + store `{ count, at, ok: true }` (190–192); `catch` → settle (194–196); `finally` clears timer (197–198). |
| 200–205 | Collect unique `repo` values from all `[data-stars]` attributes. |
| 206–218 | `run()`: first visit with no `[aria-busy="true"]` badge → return (build snapshot authoritative) (208–209); cooling down → settle all (210–213); else two async workers with shared `cursor` → concurrency 2 (214–217). |
| 219–223 | `requestIdleCallback(run, { timeout: 2000 })` or `setTimeout(run, 0)`. |

**Security detail:** the browser request at line 172 has **no** `Authorization` header, uses `credentials: 'omit'`, and hits the same public `/repos/<owner>/<repo>` endpoint as the build. No token in client code.

---

## 6. Full build-time data flow diagram

```
                    ┌──────────────────── build/deploy machine ────────────────────┐
                    │ deploy.yml:42-47  npm run build + GITHUB_TOKEN               │
                    │ push main / manual / daily cron '17 4 * * *' (lines 3-10)    │
                    └────────────────────────────┬────────────────────────────────┘
                                                 │
      ┌──────────────────────────────────────────┴──────────────────────────────┐
      │                                                                         │
┌─────▼──────────┐                                                   ┌──────────▼─────────┐
│ repositories.ts│                                                   │ site.ts:1-21       │
│ :2-12 nine     │                                                   │ site + navLinks    │
│ owner/repo     │                                                   │ (pure constants)   │
└────┬──────┬────┘                                                   └──────────┬─────────┘
     │      └───────────────┐                                                   │
     ▼                      ▼                                                   │
┌────────────────────┐ ┌────────────────────┐                                  │
│ latest-releases.ts │ │ latest-stars.ts    │                                  │
│ 15 import REPOS    │ │ 9 import REPOS     │                                  │
│ 31 token env       │ │ 17 token env       │                                  │
│ 33 GET /releases/  │ │ 19 GET /repos/     │                                  │
│    latest          │ │    <repo>          │                                  │
│ 37 Bearer if token │ │ 23 Bearer if token │                                  │
│ 39 timeout 5000ms  │ │ 25 timeout 5000ms  │                                  │
│ 76 Promise.all ×9  │ │ 39 Promise.all ×9  │                                  │
│ 75-82 export       │ │ 38-42 export       │                                  │
│ (Release | null)   │ │ (StarSnapshot)     │                                  │
└─────────┬──────────┘ └─────────┬──────────┘                                  │
          │ projects.ts:10       │ projects.ts:11                             │
          └──────────┬───────────┘                                             │
                     ▼                                                         │
      ┌──────────────────────────────────────────────────┐                      │
      │ projects.ts mutation (529-534)                   │                      │
      │ 531 release = latestReleases[slug]               │                      │
      │ 532 if (release) project.version = release.version│                     │
      │ 533 project.stars = latestStars[slug]?.count ?? null                    │
      │ fallbacks retained at 116,167,...,510            │                      │
      └──────────────────────┬───────────────────────────┘                      │
                             │                                                  │
        ┌────────────────────┼──────────────────────┐                            │
        ▼                    ▼                      ▼                            │
 pages/index.astro   apps/index.astro      apps/[slug].astro ◄─────────────────┘
 13 title/desc        11 title,            12 site.title, 20 summary,
 43,58 cards          projects.length      12-17 getStaticPaths
        └────────────────────┬──────────────────────┘
                             ▼
      ┌──────────────────────────────────────────────┐
      │ Astro static build (astro.config.mjs:5-9)     │
      │ → dist/index.html, dist/apps/<slug>/index.html│
      │ → dist/404.html + sitemap (integration:7)     │
      └──────────────────────┬───────────────────────┘
                             ▼
      ┌──────────────────────────────────────────────┐
      │ deploy.yml:51-86 verify 12 pages, fonts,     │
      │ icons, 9 cards → :91-94 upload → :105 deploy │
      └──────────────────────┬───────────────────────┘
                             ▼
      ┌──────────────────────────────────────────────┐
      │ Browser: BaseLayout.astro:127-221            │
      │ data-stars (StarCount.astro:19) → GET /repos/*│
      │ 2 workers, 6h TTL, 15m retry, 403/429 cooldown│
      │ localStorage key jb:stars:v1 (line 134)       │
      └──────────────────────────────────────────────┘
```

**"Generated module" clarification:** there is **no physical generated data file**. The generated values are the two module-level `Object.fromEntries(await Promise.all(...))` exports (releases:75–82, stars:38–42), materialised at module-evaluation time into the Astro module graph and baked into emitted HTML. Only generated directories are `.astro/` and `dist/`, both gitignored (`.gitignore:2-3`); neither contains a releases/stars JSON snapshot. Verified listings: `.astro/` has `collections/`, `content-assets.mjs`, `content-modules.mjs`, `content.d.ts`, `data-store.json`, `settings.json`, `types.d.ts`; `dist/` has the HTML pages plus assets.

---

## 7. Security analysis

1. **No token in the client.** `process.env.GITHUB_TOKEN` appears only at releases:31 and stars:17, both build-time modules. All imports are server-side (§1.2). Browser code at BaseLayout:127-221 has no token and no `Authorization` header, and uses `credentials: 'omit'` (173). Repo-wide grep found `GITHUB_TOKEN` only in those two files plus the workflow.
2. **Token source:** deploy.yml:47 sets `GITHUB_TOKEN: github.token` (Actions secret substitution) only on the build step (42–47), scoped by `permissions` (12–15): `contents: read`, `pages: write`, `id-token: write`. Read access suffices for public metadata.
3. **Conditional header:** both fetchers spread `Authorization` only when truthy (releases:37, stars:23), so local builds without `.env` (gitignored at `.gitignore:19-21`) send anonymous requests, not a malformed `Bearer ` header.
4. **Public endpoints only:** build uses `https://api.github.com/repos/...` (33/19); browser uses `https://api.github.com/repos/<repo>` (BaseLayout:172). No internal services; `User-Agent` is a fixed literal.
5. **No dynamic user-controlled URL:** all URLs interpolate static map / `project.repo` values; the host is fixed in the template string.
6. **Caching / rate limits:** build = 18 core REST requests (9 + 9). Anonymous core limit 60/hour/IP; authenticated `GITHUB_TOKEN` limit 5,000/hour. Daily cron (deploy.yml:10) plus pushes stay well under, but **every dev-server start / module re-evaluation fires all 18 again** with no in-process cache — ~4 cold starts/hour can exhaust anonymous quota, after which fallbacks engage. Browser: shared `localStorage` cache with 6 h success TTL / 15 min failure retry, shared `__cooldownUntil`, ≤2 concurrent requests, 6 s timeout, honours `x-ratelimit-reset`/`retry-after`. `cache: 'default'` (BaseLayout:174) lets HTTP caching participate, but the explicit TTL is the real guard.
7. **No secret written to `dist/`.** Generated HTML contains only version strings and formatted star counts; `publishedAt`/`url` are never rendered. deploy.yml:43 builds with the env var, :91-94 uploads only `./dist`.

---

## 8. Edge cases

| Scenario | Releases | Stars | Browser | Net result |
| --- | --- | --- | --- | --- |
| GitHub down / DNS / TLS | `catch` 68–72 logs reason, `null` | `catch` 33–35 → `{count:null,repo}` | `catch` 194–196 → settle | Fallback version; `–` badge; build succeeds. |
| 5 s timeout (releases:23,39; stars:25) | same catch, reason mentions timeout | same null path | separate 6 s `AbortController` (169) | ~5 s bound per batch; no hang. |
| 403 / 429 | non-OK → warn with status (42–47), `null` | silent null (27) | read reset/retry headers, cooldown ≥60 s (177–186) | Fallback / unavailable; browser backs off globally. |
| 404 (polymath no releases: projects.ts:510,525; renamed repo) | warn, `null`, `unversioned` kept, warning every build | silent null | settle | Correct but noisy. |
| Missing `GITHUB_TOKEN` | header omitted (37), anonymous | header omitted (23) | no token ever | Works until 60/hour quota. |
| Renamed/moved repo | API may follow 301; else 404 → fallback | same | `project.repo` link (StarCount:17) and `data-stars` (8) also point to old name (F1) | Manual edits needed in **both** files; stale cache key until TTL. |
| Malformed JSON | bad `tag_name` → warn+null (54–60); parse throw → catch | non-integer → null (30); parse throw → catch | `Number.isInteger` guard (189) | Never fabricates version or zero. |
| Prerelease tag (`v2.0.0-rc1`) | `/releases/latest` excludes prereleases; regex (25–28) rejects if seen | n/a | n/a | Fallback retained. |
| Stale generated files | no on-disk snapshot; values recomputed per module evaluation. `dist/`, `.astro/` gitignored (`.gitignore:2-3`). Dev server keeps module graph until restart. CI checks out clean + `npm ci` + build (deploy.yml:28-43), verifies 12 pages/fonts/icons/9 cards (51–86) before upload. | same | browser cache up to 6 h; `jb:stars:v1` key must be bumped on schema change | Clean CI build cannot be stale; local dev shows snapshot until refresh/restart. Verify checks page presence, **not** data freshness. |
| New slug in `projects.ts` not in map | `undefined` → fallback | `?.count ?? null` → `null` | no mismatch (`data-stars` from `project.repo`) | Graceful degradation; keep in sync manually. |
| Extra map key with no Project | extra request each; unused | same | none | Wasted quota. |

---

## 9. Bugs / defects / risks found (explicit)

> Severity: **High** = wrong user-visible data or security exposure; **Medium** = data-integrity/maintainability drift; **Low** = dead code/noise; **Info** = trade-off worth recording.

### F1 — Two independent repository registries (Medium)
- **Evidence:** repositories.ts:2-12 defines nine `owner/repo` values, but projects.ts repeats them as `repo:` literals at lines **117, 168, 218, 264, 315, 363, 408, 461, 511**. projects.ts never imports repositories.ts (only lines 10–11). Build lookups key off the map; **all rendered links and the client cache key** key off `Project.repo` (StarCount.astro:8,17; ProjectHero.astro:28,49; GetIt.astro:67,69).
- **Risk:** a rename in one file makes the build fetch one repo while the site links to another; `data-stars` and `localStorage` keys diverge from `latestStars`. Nothing detects it.
- **Fix:** derive `Project.repo` from one source (e.g. `'https://github.com/' + REPOSITORIES[slug]`), or generate `REPOSITORIES` from `projects`; add a build-time assertion that `Object.keys(REPOSITORIES)` equals `projects.map(p => p.slug)`.

### F2 — Dead fields: three unused data contracts (Low)
- **Evidence:** `site.tagline` (site.ts:7) and `site.githubHandle` (site.ts:9) have zero consumers; `rg -n "site.tagline|githubHandle" src` returns declarations only. `LatestRelease.publishedAt`/`.url` (releases:19-20, 65-66) are returned but never read; projects.ts:531-532 uses only `.version`. `StarSnapshot.repo` (stars:13, 31) is never read outside its module; projects.ts:533 uses only `.count`, and StarCount.astro:8 recomputes the string.
- **Risk:** misleading contracts; changes have no effect.
- **Fix:** delete the fields, or consume them — render `publishedAt` in GetIt.astro:63, and drive `data-stars` from `latestStars[project.slug].repo`.

### F3 — Site URL duplicated between data and config (Low→Medium if drifted)
- **Evidence:** site.ts:14 sets `url: 'https://juggybob.github.io'`; astro.config.mjs:4 independently sets `site: 'https://juggybob.github.io'`. BaseLayout.astro:24,25,31 builds canonical/OG/JSON-LD from `site.url`; `@astrojs/sitemap` (astro.config.mjs:7) uses the config value.
- **Risk:** canonical tags disagree with sitemap and deployed origin if one is updated.
- **Fix:** use `Astro.site` in BaseLayout.astro for `new URL(...)`, remove `site.url`, or assert equality at build.

### F4 — Noisy/ambiguous failure logging (Low)
- **Evidence:** latest-stars.ts:27 is silent for all non-OK statuses while latest-releases.ts:42-47 logs status. Polymath intentionally has no releases (projects.ts:510,525), so `/releases/latest` 404s and warns on every build. Neither distinguishes 403/429 from 404/5xx.
- **Risk:** operators cannot spot rate limits; a permanent expected warning is ignored.
- **Fix:** log star statuses; special-case known no-release repos (or use `/releases?per_page=1`), and log rate limits distinctly.

### F5 — Unconditional version overwrite can degrade the displayed version (Low)
- **Evidence:** projects.ts:532 assigns `release.version` with no comparison; `versionFromTag` (releases:25–28) accepts `v5`; GetIt.astro:63 renders `'Version ' + project.version` or the `unversioned` special case (projects.ts:510).
- **Risk:** a `v5` tag replaces the more informative `5.2.0` fallback (projects.ts:116); if polymath publishes a release, "No semantic version"/"No releases" copy silently becomes a number.
- **Fix:** only overwrite when the fetched version is semantically newer/at least as specific; keep a separate `hasReleases` flag.

### F6 — Build-time network coupling via top-level await (Info / Low)
- **Evidence:** top-level awaits at releases:76 and stars:39; projects.ts:10-11 imports them and every page imports projects.ts — even SiteFooter.astro:3 — so any import triggers 18 requests and up to 5 s per batch. Comments acknowledge dev-server execution (releases:4-9). No memoisation beyond the module cache.
- **Risk:** offline dev silently downgrades; frequent dev restarts hit anonymous quota; build latency includes network.
- **Fix:** gate fetching behind an env flag in dev, or precompute the snapshot in a scheduled job and import static JSON; the deploy cron (deploy.yml:7-10) is a natural refresh point.

### F7 — Client cache painted without revalidation; coarse first-visit bookkeeping (Low)
- **Evidence:** BaseLayout.astro:162-165 paints `hit.count` from `localStorage` when fresh without revalidating shape. `firstVisit = Object.keys(cache).length === 0` (146); a 403/429 writes `__cooldownUntil` (183), so the next visit is no longer "first" though no count was cached.
- **Risk:** a hand-edited/old-schema entry can display a wrong count up to 6 h; cooldown changes behaviour without a cached count. Local-only.
- **Fix:** validate `Number.isInteger(hit.count)` before painting; derive `firstVisit` from absence of count entries.

### F8 — No token leak found; explicit negative result (Info)
- **Evidence:** grep found `GITHUB_TOKEN` only at releases:11,31, stars:17, deploy.yml:45-47; `Authorization` only at releases:37 and stars:23; browser request BaseLayout:172-176 has no auth and uses `credentials: 'omit'`; upload sends only `./dist` (deploy.yml:91-94); no client bundle imports the four modules.
- **Residual risk (not a current bug):** direct `process.env` reads would break or go anonymous if these modules were ever imported client-side. Keep them server-only; consider a `server-only` guard/comment.

### Explicit correctness statement
No **High**-severity bug found: versions always fall back, star counts never fabricate a zero, no token reaches the browser, and GitHub unavailability cannot fail the build (all `fetch` paths are wrapped). Every finding above is Medium/Low/Info and backed by cited lines.

---

## 10. Verification notes (evidence trail)
- `rg -n "data/(site|repositories|latest-releases|latest-stars)" src` → §1.2 imports.
- `rg -n "site.(name|author|title|description|tagline|github|githubHandle|youtubeMain|youtubeCoding|discord|email|url)" src README.md .github` → §2.1; no `site.tagline`/`site.githubHandle`.
- `rg -n "publishedAt|githubHandle|site.tagline|.repo" src --glob '!src/data/projects.ts' ...` → F2.
- `rg -n "GITHUB_TOKEN|Authorization|api.github.com"` → §7/F8.
- `git status --porcelain` empty; `git log -5 --oneline -- src/data` latest = `30a5c1d Refine portfolio: live stars, accurate licences, galaxy animation and social links`.
- `.astro/` and `dist/` listings confirm no generated releases/stars JSON artifact (§6).