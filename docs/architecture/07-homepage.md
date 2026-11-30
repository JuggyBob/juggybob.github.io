# 07 — Homepage (`src/pages/index.astro`)

> Scope: read-only archaeological record of the Astro 5 static homepage at
> `A:\Projects\Active\JuggyBobWebsite\src\pages\index.astro` (119 physical lines; 113 non-blank).
> Every claim comes from the file itself and the components/data/styles it imports.
> Cross-checks: `src/components/*`, `src/data/*`, `src/styles/global.css`,
> `src/layouts/BaseLayout.astro`, and committed build output in `dist/index.html`.
> No source file was modified.

---

## 1. Frontmatter (lines 1–11) — imports and purpose

| Line | Import | Purpose on this page |
|---|---|---|
| 2 | `BaseLayout` from `../layouts/BaseLayout.astro` | Page shell: head metadata, skip link, `SiteNav`, `<main id="main">`, `SiteFooter`, `ScrollRuler`, and two inline client scripts (reveal observer + live GitHub stars). |
| 3 | `SectionFrame` from `../components/SectionFrame.astro` | All four numbered section wrappers: chrome, sticky eyebrow, ruler label, corner ticks. |
| 4 | `Orbit` from `../components/Orbit.astro` | Decorative animated icon galaxy mounted in the hero. |
| 5 | `AppCard` from `../components/AppCard.astro` | The nine project cards in Section 01. |
| 6 | `FinalCta` from `../components/FinalCta.astro` | Entire body of Section 04. |
| 7 | `SocialLinks` from `../components/SocialLinks.astro` | Social/email list in the second About cell, in `compact` mode. |
| 8 | `projects` from `../data/projects.ts` | Single source of truth: 9 `Project` objects driving icons, cards and screen figures. |
| 9 | `isPortraitShot` from `../data/projects.ts` | Path-based portrait heuristic used for framing in Sections 01 and 02. |
| 10 | `site` from `../data/site.ts` | `site.title`/`site.description` into `BaseLayout`; `site.github` into three CTA links. |

**Not imported:** `ShotGrid.astro`. The homepage hand-rolls a near-duplicate of that component (§5, Finding F-5).

Line 13 passes only `title` and `description`; `BaseLayout` defaults `canonical` to `/` at the root path and injects OG/Twitter/JSON-LD metadata from `site`. `astro.config.mjs` sets `site: https://juggybob.github.io`, `trailingSlash: ignore`, `build.format: directory` — absolute links `/apps/`, `/#about`, `/apps/[slug]/` resolve at the site root.

---

## 2. Section-by-section walkthrough

### 2.1 Hero — lines 14–40

    <section class="hero" data-ruler-label="JuggyBob">
      <Orbit />
      <div class="page hero-inner"> … </div>
    </section>

* **Wrapper (14):** `section.hero` is `position: relative; overflow: hidden` (global.css:607–610). `data-ruler-label="JuggyBob"` is read by `ScrollRuler.astro`: its script collects every `[data-ruler-label]` in document order and builds one animated letter group per element. The five groups here are **JuggyBob, The projects, Selected screens, About Ivan, Start exploring** (hero + four `SectionFrame` labels). Labels are uppercased and whitespace-collapsed; spaces are skipped when building letters, so "JuggyBob" becomes eight rail letters.
* **Orbit mount (15):** `<Orbit />` precedes `.hero-inner` in DOM order. `Orbit` renders `.galaxy[aria-hidden="true"]` → `.galaxy__rig` → 6 × `.galaxy__arm` → 6 × `.galaxy__travel` → `.galaxy__upright` → `<img>`, plus `.galaxy__scrim`. With `arms = [0..5]`, `slots = [0..5]` and `projects[(arm * 6 + slot) % projects.length]` there are **36 icon nodes**; with 9 projects each icon appears exactly **four** times. Inline styles set `--arm:N` (rotation `N * 60deg`, global.css:648) and `--delay:<negative>s` from `delay(arm, slot) = -(slot*17.5 + arm*13.3).toFixed(1)`, dephasing the two 105 s loops (`galaxy-spiral`, `galaxy-upright`) so icons are born blurred/small at the centre, spiral out to `--far`, and counter-rotate upright. Images are `loading="eager"`, `decoding="async"`, `alt=""`; wrapper is `aria-hidden`. Galaxy is `z-index: 0` behind wordmark/copy (`z-index: 2`), radially masked (635–640) with a radial scrim at `z-index: 2` (629–633). At ≤1023 px a linear mask and 0.6 image opacity; at ≤639 px only three arms and 2.75 rem icons; with reduced motion `.galaxy { display: none }` (1312).
* **Inner layout (16):** `.page.hero-inner` is a centred grid (`align-content: center; justify-items: center; text-align: center`), `min-height: calc(100svh - var(--nav-h))` (global.css:611–618), capped at 56 rem from 1280 px (1282).
* **Wordmark (17–21):** see §3.
* **Hero copy (22–38):**
  * `<h1 class="font-display">Nine <em class="font-serif">independent</em> software projects.</h1>` (23) — the **only `h1`**. `.font-display` = Archivo, weight 620, `font-stretch: 118%`, tight tracking; `.font-serif` = italic Georgia. `.hero-copy h1` overrides size to `clamp(1.85rem, 4vw, 3rem)` (723–725).
  * `<p class="lede">` (24–27): identity blurb — Ivan, 16, builds/maintains everything as JuggyBob using AI-assisted workflows; lists Android apps, a Windows media studio, a code analyser and Rust tools for AI agents. `.lede` max-width 42 rem, muted (236–240).
  * `.hero-actions` (28–31): primary `btn btn--primary hud-label` → `/apps/` ("Explore all nine projects"); secondary `btn btn--secondary hud-label` → `site.github` with `target="_blank" rel="noopener noreferrer"` ("View on GitHub"). Column below 640 px, row with wrap from 640 px (726–731, 1242).
  * `.hero-meta.hud-label` (32–36): three spans — `Android · Windows · CLI`, `Mixed licences`, `Single maintainer` — wrapped, centred, faint (734–740).
  * `<a class="hero-link hud-label" href="/#about">About Ivan ↓</a>` (37): jump to the `about` section id from Section 03; also mirrored by `site.navLinks`. Underlined with hover/focus colour transition (742–750, 1292–1299).
### 2.2 SectionFrame 01 — “The projects” (lines 42–65)

Props: `id="projects"`, `index="01"`, `label="The projects"`, `note="Nine projects · one maintainer"`. `SectionFrame.astro:12–26` emits `section.section#projects[data-ruler-label="The projects"]` with two decorative `.tick.tick-half.tick--tl/.tick--tr` spans (`aria-hidden`), a **sticky** `.section-eyebrow` holding `<h2 class="hud-label text-muted">01 / The projects</h2>` and a note `<p class="hud-label text-faint section-eyebrow-note">` (hidden below 640 px), then `.section-body` with the slot. Eyebrow sticks at `top: var(--nav-h)`, `z-index: 30`, blurred translucent background (SectionFrame.astro:33–53).

Slot content:

1. `.apps-intro` (43–60), two children:
   * Left `<div>` (44–49): `<h2 class="font-display">A small catalogue of <em class="font-serif">finished</em> work.</h2>` (45) and a `.lede` with inline `style="margin-top:1.5rem"` (46–48) stating each project was designed, tested and released using AI-assisted workflows, inviting readers to see screenshots and source.
   * Right `<nav class="icon-grid" aria-label="Project icons">` (50–59): nine anchors `.icon-tile.app-[project.slug]` → `/apps/[slug]/`, each with `<img alt="" width="80" height="80" loading="lazy" decoding="async">` from `project.icon` and `<span class="hud-label">{project.name}</span>`. The `app-*` class is functional: global.css:93–112 defines `--app`/`--app-ink` per slug (plus dark-theme overrides) and `.icon-tile:hover/focus-visible span` uses `var(--app-ink, var(--accent-ink))` (788–795). Grid: 3 columns, centred, 1 rem/0.75 rem gaps (755–760); ≥768 px larger tiles/gaps; ≥1280 px `.apps-intro` becomes 2 columns with a 20 rem icon rail (1257–1259, 1274–1281).
2. `.app-grid` (62–64) with inline `style="margin-top:3rem"`: `projects.map((project) => <AppCard project={project} />)` — all nine in data order. Hairline grid: 1 column default, 2 from 640 px, 3 from 1024 px (799–805, 1239, 1266/1273).

`AppCard.astro` supplies per project: outer `<a class="app-card app-[slug]" href="/apps/[slug]/" aria-label="Explore [name]" data-reveal>`; `.app-card__head` with `tab-chip` index and category; `.app-card__shot.media-frame` (+ `media-frame--portrait` when `isPortraitShot(shot.src)`), with vector-aware 256×256 for `.svg` vs 720×1600 otherwise; project icon; `<h3 class="app-card__name">` with the last word in `<em>`; tagline; badges for `platforms`, `licenseClass` (`title={license}`) and a non-interactive `StarCount`; `.app-card__explore` arrow affordance. `StarCount` renders `<span class="badge stars">` with `data-stars`, `aria-label` and a value refreshed by `BaseLayout`’s idle-time GitHub fetch.

### 2.3 SectionFrame 02 — “Selected screens” (lines 67–90)

Props: `id="screens"`, `index="02"`, `label="Selected screens"`, `note="Genuine captures"`. Same chrome; scroll-ruler label "Selected screens".

Slot content: `<div class="shot-grid" data-reveal-group>` (68–89) maps **`projects.slice(0, 4)`** (70): IronPulse, Calculator Suite, Discount Hunter, CodeScope. For each:

* `<figure class={…} data-reveal>` (71). Exact conditional: `index === 0 && !isPortraitShot(project.hero.src) ? "shot-figure--wide" : ""`. This is the only conditional class; global.css:1049–1051 gives it `grid-column: 1 / -1`. It permits a wide first figure only when the first hero is not a phone capture — but with current data it is never true (F-1).
* `.shot-figure__head` (72–75): `p.hud-label.text-muted` with `project.category`; `p.hud-label.text-faint` with `String(index + 1).padStart(2, "0")` → `01`…`04`.
* `<a href="/apps/[slug]/">` (76–81) wraps `<div class={…}>`: `media-frame` + `media-frame--portrait` when `isPortraitShot(project.hero.src)`. Image: `<img src={project.hero.src} alt={project.hero.alt} width="1400" height="875" loading="lazy" decoding="async">` (78), plus `<span class="shot-figure__full">Open project ↗</span>` (79), hidden until `:hover`/`:focus-visible` on the anchor (1024–1040). `.media-frame` 16/10, `--portrait` 9/20 (453–472), `object-fit: cover`, 500 ms scale, 1.015 hover scale (1288–1289).
* `<figcaption class="shot-figure__caption">` (82–85): `{project.name} · {project.hero.caption}` in `.hud-label.text-muted`, then the same zero-padded index in `.text-faint`.
* `data-reveal-group` on the grid (68) has **no consumer** (F-3); visual stagger comes from `BaseLayout`.

`project.hero` is a `Shot` (`src`, `alt`, `caption`) from `projects.ts`, so alt/caption text is data-driven.

### 2.4 SectionFrame 03 — “About Ivan” (lines 92–114)

Props: `id="about"`, `index="03"`, `label="About Ivan"`, `note="JuggyBob is the alias"`. The id is the target of the hero link and `site.navLinks` About entry.

    <div class="about-grid">
      <div class="about-cell" data-reveal> … </div>
      <div class="about-cell" data-reveal> … </div>
    </div>

* **Cell 1 (94–99):** `p.hud-label.text-accent` “Who I am”; `<h2 style="margin-top:1rem">I am Ivan. I build under the name <em class="font-serif">JuggyBob</em>.</h2>` (96); paragraph: 16, **single maintainer of all nine projects**, JuggyBob is an alias not his real name (97); paragraph: Kotlin/Compose, C#/WinUI, Rust, Python, C++; writes specifications and architecture, does testing/QA, uses AI-assisted workflows for implementation (98).
* **Cell 2 (100–113):** `p.hud-label.text-accent` “How it fits together”; `<h2>School, life and <em class="font-serif">software</em>.</h2>` (102); paragraph about school/social life/workouts and deliberately independent projects — no company, team, hosted service or in-app tracking (103); `<p class="about-method" style="margin-top:1.25rem">` (104–106) — the **AI disclosure / epistemic-honesty paragraph**: nothing unverifiable in a repository or release is claimed; tools without a GUI are said to have none; benchmark-style items are labelled as written in the style of official suites. `.about-method` has a 2 px accent left border (1148–1151). Flex button row (107–110): GitHub (`site.github`, new tab, `noopener noreferrer`) and `/apps/`. Then `<SocialLinks compact />` (111).
* `SocialLinks` (`compact = true`) emits `<ul class="social-links social-links--compact">` with four anchors: YouTube · JuggyBob (`youtubeMain`), YouTube · JuggyCode (`youtubeCoding`), Discord (`discord`), email (`mailto:`). Each has an `aria-label` suffixed `" (About Ivan)"` to disambiguate from other site instances; SVGs are `aria-hidden`. Compact mode is a wrapping row with mono uppercase 0.6875 rem labels (SocialLinks.astro:42–70).
* `.about-grid`: 1 column default, 2 from 1024 px; cells 1.5 rem padding, muted paragraphs (global.css:1134–1147).

### 2.5 SectionFrame 04 — “Start exploring” (lines 116–118)

Props: `id="start"`, `index="04"`, `label="Start exploring"`, `note="Free to explore"`. Slot is solely `<FinalCta />` (117). `FinalCta.astro` supplies `.final-cta`, `p.hud-label.text-faint` “Independent software · Free to explore”, `<h2 class="font-display">Nine projects. One maintainer. <em class="font-serif">Plenty</em> to explore.</h2>`, a centred `.lede` (“every repository is public, every issue tracker is open, every release is documented”), and buttons `/apps/` (“Browse the projects”) and `site.github` (“Follow on GitHub”, new tab + `noopener noreferrer`). Centred, `clamp(4rem, 9vw, 7rem)` vertical padding (1154–1165).

---

## 3. Why the wordmark is split into spans, and how it materialises

Source (index.astro:17–21):

    <div class="hero-wordmark" role="img" aria-label="JuggyBob">
      {'JUGGYBOB'.split('').map((letter, index) => (
        <span class="hero-wordmark__letter" style={`--i:${index}`} aria-hidden="true">{letter}</span>
      ))}
    </div>

* `'JUGGYBOB'` is split into 8 single-character `<span>`s. Each gets custom property `--i` = zero-based index (0…7) inline. The spans are `aria-hidden="true"` because the parent supplies the accessible name via `role="img" aria-label="JuggyBob"` — one graphic, not eight announced letters.
* CSS (global.css:687–716): `.hero-wordmark` = Archivo, weight 750, `font-stretch: 125%`, `font-size: clamp(2.4rem, 8.5vw, 8.5rem)`, `line-height: .9`, `letter-spacing: -.075em`, nowrap, `z-index: 2` over the galaxy. `.hero-wordmark__letter` is `display: inline-block` (required for transforms/clip-path) with:

      animation: wordmark-materialise 900ms cubic-bezier(0.16, 1, 0.3, 1) backwards;
      animation-delay: calc(180ms + var(--i) * 95ms);

* `--i` is a **unitless number**, so `var(--i) * 95ms` is a valid `calc` term. Delays: 180, 275, 370, …, 845 ms; each 900 ms animation ends 1080…1745 ms — a left-to-right ripple. `backwards` fill applies the `from` state during the delay so nothing flashes unanimated.
* `@keyframes wordmark-materialise` (705–716): `opacity: 0; transform: translateX(-0.35em) scaleY(1.08); clip-path: inset(0 100% 0 0)` → `opacity: 1; transform: translateX(0) scaleY(1); clip-path: inset(0 0 0 0)` — each letter slides from the left, stretches vertically and wipes open. `will-change: transform, opacity, clip-path`.
* Degradation: at ≤639 px `.hero-wordmark { white-space: normal }` (1226) permits wrapping; under `prefers-reduced-motion: reduce`, `animation: none; opacity: 1; transform: none; clip-path: none` (1311) plus a universal `animation-duration: .01ms !important` (1305–1308). The 2.5 s `html.js` failsafe in `BaseLayout` affects only `[data-reveal]`, not the wordmark (pure CSS).

---

## 4. Data flow

| Data | Consumer on this page | Notes |
|---|---|---|
| `projects[0..8]` | Icon grid (52–56), app grid (63), screens (70) | `projects.ts:71`; nine entries `01`…`09`; versions/stars overwritten at module load from `latest-releases`/`latest-stars`. |
| `project.icon` | Icon-grid img, Orbit img, AppCard icon | Always `alt=""`; names come from adjacent text. |
| `project.hero` (`Shot`) | Figure img/alt/caption; AppCard shot | `isPortraitShot(hero.src)` selects `media-frame--portrait` in both. |
| `name`, `category`, `tagline`, `platforms`, `licenseClass`, `license`, `index`, `slug` | Icon label, figure head/caption, AppCard | `licenseClass` ∈ `Open source` \| `Source available` \| `No license specified` — basis of “Mixed licences”. |
| `site.title`, `site.description` | `BaseLayout` title/meta/OG/Twitter/JSON-LD | `site.ts:3–6`. |
| `site.github` | Hero (30), About (108), FinalCta | External links use `noopener noreferrer`. |
| `isPortraitShot(src)` | `index.astro:71`, `77` (and AppCard/ShotGrid) | `projects.ts:537–538`: regex on `/img/(ironpulse\|calcsuite\|discounthunter)/`; a path heuristic, not image metadata. |
| `data-reveal` | 9 cards + 4 figures + 2 about cells | `BaseLayout` observer sets `data-reveal="in"`, applies global `Math.min(index % 6, 5) * 45ms` delay; CSS 1205–1215 hides only under `html.js`. |

---

## 5. Heading, ARIA and link hierarchy

* **Headings:** one `h1` (23). Eight `h2`: four SectionFrame eyebrows, apps-intro (45), About cells (96, 102), FinalCta. Figures are not headings. Nine `h3`, all `.app-card__name`. Confirmed in `dist/index.html`: `<h1>`=1, `<h2>`=8, `<h3>`=9.
* **Landmarks/ARIA:** `<main id="main">` (BaseLayout); four `section.section[id]`; `nav.icon-grid[aria-label="Project icons"]` (50) gives icon links a distinct landmark; `div.hero-wordmark[role="img"][aria-label="JuggyBob"]`; `.tick` spans and `.galaxy` are `aria-hidden`; AppCard anchors have `aria-label="Explore …"`; SocialLinks have contextual `aria-label`s; `ScrollRuler` is `role="scrollbar"` with `aria-valuenow`; figures use `figure`/`figcaption` and descriptive `alt`.
* **Link order:** hero → `/apps/`, GitHub; 9 icon links; 9 card links; 4 figure links; hero → `/#about`; About → GitHub, `/apps/`, 4 social links; FinalCta → `/apps/`, GitHub. External links always `target="_blank" rel="noopener noreferrer"`; internal links root-absolute. No form, no page-level script import, no client routing.

---

## 6. Content claims and factual wording

* **Identity/age:** “I am Ivan, a 16-year-old programmer” (25); “I am 16 and the single maintainer of all nine projects” (97); FinalCta echoes it. `site.author = "Ivan"`, `site.name = "JuggyBob"`.
* **Nine / one maintainer:** hero (23), note (42), About (97), FinalCta; data holds nine entries with `repo` URLs under `github.com/JuggyBob`.
* **AI-assisted workflows as tools:** hero (25), apps-intro (47), About (98), plus Polymath’s `summary` in `projects.ts`. Wording is consistently “using AI-assisted workflows **as tools**” / “for the implementation”, never “AI wrote it”. `.about-method` (104–105) is the disclosure policy: no unverifiable claims; say so when a tool has no GUI (Polymath `hero.caption = "No graphical interface · a command-line harness"`); say so when benchmark items are stylistic (Polymath: AIME-style/BrowseComp-style, “not taken from them”, “no official claims”).
* **Mixed licences:** hero meta (34). IronPulse/Calculator Suite = Source available (PolyForm Noncommercial); Discount Hunter, CodeScope, PixelForge, AndroidForge, Repro Anything, Polymath = Open source (Apache/MIT); Decouple Anything = `No license specified` with the nuance “MIT declared in package metadata; no LICENSE file”.
* **Single maintainer:** hero meta (35), note (42), About (97), FinalCta; one `githubHandle = "JuggyBob"`.
* **Independent/no tracking:** About cell 2 (103): “no company, no team, no hosted service, and no tracking built into the apps” — matches project features such as IronPulse “Your data stays yours”, Calculator Suite “no account, advertising or tracking”, CodeScope “no network calls”.
* **Hero product summary (26):** “Android apps, a Windows media studio, a code analyser and Rust tools for AI agents” maps to IronPulse/Calculator Suite/Discount Hunter, PixelForge, CodeScope, AndroidForge/Decouple Anything/Repro Anything; Polymath (Python agent evaluation) is implicit under “Nine projects”.
* **“Genuine captures” (67):** figures use real `project.hero.src` screenshots; Decouple Anything’s hero is an SVG terminal capture and Polymath’s is its icon (neither in the first four).
* **FinalCta:** “every repository is public, every issue tracker is open, every release is documented” — data carries `repo`, `issues`, `releases`/`docs` for all nine (Polymath points to `/releases` and its note states no releases/crates.io package).

---

## 7. Cross-file dependency map

    index.astro
    +-- BaseLayout.astro --> global.css --> typography, page/section rails, ticks,
    |   |                                  btn/hud-label/lede, hero, galaxy, wordmark,
    |   |                                  icon-grid, app-grid, shot-grid, about-grid,
    |   |                                  final-cta, [data-reveal], responsive, reduced motion
    |   +-- SiteNav.astro (nav "About" -> /#about)
    |   +-- SiteFooter.astro
    |   +-- ScrollRuler.astro (reads [data-ruler-label] -> 5 letter groups)
    |   +-- inline scripts: reveal observer + star refresh for [data-stars]
    +-- Orbit.astro --> projects.ts (36 icons, 6 arms x 6 slots)
    +-- SectionFrame.astro x4 --> sticky eyebrow h2 + note + ticks + <slot>
    +-- AppCard.astro x9 --> projects.ts, isPortraitShot, StarCount.astro
    +-- FinalCta.astro --> site.ts
    +-- SocialLinks.astro (compact) --> site.ts
    +-- projects.ts --> isPortraitShot, latest-releases.ts, latest-stars.ts
    +-- site.ts
        (ShotGrid.astro has near-identical figure markup but is NOT imported here)

`global.css` owns the visual contract: `.app-*` identity vars (93–112) apply to icon tiles and cards; `.media-frame--portrait` (468–471) is shared by AppCard and inline figures; `.shot-figure--wide/--full` (1049–1051) are emitted only by ShotGrid or the inline branch; reveal styles (1205–1215) depend on `html.js` and `data-reveal="in"` from `BaseLayout`.

---

## 8. Bugs / defects / risks found (explicit)

**No build-breaking bug found.** Evidence: the file parses as valid Astro; committed `dist/index.html` exists (78,887 bytes) with 1 `h1`, 8 `h2`, 9 `h3`, 8 wordmark spans, 4 figures, 9 cards; data counts are internally consistent (9 projects, 9 icons, 9 cards). Concrete findings follow.

### F-1 — `shot-figure--wide` is unreachable with current data (Medium)

`index.astro:71`: `index === 0 && !isPortraitShot(project.hero.src)`. The first sliced project is IronPulse, hero `/img/ironpulse/home.webp`; `isPortraitShot` (projects.ts:537–538) matches `ironpulse`, so the condition is always false. `dist/index.html` contains **0** occurrences of `shot-figure--wide`, although `.shot-grid` is two columns from 640 px and global.css:1049–1051 supports a full-span figure. The “first non-portrait screen is wide” intent silently never happens; the branch is dead code.

**Fix:** pick the first non-portrait project explicitly (`projects.slice(0,4).findIndex(p => !isPortraitShot(p.hero.src))`), add a `wide` flag to `Shot`, or choose featured projects deliberately.

### F-2 — “Selected screens” is positional, not curated (Low / maintenance risk)

`index.astro:70`: `projects.slice(0, 4)`. Any reordering of `projects.ts` silently changes the showcase despite the “Selected” label. `ShotGrid.astro` exists for curated shots but is unused on this page.

**Fix:** add `featuredProjects`/`featuredShots` to data and map that.

### F-3 — `data-reveal-group` has no consumer (Low)

`index.astro:68` sets `data-reveal-group` on `.shot-grid`; the attribute also appears in `ShotGrid.astro:9`, `FeatureGrid.astro:7`, `apps/index.astro:29`. A repo-wide search finds **no CSS selector or script reading it** — `BaseLayout` queries only `[data-reveal]`. The intended grouped stagger is absent; the real 45 ms stagger is global by document index (`Math.min(index % 6, 5) * 45ms`).

**Fix:** remove the attribute, or implement group-relative delays in `BaseLayout`’s reveal script.

### F-4 — Portrait shots get generic 1400×875 intrinsic hints (Low)

`index.astro:78` hardcodes `width="1400" height="875"` (16:10) for every figure image, including the three portrait captures shown in a 9/20 `.media-frame--portrait` (global.css:468). Layout is safe (container `aspect-ratio` wins, `object-fit: cover` crops), but the hint is inaccurate and would be worse for an SVG/GIF hero in the first four; `ShotGrid.astro:18–19` already uses 720×405 for vectors.

**Fix:** derive dimensions from asset type/orientation (or store them on `Shot`).

### F-5 — Homepage duplicates `ShotGrid.astro` markup and has drifted (Low / duplication risk)

The inline block at `index.astro:68–89` nearly copies `ShotGrid.astro` but omits the `.shot-figure__frame` wrapper (ShotGrid.astro:18; styled with a bottom border at global.css:1018–1022), the `--full` last-item rule, `target="_blank" rel="noopener noreferrer" aria-label="Open full size: …"`, vector dimensions and offset numbering. Conversely it adds project name/category text. Future figure changes must be made in two places.

**Fix:** import `ShotGrid` with a homepage variant prop, or extract a shared `ShotFigure` component.

### F-6 — Sticky eyebrow `h2` ranks equally with real section headings (Low / a11y)

`SectionFrame.astro:18` emits `<h2 class="hud-label">01 / The projects</h2>` in every section while slot content also uses `h2` (`index.astro:45, 96, 102`, FinalCta). A tiny mono “01 / …” heading therefore shares rank with the content titles, and `<section id={id}>` has no `aria-labelledby` linking it to its visible label. Valid HTML, weak outline/landmark association.

**Fix:** make the eyebrow a `p`/`div` and add `aria-labelledby` to the section pointing at the content `h2` (or reference an id on the eyebrow).

### F-7 — Path-regex portrait heuristic is brittle (Low / maintenance risk)

`projects.ts:537–538` recognises portrait shots only for URLs containing `/img/ironpulse/`, `/img/calcsuite/` or `/img/discounthunter/`. A new portrait Android app, renamed asset folder or portrait desktop capture would be framed as 16/10. This page, `AppCard` and `ShotGrid` all depend on it.

**Fix:** add explicit `portrait?: boolean` (or `orientation`) to `Shot` and set it per asset.

### F-8 — 36 eagerly loaded icons in the hero (Low / performance consideration)

`Orbit.astro:20–26` emits 36 `<img loading="eager">` nodes before the hero copy (each of 9 icons four times via `(arm*6+slot)%9`). They are mask/scrim-hidden and decorative; eager decoding can compete with real hero content.

**Fix:** use `loading="lazy"` for offscreen copies, draw icons once via sprite/`<use>`, or cap instance count.

### Explicit non-findings (checked, no action needed)

* External links consistently use `target="_blank" rel="noopener noreferrer"` (30, 108; FinalCta; SocialLinks) — no reverse-tabnabbing issue.
* `role="img" aria-label="JuggyBob"` + `aria-hidden` letter spans (17–19) yield one clean accessible name; no duplicate announcement.
* `alt=""` on icon-grid/Orbit/AppCard icons is correct (adjacent text names them); hero screenshots use descriptive `alt` from data.
* Reduced-motion handling covers wordmark, galaxy, reveal and hover transforms (global.css:1303–1320).
* The 2.5 s `html.js` failsafe in `BaseLayout` guarantees visibility if the reveal module never runs.
* Frontmatter types line up: `SectionFrame` props match its `Props`, `AppCard project={project}` matches, `SocialLinks compact` matches.

---

## 9. Quick line reference

| Lines | Content |
|---|---|
| 1–11 | Frontmatter imports (layout, 5 components, 3 data symbols) |
| 13 | `<BaseLayout title={site.title} description={site.description}>` |
| 14–40 | Hero: section + `data-ruler-label`, Orbit, wordmark, copy, buttons, meta, About link |
| 17–21 | Split-letter JuggyBob wordmark with `--i` |
| 23 | Sole `h1` |
| 42–65 | Section 01: projects — apps-intro, icon grid, 9 AppCards |
| 67–90 | Section 02: selected screens — 4 figures, framing logic |
| 92–114 | Section 03: About — two cells, disclosure paragraph, SocialLinks compact |
| 116–118 | Section 04: Start exploring — FinalCta |
