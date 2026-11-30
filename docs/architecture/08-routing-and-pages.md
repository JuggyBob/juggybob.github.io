# 08 — Routing and page templates

Scope: the three route files under `src/pages/` that are assigned here —
`src/pages/apps/index.astro`, `src/pages/apps/[slug].astro` and `src/pages/404.astro` —
plus the configuration, data and component code they directly depend on. Every claim below
was checked against the current working tree (2026-11-30) and, where useful, against the
already-built `dist/` output and git history. Source files were not modified.

---

## 1. File-based routing: how each file becomes a URL

### 1.1 The relevant configuration

`astro.config.mjs` (complete file, 13 lines):

| Line | Setting | Effect on these routes |
|---|---|---|
| 1–2 | `import { defineConfig } from 'astro/config'; import sitemap from '@astrojs/sitemap';` | Astro 5 (see `package.json:17` — `"astro": "^5.6.1"`) with the sitemap integration. |
| 5 | `site: 'https://juggybob.github.io'` | Absolute base for canonical URLs, Open Graph URLs and sitemap entries. |
| 6 | `trailingSlash: 'ignore'` | Astro does **not** rewrite, add or strip trailing slashes and emits no slash-redirect pages. URLs are used exactly as written by the author. |
| 7–10 | `build: { format: 'directory', inlineStylesheets: 'auto' }` | Every page is emitted as `<route>/index.html` (directory format) instead of `<route>.html`; small component stylesheets are inlined into the generated HTML. |
| 11 | `integrations: [sitemap()]` | Generates `dist/sitemap-index.xml` + `dist/sitemap-0.xml` from the static routes. |
| 12 | `compressHTML: true` | Whitespace-minified HTML (`dist/404.html` is a single long line). |

Note that `'ignore'` is also Astro's default; declaring it explicitly documents the intent
rather than changing behaviour. Because all internal links in these pages are written **with**
a trailing slash, the author-controlled URLs and the directory output agree.

### 1.2 Route table (verified against `dist/`)

| Source file | Route pattern | Generated URL(s) | Built artifact |
|---|---|---|---|
| `src/pages/index.astro` (context only) | `/` | `https://juggybob.github.io/` | `dist/index.html` |
| `src/pages/apps/index.astro` | `/apps/` | `https://juggybob.github.io/apps/` | `dist/apps/index.html` |
| `src/pages/apps/[slug].astro` | `/apps/[slug]` (dynamic, prerendered) | `/apps/ironpulse/`, `/apps/calcsuite/`, `/apps/discount-hunter/`, `/apps/codescope/`, `/apps/pixelforge/`, `/apps/androidforge/`, `/apps/decouple-anything/`, `/apps/repro-anything/`, `/apps/polymath/` | `dist/apps/<slug>/index.html` — nine directories confirmed in `dist/` |
| `src/pages/404.astro` | special 404 template | served by the host for unmatched paths; built as `dist/404.html` | `dist/404.html` |

Mapping rules that matter here:

1. A folder + `index.astro` maps to the folder URL: `src/pages/apps/index.astro` → `/apps/`.
   With `build.format: 'directory'` this becomes `dist/apps/index.html`.
2. A bracketed filename is a dynamic segment. Because the site is fully static, the segment
   must be enumerated by `getStaticPaths()`; here that is nine `slug` values from
   `projects.ts`. Each entry produces a separate `dist/apps/<slug>/index.html`.
3. A file named `404.astro` is not a normal page route; Astro emits `404.html`, which GitHub
   Pages serves for unknown paths. It is excluded from the sitemap by the sitemap integration.
4. `trailingSlash: 'ignore'` means the canonical URLs must be written deliberately. The pages
   do this: `[slug].astro:25` passes `canonical={`/apps/${project.slug}/`}`; `/apps/` and
   `/` fall back to `Astro.url.pathname` in `BaseLayout.astro:20`. Verified in the build:
   `dist/apps/index.html` has `<link rel="canonical" href="https://juggybob.github.io/apps/">`
   and `dist/apps/polymath/index.html` has `.../apps/polymath/`.

Sitemap evidence: `dist/sitemap-0.xml` contains exactly 11 `<loc>` entries — home, `/apps/`
and the nine `/apps/<slug>/` pages. `/404/` is **not** listed, consistent with
`404.astro:9` `noindex`.

---

## 2. `src/pages/apps/index.astro` — the project index page

Complete file: 39 lines.

### 2.1 Frontmatter (lines 1–8)

Imports (lines 2–7):

- `BaseLayout` (line 2) — wraps the whole document.
- `SectionFrame` (line 3) — renders each of the three numbered sections.
- `AppCard` (line 4) — one card per project.
- `FinalCta` (line 5) — closing call to action.
- `projects` from `../../data/projects` (line 6) — the nine-item array.
- `site` from `../../data/site` (line 7) — only `site.name` is used.

### 2.2 `BaseLayout` props (lines 10–13)

```astro
<BaseLayout
  title={`Projects — ${site.name}`}
  description="All nine projects by Ivan (JuggyBob): Android apps, Windows media and analysis tools, and Rust developer utilities."
>
```

- `title` (line 11) renders as `Projects — JuggyBob` in `<title>`, `og:title` and
  `twitter:title` (`BaseLayout.astro:41,49,54`).
- `description` (line 12) feeds `<meta name="description">`, `og:description` and
  `twitter:description` (`BaseLayout.astro:42,50,55`).
- No `image`, `canonical` or `noindex` is passed, so `BaseLayout.astro:19-21` defaults apply:
  `image = '/img/og.png'` (resolved against `site.url` at line 25) and
  `canonical = Astro.url.pathname` → `/apps/`.
- Everything between lines 13 and 39 is the default slot, placed inside
  `<main id="main">` by `BaseLayout.astro:99`.

### 2.3 Section 00 — project index (lines 14–26)

```astro
<SectionFrame index="00" label="Project index" note={`${projects.length} projects`}>
```

- `SectionFrame.astro:2-7` types the props as `{ id?, index, label, note? }`; here the
  optional `id` is omitted, so `<section>` has no `id` but does get
  `data-ruler-label="Project index"` (`SectionFrame.astro:12`) for `ScrollRuler.astro:281`.
- The `note` is the **only** count in this file derived from data: `projects.length`
  → `9 projects` (line 14). It renders in the sticky eyebrow at
  `SectionFrame.astro:19`, hidden below 640px (`SectionFrame.astro:48-53`).
- `div.apps-intro.apps-intro--single` (line 15): the `--single` modifier exists because
  the home page's `.apps-intro` has a second child (`nav.icon-grid`). At ≥1280px
  `global.css:1274-1279` turns `.apps-intro` into a two-column grid with a 20rem right
  column; `global.css:1280` `.apps-intro--single { display: block; }` cancels that here,
  where there is only the text block. At smaller widths the modifier is inert.
- Heading (line 17): `<h1 class="font-display">Everything I have <em class="font-serif">built</em>.</h1>`
  — the italic word uses the serif face for the "paper/ink" typographic contrast.
- Lede (lines 18–20): `class="lede"` with an inline `margin-top:1.5rem`; copy invites the
  visitor to select a card.
- Grid (lines 23–25): `div.app-grid` with `margin-top:3rem`, containing
  `{projects.map((project) => <AppCard project={project} />)}` (line 24). The CSS at
  `global.css:799-805` makes it a 1px hairline grid (gap 1px, `background: var(--line)`,
  children `background: var(--bg)`); columns are 1 at <640px, 2 at ≥640px
  (`global.css:1239`), 3 at ≥1024px (`global.css:1266`) and again 3 at ≥1280px
  (`global.css:1273`).
- `AppCard.astro:17-60` turns each project into an `<a href="/apps/<slug>/">` with the
  hero shot, icon, split name, tagline, platform/licence badges and `StarCount`. Its
  `data-reveal` attribute (line 21) is picked up by the observer in `BaseLayout.astro:105-120`.

### 2.4 Section 01 — category feature grid (lines 28–34)

- `index="01"`, `label="By category"`, `note="Android · Windows · developer tools"`.
- `div.feature-grid` carries `data-reveal-group` (line 29). **No JS or CSS consumes
  `data-reveal-group`** (verified by a repository-wide search: only lines 29 here,
  `FeatureGrid.astro:7`, `ShotGrid.astro:9` and `index.astro:68`); the reveal script in
  `BaseLayout.astro:105` observes `[data-reveal]` only. The attribute is a harmless marker.
- Three hard-coded `.feature-cell` blocks, each with `data-reveal` and a
  `<p class="hud-label text-faint">` category label:
  - line 30 — Android / "Apps": IronPulse, Calculator Suite, Discount Hunter.
  - line 31 — Windows / "Desktop": CodeScope, PixelForge.
  - line 32 — "Rust & Python" / "Developer tools": AndroidForge, Decouple Anything,
    Repro Anything, Polymath.
  These nine names correspond exactly to the `category` values in `projects.ts:71-527`,
  but they are prose, not derived from the data (see finding B1).
- `.feature-grid` becomes three columns at ≥640px (`global.css:1243`); below that it is a
  single stacked column (`global.css:982-985`).

### 2.5 Section 02 — closing CTA (lines 36–38)

`index="02"`, `label="Start exploring"`, `note="Free to explore"`; the slot is just
`<FinalCta />`. `FinalCta.astro:5-13` supplies the "Nine projects. One maintainer." block,
a `/apps/` button and a `site.github` button (`target="_blank" rel="noopener noreferrer"`).
This is the same component used as the final section of every `[slug]` page and of the home
page, so the index page ends identically to a project page.

---

## 3. `src/pages/apps/[slug].astro` — nine generated project pages

Complete file: 63 lines.

### 3.1 `getStaticPaths()` (lines 12–14)

```astro
export function getStaticPaths() {
  return projects.map((project) => ({ params: { slug: project.slug }, props: { project } }));
}
```

- Import at line 10: `{ projects, otherProjects }`.
- One path per project → **nine** pages. `params.slug` is the dynamic segment; `props.project`
  is the full `Project` object so the template needs no lookup by slug.
- Slugs in `projects.ts` (lines 73,123,175,224,271,322,370,423,475): `ironpulse`,
  `calcsuite`, `discount-hunter`, `codescope`, `pixelforge`, `androidforge`,
  `decouple-anything`, `repro-anything`, `polymath`. All are URL-safe kebab-case and match
  the `href={`/apps/${project.slug}/`}` links emitted by `AppCard.astro:19`, the home
  `icon-grid`, `[slug].astro:53` and `404.astro:19`.
- Verified output: nine `dist/apps/<slug>/index.html` files, no extra or missing directory.

### 3.2 Props typing and derived values (lines 16–18)

- Line 16: `const { project } = Astro.props as { project: (typeof projects)[number] };`
  — the cast gives the template the `Project` interface of `projects.ts:32-66`
  (`slug`, `index`, `name`, `category`, `status`, `kind`, `tagline`, `headline`,
  `summary`, `accent`, `hero`, `shots`, `features`, `platforms`, licence fields,
  optional `downloads`/`stars`/`crate`/`terminal`/`note`). Astro can infer these props
  from `getStaticPaths`, so the explicit cast is redundant but currently correct (B5).
- Line 17: `const family = otherProjects(project.slug);` — `projects.ts:546` defines
  `otherProjects` as `projects.filter((item) => item.slug !== slug)`, i.e. the eight
  *other* projects, in the original `projects.ts` order, not sorted by similarity.
- Line 18: `const screenNote = project.shots.length ? `${project.shots.length + 1} captures` : 'Command line';`
  — `+1` counts the hero image (`ProjectHero.astro:57-81`) plus the shots rendered by
  `ShotGrid`. For `polymath` (`projects.ts:497` `shots: []`) the note reads "Command line".
  `ShotGrid.astro:5` defaults `start = 2`, so screenshot numbering begins at "02", which
  makes the total count consistent with the hero being "01" (`ProjectHero.astro:79`).

### 3.3 `BaseLayout` props (lines 21–26)

- `title={`${project.name} — ${project.tagline}`}` (line 22) — e.g.
  `Polymath — A local checkup for coding agents and models.`, verified in
  `dist/apps/polymath/index.html`.
- `description={project.summary}` (line 23) — the long summary from `projects.ts`.
- `image={project.hero.src}` (line 24) — overrides the default `/img/og.png`; for
  `polymath` this is `/img/polymath/icon.png` (`projects.ts:492-493`), verified as the
  `og:image` in the built page (B3).
- `canonical={`/apps/${project.slug}/`}` (line 25) — explicit, trailing-slash-terminated;
  coincides with `Astro.url.pathname` but does not depend on the `trailingSlash` setting.

### 3.4 The `app-<slug>` wrapper (line 27)

`<div class={`app-${project.slug}`}>` wraps all six sections. This class is the per-project
theming hook: global styles use `var(--app, var(--accent))` / `var(--app-ink, var(--accent-ink))`
(e.g. `global.css:365,794` and `GetIt.astro:51`). `AppCard.astro:18` and the home icon tiles
use the same `app-<slug>` class so cards inherit the same accent treatment as their detail page.

### 3.5 The six `SectionFrame` blocks and the index arithmetic

`project.index` is a two-character string `"01"`…`"09"` (`projects.ts:34,74,124,176,225,272,323,371,424,476`).
Each subsequent section index is computed with
`String(Number(project.index) + N).padStart(2, '0')`, where `N = 1…5`. Because `index`
is numeric-coerced, the page for `09` (Polymath) ends at `14`; the `padStart` is a no-op for
the two-digit results but keeps the format stable if an index were ever a single digit.
Highest emitted index is 14 — no overflow or wrap.

| # | Source lines | index expression | label / note | Slot content |
|---|---|---|---|---|
| 1 | 28–30 | `project.index` (`"01"`…`"09"`) | `project.name` / `project.category` | `<ProjectHero project={project} />` |
| 2 | 32–34 | `index + 1` | "Highlights" / `project.status` | `<FeatureGrid features={project.features} />` |
| 3 | 36–44 | `index + 2` | "Screens" / `screenNote` | conditional: `<ShotGrid shots={project.shots} />` or the no-GUI copy (see 3.7) |
| 4 | 46–48 | `index + 3` | "Get it" / `project.platforms` | `<GetIt project={project} />`; carries `id="get-it"` |
| 5 | 50–56 | `index + 4` | "The others" / literal "Eight more projects" | manual `.section-head` (h2 + `/apps/` link) plus `<FamilyGrid projects={family} />` |
| 6 | 58–60 | `index + 5` | "Explore" / literal "Free to explore" | `<FinalCta />` |

Each `SectionFrame` emits the sticky eyebrow (`SectionFrame.astro:12-21`) showing
`index / label` on the left and `note` on the right (hidden <640px). Only section 4 passes
an `id`, so only it is an anchor target.

### 3.6 The `id="get-it"` anchor (line 46)

`ProjectHero.astro:27` renders `<a class="btn btn--primary hud-label" href="#get-it">Get {project.name}</a>`.
Line 46 supplies the matching target. Git history shows this was a **fix**, not an original
feature: commit `2e283bb` ("fix: polish portfolio animations and responsive styling",
2026-11-30) changed
`<SectionFrame index={String(Number(project.index) + 3)...}>`
to `<SectionFrame id="get-it" index={...}>` in the same diff that removed the duplicate
TerminalPanel. Without that `id`, the primary CTA on all nine pages scrolled nowhere.

### 3.7 CLI-only projects: the removed TerminalPanel and its replacement copy

History (commit `f732953`, "Rebuild the portfolio around all nine projects") originally had,
in the Screens section:

```astro
project.shots.length ? (<ShotGrid shots={project.shots} />) : (<TerminalPanel project={project} />)
```

and imported `TerminalPanel` on line 6. Since `ProjectHero.astro:55-87` **also** renders a
`TerminalPanel` in the hero whenever `project.shots.length === 0`, CLI-only projects
(Polymath is the only one with `shots: []`) rendered the same terminal panel **twice** on one
page. Commit `2e283bb` removed the import and the second instance and replaced it with the
single line now at line 41:

```astro
<p class="hud-label text-muted">This project has no graphical interface; the command sequence above is shown in the hero.</p>
```

Current state, therefore:

- One terminal panel per no-shot page, in `ProjectHero.astro:83-85` → `TerminalPanel.astro:8-30`.
- `TerminalPanel.astro:5` chooses the real command sequence when `project.terminal` has
  entries (`projects.ts:515-524` for Polymath) and otherwise falls back to displaying
  `project.hero.src` with the caption "Genuine captured output from the project."
  (`TerminalPanel.astro:17-28`).
- The replacement copy is accurate because the hero is Section `index` and Screens is
  `index + 2` — physically above it — and because Polymath does have `terminal` lines.
  The latent edge case (a future no-shot project without `terminal`) is recorded as B2.
- For projects **with** shots, line 38–39 renders `ShotGrid` and line 41 never runs; the
  `screenNote` then says e.g. `8 captures` for IronPulse (7 shots + hero,
  `projects.ts:95-103`).

### 3.8 Section 5 and 6 — family grid and final CTA (lines 50–60)

- Lines 51–54 hand-build the `.section-head` (`global.css:390-397`):
  `<h2 class="font-display">More from the <em class="font-serif">catalogue</em>.</h2>` and
  `<a class="hud-label text-muted" href="/apps/">All nine projects ↗</a>`.
  The `/apps/` link is the only in-page navigation back to the index.
- `<FamilyGrid projects={family} />` (line 55) → `FamilyGrid.astro:12-14` maps the eight
  projects to `AppCard`. `FamilyGrid.astro:16-30` lays them out as 1 column, 2 columns
  at ≥640px and 4 columns at ≥1024px, with 1px hairline gaps — the same visual system as
  `app-grid` on the index page but a different CSS class.
- `<FinalCta />` (line 59) closes the page exactly as on `apps/index.astro:37`.

---

## 4. `src/pages/404.astro` — not-found page

Complete file: 60 lines.

### 4.1 Frontmatter and layout props (lines 1–10)

- Imports: `BaseLayout` (line 2, note the single-dot `'../layouts/BaseLayout.astro'` because
  this file is at the pages root) and `projects` (line 3).
- `BaseLayout` receives `title="Page not found — JuggyBob"` (line 7) and
  `description="That page does not exist. Browse all nine projects instead."` (line 8).
- `noindex` (line 9) is a boolean prop; `BaseLayout.astro:44` emits
  `<meta name="robots" content="noindex" />` only when it is truthy. Verified in
  `dist/404.html`.
- No `canonical`/`image` override: `BaseLayout.astro:19-20` defaults give
  `/img/og.png` and `Astro.url.pathname`. In the static build `Astro.url.pathname` for
  this template is `/404/`, so both `canonical` and `og:url` in `dist/404.html` are
  `https://juggybob.github.io/404/` (B4).

### 4.2 Markup (lines 11–32)

- `<div class="page notfound">` (line 11) — the global `page` class supplies
  `margin-inline:auto`, `max-width: var(--page)` (80rem) and hairline side borders
  (`global.css:374-378`); `notfound` supplies the local spacing (see 4.3).
- Lines 12–14: `404 / Not found` eyebrow, `<h1>That page is not here.</h1>` and a lede
  explaining the link may be old and that everything on the site is listed below.
- `<ul class="notfound-list">` (lines 15–30) maps **all nine** projects
  (`projects.map` at line 17), with the same `/apps/<slug>/` href pattern used everywhere
  else (line 19). Each `<li><a>` contains:
  - `<img src={project.icon} alt="" width="40" height="40" loading="lazy" decoding="async" />`
    (line 20) — decorative (empty `alt`), dimensions overridden to 2.25rem by CSS at line 56.
  - a `<span>` with `<strong>{project.name}</strong>` and
    `<small>{project.category}</small>` (lines 21–24) — note this page shows the
    *category*, whereas the old 404 showed the tagline.
  - a trailing `<span class="hud-label text-faint">↗</span>` (line 25) as the arrow affordance.
  Because there is no `<Icon>` component here, the arrow is a literal glyph.
- Line 31: a separate `<a class="btn btn--secondary hud-label" href="/">Back to the homepage</a>`
  outside the list (and therefore outside the 3-column grid), with `margin-top:2rem`.
- The page uses no `SectionFrame`: it is a flat layout inside `<main>`, and it does not use
  `data-reveal`, so the reveal observer in `BaseLayout.astro:105` finds nothing to animate
  here.

### 4.3 Inline `<style>` (lines 35–60) — responsive grid and gutter fix

Astro scopes this stylesheet to the component and `inlineStylesheets: 'auto'`
(`astro.config.mjs:9`) inlines it into the page head.

| Lines | Rule | Purpose |
|---|---|---|
| 36 | `.notfound { padding-block: clamp(4rem, 9vw, 7rem); padding-inline: var(--gutter); }` | Vertical rhythm plus the **gutter fix** (see below). |
| 37–44 | `.notfound-list { display:grid; gap:1px; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); background: var(--line); border: 1px solid var(--line); margin-top: 2.5rem; }` | Hairline grid: the 1px gap reveals the `--line` background through the cells. |
| 45–47 | `@media (min-width: 768px) { .notfound-list { grid-template-columns: repeat(3, minmax(0, 1fr)); } }` | At tablet widths the nine projects lock to a tidy 3×3 grid; below that, auto-fit decides 1–3 columns depending on width. |
| 48 | `.notfound-list li { background: var(--bg); }` | Masks the grid background so only gaps show as borders. |
| 49–54 | `.notfound-list a { display:flex; align-items:center; gap:0.85rem; padding:1rem; }` | Icon + text + arrow row. |
| 55 | hover → `background: var(--bg-raised)` | Restrained feedback. |
| 56–59 | image sizing, `strong`/`small` display, `a > span:last-child { margin-left:auto; }` | Pushes the arrow to the far right. |

**404 gutter fix (history).** The original version of line 36 (commit `f732953`) was
`.notfound { padding-block: clamp(4rem, 9vw, 7rem); }`. The global `.page` class does
**not** add horizontal padding — that is the job of the separate `.page-pad` class
(`global.css:379-381`), which this page does not use. Consequently text touched the
`--page` border rails. Commit `2e283bb` added `padding-inline: var(--gutter)` to the
local rule and, in the same change, added the ≥768px three-column rule. `--gutter` is
1.5rem by default, 1.25rem below 640px and 2rem from 640px upward (`global.css:70,1224,1238`),
so the fix tracks the site's responsive gutter tokens.

---

## 5. Data flow from `projects.ts` into all three routes

### 5.1 Module graph (build time)

```
src/data/repositories.ts  ─┬─> latest-releases.ts (top-level await, fetch GitHub)
                           └─> latest-stars.ts    (top-level await, fetch GitHub)
                                      │
                                      v
src/data/projects.ts  (projects array + in-place enrichment loop, lines 530-534)
        ├──> src/pages/apps/index.astro        (map → AppCard)
        ├──> src/pages/apps/[slug].astro       (getStaticPaths → 9 pages; otherProjects)
        ├──> src/pages/404.astro               (map → icon links)
        └──> src/pages/index.astro (context)    (icon grid + AppCards)
                 │
                 v
   AppCard / FamilyGrid / ProjectHero / FeatureGrid / ShotGrid /
   GetIt / TerminalPanel / StarCount  →  BaseLayout → SiteNav/SiteFooter/ScrollRuler
```

### 5.2 What `projects.ts` contributes

- `Project`/`Shot`/`Feature`/`Headline` interfaces (lines 15–66) type every consumer.
  `AppCard.astro:2`, `FamilyGrid.astro:2`, `ProjectHero.astro:2`, `FeatureGrid.astro:2`,
  `ShotGrid.astro:2`, `GetIt.astro:2` and `TerminalPanel.astro:2` import these types.
- `projects` (lines 71–527): nine literal records, each with `slug`, `index`, `name`,
  `category`, `status`, `kind`, `tagline`, `headline`, `summary`, accent colours,
  `icon`, `hero`, `shots`, six `features`, `platforms`, licence facts, `version`,
  `repo`, `issues`, `releases`, `docs`; optional `crate`, `terminal`, `note`,
  `downloads`, `stars` as appropriate.
- Enrichment loop (lines 530–534): for each project, `version` is replaced by the latest
  GitHub release version when available and `stars` is set from the build-time snapshot
  (`null` when unavailable). This runs once when the module is first imported, so all routes
  in the same build see identical values. `GetIt.astro:63,90-101` renders the resulting
  version/downloads; `StarCount.astro:8-10` renders the star snapshot.
- Helpers: `isPortraitShot` (lines 537–538, used by `AppCard.astro:3,28`,
  `ProjectHero.astro:3,62`, `ShotGrid.astro:3,21`), `bySlug` (540–544) and `otherProjects`
  (546, used by `[slug].astro:10,17`).

### 5.3 Per-route consumption

| Route | Data used | Rendering path |
|---|---|---|
| `apps/index.astro` | `projects` (all nine), `site.name` | `projects.map` → `AppCard` (line 24); `projects.length` in the section note (line 14); hard-coded category prose (lines 30–32). |
| `apps/[slug].astro` | one `project` per path, `otherProjects` | `getStaticPaths` (13) passes the object; props feed `BaseLayout` (22–25), `project.index` drives six section indices (28–58), `project.shots` drives the Screens branch (38–42), `family` feeds `FamilyGrid` (55). |
| `404.astro` | `projects` (all nine) | `projects.map` → icon/name/category links (17–28). No SectionFrame, no data-derived counts. |

The data is entirely compile-time: no route fetches anything in the browser. The only
client-side network activity is the progressive star refresh in `BaseLayout.astro:126-224`
(`fetch` to `api.github.com` at line 172), guarded by a localStorage cache and rate-limit
cooldown, which merely repaints `[data-stars]` values already present in the HTML.

---

## 6. Why no client router is needed

1. **All content is known at build time.** The site is 11 canonical HTML documents plus a
   404; even the "dynamic" route is fully prerendered by `getStaticPaths()`. There is no
   server to call and no per-user state that would benefit from an SPA shell.
2. **Navigation is ordinary anchors.** `AppCard.astro:19`, `[slug].astro:53`, `404.astro:19,31`,
   `FinalCta.astro:10-11`, `ProjectHero.astro:27-32`, `GetIt.astro:64-98` and `SiteNav.astro:11,22,41,53`
   all use plain `href` values. A repository-wide search found **no** `ClientRouter`,
   `ViewTransitions`, `astro:transitions` or `navigate()` usage.
3. **Host constraints.** The site is deployed as a static GitHub Pages site
   (`astro.config.mjs:5`). A history-API client router would need rewrite rules for deep
   links such as `/apps/polymath/`; with `trailingSlash: 'ignore'` and directory output the
   host already maps those URLs straight to `index.html` files with no rewriting.
4. **Enhancements are page-local.** Theme switching, reveal-on-scroll, the mobile nav and
   the optional star refresh live in `BaseLayout.astro:64-92,103-124,126-224` and
   `SiteNav.astro:88-134`; they reinitialise on each full load and do not depend on preserved
   SPA state. Full document loads are cheap because the pages are small, pre-compressed and
   mostly static markup.

---

## 7. Cross-file dependency matrix

| Component / module | Used by (assigned routes) | What it consumes | Relevant behaviour |
|---|---|---|---|
| `layouts/BaseLayout.astro` | all three | `title`, `description`, optional `image`, `canonical`, `noindex` | Document shell, SEO/social tags, canonical, noindex, default slot in `<main>`, inline enhancement scripts. |
| `components/SectionFrame.astro` | `apps/index.astro` ×3, `[slug].astro` ×6 | `index`, `label`, `note?`, `id?` (`[slug]` line 46 only) | Sticky `index / label` eyebrow, `data-ruler-label`, default slot. |
| `components/AppCard.astro` | `apps/index.astro:24`; indirectly via `FamilyGrid` on `[slug]` | `Project`, `isPortraitShot`, `StarCount`, `site`-independent | `/apps/<slug>/` link, hero shot, badges, `data-reveal`. |
| `components/FinalCta.astro` | `apps/index.astro:37`, `[slug].astro:59` | `site.github` | Closing block with `/apps/` and GitHub buttons. |
| `components/ProjectHero.astro` | `[slug].astro:29` | `Project`, `isPortraitShot`, `TerminalPanel`, `StarCount` | Hero title (headline before/accent/after), action buttons incl. `#get-it`, metadata, share bar, screenshot **or** terminal panel. |
| `components/FeatureGrid.astro` | `[slug].astro:33` | `Feature[]` | `<ol>` of six numbered `data-reveal` cells. |
| `components/ShotGrid.astro` | `[slug].astro:39` | `Shot[]`, `isPortraitShot`, default `start = 2` | Full-size clickable figures, numbering from 02, portrait/wide/full layout logic. |
| `components/GetIt.astro` | `[slug].astro:47` | `Project` (`kind`, `downloads`, `crate`, `version`, `note`) | Kind-specific label/body/checks; Polymath special case uses `docs` as primary target; version panel, link list, prebuilt binaries. |
| `components/FamilyGrid.astro` | `[slug].astro:55` | eight `Project` objects, reuses `AppCard` | 1/2/4-column hairline grid. |
| `components/TerminalPanel.astro` | indirectly via `ProjectHero.astro:4,84` (removed from `[slug]`) | `project.terminal`, `project.hero` | Real command sequence when present, otherwise hero image; caption switches accordingly. |
| `components/StarCount.astro` | indirectly via `AppCard:4,51` and `ProjectHero:5,44` | `project.stars`, `repo` | Build snapshot with `aria-busy`, updated by `BaseLayout`'s client script. |
| `components/SiteNav.astro`, `SiteFooter.astro`, `ScrollRuler.astro` | indirectly via `BaseLayout:3-5,98-101` | `site`, `navLinks`, `Astro.url.pathname` | Nav active state uses `current.startsWith('/apps/')`, so Projects is highlighted on both `/apps/` and all nine detail pages. |
| `data/projects.ts` | all three, directly | `latestReleases`, `latestStars` | Single source of truth; enrichment at import time. |
| `data/site.ts` | `apps/index.astro:7`, indirectly via `BaseLayout`, `FinalCta`, `SiteNav` | — | `site.name`, `site.url`, `site.github`, `navLinks`. |
| `styles/global.css` | indirectly via `BaseLayout:2` | `--gutter`, `--page`, `--line`, `--bg`, `--bg-raised`, `--app-ink` | Defines `.page`, `.page-pad`, `.section-body`, `.section-head`, `.app-grid`, `.feature-grid`, `.apps-intro(--single)` and all responsive breakpoints used above. |

---

## 8. Bugs / defects / risks found (explicit)

Findings are ordered by severity. "Evidence" cites the current file:line or the verified
build output; git hashes refer to the checked-out history.

### B1 — Medium: hard-coded "nine"/"eight" copy and project name lists can drift from `projects.ts`

- Evidence:
  - `apps/index.astro:14` uses the dynamic `projects.length`, but the same page hard-codes
    `"All nine projects"` in its description (line 12), `"Nine independent projects"` in the
    lede (line 19), and enumerates names in three category cells (lines 30–32).
  - `[slug].astro:50` uses literal `note="Eight more projects"` while `family` is computed
    dynamically at line 17; `[slug].astro:53` says "All nine projects".
  - `404.astro:8` says "Browse all nine projects"; `FinalCta.astro:7` says "Nine projects";
    `SiteNav.astro:53` says "Browse all nine projects".
- Impact: adding/removing a project keeps routing correct (getStaticPaths/map are data-driven)
  but leaves user-visible text and metadata lying. The mixed dynamic/static approach in one
  file (`apps/index.astro:14` vs 12/19/30–32) makes drift easy to miss.
- Proposed fix: derive the count strings from `projects.length` and
  `otherProjects(project.slug).length`; generate the category cells by grouping
  `projects` on `category`/`kind` rather than spelling out names.

### B2 — Low: "command sequence above" copy is unsafe for a future no-shot project without `terminal`

- Evidence: `[slug].astro:41` asserts a command sequence is in the hero;
  `ProjectHero.astro:82-85` shows `TerminalPanel` for *any* zero-shot project;
  `TerminalPanel.astro:5,14-25` only renders commands when `project.terminal` has entries,
  otherwise it displays `project.hero.src` with the caption "Genuine captured output from the project."
- Today only `polymath` has `shots: []` (`projects.ts:497`) and it does have `terminal`
  (`projects.ts:515-524`), so the copy is currently true. A new CLI project without
  `terminal` would show an image but claim a command sequence is above.
- Proposed fix: branch on `project.terminal?.length` in `[slug].astro:38-42` and in
  `ProjectHero.astro:82-86`, with a neutral fallback sentence when neither shots nor a
  terminal sequence exist.

### B3 — Low: social preview image for CLI/no-GUI pages is a small non-social asset

- Evidence: `[slug].astro:24` passes `image={project.hero.src}` for every page;
  `projects.ts:492-496` sets Polymath's `hero` to `/img/polymath/icon.png`, and
  `dist/apps/polymath/index.html` contains
  `og:image` = `https://juggybob.github.io/img/polymath/icon.png` (square icon, not a
  1200×630 card). `decouple-anything` uses a `.svg` terminal capture
  (`projects.ts:387-391`) and `repro-anything` a `.webp` demo (440–444).
- Impact: degraded link unfurls on social/chat clients; no functional breakage.
- Proposed fix: add an optional `ogImage` to `Project` and use a generated social card per
  project, falling back to `/img/og.png`.

### B4 — Low: 404 canonical/og:url point at `/404/` for every missing URL

- Evidence: `404.astro:6-10` passes no `canonical`; `BaseLayout.astro:20` defaults to
  `Astro.url.pathname`; verified `dist/404.html` has
  `<link rel="canonical" href="https://juggybob.github.io/404/">` and the same `og:url`.
  GitHub Pages serves that file for arbitrary missing paths.
- Impact: search engines may see many different missing URLs advertise one canonical. This
  is largely neutralised by `noindex` (`404.astro:9` → `BaseLayout.astro:44`), so severity
  is low.
- Proposed fix: let `BaseLayout` omit `canonical`/`og:url` when `noindex` is true, or pass
  `canonical={site.url}` explicitly on the 404 page.

### B5 — Low: props cast bypasses Astro's inferred prop checking

- Evidence: `[slug].astro:16` uses `as { project: (typeof projects)[number] }` while
  `getStaticPaths()` at line 13 supplies the actual props. Correct today, but a future edit
  that changed `props` in `getStaticPaths` would not be caught by this cast.
- Proposed fix: rely on Astro's inferred `Astro.props` type from `getStaticPaths`, or add a
  runtime shape guard in the frontmatter.

### B6 — Informational: `data-reveal-group` is a no-op attribute

- Evidence: `apps/index.astro:29` (also `FeatureGrid.astro:7`, `ShotGrid.astro:9`,
  `index.astro:68`) sets it, but a repository-wide search finds no CSS rule or script that
  reads it; `BaseLayout.astro:105` observes only `[data-reveal]`.
- Impact: none — the individual cells still animate. Either remove the attribute or
  implement group-level stagger logic.

### B7 — Informational risk: slashless URLs rely on host normalisation

- Evidence: `astro.config.mjs:6` `trailingSlash: 'ignore'` + line 8 directory output. All
  author-generated links use trailing slashes (`AppCard.astro:19`, `[slug].astro:25,53`,
  `404.astro:19`, `FinalCta.astro:10`), so the site itself is consistent. Incoming legacy
  links like `/apps/polymath`, however, are not redirected by Astro and depend on the host
  adding the slash.
- Proposed fix: switch to `trailingSlash: 'always'` if strict canonicalisation is wanted, or
  keep as-is and document the host requirement (GitHub Pages already normalises directory
  requests).

### B8 — Informational: nav "About" link can never be marked current

- Evidence: `SiteNav.astro:5-6` compares `href === '/#about'` to
  `Astro.url.pathname`, which never contains a hash. On `/apps/` and all nine detail pages
  the Projects link is correctly active via `current.startsWith('/apps/')`, so this only
  affects the `#about` link on the home page.
- Proposed fix: treat hash links specially (e.g. compare against `site.url + href` and read
  the fragment client-side) or drop `aria-current` for hash links.

### Resolved defects worth recording (not open bugs)

- **Duplicate TerminalPanel on CLI pages** — originally both `ProjectHero.astro:55-87` and
  the `[slug]` Screens section rendered it; commit `2e283bb` removed the second import and
  instance and introduced the replacement copy at `[slug].astro:41` (see 3.7).
- **Dead `#get-it` anchor** — fixed in the same commit by adding `id="get-it"` to
  `[slug].astro:46`, matching `ProjectHero.astro:27`.
- **404 content touching the rails** — fixed in `2e283bb` by adding
  `padding-inline: var(--gutter)` at `404.astro:36` (see 4.3).
- **"Free and open source" → "Free to explore"** — `[slug].astro:58` was corrected in
  `30a5c1d` to match `FinalCta.astro:6`, avoiding an inaccurate claim about licences.

### Checks that found no defect

- No stale or mismatched slug: every `/apps/<slug>/` href generator uses the same
  `project.slug` field that `getStaticPaths()` consumes; the nine built directories match
  the nine array entries one-for-one.
- No section-index overflow: max computed index is `09 + 5 = 14` (Polymath), formatted as
  `"14"`; no duplicated or negative indices.
- No missing anchor target: the only in-page hash link (`#get-it`) has exactly one matching
  `id` per generated page.
- No client router: no `ClientRouter`/`ViewTransitions`/`astro:transitions`/`navigate()`
  usage anywhere in `src/`.
- No sitemap defect: `dist/sitemap-0.xml` lists 11 URLs (home, index, nine projects) and
  correctly omits the `noindex` 404.
