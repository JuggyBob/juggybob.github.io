# 10 — Cards, Family Grid and Star Counts

**Scope.** This document covers three components in full: `src/components/AppCard.astro`, `src/components/FamilyGrid.astro` and `src/components/StarCount.astro`. Supporting evidence comes from `src/styles/global.css`, `src/data/projects.ts`, `src/data/latest-stars.ts`, `src/data/repositories.ts`, `src/layouts/BaseLayout.astro`, `src/components/ProjectHero.astro`, the two pages that render the grids, the checked-in `dist/` HTML, and git history. Line numbers are from the current working tree unless a commit hash is given. Source was treated as read-only; only this file was written.

---

## 1. Responsibility map at a glance

| File | Role | Consumed by |
|---|---|---|
| `src/components/AppCard.astro` (60 lines) | One whole card = one link to `/apps/<slug>/` | `src/pages/index.astro:62`, `src/pages/apps/index.astro:23` (both render `<AppCard>` directly into `.app-grid`), and `FamilyGrid.astro:13` |
| `src/components/FamilyGrid.astro` (30 lines) | Hairline grid of the *other eight* projects on a detail page | `src/pages/apps/[slug].astro:8,55` only |
| `src/components/StarCount.astro` (27 lines) | One GitHub-stars badge; `<a>` when standalone, `<span>` when inside a card | `AppCard.astro:51` (non-interactive), `ProjectHero.astro:44` (interactive) |

There is **no runtime JavaScript in any of the three components**. All behaviour is static HTML + global CSS, plus the generic client script in `BaseLayout.astro` that finds `[data-stars]` nodes and repaints them.

---

## 2. `AppCard.astro` — line-by-line anatomy

### 2.1 Frontmatter (lines 1–15)

- **2** `import type { Project } from '../data/projects';` — type-only import, erased at build.
- **3** `import { isPortraitShot } from '../data/projects';` — the *runtime* helper defined at `projects.ts:537-538`: a regex test for URL paths containing `/img/ironpulse/`, `/img/calcsuite/` or `/img/discounthunter/`. A shot is "portrait" purely because its URL path contains one of those three slug directories; there is no image measurement.
- **4** `import StarCount from './StarCount.astro';`.
- **6–8** `interface Props { project: Project; }` — the component's typed contract; unlike StarCount, this one is a declared interface.
- **10** `const { project } = Astro.props;`.
- **11–13** Name split:
  - `const words = project.name.split(' ');`
  - `const last = words.pop() ?? '';` — last whitespace-separated token becomes the emphasised (accent-coloured) word.
  - `const first = words.join(' ');` — everything before it stays in plain ink.
  - Examples from real data: `"Calculator Suite"` → first `"Calculator"`, last `"Suite"`; `"IronPulse"` → first `""`, last `"IronPulse"` (whole name accented); `"Discount Hunter"` → `"Discount"` + `"Hunter"`.
- **14** `const shot = project.hero;` — cards always use the hero shot (not `project.shots`).

### 2.2 The anchored card (lines 17–22)

`<a class={$app-card app-${project.slug}$} href={$/apps/${project.slug}$/$} aria-label={$Explore ${project.name}$} data-reveal>` (source backticks are represented by ` markers here; interpolation braces are literal).

- The **entire card is a single anchor**. Class list has two parts: the global `app-card` surface (`global.css:806-813`) and a per-project identity class `app-<slug>` (declared at `global.css:94-102` and overridden for dark theme at `global.css:105-113`). Those declarations set `--app` and `--app-ink`, which is how the tab chip, the accent badge, the name emphasis, the star icon and the top hover rule all pick up the project's own colour — **even inside `FamilyGrid` on a detail page whose outer wrapper carries a *different* `app-<slug>` class** (`apps/[slug].astro:28`). The nearer (card-level) custom property wins.
- `href` is the canonical detail route; `aria-label` replaces all descendant text as the link's accessible name, so a screen reader announces "Explore IronPulse" rather than reading the pitch, badges and "Explore" label as the link name.
- `data-reveal` (no value initially) hooks the progressive-reveal machinery: `global.css:1205-1215` sets `opacity:0; transform:translateY(22px); filter:blur(6px)` while `.js` is on `<html>`, and `BaseLayout.astro:99-124` adds `data-reveal="in"` via IntersectionObserver (with a 2.5 s failsafe that removes `.js` if the module never runs — `BaseLayout.astro:82-85`). Reduced motion forces the card visible (`global.css:1310`).

### 2.3 Head (lines 23–26)

`<div class="app-card__head">` contains:
- line 24 `<span class="tab-chip">{project.index}</span>` — the two-digit catalogue number (`01`…`09`). Styling at `global.css:358-371`: mono 0.6875rem/700, min-width 1.7rem, height 1.5rem, background `var(--app, var(--accent))`, colour `#000`.
- line 25 `<p class="hud-label text-faint">{project.category}</p>` — e.g. "Android · Workout logging". `hud-label` = mono, 0.6875rem, 0.15em tracking, uppercase (`global.css:191-196`); `text-faint` uses `--faint` (`global.css:205-207`).
- The head row is a flex space-between with a bottom hairline, 0.75rem padding-bottom and 1rem margin-bottom (`global.css:833-841`).

### 2.4 Portrait-aware shot frame (lines 28–37)

`<div class={$app-card__shot media-frame ${isPortraitShot(shot.src) ? 'media-frame--portrait' : ''}$}>`

- `media-frame` (`global.css:453-457`) is a positioned, overflow-hidden box with `background: var(--bg-sunken)` and default `aspect-ratio: 16/10`.
- When `isPortraitShot` matches, `media-frame--portrait` is added. The generic portrait ratio is `9/20` (`global.css:468-470`), **but the card-specific override at `global.css:471` sets `aspect-ratio: 4/5` for `.app-card__shot.media-frame--portrait`**. So cards show a moderately tall 4:5 crop while the hero figure and shot grid use the much taller 9:20 frame.
- `app-card__shot` adds a bottom hairline and `margin-inline: -1.5rem` (`global.css:842-845`) to bleed the frame across the card's 1.5rem padding to both edges.
- The `<img>` (lines 29–36) carries `src`, `alt` from the `Shot` object, **`width/height = 256/256 for .svg and 720/1600 otherwise`**, `loading="lazy"` and `decoding="async"`.
- Rendering is governed by `global.css:459-464`: width/height 100%, `object-fit: cover` and `transition: transform 500ms var(--ease)`. The declared intrinsic dimensions therefore do **not** drive the final box; they only act as a pre-CSS hint. (See finding B5.)

### 2.5 Overlapping icon (lines 39–41)

`<span class="app-card__icon"><img src={project.icon} alt="" width="72" height="72" loading="lazy" decoding="async" /></span>`

- `global.css:846-853`: 4.5rem × 4.5rem box, `margin-top: -2.25rem`, `position: relative; z-index: 1`, `background: var(--bg)`, `padding: 0.25rem` — the negative margin pulls it half-over the image's bottom edge, the opaque background masks the picture behind it, and z-index keeps it above the frame.
- Its `<img>` is `object-fit: contain` with a drop shadow (`global.css:855-860`) and lifts by 4px on card hover/focus (`global.css:828-829` and, redundantly, `862-863`).

### 2.6 Name and pitch (lines 43–46)

- `<h3 class="app-card__name">` renders `{first && <>{first}{' '}</>}<em>{last}</em>`: leading words in normal ink, final word in `--app-ink` via `global.css:870-873` (`font-style: normal` deliberately cancels the default italic of `<em>`). Card h3s are explicitly 1.5rem with `--ink-strong` (`global.css:865-869`).
- `<p class="app-card__pitch">{project.tagline}</p>` — short one-line summary, 0.9375rem/1.6 in `--muted` with 0.75rem top margin (`global.css:874-879`).

### 2.7 Badges row (lines 48–52)

`<div class="app-card__badges">` is a wrapping flex row, gap 0.4rem, margin-top 1.5rem (`global.css:880-885`):

1. line 49 `<span class="badge">{project.platforms}</span>` — e.g. "Android 7.1+ · portrait".
2. line 50 `<span class="badge badge--accent" title={project.license}>{project.licenseClass}</span>` — short class ("Open source" / "Source available" / "No license specified"); the full verified licence string is in the native tooltip.
3. line 51 `<StarCount project={project} interactive={false} />` — **the explicit `interactive={false}` is the structural fix for the nested-anchor defect (`3 below)**. It makes StarCount emit a `<span>` instead of an `<a>`, because the card itself is already an `<a>`.

Badge tokens live at `global.css:314-332` (see `6.1`).

### 2.8 Explore footer (lines 54–59)

`<span class="app-card__explore hud-label">Explore {project.name} <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" /></svg></span>`

- The arrow is an inline north-east arrow (up-right diagonal plus head), purely decorative (`aria-hidden="true"`).
- `global.css:886-905`: inline-flex, 0.4rem gap, `margin-top: auto` pins it to the card bottom (all cards in a row end aligned), 1.5rem top padding, muted → ink-strong on hover/focus; the SVG translates +(2px, −2px) on hover/focus. Both hover rules are duplicated at `830-831` and `904-905` — harmless.

---

## 3. The nested-anchor bug: history, mechanism and defences

This is the most important piece of archaeology in this area. It is documented in the git record of 30 Nov 2026.

### 3.1 Timeline (from git log / git show)

1. **`30a5c1d` "Refine portfolio: live stars, accurate licences, galaxy animation and social links"** created `StarCount.astro` as an **always-`<a>`** component (`href={$${project.repo}/stargazers$$}`, `target="_blank"`, `rel="noopener noreferrer"`) and inserted it into two places in the same commit:
   - `AppCard.astro:51` — inside the card's outer `<a>` (**invalid nested interactive content**).
   - `ProjectHero.astro:44` — inside `<div class="project-hero__meta">`, which is not an anchor (**valid**).
2. **`2e283bb` "fix: polish portfolio animations and responsive styling"** fixed the regression in one sweep:
   - `AppCard.astro:51` changed the StarCount invocation to add `interactive={false}`.
   - `StarCount.astro` gained the `interactive = true` prop, the dynamic `const Tag = interactive ? 'a' : 'span'`, the conditional attribute spread, and the singular/plural aria-label branch.
   - `global.css:805` added `.app-grid > * { background: var(--bg); }`.
   - `FamilyGrid.astro:23` added `.family-grid > * { background: var(--bg); }`.
   - `global.css:353-356` narrowed `.stars:hover/:focus-visible` to `a.stars:hover/:focus-visible`, so the new non-interactive span no longer advertises a hover affordance.
   - `global.css:825` added `.app-card:focus-visible { z-index: 1; }` so the focused card's stacking context (and its overlapping icon/accent bar) sits above neighbours.
3. **`33ec6fe` "fix: avoid first-visit GitHub API rate-limit noise"** later added the `firstVisit` gate in `BaseLayout.astro:142,209` — unrelated to anchors, but it depends on the `aria-busy="true"` marker emitted by StarCount (`StarCount.astro:26`).
4. **`c4fef95` "fix: correct responsive share rail and narrow-screen grid sizing"** did not touch the anchor fix; the grid surface rules remain.

### 3.2 Why nesting an anchor inside an anchor breaks the DOM

Astro static output is plain HTML text; the browser's HTML parser performs error recovery. In the "in body" insertion mode, encountering a second `<a>` while an `<a>` is still in the active formatting elements list is a parse error: the parser generates implied end tags and pops the first `<a>`, then inserts the new one. Net effect: **the inner star badge is lifted out of the card anchor and re-parented as a sibling of the card** — i.e. as a direct child of `.app-grid` / `.family-grid` — with the remainder of the card's content following after it.

Observed symptoms that motivated the fix:
- the card loses its star badge (it is no longer a descendant);
- the hoisted `<a class="badge stars">` has `background: var(--bg-sunken)` (`global.css:321`) while the grid container behind it is `background: var(--line)` (`global.css:802` / `FamilyGrid.astro:20`), so it renders as a **detached grey block** sitting in the 1px gutter instead of inside the card;
- the stray element consumes a grid slot, shifting subsequent cards and breaking the hairline rhythm; any grid child without an opaque background lets the grey `--line` show through.

### 3.3 The two layers of defence

- **Structural fix (authoritative):** `interactive={false}` at `AppCard.astro:51` → `Tag = 'span'` at `StarCount.astro:11` → no `href/target/rel` attributes (`StarCount.astro:16-18`). A `<span>` is not interactive content, so the card anchor remains well-formed. ProjectHero keeps the default `interactive = true` (`ProjectHero.astro:44`) and therefore still renders a real link to `/stargazers` — safe because its parent is a plain `<div>`.
- **CSS surface rules (defence in depth):** `.app-grid > *` (`global.css:805`) and `.family-grid > *` (`FamilyGrid.astro:23`) paint every direct grid child `var(--bg)`, so the container's `--line` background is visible **only** in the 1px gaps — the intended "hairline" look of `global.css:444-450`'s `.grid-hairline` pattern. Combined with `.app-card { background: var(--bg) }` (`global.css:811`), even an accidentally hoisted child gets an opaque surface instead of a grey hole. These rules mask the symptom; they do **not** repair the DOM, which is why the prop change was still necessary. (See finding B1: the FamilyGrid copy is actually inert in built output due to Astro style scoping.)

**Re-usage hazard:** `interactive` defaults to `true`. Any future card-like anchor that drops a bare `<StarCount project={...} />` inside itself silently reintroduces the bug. The prop exists precisely to make the caller opt out.

---

## 4. `FamilyGrid.astro` — line-by-line

- **2–3** imports the `Project` type and `AppCard`.
- **5–7** `interface Props { projects: Project[]; }` — generic list, no knowledge of "family".
- **9** `const { projects } = Astro.props;`.
- **12–14** `<div class="family-grid">{projects.map((project) => <AppCard project={project} />)}</div>` — one card per project, no keys (Astro static rendering).
- **17–22** Grid surface:
  - `display: grid`, `gap: 1px`, `background: var(--line)`, `border-block: 1px solid var(--line)` — identical hairline recipe to global `.grid-hairline` (`global.css:444-450`). The 1px gaps and the top/bottom borders are the only places the line colour shows.
- **23** `.family-grid > * { background: var(--bg); }` — the defensive cell-surface rule added in `2e283bb` (see `3.3` and finding B1).
- **24–26** `@media (min-width: 640px)` → `repeat(2, minmax(0, 1fr))`.
- **27–29** `@media (min-width: 1024px)` → `repeat(4, minmax(0, 1fr))`. Below 640px the implicit single column applies; there is no 3-column step (contrast `app-grid`: 1 col → 2 at `640px` → 3 at `1024px` and again at `1280px`, `global.css:1239,1266,1273`).

### 4.1 Call site and data flow

`src/pages/apps/[slug].astro:8,13,55`:
- `const family = otherProjects(project.slug);` — `otherProjects` is defined at `projects.ts:545` as `projects.filter(item => item.slug !== slug)`, so each detail page shows **exactly eight** cards (indices 01–09 minus the current one).
- `<FamilyGrid projects={family} />` sits in the "The others" `SectionFrame` (`apps/[slug].astro:51-56`).
- The homepage and the `/apps/` index do **not** use FamilyGrid: they render all nine cards directly into a global `<div class="app-grid">` (`index.astro:62` and `apps/index.astro:23`). Hence the two distinct grid implementations and two distinct column progressions.
- Each card's own `app-<slug>` class defeats accidental inheritance from the page wrapper `app-<current-slug>` (`apps/[slug].astro:28`), so accent colours stay project-correct.

---

## 5. `StarCount.astro` — line-by-line

### 5.1 Frontmatter (lines 1–12)

- **2** type-only `Project` import.
- **4–7** Props:
  - `project: Project` (required)
  - `interactive?: boolean` with default `true`, destructured and **cast** (`as { project: Project; interactive?: boolean }`) rather than declared as an exported `interface Props` (finding B6).
- **8** `const repo = project.repo.replace('https://github.com/', '');` — converts the full URL from `projects.ts` (e.g. `https://github.com/JuggyBob/IronPulse`) into the bare `Owner/Repo` form used by the GitHub REST API **and** by `REPOSITORIES` in `repositories.ts` (which stores bare slugs such as `JuggyBob/IronPulse`). This bare value becomes both the client refresh key and the `data-stars` value.
- **9** `const count = project.stars ?? null;` — build-time snapshot. Origin chain: `latest-stars.ts:16-42` fetches `https://api.github.com/repos/<repo>` at **build** with optional `GITHUB_TOKEN`, `AbortSignal.timeout(5000)`, and returns `{ count: null, repo }` on any non-OK response, non-integer count or exception; `projects.ts:533` assigns `project.stars = latestStars[project.slug]?.count ?? null` for all nine projects. Missing/failed lookups therefore yield `null`, never a fabricated zero.
- **10** Formatting: `const formatted = count === null ? '–' : count >= 1000 ? ${(count / 1000).toFixed(1)}k$ : String(count);`
  - `null` → en dash **U+2013** (also the sentinel the client script tests for);
  - ≥1000 → one decimal plus lowercase `k` (e.g. 1000 → `1.0k`, 12345 → `12.3k`);
  - otherwise exact decimal string (e.g. `1`, `0`, `999`).
  - The same formula is duplicated in the client at `BaseLayout.astro:145` (finding B4).
- **11** `const Tag = interactive ? 'a' : 'span';` — Astro dynamic element. Everything from line 14 onward is emitted under that tag.

### 5.2 Markup (lines 14–27)

- **14–15** `<Tag class="badge stars"` — it is always a `.badge` (`global.css:314-328`) with the `.stars` modifiers (`333-341`).
- **16–18** Conditional spread: when interactive, `{ href: ${project.repo}/stargazers$, target: '_blank', rel: 'noopener noreferrer' }`; when not, `{}` so **no navigation attributes are emitted at all** on the span. Built output confirms this: detail-page hero contains `<a class="badge stars" href="https://github.com/JuggyBob/PixelForge/stargazers" ...>`, while card badges contain `<span class="badge stars" data-stars="JuggyBob/IronPulse" ...>`.
- **19** `data-stars={repo}` — the client hook. `BaseLayout.astro:201-205` collects the deduplicated set of all `[data-stars]` values on the page; `146` and `154` query `[data-stars="<repo>"] .stars__value` to repaint **every** occurrence (a repo can appear many times — nine cards on the index, eight cards plus one hero on a detail page).
- **20** `aria-label`:
  - `null` → "GitHub stars, count unavailable"
  - `1` → "1 GitHub star"
  - any other integer → `"<count> GitHub stars"`
  - The singular branch was added in `2e283bb`; the client mirrors it at `BaseLayout.astro:149`.
- **21** `title="GitHub stars"` — native tooltip on both variants (a minor oddity on the span; finding B8).
- **23–25** Inline star SVG: `viewBox="0 0 16 16"`, `fill="currentColor"`, `aria-hidden="true"`, `focusable="false"`, path `M8 1.2 10 5.5l4.8.7-3.5 3.3.9 4.8L8 12l-4.2 2.3.9-4.8L1.2 6.2 6 5.5z` — a five-point star that inherits `--app-ink` (`global.css:342-347`).
- **26** `<span class="stars__value" aria-live="polite" aria-busy={count === null ? 'true' : 'false'}>{formatted}</span>`
  - `aria-live="polite"` announces refreshed counts without stealing focus.
  - `aria-busy="true"` is both a state signal for AT and the **build-failure sentinel**: `BaseLayout.astro:209` uses `document.querySelector('.stars__value[aria-busy="true"]')` to decide a snapshot could not be built and a refresh must run even on a first visit.
  - `global.css:348-352` gives the value a `min-width: 3ch` and right alignment so `1`, `999` and `12.3k` do not jitter the row; `font-variant-numeric: tabular-nums` is set on `.stars`.

### 5.3 Client refresh contract (`BaseLayout.astro:126-220`)

- Cache key `jb:stars:v1` in localStorage; `TTL = 6h` for successful entries, `RETRY = 15m` for failures; shared `__cooldownUntil` on 403/429 using `x-ratelimit-reset` / `retry-after` (min 60 s).
- `paint(repo, count)` updates textContent, clears `aria-busy` and rewrites `aria-label` on the closest `.stars` (`144-151`).
- `settleUnavailable(repo)` only acts when the text is still the en dash: it clears `aria-busy` and sets the "unavailable" label (`153-159`). A stale *numeric* snapshot is deliberately preserved on failure ("never invent a zero").
- Runs on `requestIdleCallback` (2 s timeout) or `setTimeout(run, 0)` fallback, with two workers draining a shared cursor (`215-217`).
- **Why the build snapshot is authoritative on first visit:** `firstVisit = Object.keys(cache).length === 0` (`142`) and `run()` returns immediately when `firstVisit && !document.querySelector('.stars__value[aria-busy="true"]')` (`207-209`). A brand-new visitor therefore sees exactly the build-time numbers and makes **zero** GitHub API requests — this was the fix in `33ec6fe` to avoid rate-limit noise. Refresh happens for returning visitors (cache present) or when any build lookup failed (aria-busy sentinel). Because `latest-stars.ts` runs only at build and never ships a token, the snapshot is the only guaranteed data on first paint.

---

## 6. Styling and state from `global.css`

### 6.1 Badge / star / chip tokens

| Selector | Lines | Key declarations |
|---|---|---|
| `a` reset | ~132-135 | `color: inherit; text-decoration: none` — the card anchor needs no link styling |
| `:focus-visible` | 164-166 | global 2px `--accent-ink` outline, 2px offset |
| `hud-label` | 191-196 | mono 0.6875rem/500, 0.15em tracking, uppercase |
| `text-faint` / `text-muted` | 199-207 | `--faint` / `--muted` |
| `.badge` | 314-328 | inline-flex, gap .35rem, width fit-content, padding .1rem .4rem, 1px `--line` border, `var(--bg-sunken)` background, mono 0.625rem/500, 0.1em tracking, uppercase, `--muted` text |
| `.badge--accent` | 329-332 | text `var(--app-ink, var(--accent-ink))`, border `color-mix(in srgb, var(--app, var(--accent)) 40%, transparent)` |
| `.stars` | 333-341 | inline-flex, gap .3rem, line-height 1, 120ms border/color transition, nowrap, tabular-nums |
| `.stars svg` | 342-347 | .72rem square, flex none, `--app-ink` colour |
| `.stars__value` | 348-352 | inline-block, min-width 3ch, text-align right |
| `a.stars:hover` / `a.stars:focus-visible` | 353-357 | border `--app`, text `--app-ink` — **scoped to a**, so the in-card span has no false affordance |
| `.tab-chip` | 358-371 | mono, min 1.7rem × 1.5rem, `--app` background, black text |

Theme variables are defined at `global.css:48-72` (light) and `74-89` (dark); per-project `--app`/`--app-ink` at `94-113`.

### 6.2 Grid surfaces

- `.app-grid` (`799-804`) and `.family-grid` (`FamilyGrid.astro:17-22`) share the hairline recipe: 1px gap, `--line` background, top+bottom border. Their cell-surface rules (`805` and `23` respectively) overpaint each child with `--bg`.
- The global analogue `.grid-hairline` / `.grid-hairline > *` (`444-451`) documents the intended pattern.

### 6.3 Media / portrait geometry

- `.media-frame` `453-457`: `aspect-ratio: 16/10` default, overflow hidden, `--bg-sunken` backdrop.
- `.media-frame--video` `465-467`: 16/9 (used by `ProjectHero.astro:62` for non-portrait heroes).
- `.media-frame--portrait` `468-470`: 9/20 (hero and `ShotGrid`).
- `.app-card__shot.media-frame--portrait` `471`: **4/5** — card-specific override; this is the "portrait card aspect 4/5" required by the design.
- `global.css:1303-1319` (reduced motion) kills reveal transforms, the shot image transition and the active/hover transforms.

### 6.4 Focus, hover and stacking

- `global.css:164-166` gives the whole card anchor a focus ring; `825` raises a focused card to `z-index: 1` so its overlapping icon and ::before accent are not overlapped by adjacent grid cells.
- `815-824` defines a 2px top accent bar scaled from 0→1 on hover/focus (`826-827`).
- `828-829` / `862-863` lift the icon 4px; `830-831` / `904-905` translate the Explore arrow up-right; `895-898` darkens the Explore label; `832` sinks the background on `:active`.
- `1205-1215` reveal transition includes `background-color 150ms ease`, so the card's own background transition (`813`) survives while the reveal animation runs.

---

## 7. Cross-file dependencies and data flow

Build time: `repositories.ts` (bare Owner/Repo per slug) → top-level await in `latest-stars.ts` (GitHub REST, optional GITHUB_TOKEN, 5s timeout, null on failure) → `projects.ts:530-534` (`project.stars = … ?? null`) → both consumers:
- `AppCard.astro:10-14` (name split, hero shot, isPortraitShot from `projects.ts:537`) → `StarCount.astro` with `interactive=false` → `<span class="badge stars" data-stars="Owner/Repo">`
- `ProjectHero.astro:5,44` → `StarCount.astro` with default `interactive=true` → `<a href="…/stargazers">`

Rendered pages: `index.astro:62` and `apps/index.astro:23` → `.app-grid` (global.css:799) → 9 AppCards; `apps/[slug].astro:13,55` → `otherProjects()` (`projects.ts:545`) → `FamilyGrid` → `.family-grid` → 8 AppCards.

Runtime (shared script, `BaseLayout.astro:126-220`): `document.querySelectorAll('[data-stars]')` → dedupe repos → localStorage `jb:stars:v1` → (first visit + no aria-busy sentinel) ? no request, build snapshot stands : returning visitor / failed build snapshot ? GET `api.github.com/repos/<repo>` → ok ? `paint()` (`144-151`) : 403/429/error ? `settleUnavailable()` (`153-159`) + shared cooldown.

Reveal (`BaseLayout.astro:82-124`) → `.js [data-reveal]` (`global.css:1205`) → `data-reveal="in"`.

Other concrete couplings:
- **Accent pipeline:** `app-<slug>` class (AppCard:18) → `--app`/`--app-ink` (global.css:94-113) → tab-chip (358), badge--accent (329), name em (870), star svg (342), ::before (815), a.stars hover (353). The page-level `app-<slug>` wrapper (`apps/[slug].astro:28`) is not needed for cards because each card carries its own class.
- **Portrait pipeline:** `projects.ts:537-538` regex → AppCard:28 class → global.css:471 4/5 override; the same helper is independently used by `index.astro:71,77`, `ProjectHero.astro:62` and `ShotGrid.astro:6,21` for their own frames.
- **Star-count identity:** `project.repo` (full URL, StarCount:8,17) vs `REPOSITORIES` (bare slug, latest-stars.ts:40) vs `data-stars` (bare slug, StarCount:19) — three representations that must stay in sync; a mismatch silently disables the build snapshot and/or client refresh.
- **No dependency on framework runtime:** no `client:*` directives, no framework renderer, no per-component scripts anywhere in these three files.

---

## 8. Bugs / defects / risks found (explicit)

Evidence basis: current source, built HTML/CSS in `dist/apps/polymath/index.html` (a representative static output), and commit diffs. Severity is relative to this static portfolio.

### B1 — MEDIUM — `FamilyGrid.astro:23`: the defensive cell-surface rule is dead CSS in built output
The `<style>` block is Astro-scoped. Built CSS is `.family-grid[data-astro-cid-ltggxmqx]>[data-astro-cid-ltggxmqx]{background:var(--bg)}`, but built cards are `<a class="app-card app-ironpulse" href="/apps/ironpulse/" aria-label="Explore IronPulse" data-reveal>` — **no scope attribute** (AppCard has no local `<style>`, so Astro adds none). The selector therefore matches nothing; the intended "every direct grid child paints --bg" defence does not apply to FamilyGrid children. The global `.app-card { background: var(--bg) }` (`global.css:811`) currently masks the symptom, which is why no grey blocks are visible today. **Fix:** write `.family-grid > :global(*) { background: var(--bg); }` (or `:global(.family-grid > *)`) in the component, or move the rule into `global.css` next to `.app-grid > *` (`805`).

### B2 — LOW/MEDIUM — `StarCount.astro:20` (and `:14`): `aria-label` on a non-interactive generic `<span>`
ARIA 1.2 prohibits naming elements with the generic role; the card variant emits `<span class="badge stars" aria-label="1 GitHub star" title="GitHub stars">` with no `role`. Some screen readers will ignore that name and expose only the visible star glyph (itself `aria-hidden`) plus the count text, losing the "GitHub star(s)" context; the interactive `<a>` variant is fine. **Fix:** for `interactive === false` give the wrapper `role="img"` (or put the label in an `.sr-only` child and drop `aria-label`), or render `role="status"` with an explicit accessible name. The client script at `BaseLayout.astro:149,157` sets the same attribute and would follow the fixed markup automatically.

### B3 — LOW — `StarCount.astro:8,17`: fragile single-string repo derivation
`project.repo.replace('https://github.com/', '')` assumes an exact lowercase scheme+host prefix and no trailing slash; any `http://`, `www.`, trailing `/`, or future non-GitHub host produces a wrong `data-stars` key and a malformed stargazers URL. There is also an implicit consistency requirement with `REPOSITORIES` (bare `Owner/Repo`) that is not enforced: if `projects.ts` and `repositories.ts` disagree, `projects.ts:533` stores `null` while the browser still fetches the mismatched key. **Fix:** centralise a `repoSlug(project.repo)` helper (or store one canonical bare slug in the data model), use `new URL()` parsing, and add a build-time assertion that every project slug maps to the same repo in both modules.

### B4 — LOW — `StarCount.astro:10` vs `BaseLayout.astro:145`: duplicated count-formatting logic
Both sites independently implement the `count >= 1000 ? (count/1000).toFixed(1) + 'k' : String(count)` formula, and the singular/plural label logic is duplicated at `StarCount.astro:20` / `BaseLayout.astro:149` and `:157`. Any future change (threshold, rounding, suffix, locale) must be made twice or the refreshed value will disagree with the server-rendered one. **Fix:** emit the raw count in a data attribute (e.g. `data-stars-count`) and have the client use one shared formatter, or hoist the formatter into a shared module imported by both the template and the inline script.

### B5 — LOW — `AppCard.astro:32-33`: declared image dimensions do not match the rendered geometry or the real assets
Every raster hero is declared `width="720" height="1600"` (9:20), but the card frame renders at `4/5` (`global.css:471`) for portrait shots and `16/10` (`453`) otherwise; actual screenshots elsewhere in the data are 1400×875 (`index.astro:77`, `ProjectHero.astro:64-65`). `global.css:459-461` forces `width/height:100%; object-fit:cover`, so this is not a visual bug with CSS on, but the pre-CSS aspect-ratio hint/CLS reservation is wrong and would produce a badly sized image if CSS failed to load. **Fix:** set width/height to the real intrinsic dimensions or to the frame ratio (e.g. 720×900 for 4/5, 720×450 for 16/10), or omit them and let `aspect-ratio` on `.media-frame` reserve the space.

### B6 — LOW — `StarCount.astro:4-7`: no exported `Props` interface; cast bypasses type checking
Unlike AppCard and FamilyGrid, StarCount declares its props inline with `as { … }`. A caller typo such as `interactivee={false}` would not be caught by Astro's prop checking. **Fix:** `export interface Props { project: Project; interactive?: boolean; }` and destructure from `Astro.props` as the other two components do.

### B7 — LOW (regression risk) — `StarCount.astro:4` / `AppCard.astro:51`: `interactive` defaults to `true`
The nested-anchor fix relies entirely on the caller remembering `interactive={false}` inside any anchor. Built output is correct today, but the unsafe default means one future copy-paste reintroduces the parser hoisting and grey blocks described in `3. **Fix:** default to `false` and make ProjectHero opt in (`interactive={true}`), or add a compile-time guard/comment on the prop and a test that asserts no `<a>` descendant exists inside `.app-card`.

### B8 — INFO — `StarCount.astro:21`: `title="GitHub stars"` on the non-interactive span
A native tooltip appears on a non-actionable badge in cards; it is harmless but redundant. **Fix:** conditionalise the title to `interactive` only, or drop it (the `aria-label`/visible text already convey the meaning).

### B9 — INFO — `AppCard.astro:11-13`: whole-word emphasis for single-token names
Names without a space (e.g. "IronPulse") end up entirely inside `<em>` and therefore fully accent-coloured (confirmed in built HTML: `<h3 class="app-card__name"> <em>IronPulse</em> </h3>`). This is a cosmetic consequence of the split rule, not a defect in current data. **Fix:** only emit `<em>` when `first` is non-empty, or accept as designed.

### B10 — INFO — `global.css:828-829 / 862-863` and `830-831 / 904-905`: duplicated hover rules
The icon-lift and arrow-translate hover/focus declarations are each written twice (identical values). No behavioural impact; consolidate during the next CSS cleanup.

### Non-findings (checked, no defect)
- **No nested anchors remain:** built HTML shows `<span class="badge stars"` inside `.app-card` and `<a class="badge stars" href="…/stargazers"` inside `.project-hero__meta`, which is a `<div>`.
- **Star values are never fabricated:** `latest-stars.ts:27-35` and `BaseLayout.astro:187-195` both choose `null`/en-dash on failure; no code path paints `0` for an unknown count.
- **Rate-limit handling is present** on both build (token + 5s timeout) and client (403/429 cooldown, 6s abort, paused workers).
- **Reduced-motion and no-JS paths are covered:** `global.css:1310` reveals cards without animation; `BaseLayout.astro:82-85` removes `.js` after 2.5 s if the reveal module fails; reveal has an IntersectionObserver-less fallback at `:122-124`.
- **Grid hairlines are correct for `app-grid`:** the global `805` rule is unscoped and matches all nine card anchors. Only the FamilyGrid copy suffers B1.

---

## 9. Evidence index

- Working tree: `src/components/AppCard.astro` (60 lines), `FamilyGrid.astro` (30), `StarCount.astro` (27) read in full; `src/styles/global.css` read in full.
- Git: `30a5c1d` (StarCount introduced as always-`<a>` and placed in AppCard), `2e283bb` (interactive prop, `<Tag>`, `interactive={false}` at the card, both `> *` rules, `a.stars` hover scoping, focus z-index), `33ec6fe` (first-visit snapshot authority), `c4fef95` (responsive sizing; no anchor change), `f732953` (earlier grid/card lineage).
- Built output: `dist/apps/polymath/index.html:31` contains the scoped `.family-grid[data-astro-cid-ltggxmqx]>[data-astro-cid-ltggxmqx]{background:var(--bg)}` rule and `:32` the unscoped card anchors used as evidence for B1 and the span/anchor split.
