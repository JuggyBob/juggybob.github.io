`FULL_ARCHITECTURE.md` — authoritative architecture index
===================================================================

## Main internal directory

The main internal development directory is **A:\Projects\Active\JuggyBobWebsite**.
This is the Astro 5 static portfolio site for JuggyBob (Ivan). All paths below are
relative to that directory unless an absolute path is shown. Only this repository
may be modified. The nine application repositories and the `JuggyBob/JuggyBob`
profile repository are read-only references.

## READ THIS FIRST — the code is the source of truth

From `AGENTS.md`, repeated here verbatim in substance because it governs every
use of this index:

> **IMPORTANT:** `docs/` explains the architecture, but it is **not the source of
> truth**. Documentation can become stale. If there is any discrepancy between
> `docs/` and the actual code, **THE CODE IS RIGHT**. Always inspect the current
> files, line numbers, `git status`, and the running build before relying on a
> documented claim.

Every claim in this index and in the 15 reports is a **point-in-time snapshot** taken
by read-only explorers. Several reports were written at different commits
(`f732953`, `30a5c1d`, `2e283bb`, `33ec6fe`, `c4fef95` are all cited
across them), and line numbers already disagree between reports. Treat this file as
a **map to the deep dives**, never as a substitute for opening the source.

This index is **not** an instruction to rewrite documentation. Per `AGENTS.md` the
line-by-line documentation duty applies only when the user explicitly asks for it.

---

# 1. The 15 per-area reports

All reports live in `docs/architecture/`. Each is an independent deep dive; this
file only states what each one covers and where the defects are consolidated.

## 1.1 Foundation, configuration and deployment

| # | Exact path | One-line purpose |
|---|---|---|
| 01 | `docs/architecture/01-project-scaffold-and-deployment.md` | Root scaffold, `astro.config.mjs`, npm scripts/dependencies, TypeScript gate, the GitHub Actions deploy workflow, GitHub Pages behaviour, sitemap, robots/manifest/icon metadata, and the build-time vs runtime boundary. |

## 1.2 Data layer

| # | Exact path | One-line purpose |
|---|---|---|
| 02 | `docs/architecture/02-data-projects.md` | Full anatomy of `src/data/projects.ts` — interfaces, all nine records, the in-place version/star mutation loop, helpers, licence classification, and nine data-integrity findings. |
| 03 | `docs/architecture/03-data-infrastructure.md` | The other four data modules — `site.ts`, `repositories.ts`, `latest-releases.ts`, `latest-stars.ts` — including the GitHub fetchers, import graph, token/rate-limit security analysis and failure matrix. |

## 1.3 Layout, navigation and shell

| # | Exact path | One-line purpose |
|---|---|---|
| 04 | `docs/architecture/04-layout-base.md` | Every part of `src/layouts/BaseLayout.astro`: head/SEO/JSON-LD, pre-paint inline script, theme bootstrap, body skeleton, reveal module, star-refresh module, and 13 findings. |
| 05 | `docs/architecture/05-nav-and-menu.md` | `SiteNav.astro`: nav data model, active-link semantics, desktop/mobile markup, theme-toggle script, hamburger state machine, no-JS fallback, burger CSS and git archaeology of the CTAs. |
| 06 | `docs/architecture/06-footer-social.md` | `SiteFooter.astro` and `SocialLinks.astro`: five-cell hairline grid, four named nav landmarks, link identity choices (two YouTube channels, Discord profile, email), ARIA suffix logic and eight findings. |

## 1.4 Pages and routing

| # | Exact path | One-line purpose |
|---|---|---|
| 07 | `docs/architecture/07-homepage.md` | `src/pages/index.astro` section by section: hero/wordmark, nine AppCards, four selected screens, About Ivan disclosure copy, FinalCta, data flow and eight findings. |
| 08 | `docs/architecture/08-routing-and-pages.md` | File-based routing, directory output and sitemap; `apps/index.astro`, `apps/[slug].astro` (getStaticPaths, six sections, index arithmetic) and `404.astro`. |

## 1.5 Components

| # | Exact path | One-line purpose |
|---|---|---|
| 09 | `docs/architecture/09-project-hero-and-get-it.md` | The two per-project detail components: hero headline/actions/meta/share bar, figure-vs-terminal branch, kind-derived `GetIt` copy, licence display, `#get-it` anchor and six findings. |
| 10 | `docs/architecture/10-cards-and-stars.md` | `AppCard.astro`, `FamilyGrid.astro` and `StarCount.astro`, including the nested-anchor regression history, the star DOM/client contract and ten findings. |
| 11 | `docs/architecture/11-content-components.md` | `SectionFrame`, `FeatureGrid`, `ShotGrid`, `TerminalPanel` and `FinalCta`, plus the site-wide heading hierarchy and eleven findings. |

## 1.6 Animation and interaction instruments

| # | Exact path | One-line purpose |
|---|---|---|
| 12 | `docs/architecture/12-galaxy-and-orbit.md` | The CSS-only decorative galaxy: `Orbit.astro` markup, six-arm/nine-icon arithmetic, negative-delay dephasing, spiral + counter-rotation keyframes, masks, stacking, responsive steps and five performance/fragility risks. |
| 13 | `docs/architecture/13-scroll-ruler.md` | `ScrollRuler.astro`: 101-tick track, needle/odometer, section letters, velocity texture, keyboard/click scrolling, three visibility modes, ARIA contract and five findings. |

## 1.7 Styles, responsive design and assets

| # | Exact path | One-line purpose |
|---|---|---|
| 14 | `docs/architecture/14-global-css-foundations.md` | First ~960 lines of `global.css` plus foundational component blocks: fonts, light/dark tokens, per-project identity, reset, typography, controls, rails, navigation, hero and cards; four findings. |
| 15 | `docs/architecture/15-css-responsive-and-assets.md` | Tail of `global.css` (940–1320): all seven width breakpoints, reveal CSS, keyboard parity, reduced-motion kill switch, and the entire `public/` asset tree; eight findings. |

---

# 2. End-to-end architecture synthesis

## 2.1 Build-time data flow — GitHub API → generated modules → projects.ts mutation → static pages

1. The deploy machine (or a dev server) evaluates `src/data/projects.ts`. That module
   imports two **async** modules that perform network I/O at module evaluation via top-level
   `await`: `latest-releases.ts` and `latest-stars.ts` (03 §1, §4–5).
2. Both fetchers iterate the nine entries of `src/data/repositories.ts` with
   `Object.entries` + `Promise.all`: 9 calls to `/releases/latest` and
   9 calls to `/repos/<owner/repo>` — **18 requests per evaluation**, bounded by one
   5-second `AbortSignal.timeout` per batch. `GITHUB_TOKEN` is read only
   in these two modules and lifted to the build step by `deploy.yml`; it is never
   emitted into `dist/` (01 §10, 03 §7).
3. Results are materialised as two module-level `Object.fromEntries` maps — there is
   **no physical generated data file**. Releases yield `LatestRelease | null`; stars
   yield `StarSnapshot` whose `count` is `null` on any failure
   (never a fabricated zero). Both fail soft: warnings/fallbacks, never a failed build.
4. The mutation loop at the end of `projects.ts` walks the nine mutable records in
   place: a non-null release overwrites the literal fallback `version`, and
   `project.stars` is set from the snapshot (02 §4, 03 §6). Live bindings mean every
   importer sees the same mutated objects.
5. Pages consume the single source of truth: `index.astro` maps nine cards/icons,
   `apps/index.astro` maps nine cards, `apps/[slug].astro` calls
   `getStaticPaths()` to emit nine detail pages, `404.astro` maps nine
   links, and `Orbit`, `SiteFooter` and every component import from it
   (02 §6, 08 §5). Astro then emits 12 HTML documents plus sitemap files into `dist/`,
   hashes CSS/fonts, copies `public/` verbatim, and compresses HTML.
6. Freshness comes from rebuilds, not from the browser: pushes, manual dispatch and a daily
   `04:17 UTC` cron (`deploy.yml:3-10`). Versions are frozen until the next
   build; only stars get a client-side refresh.

## 2.2 Request / layout flow — BaseLayout → nav → page slot → footer → ruler

Every route extends `BaseLayout.astro`. On the server it emits the document head
(canonical/OG/Twitter/JSON-LD, icons, manifest, sitemap link), then in the body: a skip link,
`<SiteNav />`, `<main id="main"><slot /></main>`, `<SiteFooter />` and
finally `<ScrollRuler />` (04 §5). The nav is sticky at `z-index:50`; section
eyebrows from `SectionFrame` stick beneath it at `30`; the ruler floats at
`40`.

Before first paint, an `is:inline` head script adds `html.js`, resolves the
theme, writes `html data-ruler`, and arms a 2.5 s failsafe that removes `.js`
if the reveal module fails. After parsing, three bundled modules run in document order:
nav (theme toggle + hamburger), scroll ruler, reveal observer, then the star refresh.

## 2.3 Theme system

- **Precedence** in the head script: valid `?theme=light|dark` → valid
  `localStorage['jb-theme']` → `prefers-color-scheme` (anything other than
  explicit light means dark). The query override is one-shot and not written back (04 §4.3, 05 §5).
- **Tokens**: `:root` holds the light paper/ink palette; `:root[data-theme='dark']`
  overrides backgrounds, ink, muted/faint, hairlines and the inverted surfaces. The inversion
  pair is what powers every primary button and CTA (14 §2). There is no third "system" state
  after load.
- **Per-project identity**: `.app-<slug>` classes set `--app` and
  `--app-ink`; markup supplies the class on cards, icon tiles and the detail-page
  wrapper. Dark-mode ink overrides live only in CSS (14 §3). The data-layer `accent` /
  `accentInk` fields are unused duplicates (02 F1).
- **Chrome colour**: `meta[name=theme-color][data-theme-color]` is updated by both
  the head script and the nav toggle; the two implementations must stay in sync (04 B5, 05 BUG-8).

## 2.4 Star counter lifecycle

Build snapshot (`latest-stars.ts` → `projects.ts:533`) →
`StarCount.astro` renders `data-stars="Owner/Repo"`,
`.stars__value` with `aria-live="polite"` and `aria-busy`, plus
the exact `–` sentinel for unavailable. The client script in `BaseLayout`
collects unique repos, then refreshes from the unauthenticated public REST API with a
6-hour success TTL, 15-minute failure retry, shared 403/429 cooldown honoured from
`x-ratelimit-reset`/`retry-after`, 6-second abort, two concurrency workers,
and `requestIdleCallback` scheduling. It paints every matching badge and never
invents a zero. All state lives in one `localStorage` key, `jb:stars:v1`
(04 §7, 10 §5, 13 §6.9). The first-visit early return is defective — see defect S-1.

## 2.5 Scroll ruler lifecycle

`BaseLayout` writes `data-ruler` before paint using
`(pointer: fine) and (hover: hover) and (min-width: 1400px)` plus reduced motion;
the ruler module re-evaluates the same queries with `change` listeners. Three modes:
`off` (rail hidden, native scrollbar kept), `static` (rail visible, no
animations/letters), `on` (rail visible, native scrollbar suppressed, full effects).
The module builds 101 ticks and per-section letter groups from `[data-ruler-label]`,
then on each coalesced animation frame translates the tick track by
`-scrollY + drift`, positions the needle at `60 + progress*(vh-72)`,
diffs three odometer columns, updates `aria-valuenow`, and in `on` mode
adds velocity-based tick stretch and letter materialisation. Keyboard (arrows/page/home/end)
and click-to-scroll use `window.scrollTo`; native scrolling is never hijacked
(13 §1, §5–6).

## 2.6 Galaxy animation

`Orbit.astro` emits 6 arms × 6 slots = 36 icon nodes, selecting icons with
`projects[(arm*6 + slot) % projects.length]` (nine distinct files, each used four
times). Inline `--arm` rotates each arm by `N*60deg`; inline negative
`--delay` values (slot × 17.5 s + arm × 13.3 s) pre-advance the 105-second loops.
Two coupled CSS animations do all the work: `galaxy-spiral` (rotate + translateY to
`--far` + scale + blur, 105 s linear infinite) and `galaxy-upright`
(rotate −360°, same duration/delay) so icons stay upright. A radial mask on the rig hides
icons near the centre; a sibling scrim washes the wordmark area; `.galaxy` has
`z-index:0` so that scrim stays **below** the separate `z-index:2` wordmark.
Below 1024 px a vertical mask and 0.6 icon opacity quiet it; below 640 px only three arms
remain; under reduced motion the whole layer is `display:none` (12 §1–5, 15 §8.1).

## 2.7 Responsive and reduced-motion design

There are seven width queries in `global.css` (639/640, 767/768, 1023/1024,
1280) plus the 1400 px ruler gate, which lives only in `BaseLayout` and
`ScrollRuler.astro` — not in the global stylesheet. Breakpoints step grids from
1→2→3 columns (`app-grid`) or 1→2→4 (`family-grid`), switch the nav at
768 px, expand the hero/sections at 1280 px, and cap the hero at 56 rem. Hairlines are
1 px grid gaps over `--line` with children repainting `--bg`. The reveal
system hides `[data-reveal]` only under `html.js` and falls back safely
(no JS, no IntersectionObserver, or a 2.5 s failsafe). The reduced-motion block collapses
all animations/transitions to `0.01ms`, forces reveals visible, disables the
wordmark and galaxy, and lets the ruler run in `static` mode (14 §16, 15 §9).

## 2.8 Deployment path

One workflow: `.github/workflows/deploy.yml`. Push to `main`, manual
dispatch, or daily `17 4 * * *` UTC → `npm ci` → `npm run build`
(`astro check && astro build`, with `GITHUB_TOKEN` on the build step) →
a bash gate that requires 12 HTML pages, hashed fonts, project icons and exactly nine
`app-card` occurrences → `actions/configure-pages` →
`upload-pages-artifact@v3` on `./dist` → `deploy-pages@v4`.
The site is a GitHub **root** site: no `base`, root-absolute internal URLs,
`build.format: 'directory'`, `trailingSlash: 'ignore'`, and a tracked
`public/.nojekyll`. The sitemap integration emits 11 URLs (home, `/apps/`,
nine detail pages); `/404/` is intentionally omitted (01 §3, §6–7, 08 §1).

---

# 3. How to use these docs — quick start for a new agent

1. **Read `AGENTS.md` first**, then this index. Treat every line number here as a hint.
2. **Read in this order** for a whole-system picture: 01 (scaffold/deploy) → 03 (data
   infrastructure) → 02 (projects data) → 04 (layout) → 05/06 (nav/footer) → 07/08
   (pages/routing) → 09/10/11 (components) → 12/13 (motion instruments) → 14/15 (CSS/assets).
   For a narrow change, read only the matching deep dive plus its cross-references.
3. **Verify before you edit or believe anything**: run `git status --short`, open the
   current source file with line numbers, check `git log` if a "why" is claimed, and
   run `npm run build` after any change. `dist/` and `.astro/` are
   gitignored build artifacts, not truth (04 B12); regenerate before inspecting output.
4. **Symptom → first report to open:**

| Symptom / question | Start with | Also check |
|---|---|---|
| Build, type-check, CI, deploy, sitemap, robots, canonical origin, missing page in `dist` | 01 | 08, 04 |
| Wrong/stale version, star count, licence badge, download link, missing project | 02, 03 | 09, 10, 01 |
| Theme wrong, flash, toggle, `?theme=`, skip link, head/SEO, reveal failsafe | 04 | 05, 14, 15 |
| Nav active state, hamburger, mobile menu, burger animation, no-JS nav | 05 | 14, 15 |
| Footer links, social links, Discord/YouTube/email identity, duplicate labels | 06 | 03 |
| Homepage layout, wordmark, selected screens, icon grid | 07 | 11, 12, 14 |
| Route 404, deep-link refresh, `getStaticPaths`, section numbering, CTA anchors | 08 | 02, 11 |
| Hero buttons, Get it copy, terminal panel, licence wording, `#get-it` | 09 | 02, 11 |
| Cards, family grid, nested anchors, star badge markup/client sync | 10 | 04, 02 |
| Section frames, feature/shot grids, heading outline, FinalCta | 11 | 08, 14 |
| Galaxy not visible / janky / wrong stacking / mobile | 12 | 15, 14 |
| Ruler missing, wrong percent, letters, keyboard, scrollbar, high-refresh-rate jitter | 13 | 04, 15 |
| Colours, tokens, fonts, buttons, specificity surprises | 14 | 15 |
| Breakpoints, reveal animations, reduced motion, icons, missing/duplicate assets | 15 | 12, 14, 01 |
| "Is this a known bug?" | Section 4 below | the cited report(s) |

---

# 4. CONSOLIDATED BUGS / DEFECTS REGISTER

Deduplicated across all 15 reports. Multiple reports that described the same root cause are
merged into one row and all of them are named in the **Sources** column. Severity is the
reporters' own judgement, preserved; where reporters disagreed, both readings are shown.
These are findings to verify against current source — not a to-do list to apply blindly.

## 4.0 Areas that explicitly reported no blocking/functional defect

- **01** found no build-blocking bug; the artifact has all 12 pages, 9 cards, hashed fonts and a valid sitemap.
- **02** verified all nine slugs match `repositories.ts`, all required fields present, all download URLs well-formed, licence classes internally consistent.
- **03** found **no High-severity** bug: versions always fall back, stars never fabricate zero, no token reaches the browser.
- **06** found no broken links, no build errors and no currently duplicated accessible names.
- **07** found no build-breaking bug and internally consistent counts.
- **08** found no stale/mismatched slug, no section-index overflow, no missing anchor, no client router and no sitemap defect.
- **09** found no crash-level or broken-link bug; all hrefs populated, `#get-it` resolves once per page.
- **10** verified no nested anchors remain, star values are never fabricated and rate-limit handling exists.
- **11** found no XSS, null-guard failures, z-order regressions or theme-token leaks.
- **12** found **no functional/logic bug that breaks the galaxy** — only performance and fragility risks.
- **13** found **no build-breaking errors**; findings are motion fidelity, layout robustness and ARIA semantics.
- **15** found **no functional bugs in the assigned CSS itself** and zero missing `/img/` references.

## 4.1 Data, versions and repository identity

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| D-1 | Medium | `astro.config.mjs:5`, `src/data/site.ts:14`, `public/robots.txt:4` | Canonical origin duplicated in three independent places; a domain change updates only one. | Introduce one shared origin consumed by config, `site.ts` and a generated `robots.txt`, or add a CI equality check. | 01 §11.1, 03 F3 |
| D-2 | Medium | `repositories.ts:2-12` vs `projects.ts:117,168,218,264,315,363,408,461,511`; `StarCount.astro:8` | Two independent repository registries: build lookups key off the map while links, `data-stars` and cache keys derive from `Project.repo` by string replacement. | Derive `repo` from one canonical map; add a build-time assertion that slugs agree; parse with `new URL()`. | 03 F1, 02 F6, 10 B3 |
| D-3 | Medium | `projects.ts:42-43,87-88,...489-490` vs `global.css:93-112` | `accent`/`accentInk` are dead data fields; CSS is the real theme source, so editing data has no visual effect. | Inject inline `--app`/`--app-ink` from data and keep only dark overrides in CSS, or delete the fields. | 02 F1, 14 §3 |
| D-4 | Medium | `projects.ts:460,464`; `GetIt.astro:75-77`, `ProjectHero.astro:30` | Repro Anything docs URL is pinned to 0.1.1 while `version` can be overwritten by a newer release. | Use unversioned `https://docs.rs/repro-anything` or derive the URL from `project.version`. | 02 F2 |
| D-5 | Low/Medium | `projects.ts:275,326,374,427`; `ProjectHero.astro:41` | `status` strings embed versions that the mutation loop does not update, so status and version can disagree. | Make status version-free or derive it from the overridden version. | 02 F3 |
| D-6 | Low | `projects.ts:414-420,467-472`; `projects.ts:532` | Prebuilt download URLs are hardcoded to `v0.1.1` and do not follow the build-time version override. | Template asset URLs from the resolved version, or pin deliberately and document it. | 02 §8 |
| D-7 | Low | `projects.ts:532`; `latest-releases.ts:25-28` | Unconditional version overwrite can degrade a specific fallback (e.g. a `v5` tag replacing `5.2.0`); no semver comparison. | Only overwrite when the fetched version is at least as specific/newer; keep a separate has-releases flag. | 03 F5 |
| D-8 | Low | `site.ts:7,9`; `latest-releases.ts:19-20,65-66`; `latest-stars.ts:13,31` | Dead contracts: `site.tagline`, `site.githubHandle`, `publishedAt`, `url` and `StarSnapshot.repo` are never consumed. | Delete them or wire them into rendered output/attributes. | 03 F2, 05 BUG-8 |
| D-9 | Low | `latest-stars.ts:27` vs `latest-releases.ts:42-47`; `projects.ts:510,525` | Star failures are silent, release failures warn; Polymath's expected 404 produces a warning on every build. | Log star statuses distinctly, special-case known no-release repos. | 03 F4 |
| D-10 | Low | `latest-releases.ts:4` vs `BaseLayout.astro:172` | Comment claims no third-party browser requests, but the browser does call `api.github.com` for stars. | Reword the comment to distinguish build-time vs runtime GitHub requests. | 01 §11.5 |
| D-11 | Info/Low | `latest-releases.ts:76`, `latest-stars.ts:39` | Every dev-server start / module re-evaluation fires all 18 requests with no in-process cache; ~4 cold starts can exhaust the anonymous quota. | Gate fetching behind an env flag in dev or precompute a static snapshot. | 03 F6 |
| D-12 | Low | `projects.ts:540-546` | `bySlug` throws on unknown slug while `otherProjects` silently returns all nine; asymmetric error handling. | Make `otherProjects` call `bySlug` first, or document the permissive behavior. | 02 F8 |

## 4.2 Star counter lifecycle

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| S-1 | **High** | `BaseLayout.astro:142,206-209`; `StarCount.astro:26` | **Live star refresh is unreachable in the normal case:** a first visit with a good build snapshot writes nothing to the cache, so `firstVisit` stays true forever and the early return always fires. | Persist an explicit visited marker (e.g. `jb:stars:seen`) written on first load even when `run()` returns early, or seed the cache from the snapshot. | 04 B1; consistent with 03 F7, 02 F6, 10 §5.3, 13 §6.9 |
| S-2 | Low | `BaseLayout.astro:141-142` | `__cooldownUntil` is counted as a cache key by `firstVisit`, so a rate-limited first visit looks like a returning visit. | Count only repo entries, or store cooldown under a separate key. | 04 B11, 03 F7 |
| S-3 | Low (risk) | `BaseLayout.astro:167,178-185,210-212` | A single 403/429 sets a site-wide cooldown (≥60 s, up to reset time) that suppresses live counts for every repo. | Keep the shared cooldown but still serve fresh per-repo cache entries in `run()`. | 04 B10 |
| S-4 | Low | `StarCount.astro:10,20` vs `BaseLayout.astro:145,149,157` | Star formatting and singular/plural ARIA labels are duplicated; a future change must be made twice. | Emit a raw count attribute and share one formatter module. | 10 B4, 03 F7 |
| S-5 | Low/Medium | `StarCount.astro:14,20-21` | The non-interactive card variant puts `aria-label` and `title` on a generic `<span>`; some screen readers ignore the name. | Add `role="img"` or a visually hidden label span; conditionalise `title` to interactive links. | 10 B2, 10 B8 |
| S-6 | Low (risk) | `StarCount.astro:4,11`, `AppCard.astro:51` | `interactive` defaults to `true`; any future card-like anchor that omits `interactive={false}` reintroduces the nested-anchor parser bug. | Default to `false` and make `ProjectHero` opt in; add a built-HTML assertion. | 10 B7 (history §3) |
| S-7 | Low | `StarCount.astro:4-7` | No exported `Props` interface; a typo such as `interactivee` is not caught. | Declare `export interface Props` as the sibling components do. | 10 B6 |
| S-8 | Low | `BaseLayout.astro:162-165` | Cached counts are painted without validating `Number.isInteger(hit.count)`; a hand-edited entry can display a wrong count for up to 6 h. | Validate the cached shape before painting. | 03 F7 |

## 4.3 Theme, head, SEO and a11y shell

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| T-1 | Medium | `BaseLayout.astro:73-83`, `SiteNav.astro:123-133` | `?theme=` keeps priority after the toggle writes `localStorage`; reloading the same URL silently discards the user's choice. | Delete/replace the query param on toggle, or make the forced theme one-shot. | 05 BUG-2 |
| T-2 | Low / disputed | `BaseLayout.astro:45,83`, `global.css:76`, `site.webmanifest:7-8` | Dark `theme-color` `#101014` differs from the dark `--bg` `#121316`. Report 04 calls this an inconsistency; report 05 explicitly calls it an intentional chrome-vs-content distinction and says "no action". | Pick one canonical dark colour and document whether the delta is deliberate; verify current values before changing. | 04 B3 (defect), 05 verified non-issues |
| T-3 | Low | `BaseLayout.astro:82-83`, `SiteNav.astro:128-131` | Theme-colour update logic and the `#101014`/`#f2f1ee` literals are duplicated in two files. | Extract one `applyTheme()` helper and a shared colour map. | 04 B5, 05 BUG-8 |
| T-4 | Low | `BaseLayout.astro:37,72-84` | No-JS or storage-blocked visitors are locked to dark; the `try/catch` aborts before the system-preference check. | Add a CSS `@media (prefers-color-scheme: light)` fallback for `:root:not([data-theme])`. | 04 B6 |
| T-5 | Low | `BaseLayout.astro:20,24`, `404.astro:6-10` | The 404 page advertises `canonical`/`og:url` to `/404/`, which has no generated page. | Pass `canonical="/"` on the 404 or omit canonical when `noindex` is true. | 01 §11.2, 08 B4 |
| T-6 | Low / disputed | `BaseLayout.astro:44`, `astro.config.mjs:11` | Generic claim that `noindex` pages are still emitted into the sitemap; report 01 observes the opposite for the actual 404 (absent from `sitemap-0.xml`). | Verify current sitemap output; add a filter only if a `noindex` page is really listed. | 04 B8 vs 01 §3.1/§7.3 |
| T-7 | Low | `BaseLayout.astro:26-33,93` | `JSON.stringify` + `set:html` does not escape `<`; a description containing `</script>` could break out of the JSON-LD element. | Escape `<` as `\u003c` before injection. | 04 B4 |
| T-8 | Low | `BaseLayout.astro:20` | Ternary `pathname === '/' ? '/' : pathname` has identical branches. | Simplify to `canonical = Astro.url.pathname`. | 04 B7 |
| T-9 | Info | `BaseLayout.astro:47-56` | Missing optional social tags (`og:image:width/height/alt`, `og:locale`, `twitter:site`). | Add if richer unfurls are desired. | 04 B13 |
| T-10 | Medium | `BaseLayout.astro:97`, `global.css:168-178` | Skip link uses `.sr-only` with no `:focus` reveal rule; sighted keyboard users cannot see focus. | Add a dedicated `.skip-link:focus-visible` rule that restores a visible box. | 04 B2 |

## 4.4 Navigation, footer and social

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| N-1 | Low | `site.ts:20`, `SiteNav.astro:5-6,22,50` | The `/#about` link can never receive `aria-current` because `pathname` never contains a hash; no scroll-spy exists. | Document route-only current state, or add a client-side `aria-current="location"` scroll-spy. | 05 BUG-1, 08 B8 |
| N-2 | Low | `SiteNav.astro:101,103-106` | Uncancelled `requestAnimationFrame` can re-open the panel after a same-frame close, desyncing `data-open` from `aria-expanded`. | Store and cancel the rAF id in the close branch, or guard the callback. | 05 BUG-3 |
| N-3 | Low | `SiteNav.astro:35,123-133` | Theme toggle has a static label and no `aria-pressed`; AT gets no state or confirmation. | Set/update `aria-pressed` or switch the label to "Switch to light/dark theme". | 05 BUG-4 |
| N-4 | Low | `global.css:1247-1250`, `SiteNav.astro:47` | The no-JS mobile fallback forces an absolutely positioned panel permanently over the top of content. | Use `position: static` in the no-JS branch, or add a CSS-only toggle. | 05 BUG-6 |
| N-5 | Info | `SiteNav.astro:9` | `data-site-nav` is a dead hook with no JS/CSS consumer. | Remove it or document its intended use. | 05 BUG-7 |
| N-6 | Info | `SiteNav.astro:47,42` | Panel is a disclosure without dialog semantics/focus trap. Assessed as correct for a nav menu — no fix required unless a modal was intended. | None, unless design intent changes. | 05 BUG-5 |
| N-7 | Low | `SocialLinks.astro:18,24,32,38,46,52` | `aria-label` does not contain the visible label ("YouTube · JuggyBob", "Discord profile"), risking WCAG 2.5.3 voice-control mismatch. | Include the visible string verbatim in the accessible name. | 06 R1 |
| N-8 | Low | `SocialLinks.astro:9` | `compact` conflates visual layout with the location-specific ARIA suffix " (About Ivan)". | Add an explicit `labelSuffix`/`context` prop. | 06 R2 |
| N-9 | Low | `SocialLinks.astro:12`, `BaseLayout.astro:100` | No dedup guard if a second default `<SocialLinks />` is added; four duplicate names/paths would result. | Require a per-placement variant/id or assert uniqueness in built HTML. | 06 R3 |
| N-10 | Low | `SiteFooter.astro:40` | Resources cell hardcodes `projects.slice(0,4)` with a generic "Resources" heading; two links point at READMEs, not doc folders. | Render all nine or rename to "Selected docs" with a criterion. | 06 R4 |
| N-11 | Low | `SiteFooter.astro:57` | Copyright year `© 2026` is static text in a site rebuilt over time. | Derive from `new Date().getFullYear()`. | 06 R5 |
| N-12 | Info/Low | `global.css:1300-1301`, `SocialLinks.astro:91-95` | Social links underline in the footer but not in the About copy because the footer-only rule uses `.footer-cell a`. | Scope the underline consistently across both variants. | 06 R6 |
| N-13 | Info | `SocialLinks.astro:12` | Non-compact variant emits `class="social-links "` with a trailing space. | Use `class:list` or `filter(Boolean).join(' ')`. | 06 R7 |
| N-14 | Info | `SiteFooter.astro:50` | "All repositories" URL is hardcoded outside the data layer while `site.github` is the source of truth. | Derive as `site.github + '?tab=repositories'`. | 06 R8 |

## 4.5 Counts, prose and routing

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| C-1 | Medium/Low | `site.ts:4,6`, `index.astro:23,42,97`, `apps/index.astro:12,19,28-32`, `[slug].astro:50,53`, `FinalCta.astro:7`, `404.astro:8`, `SiteNav.astro:53`, `deploy.yml:59-63,77-82` | "Nine"/"eight" and project-name lists are hardcoded across data, prose, CI and layout math (Orbit tiles 36 positions modulo `projects.length`). | Derive all counts/names from `projects.length` and `otherProjects()`; relax the CI cardinality check to a generated manifest. | 02 F5, 08 B1, 11 B9, 06 R4 |
| C-2 | Low | `[slug].astro:41`, `TerminalPanel.astro:5,17-28` | "Command sequence above" copy is false for a future zero-shot project with no `terminal` array (the fallback would be an image). | Branch on `project.terminal?.length` and add a neutral fallback sentence. | 08 B2, 02 F9 |
| C-3 | Low | `[slug].astro:24`, `projects.ts:492-496` | Social preview for CLI/no-GUI pages uses a small icon or terminal capture instead of a 1200×630 card. | Add optional `ogImage` to `Project` with a generated-card fallback. | 08 B3 |
| C-4 | Low | `[slug].astro:16`, `ProjectHero.astro:7`, `StarCount.astro:4-7`, `FeatureGrid.astro:4` | Inline `as` casts bypass Astro's inferred prop checking from `getStaticPaths`. | Rely on inference or declare `interface Props` in each component. | 08 B5, 10 B6, 09 §2.1, 11 §2.1 |
| C-5 | Info | `astro.config.mjs:6,8` | Slashless incoming URLs are not redirected by Astro; correctness depends on host normalisation. | Use `trailingSlash: 'always'` or document the host requirement. | 08 B7 |
| C-6 | Info | `GetIt.astro:33-39` | Primary CTA special-cases `project.slug === "polymath"`; another unversioned project would need another literal. | Drive it from an optional data field (e.g. `primaryCta`). | 09 R6 |
| C-7 | Info | `FinalCta.astro:1-13` | `FinalCta` has no `note` prop; the note belongs to the wrapping `SectionFrame`. | Document the ownership (preferred) or add the prop. | 11 B2 |

## 4.6 Portrait detection, galleries and image/asset data

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| A-1 | Medium | `projects.ts:537-538`; consumers `AppCard.astro:28`, `ProjectHero.astro:62`, `ShotGrid.astro:6,21`, `index.astro:71,77`; `projects.ts:191,193-203` | Portrait framing is inferred from a regex over three hard-coded URL prefixes, and the live Discount Hunter folder is `discounthunter` (no hyphen) while its slug is `discount-hunter`. Renaming/normalising paths silently crops phone captures into 16:9. | Add an explicit `orientation`/`portrait` field on `Shot`; keep the regex only as a legacy fallback. | 02 F4, 07 F7, 09 R1, 15 D1/D3 |
| A-2 | Low/Medium | `public/img/discount-hunter/` (7 files, ~382–391 KB) vs `projects.ts:191-203` | A stale duplicate screenshot directory is copied into every `dist/` build; zero source references the hyphenated path. | Delete or move it out of `public/`; note in data that asset dir is not the route slug. | 01 §11.3, 09 R1, 15 D1 |
| A-3 | Low | `ProjectHero.astro:66-67`, `ShotGrid.astro:25-26`, `index.astro:78`, `AppCard.astro:32-33`, `TerminalPanel.astro:20-21` | Declared intrinsic `width`/`height` (mostly 1400×875 or 720×1600) disagree with most real assets (0.45–1.84 ratios); CSS masks it, but pre-CSS/CLS hints are wrong. | Store real dimensions on `Shot` and render them everywhere. | 07 F4, 09 R2, 10 B5, 11 B4, 15 D3 |
| A-4 | Medium/Low | `ShotGrid.astro:14` (`wideFirst` condition at :6) | Trailing full-width figure is gated on `wideFirst`, so odd-count portrait galleries (IronPulse, 7 shots) end with a lone half-width figure. | Compute parity from `shots.length` independently of `wideFirst`. | 07 F-1, 11 B1 |
| A-5 | Low | `index.astro:70` | "Selected screens" uses `projects.slice(0,4)`; reordering data silently changes the showcase. | Add `featuredProjects`/`featuredShots` to data. | 07 F-2 |
| A-6 | Low | `index.astro:68-89` vs `ShotGrid.astro` | Homepage hand-rolls a near-duplicate of `ShotGrid` that has already drifted (no frame wrapper, no full-size link, different dimensions/numbering). | Import a shared component/variant prop or extract `ShotFigure`. | 07 F-5, 11 §7.5 |
| A-7 | Low | `projects.ts:441,446` | Repro Anything hero and only shot point at the identical `demo.webp`; two edits needed if they diverge. | Use one local constant or create genuinely separate assets. | 02 F7, 15 §11 |
| A-8 | Low (dead code) | `TerminalPanel.astro:17-24`, `ProjectHero.astro:83-85`, `projects.ts:497,515-524` | The hero-image fallback is unreachable today: the only zero-shot project has a `terminal` array. | Remove the branch or make hero-vs-terminal an explicit data field. | 02 F9, 11 §4.3 |
| A-9 | Low | `public/img/decouple-anything/demo.svg` (1200×600) vs `global.css:465-467` | A 2:1 SVG hero is rendered in a 16:9 frame with 16:9 attribute hints; ~11% is cropped per side. | Add a `media-frame--wide` 2:1 variant and 720×360 hints. | 15 D4 |
| A-10 | Low | `public/img/calcsuite/search.webp`, `settings.webp` | Two 900×2000 captures are unreferenced by the `shots` array. | Wire them in with captions/alt or remove them. | 15 D2 |
| A-11 | Low | `site.webmanifest` icons (all `purpose: "any"`) | No maskable icon; adaptive launchers may crop the square artwork. | Add a 512×512 maskable icon with safe-area padding. | 15 D8 |
| A-12 | Info | `ShotGrid.astro:12,25-26` | Vector/GIF intrinsic-dimension branch is unreachable — all current shots are `.webp`; the only served SVG is a hero. | Keep as future-proofing; document it. | 11 B8 |

## 4.7 Galaxy, reveal and CSS mechanics

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| G-1 | Medium | `Orbit.astro:20-27` (`loading="eager"`) + `global.css:1227` | 36 eager images (9 unique URLs) are fetched before LCP, including 18 permanently hidden below 640 px. | Emit fewer arms, defer mounting until after LCP, or use a sprite/background image. | 07 F-8, 12 R1 |
| G-2 | Low | `global.css:667` vs `global.css:142` | Galaxy sizing depends on one local `max-width:none` cancelling the global `img { max-width:100% }`; removing it silently shrinks icons in a zero-width containing block. | Comment the dependency or scope the global cap to content images. | 12 R2 |
| G-3 | Low | `Orbit.astro:4-6,16` | Hard-coded 6 slots/6 arms and reliance on non-empty `projects`; changing slots without changing 17.5 s breaks spacing; an empty array throws at build. | Derive spacing from `105 / slots.length` and guard the lookup. | 12 R3 |
| G-4 | Low | `global.css:639-640`, `1218` | Two masks compose on small viewports over 36 animated filtered layers; potentially expensive and undocumented. | Document the composition; consider one tuned gradient per breakpoint. | 12 R4 |
| G-5 | Info | `global.css:632` vs `627`, `689` | `z-index:2` on the scrim looks like it should cover the wordmark, but is scoped inside `.galaxy`'s stacking context. Removing `z-index:0` would invert the layering. | Add an explanatory comment. | 12 R5 |
| G-6 | Low/Info | `FeatureGrid.astro:7`, `ShotGrid.astro:9`, `index.astro:68`, `apps/index.astro:29` | `data-reveal-group` has no consumer — no CSS or script reads it; stagger is global by DOM index. | Remove it or implement group-relative delays. | 07 F-3, 08 B6, 11 B6, 15 §6.2 |
| G-7 | Low | `BaseLayout.astro:117-119` | Inline `transitionDelay` persists after reveal and also delays later `background-color` transitions on the same element. | Clear the delay after the reveal completes or scope it to reveal properties only. | 04 B9 |
| G-8 | Low | `ProjectHero.astro:83` + `TerminalPanel.astro:8` | Nested `data-reveal` on the terminal branch double-animates with different stagger delays. | Remove `data-reveal` from one of the two elements. | 09 R3 |
| G-9 | **Medium** | `FamilyGrid.astro:23` + built CSS `.family-grid[data-astro-cid-*]>[data-astro-cid-*]` | The defensive `> *` cell-surface rule is dead in built output: Astro-scoped selector cannot match `AppCard` anchors, which have no scope attribute. Global `.app-card` background currently masks the symptom. | Use `:global(*)` or move the rule into `global.css` beside `.app-grid > *`. | 10 B1 |
| G-10 | Low/Info | `global.css:61,89,301-310,444-452,1021-1023,276-286,579/582,828-864,830-905` | Dead/duplicated CSS: `--danger`, `.btn--ghost`, `.grid-hairline`, `.shot-figure__frame .tick`, unreachable disabled hover, duplicate `display`, duplicated icon-lift/arrow-nudge hover rules. | Delete dead rules or wire them up; keep one hover/focus pair. | 14 F1–F4, 11 B7, 10 B10, 15 D6 |
| G-11 | Info | `global.css:1269-1270`, `1273` | Duplicate/no-op breakpoint rules (footer 4-col repeated at 1024; `app-grid` 3-col repeated at 1280). | Remove the duplicates. | 15 D5 |
| G-12 | Low | `SectionFrame.astro:39` | Sticky eyebrow lacks the `-webkit-backdrop-filter` twin used by `ScrollRuler`; older WebKit loses frosting (background still legible). | Add the prefixed declaration. | 11 B3 |
| G-13 | Low/Info | `SectionFrame.astro:18`, `global.css:382-385` | Eyebrow `<h2>` shares rank with prose `<h2>`s and creates sibling/reverse-order headings; sections lack `aria-labelledby`. Valid but flat outline. | Use a plain label for eyebrows where a prose heading exists, or add `aria-labelledby`. | 07 F-6, 11 B10 |
| G-14 | Info | `global.css:382-385` + `SectionFrame.astro:37` | Double hairline at section top (outer `border-top` adjacent to eyebrow `border-block`) — may be intentional. | Use `border-bottom` only if a single rule is wanted. | 11 B11 |
| G-15 | Low | `global.css:1233` | Mobile "last child full width" only handles an even child count; 5-button pages (crate present) leave an odd final button half-width. | Use `> :last-child` without the parity qualifier. | 09 R4 |
| G-16 | Low/design | `projects.ts:51`, `AppCard.astro:50`, `ProjectHero.astro:43`, `GetIt.astro:85`, `global.css:329-332` | All three licence classes are styled identically, so "No license specified" reads as confidently as "Open source". | Add modifier classes keyed off `licenseClass` with contrast-safe colours. | 09 R5 |
| G-17 | Info | `AppCard.astro:11-13` | Single-token names (IronPulse) are entirely wrapped in `<em>` and fully accent-coloured. | Only emit `<em>` when `first` is non-empty. | 10 B9 |
| G-18 | Low | `TerminalPanel.astro:27` | Figcaption padding/border are inline styles, harder to theme/override than sibling surfaces. | Move to a `.terminal figcaption` global rule. | 11 B5 |

## 4.8 Scroll ruler

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| R-1 | Medium | `ScrollRuler.astro:252-254,357-361` | `lastY`/`velocity` are not reset when `setMode()` flips into `on` after scrolling; velocity spikes and ticks over-stretch for ~10–15 frames. | Reset `lastY = scrollY; velocity = 0` in `setMode()`, or update `lastY` unconditionally. | 13 BUG-1 |
| R-2 | Low/Medium | `ScrollRuler.astro:358-362` | Velocity assumes a 60 Hz frame delta; on 120/144 Hz displays the same scroll speed yields ~2×/2.4× velocity and early saturation. | Use the `requestAnimationFrame` timestamp with a clamped `dt`. | 13 BUG-2 |
| R-3 | Low | `ScrollRuler.astro:368` + `357` guard, `217-221` | Inline `scaleX` tick transforms are never cleared when leaving `on` mode; reduced-motion CSS does not reset `transform`. | Clear `line.style.transform` in `setMode()`/else branch. | 13 BUG-3 |
| R-4 | Low | `ScrollRuler.astro:307` | Letter ride position uses `offsetTop` (offset-parent-relative); a future positioned wrapper would misplace letters. | Use `getBoundingClientRect().top + scrollY`. | 13 BUG-4 |
| R-5 | Low | `ScrollRuler.astro:22`, `BaseLayout.astro:99` | `aria-controls="main"` points at a non-scrollable element; the viewport is the real scroll container. | Point at the actual scroll root or drop the reference. | 13 BUG-5 |
| R-6 | Low (risk) | `ScrollRuler.astro:77-84` | Native scrollbar is suppressed in `on` mode with no manual override, removing an orientation cue. | Document as a design trade-off or add an opt-out. | 13 RISK-1 |
| R-7 | Info/Low | `BaseLayout.astro:68-70`, `ScrollRuler.astro:250-255` | The fine-pointer/1400 px/reduced-motion gate is computed in two places with byte-identical logic; drift risk if one is edited. | Export one helper or make the module the sole authority. | 15 D7, 13 §5.1 |
| R-8 | Info | `ScrollRuler.astro:17,32,43` | `data-ruler` on the rail div, `data-tick` and `data-ruler-digits` are unused hooks. | Remove or document. | 13 O-2 |
| R-9 | Info | `ScrollRuler.astro:116-117,368` | CSS entrance animations temporarily outrank per-frame inline `scaleX` writes; stretch appears only after the ~2.7 s stagger completes. Cosmetic/self-resolving. | No action, or shorten the stagger. | 13 O-3 |

## 4.9 Build, CI, deployment and generated output

| ID | Sev | Evidence | Finding | Proposed fix | Sources |
|---|---|---|---|---|---|
| B-1 | Low | `deploy.yml:53,73-83` | Post-build verification is brittle: `grep` under `pipefail` can abort before its custom `::error::`; the icon check accepts any single icon; the "versions came from GitHub" assertion was removed. | Use `grep -c ... || true`, check one icon per slug, warn when zero releases resolved. | 01 §11.4 |
| B-2 | Low | `deploy.yml:34`, `package-lock.json:29-31`, `package.json` | Node is pinned only to major 20 while a transitive package requires `^20.19.0 || >=22.12.0`; no `engines`/`.nvmrc`. | Pin a patch (e.g. `20.19.x`) and add matching `engines`/`node-version-file`. | 01 §11.6 |
| B-3 | Low | `deploy.yml:29,32,89,92,107` | Five actions are several majors behind (v4/v4/v5/v3/v4 vs v7/v7/v6/v5/v5); upgrading `upload-pages-artifact` past v3 changes hidden-file handling and would drop `.nojekyll` unless `include-hidden-files: true`. | Pin current-major SHAs and set `include-hidden-files: true` on upload. | 01 §11.9 |
| B-4 | Low (risk) | `astro.config.mjs` (no `base`), `BaseLayout.astro:58-62`, `site.ts:17-21`, `site.webmanifest`, `robots.txt:4` | Root-absolute URLs constrain hosting to a domain root; a subpath deployment silently breaks icons, manifest, CSS/font paths and navigation. | Keep the documented root-site constraint or add `base` and convert all URLs to `import.meta.env.BASE_URL`. | 01 §11.8 |
| B-5 | Info | `README.md:63` | Backup claim cites a machine-local Windows path outside the repository; unverifiable by CI or a fresh clone. | Move the manifest into the repo with a relative link or drop the claim. | 01 §11.7 |
| B-6 | Info | `dist/` observed by 04 vs source | The checked-out `dist/` was stale (no reveal/star JS); deploying it without rebuilding ships old behaviour. Not a source defect. | Always run `npm run build` before inspecting or deploying; never treat `dist/` as truth. | 04 B12, consistent with 01 §2.3 |

---

# 5. Known documentation limitations

- **Point-in-time only.** The reports were written at different commits (`f732953`,
  `30a5c1d`, `2e283bb`, `33ec6fe`, `c4fef95` are cited),
  before some of the companion files existed. Report 01 §12 lists *expected* companion
  filenames that do **not** match the final report set (e.g. it names
  `03-pages-and-routing.md` while the actual file is `03-data-infrastructure.md`).
  Use section 1 of this index for the authoritative paths.
- **Line numbers drift and already conflict.** Examples: `site.ts` `url` is
  cited as line 14 in 01/03 and line 16 in 04; `projects.ts`'s mutation loop appears
  as 529–534, 530–534 and 531–535 in different reports; `BaseLayout.astro` is described
  as 226 lines in 04 while other reports cite later scripts. Always open the current file.
- **Risks are not active defects.** Several entries are explicitly "future-proofing" or
  "design trade-off" notes — e.g. the 60 Hz assumption, shared star cooldown, native scrollbar
  suppression, dead hooks, unreachable defensive branches, and the galaxy's masked layers.
  They were reported for transparency; do not treat them as confirmed breakage.
- **Reporters sometimes disagree.** Two notable cases are preserved rather than smoothed
  over: the dark `theme-color` mismatch (04 B3 calls it a defect; 05 calls it
  intentional) and `noindex` pages in the sitemap (04 B8 warns; 01 observes the 404 is
  correctly absent). Verify the current build before acting.
- **Some findings are inference, not observation.** Failures that occur only on rate limits,
  offline builds, no-JS browsers, high-refresh-rate displays or future data edits were reasoned
  from code paths, not reproduced in a browser. "No bug found" means no defect was found in the
  scope and commit inspected — not that none can exist.
- **Generated artifacts are not audited as source.** `dist/` and `.astro/` are
  gitignored; observations about them describe a local snapshot and may be stale. There is no
  on-disk releases/stars JSON snapshot — those values exist only in the module graph and emitted HTML.
- **Overlap is intentional.** The same mechanism is documented from several angles (star counts
  in 02/03/04/10/13, portrait framing in 02/07/09/11/15, ruler gating in 04/13/15). Section 4
  deduplicates the findings, but each deep dive keeps its own evidence trail.
- **No runtime verification was performed for this index.** It consolidates the explorers'
  read-only work; it did not run the site, the build, or a browser. Run `npm run build`
  and check the live site / GitHub Actions result before publishing any change.

---

*This file is the single authoritative navigation index for `docs/`. It exists to point
agents and contributors to the 15 deep dives under `docs/architecture/`; it is not a
replacement for them, and neither it nor them override the code.*
